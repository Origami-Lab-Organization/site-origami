"use client";

import { useRef, useState } from "react";
import { ChamadaDaOrigami } from "@/components/conteudo/ChamadaDaOrigami";
import { CampoNumero, numero, reais } from "@/components/ferramentas/campos";
import { CapturaDeLead } from "@/components/ferramentas/CapturaDeLead";
import { DetalheBloqueado } from "@/components/ferramentas/DetalheBloqueado";
import { useDetalhamentoLiberado } from "@/components/ferramentas/liberacao";
import {
  calcularAcuracidade,
  EXEMPLO_ACURACIDADE,
  faixaDeAcuracidade,
  porcentagem,
  type EntradaAcuracidade,
  type OndeEstaOErro,
  type ResultadoAcuracidade,
  type Valor,
} from "@/lib/ferramentas/inventario";
import { registrarEvento } from "@/lib/medicao/eventos";
import { baixarPlanilha, FERRAMENTA, InventarioChecklist, InventarioPlanilha, PLANILHA } from "./InventarioChecklist";

const CAMINHO = "/kit-da-fabrica/inventario-de-estoque";

const LEITURA: Record<OndeEstaOErro, string> = {
  "itens-caros":
    "A acuracidade por valor ficou abaixo da por item: o erro está concentrado em poucos itens caros. Em geral são os da classe A da curva ABC, e contá-los com mais frequência no inventário rotativo rende mais do que recontar o almoxarifado inteiro.",
  "itens-baratos":
    "A acuracidade por item ficou abaixo da por valor: há muitos erros pequenos em itens baratos. Costuma ser processo: consumo que não foi baixado, unidade de medida trocada, item guardado no endereço errado.",
  espalhado:
    "As duas acuracidades estão próximas: o erro está espalhado pelo estoque. Antes de ajustar, olhe as maiores divergências em reais e a causa de cada uma.",
};

const ROTULO_DA_LEITURA: Record<OndeEstaOErro, string> = {
  "itens-caros": "Itens caros",
  "itens-baratos": "Itens baratos",
  espalhado: "Espalhado",
};

const O_QUE_FAZER = [
  "Investigue as maiores divergências em reais antes de lançar o ajuste: o ajuste sem causa volta no próximo inventário.",
  "Defina a meta por classe: o item A pode errar muito pouco; o item C tolera mais.",
  "Troque parte da contagem anual por inventário rotativo pela curva ABC, para achar o erro perto de quando ele acontece.",
];

function dadosParaOLead(e: EntradaAcuracidade, r: ResultadoAcuracidade): Record<string, string | number> {
  const entradas = {
    itens_contados: Number(e.itensContados) || 0,
    itens_fora_da_tolerancia: Number(e.itensDivergentes) || 0,
    valor_no_sistema: Number(e.valorSistema) || 0,
    divergencia_em_modulo: Number(e.valorDivergencia) || 0,
  };
  if (!r.ok) return { ...entradas, resultado: "não calculado" };
  return {
    ...entradas,
    acuracidade_por_item: porcentagem(r.porItem),
    acuracidade_por_valor: r.porValor === null ? "sem valor" : porcentagem(r.porValor),
    onde_esta_o_erro: r.onde ? ROTULO_DA_LEITURA[r.onde] : "sem valor",
  };
}

function Detalhe({ r }: { r: Extract<ResultadoAcuracidade, { ok: true }> }) {
  return (
    <>
      <div className="ol-result__grid">
        <div className="ol-result__item">
          <b>{porcentagem(r.porItem)}</b>
          <span>Por item</span>
        </div>
        <div className="ol-result__item">
          <b>{r.porValor === null ? "—" : porcentagem(r.porValor)}</b>
          <span>Por valor</span>
        </div>
        <div className="ol-result__item">
          <b>{r.onde ? ROTULO_DA_LEITURA[r.onde] : "—"}</b>
          <span>Onde está o erro</span>
        </div>
      </div>
      <p className="ol-result__verdict">{r.onde ? LEITURA[r.onde] : "Informe o valor no sistema e a divergência em reais para ver a acuracidade por valor e onde o erro se concentra."}</p>
      {r.divergenciaAcimaDoValor ? (
        <p className="ol-result__verdict">A divergência em reais passou do valor no sistema dos itens contados. Confira se os dois números são dos mesmos itens.</p>
      ) : null}
      <ul className="ol-result__list">
        {O_QUE_FAZER.map((passo) => (
          <li key={passo}>{passo}</li>
        ))}
      </ul>
    </>
  );
}

function Resultado({ r }: { r: ResultadoAcuracidade }) {
  if (!r.ok) {
    return (
      <div className="ol-card ol-tool__result" aria-live="polite">
        <div className="ol-result__label">Acuracidade do estoque</div>
        <div className="ol-result__main">—</div>
        <p className="ol-result__verdict">{r.problema}</p>
      </div>
    );
  }
  return (
    <div className="ol-card ol-tool__result" aria-live="polite">
      <div className="ol-result__label">Acuracidade por item</div>
      <div className="ol-result__main">{porcentagem(r.porItem)}</div>
      <div className="ol-meter" aria-hidden="true">
        <span style={{ width: `${Math.min(100, r.porItem * 100)}%` }} />
      </div>
      <p className="ol-result__note">{numero(r.itensCertos)} itens dentro da tolerância.</p>
      <DetalheBloqueado ferramenta={FERRAMENTA} oQueLibera="Acuracidade por valor, onde o erro se concentra e o que fazer antes do ajuste">
        <Detalhe r={r} />
      </DetalheBloqueado>
      <p className="ol-result__note">O cálculo roda no seu navegador. O que você digita só é enviado se você deixar o contato.</p>
    </div>
  );
}

