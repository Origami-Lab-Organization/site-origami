import { ChamadaFinal, Documento, Nota, Perguntas, QuadroDeFatos, Tabela } from "@/components/conteudo/blocos";
import { Seta } from "@/components/conteudo/PaginaDeConteudo";
import { KitDeInventario } from "@/components/kit/KitDeInventario";
import { OutrasDoKit, PaginaDoKit } from "@/components/kit/PaginaDoKit";
import { grafoDaPagina, type Pergunta } from "@/lib/seo/estruturados";
import { metadataDaPagina } from "@/lib/seo/metadata";
import "@/estilos/kit-inventario.css";

const CAMINHO = "/kit-da-fabrica/inventario-de-estoque";
const TITULO = "Inventário de estoque: planilha, checklist e acuracidade";
const DESCRICAO =
  "Como fazer o inventário de estoque: planilha Excel grátis com 1ª e 2ª contagem, checklist de fim de ano, inventário rotativo e cálculo de acuracidade.";

/* Fonte da parte fiscal, conferida em 30/11/2026. */
const GUIA_EFD = "http://sped.rfb.gov.br/item/show/8112";

export const metadata = metadataDaPagina({
  titulo: TITULO,
  descricao: DESCRICAO,
  caminho: CAMINHO,
  tituloSocial: "Inventário de estoque: planilha Excel, checklist de fim de ano e acuracidade",
});

const PERGUNTAS: Pergunta[] = [
  {
    pergunta: "Como fazer inventário de estoque?",
    resposta:
      "Defina a data e o horário de corte com a contabilidade, lance no sistema tudo o que está pendente, arrume e enderece o almoxarifado e conte por endereço sem ver o saldo do sistema (contagem cega). Depois compare com o sistema, reconte com outra dupla o que ficou fora da tolerância, investigue a causa das maiores divergências em reais e só então lance os ajustes, com o motivo de cada um.",
  },
  {
    pergunta: "Como calcular a acuracidade de estoque?",
    resposta:
      "Por item: itens contados menos itens fora da tolerância, dividido pelos itens contados. Por valor: 1 menos a soma das divergências em reais, em módulo, dividida pelo valor no sistema dos itens contados. Em módulo porque a sobra num item não compensa a falta em outro. Com 400 itens contados e 36 fora da tolerância, a acuracidade por item é 91,0%.",
  },
  {
    pergunta: "Qual acuracidade de estoque é aceitável?",
    resposta:
      "Não há um número único que sirva para toda empresa. A meta é definida por cada operação e por classe: o item A, que concentra o valor, pode errar muito pouco; o item C tolera mais. Mais útil que comparar com um número de fora é acompanhar a acuracidade por valor ao longo do ano e a causa das divergências.",
  },
  {
    pergunta: "Qual a diferença entre inventário periódico e rotativo?",
    resposta:
      "No periódico, ou geral, todo o estoque é contado de uma vez, em geral no fim do ano, com as movimentações paradas. No rotativo, também chamado de cíclico, uma parte dos itens é contada toda semana, com frequência maior para os itens de maior valor, sem parar a operação. O periódico mostra o erro acumulado do ano; o rotativo encontra o erro perto de quando ele aconteceu.",
  },
  {
    pergunta: "Quais as vantagens e desvantagens do inventário rotativo?",
    resposta:
      "Vantagens: não para a operação, distribui o esforço no ano, acha a causa da divergência enquanto ela ainda é recente e conta mais vezes o que vale mais. Desvantagens: exige disciplina toda semana, cadastro de endereços confiável e alguém responsável pelo plano; sem isso, vira contagem esquecida. Muitas empresas mantêm a contagem anual e usam o rotativo durante o ano.",
  },
  {
    pergunta: "Inventário de estoque é obrigatório?",
    resposta:
      "Para a empresa que entrega a EFD ICMS/IPI, o inventário de 31 de dezembro é informado no Bloco H, na escrituração de fevereiro do ano seguinte, segundo o Guia Prático da EFD-ICMS/IPI. O mesmo bloco pode servir de Registro de Inventário para o Imposto de Renda, se incluir os bens que só o IR exige, como os de almoxarifado. Quem é obrigado e como valorizar o estoque dependem do regime da empresa: confirme com a contabilidade.",
  },
  {
    pergunta: "Como fazer o inventário rotativo?",
    resposta:
      "Classifique os itens pela curva ABC, defina quantas vezes por ano cada classe é contada (por exemplo, A todo mês, B a cada trimestre e C a cada semestre) e divida o total de contagens do ano pelas semanas de trabalho. O resultado é quantos itens contar por semana. Cada divergência é investigada na semana em que aparece. A planilha desta página faz a conta.",
  },
  {
    pergunta: "Onde baixar uma planilha de inventário de estoque em Excel?",
    resposta:
      "Nesta página. A planilha tem a aba de contagem com 1ª e 2ª contagem e status pela tolerância de cada classe, o resumo com acuracidade por item e por valor e as dez maiores divergências, e o plano de inventário rotativo. É grátis e é liberada com nome, e-mail e WhatsApp, junto com o checklist completo para imprimir.",
  },
  {
    pergunta: "O que fazer com as diferenças do inventário?",
    resposta:
      "Investigar antes de ajustar. As causas mais comuns são de processo: nota de entrada não lançada, consumo que não foi baixado, unidade de medida trocada, item no endereço errado. Lance o ajuste com o motivo, entregue à contabilidade o inventário valorizado e as diferenças e use as causas para mudar o processo; senão, a mesma diferença volta no próximo inventário.",
  },
];

