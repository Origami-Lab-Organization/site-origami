"use client";

import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChamadaDaOrigami } from "@/components/conteudo/ChamadaDaOrigami";
import { CampoNumero, numero, reais } from "@/components/ferramentas/campos";
import { CapturaDeLead } from "@/components/ferramentas/CapturaDeLead";
import { DetalheBloqueado } from "@/components/ferramentas/DetalheBloqueado";
import { useDetalhamentoLiberado } from "@/components/ferramentas/liberacao";
import {
  EXEMPLO,
  ROTULOS,
  calcularPerdas,
  faixaDaPerda,
  faixaDoTempoPerdido,
  type ChaveDaPerda,
  type EntradasPerdas,
  type Perda,
  type ResultadoPerdas,
  type Valor,
} from "@/lib/ferramentas/perdas";
import { registrarEvento } from "@/lib/medicao/eventos";
import "@/estilos/kit-perdas.css";

const FERRAMENTA = "calculadora-de-perdas-de-producao";
const CAMINHO = "/kit-da-fabrica/calculadora-de-perdas-de-producao";
const RELATORIO = "relatorio-de-perdas";

type Ok = Extract<ResultadoPerdas, { ok: true }>;
type ChaveNumerica = Exclude<keyof EntradasPerdas, "incluirMargem">;
type DefCampo = { chave: ChaveNumerica; rotulo: string; sufixo?: string; ajuda?: ReactNode; passo?: number; max?: number };

const LINK_HORA = (
  <>
    Máquina, energia e operador por hora planejada. A <a href="/calculadora-custo-hora-maquina">calculadora de custo hora-máquina</a> mostra esse número como custo por hora paga.
  </>
);

const GRUPOS: { legenda: string; campos: DefCampo[] }[] = [
  {
    legenda: "O mês da linha",
    campos: [
      { chave: "horasPlanejadas", rotulo: "Horas planejadas de produção", sufixo: "h/mês", ajuda: "Turnos do mês menos refeição e paradas programadas." },
      { chave: "custoHora", rotulo: "Custo da hora da linha", sufixo: "R$/h", passo: 10, ajuda: LINK_HORA },
    ],
  },
  {
    legenda: "Paradas · disponibilidade",
    campos: [
      { chave: "quebrasH", rotulo: "Quebras e falhas", sufixo: "h/mês", passo: 0.5, ajuda: "Paradas por defeito de máquina, até voltar a produzir." },
      { chave: "setupH", rotulo: "Setup e ajustes", sufixo: "h/mês", passo: 0.5, ajuda: "Da última peça boa do produto anterior à primeira boa do seguinte." },
    ],
  },
  {
    legenda: "Ritmo · desempenho",
    campos: [
      {
        chave: "pequenasParadasH",
        rotulo: "Pequenas paradas",
        sufixo: "h/mês",
        passo: 0.5,
        ajuda: "Travamentos e esperas de poucos minutos, somados. Sem registro, estime: 10 paradas de 2 min por turno em 44 turnos dão cerca de 15 h.",
      },
      {
        chave: "velocidadePct",
        rotulo: "Velocidade real em relação à ideal",
        sufixo: "%",
        max: 100,
        ajuda: "Peças por hora quando a linha roda ÷ peças por hora no ritmo de projeto. Não conte as pequenas paradas aqui.",
      },
    ],
  },
  {
    legenda: "Peças · qualidade",
    campos: [
      { chave: "pecasRefugadas", rotulo: "Peças refugadas", sufixo: "peças/mês", ajuda: "Em produção estável, sem as da partida." },
      { chave: "custoPecaRefugada", rotulo: "Custo de uma peça refugada", sufixo: "R$", passo: 0.5, ajuda: "Material e processo até o defeito." },
      { chave: "pecasRetrabalhadas", rotulo: "Peças retrabalhadas", sufixo: "peças/mês" },
      { chave: "custoRetrabalhoPeca", rotulo: "Custo do retrabalho por peça", sufixo: "R$", passo: 0.5, ajuda: "Mão de obra, material e máquina do retrabalho." },
      { chave: "pecasPartida", rotulo: "Peças perdidas na partida", sufixo: "peças/mês", ajuda: "Até a linha estabilizar depois de ligar ou de um setup." },
      { chave: "pecasProduzidas", rotulo: "Peças produzidas (opcional)", sufixo: "peças/mês", ajuda: "Só para o índice de refugo e de retrabalho." },
    ],
  },
];

