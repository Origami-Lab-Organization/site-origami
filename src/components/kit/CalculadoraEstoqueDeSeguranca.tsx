"use client";

import { useId, useMemo, useRef, useState } from "react";
import { ChamadaDaOrigami } from "@/components/conteudo/ChamadaDaOrigami";
import { CampoNumero, CampoSelecao, numero, reais } from "@/components/ferramentas/campos";
import { CapturaDeLead } from "@/components/ferramentas/CapturaDeLead";
import { DetalheBloqueado } from "@/components/ferramentas/DetalheBloqueado";
import { useDetalhamentoLiberado } from "@/components/ferramentas/liberacao";
import {
  arredondar,
  calcularEstoqueDeSeguranca,
  estoqueDeSeguranca,
  EXEMPLO,
  faixaDaCobertura,
  faixaDoPesoDoPrazo,
  NIVEIS,
  resumirHistorico,
  type EntradaEstoqueDeSeguranca,
  type ModoDoConsumo,
  type ResultadoEstoqueDeSeguranca,
  type Valor,
} from "@/lib/ferramentas/estoque-de-seguranca";
import { registrarEvento } from "@/lib/medicao/eventos";

const FERRAMENTA = "estoque-de-seguranca-e-ponto-de-pedido";
const CAMINHO = "/kit-da-fabrica/estoque-de-seguranca-e-ponto-de-pedido";
const PLANILHA = "/ferramentas/planilha-de-estoque-de-seguranca.xlsx";
const HISTORICO_EXEMPLO = "400\n440\n360\n420\n380\n460";

type Ok = Extract<ResultadoEstoqueDeSeguranca, { ok: true }>;
type CampoNumerico = Exclude<keyof EntradaEstoqueDeSeguranca, "modo" | "historico" | "nivel">;

const MODOS: { valor: ModoDoConsumo; rotulo: string }[] = [
  { valor: "dia", rotulo: "Média e desvio por dia" },
  { valor: "mes", rotulo: "Média e desvio por mês" },
  { valor: "historico", rotulo: "Colar o consumo dos últimos meses" },
];

function porcento(nivel: number): string {
  return `${numero(nivel * 100, (nivel * 100) % 1 ? 1 : 0)}%`;
}

const OPCOES_DE_NIVEL = NIVEIS.map((n) => ({ valor: String(n), rotulo: `${porcento(n)}: falta em 1 de cada ${numero(Math.round(1 / (1 - n)))} reposições` }));

function un(v: number): string {
  return `${numero(arredondar(v))} un`;
}

function decimal(v: number, casas = 1): string {
  return numero(v, casas);
}

/* ---------------------------------------------------------------- campos */

function CampoHistorico({ valor, aoMudar }: { valor: string; aoMudar: (v: string) => void }) {
  const id = useId();
  const h = resumirHistorico(valor);
  return (
    <div className="ol-field">
      <label className="ol-field__label" htmlFor={id}>
        Consumo de cada mês
      </label>
      <textarea id={id} className="ol-input ol-es__historico" rows={7} value={valor} onChange={(e) => aoMudar(e.target.value)} aria-describedby={`${id}-ajuda`} />
      <span className="ol-field__hint" id={`${id}-ajuda`}>
        {h.ok
          ? `${h.resumo.meses} meses · média de ${decimal(h.resumo.mediaMensal)} por mês · desvio de ${decimal(h.resumo.desvioMensal)} (${decimal(h.resumo.variacao * 100, 0)}% da média)`
          : "De 6 a 24 meses, um por linha, copiados da coluna do Excel. Tire devoluções e estornos antes."}
      </span>
    </div>
  );
}

