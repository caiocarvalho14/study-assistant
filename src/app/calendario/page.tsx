// src/app/calendario/page.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Alert } from "@/components/Alert";
import { CalendarioGrade } from "@/components/calendario/CalendarioGrade";
import { DiaPainel } from "@/components/calendario/DiaPainel";
import { MarcacaoModal } from "@/components/MarcacaoModal";
import { ConfirmModal } from "@/components/modal/Confirmmodal";
import {
  createMarcacao,
  deleteMarcacao,
  listMarcacoes,
  listProvas,
  listResumoSessoes,
  listSessoesDoDia,
  updateMarcacao,
} from "@/lib/calendario";
import {
  agruparPorData,
  chaveData,
  mediaDiaria,
  totaisPorDia,
} from "@/lib/calendario-util";
import { formatarData, parseData } from "@/lib/datas";
import { errorMessage } from "@/lib/estudos";
import { btnPrimary } from "@/lib/ui";
import type {
  EstadoSessoes,
  Marcacao,
  MarcacaoInput,
  ProvaCalendario,
  SessaoDoDia,
  SessaoResumo,
} from "@/types/calendario";

type ModalState =
  | { kind: "form"; marcacao?: Marcacao }
  | { kind: "delete"; marcacao: Marcacao }
  | null;

export default function CalendarioPage() {
  return (
    <AppShell>
      <CalendarioContent />
    </AppShell>
  );
}

function CalendarioContent() {
  const [hoje] = useState(() => chaveData(new Date()));
  const [visivel, setVisivel] = useState(() => {
    const agora = new Date();
    return { ano: agora.getFullYear(), mes: agora.getMonth() };
  });
  const [selecionado, setSelecionado] = useState(hoje);

  const [resumo, setResumo] = useState<SessaoResumo[]>([]);
  const [provas, setProvas] = useState<ProvaCalendario[]>([]);
  const [marcacoes, setMarcacoes] = useState<Marcacao[]>([]);
  const [dadosDia, setDadosDia] = useState<{ chave: string; sessoes: SessaoDoDia[] | null } | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const pedidoDia = useRef(0);
  const closeModal = useCallback(() => setModal(null), []);

  const load = useCallback(async () => {
    try {
      const [listaResumo, listaProvas, listaMarcacoes] = await Promise.all([
        listResumoSessoes(),
        listProvas(),
        listMarcacoes(),
      ]);
      setResumo(listaResumo);
      setProvas(listaProvas);
      setMarcacoes(listaMarcacoes);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Sessões do dia selecionado (cada dia é buscado quando é selecionado).
  useEffect(() => {
    const numero = ++pedidoDia.current;

    async function carregarDia() {
      try {
        const sessoes = await listSessoesDoDia(selecionado);
        if (numero === pedidoDia.current) setDadosDia({ chave: selecionado, sessoes });
      } catch (err) {
        if (numero === pedidoDia.current) {
          setDadosDia({ chave: selecionado, sessoes: null });
          setError(errorMessage(err));
        }
      }
    }

    carregarDia();
  }, [selecionado]);

  const totais = useMemo(() => totaisPorDia(resumo), [resumo]);
  const media = useMemo(() => mediaDiaria(totais), [totais]);
  const provasPorDia = useMemo(() => agruparPorData(provas, (p) => p.data_prova), [provas]);
  const marcacoesPorDia = useMemo(() => agruparPorData(marcacoes, (m) => m.data), [marcacoes]);
  const diasComProva = useMemo(() => new Set(provasPorDia.keys()), [provasPorDia]);

  const estadoSessoes: EstadoSessoes =
    dadosDia?.chave !== selecionado
      ? { status: "carregando" }
      : dadosDia.sessoes === null
        ? { status: "erro" }
        : { status: "ok", sessoes: dadosDia.sessoes };

  const formModal = modal?.kind === "form" ? modal : null;
  const deleteTarget = modal?.kind === "delete" ? modal.marcacao : null;

  const selecionar = useCallback((chave: string) => {
    setSelecionado(chave);
    const data = parseData(chave);
    setVisivel({ ano: data.getFullYear(), mes: data.getMonth() });
  }, []);

  function mudarMes(delta: number) {
    const proximo = new Date(visivel.ano, visivel.mes + delta, 1);
    setVisivel({ ano: proximo.getFullYear(), mes: proximo.getMonth() });
  }

  async function recarregarMarcacoes() {
    setMarcacoes(await listMarcacoes());
  }

  async function handleSave(values: MarcacaoInput) {
    if (formModal?.marcacao) {
      await updateMarcacao(formModal.marcacao.id, values);
    } else {
      await createMarcacao(values);
    }
    await recarregarMarcacoes();
    if (values.data !== selecionado) selecionar(values.data);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await deleteMarcacao(deleteTarget.id);
    await recarregarMarcacoes();
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Calendário</h1>
          <p className="mt-1 text-sm text-gray-500">
            Acompanhe seus dias de estudo, as provas e suas marcações.
          </p>
        </div>
        <button onClick={() => setModal({ kind: "form" })} className={btnPrimary}>
          <Plus className="size-4" />
          Nova marcação
        </button>
      </div>

      {error && (
        <div className="mt-6">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      {loading ? (
        <div
          aria-busy="true"
          className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
        >
          <div className="h-[34rem] animate-pulse rounded-2xl border border-gray-200 bg-white" />
          <div className="h-80 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <CalendarioGrade
            ano={visivel.ano}
            mes={visivel.mes}
            selecionado={selecionado}
            hoje={hoje}
            totais={totais}
            media={media}
            diasComProva={diasComProva}
            marcacoesPorDia={marcacoesPorDia}
            onSelecionar={selecionar}
            onMes={mudarMes}
            onHoje={() => selecionar(hoje)}
          />

          <DiaPainel
            chave={selecionado}
            total={totais.get(selecionado) ?? 0}
            media={media}
            sessoes={estadoSessoes}
            provas={provasPorDia.get(selecionado) ?? []}
            marcacoes={marcacoesPorDia.get(selecionado) ?? []}
            onNovaMarcacao={() => setModal({ kind: "form" })}
            onEditarMarcacao={(marcacao) => setModal({ kind: "form", marcacao })}
            onExcluirMarcacao={(marcacao) => setModal({ kind: "delete", marcacao })}
          />
        </div>
      )}

      <MarcacaoModal
        open={formModal !== null}
        onClose={closeModal}
        title={formModal?.marcacao ? "Editar marcação" : "Nova marcação"}
        description={
          formModal?.marcacao
            ? undefined
            : `Marque algo importante no calendário. A data sugerida é ${formatarData(selecionado)}.`
        }
        initial={{
          nome: formModal?.marcacao?.nome ?? "",
          data: formModal?.marcacao?.data ?? selecionado,
          obs: formModal?.marcacao?.obs ?? "",
        }}
        submitLabel={formModal?.marcacao ? "Salvar" : "Criar marcação"}
        onSubmit={handleSave}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        onClose={closeModal}
        title="Excluir marcação"
        message={
          <>
            Tem certeza que deseja excluir a marcação{" "}
            <strong className="font-medium text-gray-900">{deleteTarget?.nome}</strong>? Essa ação
            não pode ser desfeita.
          </>
        }
        onConfirm={handleDelete}
      />
    </>
  );
}