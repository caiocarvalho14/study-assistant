// src/components/MarcacaoModal.tsx
"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Modal } from "@/components/modal/Modal";
import { errorMessage } from "@/lib/estudos";
import { btnPrimary, btnSecondary, inputClass, inputErrorClass } from "@/lib/ui";
import type { MarcacaoInput } from "@/types/calendario";

type MarcacaoModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  initial: MarcacaoInput;
  submitLabel: string;
  /** salva a marcação; o modal fecha sozinho quando a promessa resolve */
  onSubmit: (values: MarcacaoInput) => Promise<void>;
};

export function MarcacaoModal(props: MarcacaoModalProps) {
  return (
    <Modal
      open={props.open}
      onClose={props.onClose}
      title={props.title}
      description={props.description}
    >
      <MarcacaoBody {...props} />
    </Modal>
  );
}

function MarcacaoBody({ onClose, initial, submitLabel, onSubmit }: MarcacaoModalProps) {
  const baseId = useId();
  const [nome, setNome] = useState(initial.nome);
  const [data, setData] = useState(initial.data);
  const [obs, setObs] = useState(initial.obs);
  const [errors, setErrors] = useState<{ nome?: string; data?: string }>({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const found: { nome?: string; data?: string } = {};
    if (!nome.trim()) found.nome = "Dê um nome para a marcação.";
    if (!data) found.data = "Escolha a data.";
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSaving(true);

    try {
      await onSubmit({ nome: nome.trim(), data, obs: obs.trim() });
      onClose();
    } catch (err) {
      setSubmitError(errorMessage(err));
      setSaving(false);
    }
  }

  const label = "mb-1.5 block text-sm font-medium text-gray-700";

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6">
      <div className="space-y-4">
        <div>
          <label htmlFor={`${baseId}-nome`} className={label}>
            Nome
          </label>
          <input
            id={`${baseId}-nome`}
            type="text"
            value={nome}
            placeholder="Ex.: Entrega do trabalho, simulado em grupo"
            onChange={(e) => {
              setNome(e.target.value);
              if (errors.nome) setErrors((current) => ({ ...current, nome: undefined }));
            }}
            disabled={saving}
            aria-invalid={errors.nome ? true : undefined}
            className={errors.nome ? inputErrorClass : inputClass}
          />
          {errors.nome && <p className="mt-1.5 text-xs text-red-600">{errors.nome}</p>}
        </div>

        <div>
          <label htmlFor={`${baseId}-data`} className={label}>
            Data
          </label>
          <input
            id={`${baseId}-data`}
            type="date"
            value={data}
            onChange={(e) => {
              setData(e.target.value);
              if (errors.data) setErrors((current) => ({ ...current, data: undefined }));
            }}
            disabled={saving}
            aria-invalid={errors.data ? true : undefined}
            className={errors.data ? inputErrorClass : inputClass}
          />
          {errors.data && <p className="mt-1.5 text-xs text-red-600">{errors.data}</p>}
        </div>

        <div>
          <label htmlFor={`${baseId}-obs`} className={label}>
            Observações
          </label>
          <textarea
            id={`${baseId}-obs`}
            rows={3}
            value={obs}
            onChange={(e) => setObs(e.target.value)}
            disabled={saving}
            className={`${inputClass} resize-none`}
          />
          <p className="mt-1.5 text-xs text-gray-500">Opcional.</p>
        </div>
      </div>

      {submitError && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {submitError}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onClose} disabled={saving} className={btnSecondary}>
          Cancelar
        </button>
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? "Salvando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}