"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Users, Megaphone } from "lucide-react";
import { PortalHeader } from "@/components/portal-header";
import { useDialogAccessibility } from "@/lib/use-dialog-accessibility";
import { AppStorage } from "@/lib/storage";
import { logoutAction } from "@/app/actions/auth";
import {
  Member,
  Comunicado,
  EventItem,
  DocumentItem,
  FeedbackItem,
  AuthUser,
  RepositoryDocItem,
  ProcessoEtapaItem,
  ProcessoAreaItem,
  POPItem,
} from "@/lib/types";
import {
  getDatabaseDataAction,
  saveMemberDocumentAction,
  deleteMemberDocumentAction,
  saveMemberFeedbackAction,
  deleteMemberFeedbackAction,
  saveMemberAttendanceAction,
} from "@/app/actions/crud";

interface HomeClientProps {
  initialUser?: AuthUser | null;
  initialDbData?: {
    members: Member[];
    comunicados: Comunicado[];
    events: EventItem[];
    pops: POPItem[];
    repoDocs?: RepositoryDocItem[];
    repositoryDocs?: RepositoryDocItem[];
    processoEtapas: ProcessoEtapaItem[];
    processoAreas: ProcessoAreaItem[];
  } | null;
}

export function HomeClient({ initialUser, initialDbData }: HomeClientProps = {}) {
  const [comunicados, setComunicados] = useState<Comunicado[]>(initialDbData?.comunicados || []);
  const [members, setMembers] = useState<Member[]>(initialDbData?.members || []);
  const [events, setEvents] = useState<EventItem[]>(initialDbData?.events || []);
  const [repoDocs, setRepoDocs] = useState<RepositoryDocItem[]>(
    initialDbData?.repoDocs || initialDbData?.repositoryDocs || []
  );
  const [processoEtapas, setProcessoEtapas] = useState<ProcessoEtapaItem[]>(initialDbData?.processoEtapas || []);
  const [processoAreas, setProcessoAreas] = useState<ProcessoAreaItem[]>(initialDbData?.processoAreas || []);

  // Auth & Active Section state
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(initialUser || null);
  const [activeSection, setActiveSection] = useState<string>("inicio");

  // Filters & Search
  const [comFilter, setComFilter] = useState<string>("todos");
  const [comSearch, setComSearch] = useState<string>("");

  const [memberFilter, setMemberFilter] = useState<string>("todos");
  const [memberSearch, setMemberSearch] = useState<string>("");

  // Modals state
  const [activeModal, setActiveModal] = useState<
    "viewComunicado" | "memberFolder" | "addDoc" | "editDoc" | "addFeedback" | "editFeedback" | "attendance" | "viewDoc" | null
  >(null);
  const [viewingDoc, setViewingDoc] = useState<DocumentItem | null>(null);
  const [selectedComunicado, setSelectedComunicado] = useState<Comunicado | null>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [activeMemberTab, setActiveMemberTab] = useState<"tabPerfil" | "tabDocumentos" | "tabFeedbacks" | "tabPresenca" | "tabDadosSensiveis">("tabPerfil");

  // Sub-items being edited
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [editingFeedback, setEditingFeedback] = useState<{ index: number; feedback: FeedbackItem } | null>(null);
  const [attendanceData, setAttendanceData] = useState({ present: 25, total: 25, courses: 0, notes: "" });

  useDialogAccessibility(activeModal, () => setActiveModal(null));

  // Forms
  const [newDocData, setNewDocData] = useState<{
    name: string;
    type: string;
    size: string;
    fileUrl?: string;
    fileName?: string;
  }>({ name: "", type: "Termo LGPD", size: "280 KB" });

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      showToast("Por favor, selecione um arquivo em formato PDF (.pdf).");
      e.target.value = "";
      return;
    }

    const formattedSize =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setNewDocData((prev) => ({
        ...prev,
        name: prev.name.trim() ? prev.name : file.name,
        size: formattedSize,
        fileUrl: dataUrl,
        fileName: file.name,
      }));
      showToast(`Arquivo "${file.name}" pronto para anexar!`);
    };
    reader.readAsDataURL(file);
  };
  const [newFeedbackData, setNewFeedbackData] = useState({ author: "Camilly Meira (Diretora de RH)", text: "" });

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    // 1. Sincronização rápida e síncrona com o AppStorage (sem chamadas de rede nem eventos em loop)
    const syncFromStorage = () => {
      if (initialDbData) {
        if (initialDbData.members) {
          setMembers(initialDbData.members);
          AppStorage.saveMembers(initialDbData.members, true);
        }
        if (initialDbData.comunicados) {
          setComunicados(initialDbData.comunicados);
          AppStorage.saveComunicados(initialDbData.comunicados, true);
        }
        if (initialDbData.events) {
          setEvents(initialDbData.events);
          AppStorage.saveEvents(initialDbData.events, true);
        }
        if (initialDbData.repoDocs || initialDbData.repositoryDocs) {
          const rd: RepositoryDocItem[] = initialDbData.repoDocs || initialDbData.repositoryDocs || [];
          setRepoDocs(rd);
          AppStorage.saveRepositoryDocs(rd, true);
        }
        if (initialDbData.processoEtapas) {
          setProcessoEtapas(initialDbData.processoEtapas);
          AppStorage.saveProcessoEtapas(initialDbData.processoEtapas, true);
        }
        if (initialDbData.processoAreas) {
          setProcessoAreas(initialDbData.processoAreas);
          AppStorage.saveProcessoAreas(initialDbData.processoAreas, true);
        }
      } else {
        const localCom = AppStorage.getComunicados();
        if (localCom) setComunicados(localCom);
        const localMem = AppStorage.getMembers();
        if (localMem) setMembers(localMem);
        const localEvt = AppStorage.getEvents();
        if (localEvt) setEvents(localEvt);
        const localDocs = AppStorage.getRepositoryDocs();
        if (localDocs) setRepoDocs(localDocs);
        const localEtapas = AppStorage.getProcessoEtapas();
        if (localEtapas) setProcessoEtapas(localEtapas);
        const localAreas = AppStorage.getProcessoAreas();
        if (localAreas) setProcessoAreas(localAreas);
      }

      setCurrentUser(initialUser || AppStorage.getAuthUser());
    };

    // Leitura inicial imediata
    syncFromStorage();

    // 2. Sincroniza do banco PostgreSQL apenas UMA VEZ ao carregar
    const fetchDbOnce = async () => {
      try {
        const res = await getDatabaseDataAction();
        if (res.success && res.data) {
          if (res.data.comunicados) {
            setComunicados(res.data.comunicados);
            AppStorage.saveComunicados(res.data.comunicados, true);
          }
          if (res.data.members) {
            setMembers(res.data.members);
            AppStorage.saveMembers(res.data.members, true);
          }
          if (res.data.events) {
            setEvents(res.data.events);
            AppStorage.saveEvents(res.data.events, true);
          }
          if (res.data.repositoryDocs) {
            setRepoDocs(res.data.repositoryDocs);
            AppStorage.saveRepositoryDocs(res.data.repositoryDocs, true);
          }
          if (res.data.processoEtapas) {
            setProcessoEtapas(res.data.processoEtapas);
            AppStorage.saveProcessoEtapas(res.data.processoEtapas, true);
          }
          if (res.data.processoAreas) {
            setProcessoAreas(res.data.processoAreas);
            AppStorage.saveProcessoAreas(res.data.processoAreas, true);
          }
        }
      } catch (err) {
        console.error("Erro ao carregar dados do banco:", err);
      }
    };
    fetchDbOnce();

    const handleScroll = () => {
      const sections = ["inicio", "comunicados", "pastas", "processo-seletivo", "documentos", "calendario"];
      const scrollPos = window.scrollY + 250;
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("rh_storage_updated", syncFromStorage);
    window.addEventListener("storage", syncFromStorage);
    window.addEventListener("focus", syncFromStorage);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("rh_storage_updated", syncFromStorage);
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener("focus", syncFromStorage);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [initialUser, initialDbData]);

  const handleLogout = async () => {
    AppStorage.logout();
    await logoutAction();
    setCurrentUser(null);
    showToast("Sessão do RH encerrada com sucesso.");
  };

  // Filtered comunicados
  const filteredComunicados = useMemo(() => {
    return comunicados.filter((item) => {
      const cat = item.category as string;
      const matchesFilter =
        comFilter === "todos" ||
        cat === comFilter ||
        (comFilter === "urgentes" && cat === "urgente") ||
        (comFilter === "eventos" && cat === "evento") ||
        (comFilter === "cursos" && (cat === "curso" || cat === "treinamento" || cat === "processo"));
      const matchesSearch =
        !comSearch ||
        item.title.toLowerCase().includes(comSearch.toLowerCase()) ||
        item.summary.toLowerCase().includes(comSearch.toLowerCase()) ||
        item.author.toLowerCase().includes(comSearch.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [comunicados, comFilter, comSearch]);

  // Filtered members
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesFilter = memberFilter === "todos" || m.department === memberFilter;
      const matchesSearch =
        !memberSearch ||
        m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.role.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.course.toLowerCase().includes(memberSearch.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [members, memberFilter, memberSearch]);

  const getCategoryBadgeClass = (cat: string) => {
    switch (cat) {
      case "urgentes":
      case "urgente":
        return "badge-urgent";
      case "cursos":
      case "curso":
      case "treinamento":
      case "processo":
        return "badge-training";
      case "eventos":
      case "evento":
        return "badge-event";
      case "geral":
      default:
        return "badge-general";
    }
  };

  const handleOpenComunicado = (item: Comunicado) => {
    setSelectedComunicado(item);
    setActiveModal("viewComunicado");
  };

  const handleOpenMember = (m: Member) => {
    setSelectedMember(m);
    setActiveMemberTab("tabPerfil");
    setAttendanceData({
      present: m.attendance?.present ?? 25,
      total: m.attendance?.total ?? 25,
      courses: m.attendance?.courses ?? 0,
      notes: m.attendance?.notes ?? "",
    });
    setActiveModal("memberFolder");
  };

  // CRUD Documentos da Pasta
  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    const doc: DocumentItem = {
      id: Date.now(),
      name: newDocData.name.trim() || newDocData.fileName || "Documento.pdf",
      type: newDocData.type,
      date: new Date().toLocaleDateString("pt-BR"),
      size: newDocData.size || "245 KB",
      fileUrl: newDocData.fileUrl,
    };
    const updatedMember = {
      ...selectedMember,
      documents: [doc, ...(selectedMember.documents || [])],
    };
    const updatedMembers = members.map((m) => (m.id === selectedMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setSelectedMember(updatedMember);
    setActiveModal("memberFolder");
    setNewDocData({ name: "", type: "Termo LGPD", size: "280 KB" });
    showToast(`Documento "${doc.name}" anexado à pasta!`);

    try {
      await saveMemberDocumentAction(selectedMember.id, doc);
    } catch (err) {
      console.error("Erro ao salvar documento:", err);
    }
  };

  const handleOpenEditDoc = (doc: DocumentItem) => {
    setEditingDoc(doc);
    setNewDocData({ name: doc.name, type: doc.type, size: doc.size || "240 KB" });
    setActiveModal("editDoc");
  };

  const handleSaveEditedDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !editingDoc) return;
    const updatedDoc: DocumentItem = {
      ...editingDoc,
      name: newDocData.name.trim(),
      type: newDocData.type,
      size: newDocData.size,
      fileUrl: newDocData.fileUrl || editingDoc.fileUrl,
    };
    const updatedDocs = (selectedMember.documents || []).map((d) =>
      d.id === editingDoc.id ? updatedDoc : d
    );
    const updatedMember = { ...selectedMember, documents: updatedDocs };
    const updatedMembers = members.map((m) => (m.id === selectedMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setSelectedMember(updatedMember);
    setActiveModal("memberFolder");
    setEditingDoc(null);
    setNewDocData({ name: "", type: "Termo LGPD", size: "280 KB" });
    showToast(`Documento "${updatedDoc.name}" atualizado com sucesso!`);

    try {
      await saveMemberDocumentAction(selectedMember.id, updatedDoc);
    } catch (err) {
      console.error("Erro ao atualizar documento:", err);
    }
  };

  const handleDeleteDoc = async (docId: number) => {
    if (!selectedMember) return;
    if (!confirm("Deseja realmente remover este documento da pasta?")) return;
    const updatedDocs = (selectedMember.documents || []).filter((d) => d.id !== docId);
    const updatedMember = { ...selectedMember, documents: updatedDocs };
    const updatedMembers = members.map((m) => (m.id === selectedMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setSelectedMember(updatedMember);
    showToast("Documento removido da pasta.");

    try {
      await deleteMemberDocumentAction(docId);
    } catch (err) {
      console.error("Erro ao deletar documento:", err);
    }
  };

  // CRUD Feedbacks 1:1
  const handleOpenAddFeedback = () => {
    setNewFeedbackData({
      author: currentUser?.name ? `${currentUser.name} (${currentUser.role})` : "Camilly Meira (Diretora de RH)",
      text: "",
    });
    setActiveModal("addFeedback");
  };

  const handleSaveFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    const fb: FeedbackItem = {
      date: new Date().toLocaleDateString("pt-BR"),
      author: newFeedbackData.author.trim(),
      text: newFeedbackData.text.trim(),
    };
    const updatedMember = {
      ...selectedMember,
      feedbacks: [fb, ...(selectedMember.feedbacks || [])],
    };
    const updatedMembers = members.map((m) => (m.id === selectedMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setSelectedMember(updatedMember);
    setActiveModal("memberFolder");
    setNewFeedbackData({ author: "", text: "" });
    showToast("Feedback registrado com sucesso no dossiê!");

    try {
      await saveMemberFeedbackAction(selectedMember.id, fb);
    } catch (err) {
      console.error("Erro ao salvar feedback:", err);
    }
  };

  const handleOpenEditFeedback = (feedback: FeedbackItem, index: number) => {
    setEditingFeedback({ index, feedback });
    setNewFeedbackData({ author: feedback.author, text: feedback.text });
    setActiveModal("editFeedback");
  };

  const handleSaveEditedFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !editingFeedback) return;
    const updatedFb: FeedbackItem = {
      ...editingFeedback.feedback,
      author: newFeedbackData.author.trim(),
      text: newFeedbackData.text.trim(),
    };
    const updatedFeedbacks = (selectedMember.feedbacks || []).map((f, i) =>
      i === editingFeedback.index ? updatedFb : f
    );
    const updatedMember = { ...selectedMember, feedbacks: updatedFeedbacks };
    const updatedMembers = members.map((m) => (m.id === selectedMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setSelectedMember(updatedMember);
    setActiveModal("memberFolder");
    setEditingFeedback(null);
    setNewFeedbackData({ author: "", text: "" });
    showToast("Feedback atualizado com sucesso no dossiê!");

    try {
      await saveMemberFeedbackAction(selectedMember.id, updatedFb);
    } catch (err) {
      console.error("Erro ao atualizar feedback:", err);
    }
  };

  const handleDeleteFeedback = async (index: number) => {
    if (!selectedMember) return;
    if (!confirm("Deseja realmente remover este feedback do dossiê?")) return;
    const fbToDelete = (selectedMember.feedbacks || [])[index];
    const updatedFeedbacks = (selectedMember.feedbacks || []).filter((_, i) => i !== index);
    const updatedMember = { ...selectedMember, feedbacks: updatedFeedbacks };
    const updatedMembers = members.map((m) => (m.id === selectedMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setSelectedMember(updatedMember);
    showToast("Feedback removido do dossiê.");

    if (fbToDelete?.id) {
      try {
        await deleteMemberFeedbackAction(fbToDelete.id);
      } catch (err) {
        console.error("Erro ao deletar feedback:", err);
      }
    }
  };

  // CRUD Assiduidade / Presença
  const handleOpenAttendance = () => {
    if (!selectedMember) return;
    setAttendanceData({
      present: selectedMember.attendance?.present ?? 25,
      total: selectedMember.attendance?.total ?? 25,
      courses: selectedMember.attendance?.courses ?? 0,
      notes: selectedMember.attendance?.notes ?? "",
    });
    setActiveModal("attendance");
  };

  const handleSaveAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    const pct =
      attendanceData.total > 0
        ? `${Math.round((attendanceData.present / attendanceData.total) * 100)}%`
        : "100%";
    const attInfo = {
      percentage: pct,
      present: Number(attendanceData.present),
      total: Number(attendanceData.total),
      courses: Number(attendanceData.courses || 0),
      notes: attendanceData.notes || selectedMember.attendance?.notes || "Frequência atualizada pela coordenação de RH.",
    };
    const updatedMember = {
      ...selectedMember,
      attendance: attInfo,
    };
    const updatedMembers = members.map((m) => (m.id === selectedMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setSelectedMember(updatedMember);
    setActiveModal("memberFolder");
    showToast("Frequência e assiduidade atualizadas com sucesso!");

    try {
      await saveMemberAttendanceAction(selectedMember.id, attInfo);
    } catch (err) {
      console.error("Erro ao atualizar assiduidade:", err);
    }
  };

  return (
    <>
      {/* =======================================================================
           NAVBAR PRINCIPAL
           ======================================================================= */}
      <PortalHeader activeSection={activeSection} user={currentUser} onLogout={handleLogout} />
      <main id="conteudo" tabIndex={-1}>
      <section className="portal-hero" id="inicio">
        <div className="container">
          <div className="portal-hero-topline"><span>Enactus UniMetrocamp Wyden</span><span>Portal de pessoas</span></div>
          <div className="portal-hero-grid">
            <div className="portal-hero-copy">
              <p className="portal-eyebrow"><span /> Gente que faz acontecer</p>
              <h1>O nosso time.<br />Tudo mais <span>perto.</span></h1>
              <p>Um lugar para acompanhar as novidades, conhecer as pessoas e fazer parte do dia a dia da Enactus.</p>
              <div className="portal-hero-actions">
                <a href="#comunicados" className="btn portal-primary">Ver comunicados <ArrowRight size={18} /></a>
                <a href="#pastas" className="portal-text-link">Conheça o time <ArrowUpRight size={17} /></a>
              </div>
            </div>
            <figure className="portal-hero-image">
              <img src="/login-showcase.jpg" alt="Enactus UniMetrocamp Wyden: identidade do time e horta do projeto" width={1080} height={1080} fetchPriority="high" />
            </figure>
          </div>
            <nav className="portal-quicklinks" aria-label="Acesso rápido">
              <a href="#comunicados"><Megaphone size={21} strokeWidth={1.5} /><div><strong>Fique por dentro</strong><span>Comunicados e novidades do time</span></div><ArrowUpRight size={18} /></a>
              <a href="#calendario"><CalendarDays size={21} strokeWidth={1.5} /><div><strong>Organize sua semana</strong><span>Encontros, atividades e prazos</span></div><ArrowUpRight size={18} /></a>
              <a href="#processo-seletivo"><Users size={21} strokeWidth={1.5} /><div><strong>Construa com a gente</strong><span>Conheça o processo seletivo</span></div><ArrowUpRight size={18} /></a>
            </nav>
          <div className="portal-hero-bottom"><span>Recursos humanos · Feito para o nosso time</span><a href="#comunicados">Explore o portal <ArrowRight size={15} /></a></div>
        </div>
      </section>

      {/* =======================================================================
           SEÇÃO: COMUNICADOS DO RH
           ======================================================================= */}
      <section className="section" id="comunicados">
        <div className="container">
          <div className="section-header">
            <div className="section-header-left">
              <div className="section-eyebrow">01 / Acontece no time</div>
              <h2 className="section-title">No nosso mural</h2>
              <p className="section-desc">
                Novidades, orientações e lembretes para acompanhar a rotina do time.
              </p>
            </div>
            {currentUser && (
              <div>
                <Link
                  href="/admin?tab=comunicados"
                  className="btn btn-outline"
                  style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <i className="fas fa-edit"></i> Gerenciar Comunicados
                </Link>
              </div>
            )}
          </div>

          {/* Barra de Filtros e Busca */}
          <div className="filter-bar">
            <div className="filter-pills">
              {["todos", "cursos", "eventos", "geral", "urgentes"].map((f) => (
                <button
                  key={f}
                  className={`filter-btn comunicado-filter-btn ${comFilter === f ? "active" : ""}`}
                  aria-pressed={comFilter === f}
                  onClick={() => setComFilter(f)}
                >
                  {f === "todos" ? "Todos" : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className="search-input-wrapper">
              <i className="fas fa-search search-icon"></i>
              <input
                type="text"
                id="comunicadosSearch"
                aria-label="Buscar comunicados"
                value={comSearch}
                onChange={(e) => setComSearch(e.target.value)}
                placeholder="Buscar no mural"
              />
            </div>
          </div>

          <div className="results-bar" role="status"><span>{filteredComunicados.length} comunicado{filteredComunicados.length !== 1 ? "s" : ""}</span>{(comSearch || comFilter !== "todos") && <button onClick={() => { setComSearch(""); setComFilter("todos"); }}>Limpar filtros</button>}</div>
          {/* Grid de Comunicados Dinâmico */}
          <div className="comunicados-grid" id="comunicadosGrid">
            {filteredComunicados.length === 0 ? (
              <div
                style={{
                  gridColumn: "1 / -1",
                  textAlign: "center",
                  padding: "45px 20px",
                  background: "#fff",
                  borderRadius: "var(--radius-md)",
                  border: "1px dashed var(--color-border)",
                }}
              >
                <i className="fas fa-bell-slash" style={{ fontSize: "2.2rem", color: "var(--color-muted)", marginBottom: "12px", display: "block" }}></i>
                <h4 style={{ color: "var(--color-dark)", marginBottom: "6px", fontSize: "1.15rem" }}>
                  Nenhum comunicado encontrado
                </h4>
                <p style={{ color: "var(--color-muted)", fontSize: "0.9rem" }}>
                  {comunicados.length === 0 ? "Os próximos avisos do time aparecerão aqui." : "Tente outra palavra ou limpe os filtros para ver todos os comunicados."}
                </p>
              </div>
            ) : (
              filteredComunicados.map((item) => {
                const badgeClass = getCategoryBadgeClass(item.category);
                const isUrgent = item.category === "urgentes" || item.priority === "Urgente";

                return (
                  <article key={item.id} className={`comunicado-card ${isUrgent ? "urgent" : ""}`}>
                    <div>
                      <div className="card-meta">
                        <span className={`badge ${badgeClass}`}>{item.categoryName}</span>
                        <span className="card-date">
                          <i className="far fa-calendar-alt"></i> {item.date}
                        </span>
                      </div>
                      <h3 className="card-title">{item.title}</h3>
                      <p className="card-summary">{item.summary}</p>
                    </div>
                    <div className="card-footer">
                      <div className="card-author">
                        <div className="card-author-avatar">{item.authorAvatar || "RH"}</div>
                        <span>{item.author}</span>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        {currentUser && (
                          <Link
                            href="/admin?tab=comunicados"
                            className="btn btn-outline btn-sm"
                            title="Editar no Painel"
                            style={{ padding: "6px 10px" }}
                          >
                            <i className="fas fa-edit"></i>
                          </Link>
                        )}
                        <button className="btn btn-outline btn-sm" onClick={() => handleOpenComunicado(item)}>
                          Ler comunicado <i className="fas fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* =======================================================================
           SEÇÃO: PASTAS DE CADA INTEGRANTE (DOSSIÊ DIGITAL)
           ======================================================================= */}
      <section className="section section-light" id="pastas">
        <div className="container">
          <div className="section-header">
            <div className="section-header-left">
              <div className="section-eyebrow">02 / Quem faz parte</div>
              <h2 className="section-title">Conheça o nosso time</h2>
              <p className="section-desc">
                Conheça as pessoas que constroem, participam e fazem a Enactus UniMetrocamp acontecer.
              </p>
            </div>
            {currentUser && (
              <div>
                <Link
                  href="/admin?tab=integrantes"
                  className="btn btn-outline"
                  style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <i className="fas fa-user-plus"></i> Gerenciar Integrantes
                </Link>
              </div>
            )}
          </div>

          {/* Barra de Filtros por Área e Busca */}
          <div className="filter-bar">
            <div className="filter-pills">
              {[
                { id: "todos", label: "Todas as Áreas" },
                { id: "diretoria", label: "Diretoria" },
                { id: "financeiro", label: "Financeiro" },
                { id: "marketing", label: "Marketing" },
                { id: "projetos", label: "Projetos" },
                { id: "rh", label: "Recursos Humanos" },
              ].map((f) => (
                <button
                  key={f.id}
                  className={`filter-btn member-filter-btn ${memberFilter === f.id ? "active" : ""}`}
                  aria-pressed={memberFilter === f.id}
                  onClick={() => setMemberFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="search-input-wrapper">
              <i className="fas fa-search search-icon"></i>
              <input
                type="text"
                id="membersSearch"
                aria-label="Buscar integrantes"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Buscar integrante, cargo ou curso..."
              />
            </div>
          </div>

          <div className="results-bar" role="status"><span>{filteredMembers.length} integrante{filteredMembers.length !== 1 ? "s" : ""}</span>{(memberSearch || memberFilter !== "todos") && <button onClick={() => { setMemberSearch(""); setMemberFilter("todos"); }}>Limpar filtros</button>}</div>
          {/* Grid de Pastas Dinâmico */}
          <div className="folders-grid" id="membersGrid">
            {filteredMembers.length === 0 ? (
              <div
                style={{
                  gridColumn: "1 / -1",
                  textAlign: "center",
                  padding: "45px 20px",
                  background: "#fff",
                  borderRadius: "var(--radius-md)",
                  border: "1px dashed var(--color-border)",
                }}
              >
                <i className="fas fa-folder-open" style={{ fontSize: "2.2rem", color: "var(--color-muted)", marginBottom: "12px", display: "block" }}></i>
                <h4 style={{ color: "var(--color-dark)", marginBottom: "6px", fontSize: "1.15rem" }}>
                  Nenhum integrante encontrado
                </h4>
                <p style={{ color: "var(--color-muted)", fontSize: "0.9rem" }}>
                  {members.length === 0 ? "Os perfis do time aparecerão aqui assim que forem publicados." : "Tente outro nome ou limpe os filtros para ver todo o time."}
                </p>
              </div>
            ) : (
              filteredMembers.map((member) => {
                const initials = member.name.split(" ").map((n) => n[0]).slice(0, 2).join("");
                return (
                  <div
                    key={member.id}
                    className="folder-card info-board-card"
                    role="button"
                    tabIndex={0}
                    aria-label={`Conhecer ${member.name}`}
                    onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); handleOpenMember(member); } }}
                    onClick={() => handleOpenMember(member)}
                  >
                    <div className="folder-card-header">
                      <div className={`member-avatar ${member.avatarClass || ""} online`}>
                        {initials}
                      </div>
                      <div className="member-info">
                        <h4>{member.name}</h4>
                        <div className="member-role">{member.role}</div>
                      </div>
                    </div>

                    <ul className="folder-details-list">
                      <li>
                        <span className="detail-icon"><i className="fas fa-graduation-cap fa-fw"></i></span>
                        <span className="detail-content"><strong>Curso:</strong> {member.course}</span>
                      </li>
                      <li>
                        <span className="detail-icon"><i className="fas fa-building fa-fw"></i></span>
                        <span className="detail-content"><strong>Área:</strong> {member.departmentName}</span>
                      </li>
                      {member.collegeEntryDate && (
                        <li>
                          <span className="detail-icon"><i className="fas fa-university fa-fw"></i></span>
                          <span className="detail-content"><strong>Ingresso Faculdade:</strong> {member.collegeEntryDate}</span>
                        </li>
                      )}
                      <li>
                        <span className="detail-icon"><i className="fas fa-calendar-check fa-fw"></i></span>
                        <span className="detail-content"><strong>Ingresso Enactus:</strong> {member.entryDate}</span>
                      </li>
                      <li>
                        <span className="detail-icon"><i className="fas fa-heart fa-fw"></i></span>
                        <span className="detail-content"><strong>Hobby:</strong> {member.hobby || "Não informado"}</span>
                      </li>
                      <li>
                        <span className="detail-icon"><i className="fas fa-lightbulb fa-fw"></i></span>
                        <span className="detail-content"><strong>Curiosidade:</strong> {member.curiosity || "Não informada"}</span>
                      </li>
                    </ul>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* =======================================================================
           SEÇÃO: CALENDÁRIO & PRAZOS DO RH
           ======================================================================= */}
      <section className="section" id="calendario">
        <div className="container">
          <div className="section-header">
            <div className="section-header-left">
              <div className="section-eyebrow">03 / Na agenda</div>
              <h2 className="section-title">Encontros e próximos passos</h2>
            </div>
            {currentUser && (
              <div>
                <Link
                  href="/admin?tab=cronograma"
                  className="btn btn-outline"
                  style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <i className="fas fa-calendar-plus"></i> Gerenciar Cronograma
                </Link>
              </div>
            )}
          </div>

          <div className="events-timeline" id="eventsTimeline">
            {events.length === 0 && <p className="portal-empty">Nenhum evento publicado por enquanto. Os próximos encontros aparecerão aqui.</p>}
            {events.map((evt) => (
              <div key={evt.id} className="event-card">
                <div className="event-date-badge">
                  <span className="month">{evt.month}</span>
                  <span className="day">{evt.day}</span>
                </div>
                <div className="event-info">
                  <h4>{evt.title}</h4>
                  
                  {evt.timeLocation && (() => {
                    const trimmed = (evt.timeLocation || "").trim();
                    const urlMatch = trimmed.match(/(https?:\/\/[^\s]+)/);
                    if (urlMatch) {
                      const url = urlMatch[0];
                      const prefix = trimmed.replace(url, "").replace(/•\s*$/, "").trim();
                      const isMeeting = url.includes("teams") || url.includes("meet") || url.includes("zoom");
                      return (
                        <div className="event-location">
                          <i className={isMeeting ? "fas fa-video" : "far fa-clock"}></i>
                          <span className="event-location-text">
                            {prefix && <span>{prefix} • </span>}
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="event-link"
                              title={url}
                            >
                              {isMeeting ? "Acessar Reunião Online" : "Acessar Link"}{" "}
                              <i className="fas fa-external-link-alt" style={{ fontSize: "0.72rem", marginLeft: "2px" }}></i>
                            </a>
                          </span>
                        </div>
                      );
                    }
                    return (
                      <div className="event-location">
                        <i className="far fa-clock"></i>
                        <span className="event-location-text">{trimmed}</span>
                      </div>
                    );
                  })()}

                  {evt.description && (
                    <div className="event-desc">
                      {evt.description}
                    </div>
                  )}

                  <span
                    className="event-tag"
                    style={
                      evt.isUrgent
                        ? { color: "var(--status-urgent)", backgroundColor: "var(--status-urgent-bg)" }
                        : {}
                    }
                  >
                    {evt.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================================
           SEÇÃO: PROCESSO SELETIVO
           ======================================================================= */}
      <section className="section section-light" id="processo-seletivo">
        <div className="container">
          <div className="section-header">
            <div className="section-header-left">
              <div className="section-eyebrow">04 / Novas conexões</div>
              <h2 className="section-title">Seu próximo passo pode ser aqui.</h2>
              <p className="section-desc">
                Conheça as áreas e as etapas para fazer parte da Enactus UniMetrocamp.
              </p>
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              {currentUser && (
                <Link
                  href="/admin?tab=processo"
                  className="btn btn-outline"
                  style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <i className="fas fa-edit"></i> Gerenciar Etapas e Vagas
                </Link>
              )}
              <a className="btn btn-primary" href="https://www.instagram.com/enactusunimetrocampwyden" target="_blank" rel="noopener noreferrer">Saiba como participar <ArrowUpRight size={17} /></a>
            </div>
          </div>

          {processoEtapas.length === 0 && <p className="portal-empty">As etapas do próximo processo seletivo serão publicadas aqui. Acompanhe também o perfil do time.</p>}
          {/* Card Destaque do Processo Seletivo com Etapas */}
          <div
            hidden={processoEtapas.length === 0}
            style={{
              background: "var(--enactus-purple-dark)",
              borderRadius: "var(--radius-lg)",
              padding: "35px",
              color: "#fff",
              marginBottom: "35px",
              boxShadow: "var(--shadow-md)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                gap: "20px",
                position: "relative",
                zIndex: 2,
              }}
            >
              {processoEtapas.map((etapa) => (
                <div
                  key={etapa.id}
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: "var(--radius-md)",
                    padding: "20px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-heading)",
                      fontSize: "1.6rem",
                      fontWeight: 800,
                      color: "var(--enactus-yellow)",
                      marginBottom: "4px",
                    }}
                  >
                    {etapa.stepNumber}
                  </div>
                  <h4 style={{ fontSize: "1rem", marginBottom: "6px" }}>{etapa.title}</h4>
                  <p style={{ fontSize: "0.82rem", opacity: 0.9 }}>{etapa.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Grid de Áreas com Vagas */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
              gap: "20px",
              marginBottom: "10px",
            }}
          >
            {processoAreas.map((area) => (
              <div
                key={area.id}
                style={{
                  background: "#fff",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  padding: "22px",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div style={{ color: "var(--enactus-purple)", fontSize: "1.5rem", marginBottom: "10px" }}>
                  <i className={area.icon || "fas fa-users"}></i>
                </div>
                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "6px" }}>{area.title}</h4>
                <p style={{ fontSize: "0.85rem", color: "var(--color-muted)", lineHeight: 1.5 }}>
                  {area.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================================
           RODAPÉ (Inspirado no design de enactus.org.br)
           ======================================================================= */}
      </main>
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <img src="/logo-enactus-brasil.svg" alt="Logo Enactus Brasil" />
              <p>
                Acreditamos que investindo em estudantes que aplicam a ação empreendedora e empoderam outras pessoas,{" "}
                <strong>criamos um mundo melhor para todos nós</strong>.
              </p>
              <div className="footer-socials">
                <a
                  href="https://www.instagram.com/enactusunimetrocampwyden"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn"
                  title="Instagram Enactus UniMetrocamp Wyden"
                  aria-label="Instagram Enactus UniMetrocamp Wyden"
                >
                  <i className="fab fa-instagram"></i>
                </a>
                <a
                  href="https://www.linkedin.com/company/enactus-brasil"
                  aria-label="LinkedIn Enactus Brasil"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn"
                  title="LinkedIn"
                >
                  <i className="fab fa-linkedin-in"></i>
                </a>
              </div>
            </div>

            <div className="footer-col">
              <h5>Navegação Rápida</h5>
              <ul className="footer-links">
                <li><a href="#inicio"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Início</a></li>
                <li><a href="#comunicados"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Mural de Comunicados</a></li>
                <li><a href="#pastas"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Gestão de Integrantes</a></li>
                <li><a href="#calendario"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Calendário e Prazos</a></li>
                <li><a href="#processo-seletivo"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Processo Seletivo</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h5>Fale com o RH</h5>
              <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                <i className="fas fa-map-marker-alt" style={{ color: "var(--enactus-yellow)" }}></i> <strong>Campus UniMetrocamp:</strong><br />
                Rua Dr. Sales de Oliveira, 1661 - Vila Industrial, Campinas - SP
              </p>
            </div>
          </div>

          <div className="footer-bottom">
            <div>
              &copy; 2026 <strong>RH Enactus UniMetrocamp Wyden</strong>. Todos os direitos reservados.
            </div>
            <div>
              Inspirado na identidade oficial de{" "}
              <a href="https://enactus.org.br" target="_blank" rel="noopener noreferrer" style={{ color: "var(--enactus-yellow)", fontWeight: 600 }}>
                Enactus Brasil
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* =======================================================================
           MODAL 1: VISUALIZAR COMUNICADO COMPLETO
           ======================================================================= */}
      {activeModal === "viewComunicado" && selectedComunicado && (
        <div className="modal-overlay active" id="viewComunicadoModal">
          <div className="modal-container">
            <div className="modal-header">
              <h3 id="viewComunicadoTitle">
                <i className="fas fa-bullhorn"></i> {selectedComunicado.title}
              </h3>
              <button className="modal-close" aria-label="Fechar" onClick={() => setActiveModal(null)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div
                id="viewComunicadoMeta"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  marginBottom: "20px",
                  paddingBottom: "14px",
                  borderBottom: "1px solid var(--color-border)",
                  flexWrap: "wrap",
                }}
              >
                <span className={`badge ${getCategoryBadgeClass(selectedComunicado.category)}`}>
                  {selectedComunicado.categoryName}
                </span>
                <span style={{ fontSize: "0.85rem", color: "var(--color-muted)" }}>
                  <i className="far fa-calendar-alt"></i> Publicado em {selectedComunicado.date}
                </span>
                <span style={{ fontSize: "0.85rem", color: "var(--color-muted)" }}>
                  <i className="far fa-user"></i> Autor: <strong>{selectedComunicado.author}</strong>
                </span>
              </div>
              <div id="viewComunicadoBody">
                <div style={{ fontSize: "0.95rem", color: "var(--color-dark)" }}>
                  {selectedComunicado.content.split("\n\n").map((p, idx) => (
                    <p key={idx} style={{ marginBottom: "14px", lineHeight: 1.6 }}>
                      {p}
                    </p>
                  ))}
                </div>
                <div
                  style={{
                    marginTop: "25px",
                    padding: "16px 20px",
                    backgroundColor: "var(--color-light-bg)",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <i className="fas fa-paperclip" style={{ color: "var(--enactus-purple)", fontSize: "1.3rem" }}></i>
                    <div>
                      <strong style={{ fontSize: "0.88rem", display: "block" }}>
                        Documento / Anexo Oficial do Comunicado
                      </strong>
                      <span style={{ fontSize: "0.78rem", color: "var(--color-muted)" }}>
                        Formato PDF • Arquivo Oficial RH Enactus UniMetrocamp
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => showToast("Download do documento do comunicado iniciado!")}
                  >
                    <i className="fas fa-download"></i> Baixar Arquivo
                  </button>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setActiveModal(null)}>
                Fechar
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  showToast("Comunicado marcado como lido!");
                  setActiveModal(null);
                }}
              >
                <i className="fas fa-check"></i> Ciente do Comunicado
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL 3: PASTA DO INTEGRANTE (DOSSIÊ DIGITAL COM ABAS)
           ======================================================================= */}
      {activeModal === "memberFolder" && selectedMember && (
        <div className="modal-overlay active" id="memberFolderModal">
          <div className="modal-container large">
            <div className="modal-header">
              <div>
                <h3 id="modalMemberName" style={{ marginBottom: "2px" }}>
                  <i className="fas fa-folder-open"></i> {selectedMember.name}
                </h3>
                <span id="modalMemberRole" style={{ fontSize: "0.85rem", color: "var(--enactus-yellow-hover)", fontWeight: 600 }}>
                  {selectedMember.role}
                </span>
              </div>
              <button className="modal-close" aria-label="Fechar" onClick={() => setActiveModal(null)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              {/* Navegação por Abas */}
              <div className="modal-tabs">
                <button
                  className={`modal-tab-btn ${activeMemberTab === "tabPerfil" ? "active" : ""}`}
                  onClick={() => setActiveMemberTab("tabPerfil")}
                >
                  <i className="fas fa-user-circle"></i> Perfil & Dados
                </button>
                <button
                  className={`modal-tab-btn ${activeMemberTab === "tabDocumentos" ? "active" : ""}`}
                  onClick={() => setActiveMemberTab("tabDocumentos")}
                >
                  <i className="fas fa-file-alt"></i> Documentos da Pasta
                </button>

                <button
                  className={`modal-tab-btn ${activeMemberTab === "tabPresenca" ? "active" : ""}`}
                  onClick={() => setActiveMemberTab("tabPresenca")}
                >
                  <i className="fas fa-calendar-check"></i> Frequência & Horas
                </button>
                <button
                  className={`modal-tab-btn ${activeMemberTab === "tabDadosSensiveis" ? "active" : ""}`}
                  style={{ color: activeMemberTab === "tabDadosSensiveis" ? "#dc2626" : undefined }}
                  onClick={() => setActiveMemberTab("tabDadosSensiveis")}
                >
                  <i className="fas fa-shield-alt" style={{ color: "#dc2626" }}></i> Dados Sensíveis <i className="fas fa-lock" style={{ fontSize: "0.75rem", color: "#dc2626" }}></i>
                </button>
              </div>

              {/* Conteúdo das Abas */}
              {activeMemberTab === "tabPerfil" && (
                <div className="tab-pane active" id="tabPerfil">
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                    <div style={{ background: "var(--color-light-bg)", padding: "18px", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)" }}>
                      <h5 style={{ fontSize: "0.95rem", color: "var(--enactus-purple)", marginBottom: "12px", fontWeight: 700 }}>
                        <i className="fas fa-university"></i> Dados Acadêmicos
                      </h5>
                      <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                        <strong>Instituição:</strong> Centro Universitário UniMetrocamp Wyden
                      </p>
                      <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                        <strong>Curso:</strong> {selectedMember.course}
                      </p>
                      <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                        <strong>Semestre:</strong> {selectedMember.semester}
                      </p>
                      {selectedMember.collegeEntryDate && (
                        <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                          <strong>Ingresso Faculdade:</strong> {selectedMember.collegeEntryDate}
                        </p>
                      )}
                      <p style={{ fontSize: "0.88rem" }}>
                        <strong>Matrícula:</strong> Ativa no Semestre 2026
                      </p>
                    </div>
                    <div style={{ background: "var(--color-light-bg)", padding: "18px", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)" }}>
                      <h5 style={{ fontSize: "0.95rem", color: "var(--enactus-purple)", marginBottom: "12px", fontWeight: 700 }}>
                        <i className="fas fa-id-badge"></i> Trajetória no Time
                      </h5>
                      <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                        <strong>Cargo Atual:</strong> {selectedMember.role}
                      </p>
                      <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                        <strong>Área:</strong> {selectedMember.departmentName}
                      </p>
                      <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                        <strong>Ingresso Enactus:</strong> {selectedMember.entryDate}
                      </p>
                      <p style={{ fontSize: "0.88rem" }}>
                        <strong>Status:</strong> <span className="badge badge-general">{selectedMember.status}</span>
                      </p>
                    </div>
                  </div>

                  <div style={{ marginTop: "15px", background: "var(--color-light-bg)", padding: "18px", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)" }}>
                    <h5 style={{ fontSize: "0.95rem", color: "var(--enactus-purple)", marginBottom: "14px", fontWeight: 700 }}>
                      <i className="fas fa-star"></i> Pessoal & Curiosidades
                    </h5>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "10px", fontSize: "0.88rem", lineHeight: 1.45 }}>
                      <span style={{ width: "20px", minWidth: "20px", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--enactus-purple)", marginTop: "1px" }}>
                        <i className="fas fa-heart fa-fw"></i>
                      </span>
                      <div style={{ flex: 1 }}>
                        <strong>Hobby:</strong> {selectedMember.hobby || "Não informado"}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.88rem", lineHeight: 1.45 }}>
                      <span style={{ width: "20px", minWidth: "20px", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--enactus-purple)", marginTop: "1px" }}>
                        <i className="fas fa-lightbulb fa-fw"></i>
                      </span>
                      <div style={{ flex: 1 }}>
                        <strong>Uma Curiosidade:</strong> {selectedMember.curiosity || "Não informada"}
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: "15px", background: "var(--color-light-bg)", padding: "18px", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)" }}>
                    <h5 style={{ fontSize: "0.95rem", color: "var(--enactus-purple)", marginBottom: "12px", fontWeight: 700 }}>
                      <i className="fas fa-address-book"></i> Contatos do Voluntário
                    </h5>
                    <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", fontSize: "0.88rem" }}>
                      <div>
                        <i className="far fa-envelope" style={{ color: "var(--enactus-purple)" }}></i> <strong>E-mail:</strong> {selectedMember.email}
                      </div>
                      <div>
                        <i className="fab fa-whatsapp" style={{ color: "#10b981" }}></i> <strong>WhatsApp:</strong> {selectedMember.phone}
                      </div>
                      <div>
                        <i className="fab fa-linkedin" style={{ color: "#0d6efd" }}></i>{" "}
                        <a href={selectedMember.linkedin} target="_blank" rel="noopener noreferrer">
                          Perfil LinkedIn
                        </a>
                      </div>
                    </div>
                  </div>

                  {(selectedMember.birthDate || selectedMember.rg || selectedMember.cpf) && (
                    <div style={{ marginTop: "15px", background: "#fef2f2", padding: "18px", borderRadius: "var(--radius-sm)", border: "1px solid #fecaca" }}>
                      <h5 style={{ fontSize: "0.95rem", color: "#dc2626", marginBottom: "12px", fontWeight: 700 }}>
                        <i className="fas fa-user-shield"></i> Dados Pessoais & Documentação Confidencial <i className="fas fa-lock" style={{ marginLeft: "4px" }}></i>
                      </h5>
                      <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", fontSize: "0.88rem", color: "#dc2626" }}>
                        {selectedMember.birthDate && (
                          <div style={{ color: "#dc2626", fontWeight: 600 }}>
                            <strong>Data de Nascimento:</strong> {selectedMember.birthDate}
                          </div>
                        )}
                        {selectedMember.rg && (
                          <div style={{ color: "#dc2626", fontWeight: 600 }}>
                            <strong>RG:</strong> {selectedMember.rg}
                          </div>
                        )}
                        {selectedMember.cpf && (
                          <div style={{ color: "#dc2626", fontWeight: 600 }}>
                            <strong>CPF:</strong> {selectedMember.cpf}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeMemberTab === "tabDocumentos" && (
                <div className="tab-pane active" id="tabDocumentos">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                    <span style={{ fontSize: "0.88rem", color: "var(--color-muted)" }}>
                      {selectedMember.documents?.length || 0} documento(s) arquivado(s) na pasta
                    </span>
                    <button className="btn btn-primary btn-sm" onClick={() => setActiveModal("addDoc")}>
                      <i className="fas fa-file-upload"></i> Anexar Documento
                    </button>
                  </div>

                  <div className="docs-list">
                    {(selectedMember.documents || []).length === 0 ? (
                      <p style={{ color: "var(--color-muted)", fontSize: "0.88rem", fontStyle: "italic", padding: "12px 0" }}>
                        Nenhum documento arquivado até o momento.
                      </p>
                    ) : (
                      selectedMember.documents?.map((doc) => (
                        <div key={doc.id} className="doc-item">
                          <div className="doc-item-icon">
                            <i className="fas fa-file-pdf"></i>
                          </div>
                          <div className="doc-item-info">
                            <div className="doc-item-title">{doc.name}</div>
                            <div className="doc-item-meta">
                              {doc.type} • {doc.date} • {doc.size}
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => {
                                setViewingDoc(doc);
                                setActiveModal("viewDoc");
                              }}
                              style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                            >
                              <i className="fas fa-eye"></i> Ver
                            </button>
                            {currentUser && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => handleOpenEditDoc(doc)}
                                  title="Editar Documento"
                                  style={{ padding: "6px 10px" }}
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => handleDeleteDoc(doc.id)}
                                  title="Excluir Documento"
                                  style={{ padding: "6px 10px", color: "#dc3545", borderColor: "#fecdd3" }}
                                >
                                  <i className="fas fa-trash-alt"></i>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}



              {activeMemberTab === "tabPresenca" && (
                <div className="tab-pane active" id="tabPresenca">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "24px",
                      background: "var(--color-light-bg)",
                      padding: "22px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--color-border)",
                      marginBottom: "20px",
                    }}
                  >
                    <div
                      style={{
                        width: "85px",
                        height: "85px",
                        borderRadius: "50%",
                        border: "4px solid var(--enactus-purple)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "var(--font-heading)",
                        fontSize: "1.5rem",
                        fontWeight: 800,
                        color: "var(--enactus-purple)",
                        flexShrink: 0,
                      }}
                    >
                      {selectedMember.attendance?.percentage || "100%"}
                    </div>
                    <div>
                      <h4 style={{ fontSize: "1.1rem", marginBottom: "4px", color: "var(--color-dark)" }}>
                        Índice de Presença Semestral
                      </h4>
                      <p style={{ fontSize: "0.88rem", color: "var(--color-muted)", marginBottom: "6px" }}>
                        Total de {selectedMember.attendance?.present || 0} presenças registradas em {selectedMember.attendance?.total || 0} reuniões convocadas • {selectedMember.attendance?.courses || 0} cursos realizados.
                      </p>
                      <p style={{ fontSize: "0.85rem", color: "var(--status-success)", fontWeight: 600 }}>
                        <i className="fas fa-check-circle"></i> Membro com assiduidade regular
                      </p>
                    </div>
                  </div>
                  <div style={{ background: "#fff", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", padding: "18px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--enactus-purple)", margin: 0 }}>
                        <i className="fas fa-clipboard-check"></i> Parecer da Equipe de RH
                      </h5>
                      {currentUser && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={handleOpenAttendance}
                        >
                          <i className="fas fa-edit"></i> Atualizar Frequência
                        </button>
                      )}
                    </div>
                    <p style={{ fontSize: "0.9rem", color: "var(--color-dark-subtle)", lineHeight: 1.6, margin: 0 }}>
                      {selectedMember.attendance?.notes || "Assiduidade regular."}
                    </p>
                  </div>
                </div>
              )}

              {/* Aba 5: Dados Sensíveis (Diversidade & Inclusão) */}
              {activeMemberTab === "tabDadosSensiveis" && (
                <div className="tab-pane active" id="tabDadosSensiveis">
                  {/* Painel de Dados Pessoais & Documentação Confidencial */}
                  <div style={{ background: "#fef2f2", padding: "20px 24px", borderRadius: "var(--radius-sm)", border: "1px solid #fecaca", marginBottom: "20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                      <i className="fas fa-user-shield" style={{ color: "#dc2626", fontSize: "1.15rem" }}></i>
                      <h4 style={{ color: "#dc2626", margin: 0, fontWeight: 700, fontSize: "1.05rem" }}>
                        Dados Pessoais & Documentação Confidencial <i className="fas fa-lock" style={{ fontSize: "0.85rem" }}></i>
                      </h4>
                    </div>
                    <p style={{ color: "#991b1b", fontSize: "0.82rem", marginBottom: "16px" }}>
                      Documentação civil e dados de identificação pessoal sob sigilo de RH.
                    </p>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", fontSize: "0.9rem" }}>
                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          Data de Nascimento
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "1rem" }}>{selectedMember.birthDate || "Não informada"}</strong>
                      </div>

                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          RG
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "1rem" }}>{selectedMember.rg || "Não informado"}</strong>
                      </div>

                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          CPF
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "1rem" }}>{selectedMember.cpf || "Não informado"}</strong>
                      </div>

                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          <i className="far fa-envelope" style={{ marginRight: "6px" }}></i> E-mail <i className="fas fa-lock" style={{ fontSize: "0.7rem" }}></i>
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "0.95rem", wordBreak: "break-all" }}>{selectedMember.email || "Não informado"}</strong>
                      </div>

                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          <i className="fab fa-whatsapp" style={{ marginRight: "6px" }}></i> Telefone / WhatsApp <i className="fas fa-lock" style={{ fontSize: "0.7rem" }}></i>
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "1rem" }}>{selectedMember.phone || "Não informado"}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Painel de Dados Sensíveis (Diversidade & Inclusão) */}
                  <div style={{ background: "#fef2f2", padding: "24px", borderRadius: "var(--radius-sm)", border: "1px solid #fecaca" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                      <i className="fas fa-shield-alt" style={{ color: "#dc2626", fontSize: "1.2rem" }}></i>
                      <h4 style={{ color: "#dc2626", margin: 0, fontWeight: 700, fontSize: "1.05rem" }}>
                        Dados Sensíveis (Diversidade & Inclusão) <i className="fas fa-lock" style={{ fontSize: "0.85rem" }}></i>
                      </h4>
                    </div>
                    <p style={{ color: "#991b1b", fontSize: "0.82rem", marginBottom: "20px" }}>
                      Informações de caráter confidencial protegidas conforme diretrizes de privacidade e inclusão da Enactus.
                    </p>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", fontSize: "0.9rem" }}>
                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          <i className="fas fa-users" style={{ marginRight: "6px" }}></i> Raça / Etnia <i className="fas fa-lock" style={{ fontSize: "0.7rem" }}></i>
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "1rem" }}>{selectedMember.raca || "Não informado"}</strong>
                      </div>

                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          <i className="fas fa-venus-mars" style={{ marginRight: "6px" }}></i> Gênero <i className="fas fa-lock" style={{ fontSize: "0.7rem" }}></i>
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "1rem" }}>{selectedMember.genero || "Não informado"}</strong>
                      </div>

                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          <i className="fas fa-heart" style={{ marginRight: "6px" }}></i> Orientação Sexual <i className="fas fa-lock" style={{ fontSize: "0.7rem" }}></i>
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "1rem" }}>{selectedMember.orientacaoSexual || "Não informado"}</strong>
                      </div>

                      <div style={{ background: "#fff", padding: "14px 16px", borderRadius: "8px", border: "1px solid #fca5a5" }}>
                        <span style={{ display: "block", color: "#991b1b", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "4px" }}>
                          <i className="fas fa-universal-access" style={{ marginRight: "6px" }}></i> Tem Deficiência? (PCD) <i className="fas fa-lock" style={{ fontSize: "0.7rem" }}></i>
                        </span>
                        <strong style={{ color: "#dc2626", fontSize: "1rem" }}>{selectedMember.deficiencia || "Não informado"}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setActiveModal(null)}>
                Fechar Pasta
              </button>
              <button className="btn btn-primary" onClick={() => setActiveModal("addDoc")}>
                <i className="fas fa-file-upload"></i> Anexar Arquivo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: ANEXAR DOCUMENTO NA PASTA DO INTEGRANTE
           ======================================================================= */}
      {activeModal === "addDoc" && (
        <div className="modal-overlay active" id="addDocumentModal">
          <div className="modal-container">
            <div className="modal-header">
              <h3><i className="fas fa-file-upload"></i> Anexar Documento à Pasta</h3>
              <button
                className="modal-close"
                onClick={() => {
                  setActiveModal("memberFolder");
                  setNewDocData({ name: "", type: "Termo LGPD", size: "280 KB" });
                }}
              >
                &times;
              </button>
            </div>
            <form id="formAddDocument" onSubmit={handleSaveDoc}>
              <div className="modal-body">
                {/* Upload de Arquivo PDF */}
                <div className="form-group">
                  <label className="form-label">
                    Upload de Arquivo PDF *
                  </label>
                  {newDocData.fileName ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px 14px",
                        background: "#f8fafc",
                        border: "1.5px solid #cbd5e1",
                        borderRadius: "var(--radius-sm)",
                        gap: "10px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                        <i className="fas fa-file-pdf" style={{ color: "#e11d48", fontSize: "1.8rem", flexShrink: 0 }}></i>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--color-dark)", wordBreak: "break-all" }}>
                            {newDocData.fileName}
                          </div>
                          <div style={{ fontSize: "0.78rem", color: "#16a34a", display: "flex", alignItems: "center", gap: "4px" }}>
                            <i className="fas fa-check-circle"></i> {newDocData.size} • PDF pronto para upload
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewDocData((prev) => ({ ...prev, fileUrl: undefined, fileName: undefined }))}
                        className="btn btn-outline btn-sm"
                        style={{ color: "#dc3545", borderColor: "#fecdd3", flexShrink: 0 }}
                        title="Trocar arquivo"
                      >
                        <i className="fas fa-times"></i> Trocar
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="userPdfInput"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "22px 14px",
                        border: "2px dashed #cbd5e1",
                        borderRadius: "var(--radius-sm)",
                        background: "#fafafa",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        textAlign: "center",
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "var(--enactus-purple)";
                        e.currentTarget.style.background = "#f5f3ff";
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "#cbd5e1";
                        e.currentTarget.style.background = "#fafafa";
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "#cbd5e1";
                        e.currentTarget.style.background = "#fafafa";
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
                            showToast("Por favor, selecione um arquivo em formato PDF (.pdf).");
                            return;
                          }
                          const formattedSize =
                            file.size > 1024 * 1024
                              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                              : `${Math.round(file.size / 1024)} KB`;
                          const reader = new FileReader();
                          reader.onload = () => {
                            setNewDocData((prev) => ({
                              ...prev,
                              name: prev.name.trim() ? prev.name : file.name,
                              size: formattedSize,
                              fileUrl: reader.result as string,
                              fileName: file.name,
                            }));
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    >
                      <input
                        type="file"
                        id="userPdfInput"
                        accept=".pdf,application/pdf"
                        style={{ display: "none" }}
                        onChange={handlePdfUpload}
                      />
                      <i className="fas fa-file-pdf" style={{ fontSize: "2rem", color: "#e11d48", marginBottom: "8px" }}></i>
                      <span style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--color-dark)" }}>
                        Clique para anexar arquivo PDF
                      </span>
                      <span style={{ fontSize: "0.76rem", color: "var(--color-muted)", marginTop: "4px" }}>
                        Formatos aceitos: <strong>.pdf</strong> (arraste ou selecione)
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="docFileName">
                    Nome do Arquivo / Título *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="docFileName"
                    required
                    value={newDocData.name}
                    onChange={(e) => setNewDocData({ ...newDocData, name: e.target.value })}
                    placeholder="Ex: Termo_LGPD_Assinado.pdf"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="docFileType">
                    Tipo de Documento *
                  </label>
                  <select
                    className="form-control"
                    id="docFileType"
                    value={newDocData.type}
                    onChange={(e) => setNewDocData({ ...newDocData, type: e.target.value })}
                    required
                  >
                    <option value="Termo LGPD">Termo LGPD</option>
                    <option value="Termo Consentimento de Imagem">Termo Consentimento de Imagem</option>
                    <option value="Certificado">Certificado</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setActiveModal("memberFolder");
                    setNewDocData({ name: "", type: "Termo LGPD", size: "280 KB" });
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="fas fa-check"></i> Confirmar e Anexar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: VISUALIZAR DOCUMENTO NA PRÓPRIA PÁGINA
           ======================================================================= */}
      {activeModal === "viewDoc" && viewingDoc && (
        <div className="modal-overlay active" id="viewDocModal">
          <div className="modal-container" style={{ maxWidth: "900px", width: "95%" }}>
            <div className="modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <i className="fas fa-file-pdf" style={{ color: "#e11d48", fontSize: "1.3rem" }}></i>
                <div>
                  <h3 style={{ fontSize: "1.1rem", margin: 0 }}>
                    {viewingDoc.name}
                  </h3>
                  <div style={{ fontSize: "0.78rem", color: "var(--color-muted)", marginTop: "2px" }}>
                    {viewingDoc.type} • {viewingDoc.date} • {viewingDoc.size}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => {
                  setActiveModal("memberFolder");
                  setViewingDoc(null);
                }}
              >
                &times;
              </button>
            </div>
            <div className="modal-body" style={{ padding: "16px" }}>
              {viewingDoc.fileUrl ? (
                <div
                  style={{
                    width: "100%",
                    height: "72vh",
                    minHeight: "500px",
                    borderRadius: "var(--radius-sm)",
                    overflow: "hidden",
                    border: "1px solid var(--color-border)",
                    background: "#525659",
                  }}
                >
                  <iframe
                    src={viewingDoc.fileUrl}
                    title={viewingDoc.name}
                    style={{ width: "100%", height: "100%", border: "none" }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    padding: "45px 20px",
                    textAlign: "center",
                    background: "#f8fafc",
                    borderRadius: "var(--radius-sm)",
                    border: "1px dashed var(--color-border)",
                  }}
                >
                  <i
                    className="fas fa-file-alt"
                    style={{ fontSize: "3.5rem", color: "var(--enactus-purple)", marginBottom: "16px" }}
                  ></i>
                  <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--color-dark)", marginBottom: "8px" }}>
                    {viewingDoc.name}
                  </h3>
                  <p style={{ color: "var(--color-muted)", fontSize: "0.9rem", maxWidth: "480px", margin: "0 auto 20px" }}>
                    Este documento está registrado no sistema como <strong>{viewingDoc.type}</strong> ({viewingDoc.size}) datado de {viewingDoc.date}.
                  </p>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      background: "#ffffff",
                      padding: "10px 18px",
                      borderRadius: "8px",
                      border: "1px solid var(--color-border)",
                      fontSize: "0.85rem",
                      color: "var(--color-dark-subtle)",
                    }}
                  >
                    <i className="fas fa-info-circle" style={{ color: "var(--enactus-purple)" }}></i>
                    <span>Para visualizar o arquivo PDF embutido nesta tela, anexe um arquivo PDF na pasta.</span>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setActiveModal("memberFolder");
                  setViewingDoc(null);
                }}
              >
                Voltar à Pasta
              </button>
              {viewingDoc.fileUrl && (
                <>
                  <a
                    href={viewingDoc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                  >
                    <i className="fas fa-external-link-alt"></i> Abrir em Nova Aba
                  </a>
                  <a
                    href={viewingDoc.fileUrl}
                    download={viewingDoc.name.toLowerCase().endsWith(".pdf") ? viewingDoc.name : `${viewingDoc.name}.pdf`}
                    className="btn btn-primary btn-sm"
                    style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                  >
                    <i className="fas fa-download"></i> Baixar Arquivo
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: EDITAR DOCUMENTO NA PASTA DO INTEGRANTE
           ======================================================================= */}
      {activeModal === "editDoc" && editingDoc && (
        <div className="modal-overlay active" id="editDocumentModal">
          <div className="modal-container">
            <div className="modal-header">
              <h3><i className="fas fa-edit"></i> Editar Documento do Dossiê</h3>
              <button className="modal-close" onClick={() => { setActiveModal("memberFolder"); setEditingDoc(null); }}>
                &times;
              </button>
            </div>
            <form id="formEditDocument" onSubmit={handleSaveEditedDoc}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="editDocName">
                    Nome do Arquivo / Título *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="editDocName"
                    required
                    value={newDocData.name}
                    onChange={(e) => setNewDocData({ ...newDocData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="editDocType">
                    Tipo de Documento *
                  </label>
                  <select
                    className="form-control"
                    id="editDocType"
                    value={newDocData.type}
                    onChange={(e) => setNewDocData({ ...newDocData, type: e.target.value })}
                    required
                  >
                    <option value="Termo LGPD">Termo LGPD</option>
                    <option value="Termo Consentimento de Imagem">Termo Consentimento de Imagem</option>
                    <option value="Certificado">Certificado</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => { setActiveModal("memberFolder"); setEditingDoc(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="fas fa-save"></i> Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: REGISTRAR FEEDBACK 1:1
           ======================================================================= */}
      {activeModal === "addFeedback" && (
        <div className="modal-overlay active" id="addFeedbackModal">
          <div className="modal-container">
            <div className="modal-header">
              <h3><i className="fas fa-comment-medical"></i> Registrar Feedback 1:1</h3>
              <button className="modal-close" onClick={() => setActiveModal("memberFolder")}>
                &times;
              </button>
            </div>
            <form id="formAddFeedback" onSubmit={handleSaveFeedback}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="addFbAuthor">
                    Liderança / Responsável *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="addFbAuthor"
                    required
                    value={newFeedbackData.author}
                    onChange={(e) => setNewFeedbackData({ ...newFeedbackData, author: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="addFbText">
                    Parecer do Encontro & Metas de Desenvolvimento *
                  </label>
                  <textarea
                    className="form-control"
                    id="addFbText"
                    rows={5}
                    required
                    value={newFeedbackData.text}
                    onChange={(e) => setNewFeedbackData({ ...newFeedbackData, text: e.target.value })}
                    placeholder="Registre os pontos fortes identificados, acordos de entrega e próximos passos do plano de desenvolvimento..."
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setActiveModal("memberFolder")}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="fas fa-save"></i> Registrar no Dossiê
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: EDITAR FEEDBACK 1:1
           ======================================================================= */}
      {activeModal === "editFeedback" && editingFeedback && (
        <div className="modal-overlay active" id="editFeedbackModal">
          <div className="modal-container">
            <div className="modal-header">
              <h3><i className="fas fa-edit"></i> Editar Feedback 1:1</h3>
              <button className="modal-close" onClick={() => { setActiveModal("memberFolder"); setEditingFeedback(null); }}>
                &times;
              </button>
            </div>
            <form id="formEditFeedback" onSubmit={handleSaveEditedFeedback}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="editFbAuthor">
                    Liderança / Responsável *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="editFbAuthor"
                    required
                    value={newFeedbackData.author}
                    onChange={(e) => setNewFeedbackData({ ...newFeedbackData, author: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="editFbText">
                    Parecer do Encontro & Metas de Desenvolvimento *
                  </label>
                  <textarea
                    className="form-control"
                    id="editFbText"
                    rows={5}
                    required
                    value={newFeedbackData.text}
                    onChange={(e) => setNewFeedbackData({ ...newFeedbackData, text: e.target.value })}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => { setActiveModal("memberFolder"); setEditingFeedback(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="fas fa-save"></i> Atualizar Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: ATUALIZAR ASSIDUIDADE / FREQUÊNCIA
           ======================================================================= */}
      {activeModal === "attendance" && selectedMember && (
        <div className="modal-overlay active" id="homeAttendanceModal">
          <div className="modal-container">
            <div className="modal-header">
              <h3><i className="fas fa-calendar-check"></i> Atualizar Frequência & Assiduidade</h3>
              <button className="modal-close" onClick={() => setActiveModal("memberFolder")}>
                &times;
              </button>
            </div>
            <form id="formAttendance" onSubmit={handleSaveAttendance}>
              <div className="modal-body">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "15px", alignItems: "flex-end" }}>
                  <div className="form-group" style={{ marginBottom: "16px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                    <label
                      className="form-label"
                      htmlFor="homeAttPresent"
                      style={{ minHeight: "44px", display: "flex", alignItems: "flex-end", marginBottom: "6px", lineHeight: "1.25" }}
                    >
                      Presenças Confirmadas *
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="homeAttPresent"
                      min={0}
                      required
                      style={{ height: "42px" }}
                      value={attendanceData.present}
                      onChange={(e) => setAttendanceData({ ...attendanceData, present: Number(e.target.value) })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: "16px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                    <label
                      className="form-label"
                      htmlFor="homeAttTotal"
                      style={{ minHeight: "44px", display: "flex", alignItems: "flex-end", marginBottom: "6px", lineHeight: "1.25" }}
                    >
                      Total de Reuniões Convocadas *
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="homeAttTotal"
                      min={1}
                      required
                      style={{ height: "42px" }}
                      value={attendanceData.total}
                      onChange={(e) => setAttendanceData({ ...attendanceData, total: Number(e.target.value) })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: "16px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                    <label
                      className="form-label"
                      htmlFor="homeAttCourses"
                      style={{ minHeight: "44px", display: "flex", alignItems: "flex-end", marginBottom: "6px", lineHeight: "1.25" }}
                    >
                      Cursos Realizados *
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="homeAttCourses"
                      min={0}
                      required
                      style={{ height: "42px" }}
                      value={attendanceData.courses}
                      onChange={(e) => setAttendanceData({ ...attendanceData, courses: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="homeAttNotes">
                    Parecer / Observações do RH
                  </label>
                  <textarea
                    className="form-control"
                    id="homeAttNotes"
                    rows={3}
                    value={attendanceData.notes}
                    onChange={(e) => setAttendanceData({ ...attendanceData, notes: e.target.value })}
                    placeholder="Ex: Frequência regular com 100% de presença nas reuniões gerais."
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setActiveModal("memberFolder")}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="fas fa-check"></i> Salvar Assiduidade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notice */}
      <div role="status" aria-live="polite" id="toastNotice" className={`toast-notice ${toastMsg ? "show" : ""}`}>
        {toastMsg}
      </div>
    </>
  );
}