const DADOS = grafoDaPagina({
  caminho: CAMINHO,
  titulo: TITULO,
  descricao: DESCRICAO,
  migalhas: [
    { nome: "Kit da Fábrica", caminho: "/kit-da-fabrica" },
    { nome: "Inventário de estoque", caminho: CAMINHO },
  ],
  perguntas: PERGUNTAS,
  principal: {
    "@type": "WebApplication",
    name: "Calculadora de acuracidade e planilha de inventário de estoque",
    description:
      "Calcula a acuracidade do estoque por item e por valor, indica se o erro está em itens caros ou baratos e oferece a planilha de inventário em Excel e o checklist do inventário de fim de ano.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    provider: { "@id": "https://www.origamilab.com.br/#org" },
    featureList: [
      "Acuracidade de estoque por item e por valor",
      "Leitura: erro concentrado em itens caros, baratos ou espalhado",
      "Planilha de inventário em Excel com 1ª e 2ª contagem e status pela tolerância",
      "Resumo por classe A, B e C e as dez maiores divergências em reais",
      "Plano de inventário rotativo: itens por semana e por dia",
      "Checklist do inventário de fim de ano para imprimir",
      "Calcula no navegador: nada é enviado a servidor",
    ],
  },
});

const SUMARIO = [
  { id: "como-fazer", rotulo: "Como fazer, passo a passo" },
  { id: "periodico-ou-rotativo", rotulo: "Periódico ou rotativo" },
  { id: "rotativo", rotulo: "Como montar o rotativo" },
  { id: "acuracidade", rotulo: "Como calcular a acuracidade" },
  { id: "meta", rotulo: "Qual acuracidade é aceitável" },
  { id: "obrigatorio", rotulo: "É obrigatório?" },
  { id: "planilha", rotulo: "A planilha e os limites dela" },
  { id: "faq", rotulo: "Perguntas frequentes" },
];

