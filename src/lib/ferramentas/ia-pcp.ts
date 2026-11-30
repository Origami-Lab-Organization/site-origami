/* IA para PCP: diagnóstico de prontidão do PCP e leitura de cada uso de IA.
   Funções puras, testadas em ia-pcp.test.ts. Autoavaliação: o resultado diz
   por onde começar, não substitui olhar o dado de perto.

   Regras (as mesmas explicadas na página /kit-da-fabrica/ia-para-pcp):
   - Cada resposta vale de 0 a 3 pontos; prontidão = soma ÷ 30, de 0 a 100.
   - Cada uso de IA tem pré-requisitos (resposta mínima em perguntas certas).
     Nenhum faltando: "dá para começar já". Um faltando: "depois de arrumar"
     o que falta. Dois ou mais: "ainda não".
   - Manutenção preditiva nunca sai como "já": o questionário não pergunta por
     sensores de condição (vibração, temperatura, corrente), que ela exige. */

export type Opcao = { rotulo: string; pontos: 0 | 1 | 2 | 3 };

export type PerguntaIaPcp = {
  id: IdDaPergunta;
  texto: string;
  /** Rótulo curto da pergunta para o e-mail do comercial. */
  resumo: string;
  opcoes: Opcao[];
};

export type IdDaPergunta =
  | "carteira"
  | "roteiros"
  | "apontamento"
  | "historico"
  | "programacao"
  | "replanejamento"
  | "paradas"
  | "estoque"
  | "integracao"
  | "equipe";

