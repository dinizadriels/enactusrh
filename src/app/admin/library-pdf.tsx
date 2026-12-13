import { startTransition, useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, CloudUpload, Download, ExternalLink, FileCheck2, X } from "lucide-react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { getPdfAction } from "@/app/actions/crud";
import "./library.css";

const maxPdfBytes = 5 * 1024 * 1024;

export function webLink(value?: string) {
  if (!value || !/^\s*https?:\/\//i.test(value)) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    return;
  }
}

export function downloadName(title: string, extension: string) {
  const name = title.replace(/[\\/:*?"<>|]/g, "-").replace(/\.(pdf|txt)$/i, "").trim();
  return (name.slice(0, 130) || "Documento") + "." + extension;
}

function pdfData(value: string) {
  const prefix = /^data:(?:application\/(?:pdf|octet-stream))?;base64,/i.exec(value);
  if (!prefix) return;
  const data = value.slice(prefix[0].length);
  if (atob(data.slice(0, 8)).startsWith("%PDF-")) return data;
}

function sizeLabel(bytes: number) {
  const mb = bytes / (1024 * 1024);
  return mb >= 1
    ? mb.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " MB"
    : Math.ceil(bytes / 1024) + " KB";
}

type PdfProps = { fileUrl?: string; fileName?: string };

export function PdfUpload({ fileUrl, fileName, size, invalid, disabled: busy, onChange, onReading }: PdfProps & {
  disabled?: boolean;
  size?: string;
  invalid?: boolean;
  onChange: (fileUrl: string, fileName: string, fileSize: string) => void;
  onReading?: (reading: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const reader = useRef<FileReader | null>(null);
  const [progress, setProgress] = useState<number>();
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const reading = progress !== undefined;
  const disabled = busy || reading;

  useEffect(() => () => reader.current?.abort(), []);

  function selectFile(file?: File) {
    if (!file || disabled) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      setError("Escolha um arquivo em PDF.");
      return;
    }
    if (file.size > maxPdfBytes) {
      setError("O PDF ultrapassa 5 MB. Escolha um arquivo menor.");
      return;
    }
    setError("");
    setProgress(0);
    onReading?.(true);
    const next = new FileReader();
    reader.current = next;
    next.onprogress = event => {
      if (event.lengthComputable && event.total) setProgress(Math.round(event.loaded * 100 / event.total));
    };
    next.onerror = () => setError("Não foi possível ler o arquivo. Selecione o PDF novamente.");
    next.onload = () => {
      const data = pdfData(String(next.result));
      if (!data) {
        setError("O arquivo não contém um PDF válido. Escolha outro arquivo.");
        return;
      }
      onChange("data:application/pdf;base64," + data, file.name, sizeLabel(file.size));
    };
    next.onloadend = () => {
      reader.current = null;
      setProgress(undefined);
      onReading?.(false);
    };
    next.readAsDataURL(file.slice(0, file.size, "application/pdf"));
  }

  function uploadLabel() {
    if (reading) return <><strong>Lendo PDF…</strong><small>{progress ? progress + "%" : "Preparando arquivo…"}</small></>;
    if (over) return <><strong>Solte o PDF aqui</strong><small>{fileUrl ? "Para substituir o arquivo atual" : "Até 5 MB"}</small></>;
    if (fileUrl) return <><strong>{fileName || "PDF anexado"}</strong><small>{size && size + " · "}<b>Trocar arquivo</b></small></>;
    return <>
      <span className="rh-pdf-desktop"><strong>Arraste o PDF aqui</strong><small>ou <b>selecione o arquivo</b> · até 5 MB</small></span>
      <span className="rh-pdf-touch"><strong>Selecionar PDF</strong><small>Até 5 MB</small></span>
    </>;
  }

  return (
    <div className="rh-lib-upload">
      <input
        ref={input}
        hidden
        type="file"
        accept=".pdf,application/pdf"
        onChange={(event) => {
          selectFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <div
        className="rh-lib-drop"
        data-over={over}
        data-attached={!!fileUrl}
        onDragOver={(event) => { event.preventDefault(); setOver(!disabled); }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          if (event.dataTransfer.files.length > 1) setError("Selecione apenas um PDF por vez.");
          else selectFile(event.dataTransfer.files[0]);
        }}
      >
        <button type="button" disabled={disabled} onClick={() => input.current?.click()} aria-busy={reading}
          aria-label={reading ? "Lendo PDF" : fileUrl ? "Trocar PDF" : "Selecionar PDF"} aria-invalid={invalid} data-autofocus>
          {fileUrl && !over ? <FileCheck2 key={fileName} size={25} /> : <CloudUpload size={27} />}
          <span>{uploadLabel()}</span>
        </button>
        {fileUrl && (
          <button
            type="button"
            className="rh-icon danger"
            aria-label="Remover PDF"
            title="Remover PDF"
            disabled={disabled}
            onClick={() => { setError(""); onChange("", "", ""); }}
          >
            <X size={18} />
          </button>
        )}
      </div>
      <span className="sr-only" role="status">{reading ? "Lendo PDF…" : fileUrl ? "PDF anexado. " + (fileName || "") : ""}</span>
      {error && <p role="alert" className="rh-lib-error">{error} {fileUrl && "O anexo anterior foi mantido."}</p>}
    </div>
  );
}

function PdfLoading({ label }: { label: string }) {
  return <p className="rh-pdf-wait" role="status"><span className="rh-spinner" aria-hidden="true" />{label}</p>;
}

function PdfPages({ file, name }: { file: Blob; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const [number, setNumber] = useState(1);
  const [ready, setReady] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let load: PDFDocumentLoadingTask | undefined;
    async function open() {
      const [reader, data] = await Promise.all([import("pdfjs-dist"), file.arrayBuffer()]);
      if (!active) return;
      reader.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).href;
      load = reader.getDocument({ data, useWasm: false });
      const doc = await load.promise;
      if (active) setPdf(doc);
    }
    void open().catch(() => { if (active) setFailed(true); });
    return () => { active = false; void load?.destroy(); };
  }, [file]);

  useEffect(() => {
    const target = canvas.current;
    if (!pdf || !target) return;
    let active = true;
    let drawing: RenderTask | undefined;
    async function draw(doc: PDFDocumentProxy, element: HTMLCanvasElement) {
      const page = await doc.getPage(number);
      if (!active) return;
      const { width, height } = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(1500 / width, 2200 / height) });
      element.width = Math.ceil(viewport.width);
      element.height = Math.ceil(viewport.height);
      drawing = page.render({ canvas: element, viewport });
      await drawing.promise;
      if (active) { element.parentElement?.scrollTo(0, 0); setReady(number); }
    }
    void draw(pdf, target).catch(() => { if (active) setFailed(true); });
    return () => { active = false; drawing?.cancel(); };
  }, [pdf, number]);

  function goTo(page: number) {
    setReady(0);
    setNumber(page);
  }

  const rendering = ready !== number;
  if (failed) return <p role="alert" className="rh-lib-error">Não foi possível exibir a prévia deste PDF.</p>;
  return (
    <section className="rh-pdf-pages" aria-label="Prévia do PDF">
      {pdf && pdf.numPages > 1 && <div>
        <button className="rh-icon" type="button" disabled={number === 1} aria-label="Página anterior"
          onClick={() => goTo(number - 1)}><ChevronLeft size={17} /></button>
        <span aria-live="polite">Página {number} de {pdf.numPages}</span>
        <button className="rh-icon" type="button" disabled={number === pdf.numPages} aria-label="Próxima página"
          onClick={() => goTo(number + 1)}><ChevronRight size={17} /></button>
      </div>}
      <article tabIndex={rendering ? -1 : 0} aria-label={name}>
        {rendering && <PdfLoading label={pdf ? "Carregando página…" : "Abrindo PDF…"} />}
        <canvas ref={canvas} hidden={rendering} aria-label={`${name}, página ${number}`} />
      </article>
    </section>
  );
}

