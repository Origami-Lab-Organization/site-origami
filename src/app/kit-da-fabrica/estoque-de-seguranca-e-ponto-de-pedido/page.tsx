import { ChamadaFinal, Documento, Nota, Perguntas, QuadroDeFatos, Tabela } from "@/components/conteudo/blocos";
import { Seta } from "@/components/conteudo/PaginaDeConteudo";
import { CalculadoraEstoqueDeSeguranca } from "@/components/kit/CalculadoraEstoqueDeSeguranca";
import { OutrasDoKit, PaginaDoKit } from "@/components/kit/PaginaDoKit";
import { FORMULARIO } from "@/conteudo/contato";
import { grafoDaPagina, type Pergunta } from "@/lib/seo/estruturados";
import { metadataDaPagina } from "@/lib/seo/metadata";
import "@/estilos/kit-estoque-de-seguranca.css";

const CAMINHO = "/kit-da-fabrica/estoque-de-seguranca-e-ponto-de-pedido";
const TITULO = "Estoque de segurança e ponto de pedido: calculadora";
const DESCRICAO =
  "Calcule estoque de segurança e ponto de pedido com consumo, prazo do fornecedor e nível de serviço. Fórmula, exemplo resolvido e planilha em Excel.";

export const metadata = metadataDaPagina({
  titulo: TITULO,
  descricao: DESCRICAO,
  caminho: CAMINHO,
  tituloSocial: "Estoque de segurança e ponto de pedido: fórmula, exemplo e calculadora",
});

const PERGUNTAS: Pergunta[] = [
  {
    pergunta: "Qual é a fórmula do estoque de segurança?",
    resposta:
      "Estoque de segurança = z × √(LT × σd² + d² × σLT²), em que z vem do nível de serviço (1,645 para 95%), LT é o prazo de reposição em dias, d é o consumo médio por dia, σd é o desvio padrão do consumo diário e σLT é o desvio padrão do prazo. Quando o fornecedor cumpre o prazo, σLT é zero e a fórmula fica z × σd × √LT.",
  },
  {
    pergunta: "Como calcular o ponto de pedido?",
    resposta:
      "Ponto de pedido = consumo médio por dia × prazo de reposição em dias + estoque de segurança. Com consumo de 50 unidades por dia, prazo de 8 dias e estoque de segurança de 100 unidades, o ponto de pedido é 50 × 8 + 100 = 500: a compra sai quando o saldo chega a 500 unidades.",
  },
  {
    pergunta: "Qual a diferença entre estoque de segurança e estoque mínimo?",
    resposta:
      "Em boa parte dos livros e sistemas, estoque mínimo é outro nome para o estoque de segurança: a reserva que não deveria ser consumida no ciclo normal. Em algumas empresas, porém, o campo de estoque mínimo guarda o ponto de pedido, o nível que dispara a compra. Os dois números são diferentes: o ponto de pedido é o consumo esperado durante o prazo mais o estoque de segurança. Vale definir qual dos dois o seu cadastro usa.",
  },
  {
    pergunta: "Como calcular o estoque de segurança no Excel?",
    resposta:
      "No Excel em português, z é =INV.NORMP.N(0,95) para 95% de nível de serviço, o desvio padrão de um histórico é =DESVPAD.A(intervalo) e o estoque de segurança fica =INV.NORMP.N(nível) * RAIZ(prazo * desvio^2 + consumo^2 * desvio_prazo^2). Arredonde para cima com ARREDONDAR.PARA.CIMA. A planilha desta página já vem montada, com uma aba para vários itens.",
  },
  {
    pergunta: "Qual nível de serviço usar no estoque de segurança?",
    resposta:
      "Não existe um número certo para todos os itens. O nível de serviço é a chance de não faltar entre o pedido e a chegada: 95% aceita falta em 1 de cada 20 reposições; 99%, em 1 de cada 100. Cada ponto a mais custa cada vez mais estoque, então a escolha depende do custo da falta (linha parada, multa, venda perdida) contra o custo de manter o material. Uma prática comum é diferenciar o nível pela criticidade do item e pela classe na curva ABC.",
  },
  {
    pergunta: "Como o atraso do fornecedor entra no estoque de segurança?",
    resposta:
      "Pela variação do prazo (σLT). Ela entra multiplicada pelo consumo ao quadrado, por isso costuma pesar mais que a variação do próprio consumo. No exemplo desta página, um fornecedor que varia 2 dias num prazo de 10 responde por mais de 80% da incerteza, e o estoque de segurança cai de 73 para 32 unidades se a entrega for firme.",
  },
  {
    pergunta: "Como calcular o estoque de segurança sem saber o desvio padrão?",
    resposta:
      "Com o histórico de consumo: de 6 a 24 meses do item, sem devoluções e estornos. A média e o desvio padrão saem desse histórico; a calculadora aceita os valores colados direto do Excel e converte o mês em dia. O atalho de usar consumo máximo menos consumo médio não diz qual risco de falta você está aceitando.",
  },
  {
    pergunta: "O estoque de segurança do Protheus ou de outro ERP é calculado sozinho?",
    resposta:
      "ERPs como o Protheus têm campos para estoque de segurança e ponto de pedido no cadastro do produto, usados pelo planejamento de compras. O número que vai nesses campos sai de uma conta como a desta página. O que costuma falhar é a manutenção: consumo e prazo mudam, e o cadastro continua com o valor de anos atrás.",
  },
];