export const PERGUNTAS: PerguntaIaPcp[] = [
  {
    id: "carteira",
    resumo: "Onde está a carteira de pedidos",
    texto: "Onde está a carteira de pedidos que o PCP usa para programar?",
    opcoes: [
      { rotulo: "No ERP, atualizada pelo comercial", pontos: 3 },
      { rotulo: "Numa planilha exportada do ERP ou montada pelo PCP", pontos: 2 },
      { rotulo: "Em e-mails, PDFs e mensagens que o PCP junta à mão", pontos: 1 },
      { rotulo: "Não há uma lista única; cada um sabe a sua parte", pontos: 0 },
    ],
  },
  {
    id: "roteiros",
    resumo: "Roteiros e tempos padrão",
    texto: "Os roteiros e os tempos padrão dos produtos estão cadastrados?",
    opcoes: [
      { rotulo: "Sim, no sistema, e são revisados", pontos: 3 },
      { rotulo: "No sistema, mas desatualizados em boa parte dos itens", pontos: 2 },
      { rotulo: "Numa planilha do PCP ou da engenharia", pontos: 1 },
      { rotulo: "Não; o tempo é estimado por quem programa", pontos: 0 },
    ],
  },
  {
    id: "apontamento",
    resumo: "Como a produção é apontada",
    texto: "Como a produção é apontada?",
    opcoes: [
      { rotulo: "Automaticamente, pela máquina ou por coletor integrado", pontos: 3 },
      { rotulo: "No sistema, pelo operador, durante o turno", pontos: 2 },
      { rotulo: "Em planilha, no fim do turno ou do dia", pontos: 1 },
      { rotulo: "Em papel, lançado depois (ou não lançado)", pontos: 0 },
    ],
  },
  {
    id: "historico",
    resumo: "Histórico de vendas ou consumo",
    texto: "Quanto histórico de vendas ou de consumo existe em formato digital, por item?",
    opcoes: [
      { rotulo: "Três anos ou mais, por item e por mês", pontos: 3 },
      { rotulo: "De um a dois anos", pontos: 2 },
      { rotulo: "Menos de um ano, ou só totais sem o item", pontos: 1 },
      { rotulo: "Não guardamos histórico por item", pontos: 0 },
    ],
  },
  {
    id: "programacao",
    resumo: "Onde a programação é feita",
    texto: "Onde a programação da produção é feita?",
    opcoes: [
      { rotulo: "Num APS ou módulo de programação com capacidade finita", pontos: 3 },
      { rotulo: "No ERP (MRP e ordens), com ajuste manual", pontos: 2 },
      { rotulo: "Em Excel", pontos: 1 },
      { rotulo: "Em quadro, papel ou de cabeça", pontos: 0 },
    ],
  },
  {
    id: "replanejamento",
    resumo: "Frequência de replanejamento",
    texto: "Com que frequência a programação é refeita por mudança de prioridade, falta de material ou parada?",
    opcoes: [
      { rotulo: "Uma vez por semana ou menos", pontos: 3 },
      { rotulo: "Duas ou três vezes por semana", pontos: 2 },
      { rotulo: "Todo dia", pontos: 1 },
      { rotulo: "Várias vezes por dia", pontos: 0 },
    ],
  },
  {
    id: "paradas",
    resumo: "Registro de paradas",
    texto: "As paradas de máquina são registradas com motivo?",
    opcoes: [
      { rotulo: "Sim, com o sinal da máquina e o motivo informado pelo operador", pontos: 3 },
      { rotulo: "Sim, com motivo, lançadas pelo operador", pontos: 2 },
      { rotulo: "Só o tempo parado, sem motivo confiável", pontos: 1 },
      { rotulo: "Não registramos", pontos: 0 },
    ],
  },
  {
    id: "estoque",
    resumo: "Confiança no saldo de estoque",
    texto: "Quanto o PCP confia no saldo de estoque do sistema?",
    opcoes: [
      { rotulo: "Programa pelo saldo do sistema, sem conferir", pontos: 3 },
      { rotulo: "Confere fisicamente só os itens críticos", pontos: 2 },
      { rotulo: "Confere fisicamente antes de liberar cada ordem", pontos: 1 },
      { rotulo: "Não usa o saldo do sistema", pontos: 0 },
    ],
  },
  {
    id: "integracao",
    resumo: "Como o dado sai do ERP",
    texto: "Como os dados do ERP chegam a outras ferramentas (BI, planilhas, outros sistemas)?",
    opcoes: [
      { rotulo: "Por API ou banco de dados, com acesso liberado", pontos: 3 },
      { rotulo: "Por relatório exportado automaticamente", pontos: 2 },
      { rotulo: "Alguém exporta e cola numa planilha", pontos: 1 },
      { rotulo: "O dado não sai do ERP, ou não sabemos", pontos: 0 },
    ],
  },
  {
    id: "equipe",
    resumo: "Quem faz o PCP",
    texto: "Quantas pessoas fazem o PCP?",
    opcoes: [
      { rotulo: "Um time de PCP, com apoio de TI ou de dados", pontos: 3 },
      { rotulo: "Duas a cinco pessoas, sem apoio de TI", pontos: 2 },
      { rotulo: "Uma pessoa, que também faz outras funções", pontos: 1 },
      { rotulo: "Não há PCP formal; a produção se programa", pontos: 0 },
    ],
  },
];

/** Respostas: id da pergunta → índice da opção escolhida. */
export type Respostas = Partial<Record<IdDaPergunta, number>>;

export type Nivel = { id: string; nome: string; descricao: string };

export const NIVEIS: (Nivel & { ate: number })[] = [
  {
    id: "dado-primeiro",
    ate: 34,
    nome: "Primeiro o dado",
    descricao:
      "O PCP depende de memória, papel e planilha. IA agora repetiria o improviso. Os prompts ajudam no dia a dia; o ganho grande vem depois de organizar carteira, roteiro e apontamento.",
  },
  {
    id: "pelas-bordas",
    ate: 59,
    nome: "Pronto para começar pelas bordas",
    descricao:
      "IA sobre texto e documentos (pedidos, atas, mensagens) já cabe. Previsão e programação assistida dependem de arrumar o dado que falta.",
  },
  {
    id: "pilotos",
    ate: 79,
    nome: "Pronto para pilotos com dado",
    descricao: "O dado básico existe. Os usos que dependem do ERP já cabem num piloto pequeno, medido e em modo de sugestão.",
  },
  {
    id: "base-pronta",
    ate: 100,
    nome: "Base pronta",
    descricao:
      "Carteira, roteiro, apontamento e integração sustentam IA ligada ao ERP. O trabalho passa a ser escolher o caso de maior ganho e medir.",
  },
];

