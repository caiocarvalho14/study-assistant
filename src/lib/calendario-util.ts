// src/lib/calendario-util.ts
import type { SessaoResumo } from "@/types/calendario";

/** Data local no formato YYYY-MM-DD (a mesma usada pelas colunas do tipo date). */
export function chaveData(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function somarDias(chave: string, dias: number): string {
  const [ano, mes, dia] = chave.split("-").map(Number);
  return chaveData(new Date(ano, mes - 1, dia + dias));
}

export type DiaGrade = { chave: string; dia: number; doMes: boolean };

/** 42 dias (6 semanas, começando no domingo) que cobrem o mês. */
export function montarGrade(ano: number, mes: number): DiaGrade[] {
  const inicio = new Date(ano, mes, 1 - new Date(ano, mes, 1).getDay());

  return Array.from({ length: 42 }, (_, i) => {
    const data = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    return { chave: chaveData(data), dia: data.getDate(), doMes: data.getMonth() === mes };
  });
}

/** Minutos estudados em cada dia (sessões somadas pelo dia local em que foram registradas). */
export function totaisPorDia(sessoes: SessaoResumo[]): Map<string, number> {
  const totais = new Map<string, number>();
  for (const sessao of sessoes) {
    const chave = chaveData(new Date(sessao.created_at));
    totais.set(chave, (totais.get(chave) ?? 0) + (sessao.tempo ?? 0));
  }
  return totais;
}

/** Média de minutos por dia, considerando só os dias em que houve estudo. */
export function mediaDiaria(totais: Map<string, number>): number {
  const valores = Array.from(totais.values()).filter((valor) => valor > 0);
  if (valores.length === 0) return 0;
  return valores.reduce((soma, valor) => soma + valor, 0) / valores.length;
}

/**
 * Intensidade do azul (0 a 1) em relação à média. Dia sem estudo fica 0 (branco);
 * a partir de ~1,6x a média o dia chega ao azul máximo.
 */
export function opacidade(total: number, media: number): number {
  if (total <= 0 || media <= 0) return 0;
  return 0.12 + 0.88 * Math.min(1, total / media / 1.6);
}

export function agruparPorData<T>(
  itens: T[],
  dataDe: (item: T) => string | null,
): Map<string, T[]> {
  const mapa = new Map<string, T[]>();
  for (const item of itens) {
    const chave = dataDe(item);
    if (!chave) continue;
    const lista = mapa.get(chave);
    if (lista) lista.push(item);
    else mapa.set(chave, [item]);
  }
  return mapa;
}