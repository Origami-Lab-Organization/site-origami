import { ChamadaFinal, Documento, Nota, Perguntas, QuadroDeFatos, Tabela } from "@/components/conteudo/blocos";
import { Seta } from "@/components/conteudo/PaginaDeConteudo";
import { CurvaAbcDeEstoque } from "@/components/kit/CurvaAbcDeEstoque";
import { OutrasDoKit, PaginaDoKit } from "@/components/kit/PaginaDoKit";
import { FORMULARIO } from "@/conteudo/contato";
import { grafoDaPagina, type Pergunta } from "@/lib/seo/estruturados";
import { metadataDaPagina } from "@/lib/seo/metadata";

const CAMINHO = "/kit-da-fabrica/curva-abc-de-estoque";
const TITULO = "Curva ABC de estoque: faça com a sua planilha, grátis";
const DESCRICAO =
  "Cole a planilha do ERP e veja a curva ABC de estoque, os itens sem giro e o dinheiro parado. Grátis, no navegador: a planilha não sai do seu computador.";

export const metadata = metadataDaPagina({
  titulo: TITULO,
  descricao: DESCRICAO,
  caminho: CAMINHO,
  tituloSocial: "Curva ABC de estoque com a sua planilha: classes, itens sem giro e capital parado",
});

const PERGUNTAS: Pergunta[] = [
  {
    pergunta: "Como fazer a curva ABC de estoque?",
    resposta:
      "Multiplique o consumo de cada item no período pelo custo unitário, ordene do maior para o menor valor, calcule a participação de cada item no total e acumule. Os itens até cerca de 80% do valor acumulado são classe A, até 95% classe B e o restante classe C. Use 12 meses de consumo para pegar a sazonalidade.",
  },
  {
    pergunta: "Qual é a fórmula da curva ABC no Excel?",
    resposta:
      'Valor de consumo: =C2*D2 (consumo vezes custo). Depois de ordenar pelo valor, do maior para o menor: participação =E2/SOMA($E$2:$E$1000); acumulado =SOMA($F$2:F2); classe =SE(G2-F2<0,8;"A";SE(G2-F2<0,95;"B";"C")). G2-F2 é o acumulado antes do item, para que o item que cruza o corte fique na classe de cima.',
  },
  {
    pergunta: "Quais percentuais usar nas classes A, B e C?",
    resposta:
      "O corte mais comum é 80% do valor para a classe A, mais 15% para a B e os 5% restantes para a C, mas não é regra. O que importa é a classe A ter poucos itens o bastante para receber controle de verdade; se ela tem itens demais, reduza o corte.",
  },
  {
    pergunta: "A curva ABC deve ser feita pelo consumo ou pelo valor em estoque?",
    resposta:
      "Pelo valor consumido, quando o objetivo é orientar compra, reposição e contagem. Pelo valor em estoque, quando a pergunta é onde está o dinheiro parado hoje. As duas listas costumam ser diferentes; a ferramenta desta página classifica pelo consumo e mostra o capital em estoque de cada item.",
  },
  {
    pergunta: "O que é a curva ABC e XYZ?",
    resposta:
      "A ABC classifica os itens pelo valor; a XYZ, pela regularidade do consumo: X para consumo estável, Y para variação moderada e Z para consumo irregular, em geral medido pelo coeficiente de variação do consumo mês a mês. Cruzando as duas, um item AX (caro e previsível) pede reposição programada; um AZ (caro e imprevisível) pede atenção ao estoque de segurança. Os cortes da XYZ variam de empresa para empresa.",
  },
  {
    pergunta: "Como calcular o giro de estoque, e qual é o giro ideal?",
    resposta:
      "Giro é o valor consumido (ou o custo das vendas) em 12 meses dividido pelo valor médio em estoque no período. Um giro de 6 significa que o estoque se renova a cada dois meses. Não existe giro ideal universal: matéria-prima de alto consumo gira muito, e peça de reposição crítica pode ficar parada de propósito. Compare o mesmo grupo de itens ao longo do tempo.",
  },
  {
    pergunta: "Quanto custa manter estoque parado?",
    resposta:
      "No mínimo, o custo do capital: o valor parado multiplicado pela taxa anual que a empresa usa como custo de capital ou de oportunidade. Somam-se armazenagem, seguro, contagem, perdas e obsolescência, que dependem de cada operação. A ferramenta desta página calcula a parte do capital com a taxa que você informar.",
  },
  {
    pergunta: "O que fazer com o estoque obsoleto?",
    resposta:
      "Primeiro, separar o que é reposição estratégica (a peça que existe para a fábrica não parar) do que perdeu uso. Para o resto, as saídas costumam ser devolver ao fornecedor, vender, reaproveitar ou baixar. Provisão e baixa são decisões contábeis: o CPC 16 (R1) manda mensurar os estoques pelo menor valor entre o custo e o valor realizável líquido, e a aplicação ao seu caso é com a contabilidade.",
  },
  {
    pergunta: "A planilha que eu colo é enviada para algum lugar?",
    resposta:
      "Não. A leitura e a conta rodam no seu navegador e a planilha não sai do seu computador. Se você deixar nome, e-mail e WhatsApp para liberar a curva completa, seguem para a Origami só os totais (número de itens, percentuais por classe, capital parado), nunca a lista de itens.",
  },
];