const DADOS = grafoDaPagina({
  caminho: CAMINHO,
  titulo: TITULO,
  descricao: DESCRICAO,
  migalhas: [
    { nome: "Kit da Fábrica", caminho: "/kit-da-fabrica" },
    { nome: "Estoque de segurança e ponto de pedido", caminho: CAMINHO },
  ],
  perguntas: PERGUNTAS,
  principal: {
    "@type": "WebApplication",
    name: "Calculadora de estoque de segurança e ponto de pedido",
    description:
      "Calcula o estoque de segurança e o ponto de pedido de um item a partir do consumo médio e da sua variação, do prazo do fornecedor e da variação do prazo, e do nível de serviço, com o valor parado e o custo de cada nível.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    provider: { "@id": "https://www.origamilab.com.br/#org" },
    featureList: [
      "Estoque de segurança com variação do consumo e do prazo do fornecedor",
      "Ponto de pedido, estoque máximo e estoque médio",
      "Consumo por dia, por mês ou pelo histórico mensal colado do Excel",
      "Custo de cada nível de serviço, de 90% a 99,9%",
      "Comparação com o método consumo máximo menos consumo médio",
      "Planilha em Excel com fórmulas e uma aba para vários itens",
      "Calcula no navegador: nada é enviado a servidor",
    ],
  },
});

const SUMARIO = [
  { id: "o-que-e", rotulo: "O que são e para que servem" },
  { id: "formula", rotulo: "A fórmula do estoque de segurança" },
  { id: "exemplo", rotulo: "Exemplo resolvido" },
  { id: "nivel", rotulo: "Como escolher o nível de serviço" },
  { id: "minimo", rotulo: "Estoque mínimo e ponto de pedido" },
  { id: "metodo-simples", rotulo: "O método do consumo máximo" },
  { id: "excel", rotulo: "Como calcular no Excel" },
  { id: "erp", rotulo: "No ERP e no dia a dia" },
  { id: "faq", rotulo: "Perguntas frequentes" },
];

