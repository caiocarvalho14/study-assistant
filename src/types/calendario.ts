// src/types/calendario.ts

export type Marcacao = {
  id: string;
  created_at: string;
  criador_id: string | null;
  nome: string | null;
  obs: string | null;
  /** data no formato YYYY-MM-DD */
  data: string | null;
};

export type MarcacaoInput = { nome: string; obs: string; data: string };

export type SessaoResumo = { created_at: string; tempo: number | null };

export type SessaoDoDia = {
  id: string;
  created_at: string;
  tempo: number | null;
  disciplina: { nome: string | null } | null;
  conteudo: { nome: string | null } | null;
};

export type ProvaCalendario = {
  id: string;
  /** data no formato YYYY-MM-DD */
  data_prova: string | null;
  url_avaliacao: string | null;
  preparacao: {
    id: string;
    cargo: string | null;
    instituicao: string | null;
    banca_organizadora: string | null;
  } | null;
};

export type EstadoSessoes =
  | { status: "carregando" }
  | { status: "erro" }
  | { status: "ok"; sessoes: SessaoDoDia[] };