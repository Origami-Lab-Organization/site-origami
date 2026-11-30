"use client";

import { useId, useState, type ChangeEvent } from "react";
import { CampoNumero, CampoSelecao, numero } from "@/components/ferramentas/campos";
import { MAX_LINHAS, type Campo, type Mapeamento, type Tabela } from "@/lib/ferramentas/curva-abc-leitura";
import type { Parametros } from "@/lib/ferramentas/curva-abc";

/* Entrada da curva ABC: colar do Excel ou subir um CSV, conferir as colunas
   e ajustar os parâmetros. Nada daqui sai do navegador. */

export type Entradas = Record<keyof Parametros, number | "">;

const MAX_BYTES = 10 * 1024 * 1024;

const CAMPOS: { campo: Campo; rotulo: string; opcional: boolean; ajuda?: string }[] = [
  { campo: "codigo", rotulo: "Código", opcional: true },
  { campo: "descricao", rotulo: "Descrição", opcional: true },
  { campo: "consumo", rotulo: "Consumo no período", opcional: false, ajuda: "Quantidade que saiu do estoque." },
  { campo: "custo", rotulo: "Custo unitário", opcional: false },
  { campo: "saldo", rotulo: "Saldo atual", opcional: true, ajuda: "Sem ele, não há capital parado nem cobertura." },
];