const DADOS = grafoDaPagina({
  caminho: CAMINHO,
  titulo: TITULO,
  descricao: DESCRICAO,
  migalhas: [
    { nome: "Kit da Fábrica", caminho: "/kit-da-fabrica" },
    { nome: "Curva ABC de estoque", caminho: CAMINHO },
  ],
  perguntas: PERGUNTAS,
  principal: {
    "@type": "WebApplication",
    name: "Curva ABC de estoque",
    description:
      "Lê a planilha de estoque colada do Excel ou um CSV do ERP, classifica os itens em A, B e C pelo valor consumido e mostra os itens sem giro, a cobertura e o capital parado.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    provider: { "@id": "https://www.origamilab.com.br/#org" },
    featureList: [
      "Cola do Excel ou abre CSV do ERP, com números em português ou em inglês",
      "Reconhece as colunas pelo cabeçalho e deixa ajustar",
      "Classes A, B e C com cortes ajustáveis",
      "Itens sem giro e capital parado",
      "Cobertura em meses e estoque acima do limite",
      "Giro do estoque e custo do capital parado",
      "Planilha tratada em CSV para o Excel",
      "Calcula no navegador: a planilha não é enviada a servidor",
    ],
  },
});

const SUMARIO = [
  { id: "o-que-e", rotulo: "O que é a curva ABC" },
  { id: "como-fazer", rotulo: "Como fazer, passo a passo" },
  { id: "excel", rotulo: "Curva ABC no Excel" },
  { id: "cortes", rotulo: "Os percentuais de cada classe" },
  { id: "giro", rotulo: "Giro de estoque e estoque parado" },
  { id: "o-que-fazer", rotulo: "O que fazer com cada classe" },
  { id: "planilha", rotulo: "Quando a planilha deixa de bastar" },
  { id: "faq", rotulo: "Perguntas frequentes" },
];

