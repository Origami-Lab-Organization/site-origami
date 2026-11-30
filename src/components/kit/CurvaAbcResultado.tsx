"use client";

import { numero, reais } from "@/components/ferramentas/campos";
import { DetalheBloqueado } from "@/components/ferramentas/DetalheBloqueado";
import type { Estoque, ItemClassificado, ResultadoAbc, ResumoDaClasse } from "@/lib/ferramentas/curva-abc";

/* Resultado da curva ABC. Aberto: as três classes e o capital parado.
   Com o contato: curva, giro, excesso, custo do parado, planilha tratada e,
   abaixo da ferramenta, as listas de itens (CurvaAbcListas). */

export const FERRAMENTA = "curva-abc-de-estoque";

type Ok = Extract<ResultadoAbc, { ok: true }>;

export function pct(v: number, casas = 0): string {
  return `${numero(v, casas)}%`;
}

function Classes({ classes }: { classes: ResumoDaClasse[] }) {
  return (
    <div className="ol-abc__classes">
      {classes.map((c) => (
        <div key={c.classe} className={`ol-abc__classe ol-abc__classe--${c.classe.toLowerCase()}`}>
          <span className="ol-abc__letra">{c.classe}</span>
          <b>{pct(c.pctValor)}</b>
          <span>
            do valor em {numero(c.itens)} {c.itens === 1 ? "item" : "itens"} ({pct(c.pctItens)})
          </span>
        </div>
      ))}
    </div>
  );
}

/** Pontos da curva: % dos itens no eixo x, % acumulado do valor no y. Em listas grandes, uma amostra. */
function pontos(itens: ItemClassificado[], largura: number, altura: number): string {
  const passo = Math.max(1, Math.ceil(itens.length / 300));
  const amostra = itens.filter((_, i) => i % passo === passo - 1 || i === itens.length - 1);
  const xy = (x: number, y: number) => `${((x / 100) * largura).toFixed(1)},${(altura - (y / 100) * altura).toFixed(1)}`;
  return [xy(0, 0), ...amostra.map((i) => xy((i.posicao / itens.length) * 100, i.acumulado))].join(" ");
}

function Curva({ r }: { r: Ok }) {
  const L = 320;
  const A = 180;
  const [a, b] = r.classes;
  const xA = (a.itens / r.itens.length) * L;
  const xB = ((a.itens + b.itens) / r.itens.length) * L;
  const linha = pontos(r.itens, L, A);
  return (
    <figure className="ol-abc__grafico">
      <svg viewBox={`-44 -8 ${L + 56} ${A + 40}`} role="img" aria-label={`Curva ABC: ${pct(a.pctItens)} dos itens somam ${pct(a.pctValor)} do valor consumido.`}>
        <rect className="ol-abc__faixa ol-abc__faixa--a" x="0" y="0" width={xA} height={A} />
        <rect className="ol-abc__faixa ol-abc__faixa--b" x={xA} y="0" width={xB - xA} height={A} />
        <polygon className="ol-abc__area" points={`${linha} ${L},${A}`} />
        <polyline className="ol-abc__linha" points={linha} />
        <line className="ol-abc__eixo" x1="0" y1={A} x2={L} y2={A} />
        <line className="ol-abc__eixo" x1="0" y1="0" x2="0" y2={A} />
        <text className="ol-abc__rotulo" x="-6" y="4" textAnchor="end">100%</text>
        <text className="ol-abc__rotulo" x="-6" y={A} textAnchor="end">0</text>
        <text className="ol-abc__rotulo" x={L} y={A + 16} textAnchor="end">100% dos itens</text>
        <text className="ol-abc__letra-grafico" x={xA / 2} y={A - 10} textAnchor="middle">A</text>
        <text className="ol-abc__letra-grafico" x={(xA + xB) / 2} y={A - 10} textAnchor="middle">B</text>
        <text className="ol-abc__letra-grafico" x={(xB + L) / 2} y={A - 10} textAnchor="middle">C</text>
      </svg>
      <figcaption>% acumulado do valor consumido (vertical) contra a % dos itens, do mais caro ao mais barato.</figcaption>
    </figure>
  );
}

