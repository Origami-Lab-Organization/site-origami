import { ChamadaFinal, Documento, Nota, Perguntas, QuadroDeFatos, Tabela } from "@/components/conteudo/blocos";
import { Seta } from "@/components/conteudo/PaginaDeConteudo";
import { CalculadoraDePerdas } from "@/components/kit/CalculadoraDePerdas";
import { OutrasDoKit, PaginaDoKit } from "@/components/kit/PaginaDoKit";
import { FORMULARIO } from "@/conteudo/contato";
import { grafoDaPagina, type Pergunta } from "@/lib/seo/estruturados";
import { metadataDaPagina } from "@/lib/seo/metadata";

const CAMINHO = "/kit-da-fabrica/calculadora-de-perdas-de-producao";
const TITULO = "Calculadora de perdas de produção: as 6 grandes perdas";
const DESCRICAO =
  "Quanto a fábrica perde por mês em paradas, setup, velocidade, refugo e retrabalho, em reais, pelas 6 grandes perdas do TPM. Grátis e no navegador.";

export const metadata = metadataDaPagina({
  titulo: TITULO,
  descricao: DESCRICAO,
  caminho: CAMINHO,
  tituloSocial: "Calculadora de perdas de produção em reais",
});

const PERGUNTAS: Pergunta[] = [
  {
    pergunta: "Como calcular as perdas de produção?",
    resposta:
      "Separe as perdas do mês em dois grupos. As de tempo (quebras, setup, pequenas paradas e velocidade reduzida) valem as horas perdidas vezes o custo da hora planejada da linha. As de peça (refugo, retrabalho e perdas de partida) valem as peças vezes o custo de cada uma. A soma é a perda do mês em reais; vezes doze, a do ano. A velocidade reduzida entra como horas equivalentes: o tempo que sobra depois das paradas vezes a diferença entre a velocidade ideal e a real.",
  },
  {
    pergunta: "Quais são as 6 grandes perdas do TPM?",
    resposta:
      "Quebras e falhas, setup e ajustes, pequenas paradas, velocidade reduzida, defeitos no processo (refugo e retrabalho) e perdas de partida (peças perdidas até a linha estabilizar). A classificação é de Seiichi Nakajima, em Introduction to TPM (Productivity Press, 1988). As duas primeiras reduzem a disponibilidade do OEE, as duas do meio o desempenho e as duas últimas a qualidade.",
  },
  {
    pergunta: "Qual a diferença entre as 6 grandes perdas e as 7 (ou 8) perdas do lean?",
    resposta:
      "As 6 grandes perdas olham o equipamento: quanto do tempo da máquina virou peça boa. As 7 perdas da produção, do Sistema Toyota de Produção de Taiichi Ohno, olham o fluxo inteiro: superprodução, espera, transporte, processamento desnecessário, estoque, movimentação e defeitos. A oitava, o talento das pessoas que não é aproveitado, foi acrescentada depois. A primeira lista explica o OEE; a segunda, o lead time e o estoque.",
  },
  {
    pergunta: "Como calcular o índice de refugo?",
    resposta:
      "Divida as peças refugadas pelas peças produzidas no mesmo período e multiplique por 100. Conte as peças perdidas na partida e no ajuste depois de setup, que costumam ficar fora do registro. O retrabalho vai num índice separado: a peça retrabalhada sai boa, mas custou duas vezes.",
  },
  {
    pergunta: "Como calcular o custo da não qualidade?",
    resposta:
      "Some o custo das falhas internas (refugo, retrabalho, perdas de partida, reinspeção) e das falhas externas (devolução, garantia, reposição, frete, desconto concedido por defeito). Há empresas que incluem também a avaliação, como inspeção e ensaios. Um jeito comum de acompanhar é dividir esse custo pelo faturamento do mesmo mês e olhar a tendência. Esta calculadora cobre as falhas internas que acontecem na linha.",
  },
  {
    pergunta: "Qual custo da hora usar para valorar uma parada?",
    resposta:
      "O custo da hora planejada da linha: máquina, energia, operador e espaço divididos pelas horas planejadas. A hora planejada custa o mesmo com a linha produzindo ou parada. O custo por hora produtiva já embute a ociosidade e contaria a mesma perda duas vezes. Se a linha vende tudo o que produz, a margem das peças que não saíram é um custo de oportunidade a mostrar à parte.",
  },
  {
    pergunta: "Como reduzir as perdas no processo produtivo?",
    resposta:
      "Comece pela maior perda em reais, não pela que mais incomoda. Quebras pedem motivo e duração registrados e manutenção nos equipamentos que mais param; setup, o método SMED; pequenas paradas, o sinal da máquina para ficarem visíveis; velocidade, a revisão do ciclo ideal; refugo, registro de não conformidade com causa, lote e ordem; partida, um padrão de partida e de aprovação da primeira peça.",
  },
  {
    pergunta: "Os números que eu digito são enviados para alguém?",
    resposta:
      "Não, a conta roda no seu navegador. Os números só seguem para a Origami se você deixar nome, e-mail e WhatsApp para liberar o detalhamento e o relatório; nesse caso, vão junto ao contato para um especialista ler o resultado.",
  },
];

