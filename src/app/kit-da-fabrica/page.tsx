import { ChamadaFinal, Perguntas } from "@/components/conteudo/blocos";
import { PaginaDeConteudo, Seta } from "@/components/conteudo/PaginaDeConteudo";
import { NavegacaoDoKit } from "@/components/kit/PaginaDoKit";
import { FERRAMENTAS_DO_KIT, ferramentasDaTrilha, KIT, TRILHAS, type FerramentaDoKit, type TrilhaDoKit } from "@/conteudo/kit";
import { grafoDaPagina, url, type Pergunta } from "@/lib/seo/estruturados";
import { metadataDaPagina } from "@/lib/seo/metadata";
import "@/estilos/ferramentas.css";
import "@/estilos/kit.css";

const CAMINHO = KIT.caminho;
const TITULO = "Kit da Fábrica: ferramentas grátis para a produção";
const DESCRICAO =
  "Perdas de produção em R$, curva ABC de estoque, estoque de segurança, inventário e IA no PCP: calculadoras e planilhas grátis para quem toca a fábrica.";

export const metadata = metadataDaPagina({
  titulo: TITULO,
  descricao: DESCRICAO,
  caminho: CAMINHO,
  tipo: "website",
  tituloSocial: "Kit da Fábrica: perdas, estoque e PCP com os seus números",
});

const ORDEM: TrilhaDoKit[] = ["perdas", "estoque", "pcp"];

const PERGUNTAS: Pergunta[] = [
  {
    pergunta: "O que é o Kit da Fábrica?",
    resposta:
      "É um conjunto de calculadoras, raio-X e planilhas gratuitas da Origami Lab para as contas que o PCP, a produção e o almoxarifado fazem toda semana: quanto a fábrica perde em reais, quanto dinheiro está parado no estoque, quando comprar, como fazer o inventário e onde a IA já ajuda o planejamento.",
  },
  {
    pergunta: "As ferramentas do Kit são gratuitas?",
    resposta:
      "Sim. O resultado principal aparece na hora, com o método explicado na página. O detalhamento, as planilhas em Excel e os relatórios são liberados quando você informa nome, e-mail e WhatsApp.",
  },
  {
    pergunta: "Os números e a planilha que eu colo saem do meu computador?",
    resposta:
      "Não. As contas do Kit rodam no seu navegador, inclusive a curva ABC feita com a planilha do ERP. Só seguem para a Origami o contato e o resumo do resultado, e só se você deixar o contato. A lista de itens do estoque nunca é enviada.",
  },
  {
    pergunta: "O que acontece quando eu deixo o contato?",
    resposta:
      "O detalhamento aparece na hora, na própria página, e passa a valer para todas as ferramentas neste navegador. Um especialista da Origami lê o resumo do resultado e, se fizer sentido, fala com você pelo e-mail ou pelo WhatsApp informados.",
  },
  {
    pergunta: "Para quem o Kit foi feito?",
    resposta:
      "Para quem toca a operação de uma indústria: gerente de produção, PCP, almoxarifado, suprimentos, qualidade e controladoria. As ferramentas usam o dado que a fábrica já tem, numa planilha ou no ERP, sem exigir sistema novo.",
  },
  {
    pergunta: "E quando a planilha deixar de bastar?",
    resposta:
      "Quando o dado chega dias depois, é digitado duas vezes ou ninguém confia no número, o problema deixou de ser a conta e passou a ser a coleta. Aí entra o Studio de Produto da Origami: o sistema que a operação precisa, integrado ao ERP, com a primeira versão em uso em até um mês.",
  },
];

const DADOS = grafoDaPagina({
  caminho: CAMINHO,
  titulo: TITULO,
  descricao: DESCRICAO,
  migalhas: [{ nome: KIT.nome, caminho: CAMINHO }],
  perguntas: PERGUNTAS,
  principal: {
    "@type": "ItemList",
    name: KIT.nome,
    description: "Ferramentas gratuitas da Origami Lab para perdas de produção, estoque e PCP.",
    itemListElement: FERRAMENTAS_DO_KIT.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.titulo, url: url(f.caminho) })),
  },
});