export type Status = "ja" | "depois" | "ainda-nao";

export const ROTULO_DO_STATUS: Record<Status, string> = {
  ja: "Dá para começar já",
  depois: "Depois de arrumar o dado",
  "ainda-nao": "Ainda não",
};

/** Pré-requisito de um uso: resposta mínima numa pergunta e o que arrumar se faltar. */
type Requisito = { pergunta: IdDaPergunta; minimo: 1 | 2 | 3; arrumar: string };

/** Observação que entra no motivo quando a resposta fica até `ate` pontos. */
type Destaque = { pergunta: IdDaPergunta; ate: 0 | 1 | 2; texto: string };

export type IdDoUso = "reuniao" | "documentos" | "apontamento-voz" | "demanda" | "atraso" | "assistente" | "sequenciamento" | "preditiva";

type DefinicaoDoUso = {
  id: IdDoUso;
  nome: string;
  /** Nome curto para o e-mail do comercial. */
  curto: string;
  oQueFaz: string;
  /** Do que o uso precisa, em uma frase (tabela da página). */
  precisa: string;
  requisitos: Requisito[];
  destaques?: Destaque[];
  primeiroPasso: string;
  /** Motivo quando o uso cabe já, no lugar do texto padrão (ex.: uso sem pré-requisito). */
  motivoJa?: string;
  /** Nunca "já" por este questionário (ex.: depende de sensor que não perguntamos). */
  semJa?: { motivo: string; arrumar: string; seAtendido: string };
};

const ARRUMAR = {
  carteira: "a carteira de pedidos numa lista única, com data prometida e saldo, saindo do ERP",
  roteiros: "roteiros e tempos padrão cadastrados no sistema",
  apontamento: "o apontamento feito no sistema durante o turno, não no fim do dia",
  historico: "pelo menos um a dois anos de vendas ou consumo por item e por mês",
  historico3: "três anos de histórico por item, para a sazonalidade aparecer",
  programacao: "a programação no ERP ou num APS, não numa planilha que só uma pessoa entende",
  estoque: "um saldo de estoque em que o PCP confie sem conferir item a item",
  integracao: "o dado do ERP saindo de forma automática, por relatório agendado ou API",
  ordens: "ordens de produção com número, no ERP ou na planilha do PCP, para cada mensagem ter onde cair",
  paradas: "paradas registradas com motivo, durante o turno",
} as const;