const DADOS = grafoDaPagina({
  caminho: CAMINHO,
  titulo: TITULO,
  descricao: DESCRICAO,
  migalhas: [
    { nome: "Kit da Fábrica", caminho: "/kit-da-fabrica" },
    { nome: "Calculadora de perdas de produção", caminho: CAMINHO },
  ],
  perguntas: PERGUNTAS,
  principal: {
    "@type": "WebApplication",
    name: "Calculadora de perdas de produção",
    description:
      "Calcula quanto uma linha ou fábrica perde por mês e por ano, em reais, nas 6 grandes perdas do TPM: quebras, setup, pequenas paradas, velocidade reduzida, refugo e retrabalho e perdas de partida.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    provider: { "@id": "https://www.origamilab.com.br/#org" },
    featureList: [
      "Perda do mês e do ano em reais",
      "As 6 grandes perdas do TPM, cada uma em reais e em horas ou peças",
      "Parte do tempo planejado perdida em paradas e velocidade",
      "Índice de refugo e de retrabalho",
      "Margem de contribuição perdida, à parte, quando a linha vende tudo o que produz",
      "Relatório para a diretoria pronto para imprimir ou salvar em PDF",
      "Calcula no navegador: nada é enviado a servidor",
    ],
  },
});

const SUMARIO = [
  { id: "seis-perdas", rotulo: "As 6 grandes perdas" },
  { id: "como-calcular", rotulo: "Como calcular, com exemplo" },
  { id: "custo-da-hora", rotulo: "Qual custo da hora usar" },
  { id: "refugo", rotulo: "Índice de refugo e não qualidade" },
  { id: "lean", rotulo: "As 7 (ou 8) perdas do lean" },
  { id: "reduzir", rotulo: "Como reduzir as perdas" },
  { id: "medir", rotulo: "Por que o número sai errado" },
  { id: "faq", rotulo: "Perguntas frequentes" },
];