function IconeCadeado() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function Cartao({ f }: { f: FerramentaDoKit }) {
  return (
    <a className="ol-hub__card" href={f.caminho}>
      <span className="ol-hub__topo">
        <span className="ol-hub__tipo">{f.tipo}</span>
        {f.externa ? null : <span className="ol-kit__novo">novo</span>}
      </span>
      <b>{f.titulo}</b>
      <span className="ol-hub__texto">{f.texto}</span>
      {f.libera ? (
        <span className="ol-kit__libera">
          <IconeCadeado />
          <span>Com o seu contato: {f.libera.charAt(0).toLowerCase() + f.libera.slice(1)}.</span>
        </span>
      ) : null}
      <span className="ol-hub__abrir">
        Abrir <Seta />
      </span>
    </a>
  );
}

function Trilha({ trilha, indice }: { trilha: TrilhaDoKit; indice: number }) {
  const t = TRILHAS[trilha];
  return (
    <section className="ol-kit__trilha" id={`trilha-${trilha}`} aria-labelledby={`trilha-${trilha}-titulo`}>
      <div className="ol-kit__cabeca">
        <div>
          <span className="ol-kit__numero">
            {String(indice + 1).padStart(2, "0")} · {t.nome}
          </span>
          <h2 className="ol-kit__pergunta" id={`trilha-${trilha}-titulo`}>
            {t.pergunta}
          </h2>
        </div>
        <p className="ol-kit__texto">{t.texto}</p>
      </div>
      <ul className="ol-kit__grade">
        {ferramentasDaTrilha(trilha).map((f) => (
          <li key={f.caminho}>
            <Cartao f={f} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PaginaKitDaFabrica() {
  return (
    <PaginaDeConteudo
      migalhas={[{ nome: KIT.nome }]}
      rotulo="Grátis, com os seus números"
      abertura="simples"
      faixa={<NavegacaoDoKit />}
      titulo={
        <>
          Kit da Fábrica: as contas de toda semana, <em className="ol-em">com os seus números.</em>
        </>
      }
      lead="Calculadoras, raio-X e planilhas para quem toca a produção: quanto a fábrica perde em reais, quanto dinheiro está parado no estoque, quando comprar, como fazer o inventário de fim de ano e onde a IA já ajuda o PCP. O resultado principal aparece na hora; o detalhamento, as planilhas e o relatório para a diretoria, com nome, e-mail e WhatsApp."
      acoes={
        <>
          <a className="ol-btn ol-btn--primary" href="/kit-da-fabrica/calculadora-de-perdas-de-producao">
            Calcular as perdas da fábrica <Seta />
          </a>{" "}
          <a className="ol-btn ol-btn--ghost" href="/kit-da-fabrica/curva-abc-de-estoque">
            Fazer a curva ABC do estoque
          </a>
        </>
      }
      meta="Origami Lab · Formiga, Minas Gerais · As contas rodam no seu navegador"
      dados={DADOS}
    >
      <div className="ol-kit">
        <div className="ol-kit__inner">
          {ORDEM.map((trilha, i) => (
            <Trilha key={trilha} trilha={trilha} indice={i} />
          ))}
        </div>
      </div>

      <section className="ol-kitpassos" aria-labelledby="kit-como-titulo">
        <div className="ol-kitpassos__inner">
          <h2 className="ol-kitpassos__titulo" id="kit-como-titulo">
            Como o Kit <em className="ol-em">funciona</em>
          </h2>
          <ol className="ol-kitpassos__lista">
            <li>
              <b>Use com os seus números</b>
              <span>Digite os dados do mês ou cole a planilha do ERP. A conta roda no seu navegador; a planilha não sai do seu computador.</span>
            </li>
            <li>
              <b>Veja o resultado na hora</b>
              <span>O número principal aparece na tela, com o método explicado na página para você conferir cada passo.</span>
            </li>
            <li>
              <b>Libere o detalhamento</b>
              <span>Com nome, e-mail e WhatsApp, você vê o detalhe completo e baixa as planilhas. Um especialista da Origami lê o resumo do resultado.</span>
            </li>
          </ol>
        </div>
      </section>

      <Perguntas prefixo="kit" perguntas={PERGUNTAS} />

      <ChamadaFinal
        titulo={
          <>
            A planilha mostra o problema. <em className="ol-em">O sistema resolve.</em>
          </>
        }
        lead="Quando o número chega tarde, é digitado duas vezes ou ninguém confia nele, a Origami Lab constrói o que a operação precisa, integrado ao ERP. A primeira conversa dura 30 minutos e serve para entender a sua fábrica."
        whatsapp="Olá! Usei o Kit da Fábrica no site da Origami e quero conversar sobre a minha operação."
      />
    </PaginaDeConteudo>
  );
}
