import { ChamadaFinal, Documento, Nota, Perguntas, QuadroDeFatos, Tabela } from "@/components/conteudo/blocos";
import { Seta } from "@/components/conteudo/PaginaDeConteudo";
import { DiagnosticoIaPcp } from "@/components/kit/DiagnosticoIaPcp";
import { OutrasDoKit, PaginaDoKit } from "@/components/kit/PaginaDoKit";
import { NIVEIS, PERGUNTAS as QUESTOES, USOS } from "@/lib/ferramentas/ia-pcp";
import { PROMPTS } from "@/lib/ferramentas/ia-pcp-prompts";
import { grafoDaPagina, type Pergunta } from "@/lib/seo/estruturados";
import { metadataDaPagina } from "@/lib/seo/metadata";
import "@/estilos/kit-ia-pcp.css";

const CAMINHO = "/kit-da-fabrica/ia-para-pcp";
const TITULO = "IA para PCP: diagnóstico grátis e prompts prontos";
const DESCRICAO =
  "Dez perguntas mostram quais usos de IA já cabem no seu PCP: previsão de demanda, sequenciamento, leitura de pedidos. Com kit de prompts de PCP.";
const FONTE_IBGE =
  "https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-noticias/noticias/44551-de-2022-a-2024-percentual-de-empresas-industriais-utilizando-inteligencia-artificial-subiu-de-16-9-para-41-9";
const LGPD = "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm";

export const metadata = metadataDaPagina({
  titulo: TITULO,
  descricao: DESCRICAO,
  caminho: CAMINHO,
  tipo: "website",
  tituloSocial: "IA para PCP: o que já dá para usar com o dado que você tem",
});

const PERGUNTAS: Pergunta[] = [
  {
    pergunta: "Como usar IA no PCP?",
    resposta:
      "Comece pelo que depende só de texto: ler pedidos que chegam por e-mail e PDF, montar a pauta e a ata da reunião diária, explicar um atraso ao comercial. Depois, com histórico por item, a previsão de demanda. A programação assistida e a previsão de atraso de ordens vêm quando carteira, roteiro e apontamento estão no sistema. Em todos os casos, a IA sugere e uma pessoa do PCP decide.",
  },
  {
    pergunta: "Qual é a melhor IA para PCP?",
    resposta:
      "Não existe uma melhor. Para os prompts do dia a dia, ChatGPT, Claude, Copilot e Gemini servem; vale usar a ferramenta que a empresa já aprovou, na conta corporativa. O ganho grande no PCP não vem da escolha do assistente, e sim de ligar a IA ao dado do ERP e do apontamento, para ela responder com a carteira e a fábrica de verdade.",
  },
  {
    pergunta: "A IA consegue fazer a programação da produção sozinha?",
    resposta:
      "Não deve. Ela pode sugerir a sequência das ordens por máquina, respeitando prazo, setup e material, e explicar cada escolha. Mudar a programação sem revisão é decisão de erro caro, e o programador conhece restrições que não estão em sistema nenhum. O uso seguro é em modo de sugestão, com os critérios escritos.",
  },
  {
    pergunta: "Preciso de um APS para usar IA no planejamento da produção?",
    resposta:
      "Não para começar. Os prompts, a leitura de pedidos e a previsão de demanda funcionam sem APS. A programação assistida precisa de carteira, roteiro e ordens num sistema, que pode ser o ERP ou um APS; se a programação vive numa planilha que só uma pessoa entende, o passo anterior é tirá-la de lá.",
  },
  {
    pergunta: "Quanto histórico é preciso para prever demanda com IA?",
    resposta:
      "Como regra prática, o diagnóstico pede três anos de vendas ou consumo por item e por mês, para a sazonalidade do ano aparecer mais de uma vez. Com um a dois anos, dá para testar em itens de giro alto, sabendo que a sazonalidade ainda não está clara. Antes de qualquer modelo, meça quanto a previsão de hoje erra: é a linha de base.",
  },
  {
    pergunta: "Posso colar a carteira de pedidos no ChatGPT?",
    resposta:
      "Só numa conta corporativa com termos de proteção de dados e de não uso para treinamento, e seguindo a política da empresa. Troque nomes de clientes por códigos e não cole preço, custo nem dado pessoal de funcionário. Dados pessoais estão sujeitos à LGPD (Lei 13.709/2018).",
  },
  {
    pergunta: "Vale fazer um curso de IA para PCP?",
    resposta:
      "Um curso ajuda na parte dos prompts, que é a mais fácil. O que limita a IA no PCP quase sempre é o dado: carteira espalhada, roteiro desatualizado, apontamento no papel. O diagnóstico desta página mostra onde está esse limite na sua operação, e o kit de prompts cobre o uso diário. A Origami Lab não oferece cursos.",
  },
  {
    pergunta: "O diagnóstico é gratuito? O que acontece com as respostas?",
    resposta:
      "É gratuito e calculado no seu navegador. A prontidão e o nível aparecem na hora. O status de cada uso de IA, com o motivo e o primeiro passo, e o texto dos prompts são liberados quando você informa nome, e-mail e WhatsApp; esse contato e as respostas seguem para a equipe da Origami Lab.",
  },
];