function Consumo({ e, aoMudar, aoMudarTexto }: { e: EntradaEstoqueDeSeguranca; aoMudar: (c: CampoNumerico) => (v: Valor) => void; aoMudarTexto: (c: "modo" | "historico", v: string) => void }) {
  const base = e.modo === "mes" ? "un/mês" : "un/dia";
  return (
    <fieldset className="ol-fieldset">
      <legend>Consumo do item</legend>
      <div className="ol-fields ol-fields--2">
        <CampoSelecao rotulo="Como informar o consumo" valor={e.modo} aoMudar={(v) => aoMudarTexto("modo", v)} opcoes={MODOS} />
        {e.modo !== "dia" ? (
          <CampoNumero rotulo="Dias de consumo no mês" sufixo="dias" valor={e.diasDeConsumo} aoMudar={aoMudar("diasDeConsumo")} ajuda="22 em dias úteis; 30 se o item é consumido todo dia. O prazo usa a mesma contagem." />
        ) : null}
      </div>
      {e.modo === "historico" ? (
        <div className="ol-fields">
          <CampoHistorico valor={e.historico} aoMudar={(v) => aoMudarTexto("historico", v)} />
        </div>
      ) : (
        <div className="ol-fields ol-fields--2">
          <CampoNumero rotulo="Consumo médio" sufixo={base} passo={0.1} valor={e.consumoMedio} aoMudar={aoMudar("consumoMedio")} ajuda="Saídas para produção ou manutenção, sem devoluções." />
          <CampoNumero rotulo="Desvio padrão do consumo" sufixo={base} passo={0.1} valor={e.desvio} aoMudar={aoMudar("desvio")} ajuda="Zero se o consumo é constante. Não sabe? Cole o histórico mensal." />
        </div>
      )}
    </fieldset>
  );
}

function Entradas({ e, alterou, aoMudar, aoMudarTexto }: { e: EntradaEstoqueDeSeguranca; alterou: boolean; aoMudar: (c: CampoNumerico) => (v: Valor) => void; aoMudarTexto: (c: "modo" | "historico" | "nivel", v: string) => void }) {
  return (
    <div className="ol-card">
      <h2 className="ol-card__title" id="ferramenta-titulo">
        Calcule o estoque de segurança
      </h2>
      <p className="ol-card__lead">
        {alterou ? "Use os números de um item: consumo, prazo do fornecedor e o risco de falta que a empresa aceita." : "Os valores abaixo são um exemplo ilustrativo. Troque pelos de um item do seu almoxarifado."}
      </p>
      <Consumo e={e} aoMudar={aoMudar} aoMudarTexto={aoMudarTexto} />
      <fieldset className="ol-fieldset">
        <legend>Reposição</legend>
        <div className="ol-fields ol-fields--2">
          <CampoNumero rotulo="Prazo de reposição" sufixo="dias" passo={0.5} valor={e.prazoDias} aoMudar={aoMudar("prazoDias")} ajuda="Do pedido ao material liberado para uso, não só o frete." />
          <CampoNumero rotulo="Variação do prazo (opcional)" sufixo="dias" passo={0.5} valor={e.desvioPrazoDias} aoMudar={aoMudar("desvioPrazoDias")} ajuda="Desvio padrão dos atrasos e adiantamentos. Zero se o fornecedor cumpre o prazo." />
        </div>
      </fieldset>
      <fieldset className="ol-fieldset">
        <legend>Risco de falta</legend>
        <div className="ol-fields">
          <CampoSelecao rotulo="Nível de serviço" valor={String(e.nivel)} aoMudar={(v) => aoMudarTexto("nivel", v)} opcoes={OPCOES_DE_NIVEL} ajuda="A chance de não faltar o item entre o pedido e a chegada." />
        </div>
      </fieldset>
      <fieldset className="ol-fieldset">
        <legend>Compra e custo (opcional)</legend>
        <div className="ol-fields ol-fields--2">
          <CampoNumero rotulo="Lote de compra" sufixo="un" valor={e.lote} aoMudar={aoMudar("lote")} ajuda="Para o estoque máximo e o médio." />
          <CampoNumero rotulo="Custo unitário" sufixo="R$/un" passo={0.01} valor={e.custoUnitario} aoMudar={aoMudar("custoUnitario")} />
          <CampoNumero rotulo="Custo de manter estoque" sufixo="% ao ano" passo={0.5} valor={e.taxaAnual} aoMudar={aoMudar("taxaAnual")} ajuda="Capital, armazenagem, seguro e perdas. Use o número da sua controladoria." />
        </div>
      </fieldset>
    </div>
  );
}

/* ------------------------------------------------------------- resultado */

function ConversaoDoMes({ e, r }: { e: EntradaEstoqueDeSeguranca; r: Ok }) {
  if (e.modo === "dia") return null;
  const mensal = r.historico ? r.historico.mediaMensal : Number(e.consumoMedio);
  const desvio = r.historico ? r.historico.desvioMensal : Number(e.desvio);
  return (
    <li>
      Do mês para o dia: {decimal(mensal)} ÷ {numero(Number(e.diasDeConsumo))} = <strong>{decimal(r.dia, 2)} un/dia</strong>; desvio {decimal(desvio)} ÷ √{numero(Number(e.diasDeConsumo))} ={" "}
      <strong>{decimal(r.desvioDia, 2)} un/dia</strong>.
    </li>
  );
}