function NumerosDoEstoque({ e, meses, cobertura, taxa }: { e: Estoque; meses: number; cobertura: number; taxa: number }) {
  return (
    <>
      <li>
        Capital em estoque: <strong>{reais(e.capitalTotal)}</strong>
        {e.giroAnual !== null ? (
          <>
            {" "}
            · giro de <strong>{numero(e.giroAnual, 1)} vezes por ano</strong>
          </>
        ) : null}
        {e.coberturaMeses !== null ? <> · cobre {numero(e.coberturaMeses, 1)} meses de consumo</> : null}
      </li>
      <li>
        Acima de {numero(cobertura, 1)} meses de cobertura: <strong>{reais(e.excesso.capital)}</strong> em {numero(e.excesso.itens)} itens
      </li>
      <li>
        Carregar o estoque sem giro custa cerca de <strong>{reais(e.custoAnualParado)} por ano</strong> a {pct(taxa, 1)} ao ano, só de custo do capital
        {meses !== 12 ? ` (consumo de ${numero(meses)} meses, anualizado no giro)` : ""}.
      </li>
    </>
  );
}

type PropsDoResultado = { r: ResultadoAbc; meses: number; cobertura: number; taxa: number; aoBaixar: () => void };

function Detalhe({ r, meses, cobertura, taxa, aoBaixar }: PropsDoResultado & { r: Ok }) {
  return (
    <DetalheBloqueado ferramenta={FERRAMENTA} oQueLibera="A curva, o giro, o estoque acima da cobertura e as listas de itens, com a planilha tratada">
      <Curva r={r} />
      <ul className="ol-result__list">
        <li>
          Valor consumido no período: <strong>{reais(r.totalValor)}</strong>
        </li>
        {r.estoque ? <NumerosDoEstoque e={r.estoque} meses={meses} cobertura={cobertura} taxa={taxa} /> : null}
      </ul>
      <button className="ol-btn ol-btn--primary ol-abc__baixar" type="button" onClick={aoBaixar}>
        Baixar a planilha tratada (.csv)
      </button>
      <p className="ol-result__note">As listas de itens A, sem giro e com estoque demais estão logo abaixo da ferramenta.</p>
    </DetalheBloqueado>
  );
}

function Manchete({ r, meses }: { r: Ok; meses: number }) {
  const a = r.classes[0];
  if (!r.estoque) {
    return (
      <>
        <div className="ol-result__label">Classe A</div>
        <div className="ol-result__main">{pct(a.pctItens)} dos itens</div>
        <p className="ol-result__verdict">
          concentram {pct(a.pctValor)} do valor consumido. Inclua a coluna de saldo para ver o capital parado.
        </p>
      </>
    );
  }
  const { semGiro, capitalTotal } = r.estoque;
  return (
    <>
      <div className="ol-result__label">Capital parado em itens sem giro</div>
      <div className="ol-result__main ol-result__main--longo">{reais(semGiro.capital)}</div>
      <p className="ol-result__verdict">
        {semGiro.itens
          ? `${numero(semGiro.itens)} ${semGiro.itens === 1 ? "item tem" : "itens têm"} saldo e nenhum consumo nos ${numero(meses)} meses da planilha: ${pct(capitalTotal ? (semGiro.capital / capitalTotal) * 100 : 0)} do capital em estoque.`
          : `Nenhum item com saldo ficou sem consumo nos ${numero(meses)} meses da planilha.`}
      </p>
    </>
  );
}

export function CurvaAbcResultado(p: PropsDoResultado) {
  const { r, meses } = p;
  if (!r.ok) {
    return (
      <div className="ol-card ol-tool__result" aria-live="polite">
        <div className="ol-result__label">Curva ABC</div>
        <div className="ol-result__main">—</div>
        <p className="ol-result__verdict">{r.problema}</p>
      </div>
    );
  }
  return (
    <div className="ol-card ol-tool__result ol-abc__resultado" aria-live="polite">
      <Manchete r={r} meses={meses} />
      <Classes classes={r.classes} />
      <Detalhe {...p} r={r} />
      <p className="ol-result__note">A conta roda no seu navegador. Se você deixar o contato, seguem só os totais; a lista de itens fica no seu computador.</p>
    </div>
  );
}