const DADOS = grafoDaPagina({
  caminho: CAMINHO,
  titulo: TITULO,
  descricao: DESCRICAO,
  migalhas: [
    { nome: "Kit da Fábrica", caminho: "/kit-da-fabrica" },
    { nome: "IA para PCP", caminho: CAMINHO },
  ],
  perguntas: PERGUNTAS,
  principal: {
    "@type": "WebApplication",
    name: "IA para PCP: diagnóstico de prontidão e kit de prompts",
    description:
      "Dez perguntas sobre o dado do PCP (carteira, roteiro, apontamento, histórico, programação, integração) e a leitura de oito usos de IA, com o kit de prompts de PCP.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    provider: { "@id": "https://www.origamilab.com.br/#org" },
    featureList: [
      "Dez perguntas de múltipla escolha sobre o dado do PCP",
      "Prontidão de 0 a 100 e nível, na hora",
      "Oito usos de IA com status, motivo e primeiro passo",
      `Kit com ${PROMPTS.length} prompts de PCP, para copiar ou baixar em .txt`,
      "Calcula no navegador: nada é enviado sem o contato",
    ],
  },
});

const SUMARIO = [
  { id: "o-que-funciona", rotulo: "IA no PCP: o que já funciona" },
  { id: "melhor-ia", rotulo: "Qual é a melhor IA para PCP" },
  { id: "usos", rotulo: "Os oito usos e o dado de cada um" },
  { id: "como-decide", rotulo: "Como o diagnóstico decide" },
  { id: "comecar", rotulo: "Como começar sem errar" },
  { id: "cuidados", rotulo: "Cuidados com dado e decisão" },
  { id: "origami", rotulo: "Quando o dado não existe" },
  { id: "faq", rotulo: "Perguntas frequentes" },
];

function faixaDoNivel(i: number): string {
  return `${i === 0 ? 0 : NIVEIS[i - 1].ate + 1} a ${NIVEIS[i].ate}`;
}