/** UTF-8 primeiro; se não for, o Windows-1252 que muitos ERPs ainda exportam. */
async function lerArquivo(arquivo: File): Promise<string> {
  const bytes = await arquivo.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function problemaDoArquivo(arquivo: File): string | null {
  if (/\.xlsx?$/i.test(arquivo.name)) return "Arquivo do Excel (.xlsx) não é lido aqui. No Excel, selecione as colunas, copie e cole na caixa acima, ou salve como CSV.";
  if (arquivo.size > MAX_BYTES) return "Arquivo acima de 10 MB. Exporte só as colunas usadas (código, descrição, consumo, custo e saldo).";
  return null;
}

type PropsDoArquivo = { aoCarregar: (texto: string) => void };

function CarregarArquivo({ aoCarregar }: PropsDoArquivo) {
  const [aviso, setAviso] = useState<string | null>(null);
  async function escolher(ev: ChangeEvent<HTMLInputElement>) {
    const arquivo = ev.target.files?.[0];
    ev.target.value = "";
    if (!arquivo) return;
    const problema = problemaDoArquivo(arquivo);
    setAviso(problema);
    if (!problema) aoCarregar(await lerArquivo(arquivo));
  }
  return (
    <>
      <label className="ol-abc__botao">
        <input className="ol-abc__arquivo" type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" onChange={escolher} />
        Abrir um CSV
      </label>
      {aviso ? (
        <p className="ol-abc__aviso" role="alert">
          {aviso}
        </p>
      ) : null}
    </>
  );
}

type PropsDaEntrada = {
  texto: string;
  ehExemplo: boolean;
  aoMudarTexto: (texto: string) => void;
  usarExemplo: () => void;
  tabela: Tabela;
  mapeamento: Mapeamento;
  aoMapear: (campo: Campo, indice: number) => void;
  entradas: Entradas;
  aoMudarParametro: (campo: keyof Parametros, valor: number | "") => void;
  lidos: number;
  ignoradas: number;
};

function Colunas({ tabela, mapeamento, aoMapear }: Pick<PropsDaEntrada, "tabela" | "mapeamento" | "aoMapear">) {
  if (!tabela.cabecalho.length) return null;
  const colunas = tabela.cabecalho.map((nome, i) => ({ valor: String(i), rotulo: nome }));
  return (
    <fieldset className="ol-fieldset">
      <legend>Colunas da planilha</legend>
      <div className="ol-fields ol-fields--2">
        {CAMPOS.map((c) => {
          const indice = mapeamento[c.campo];
          const opcoes = c.opcional ? [{ valor: "-1", rotulo: "Não usar" }, ...colunas] : colunas;
          const valor = indice >= 0 ? String(indice) : c.opcional ? "-1" : "";
          return <CampoSelecao key={c.campo} rotulo={c.rotulo} valor={valor} opcoes={opcoes} ajuda={c.ajuda} aoMudar={(v) => aoMapear(c.campo, Number(v))} />;
        })}
      </div>
    </fieldset>
  );
}

function Leitura({ lidos, ignoradas, cortadas }: { lidos: number; ignoradas: number; cortadas: number }) {
  return (
    <p className="ol-abc__leitura" aria-live="polite">
      <strong>{numero(lidos)}</strong> {lidos === 1 ? "item lido" : "itens lidos"}
      {ignoradas ? `; ${numero(ignoradas)} ${ignoradas === 1 ? "linha ignorada" : "linhas ignoradas"} por custo vazio ou inválido` : ""}
      {cortadas ? `; ${numero(cortadas)} linhas acima do limite de ${numero(MAX_LINHAS)} ficaram de fora` : ""}.
    </p>
  );
}

function CamposDosParametros({ entradas, aoMudarParametro }: Pick<PropsDaEntrada, "entradas" | "aoMudarParametro">) {
  const mudar = (campo: keyof Parametros) => (v: number | "") => aoMudarParametro(campo, v);
  return (
    <>
      <fieldset className="ol-fieldset">
        <legend>Período e classes</legend>
        <div className="ol-fields ol-fields--2">
          <CampoNumero rotulo="Meses de consumo na planilha" sufixo="meses" min={1} valor={entradas.meses} aoMudar={mudar("meses")} ajuda="12 se o consumo é do último ano." />
          <CampoNumero rotulo="Classe A até" sufixo="% do valor" min={1} max={99} valor={entradas.corteA} aoMudar={mudar("corteA")} />
          <CampoNumero rotulo="Classe B até" sufixo="% do valor" min={2} max={100} valor={entradas.corteB} aoMudar={mudar("corteB")} ajuda="O resto é classe C." />
        </div>
      </fieldset>
      <fieldset className="ol-fieldset">
        <legend>Estoque parado</legend>
        <div className="ol-fields ol-fields--2">
          <CampoNumero rotulo="Cobertura máxima aceitável" sufixo="meses" passo={0.5} valor={entradas.coberturaMaxMeses} aoMudar={mudar("coberturaMaxMeses")} ajuda="Acima disto, o saldo conta como excesso." />
          <CampoNumero rotulo="Custo do capital da empresa" sufixo="% ao ano" passo={0.5} valor={entradas.taxaAnual} aoMudar={mudar("taxaAnual")} ajuda="Use a taxa que o financeiro usa para custo de capital ou de oportunidade. 12% é só um exemplo." />
        </div>
      </fieldset>
    </>
  );
}

export function CurvaAbcEntrada(p: PropsDaEntrada) {
  const id = useId();
  return (
    <div className="ol-card">
      <h2 className="ol-card__title" id="ferramenta-titulo">
        Cole a planilha do estoque
      </h2>
      <p className="ol-card__lead">
        {p.ehExemplo
          ? "Os dados abaixo são um exemplo fictício. Troque pelos seus: no Excel, selecione as colunas com o cabeçalho, copie e cole aqui."
          : "Uma linha por item, com cabeçalho. Confira abaixo se cada coluna foi reconhecida."}
      </p>
      <div className="ol-field ol-abc__colar">
        <label className="ol-field__label" htmlFor={`${id}-planilha`}>
          Código, descrição, consumo no período, custo unitário e saldo atual
        </label>
        <textarea id={`${id}-planilha`} className="ol-input" rows={9} spellCheck={false} value={p.texto} onChange={(e) => p.aoMudarTexto(e.target.value)} />
        <span className="ol-field__hint">A planilha é lida no seu navegador e não sai do seu computador.</span>
      </div>
      <div className="ol-abc__acoes">
        <CarregarArquivo aoCarregar={p.aoMudarTexto} />
        <button className="ol-abc__botao" type="button" onClick={p.usarExemplo} disabled={p.ehExemplo}>
          Usar o exemplo
        </button>
        <button className="ol-abc__botao" type="button" onClick={() => p.aoMudarTexto("")} disabled={!p.texto}>
          Limpar
        </button>
      </div>
      <Leitura lidos={p.lidos} ignoradas={p.ignoradas} cortadas={p.tabela.cortadas} />
      <Colunas tabela={p.tabela} mapeamento={p.mapeamento} aoMapear={p.aoMapear} />
      <CamposDosParametros entradas={p.entradas} aoMudarParametro={p.aoMudarParametro} />
    </div>
  );
}
