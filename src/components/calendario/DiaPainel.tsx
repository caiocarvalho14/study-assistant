// src/components/calendario/DiaPainel.tsx
"use client";

import Link from "next/link";
import { Clock, ExternalLink, Flag, Pencil, Plus, Trash2 } from "lucide-react";
import { ProgressBar } from "@/components/ProgressBar";
import { diasAte, formatarDataLonga } from "@/lib/datas";
import { rotuloPreparacao } from "@/lib/sessoes";
import { formatarTempo } from "@/lib/tempo";
import { iconBtn, iconBtnDanger } from "@/lib/ui";
import type { EstadoSessoes, Marcacao, ProvaCalendario } from "@/types/calendario";

type DiaPainelProps = {
  chave: string;
  /** minutos estudados no dia */
  total: number;
  media: number;
  sessoes: EstadoSessoes;
  provas: ProvaCalendario[];
  marcacoes: Marcacao[];
  onNovaMarcacao: () => void;
  onEditarMarcacao: (marcacao: Marcacao) => void;
  onExcluirMarcacao: (marcacao: Marcacao) => void;
};

function rotuloDia(dias: number): string {
  if (dias === 0) return "Hoje";
  if (dias === 1) return "Amanhã";
  if (dias === -1) return "Ontem";
  return dias > 1 ? `Em ${dias} dias` : `Há ${-dias} dias`;
}

function contagemProva(dias: number): string {
  if (dias === 0) return "A prova é hoje";
  if (dias === 1) return "Falta 1 dia";
  if (dias > 1) return `Faltam ${dias} dias`;
  return dias === -1 ? "Realizada ontem" : `Realizada há ${-dias} dias`;
}

const card = "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm";

export function DiaPainel({
  chave,
  total,
  media,
  sessoes,
  provas,
  marcacoes,
  onNovaMarcacao,
  onEditarMarcacao,
  onExcluirMarcacao,
}: DiaPainelProps) {
  const dias = diasAte(chave);
  const percentual = media > 0 ? Math.round((total / media) * 100) : 0;
  const diferenca = Math.round(Math.abs(total - media));

  return (
    <aside className="space-y-4 lg:sticky lg:top-6">
      <section className={card}>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900 first-letter:uppercase">
            {formatarDataLonga(chave)}
          </h2>
          <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            {rotuloDia(dias)}
          </span>
        </div>
      </section>

      <section className={card}>
        <h3 className="text-sm font-semibold text-gray-900">Estudo do dia</h3>

        {total > 0 ? (
          <>
            <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-gray-900">
              {formatarTempo(Math.round(total))}
            </p>

            {media > 0 && (
              <div className="mt-3">
                <ProgressBar
                  value={Math.min(100, percentual)}
                  label="Tempo do dia em relação à média diária"
                />
                <p className="mt-2 text-xs text-gray-500">
                  {percentual}% da média diária.{" "}
                  {diferenca === 0
                    ? "Exatamente na média."
                    : total >= media
                      ? `${formatarTempo(diferenca)} acima da média.`
                      : `${formatarTempo(diferenca)} abaixo da média.`}
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="mt-2 text-sm text-gray-500">
            {dias > 0 ? "Este dia ainda não chegou." : "Nenhum estudo registrado neste dia."}
          </p>
        )}

        {sessoes.status === "carregando" && total > 0 && (
          <div className="mt-4 space-y-2" aria-busy="true">
            <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
            <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
          </div>
        )}

        {sessoes.status === "erro" && (
          <p className="mt-4 text-sm text-red-600">Não foi possível carregar as sessões do dia.</p>
        )}

        {sessoes.status === "ok" && sessoes.sessoes.length > 0 && (
          <ul className="mt-3 divide-y divide-gray-100 border-t border-gray-100">
            {sessoes.sessoes.map((sessao) => (
              <li key={sessao.id} className="flex items-start gap-3 py-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Clock className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {sessao.disciplina?.nome ?? "Matéria removida"}
                  </p>
                  <p className="truncate text-xs text-gray-500">
                    {sessao.conteudo?.nome ?? "Sem conteúdo específico"}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold tabular-nums text-gray-900">
                    {formatarTempo(sessao.tempo)}
                  </p>
                  <p className="text-xs tabular-nums text-gray-400">
                    {new Date(sessao.created_at).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {provas.length > 0 && (
        <section className={card}>
          <h3 className="text-sm font-semibold text-gray-900">
            {provas.length === 1 ? "Prova neste dia" : "Provas neste dia"}
          </h3>

          <ul className="mt-3 space-y-3">
            {provas.map((prova) => (
              <li key={prova.id} className="rounded-xl border border-gray-200 p-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-900 text-white">
                    <Flag className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">
                      {prova.preparacao ? rotuloPreparacao(prova.preparacao) : "Preparação removida"}
                    </p>
                    {prova.preparacao?.banca_organizadora && (
                      <p className="text-xs text-gray-500">{prova.preparacao.banca_organizadora}</p>
                    )}
                  </div>
                </div>

                <p
                  className={`mt-3 rounded-lg px-3 py-2 text-center text-sm font-semibold ${
                    dias < 0 ? "bg-gray-100 text-gray-600" : "bg-blue-50 text-blue-700"
                  }`}
                >
                  {contagemProva(dias)}
                </p>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                  {prova.preparacao && (
                    <Link
                      href={`/preparacoes/${prova.preparacao.id}`}
                      className="text-xs font-medium text-blue-600 hover:underline"
                    >
                      Abrir preparação
                    </Link>
                  )}
                  {prova.url_avaliacao && (
                    <a
                      href={prova.url_avaliacao}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                    >
                      Ver prova
                      <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={card}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-gray-900">Marcações</h3>
          <button
            type="button"
            onClick={onNovaMarcacao}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
          >
            <Plus className="size-4" />
            Nova
          </button>
        </div>

        {marcacoes.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">Nenhuma marcação neste dia.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {marcacoes.map((marcacao) => (
              <li
                key={marcacao.id}
                className="flex items-start gap-2 rounded-xl bg-gray-50 px-3 py-2.5"
              >
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-900" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900">{marcacao.nome}</p>
                  {marcacao.obs && (
                    <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-gray-500">
                      {marcacao.obs}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-0.5">
                  <button
                    type="button"
                    onClick={() => onEditarMarcacao(marcacao)}
                    aria-label={`Editar ${marcacao.nome}`}
                    title="Editar"
                    className={iconBtn}
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onExcluirMarcacao(marcacao)}
                    aria-label={`Excluir ${marcacao.nome}`}
                    title="Excluir"
                    className={iconBtnDanger}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}