function Memoria({ e, r }: { e: EntradaEstoqueDeSeguranca; r: Ok }) {
  const lt = Number(e.prazoDias);
  const slt = Number(e.desvioPrazoDias) || 0;
  return (
    <ol className="ol-es__memoria" aria-label="Memória de cálculo">
      <ConversaoDoMes e={e} r={r} />
      <li>
        z para {porcento(e.nivel)} de nível de serviço: <strong>{decimal(r.z, 3)}</strong>.
      </li>
      <li>
        Desvio da demanda no prazo: √({decimal(lt)} × {decimal(r.desvioDia, 2)}² + {decimal(r.dia, 2)}² × {decimal(slt)}²) = <strong>{decimal(r.desvioNoPrazo, 2)} un</strong>.
      </li>
      <li>
        Estoque de segurança: {decimal(r.z, 3)} × {decimal(r.desvioNoPrazo, 2)} = {decimal(r.es, 2)}, arredondado para cima: <strong>{un(r.es)}</strong>.
      </li>
      <li>
        Ponto de pedido: {decimal(r.dia, 2)} × {decimal(lt)} + {decimal(r.es, 2)} = {decimal(r.pontoDePedido, 2)}, arredondado: <strong>{un(r.pontoDePedido)}</strong>.
      </li>
    </ol>
  );
}

function PesoDoPrazo({ e, r }: { e: EntradaEstoqueDeSeguranca; r: Ok }) {
  if (!(Number(e.desvioPrazoDias) > 0)) return null;
  const semVariacao = estoqueDeSeguranca(r.z, r.dia, r.desvioDia, Number(e.prazoDias), 0);
  const peso = numero(r.pesoDoPrazo * 100);
  return (
    <p className="ol-result__verdict">
      Da incerteza que a reserva cobre, <strong>{peso}% vem da variação do prazo do fornecedor</strong>. Com entrega firme, o estoque de segurança cairia de {un(r.es)} para{" "}
      {un(semVariacao)}.{r.pesoDoPrazo >= 0.5 ? " Negociar prazo reduz mais estoque do que prever melhor o consumo." : ""}
    </p>
  );
}

function Quantidades({ r }: { r: Ok }) {
  return (
    <div className="ol-result__grid">
      {r.estoqueMaximo !== null ? (
        <div className="ol-result__item">
          <b>{un(r.estoqueMaximo)}</b>
          <span>estoque máximo</span>
        </div>
      ) : null}
      {r.estoqueMedio !== null ? (
        <div className="ol-result__item">
          <b>{un(r.estoqueMedio)}</b>
          <span>estoque médio</span>
        </div>
      ) : null}
      <div className="ol-result__item">
        <b>{decimal(r.coberturaDias)} dias</b>
        <span>de consumo cobertos pela reserva</span>
      </div>
      {r.financeiro ? (
        <div className="ol-result__item">
          <b>{reais(r.financeiro.valor)}</b>
          <span>parados no estoque de segurança</span>
        </div>
      ) : null}
    </div>
  );
}