function Calculadora({ entradas, mudar, alterou }: { entradas: EntradaAcuracidade; mudar: (c: keyof EntradaAcuracidade) => (v: Valor) => void; alterou: boolean }) {
  return (
    <div className="ol-card">
      <h2 className="ol-card__title" id="ferramenta-titulo">
        Calcule a acuracidade do estoque
      </h2>
      <p className="ol-card__lead">
        {alterou ? "Use os números de uma contagem fechada: o inventário geral ou uma rodada do rotativo." : "Os valores abaixo são um exemplo. Troque pelos da sua última contagem."}
      </p>
      <fieldset className="ol-fieldset">
        <legend>Itens (códigos)</legend>
        <div className="ol-fields ol-fields--2">
          <CampoNumero rotulo="Itens contados" valor={entradas.itensContados} aoMudar={mudar("itensContados")} ajuda="Quantos códigos foram contados, não quantas peças." />
          <CampoNumero
            rotulo="Itens fora da tolerância"
            valor={entradas.itensDivergentes}
            aoMudar={mudar("itensDivergentes")}
            ajuda="Contagem final diferente do sistema além do que a empresa aceita."
          />
        </div>
      </fieldset>
      <fieldset className="ol-fieldset">
        <legend>Valor</legend>
        <div className="ol-fields ol-fields--2">
          <CampoNumero rotulo="Valor no sistema dos itens contados" sufixo="R$" passo={100} valor={entradas.valorSistema} aoMudar={mudar("valorSistema")} ajuda="Saldo do sistema × custo unitário, só dos itens contados." />
          <CampoNumero
            rotulo="Divergências em reais, somadas em módulo"
            sufixo="R$"
            passo={100}
            valor={entradas.valorDivergencia}
            aoMudar={mudar("valorDivergencia")}
            ajuda={`Falta e sobra somam: ${reais(5000)} faltando num item e ${reais(3000)} sobrando em outro dão ${reais(8000)}.`}
          />
        </div>
      </fieldset>
    </div>
  );
}

export function KitDeInventario() {
  const [entradas, setEntradas] = useState<EntradaAcuracidade>(EXEMPLO_ACURACIDADE);
  const [alterou, setAlterou] = useState(false);
  const eventos = useRef({ inicio: false, completo: false });
  const resultado = calcularAcuracidade(entradas);
  const liberado = useDetalhamentoLiberado();

  function mudar(campo: keyof EntradaAcuracidade) {
    return (v: Valor) => {
      const novas = { ...entradas, [campo]: v };
      setEntradas(novas);
      setAlterou(true);
      if (!eventos.current.inicio) {
        eventos.current.inicio = true;
        registrarEvento("tool_start", { ferramenta: FERRAMENTA });
      }
      const r = calcularAcuracidade(novas);
      if (r.ok && !eventos.current.completo) {
        eventos.current.completo = true;
        registrarEvento("tool_complete", { ferramenta: FERRAMENTA, acuracidade_faixa: faixaDeAcuracidade(r.porItem) });
      }
    };
  }

  return (
    <>
      <section className="ol-tool" id="ferramenta" aria-labelledby="ferramenta-titulo">
        <div className="ol-tool__inner">
          <Calculadora entradas={entradas} mudar={mudar} alterou={alterou} />
          <Resultado r={resultado} />
        </div>
      </section>
      <section className="ol-invkit" aria-label="Checklist e planilha de inventário">
        <div className="ol-invkit__inner">
          <InventarioChecklist />
          <InventarioPlanilha />
        </div>
      </section>
      <div className="ol-capture">
        <CapturaDeLead
          ferramenta={FERRAMENTA}
          titulo={liberado ? "Quer o inventário saindo do sistema, sem planilha paralela?" : "Libere a planilha, o checklist completo e a leitura do resultado"}
          descricao={
            liberado
              ? "Envie a sua acuracidade para um especialista avaliar com você onde o estoque perde precisão e o que ligar ao ERP para o rotativo andar sozinho. A conta segue junto ao contato."
              : "Deixe seu nome, e-mail e WhatsApp para ver a acuracidade por valor e onde o erro se concentra, imprimir o checklist completo e baixar a planilha de inventário em Excel. O resultado também chega a um especialista da Origami."
          }
          rotuloBotao={liberado ? "Quero falar sobre o meu estoque" : "Liberar a planilha e o checklist"}
          dados={dadosParaOLead(entradas, resultado)}
          mensagemDeSucesso={
            <>
              Pronto.{" "}
              <a href={PLANILHA} download onClick={baixarPlanilha}>
                Baixar a planilha de inventário (.xlsx)
              </a>
              . O <a href="#checklist">checklist completo</a> já está aberto para imprimir. O seu resultado também chegou a um especialista da Origami; se fizer sentido, ele escreve para você.
            </>
          }
        />
      </div>
      <ChamadaDaOrigami frente="estoque" pagina={CAMINHO} formulario={`#contato-${FERRAMENTA}`} />
    </>
  );
}