export default function PaginaEstoqueDeSeguranca() {
  return (
    <PaginaDoKit
      caminho={CAMINHO}
      rotulo="Kit da Fábrica · Estoque"
      rotuloDoLead="Resposta curta"
      titulo={
        <>
          Estoque de segurança e <em className="ol-em">ponto de pedido</em>: calculadora e fórmula
        </>
      }
      lead={
        <>
          <strong>Estoque de segurança = z × √(LT × σd² + d² × σLT²)</strong> e <strong>ponto de pedido = d × LT + estoque de segurança</strong>, em que d
          é o consumo médio por dia, σd a variação desse consumo, LT o prazo de reposição, σLT a variação do prazo e z o fator do nível de serviço (1,645
          para 95%). Com 20 unidades por dia, desvio de 6, prazo de 10 dias com variação de 2 e 95% de nível de serviço, a reserva é de 73 unidades e o
          pedido sai quando o saldo chega a 273. A calculadora abaixo faz a conta com os seus números.
        </>
      }
      acoes={
        <>
          <a className="ol-btn ol-btn--primary" href="#ferramenta">
            Calcular agora <Seta />
          </a>{" "}
          <a className="ol-btn ol-btn--ghost" href={FORMULARIO}>
            Converse com um especialista
          </a>
        </>
      }
      meta="Ferramenta gratuita · Kit da Fábrica · Origami Lab"
      dados={DADOS}
    >
      <CalculadoraEstoqueDeSeguranca />

      <Documento sumario={SUMARIO}>
        <p className="ol-prose__lead">
          Estoque de segurança é a reserva que cobre o que pode dar errado entre o pedido e a chegada do material: o consumo acima da média e o fornecedor
          que atrasa. Ponto de pedido é o saldo em que a compra precisa sair para o material chegar antes de a reserva acabar.
        </p>

        <h2 id="o-que-e">O que são e para que servem</h2>
        <p>
          Se o consumo fosse sempre igual e o fornecedor nunca atrasasse, bastaria comprar quando o saldo cobrisse exatamente o consumo do prazo de
          entrega. Como nenhum dos dois é constante, a empresa escolhe quanto risco de falta aceita e guarda uma reserva proporcional a esse risco. Reserva
          demais é dinheiro parado; reserva de menos é linha parada, compra urgente e frete caro.
        </p>
        <QuadroDeFatos
          titulo="Os termos da conta"
          itens={[
            { termo: "Consumo médio (d)", definicao: "Saídas do item por dia, para produção ou manutenção, sem devoluções e estornos." },
            { termo: "Variação do consumo (σd)", definicao: "Desvio padrão do consumo diário. Sai do histórico do item." },
            { termo: "Prazo de reposição (LT)", definicao: "Dias entre a emissão do pedido e o material liberado para uso, incluindo inspeção de recebimento." },
            { termo: "Variação do prazo (σLT)", definicao: "Desvio padrão dos atrasos e adiantamentos do fornecedor, em dias." },
            {
              termo: "Nível de serviço",
              definicao: "A chance de não faltar o item durante uma reposição. 95% aceita falta em 1 de cada 20 reposições.",
            },
          ]}
        />

        <h2 id="formula">A fórmula do estoque de segurança</h2>
        <p>
          A conta usada em gestão de cadeia de suprimentos trata a demanda durante o prazo de reposição como aproximadamente normal e soma as duas fontes de
          incerteza: a do consumo e a do prazo (CHOPRA, S.; MEINDL, P. <em>Supply Chain Management: Strategy, Planning, and Operation</em>. Pearson,
          capítulo sobre estoque de segurança).
        </p>
        <Tabela
          cabecalho={["O quê", "Fórmula"]}
          linhas={[
            ["Desvio da demanda no prazo", "√(LT × σd² + d² × σLT²)"],
            ["Estoque de segurança", "z × √(LT × σd² + d² × σLT²)"],
            ["Sem variação de prazo", "z × σd × √LT"],
            ["Ponto de pedido", "d × LT + estoque de segurança"],
            ["Estoque máximo", "estoque de segurança + lote de compra"],
            ["Estoque médio", "estoque de segurança + lote ÷ 2"],
          ]}
        />
        <p>
          Duas premissas precisam valer para o número fazer sentido. A primeira é a mesma contagem de dias em tudo: se o consumo é por dia útil, o prazo
          também vai em dias úteis. A segunda é um consumo sem sazonalidade forte nem tendência; num item que dobra de consumo na safra, a média do ano
          esconde o pico, e a conta precisa ser feita por período.
        </p>
        <p>
          Quem tem o consumo por mês converte para dia dividindo a média pelos dias de consumo do mês e o desvio pela raiz desses dias. Com 440 unidades por
          mês, desvio de 44 e 22 dias úteis, dá 20 unidades por dia e desvio de 9,38. A calculadora faz essa conversão sozinha.
        </p>

        <h2 id="exemplo">Exemplo resolvido: estoque de segurança e ponto de pedido</h2>
        <p>
          Um item consome em média 20 unidades por dia, com desvio padrão de 6. O fornecedor promete 10 dias, mas varia 2 dias para mais ou para menos. A
          empresa quer 95% de nível de serviço. Os números são ilustrativos; servem para mostrar a conta.
        </p>
        <Tabela
          cabecalho={["Etapa", "Conta", "Resultado"]}
          linhas={[
            ["z para 95%", "INV.NORMP.N(0,95)", "1,645"],
            ["Parcela do consumo", "10 × 6²", "360"],
            ["Parcela do prazo", "20² × 2²", "1.600"],
            ["Desvio da demanda no prazo", "√(360 + 1.600)", "44,27 un"],
            ["Estoque de segurança", "1,645 × 44,27", "72,8 → 73 un"],
            ["Consumo médio no prazo", "20 × 10", "200 un"],
            ["Ponto de pedido", "200 + 72,8", "272,8 → 273 un"],
          ]}
        />
        <p>
          A leitura que mais ajuda na negociação está na parcela do prazo: 1.600 dos 1.960 da variância vêm do fornecedor. Se ele entregasse sempre em 10
          dias, o estoque de segurança cairia para 1,645 × 6 × √10 = 31,2, ou 32 unidades. Para este item, prazo firme vale mais que previsão de consumo
          melhor.
        </p>
        <p>
          Um exercício resolvido de ponto de pedido, sem a parte estatística: consumo de 50 unidades por dia, prazo de 8 dias e estoque de segurança já
          definido em 100 unidades. Ponto de pedido = 50 × 8 + 100 = 500 unidades. Quando o saldo chega a 500, o pedido sai; em 8 dias de consumo médio
          saem 400, e o material chega com 100 na prateleira.
        </p>

        <h2 id="nivel">Como escolher o nível de serviço</h2>
        <p>
          O fator z cresce devagar até uns 95% e depois dispara. No exemplo, a reserva vai de 57 unidades a 90% para 73 a 95%, 103 a 99% e 137 a 99,9%:
          sair de 95% para 99,9% quase dobra o estoque de segurança para reduzir a falta de 1 em 20 reposições para 1 em 1.000.
        </p>
        <Tabela
          cabecalho={["Nível de serviço", "z", "Falta em", "Estoque de segurança no exemplo"]}
          linhas={[
            ["90%", "1,282", "1 de cada 10 reposições", "57 un"],
            ["95%", "1,645", "1 de cada 20", "73 un"],
            ["98%", "2,054", "1 de cada 50", "91 un"],
            ["99%", "2,326", "1 de cada 100", "103 un"],
            ["99,9%", "3,090", "1 de cada 1.000", "137 un"],
          ]}
        />
        <p>
          Por isso o nível não deveria ser o mesmo para o almoxarifado inteiro. O que pesa é o custo da falta: um rolamento que para a linha justifica
          reserva alta; um material de consumo com três fornecedores na cidade, não. Uma prática comum é diferenciar o nível pela criticidade e pela classe
          na <a href="/kit-da-fabrica/curva-abc-de-estoque">curva ABC do estoque</a>, que mostra onde está o dinheiro.
        </p>

        <h2 id="minimo">Estoque de segurança, estoque mínimo e ponto de pedido</h2>
        <p>
          Os três nomes aparecem misturados no dia a dia. Em boa parte dos livros e dos sistemas, <strong>estoque mínimo</strong> é outro nome para o
          estoque de segurança: a reserva que não deveria ser tocada no ciclo normal. Em algumas empresas, porém, o campo chamado de mínimo guarda o{" "}
          <strong>ponto de pedido</strong>, o saldo que dispara a compra. A diferença entre os dois é o consumo esperado durante o prazo, e confundir um com
          o outro leva a comprar tarde (mínimo usado como gatilho sem somar o consumo do prazo) ou a guardar demais.
        </p>
        <Nota>
          Antes de preencher o ERP, confirme com quem configurou o planejamento de compras qual número o campo de mínimo representa na sua empresa. O mesmo
          rótulo muda de sentido entre sistemas e implantações.
        </Nota>

        <h2 id="metodo-simples">O método do consumo máximo, e por que ele erra</h2>
        <p>
          Um atalho comum é estoque de segurança = (consumo máximo − consumo médio) × prazo. Ele é fácil de explicar, mas tem três defeitos. Não diz qual
          risco de falta a empresa está aceitando. Ignora o fornecedor que atrasa. E depende de um único mês: um pico atípico infla a reserva para sempre,
          e a falta de picos no histórico a esconde.
        </p>
        <p>
          Com seis meses de consumo (400, 440, 360, 420, 380 e 460 unidades), 22 dias úteis e prazo de 10 dias, o atalho dá (460 − 410) × 10 ÷ 22 = 22,7
          unidades. O modelo estatístico, com o desvio do mesmo histórico e prazo firme, pede 42 unidades para 95% de nível de serviço. Ao colar o
          histórico na calculadora, os dois aparecem lado a lado.
        </p>

        <h2 id="excel">Como calcular estoque de segurança e ponto de pedido no Excel</h2>
        <p>Uma linha por item e quatro fórmulas resolvem. No Excel em português:</p>
        <ul>
          <li>
            <strong>z:</strong> <code>=INV.NORMP.N(G2)</code>, com o nível de serviço em G2 (0,95 para 95%).
          </li>
          <li>
            <strong>Desvio do histórico:</strong> <code>=DESVPAD.A(B2:B13)</code> sobre os consumos mensais; divida por <code>RAIZ(22)</code> para ter o
            desvio diário.
          </li>
          <li>
            <strong>Estoque de segurança:</strong> <code>=ARREDONDAR.PARA.CIMA(J2 * RAIZ(E2 * D2^2 + C2^2 * F2^2); 0)</code>, com consumo em C, desvio do
            consumo em D, prazo em E e desvio do prazo em F.
          </li>
          <li>
            <strong>Ponto de pedido:</strong> <code>=ARREDONDAR.PARA.CIMA(C2 * E2 + J2 * RAIZ(E2 * D2^2 + C2^2 * F2^2); 0)</code>.
          </li>
        </ul>
        <p>
          A planilha liberada na calculadora já vem assim: uma aba para um item com a memória de cálculo, uma para vários itens e uma que transforma o
          histórico mensal em média e desvio.
        </p>

        <h2 id="erp">No ERP e no dia a dia</h2>
        <p>
          ERPs como o Protheus têm campos para estoque de segurança e ponto de pedido no cadastro do produto, e o planejamento de compras usa esses campos
          para sugerir pedidos. O número que vai neles sai de uma conta como esta. O problema costuma estar na manutenção: o consumo muda, o fornecedor
          muda, e o cadastro continua com o valor digitado na implantação.
        </p>
        <p>
          Recalcular item a item na planilha funciona para dezenas de itens, não para milhares. Quando o almoxarifado é grande, o caminho é o ponto de
          pedido calculado a partir dos movimentos reais do ERP, com o prazo medido pelos recebimentos, e o inventário conferindo o saldo. É o trabalho de{" "}
          <a href="/integracao-erp-chao-de-fabrica">integrar a operação ao ERP</a> e de construir o que o ERP não cobre, como fazemos no{" "}
          <a href="/desenvolvimento-de-software">Studio de Produto</a>. Saldo errado derruba qualquer ponto de pedido: o{" "}
          <a href="/kit-da-fabrica/inventario-de-estoque">inventário de estoque</a> é o que mantém a conta honesta.
        </p>
      </Documento>

      <Perguntas prefixo="estoque-de-seguranca" perguntas={PERGUNTAS} />

      <OutrasDoKit atual={CAMINHO} />

      <ChamadaFinal
        titulo={
          <>
            Quer o ponto de pedido saindo do ERP, <em className="ol-em">item por item</em>?
          </>
        }
        lead="A Origami Lab liga consumo, recebimentos e cadastro do ERP para estoque de segurança e ponto de pedido serem recalculados pelo dado real, sem planilha paralela. A primeira conversa dura 30 minutos e serve para entender o seu almoxarifado."
        whatsapp="Olá! Usei a calculadora de estoque de segurança do Kit da Fábrica e quero conversar sobre o estoque da minha empresa."
      />
    </PaginaDoKit>
  );
}
