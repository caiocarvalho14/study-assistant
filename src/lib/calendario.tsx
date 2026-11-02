// src/lib/calendario.ts
import { supabase } from "@/lib/supabase";
import { fail } from "@/lib/estudos";
import type {
  Marcacao,
  MarcacaoInput,
  ProvaCalendario,
  SessaoDoDia,
  SessaoResumo,
} from "@/types/calendario";

const PAGINA = 1000;

/** Todas as sessões (só data e tempo), em páginas, porque o banco limita 1000 linhas por consulta. */
export async function listResumoSessoes(): Promise<SessaoResumo[]> {
  const todas: SessaoResumo[] = [];

  for (let inicio = 0; ; inicio += PAGINA) {
    const { data, error } = await supabase
      .from("sessao")
      .select("created_at, tempo")
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(inicio, inicio + PAGINA - 1);
    if (error) fail(error);

    const lote = (data ?? []) as SessaoResumo[];
    todas.push(...lote);
    if (lote.length < PAGINA) break;
  }

  return todas;
}

/** Sessões de um dia (YYYY-MM-DD, no fuso local), com matéria e conteúdo. */
export async function listSessoesDoDia(chave: string): Promise<SessaoDoDia[]> {
  const [ano, mes, dia] = chave.split("-").map(Number);
  const inicio = new Date(ano, mes - 1, dia);
  const fim = new Date(ano, mes - 1, dia + 1);

  const { data, error } = await supabase
    .from("sessao")
    .select("id, created_at, tempo, disciplina(nome), conteudo(nome)")
    .gte("created_at", inicio.toISOString())
    .lt("created_at", fim.toISOString())
    .order("created_at", { ascending: true });
  if (error) fail(error);
  return (data ?? []) as unknown as SessaoDoDia[];
}

export async function listProvas(): Promise<ProvaCalendario[]> {
  const { data, error } = await supabase
    .from("avaliacao")
    .select("id, data_prova, url_avaliacao, preparacao(id, cargo, instituicao, banca_organizadora)")
    .not("data_prova", "is", null)
    .order("data_prova", { ascending: true });
  if (error) fail(error);
  return (data ?? []) as unknown as ProvaCalendario[];
}

export async function listMarcacoes(): Promise<Marcacao[]> {
  const { data, error } = await supabase
    .from("calendario_marcacao")
    .select("*")
    .not("data", "is", null)
    .order("data", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) fail(error);
  return (data ?? []) as Marcacao[];
}

const orNull = (valor: string) => (valor.trim() ? valor.trim() : null);

export async function createMarcacao(input: MarcacaoInput) {
  const { error } = await supabase
    .from("calendario_marcacao")
    .insert({ nome: input.nome, obs: orNull(input.obs), data: input.data });
  if (error) fail(error);
}

export async function updateMarcacao(id: string, input: MarcacaoInput) {
  const { error } = await supabase
    .from("calendario_marcacao")
    .update({ nome: input.nome, obs: orNull(input.obs), data: input.data })
    .eq("id", id);
  if (error) fail(error);
}

export async function deleteMarcacao(id: string) {
  const { error } = await supabase.from("calendario_marcacao").delete().eq("id", id);
  if (error) fail(error);
}