export const USOS: DefinicaoDoUso[] = [
  {
    id: "reuniao",
    nome: "Resumo da reunião diária de produção",
    curto: "Reunião diária",
    oQueFaz: "Monta a pauta com os desvios de ontem, transforma as anotações em ata com dono e prazo e escreve o follow-up.",
    precisa: "Só as anotações ou a transcrição da reunião.",
    requisitos: [],
    motivoJa: "Não depende de dado do ERP: trabalha sobre as anotações da reunião, então cabe em qualquer PCP.",
    destaques: [{ pergunta: "equipe", ate: 1, texto: "Com uma pessoa só no PCP, cada hora poupada em ata e mensagem volta para o planejamento." }],
    primeiroPasso: "Use os prompts de pauta e de ata do kit por duas semanas, com alguém revisando, e veja se os combinados passam a ter dono e prazo.",
  },
  {
    id: "documentos",
    nome: "Leitura de pedidos e documentos para a carteira",
    curto: "Leitura de pedidos",
    oQueFaz: "Lê pedidos em PDF, e-mail e planilha do cliente, extrai item, quantidade e prazo e confere com o cadastro antes de entrar na carteira.",
    precisa: "Pedidos legíveis e uma carteira onde eles entram.",
    requisitos: [{ pergunta: "carteira", minimo: 1, arrumar: "uma lista única da carteira, mesmo que numa planilha, para os pedidos lidos terem onde entrar" }],
    primeiroPasso: "Separe 30 pedidos do último mês e liste os campos que o PCP precisa de cada um. Essa lista é o critério de conferência do piloto.",
  },
  {
    id: "apontamento-voz",
    nome: "Apontamento por voz ou WhatsApp",
    curto: "Apontamento por WhatsApp",
    oQueFaz: "O operador fala ou escreve “parei a 3 por falta de material” e o registro chega estruturado, com ordem, máquina, motivo e horário.",
    precisa: "Ordens com número e uma lista curta de motivos de parada.",
    requisitos: [{ pergunta: "programacao", minimo: 1, arrumar: ARRUMAR.ordens }],
    destaques: [
      { pergunta: "apontamento", ate: 1, texto: "É o uso que mais muda o dado de vocês: tira o apontamento do papel sem terminal em cada posto." },
    ],
    primeiroPasso: "Defina com produção e manutenção uma lista curta de motivos de parada (dez, no máximo) e teste num posto, com o registro conferido no fim de cada turno.",
  },
  {
    id: "demanda",
    nome: "Previsão de demanda",
    curto: "Previsão de demanda",
    oQueFaz: "Estima vendas e consumo por item para apoiar compras e o plano de produção, com a margem de erro de cada item.",
    precisa: "Histórico de vendas ou consumo por item e por mês, de preferência três anos.",
    requisitos: [
      { pergunta: "historico", minimo: 2, arrumar: ARRUMAR.historico },
      { pergunta: "historico", minimo: 3, arrumar: ARRUMAR.historico3 },
    ],
    primeiroPasso: "Separe os 20 itens de maior volume e compare, nos últimos seis meses, a previsão de hoje (mesmo que de cabeça) com o que foi vendido. É a linha de base do piloto.",
  },
  {
    id: "atraso",
    nome: "Previsão de atraso de ordens",
    curto: "Previsão de atraso",
    oQueFaz: "Avisa, com dias de antecedência, quais ordens tendem a atrasar, cruzando carteira, roteiro e o que já foi apontado.",
    precisa: "Carteira com data prometida, roteiro cadastrado e apontamento no sistema.",
    requisitos: [
      { pergunta: "carteira", minimo: 2, arrumar: ARRUMAR.carteira },
      { pergunta: "roteiros", minimo: 2, arrumar: ARRUMAR.roteiros },
      { pergunta: "apontamento", minimo: 2, arrumar: ARRUMAR.apontamento },
    ],
    destaques: [{ pergunta: "replanejamento", ate: 1, texto: "Vocês refazem a programação todo dia: saber antes o que vai atrasar é onde o ganho aparece mais rápido." }],
    primeiroPasso: "Registre, por quatro semanas, a data prometida e a data real de cada ordem. Sem esse histórico de atraso não há como medir se a previsão acerta.",
  },
  {
    id: "assistente",
    nome: "Assistente que responde “quando fica pronto o pedido X”",
    curto: "Assistente de status de pedido",
    oQueFaz: "Comercial e cliente perguntam pelo status do pedido e o assistente responde consultando o ERP e o apontamento, sem ligar para o PCP.",
    precisa: "Carteira e apontamento no sistema, e o dado do ERP saindo de forma automática.",
    requisitos: [
      { pergunta: "carteira", minimo: 2, arrumar: ARRUMAR.carteira },
      { pergunta: "apontamento", minimo: 2, arrumar: ARRUMAR.apontamento },
      { pergunta: "integracao", minimo: 2, arrumar: ARRUMAR.integracao },
    ],
    primeiroPasso: "Conte, por duas semanas, quantas vezes o PCP é interrompido para responder status de pedido. É o número que o assistente precisa derrubar.",
  },
  {
    id: "sequenciamento",
    nome: "Programação e sequenciamento assistidos",
    curto: "Sequenciamento assistido",
    oQueFaz: "Sugere a sequência das ordens por máquina respeitando prazo, setup e material, e explica cada escolha. O programador decide.",
    precisa: "Carteira, roteiro, programação no ERP ou num APS e saldo de estoque confiável.",
    requisitos: [
      { pergunta: "carteira", minimo: 2, arrumar: ARRUMAR.carteira },
      { pergunta: "roteiros", minimo: 2, arrumar: ARRUMAR.roteiros },
      { pergunta: "programacao", minimo: 2, arrumar: ARRUMAR.programacao },
      { pergunta: "estoque", minimo: 2, arrumar: ARRUMAR.estoque },
    ],
    destaques: [{ pergunta: "replanejamento", ate: 1, texto: "Com replanejamento diário, a sugestão de sequência poupa horas por semana, desde que o dado de base esteja certo." }],
    primeiroPasso: "Escreva os critérios que o programador usa hoje para decidir a sequência, na ordem de peso. Sem critério explícito, nenhuma sugestão pode ser avaliada.",
  },
  {
    id: "preditiva",
    nome: "Manutenção preditiva",
    curto: "Manutenção preditiva",
    oQueFaz: "Antecipa a falha de um equipamento a partir de sinais de operação, como vibração, temperatura e corrente.",
    precisa: "Sensores de condição nas máquinas críticas e histórico de falhas por equipamento.",
    requisitos: [{ pergunta: "paradas", minimo: 2, arrumar: ARRUMAR.paradas }],
    semJa: {
      motivo: "Além do histórico de falhas, a preditiva exige sensores de condição (vibração, temperatura, corrente) nas máquinas críticas.",
      arrumar: "sensores de condição nas máquinas críticas e o histórico de falha por equipamento",
      seAtendido: "O registro de paradas com motivo, que vocês já têm, é o começo desse histórico.",
    },
    primeiroPasso: "Escolha uma máquina crítica e registre cada falha com data, componente e causa por seis meses. É o histórico que qualquer modelo vai precisar.",
  },
];

