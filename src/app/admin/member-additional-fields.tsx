import { useId, useRef, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { memberFieldLimits, type MemberCustomField } from "@/lib/member-fields";
import { Confirm } from "./workspace";

export type DraftField = MemberCustomField & { id: number; editingName?: boolean };
type Props = {
  fields: DraftField[];
  errorFor: (key: string) => string | undefined;
  onAdd: () => void;
  onChange: (id: number, patch: Partial<Pick<DraftField, "label" | "value" | "editingName">>) => void;
  onRemove: (id: number) => void;
};

export function fieldName(id: number, part: "label" | "value") {
  return `extra-${id}-${part}`;
}

export function AdditionalFields({ fields, errorFor, onAdd, onChange, onRemove }: Props) {
  const prefix = useId();
  const addButton = useRef<HTMLButtonElement>(null);
  const [removing, setRemoving] = useState<DraftField>();
  const full = fields.length >= memberFieldLimits.perTab;

  function remove(id: number) {
    setRemoving(undefined);
    onRemove(id);
    requestAnimationFrame(() => addButton.current?.focus());
  }

  return (
    <div className="enroll-extras">
      {fields.map(({ id, label, value, editingName }, index) => {
        const nameKey = fieldName(id, "label");
        const valueKey = fieldName(id, "value");
        const nameError = errorFor(nameKey);
        const valueError = errorFor(valueKey);
        const showName = editingName || !!nameError;
        const title = label.trim() || `campo ${index + 1}`;
        return (
          <div key={id} className="enroll-extra" role="group" aria-label={`Campo adicional ${index + 1}`}>
            <div className={showName ? "rh-pair" : undefined}>
              {showName && (
                <label className="rh-field">
                  Nome do campo
                  <input name={nameKey} value={label} maxLength={memberFieldLimits.label} required
                    placeholder="Ex. Idiomas" aria-label="Nome do campo"
                    aria-invalid={!!nameError} aria-describedby={nameError ? prefix + nameKey : undefined}
                    onChange={e => onChange(id, { label: e.target.value, editingName: true })}
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        const content = e.currentTarget.form?.elements.namedItem(valueKey);
                        if (content instanceof HTMLElement) content.focus();
                      }
                    }} />
                  {nameError && <span className="enroll-error" id={prefix + nameKey}>{nameError}</span>}
                </label>
              )}
              <label className="rh-field">
                {showName ? "Conteúdo" : label}
                <textarea name={valueKey} value={value} rows={1} maxLength={memberFieldLimits.value} required
                  placeholder="Digite o conteúdo" aria-label={showName ? "Conteúdo" : label}
                  aria-invalid={!!valueError} aria-describedby={valueError ? prefix + valueKey : undefined}
                  onChange={e => onChange(id, { value: e.target.value })} />
                {valueError && <span className="enroll-error" id={prefix + valueKey}>{valueError}</span>}
              </label>
            </div>
            <div className="enroll-extra-tools">
              {!showName && <button className="rh-icon" type="button" title="Renomear campo" aria-label={`Renomear ${title}`}
                onClick={() => onChange(id, { editingName: true })}><Pencil size={16} /></button>}
              <button className="rh-icon danger" type="button" title="Remover campo" aria-label={`Remover ${title}`}
                onClick={() => label.trim() || value.trim() ? setRemoving(fields[index]) : remove(id)}>
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        );
      })}
      <button className="enroll-add" ref={addButton} type="button" onClick={onAdd} disabled={full}>
        {!full && <Plus size={17} aria-hidden="true" />}
        {full ? "Limite de campos atingido nesta aba" : "Adicionar campo"}
      </button>
      {removing && <Confirm title="Remover campo?" confirmLabel="Remover campo"
        description={`Ao salvar a ficha, ${removing.label.trim() ? "“" + removing.label.trim() + "”" : "este campo"} e seu conteúdo serão removidos apenas deste integrante.`}
        onClose={() => setRemoving(undefined)} onConfirm={() => remove(removing.id)} />}
    </div>
  );
}
