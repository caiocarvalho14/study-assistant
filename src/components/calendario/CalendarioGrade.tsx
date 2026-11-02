// src/components/calendario/CalendarioGrade.tsx
"use client";

import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { montarGrade, opacidade, somarDias } from "@/lib/calendario-util";
import { formatarDataLonga } from "@/lib/datas";
import { formatarTempo } from "@/lib/tempo";
import type { Marcacao } from "@/types/calendario";

type CalendarioGradeProps = {
  ano: number;
  /** 0 a 11 */
  mes: number;
  selecionado: string;
  hoje: string;
  /** minutos estudados por dia (chave YYYY-MM-DD) */
  totais: Map<string, number>;
  /** média diária de minutos, referência para a cor */
  media: number;
  diasComProva: Set<string>;
  /** marcações de cada dia (chave YYYY-MM-DD), na ordem em que foram criadas */
  marcacoesPorDia: Map<string, Marcacao[]>;
  onSelecionar: (chave: string) => void;
  onMes: (delta: number) => void;
  onHoje: () => void;
};

const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const NAV =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 shadow-sm transition hover:bg-gray-50";

export function CalendarioGrade({
  ano,
  mes,
  selecionado,
  hoje,
  totais,
  media,
  diasComProva,
  marcacoesPorDia,
  onSelecionar,
  onMes,
  onHoje,
}: CalendarioGradeProps) {
  const gradeRef = useRef<HTMLDivElement>(null);
  const focarDepois = useRef(false);

  const grade = useMemo(() => montarGrade(ano, mes), [ano, mes]);
  const titulo = new Date(ano, mes, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  // Só um dia fica na ordem do Tab; as setas do teclado movem entre os dias.
  const selecionadoVisivel = grade.some((dia) => dia.chave === selecionado);
  const chaveFocavel = selecionadoVisivel
    ? selecionado
    : (grade.find((dia) => dia.doMes)?.chave ?? selecionado);

  useEffect(() => {
    if (!focarDepois.current) return;
    focarDepois.current = false;
    gradeRef.current?.querySelector<HTMLElement>(`[data-dia="${selecionado}"]`)?.focus();
  }, [selecionado, ano, mes]);

  function handleKeys(e: KeyboardEvent<HTMLDivElement>) {
    const passos: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const passo = passos[e.key];
    if (passo === undefined) return;

    e.preventDefault();
    focarDepois.current = true;
    onSelecionar(somarDias(selecionado, passo));
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-gray-900 first-letter:uppercase">
          {titulo}
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onHoje}
            className="h-9 cursor-pointer rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            Hoje
          </button>
          <button type="button" onClick={() => onMes(-1)} aria-label="Mês anterior" className={NAV}>
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={() => onMes(1)} aria-label="Próximo mês" className={NAV}>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </header>

      <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2" aria-hidden>
        {SEMANA.map((dia) => (
          <div key={dia} className="text-center text-xs font-medium uppercase tracking-wide text-gray-400">
            {dia}
          </div>
        ))}
      </div>

      <div
        ref={gradeRef}
        role="group"
        aria-label={`Dias de ${titulo}`}
        onKeyDown={handleKeys}
        className="mt-2 grid grid-cols-7 gap-1.5 sm:gap-2"
      >
        {grade.map(({ chave, dia, doMes }) => {
          const total = totais.get(chave) ?? 0;
          const alpha = opacidade(total, media);
          const forte = alpha > 0.55;
          const ehHoje = chave === hoje;
          const ehSelecionado = chave === selecionado;
          const temProva = diasComProva.has(chave);
          const nomesMarcacoes = (marcacoesPorDia.get(chave) ?? []).map(
            (marcacao) => marcacao.nome ?? "Sem nome",
          );

          const rotulo = [
            formatarDataLonga(chave),
            total > 0 ? `${formatarTempo(Math.round(total))} estudados` : "sem estudo",
            temProva ? "tem prova" : null,
            nomesMarcacoes.length === 1
              ? `marcação: ${nomesMarcacoes[0]}`
              : nomesMarcacoes.length > 1
                ? `${nomesMarcacoes.length} marcações: ${nomesMarcacoes.join(", ")}`
                : null,
          ]
            .filter(Boolean)
            .join(", ");

          const tooltip =
            [
              total > 0 ? `${formatarTempo(Math.round(total))} estudados` : null,
              nomesMarcacoes.length > 0 ? `Marcações: ${nomesMarcacoes.join(", ")}` : null,
            ]
              .filter(Boolean)
              .join("\n") || undefined;

          const corNumero = forte
            ? doMes
              ? "text-white"
              : "text-white/80"
            : doMes
              ? "text-gray-900"
              : "text-gray-400";

          return (
            <button
              key={chave}
              type="button"
              data-dia={chave}
              tabIndex={chave === chaveFocavel ? 0 : -1}
              onClick={() => onSelecionar(chave)}
              aria-pressed={ehSelecionado}
              aria-current={ehHoje ? "date" : undefined}
              aria-label={rotulo}
              title={tooltip}
              style={alpha > 0 ? { backgroundColor: `rgba(37, 99, 235, ${alpha})` } : undefined}
              className={`flex h-14 cursor-pointer flex-col items-start justify-between rounded-xl border p-1.5 text-left transition sm:h-[4.25rem] ${
                alpha > 0
                  ? "border-transparent hover:brightness-95"
                  : "border-gray-200 bg-white hover:bg-gray-50"
              } ${ehSelecionado ? "outline outline-2 outline-offset-2 outline-blue-900" : ""}`}
            >
              <span className="flex w-full items-start justify-between">
                <span
                  className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                    ehHoje ? "bg-blue-900 text-white" : corNumero
                  }`}
                >
                  {dia}
                </span>

                {temProva && (
                  <span className="flex size-4 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-blue-900/25">
                    <Flag className="size-2.5 text-blue-900" />
                  </span>
                )}
              </span>

              {nomesMarcacoes.length > 0 && (
                <span className="flex w-full min-w-0 items-center gap-1">
                  <span className="min-w-0 flex-1 truncate rounded-md bg-blue-900 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-white ring-1 ring-white/70 sm:text-[11px]">
                    {nomesMarcacoes[0]}
                  </span>
                  {nomesMarcacoes.length > 1 && (
                    <span className="shrink-0 rounded-md bg-white px-1 py-0.5 text-[10px] font-bold leading-tight text-blue-900 ring-1 ring-blue-900/25 sm:text-[11px]">
                      +
                    </span>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <footer className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-gray-100 pt-4 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span>Menos</span>
          <div className="flex gap-1" aria-hidden>
            <span className="size-4 rounded border border-gray-200 bg-white" />
            {[0.15, 0.35, 0.6, 0.85, 1].map((alpha) => (
              <span
                key={alpha}
                className="size-4 rounded"
                style={{ backgroundColor: `rgba(37, 99, 235, ${alpha})` }}
              />
            ))}
          </div>
          <span>Mais</span>
        </div>

        {media > 0 && (
          <span>
            Média diária:{" "}
            <span className="font-medium text-gray-700">{formatarTempo(Math.round(media))}</span>
          </span>
        )}

        <span className="flex items-center gap-1.5">
          <span className="flex size-4 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-blue-900/25">
            <Flag className="size-2.5 text-blue-900" />
          </span>
          Prova
        </span>

        <span className="flex items-center gap-1.5">
          <span className="rounded-md bg-blue-900 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-white">
            Título
          </span>
          Marcação (o + indica mais de uma)
        </span>
      </footer>
    </section>
  );
}