const CAMPOS_DA_MARGEM: DefCampo[] = [
  { chave: "margemPorPeca", rotulo: "Margem de contribuição por peça", sufixo: "R$", passo: 0.5, ajuda: "Preço líquido menos custos variáveis da peça." },
  { chave: "pecasPorHora", rotulo: "Peças por hora no ritmo ideal", sufixo: "peças/h" },
];

const LEITURA: Record<ChaveDaPerda, string> = {
  quebras:
    "A maior perda está nas quebras e falhas. O primeiro passo é saber o motivo e a duração de cada parada, máquina por máquina: com isso, a manutenção ataca as três ou quatro causas que mais param a linha, em vez de apagar incêndio.",
  setup:
    "A maior perda está no setup e nos ajustes. Medir cada troca, com produto de origem e de destino, mostra quais trocas pesam; separar o que dá para preparar com a máquina rodando do que exige a máquina parada, a lógica do SMED, costuma ser o ganho mais rápido.",
  pequenasParadas:
    "A maior perda está nas pequenas paradas, a mais difícil de enxergar: elas são curtas demais para alguém anotar. Ler o sinal da máquina, em vez de depender do apontamento, é o que as torna visíveis.",
  velocidade:
    "A maior perda está na velocidade: a linha roda abaixo do ritmo ideal. Confira se o ritmo ideal é o de projeto e cruze a velocidade com produto, turno e operador para achar onde ela cai.",
  defeitos:
    "A maior perda está no refugo e no retrabalho. Registrar cada não conformidade com ordem, lote, turno e causa mostra onde o defeito se concentra; sem esse registro, a discussão fica na média.",
  partida:
    "A maior perda está na partida: peças perdidas até a linha estabilizar depois de ligar ou trocar de produto. Um padrão de partida e de aprovação da primeira peça, seguido por todos os turnos, reduz essa perda.",
};

function pct(v: number, casas = 1): string {
  return `${numero(v * 100, casas)}%`;
}

function quantidade(p: Perda): string {
  if (p.horas !== null) return `${numero(p.horas, p.horas < 10 ? 1 : 0)} h`;
  return `${numero(p.pecas ?? 0)} peças`;
}

