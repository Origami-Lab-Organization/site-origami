"use client";

import { useEffect } from "react";
import { DetalheBloqueado } from "@/components/ferramentas/DetalheBloqueado";
import { useDetalhamentoLiberado } from "@/components/ferramentas/liberacao";
import { CHECKLIST, itensAbertos, totalDeItensDoChecklist } from "@/lib/ferramentas/inventario";
import { registrarEvento } from "@/lib/medicao/eventos";

/* Checklist do inventário de fim de ano. Antes do contato aparecem os
   primeiros itens de cada etapa; o checklist completo, a impressão e a
   planilha em Excel vêm com nome, e-mail e WhatsApp. A impressão marca o
   <html> com uma classe que o CSS de impressão usa para mostrar só o checklist. */

export const FERRAMENTA = "inventario-de-estoque";
export const PLANILHA = "/ferramentas/planilha-de-inventario-de-estoque.xlsx";
const CLASSE_DE_IMPRESSAO = "ol-imprime-checklist";

export function baixarPlanilha() {
  registrarEvento("download", { ferramenta: FERRAMENTA, arquivo: "planilha-de-inventario-de-estoque.xlsx" });
}

function imprimirChecklist() {
  document.documentElement.classList.add(CLASSE_DE_IMPRESSAO);
  registrarEvento("download", { ferramenta: FERRAMENTA, arquivo: "checklist-impresso" });
  window.print();
}

function AcoesDoChecklist() {
  useEffect(() => {
    const limpar = () => document.documentElement.classList.remove(CLASSE_DE_IMPRESSAO);
    window.addEventListener("afterprint", limpar);
    return () => window.removeEventListener("afterprint", limpar);
  }, []);
  return (
    <div className="ol-invcheck__acoes">
      <button className="ol-btn ol-btn--primary" type="button" onClick={imprimirChecklist}>
        Imprimir o checklist
      </button>
      <a className="ol-btn ol-btn--claro" href={PLANILHA} download onClick={baixarPlanilha}>
        Baixar a planilha (.xlsx)
      </a>
    </div>
  );
}

export function InventarioChecklist() {
  const liberado = useDetalhamentoLiberado();
  return (
    <div className="ol-invcheck" id="checklist">
      <p className="ol-invcheck__fonte">Kit da Fábrica · Origami Lab · origamilab.com.br/kit-da-fabrica/inventario-de-estoque</p>
      <h2 className="ol-card__title">Checklist do inventário de fim de ano</h2>
      <p className="ol-card__lead">
        {totalDeItensDoChecklist()} itens em três etapas, do corte ao ajuste. {liberado ? "Marque à mão no papel ou use como pauta da reunião de preparação." : "Os primeiros de cada etapa estão abertos; o checklist completo, para imprimir, vem com a planilha."}
      </p>
      <div className="ol-invcheck__etapas">
        {CHECKLIST.map((etapa) => (
          <section key={etapa.id} className="ol-invcheck__etapa" aria-labelledby={`checklist-${etapa.id}`}>
            <h3 id={`checklist-${etapa.id}`}>{etapa.titulo}</h3>
            <p className="ol-invcheck__quando">{etapa.quando}</p>
            <ul>
              {(liberado ? etapa.itens : itensAbertos(etapa)).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <DetalheBloqueado ferramenta={FERRAMENTA} oQueLibera={`O checklist completo (${totalDeItensDoChecklist()} itens) para imprimir e a planilha de inventário em Excel`}>
        <AcoesDoChecklist />
      </DetalheBloqueado>
    </div>
  );
}

const ABAS_DA_PLANILHA = [
  { nome: "Contagem", texto: "Código, local, saldo no sistema, 1ª e 2ª contagem, diferença em quantidade e em reais, e o status pela tolerância da classe." },
  { nome: "Resumo", texto: "Acuracidade por item e por valor, por classe A, B e C, e as dez maiores divergências em reais." },
  { nome: "Plano rotativo", texto: "Quantos itens contar por semana e por dia na frequência que você definir para cada classe." },
];

export function InventarioPlanilha() {
  const liberado = useDetalhamentoLiberado();
  return (
    <aside className="ol-card ol-invplan" aria-labelledby="planilha-titulo">
      <p className="ol-result__label">Grátis · Excel, sem macro</p>
      <h2 className="ol-card__title" id="planilha-titulo">
        Planilha de inventário de estoque
      </h2>
      <ul className="ol-invplan__abas">
        {ABAS_DA_PLANILHA.map((a) => (
          <li key={a.nome}>
            <b>{a.nome}</b>
            <span>{a.texto}</span>
          </li>
        ))}
      </ul>
      {liberado ? (
        <a className="ol-btn ol-btn--primary ol-invplan__botao" href={PLANILHA} download onClick={baixarPlanilha}>
          Baixar a planilha (.xlsx)
        </a>
      ) : (
        <a className="ol-btn ol-btn--primary ol-invplan__botao" href={`#contato-${FERRAMENTA}`}>
          Liberar a planilha
        </a>
      )}
      <p className="ol-result__note">{liberado ? "Comece pela aba Instruções. As linhas 2 a 7 da aba Contagem são exemplo." : "Liberada com nome, e-mail e WhatsApp, junto com o checklist completo."}</p>
    </aside>
  );
}