export default function PaginaCalculadoraDePerdas() {
  return (
    <PaginaDoKit
      caminho={CAMINHO}
      rotulo="Kit da Fábrica · Perdas e custo"
      rotuloDoLead="Como calcular"
      titulo={
        <>
          Calculadora de <em className="ol-em">perdas de produção</em> em reais
        </>
      }
      lead={
        <>
          Para calcular as perdas de produção em reais, some dois grupos do mês: as <strong>perdas de tempo</strong> (quebras, setup, pequenas paradas e
          velocidade reduzida) vezes o custo da hora planejada da linha, e as <strong>perdas de peça</strong> (refugo, retrabalho e perdas de partida)
          vezes o custo de cada peça. São as 6 grandes perdas do TPM. A calculadora abaixo faz a conta com os números de um mês, mostra o total por mês
          e por ano e aponta a perda que mais pesa.
        </>
      }
      acoes={
        <>
          <a className="ol-btn ol-btn--primary" href="#ferramenta">
            Calcular as perdas <Seta />
          </a>{" "}
          <a className="ol-btn ol-btn--ghost" href={FORMULARIO}>
            Converse com um especialista
          </a>
        </>
      }
      meta="Kit da Fábrica · Ferramenta gratuita · Origami Lab, Formiga, Minas Gerais"
      dados={DADOS}
    >
      <CalculadoraDePerdas />

      <Documento sumario={SUMARIO}>
        <p className="ol-prose__lead">
          Toda fábrica sabe que perde. Poucas sabem quanto, em reais, e em qual perda. O número em dinheiro é o que muda a conversa com a diretoria: uma
          parada de 18 horas no mês vira assunto de manutenção; os mesmos R$ 3 mil, somados às outras cinco perdas, viram assunto de resultado.
        </p>

        <h2 id="seis-perdas">As 6 grandes perdas do TPM</h2>
        <p>
          A classificação vem da Manutenção Produtiva Total (TPM), sistematizada por Seiichi Nakajima (<em>Introduction to TPM</em>, Productivity
          Press, 1988). São seis formas de um equipamento desperdiçar o tempo planejado, agrupadas pelas três taxas do{" "}
          <a href="/calculadora-de-oee">OEE</a>: disponibilidade, desempenho e qualidade.
        </p>
        <Tabela
          cabecalho={["Perda", "No OEE", "Exemplos", "Como vira reais"]}
          linhas={[
            ["Quebras e falhas", "Disponibilidade", "Quebra de máquina, falha elétrica, espera pela manutenção", "Horas × custo da hora"],
            ["Setup e ajustes", "Disponibilidade", "Troca de ferramenta, molde ou produto; regulagem até a primeira peça boa", "Horas × custo da hora"],
            ["Pequenas paradas", "Desempenho", "Travamento, sensor bloqueado, falta momentânea de material", "Horas × custo da hora"],
            ["Velocidade reduzida", "Desempenho", "Linha rodando abaixo do ciclo de projeto", "Horas equivalentes × custo da hora"],
            ["Refugo e retrabalho", "Qualidade", "Peça fora de especificação em produção estável", "Peças × custo da peça"],
            ["Perdas de partida", "Qualidade", "Peças perdidas até estabilizar depois de ligar ou trocar de produto", "Peças × custo da peça"],
          ]}
        />

        <h2 id="como-calcular">Como calcular as perdas de produção, com um exemplo</h2>
        <p>
          Uma linha com 352 horas planejadas no mês (22 dias, dois turnos de 8 horas) e custo de R$ 180 por hora planejada. Os números são
          ilustrativos, os mesmos do exemplo da calculadora, e servem para mostrar a conta.
        </p>
        <Tabela
          cabecalho={["Perda", "Dado do mês", "Conta", "R$ no mês"]}
          linhas={[
            ["Quebras e falhas", "18 h", "18 × 180", "3.240"],
            ["Setup e ajustes", "26 h", "26 × 180", "4.680"],
            ["Pequenas paradas", "12 h", "12 × 180", "2.160"],
            ["Velocidade reduzida", "90% da ideal", "(352 − 18 − 26 − 12) × 10% = 29,6 h × 180", "5.328"],
            ["Refugo e retrabalho", "900 refugadas, 600 retrabalhadas", "900 × 14 + 600 × 5", "15.600"],
            ["Perdas de partida", "300 peças", "300 × 14", "4.200"],
            [<strong key="t">Total</strong>, "85,6 h e 1.800 peças", "", <strong key="v">35.208</strong>],
          ]}
        />
        <p>
          São R$ 35.208 por mês e R$ 422.496 por ano. Quase um quarto do tempo planejado (24,3%) se perde em paradas e lentidão, e mesmo assim a maior
          perda, neste exemplo, é o refugo: a perda que aparece na balança do sucateiro e não no relógio.
        </p>
        <QuadroDeFatos
          titulo="A conta, em quatro linhas"
          itens={[
            { termo: "Perdas de tempo", definicao: "(Quebras + setup + pequenas paradas + horas de velocidade) × custo da hora planejada." },
            { termo: "Horas de velocidade", definicao: "(Horas planejadas − quebras − setup − pequenas paradas) × (1 − velocidade real ÷ ideal)." },
            { termo: "Perdas de peça", definicao: "Refugadas × custo da peça + retrabalhadas × custo do retrabalho + peças de partida × custo da peça." },
            { termo: "Perda do ano", definicao: "Perda do mês × 12. Use um mês típico, não o melhor nem o pior." },
          ]}
        />

        <h2 id="custo-da-hora">Qual custo da hora usar</h2>
        <p>
          A hora planejada custa o mesmo com a linha produzindo ou parada: depreciação, operador, energia de base e espaço continuam correndo. Por isso a
          perda de tempo vale as horas perdidas vezes o <strong>custo por hora planejada</strong>. A{" "}
          <a href="/calculadora-custo-hora-maquina">calculadora de custo hora-máquina</a> mostra esse número como custo por hora paga. O custo por hora
          produtiva, o certo para orçar uma peça, já embute a ociosidade; usado aqui, contaria a mesma perda duas vezes.
        </p>
        <p>
          Quando a linha vende tudo o que produz, cada hora perdida também é venda perdida. A margem de contribuição das peças que não saíram é custo de
          oportunidade, de outra natureza: não sai do caixa, deixa de entrar. A calculadora mostra esse valor à parte, sem somar ao total. Se a linha tem
          folga de capacidade, a hora perdida não vira venda perdida e a margem não entra na conta.
        </p>

        <h2 id="refugo">Índice de refugo e custo da não qualidade</h2>
        <p>
          <strong>Índice de refugo = peças refugadas ÷ peças produzidas × 100</strong>, no mesmo período. No exemplo, 1.200 peças refugadas (900 em
          produção estável e 300 na partida) em 37.000 produzidas dão 3,24%. As peças da partida costumam ficar fora do registro e fazem o índice
          parecer menor do que é. O retrabalho vai num índice separado, 1,62% no exemplo: a peça retrabalhada sai boa, mas custou duas vezes.
        </p>
        <p>
          Na divisão clássica dos custos da qualidade, de Armand Feigenbaum (<em>Total Quality Control</em>, McGraw-Hill, 1961), há quatro grupos:
          prevenção, avaliação, falhas internas e falhas externas. O custo da não qualidade é, em geral, o das falhas; há empresas que somam a avaliação.
          Esta calculadora cobre as falhas internas que acontecem na linha. Para o indicador completo, some as externas: devolução, garantia, reposição,
          frete e desconto concedido por defeito. Um jeito comum de acompanhar é dividir o total pelo faturamento do mesmo mês e olhar a tendência.
        </p>
        <p>
          O que dá precisão ao índice é o registro: cada refugo com ordem, lote, turno e causa. É o assunto de{" "}
          <a href="/registro-de-nao-conformidade">registro de não conformidade e rastreabilidade</a>.
        </p>

        <h2 id="lean">As 6 grandes perdas e as 7 (ou 8) perdas do lean</h2>
        <p>
          As 7 perdas da produção vêm do Sistema Toyota de Produção, de Taiichi Ohno (<em>Toyota Production System</em>, Productivity Press, 1988):
          superprodução, espera, transporte, processamento desnecessário, estoque, movimentação e defeitos. A oitava, o talento das pessoas que não é
          aproveitado, aparece em autores posteriores, como Jeffrey Liker (<em>The Toyota Way</em>, McGraw-Hill, 2004).
        </p>
        <p>
          As duas listas respondem perguntas diferentes. As 6 grandes perdas olham o equipamento: quanto do tempo da máquina virou peça boa, e explicam o
          OEE. As 7 ou 8 perdas olham o fluxo inteiro, inclusive o que acontece longe da máquina, e explicam o lead time e o capital parado. Estoque, uma
          das sete, tem as suas próprias ferramentas no Kit, como a <a href="/kit-da-fabrica/curva-abc-de-estoque">curva ABC de estoque</a>.
        </p>

        <h2 id="reduzir">Como reduzir as perdas no processo produtivo</h2>
        <p>A ordem certa é a do dinheiro: comece pela maior perda em reais, não pela que mais incomoda.</p>
        <ul>
          <li>
            <strong>Quebras e falhas:</strong> motivo e duração de cada parada registrados na hora; manutenção preventiva nos equipamentos que mais param;
            tempo médio entre falhas e tempo médio de reparo acompanhados por máquina.
          </li>
          <li>
            <strong>Setup e ajustes:</strong> o método SMED, de Shigeo Shingo (<em>A Revolution in Manufacturing: The SMED System</em>, Productivity
            Press, 1985), separa o que só pode ser feito com a máquina parada do que dá para preparar com ela rodando, e passa o máximo para o segundo
            grupo.
          </li>
          <li>
            <strong>Pequenas paradas:</strong> primeiro torná-las visíveis, lendo o estado da máquina; depois atacar as mais frequentes, que quase sempre
            são poucas.
          </li>
          <li>
            <strong>Velocidade reduzida:</strong> conferir se o ciclo ideal é o de projeto e cruzar a velocidade com produto, turno e operador.
          </li>
          <li>
            <strong>Refugo e retrabalho:</strong> não conformidade registrada com causa, lote e ordem, e um Pareto das causas por mês.
          </li>
          <li>
            <strong>Perdas de partida:</strong> padrão de partida e de aprovação da primeira peça, igual em todos os turnos.
          </li>
        </ul>

        <h2 id="medir">Por que o número da perda costuma sair errado</h2>
        <p>
          A conta é simples; o dado que entra nela, não. No apontamento manual, a parada curta não é anotada e reaparece como velocidade sem explicação,
          o setup é arredondado, o refugo da partida fica de fora e o motivo vira &ldquo;outros&rdquo;. O resultado sai dias depois do fechamento,
          quando já não dá para agir.
        </p>
        <Nota>
          <strong>Use a calculadora como estimativa.</strong> Ela mostra a ordem de grandeza e a perda que mais pesa. Antes de decidir um investimento,
          confira os números com produção, manutenção, qualidade e custos.
        </Nota>
        <p>
          Medir sem depender da memória de quem produz combina três coisas: o sinal que a máquina já informa, o motivo da parada pedido ao operador na
          hora, com poucos toques, e o refugo registrado no posto. Os detalhes estão em{" "}
          <a href="/apontamento-de-producao">apontamento de produção</a> e em{" "}
          <a href="/gestao-industrial-em-tempo-real">gestão industrial em tempo real</a>. Quando nenhum sistema pronto encaixa no jeito como a fábrica
          trabalha, é o tipo de sistema que a Origami constrói no <a href="/desenvolvimento-de-software">Studio de Produto</a>, integrado ao ERP.
        </p>
      </Documento>

      <Perguntas prefixo="perdas" perguntas={PERGUNTAS} />

      <OutrasDoKit atual={CAMINHO} />

      <ChamadaFinal
        titulo={
          <>
            Quer a perda saindo sozinha, <em className="ol-em">todo mês, sem planilha</em>?
          </>
        }
        lead="A Origami Lab mede paradas, ritmo e refugo no posto e liga tudo ao ERP, para a perda em reais sair no fechamento do mês, com o motivo de cada parada. A primeira conversa dura 30 minutos e serve para entender a sua operação."
        whatsapp="Olá! Usei a calculadora de perdas de produção do Kit da Fábrica e quero conversar sobre medir as perdas da minha fábrica."
      />
    </PaginaDoKit>
  );
}
