"use client";

import type { ReactNode } from "react";
import { numero, reais } from "@/components/ferramentas/campos";
import type { ItemClassificado, ResultadoAbc } from "@/lib/ferramentas/curva-abc";
import { pct } from "./CurvaAbcResultado";

/* Listas da curva ABC, liberadas com o contato: itens A, sem giro e com
   cobertura acima do limite. Na tela, os primeiros de cada; a planilha tratada
   traz todos. */

const LIMITE = 50;

type Coluna = { titulo: string; valor: (i: ItemClassificado) => ReactNode };

const ITEM: Coluna = {
  titulo: "Item",
  valor: (i) => (
    <>
      <b>{i.codigo}</b>
      {i.descricao ? <span className="ol-abc__desc">{i.descricao}</span> : null}
    </>
  ),
};

function Lista({ titulo, texto, itens, colunas }: { titulo: string; texto: string; itens: ItemClassificado[]; colunas: Coluna[] }) {
  if (!itens.length) return null;
  const todas = [ITEM, ...colunas];
  return (
    <section className="ol-abc__lista">
      <h3>
        {titulo} <span>({numero(itens.length)})</span>
      </h3>
      <p>{texto}</p>
      <div className="ol-tablewrap">
        <table className="ol-table">
          <thead>
            <tr>
              {todas.map((c) => (
                <th key={c.titulo} scope="col">
                  {c.titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {itens.slice(0, LIMITE).map((i) => (
              <tr key={`${i.posicao}-${i.codigo}`}>
                {todas.map((c) => (
                  <td key={c.titulo}>{c.valor(i)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {itens.length > LIMITE ? <p className="ol-abc__mais">Mostrando {LIMITE} de {numero(itens.length)}. Os demais estão na planilha tratada.</p> : null}
    </section>
  );
}

export function CurvaAbcListas({ r, cobertura }: { r: ResultadoAbc; cobertura: number }) {
  if (!r.ok) return null;
  const classeA = r.itens.filter((i) => i.classe === "A");
  const parados = r.itens.filter((i) => i.semGiro).sort((a, b) => (b.capital ?? 0) - (a.capital ?? 0));
  const excesso = r.itens.filter((i) => i.capitalExcesso > 0).sort((a, b) => b.capitalExcesso - a.capitalExcesso);
  return (
    <div className="ol-abc__listas" aria-label="Listas de itens">
      <Lista
        titulo="Sem giro"
        texto="Saldo em estoque e nenhum consumo no período, do maior capital para o menor. Antes de decidir, separe as peças de reposição que existem para não parar a fábrica."
        itens={parados}
        colunas={[
          { titulo: "Saldo", valor: (i) => numero(i.saldo ?? 0, 0) },
          { titulo: "Capital parado", valor: (i) => reais(i.capital ?? 0) },
        ]}
      />
      <Lista
        titulo={`Acima de ${numero(cobertura, 1)} meses de cobertura`}
        texto="Itens com consumo, mas com saldo para muitos meses. O valor é só a parte acima do limite."
        itens={excesso}
        colunas={[
          { titulo: "Cobertura", valor: (i) => `${numero(i.coberturaMeses ?? 0, 1)} meses` },
          { titulo: "Excesso", valor: (i) => reais(i.capitalExcesso) },
        ]}
      />
      <Lista
        titulo="Classe A"
        texto="Os itens que somam a maior parte do valor consumido: contagem mais frequente, ponto de pedido revisado e negociação com fornecedor começam por eles."
        itens={classeA}
        colunas={[
          { titulo: "Valor consumido", valor: (i) => reais(i.valorConsumo) },
          { titulo: "Participação", valor: (i) => pct(i.participacao, 1) },
          { titulo: "Acumulado", valor: (i) => pct(i.acumulado, 1) },
        ]}
      />
    </div>
  );
}