export default function PaginaInventarioDeEstoque() {
  return (
    <PaginaDoKit
      caminho={CAMINHO}
      rotulo="Kit da Fábrica · Estoque"
      rotuloDoLead="Resposta curta"
      titulo={<>Inventário de estoque: <em className="ol-em">planilha, checklist</em> e acuracidade</>}
      lead={
        <>
          Para fazer o inventário de estoque, combine a data de corte com a contabilidade, deixe o sistema em dia, conte por endereço{" "}
          <strong>sem ver o saldo do sistema</strong>, reconte só o que ficou fora da tolerância e investigue as maiores divergências em reais antes
          de ajustar. A acuracidade sai de duas contas: <strong>itens certos ÷ itens contados</strong> e{" "}
          <strong>1 − divergência em reais ÷ valor no sistema</strong>. Abaixo estão a calculadora, o checklist do fim de ano e a planilha em Excel.
        </>
      }
      acoes={
        <>
          <a className="ol-btn ol-btn--primary" href="#ferramenta">
            Calcular a acuracidade <Seta />
          </a>{" "}
          <a className="ol-btn ol-btn--ghost" href="#checklist">
            Ver o checklist
          </a>
        </>
      }
      meta="Kit da Fábrica · Origami Lab · Formiga, Minas Gerais"
      dados={DADOS}
    >
      <KitDeInventario />

      <Documento sumario={SUMARIO}>
        <p className="ol-prose__lead">
          O inventário de fim de ano é a única vez no ano em que muita empresa descobre quanto o estoque do sistema se afastou do estoque da
          prateleira. Bem feito, ele corrige o saldo e mostra a causa do erro; mal feito, ajusta o número e deixa o erro voltar.
        </p>

        <h2 id="como-fazer">Como fazer o inventário de estoque, passo a passo</h2>
        <ol>
          <li>
            <strong>Data e horário de corte.</strong> Combine com a contabilidade e o fiscal a partir de quando nada entra nem sai sem registro à
            parte.
          </li>
          <li>
            <strong>Sistema em dia.</strong> Lance notas de entrada, requisições, devoluções e apontamentos pendentes até o corte. Diferença de
            lançamento atrasado parece perda e não é.
          </li>
          <li>
            <strong>Almoxarifado arrumado.</strong> Cada item no seu endereço, etiqueta legível, sucata e obsoleto separados, e o que é de terceiros
            identificado.
          </li>
          <li>
            <strong>Contagem cega.</strong> Listas por endereço sem a coluna de saldo. Quem vê o número esperado tende a confirmá-lo.
          </li>
          <li>
            <strong>Primeira contagem</strong> por duplas, marcando o que já foi contado para não contar duas vezes nem pular endereço.
          </li>
          <li>
            <strong>Recontagem só do que ficou fora da tolerância</strong>, feita por outra dupla. Se a primeira e a segunda não baterem, o
            coordenador decide.
          </li>
          <li>
            <strong>Causa antes do ajuste.</strong> Investigue as maiores divergências em reais: nota não lançada, consumo não baixado, unidade
            trocada, item no endereço errado.
          </li>
          <li>
            <strong>Ajuste com motivo</strong>, inventário valorizado para a contabilidade e acuracidade calculada como linha de base do ano.
          </li>
        </ol>
        <p>
          O checklist desta página detalha cada etapa em itens para marcar no papel. Se a empresa usa Protheus ou outro ERP, o resultado da
          contagem é lançado na rotina de inventário do próprio sistema; a planilha organiza a contagem e as recontagens antes desse lançamento.
        </p>

        <h2 id="periodico-ou-rotativo">Inventário periódico ou rotativo</h2>
        <p>
          O inventário <strong>periódico</strong> (ou geral) conta tudo de uma vez. O <strong>rotativo</strong>, também chamado de cíclico, conta
          uma parte dos itens toda semana, com frequência maior para o que vale mais. Não é preciso escolher um só: muitas empresas mantêm a
          contagem de fim de ano e usam o rotativo durante o ano.
        </p>
        <Tabela
          cabecalho={["", "Periódico (geral)", "Rotativo (cíclico)"]}
          linhas={[
            ["Como funciona", "Todo o estoque contado numa data", "Parte dos itens contada toda semana, pela curva ABC"],
            ["Operação", "Movimentação parada no dia da contagem", "Sem parar: só os endereços do dia"],
            ["O que encontra", "O erro acumulado do ano", "O erro perto de quando aconteceu, com a causa ainda rastreável"],
            ["Esforço", "Concentrado em um ou dois dias", "Distribuído no ano"],
            ["Ponto fraco", "A causa da diferença já se perdeu", "Exige disciplina semanal e cadastro de endereços confiável"],
          ]}
        />

        <h2 id="rotativo">Como montar o inventário rotativo</h2>
        <p>
          Comece pela <a href="/kit-da-fabrica/curva-abc-de-estoque">curva ABC do estoque</a>: ela separa os poucos itens que concentram o valor
          (A) dos muitos que valem pouco (C). Depois defina quantas vezes por ano cada classe é contada e divida o total de contagens pelas semanas
          de trabalho.
        </p>
        <Tabela
          cabecalho={["Classe", "Itens", "Contagens por ano", "Contagens no ano"]}
          linhas={[
            ["A", "120", "12 (mensal)", "1.440"],
            ["B", "360", "4 (trimestral)", "1.440"],
            ["C", "1.200", "2 (semestral)", "2.400"],
            ["Total", "1.680", "", "5.280"],
          ]}
        />
        <p>
          Com 48 semanas de contagem, são 110 itens por semana, ou 22 por dia em cinco dias. Os números são ilustrativos; a frequência de cada
          classe é decisão da empresa. A aba Plano rotativo da planilha faz essa conta com a sua lista.
        </p>

        <h2 id="acuracidade">Como calcular a acuracidade de estoque</h2>
        <QuadroDeFatos
          titulo="As duas contas"
          itens={[
            { termo: "Por item", definicao: "(Itens contados − itens fora da tolerância) ÷ itens contados." },
            {
              termo: "Por valor",
              definicao: "1 − (soma das divergências em R$, em módulo) ÷ valor no sistema dos itens contados.",
            },
            {
              termo: "Tolerância",
              definicao: "A diferença que a empresa aceita para cada classe, em quantidade ou em % do saldo. Fora dela, o item é recontado.",
            },
            { termo: "Em módulo", definicao: "Falta e sobra somam. Uma sobra de R$ 3 mil não apaga uma falta de R$ 5 mil: a divergência é R$ 8 mil." },
          ]}
        />
        <p>
          Exemplo: 400 itens contados, 36 fora da tolerância. A acuracidade por item é 364 ÷ 400 = 91,0%. Os itens contados valem R$ 1,2 milhão
          no sistema e as divergências somam R$ 150 mil em módulo: a acuracidade por valor é 1 − 150 ÷ 1.200 = 87,5%. A por valor abaixo da por
          item diz que o erro está concentrado em itens caros, que é onde o inventário rotativo deve começar.
        </p>
        <p>
          As duas contas juntas dizem mais que cada uma sozinha. Acuracidade por item baixa com por valor alta aponta muitos erros pequenos em itens
          baratos, quase sempre de processo. O inverso aponta poucos erros caros. No Excel, a planilha desta página calcula as duas, no total e
          por classe.
        </p>

        <h2 id="meta">Qual acuracidade de estoque é aceitável</h2>
        <p>
          Não há um número único que sirva para toda empresa, e desconfie de meta copiada de outra operação. A meta é decidida por classe: o item
          A, que concentra o valor, pode errar muito pouco; o item C tolera mais. O que mostra se o estoque está melhorando é a acuracidade por
          valor medida a cada rodada do rotativo e a lista de causas das divergências, não um percentual de fora.
        </p>
        <Nota>
          <strong>Acuracidade alta com ajuste grande</strong> é possível: basta um item caro errado. Por isso a calculadora mostra as duas contas e
          a planilha lista as dez maiores divergências em reais.
        </Nota>

        <h2 id="obrigatorio">Inventário de estoque é obrigatório?</h2>
        <p>
          Para a empresa que entrega a EFD ICMS/IPI, o inventário de 31 de dezembro é informado no Bloco H. O{" "}
          <a href={GUIA_EFD} target="_blank" rel="noopener">
            Guia Prático da EFD-ICMS/IPI
          </a>{" "}
          (versão 3.2.2, atualizada em 11/02/2026, conferido em 30/11/2026) diz que o inventário deve ser apresentado até o segundo mês seguinte
          ao evento, com o exemplo do inventário de 31/12 informado na escrituração de fevereiro, e que o programa de validação avisa quando a
          EFD de fevereiro não traz esse inventário.
        </p>
        <p>
          O mesmo Guia explica que o Bloco H pode servir de Registro de Inventário para o Imposto de Renda, desde que inclua os bens que só o IR
          exige, como os de almoxarifado, e o valor pelo critério do IR; para isso, remete ao art. 276 do Regulamento do Imposto de Renda
          (Decreto nº 9.580/2018). O Bloco H também separa o que é da empresa e está com terceiros do que é de terceiros e está com a empresa: é
          por isso que o checklist pede essa separação antes da contagem.
        </p>
        <Nota>
          <strong>Confirme com a contabilidade.</strong> Quem está obrigado, o critério de valorização do estoque e o tratamento contábil e fiscal
          das diferenças dependem do regime da empresa e da legislação do seu estado. Esta página organiza a contagem; não substitui essa
          orientação.
        </Nota>

        <h2 id="planilha">A planilha de inventário e os limites dela</h2>
        <p>
          A planilha em Excel desta página tem quatro abas: instruções, contagem (com 1ª e 2ª contagem, diferença em quantidade e em reais e
          status pela tolerância da classe), resumo (acuracidade por item e por valor, por classe, e as dez maiores divergências) e plano
          rotativo. Para imprimir as listas de contagem cega, basta ocultar a coluna de saldo. O checklist sai em PDF pela impressão do
          navegador.
        </p>
        <p>
          Ela deixa de bastar quando são milhares de itens em vários almoxarifados, quando a contagem é copiada do papel para a planilha e da
          planilha para o ERP, ou quando a divergência só aparece em dezembro. Nesse ponto o problema é a coleta e a integração: contagem pelo
          celular ou coletor direto no sistema, rotativo que o próprio sistema agenda e ajuste lançado com motivo. É o trabalho de{" "}
          <a href="/integracao-erp-chao-de-fabrica">integrar a operação ao ERP</a> e de construir o que o ERP não cobre, no{" "}
          <a href="/desenvolvimento-de-software">Studio de Produto</a>. Para o outro lado do estoque, o de quando comprar, veja{" "}
          <a href="/kit-da-fabrica/estoque-de-seguranca-e-ponto-de-pedido">estoque de segurança e ponto de pedido</a>.
        </p>
      </Documento>

      <Perguntas prefixo="inventario" perguntas={PERGUNTAS} />

      <OutrasDoKit atual={CAMINHO} />

      <ChamadaFinal
        titulo={
          <>
            Quer o estoque certo o ano inteiro, <em className="ol-em">sem esperar dezembro</em>?
          </>
        }
        lead="A Origami Lab liga o almoxarifado ao ERP para a contagem rotativa sair do próprio sistema, com a divergência tratada na semana em que aparece. A primeira conversa dura 30 minutos e serve para entender a sua operação."
        whatsapp="Olá! Usei a página de inventário de estoque do site e quero conversar sobre o estoque da minha empresa."
      />
    </PaginaDoKit>
  );
}