export default function PaginaIaParaPcp() {
  return (
    <PaginaDoKit
      caminho={CAMINHO}
      rotulo="Kit da Fábrica · PCP e IA"
      rotuloDoLead="Resposta curta"
      titulo={
        <>
          IA para PCP: o que já dá para usar <em className="ol-em">com o dado que você tem</em>
        </>
      }
      lead={
        <>
          No PCP, a IA funciona hoje em três frentes: <strong>texto e documentos</strong> (ler pedidos, montar a pauta e a ata da reunião diária, explicar
          atraso ao comercial), <strong>previsão de demanda</strong> quando há histórico por item e <strong>programação assistida</strong> em modo de
          sugestão, com o programador decidindo. Não existe uma &ldquo;melhor IA para PCP&rdquo;: o ganho grande vem de ligar a IA ao dado do ERP e do
          apontamento. O diagnóstico abaixo mostra quais dos {USOS.length} usos já cabem no seu PCP; o roteiro e o kit de prompts, com o seu nome, e-mail e
          WhatsApp.
        </>
      }
      acoes={
        <>
          <a className="ol-btn ol-btn--primary" href="#ferramenta">
            Começar o diagnóstico <Seta />
          </a>{" "}
          <a className="ol-btn ol-btn--ghost" href="#prompts">
            Ver o kit de prompts
          </a>
        </>
      }
      meta="Kit da Fábrica · Origami Lab · Formiga, Minas Gerais"
      dados={DADOS}
    >
      <DiagnosticoIaPcp />

      <Documento sumario={SUMARIO}>
        <p className="ol-prose__lead">
          Usar IA ficou comum na indústria; usar bem no PCP ainda não. Segundo a PINTEC Semestral 2024, do IBGE, a parcela de empresas industriais com 100 ou
          mais pessoas ocupadas que usavam inteligência artificial passou de 16,9% em 2022 para 41,9% em 2024 (
          <a href={FONTE_IBGE} target="_blank" rel="noopener">
            Agência IBGE Notícias
          </a>
          ). No planejamento da produção, o que separa o uso que ajuda do que atrapalha é o dado por trás da resposta.
        </p>

        <h2 id="o-que-funciona">IA no PCP: o que já funciona</h2>
        <p>
          O PCP lida com dois tipos de trabalho. Um é texto: pedido que chega por e-mail, reunião diária, mensagem ao comercial, relatório para a diretoria.
          O outro é conta com dado da fábrica: carga por máquina, sequência das ordens, previsão de venda, data provável de entrega. A IA de linguagem é boa
          no primeiro desde já. No segundo, ela só é tão boa quanto a carteira, o roteiro e o apontamento que recebe.
        </p>
        <QuadroDeFatos
          titulo="Três frentes, da mais fácil à mais exigente"
          itens={[
            {
              termo: "Texto e documentos",
              definicao: "Leitura de pedidos, pauta e ata da reunião diária, explicação de atraso, resumo da semana. Depende só do texto que já existe.",
            },
            {
              termo: "Previsão",
              definicao: "Demanda por item e atraso de ordens. Depende de histórico por item e de apontamento feito durante o turno.",
            },
            {
              termo: "Programação assistida",
              definicao: "Sugestão de sequência por máquina com o motivo de cada escolha. Depende de carteira, roteiro e ordens num sistema, e de critérios escritos.",
            },
          ]}
        />
        <p>
          Isso é coerente com o que vale para a indústria como um todo, descrito em <a href="/ia-na-industria">IA na indústria</a>: o limite raramente está
          no modelo de IA, e sim no dado.
        </p>

        <h2 id="melhor-ia">Qual é a melhor IA para PCP</h2>
        <p>
          Não existe uma melhor. Para os prompts do dia a dia, ChatGPT, Claude, Copilot e Gemini servem; a escolha certa é a ferramenta que a empresa já
          aprovou, usada na conta corporativa. Trocar de assistente muda pouco o resultado no PCP.
        </p>
        <p>
          O que muda o resultado é a IA enxergar a carteira e a fábrica de verdade. Um assistente que lê a carteira direto do ERP e o que foi apontado no
          turno responde &ldquo;quando fica pronto o pedido X&rdquo; sem ninguém montar planilha. Para isso, o dado precisa nascer certo no{" "}
          <a href="/apontamento-de-producao">apontamento de produção</a> e chegar inteiro pela{" "}
          <a href="/integracao-erp-chao-de-fabrica">integração entre ERP e chão de fábrica</a>.
        </p>

        <h2 id="usos">Os oito usos e o dado de cada um</h2>
        <Tabela cabecalho={["Uso", "O que faz", "Precisa de"]} linhas={USOS.map((u) => [<strong key="u">{u.nome}</strong>, u.oQueFaz, u.precisa])} />
        <p>
          A ordem da tabela vai do uso que depende de menos dado para o que depende de mais. Manutenção preditiva entra por último porque exige sensores de
          condição e histórico de falha por equipamento, que a maioria das fábricas ainda não tem.
        </p>

        <h2 id="como-decide">Como o diagnóstico decide</h2>
        <p>
          São {QUESTOES.length} perguntas sobre o dado que o PCP já tem: carteira, roteiros, apontamento, histórico, onde a programação é feita, frequência de
          replanejamento, registro de paradas, confiança no saldo de estoque, saída de dados do ERP e tamanho da equipe. Cada resposta vale de 0 a 3 pontos, e
          a prontidão é a soma dividida pelo máximo, de 0 a 100.
        </p>
        <Tabela cabecalho={["Prontidão", "Nível", "Leitura"]} linhas={NIVEIS.map((n, i) => [faixaDoNivel(i), n.nome, n.descricao])} />
        <p>
          Cada uso tem pré-requisitos: uma resposta mínima em perguntas certas. Com todos atendidos, o uso aparece como &ldquo;dá para começar já&rdquo;. Com
          um faltando, &ldquo;depois de arrumar o dado&rdquo;, com o que arrumar. Com dois ou mais, &ldquo;ainda não&rdquo;. A manutenção preditiva nunca
          aparece como pronta, porque o questionário não pergunta por sensores de condição, que ela exige.
        </p>
        <Nota>
          <strong>É uma autoavaliação.</strong> O resultado ordena por onde começar com a visão de quem respondeu. Para decidir investimento, alguém precisa
          olhar a carteira, o roteiro e o apontamento de perto.
        </Nota>

        <h2 id="comecar">Como começar sem errar</h2>
        <ol>
          <li>
            <strong>Comece pelo texto.</strong> Use os prompts de pauta, ata e explicação de atraso por duas semanas. Custa pouco e mostra o que a equipe
            ganha.
          </li>
          <li>
            <strong>Escolha um uso com dado.</strong> O que o diagnóstico marcou como pronto e que resolve a dor mais frequente: atraso, replanejamento ou
            interrupção para responder status.
          </li>
          <li>
            <strong>Meça antes.</strong> Erro da previsão atual, ordens atrasadas, horas de replanejamento por semana. Sem linha de base, não há como provar
            ganho depois.
          </li>
          <li>
            <strong>Rode em modo de sugestão.</strong> A IA propõe, o PCP decide, por algumas semanas. Compare com a linha de base e decida com número.
          </li>
          <li>
            <strong>Só então integre ao ERP</strong>, com permissões mínimas e registro de cada consulta.
          </li>
        </ol>
        <p>
          O caminho do PCP para um sistema, antes de qualquer IA, está em <a href="/planejamento-de-producao">planejamento e controle da produção</a>.
        </p>

        <h2 id="cuidados">Cuidados com dado e decisão</h2>
        <ul>
          <li>
            <strong>Dado sensível fora de ferramenta pública.</strong> Nome de cliente, preço, custo e dado pessoal de funcionário só em conta corporativa com
            termos de proteção, seguindo a política da empresa. Dados pessoais estão sujeitos à{" "}
            <a href={LGPD} target="_blank" rel="noopener">
              LGPD (Lei 13.709/2018)
            </a>
            .
          </li>
          <li>
            <strong>A IA erra conta e inventa dado.</strong> Os prompts do kit pedem para mostrar a conta e para não completar o que falta; mesmo assim,
            confira os números antes de usar a resposta.
          </li>
          <li>
            <strong>Nada de decisão automática onde o erro é caro.</strong> Mudar a programação, prometer data ao cliente e liberar ordem continuam com uma
            pessoa.
          </li>
        </ul>

        <h2 id="origami">Quando o dado não existe</h2>
        <p>
          Se o diagnóstico mostrou que o uso que mais importa depende de dado que ainda não existe, o trabalho começa antes da IA: apontamento no posto,
          carteira saindo do ERP, roteiro revisado. Depois disso vem o assistente ou a previsão em cima desse dado. É o que a Origami Lab faz no{" "}
          <a href="/desenvolvimento-de-software">Studio de Produto</a>: o sistema que o ERP não cobre, integrado a ele, com a primeira versão em uso em até
          um mês e o ganho medido a cada fase.
        </p>
      </Documento>

      <Perguntas prefixo="ia-pcp" perguntas={PERGUNTAS} />

      <OutrasDoKit atual={CAMINHO} />

      <ChamadaFinal
        titulo={
          <>
            Quer IA ligada ao dado <em className="ol-em">do seu ERP</em>, não a uma planilha colada?
          </>
        }
        lead="A Origami Lab organiza o dado da carteira, do roteiro e do apontamento e coloca a IA em cima, em modo de sugestão e com o ganho medido. A primeira conversa serve para entender o seu PCP."
        whatsapp="Olá! Fiz o diagnóstico de IA para PCP no site e quero conversar sobre o PCP da minha fábrica."
      />
    </PaginaDoKit>
  );
}