export default function PaginaCurvaAbcDeEstoque() {
  return (
    <PaginaDoKit
      caminho={CAMINHO}
      rotulo="Kit da Fábrica · Estoque"
      rotuloDoLead="Como fazer"
      titulo={
        <>
          Curva ABC de estoque <em className="ol-em">com a sua planilha</em>
        </>
      }
      lead={
        <>
          Para fazer a curva ABC de estoque, multiplique o <strong>consumo</strong> de cada item no período pelo <strong>custo unitário</strong>, ordene do
          maior para o menor valor e acumule o percentual sobre o total. Os itens até cerca de <strong>80%</strong> do valor acumulado são classe A, até{" "}
          <strong>95%</strong> classe B e o restante classe C. A ferramenta abaixo faz a conta com a planilha que você exporta do ERP e mostra também os
          itens sem giro e quanto dinheiro está parado neles.
        </>
      }
      acoes={
        <>
          <a className="ol-btn ol-btn--primary" href="#ferramenta">
            Fazer a curva ABC <Seta />
          </a>{" "}
          <a className="ol-btn ol-btn--ghost" href={FORMULARIO}>
            Converse com um especialista
          </a>
        </>
      }
      meta="Kit da Fábrica · Origami Lab · Formiga, Minas Gerais"
      dados={DADOS}
    >
      <CurvaAbcDeEstoque />

      <Documento sumario={SUMARIO}>
        <p className="ol-prose__lead">
          Em quase todo almoxarifado, poucos itens respondem pela maior parte do dinheiro e muitos itens somam quase nada. A curva ABC mostra quais são
          uns e outros, para a atenção da equipe ir para onde está o valor.
        </p>

        <h2 id="o-que-e">O que é a curva ABC de estoque</h2>
        <p>
          A curva ABC separa os itens do estoque pelo peso que têm no valor consumido. É a aplicação ao estoque do princípio de Pareto, e a
          classificação de inventário em três classes costuma ser atribuída a H. Ford Dickie, da General Electric, que a descreveu em 1951 no artigo{" "}
          <em>&ldquo;ABC Inventory Analysis Shoots for Dollars, not Pennies&rdquo;</em>.
        </p>
        <p>
          O uso é prático: a classe A recebe a atenção que a fábrica não consegue dar a milhares de códigos, com contagem mais frequente, ponto de pedido
          revisado e negociação com fornecedor. A classe C recebe regras simples e pouco tempo de gestão.
        </p>
        <QuadroDeFatos
          titulo="As três classes"
          itens={[
            { termo: "Classe A", definicao: "Poucos itens e a maior parte do valor consumido. Corte comum: até 80% do valor acumulado." },
            { termo: "Classe B", definicao: "Faixa intermediária. Corte comum: de 80% a 95% do valor acumulado." },
            { termo: "Classe C", definicao: "A maioria dos itens e uma parte pequena do valor: os 5% restantes." },
            {
              termo: "Valor de consumo",
              definicao: "Quantidade consumida no período × custo unitário. É ele que ordena a curva, não o preço nem a quantidade sozinhos.",
            },
          ]}
        />

        <h2 id="como-fazer">Como fazer a curva ABC de estoque, passo a passo</h2>
        <ol>
          <li>
            Exporte do ERP, por item: código, descrição, quantidade consumida no período (de preferência 12 meses, para pegar a sazonalidade), custo
            unitário e saldo atual.
          </li>
          <li>Calcule o valor de consumo de cada item: quantidade × custo unitário.</li>
          <li>Ordene do maior valor para o menor.</li>
          <li>Calcule a participação de cada item (valor do item ÷ valor total) e a participação acumulada, somando linha a linha.</li>
          <li>
            Classifique: classe A enquanto o acumulado antes do item está abaixo de 80%, B até 95%, C o resto. Assim, o item que cruza o corte fica na
            classe de cima.
          </li>
        </ol>
        <p>Um exemplo com seis itens, com números ilustrativos:</p>
        <Tabela
          cabecalho={["Item", "Consumo × custo", "Valor", "Participação", "Acumulado", "Classe"]}
          linhas={[
            ["Chapa de aço (kg)", "48.000 × R$ 7,85", "R$ 376.800", "61,9%", "61,9%", "A"],
            ["Tinta epóxi (galão)", "620 × R$ 189,00", "R$ 117.180", "19,2%", "81,1%", "A"],
            ["Pallet PBR", "1.400 × R$ 48,00", "R$ 67.200", "11,0%", "92,2%", "B"],
            ["Luva de vaqueta (par)", "2.900 × R$ 14,50", "R$ 42.050", "6,9%", "99,1%", "B"],
            ["Rolamento 6205", "180 × R$ 28,00", "R$ 5.040", "0,8%", "99,9%", "C"],
            ["Arruela lisa (cento)", "60 × R$ 9,50", "R$ 570", "0,1%", "100%", "C"],
          ]}
        />
        <p>
          Dois dos seis itens somam 81% do valor consumido: são a classe A. A tinta cruza os 80% e entra na A, porque o acumulado antes dela era 61,9%.
          Com centenas ou milhares de itens, a concentração costuma ficar mais nítida, e é aí que a curva ajuda.
        </p>

        <h2 id="excel">Curva ABC no Excel: as fórmulas</h2>
        <p>
          Com uma linha por item a partir da linha 2 e as colunas A (código), B (descrição), C (consumo) e D (custo unitário), as fórmulas do Excel em
          português são:
        </p>
        <Tabela
          cabecalho={["Coluna", "Fórmula na linha 2", "O que faz"]}
          linhas={[
            ["E: valor de consumo", "=C2*D2", "Consumo × custo. Depois, ordene a tabela pela coluna E, do maior para o menor."],
            ["F: participação", "=E2/SOMA($E$2:$E$1000)", "Fatia do item no total. Formate como porcentagem."],
            ["G: acumulado", "=SOMA($F$2:F2)", "Soma das participações até a linha."],
            ["H: classe", '=SE(G2-F2<0,8;"A";SE(G2-F2<0,95;"B";"C"))', "G2-F2 é o acumulado antes do item."],
          ]}
        />
        <p>
          Quando a exportação vem por movimento, com uma linha para cada saída, some antes o consumo por item numa tabela dinâmica: código nas linhas e
          soma da quantidade nos valores. A ferramenta desta página faz o mesmo sem fórmula e devolve a planilha pronta, com classe, acumulado,
          cobertura e itens sem giro.
        </p>

        <h2 id="cortes">Os percentuais de cada classe</h2>
        <p>
          80%, 15% e 5% é o corte mais usado, não uma regra. Há quem use 70/20/10 ou corte pela quantidade de itens, chamando de A os 20% de itens de
          maior valor. O critério que importa é a classe A ter poucos itens o bastante para receber atenção de verdade. Se ela passa de algumas
          centenas de códigos, aperte o corte. A ferramenta deixa ajustar os dois.
        </p>
        <p>
          <strong>Consumo ou saldo?</strong> A curva clássica ordena pelo valor consumido, porque orienta compra e reposição. Ordenar pelo valor em
          estoque responde outra pergunta, a de onde está o dinheiro parado hoje, e as duas listas raramente coincidem. Por isso a ferramenta
          classifica pelo consumo e mostra o capital em estoque ao lado.
        </p>

        <h2 id="giro">Giro de estoque e estoque parado</h2>
        <p>
          Giro é quantas vezes o estoque se renova no ano: valor consumido em 12 meses ÷ valor médio em estoque. Cobertura é a mesma relação em tempo:
          quantos meses de consumo o estoque aguenta. Um giro de 4 vezes por ano equivale a cerca de 3 meses de cobertura.
        </p>
        <QuadroDeFatos
          titulo="As contas"
          itens={[
            { termo: "Giro de estoque", definicao: "Valor consumido no ano ÷ estoque médio, no mesmo critério de custo." },
            { termo: "Cobertura", definicao: "Saldo ÷ consumo médio mensal. Por item, mostra quem tem estoque para tempo demais." },
            { termo: "Item sem giro", definicao: "Saldo maior que zero e nenhum consumo no período analisado." },
            {
              termo: "Custo de carregar",
              definicao: "Capital parado × custo do capital da empresa, mais armazenagem, seguro, contagem, perdas e obsolescência.",
            },
          ]}
        />
        <p>
          Não existe giro ideal universal: depende do setor, do prazo dos fornecedores e do tipo de item. Matéria-prima de alto consumo gira muito; peça
          de reposição de equipamento crítico pode ficar anos na prateleira de propósito. A comparação útil é a do mesmo grupo de itens ao longo do
          tempo.
        </p>
        <p>
          &ldquo;Estoque parado é dinheiro parado&rdquo; é literal: o capital empatado em itens sem giro deixa de render à taxa que a empresa usa como
          custo de capital, e ainda ocupa espaço, pede contagem e corre risco de perda. A ferramenta calcula a parte do custo de capital com a taxa que
          você informar; os demais custos dependem da sua operação.
        </p>
        <Nota>
          <strong>Estoque obsoleto tem tratamento contábil próprio.</strong> O CPC 16 (R1), pronunciamento contábil sobre estoques, manda mensurá-los
          pelo menor valor entre o custo e o valor realizável líquido. Provisão, baixa ou venda como sucata são decisões da contabilidade: a lista de
          itens sem giro é o ponto de partida dessa conversa, não a decisão.
        </Nota>

        <h2 id="o-que-fazer">O que fazer com cada classe</h2>
        <Tabela
          cabecalho={["Classe", "Controle", "Contagem", "Reposição"]}
          linhas={[
            ["A", "Item a item, com responsável", "Frequente, no inventário rotativo", "Ponto de pedido revisado com o consumo real e o prazo do fornecedor"],
            ["B", "Intermediário", "Periódica", "Ponto de pedido com revisão menos frequente"],
            ["C", "Regra por família de itens", "Menos frequente", "Lote maior e regra simples, como o sistema de duas caixas"],
            ["Sem giro", "Revisar um a um", "Confirmar se o item existe", "Separar a reposição estratégica; o resto, devolver, vender ou baixar com a contabilidade"],
          ]}
        />
        <p>
          O ponto de pedido de cada item sai do cálculo de <a href="/kit-da-fabrica/estoque-de-seguranca-e-ponto-de-pedido">estoque de segurança e ponto
          de pedido</a>, e a frequência de contagem por classe é a base do <a href="/kit-da-fabrica/inventario-de-estoque">inventário de estoque</a>{" "}
          rotativo.
        </p>

        <h2 id="planilha">Quando a planilha deixa de bastar</h2>
        <p>
          A curva feita uma vez já paga o tempo gasto. O problema aparece quando ela precisa ser refeita todo mês: alguém exporta, cola, corrige código
          duplicado e unidade trocada, e a lista sai velha. Pior quando o consumo do ERP não bate com o que saiu do almoxarifado, porque a requisição foi
          lançada depois ou nem foi lançada.
        </p>
        <p>
          Nesse ponto o problema deixou de ser a fórmula e passou a ser o dado. É o trabalho de{" "}
          <a href="/integracao-erp-chao-de-fabrica">integrar a operação ao ERP</a> e de construir o que o ERP não cobre, como requisição no posto, ponto
          de pedido com alerta e inventário rotativo com a divergência tratada na hora. É o que fazemos no{" "}
          <a href="/desenvolvimento-de-software">Studio de Produto</a>.
        </p>
      </Documento>

      <Perguntas prefixo="curva-abc" perguntas={PERGUNTAS} />

      <OutrasDoKit atual={CAMINHO} />

      <ChamadaFinal
        titulo={
          <>
            Quer a curva ABC saindo do ERP, <em className="ol-em">sem refazer a planilha</em>?
          </>
        }
        lead="A Origami Lab liga consumo, compras e ERP para a curva ABC, o ponto de pedido e o inventário saírem do dado real, com a divergência tratada na hora. A primeira conversa dura 30 minutos e serve para entender a sua operação."
        whatsapp="Olá! Usei a curva ABC de estoque do Kit da Fábrica e quero conversar sobre o estoque da minha empresa."
      />
    </PaginaDoKit>
  );
}