export type LeituraDoUso = {
  id: IdDoUso;
  nome: string;
  curto: string;
  oQueFaz: string;
  status: Status;
  /** O que falta arrumar (vazio quando o uso já cabe). */
  falta: string[];
  motivo: string;
  primeiroPasso: string;
};

export type ResultadoIaPcp = {
  prontidao: number;
  nivel: Nivel;
  usos: LeituraDoUso[];
  prontos: number;
};

function pontosDa(id: IdDaPergunta, respostas: Respostas): number | null {
  const pergunta = PERGUNTAS.find((p) => p.id === id);
  const escolha = respostas[id];
  const opcao = pergunta && typeof escolha === "number" ? pergunta.opcoes[escolha] : undefined;
  return opcao ? opcao.pontos : null;
}

export function respondidas(respostas: Respostas): number {
  return PERGUNTAS.filter((p) => pontosDa(p.id, respostas) !== null).length;
}

export function completo(respostas: Respostas): boolean {
  return respondidas(respostas) === PERGUNTAS.length;
}

export function prontidao(respostas: Respostas): number {
  const soma = PERGUNTAS.reduce((s, p) => s + (pontosDa(p.id, respostas) ?? 0), 0);
  return Math.round((soma / (PERGUNTAS.length * 3)) * 100);
}

export function nivelDa(pontuacao: number): Nivel {
  const n = NIVEIS.find((x) => pontuacao <= x.ate) ?? NIVEIS[NIVEIS.length - 1];
  return { id: n.id, nome: n.nome, descricao: n.descricao };
}

/** O que falta para o uso: requisitos não atendidos, sem repetir o mesmo texto. */
export function faltasDo(uso: DefinicaoDoUso, respostas: Respostas): string[] {
  const faltas = uso.requisitos.filter((r) => (pontosDa(r.pergunta, respostas) ?? 0) < r.minimo).map((r) => r.arrumar);
  return [...new Set(faltas)];
}