function inteiro(v: Valor): number {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

function dadosParaOLead(e: EntradasPerdas, r: ResultadoPerdas): Record<string, string | number | boolean> {
  const entradas = {
    horas_planejadas: inteiro(e.horasPlanejadas),
    custo_hora: inteiro(e.custoHora),
    quebras_h: inteiro(e.quebrasH),
    setup_h: inteiro(e.setupH),
    pequenas_paradas_h: inteiro(e.pequenasParadasH),
    velocidade_pct: e.velocidadePct === "" ? 100 : e.velocidadePct,
    pecas_produzidas: inteiro(e.pecasProduzidas),
    pecas_refugadas: inteiro(e.pecasRefugadas),
    pecas_retrabalhadas: inteiro(e.pecasRetrabalhadas),
    pecas_partida: inteiro(e.pecasPartida),
    custo_peca_refugada: inteiro(e.custoPecaRefugada),
    custo_retrabalho_peca: inteiro(e.custoRetrabalhoPeca),
    incluiu_margem: e.incluirMargem,
  };
  if (!r.ok) return { ...entradas, resultado: "não calculado" };
  return {
    ...entradas,
    perda_mes_reais: Math.round(r.totalMes),
    perda_ano_reais: Math.round(r.totalAno),
    tempo_perdido: pct(r.tempoPerdido),
    maior_perda: ROTULOS[r.maiorPerda],
    indice_refugo: r.indiceRefugo === null ? "não informado" : pct(r.indiceRefugo, 2),
    margem_perdida_mes: r.margem ? Math.round(r.margem.mes) : "não incluída",
  };
}

function Barras({ r }: { r: Ok }) {
  const maior = Math.max(...r.perdas.map((p) => p.reais), 1);
  return (
    <ul className="ol-perdas__barras">
      {r.perdas.map((p) => (
        <li key={p.chave} className={p.chave === r.maiorPerda ? "is-maior" : undefined}>
          <span className="ol-perdas__nome">
            {p.rotulo} <small>{p.componente}</small>
          </span>
          <span className="ol-perdas__valor">
            <strong>{reais(p.reais)}</strong> <small>{quantidade(p)}</small>
          </span>
          <span className="ol-perdas__trilho" aria-hidden="true">
            <span style={{ width: `${(p.reais / maior) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Indicadores({ r }: { r: Ok }) {
  return (
    <div className="ol-result__grid">
      <div className="ol-result__item">
        <b>{pct(r.tempoPerdido)}</b>
        <span>do tempo planejado em paradas e lentidão</span>
      </div>
      <div className="ol-result__item">
        <b>{numero(r.horasPerdidas)} h</b>
        <span>de linha parada ou lenta no mês</span>
      </div>
      <div className="ol-result__item">
        <b>{r.indiceRefugo === null ? "—" : pct(r.indiceRefugo, 2)}</b>
        <span>{r.indiceRefugo === null ? "índice de refugo (informe as produzidas)" : "índice de refugo, com a partida"}</span>
      </div>
    </div>
  );
}

function Detalhe({ r }: { r: Ok }) {
  return (
    <>
      <Indicadores r={r} />
      <Barras r={r} />
      <p className="ol-result__verdict">{LEITURA[r.maiorPerda]}</p>
      {r.margem ? (
        <p className="ol-result__note">
          Margem de contribuição que deixou de entrar: <strong>{reais(r.margem.mes)} por mês</strong> ({numero(r.margem.pecas)} peças). É custo de
          oportunidade, de outra natureza, e fica fora do total acima.
        </p>
      ) : null}
      <p className="ol-result__note">
        <a href={`#${RELATORIO}`}>Ver o relatório para a diretoria</a>
      </p>
    </>
  );
}

function Resultado({ r }: { r: ResultadoPerdas }) {
  if (!r.ok) {
    return (
      <div className="ol-card ol-tool__result" aria-live="polite">
        <div className="ol-result__label">Perda estimada por mês</div>
        <div className="ol-result__main">—</div>
        <p className="ol-result__verdict">{r.problema}</p>
      </div>
    );
  }
  return (
    <div className="ol-card ol-tool__result" aria-live="polite">
      <div className="ol-result__label">Perda estimada por mês</div>
      <div className="ol-result__main">{reais(r.totalMes)}</div>
      <p className="ol-perdas__ano">
        <strong>{reais(r.totalAno)}</strong> em doze meses, nas 6 grandes perdas.
      </p>
      <DetalheBloqueado ferramenta={FERRAMENTA} oQueLibera="A perda em cada uma das 6 grandes perdas, a parte do tempo que se perde e o relatório para a diretoria">
        <Detalhe r={r} />
      </DetalheBloqueado>
      <p className="ol-result__note">O cálculo roda no seu navegador. O que você digita só é enviado se você deixar o contato.</p>
    </div>
  );
}

function linhasDePremissa(e: EntradasPerdas): [string, string][] {
  const linhas: [string, string][] = [
    ["Horas planejadas no mês", `${numero(inteiro(e.horasPlanejadas))} h`],
    ["Custo da hora da linha", reais(inteiro(e.custoHora))],
    ["Velocidade real em relação à ideal", `${e.velocidadePct === "" ? 100 : e.velocidadePct}%`],
    ["Custo de uma peça refugada", reais(inteiro(e.custoPecaRefugada))],
    ["Custo do retrabalho por peça", reais(inteiro(e.custoRetrabalhoPeca))],
  ];
  if (e.incluirMargem) linhas.push(["Margem de contribuição por peça", reais(inteiro(e.margemPorPeca))], ["Peças por hora no ritmo ideal", numero(inteiro(e.pecasPorHora))]);
  return linhas;
}

function TabelaDoRelatorio({ r }: { r: Ok }) {
  return (
    <table className="ol-perdas-relatorio__tabela">
      <thead>
        <tr>
          <th scope="col">Perda</th>
          <th scope="col">No OEE</th>
          <th scope="col">Horas ou peças</th>
          <th scope="col">R$ no mês</th>
          <th scope="col">% do total</th>
        </tr>
      </thead>
      <tbody>
        {r.perdas.map((p) => (
          <tr key={p.chave}>
            <th scope="row">{p.rotulo}</th>
            <td>{p.componente}</td>
            <td>{quantidade(p)}</td>
            <td>{reais(p.reais)}</td>
            <td>{r.totalMes ? pct(p.reais / r.totalMes, 0) : "—"}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Total</th>
          <td />
          <td>{numero(r.horasPerdidas)} h</td>
          <td>{reais(r.totalMes)}</td>
          <td>100%</td>
        </tr>
      </tfoot>
    </table>
  );
}

function Relatorio({ e, r, aoImprimir }: { e: EntradasPerdas; r: Ok; aoImprimir?: () => void }) {
  const hoje = new Date().toLocaleDateString("pt-BR");
  return (
    <article className="ol-perdas-relatorio">
      <header className="ol-perdas-relatorio__topo">
        <p className="ol-perdas-relatorio__rotulo">Relatório para a diretoria · {hoje}</p>
        <h2 className="ol-perdas-relatorio__titulo">Perdas de produção no mês: {reais(r.totalMes)}</h2>
        <p>
          {reais(r.totalAno)} em doze meses. {pct(r.tempoPerdido)} do tempo planejado ({numero(r.horasPerdidas)} h) se perde em paradas e lentidão. A maior
          perda é <strong>{ROTULOS[r.maiorPerda].toLowerCase()}</strong>.
        </p>
      </header>
      <TabelaDoRelatorio r={r} />
      {r.margem ? (
        <p>
          Além do custo: {reais(r.margem.mes)} por mês de margem de contribuição que deixou de entrar ({numero(r.margem.pecas)} peças que a linha
          venderia). É custo de oportunidade e não está somado no total.
        </p>
      ) : null}
      <h3>O que a maior perda indica</h3>
      <p>{LEITURA[r.maiorPerda]}</p>
      <h3>Premissas informadas</h3>
      <dl className="ol-perdas-relatorio__premissas">
        {linhasDePremissa(e).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h3>Método</h3>
      <p>
        Perdas de tempo (quebras, setup, pequenas paradas e velocidade) valem as horas perdidas vezes o custo da hora planejada da linha. A velocidade
        incide sobre o tempo que sobra depois das paradas. Refugo, retrabalho e partida valem as peças vezes o custo de cada uma. Classificação das 6
        grandes perdas: Seiichi Nakajima, <em>Introduction to TPM</em> (Productivity Press, 1988). Os números são os informados pela empresa; trate o
        resultado como estimativa.
      </p>
      <p className="ol-perdas-relatorio__fonte">Calculado com a calculadora de perdas de produção do Kit da Fábrica, origamilab.com.br{CAMINHO}</p>
      {aoImprimir ? (
        <div className="ol-perdas-relatorio__acoes">
          <button className="ol-btn ol-btn--primary" type="button" onClick={aoImprimir}>
            Imprimir ou salvar em PDF
          </button>
        </div>
      ) : null}
    </article>
  );
}

/** Só o relatório vai para a impressão: uma cópia fora do layout, direto no body. */
function imprimirRelatorio() {
  const raiz = document.documentElement;
  raiz.dataset.imprimir = "perdas";
  window.addEventListener("afterprint", () => delete raiz.dataset.imprimir, { once: true });
  registrarEvento("download", { ferramenta: FERRAMENTA, arquivo: "relatorio-de-perdas-impressao" });
  window.print();
}

function SecaoDoRelatorio({ e, r }: { e: EntradasPerdas; r: Ok }) {
  return (
    <section className="ol-perdas-secao" id={RELATORIO} aria-label="Relatório para a diretoria">
      <div className="ol-perdas-secao__inner">
        <Relatorio e={e} r={r} aoImprimir={imprimirRelatorio} />
      </div>
      {createPortal(
        <div className="ol-perdas-impressao">
          <Relatorio e={e} r={r} />
        </div>,
        document.body,
      )}
    </section>
  );
}

function CamposNumericos({ campos, entradas, mudar }: { campos: DefCampo[]; entradas: EntradasPerdas; mudar: (c: ChaveNumerica) => (v: Valor) => void }) {
  return (
    <div className="ol-fields ol-fields--2">
      {campos.map((c) => (
        <CampoNumero key={c.chave} rotulo={c.rotulo} sufixo={c.sufixo} ajuda={c.ajuda} passo={c.passo} max={c.max} valor={entradas[c.chave]} aoMudar={mudar(c.chave)} />
      ))}
    </div>
  );
}

function useEventos() {
  const eventos = useRef({ inicio: false, completo: false });
  return (novas: EntradasPerdas) => {
    if (!eventos.current.inicio) {
      eventos.current.inicio = true;
      registrarEvento("tool_start", { ferramenta: FERRAMENTA });
    }
    const r = calcularPerdas(novas);
    if (r.ok && !eventos.current.completo) {
      eventos.current.completo = true;
      registrarEvento("tool_complete", { ferramenta: FERRAMENTA, perda_faixa: faixaDaPerda(r.totalMes), tempo_perdido_faixa: faixaDoTempoPerdido(r.tempoPerdido) });
    }
  };
}

function CapturaDasPerdas({ entradas, resultado, liberado }: { entradas: EntradasPerdas; resultado: ResultadoPerdas; liberado: boolean }) {
  return (
    <div className="ol-capture">
      <CapturaDeLead
        ferramenta={FERRAMENTA}
        titulo={liberado ? "Quer atacar a maior perda da sua linha?" : "Libere o detalhamento e o relatório"}
        descricao={
          liberado
            ? "Envie esta conta para um especialista avaliar com você como medir as perdas no turno, sem depender do apontamento manual. A conta segue junto ao contato."
            : "Deixe seu nome, e-mail e WhatsApp para ver quanto custa cada uma das 6 grandes perdas, a parte do tempo planejado que se perde, a leitura da maior perda e o relatório pronto para imprimir e levar à diretoria. O resultado também chega a um especialista da Origami."
        }
        rotuloBotao={liberado ? "Quero analisar minhas perdas" : "Ver o detalhamento"}
        dados={dadosParaOLead(entradas, resultado)}
        mensagemDeSucesso={
          <>
            Pronto. O detalhamento por tipo de perda e o <a href={`#${RELATORIO}`}>relatório para a diretoria</a> estão liberados nesta página. O seu
            resultado também chegou a um especialista da Origami; se fizer sentido, ele fala com você.
          </>
        }
      />
    </div>
  );
}

export function CalculadoraDePerdas() {
  const [entradas, setEntradas] = useState<EntradasPerdas>(EXEMPLO);
  const [alterou, setAlterou] = useState(false);
  const registrar = useEventos();
  const resultado = calcularPerdas(entradas);
  const liberado = useDetalhamentoLiberado();

  function atualizar(novas: EntradasPerdas) {
    setEntradas(novas);
    setAlterou(true);
    registrar(novas);
  }

  const mudar = (campo: ChaveNumerica) => (v: Valor) => atualizar({ ...entradas, [campo]: v });

  return (
    <>
      <section className="ol-tool" id="ferramenta" aria-labelledby="ferramenta-titulo">
        <div className="ol-tool__inner">
          <div className="ol-card">
            <h2 className="ol-card__title" id="ferramenta-titulo">
              Calcule as perdas do mês
            </h2>
            <p className="ol-card__lead">
              {alterou
                ? "Use os números de um mês fechado de uma linha ou da fábrica inteira."
                : "Os valores abaixo são um exemplo ilustrativo, não um padrão do setor. Troque pelos de um mês da sua linha ou da fábrica."}
            </p>
            {GRUPOS.map((g) => (
              <fieldset className="ol-fieldset" key={g.legenda}>
                <legend>{g.legenda}</legend>
                <CamposNumericos campos={g.campos} entradas={entradas} mudar={mudar} />
              </fieldset>
            ))}
            <fieldset className="ol-fieldset">
              <legend>Margem perdida · opcional</legend>
              <label className="ol-check">
                <input type="checkbox" checked={entradas.incluirMargem} onChange={(ev) => atualizar({ ...entradas, incluirMargem: ev.target.checked })} />
                <span>A linha vende tudo o que produz. Mostrar também a margem que deixou de entrar (custo de oportunidade, calculado à parte).</span>
              </label>
              {entradas.incluirMargem ? <CamposNumericos campos={CAMPOS_DA_MARGEM} entradas={entradas} mudar={mudar} /> : null}
            </fieldset>
          </div>
          <Resultado r={resultado} />
        </div>
      </section>
      {liberado && resultado.ok ? <SecaoDoRelatorio e={entradas} r={resultado} /> : null}
      <CapturaDasPerdas entradas={entradas} resultado={resultado} liberado={liberado} />
      <ChamadaDaOrigami frente="producao" pagina={CAMINHO} formulario={`#contato-${FERRAMENTA}`} />
    </>
  );
}