function PdfDownload({ url, name }: { url: string; name: string }) {
  const [request, setRequest] = useState(0);
  useEffect(() => {
    if (!request) return;
    const timer = window.setTimeout(() => setRequest(0), 1800);
    return () => window.clearTimeout(timer);
  }, [request]);
  return (
    <a className="rh-btn small" href={url} download={downloadName(name, "pdf")} data-requested={!!request}
      onClick={() => setRequest(value => value + 1)}>
      {request ? <Check key={request} size={16} aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
      Baixar PDF
      <span className="sr-only" role="status">{request ? "Download solicitado." : ""}</span>
    </a>
  );
}

export function PdfViewer({ fileUrl = "", fileName = "Documento", compact = false }: PdfProps & { compact?: boolean }) {
  const [preview, setPreview] = useState<{ original: string; url: string; file?: Blob }>();
  const external = webLink(fileUrl);
  useEffect(() => {
    if (!fileUrl || webLink(fileUrl)) return;
    let active = true;
    let url = "";
    let file: Blob | undefined;
    async function prepare() {
      try {
        const source = fileUrl.startsWith("pdf:") ? await getPdfAction(fileUrl) : fileUrl;
        if (!active) return;
        const base64 = source && pdfData(source);
        if (base64) {
          const binary = atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
          file = new Blob([bytes], { type: "application/pdf" });
          url = URL.createObjectURL(file);
        }
      } catch {
        // Uma falha de leitura não deve impedir a abertura do documento.
      }
      if (active) setPreview({ original: fileUrl, url, file });
    }
    // Não inicia outra leitura se o visualizador já tiver sido desmontado.
    queueMicrotask(() => { if (active) startTransition(prepare); });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [fileUrl]);

  if (external) return (
    <a className="rh-btn secondary" href={external.href} target="_blank" rel="noopener noreferrer">
      <ExternalLink size={16} /> Abrir arquivo em {external.hostname}
    </a>
  );
  if (!fileUrl) return <p className="rh-muted">Sem arquivo anexado.</p>;
  if (preview?.original !== fileUrl) return (
    <div className="rh-lib-viewer">
      {!compact && <div className="rh-pdf-actions" aria-hidden="true">
        <span className="rh-skeleton" /><span className="rh-skeleton" />
      </div>}
      <section className="rh-pdf-pages" aria-label="Prévia do PDF">
        <article><PdfLoading label="Preparando PDF…" /></article>
      </section>
    </div>
  );
  if (!preview.url) return <p className="rh-lib-error" role="alert">Não foi possível abrir o PDF. Feche o documento e tente novamente.</p>;

  return (
    <div className="rh-lib-viewer">
      {!compact && <div>
        <a className="rh-btn secondary small" href={preview.url} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} />
          <span className="rh-pdf-desktop">Outra aba</span>
          <span className="rh-pdf-touch">Abrir PDF</span>
        </a>
        <PdfDownload key={preview.url} url={preview.url} name={fileName} />
      </div>}
      {preview.file && <PdfPages key={preview.url} file={preview.file} name={fileName} />}
    </div>
  );
}