export function statusPelasFaltas(faltas: number): Status {
  if (faltas === 0) return "ja";
  return faltas === 1 ? "depois" : "ainda-nao";
}

function motivoDo(status: Status, faltas: string[]): string {
  if (status === "ja") return "Os pré-requisitos estão atendidos pelas suas respostas: dá para rodar um piloto em modo de sugestão.";
  if (status === "depois") return `Falta um passo: ${faltas[0]}.`;
  return `Faltam ${faltas.length} passos antes: ${faltas.join("; ")}.`;
}

/** Observações do uso que valem para estas respostas (resposta respondida e até `ate` pontos). */
export function destaquesDo(uso: DefinicaoDoUso, respostas: Respostas): string[] {
  return (uso.destaques ?? []).filter((d) => {
    const pontos = pontosDa(d.pergunta, respostas);
    return pontos !== null && pontos <= d.ate;
  }).map((d) => d.texto);
}

function comDestaques(motivo: string, destaques: string[]): string {
  return [motivo, ...destaques].join(" ");
}

/** Leitura de um uso. A preditiva nunca sai como "já" (ver semJa). */
export function lerUso(uso: DefinicaoDoUso, respostas: Respostas): LeituraDoUso {
  const base = { id: uso.id, nome: uso.nome, curto: uso.curto, oQueFaz: uso.oQueFaz, primeiroPasso: uso.primeiroPasso };
  const faltas = faltasDo(uso, respostas);
  const destaques = destaquesDo(uso, respostas);
  if (uso.semJa) {
    const todas = [...faltas, uso.semJa.arrumar];
    const status: Status = faltas.length ? "ainda-nao" : "depois";
    const complemento = faltas.length ? motivoDo(status, todas) : uso.semJa.seAtendido;
    return { ...base, status, falta: todas, motivo: comDestaques(`${uso.semJa.motivo} ${complemento}`, destaques) };
  }
  const status = statusPelasFaltas(faltas.length);
  const motivo = status === "ja" && uso.motivoJa ? uso.motivoJa : motivoDo(status, faltas);
  return { ...base, status, falta: faltas, motivo: comDestaques(motivo, destaques) };
}

const ORDEM: Record<Status, number> = { ja: 0, depois: 1, "ainda-nao": 2 };

/** Os oito usos, primeiro os que já cabem; empate mantém a ordem de USOS. */
export function lerUsos(respostas: Respostas): LeituraDoUso[] {
  return USOS.map((u) => lerUso(u, respostas)).sort((a, b) => ORDEM[a.status] - ORDEM[b.status]);
}

/** null enquanto houver pergunta sem resposta. */
export function diagnosticarIaPcp(respostas: Respostas): ResultadoIaPcp | null {
  if (!completo(respostas)) return null;
  const pontuacao = prontidao(respostas);
  const usos = lerUsos(respostas);
  return { prontidao: pontuacao, nivel: nivelDa(pontuacao), usos, prontos: usos.filter((u) => u.status === "ja").length };
}

/** Respostas em texto curto, para o e-mail do comercial (pergunta → opção). */
export function respostasResumidas(respostas: Respostas): Record<string, string> {
  const saida: Record<string, string> = {};
  for (const p of PERGUNTAS) {
    const escolha = respostas[p.id];
    if (typeof escolha === "number" && p.opcoes[escolha]) saida[p.resumo] = p.opcoes[escolha].rotulo;
  }
  return saida;
}

/** Faixa da prontidão para a medição (o valor exato não sai do navegador). */
export function faixaDaProntidao(pontuacao: number): string {
  if (pontuacao < 35) return "ate-34";
  if (pontuacao < 60) return "35-59";
  if (pontuacao < 80) return "60-79";
  return "80+";
}

/** Usos por status, em nomes curtos, para o e-mail do comercial. */
export function usosPorStatus(r: ResultadoIaPcp, status: Status): string {
  return r.usos.filter((u) => u.status === status).map((u) => u.curto).join("; ") || "nenhum";
}