function TabelaPorNivel({ r, nivel }: { r: Ok; nivel: number }) {
  const comValor = r.porNivel[0].valor !== null;
  const comCusto = r.porNivel[0].custoAnual !== null;
  return (
    <div className="ol-es__tabelawrap">
      <table className="ol-es__tabela">
        <caption>Quanto custa cada nível de serviço</caption>
        <thead>
          <tr>
            <th scope="col">Nível</th>
            <th scope="col">Estoque de segurança</th>
            {comValor ? <th scope="col">Valor parado</th> : null}
            {comCusto ? <th scope="col">Custo por ano</th> : null}
          </tr>
        </thead>
        <tbody>
          {r.porNivel.map((l) => (
            <tr key={l.nivel} className={l.nivel === nivel ? "is-atual" : undefined}>
              <th scope="row">{porcento(l.nivel)}</th>
              <td>{un(l.es)}</td>
              {comValor ? <td>{reais(l.valor ?? 0)}</td> : null}
              {comCusto ? <td>{reais(l.custoAnual ?? 0)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MetodoSimples({ r }: { r: Ok }) {
  if (r.esMetodoSimples === null) return null;
  return (
    <p className="ol-result__note">
      Pelo método simples, (consumo máximo − consumo médio) × prazo, a reserva seria de <strong>{un(r.esMetodoSimples)}</strong>. Ele não considera o nível de serviço nem a variação do prazo, e um único mês atípico muda o resultado.
    </p>
  );
}

function Detalhe({ e, r, aoBaixar }: { e: EntradaEstoqueDeSeguranca; r: Ok; aoBaixar: () => void }) {
  const doCusto = r.financeiro?.custoAnual;
  return (
    <>
      <Memoria e={e} r={r} />
      <PesoDoPrazo e={e} r={r} />
      <Quantidades r={r} />
      {doCusto ? (
        <p className="ol-result__note">
          Manter essa reserva custa cerca de <strong>{reais(doCusto)} por ano</strong>, pela taxa que você informou.
        </p>
      ) : null}
      <TabelaPorNivel r={r} nivel={e.nivel} />
      <MetodoSimples r={r} />
      <p className="ol-result__note">
        <a href={PLANILHA} download onClick={aoBaixar}>
          Baixar a planilha em Excel (.xlsx)
        </a>
        : a mesma conta com fórmulas, uma aba para vários itens e outra para o histórico mensal.
      </p>
    </>
  );
}

function Resultado({ e, r, aoBaixar }: { e: EntradaEstoqueDeSeguranca; r: ResultadoEstoqueDeSeguranca; aoBaixar: () => void }) {
  if (!r.ok) {
    return (
      <div className="ol-card ol-tool__result" aria-live="polite">
        <div className="ol-result__label">Estoque de segurança</div>
        <div className="ol-result__main">—</div>
        <p className="ol-result__verdict">{r.problema}</p>
      </div>
    );
  }
  return (
    <div className="ol-card ol-tool__result" aria-live="polite">
      <div className="ol-result__label">Estoque de segurança</div>
      <div className="ol-result__main">{un(r.es)}</div>
      <div className="ol-result__grid">
        <div className="ol-result__item">
          <b>{un(r.pontoDePedido)}</b>
          <span>ponto de pedido</span>
        </div>
        <div className="ol-result__item">
          <b>{un(r.consumoNoPrazo)}</b>
          <span>consumo médio no prazo</span>
        </div>
      </div>
      <p className="ol-result__verdict">
        Peça a reposição quando o saldo chegar a <strong>{un(r.pontoDePedido)}</strong>: o consumo médio durante o prazo mais a reserva de {un(r.es)} para {porcento(e.nivel)} de nível de serviço.
      </p>
      <DetalheBloqueado ferramenta={FERRAMENTA} oQueLibera="Memória de cálculo, o custo de cada nível de serviço, estoque máximo e médio e a planilha em Excel">
        <Detalhe e={e} r={r} aoBaixar={aoBaixar} />
      </DetalheBloqueado>
      <p className="ol-result__note">O cálculo roda no seu navegador. O que você digita só é enviado se você deixar o contato.</p>
    </div>
  );
}

/* ------------------------------------------------------------- o todo */

function dadosParaOLead(e: EntradaEstoqueDeSeguranca, r: ResultadoEstoqueDeSeguranca): Record<string, string | number> {
  const entradas = {
    modo_consumo: e.modo,
    prazo_dias: Number(e.prazoDias) || 0,
    desvio_prazo_dias: Number(e.desvioPrazoDias) || 0,
    nivel_servico: porcento(e.nivel),
    lote: Number(e.lote) || 0,
    custo_unitario: Number(e.custoUnitario) || 0,
    taxa_manter_estoque: Number(e.taxaAnual) || 0,
  };
  if (!r.ok) return { ...entradas, resultado: "não calculado" };
  return {
    ...entradas,
    consumo_dia: Math.round(r.dia * 100) / 100,
    desvio_consumo_dia: Math.round(r.desvioDia * 100) / 100,
    meses_historico: r.historico?.meses ?? 0,
    estoque_de_seguranca: arredondar(r.es),
    ponto_de_pedido: arredondar(r.pontoDePedido),
    estoque_maximo: r.estoqueMaximo === null ? "sem lote" : arredondar(r.estoqueMaximo),
    cobertura_dias: Math.round(r.coberturaDias * 10) / 10,
    peso_do_prazo: `${Math.round(r.pesoDoPrazo * 100)}%`,
    valor_estoque_de_seguranca: r.financeiro ? Math.round(r.financeiro.valor) : "sem custo",
  };
}

function lerCampoTexto(campo: "modo" | "historico" | "nivel", v: string): Partial<EntradaEstoqueDeSeguranca> {
  if (campo === "nivel") return { nivel: Number(v) };
  if (campo === "modo") return { modo: v as ModoDoConsumo };
  return { historico: v };
}

export function CalculadoraEstoqueDeSeguranca() {
  const [entrada, setEntrada] = useState<EntradaEstoqueDeSeguranca>({ ...EXEMPLO, historico: HISTORICO_EXEMPLO });
  const [alterou, setAlterou] = useState(false);
  const eventos = useRef({ inicio: false, completo: false });
  const resultado = useMemo(() => calcularEstoqueDeSeguranca(entrada), [entrada]);
  const liberado = useDetalhamentoLiberado();

  function medir(nova: EntradaEstoqueDeSeguranca) {
    if (!eventos.current.inicio) {
      eventos.current.inicio = true;
      registrarEvento("tool_start", { ferramenta: FERRAMENTA });
    }
    const r = calcularEstoqueDeSeguranca(nova);
    if (!r.ok || eventos.current.completo) return;
    eventos.current.completo = true;
    registrarEvento("tool_complete", {
      ferramenta: FERRAMENTA,
      modo_consumo: nova.modo,
      nivel_servico: porcento(nova.nivel),
      cobertura_faixa: faixaDaCobertura(r.coberturaDias),
      peso_prazo_faixa: faixaDoPesoDoPrazo(r.pesoDoPrazo),
    });
  }

  function atualizar(parcial: Partial<EntradaEstoqueDeSeguranca>) {
    const nova = { ...entrada, ...parcial };
    setEntrada(nova);
    setAlterou(true);
    medir(nova);
  }

  const aoMudar = (campo: CampoNumerico) => (v: Valor) => atualizar({ [campo]: v });
  const aoMudarTexto = (campo: "modo" | "historico" | "nivel", v: string) => atualizar(lerCampoTexto(campo, v));

  function baixarPlanilha() {
    registrarEvento("download", { ferramenta: FERRAMENTA, arquivo: "planilha-de-estoque-de-seguranca.xlsx" });
  }

  return (
    <>
      <section className="ol-tool" id="ferramenta" aria-labelledby="ferramenta-titulo">
        <div className="ol-tool__inner">
          <Entradas e={entrada} alterou={alterou} aoMudar={aoMudar} aoMudarTexto={aoMudarTexto} />
          <Resultado e={entrada} r={resultado} aoBaixar={baixarPlanilha} />
        </div>
      </section>
      <div className="ol-capture">
        <CapturaDeLead
          ferramenta={FERRAMENTA}
          titulo={liberado ? "Quer o ponto de pedido de todos os itens, saindo do ERP?" : "Libere a memória de cálculo e a planilha"}
          descricao={
            liberado
              ? "Envie este cálculo para um especialista da Origami avaliar com você como ter estoque de segurança e ponto de pedido calculados pelo consumo real de cada item, integrados ao ERP, sem planilha paralela."
              : "Deixe seu nome, e-mail e WhatsApp para ver a memória de cálculo, quanto custa cada nível de serviço, o estoque máximo e o médio, e baixar a planilha em Excel com uma aba para vários itens. O cálculo também chega a um especialista da Origami."
          }
          rotuloBotao={liberado ? "Quero avaliar meu estoque" : "Ver o detalhamento"}
          dados={dadosParaOLead(entrada, resultado)}
          mensagemDeSucesso={
            <>
              Pronto.{" "}
              <a href={PLANILHA} download onClick={baixarPlanilha}>
                Baixar a planilha de estoque de segurança (.xlsx)
              </a>
              . O seu cálculo também chegou a um especialista da Origami; se fizer sentido, ele fala com você.
            </>
          }
        />
      </div>
      <ChamadaDaOrigami frente="estoque" pagina={CAMINHO} formulario={`#contato-${FERRAMENTA}`} />
    </>
  );
}
