/* Kit de prompts de PCP: textos prontos para ChatGPT, Claude, Copilot ou
   Gemini, liberados com o contato na página /kit-da-fabrica/ia-para-pcp.
   Os trechos entre [colchetes] são para trocar pelo dado da empresa. */

export type PromptDePcp = {
  id: string;
  titulo: string;
  /** Quando usar, em uma frase. */
  quando: string;
  /** O que colar junto com o prompt. */
  colar: string;
  texto: string;
};

export const AVISO_DOS_PROMPTS =
  "Antes de colar: não coloque nome de cliente, preço, custo, dado pessoal de funcionário ou outro dado sensível em ferramenta de IA pública. Use a conta corporativa da ferramenta aprovada pela empresa, confira a política interna e troque nomes por códigos. A IA erra conta e inventa dado: confira os números antes de usar a resposta.";

export const PROMPTS: PromptDePcp[] = [
  {
    id: "carteira",
    titulo: "Analisar a carteira de pedidos",
    quando: "Segunda de manhã, antes de fechar a programação da semana.",
    colar: "A carteira exportada do ERP: pedido, cliente (por código), item, quantidade, data prometida, saldo a produzir e status.",
    texto: `Você é analista de PCP numa indústria de [segmento]. Vou colar a carteira de pedidos em aberto, uma linha por pedido, com as colunas: pedido, cliente (código), item, quantidade, data prometida, saldo a produzir e status.

Faça, nesta ordem:
1. Liste os pedidos com data prometida nos próximos [10] dias úteis e saldo ainda não produzido.
2. Agrupe o saldo por item ou família e aponte os 5 que concentram mais carga.
3. Aponte pedidos com dado faltando ou incoerente (sem data, quantidade zero, data no passado).
4. Diga quais pedidos parecem em risco de atraso e por quê, só com base nos dados colados.

Não invente informação que não está na tabela. Se precisar de um dado que não foi colado, diga qual. Responda em tabelas curtas.

[cole a carteira aqui]`,
  },
  {
    id: "priorizar",
    titulo: "Priorizar ordens com critérios explícitos",
    quando: "Quando há mais ordens liberadas do que capacidade e a prioridade vira discussão.",
    colar: "As ordens liberadas (ordem, item, quantidade, data de entrega, máquina ou centro, horas previstas) e os critérios da empresa, em ordem de peso.",
    texto: `Preciso priorizar as ordens de produção abaixo para a próxima semana. Critérios, em ordem de peso:
1. [data de entrega ao cliente]
2. [clientes estratégicos: códigos A e B]
3. [aproveitar setup: agrupar itens da mesma família na mesma máquina]
4. [só ordens com material confirmado]

Monte uma lista ordenada por máquina, explicando em uma frase por que cada ordem ficou naquela posição. Mostre à parte as ordens que ficaram de fora e o motivo. Não mude os critérios. Se dois critérios entrarem em conflito, mostre o conflito em vez de decidir sozinho.

[cole as ordens aqui]`,
  },
  {
    id: "capacidade",
    titulo: "Conferir a capacidade da semana",
    quando: "Antes de prometer uma data nova ou aceitar um pedido urgente.",
    colar: "Horas disponíveis por centro de trabalho na semana (turnos, manutenção programada) e as ordens com horas previstas por centro.",
    texto: `Confira se a programação da semana cabe na capacidade. Dados:
- Capacidade disponível por centro de trabalho, em horas, já descontando manutenção programada e refeição: [cole]
- Ordens programadas, com horas previstas por centro: [cole]

Calcule a carga de cada centro (horas programadas ÷ horas disponíveis) e destaque os que passam de [85]%. Para cada centro sobrecarregado, sugira quais ordens poderiam ser antecipadas, adiadas ou passadas para outro centro sem mudar a data prometida ao cliente. Mostre a conta, não só o resultado.`,
  },
  {
    id: "pauta",
    titulo: "Pauta da reunião diária de produção",
    quando: "Dez minutos antes da reunião da manhã.",
    colar: "O resultado de ontem (programado x realizado por linha), as paradas acima de 30 minutos, os atrasos e as faltas de material.",
    texto: `Monte a pauta da reunião diária de produção de hoje, para no máximo 15 minutos. Use os dados de ontem abaixo.

Estrutura:
1. Segurança e qualidade: ocorrências, se houver.
2. Resultado de ontem: programado x realizado por linha, só os desvios acima de [10]%.
3. As 3 maiores paradas, com duração e motivo.
4. Ordens em risco nos próximos 3 dias.
5. Decisões que precisam ser tomadas hoje, e quem decide.

Seja direto, em tópicos. Deixe de fora o que está dentro do normal.

[cole os dados aqui]`,
  },
  {
    id: "ata",
    titulo: "Ata e follow-up da reunião",
    quando: "Logo depois da reunião, para os combinados não se perderem.",
    colar: "As anotações ou a transcrição da reunião.",
    texto: `Abaixo estão as anotações da reunião de produção de hoje. Transforme em ata com:
- Decisões tomadas, uma linha cada.
- Ações: o que fazer, responsável e prazo. Se a anotação não disser o responsável ou o prazo, escreva "definir" em vez de inventar.
- Pendências que voltam na próxima reunião.

Depois, escreva uma mensagem curta de follow-up para o grupo da produção, com as ações e os responsáveis, pronta para colar no WhatsApp ou no e-mail.

[cole as anotações aqui]`,
  },
  {
    id: "atraso",
    titulo: "Explicar um atraso ao comercial",
    quando: "Quando uma ordem vai atrasar e o comercial precisa avisar o cliente.",
    colar: "Pedido, data prometida, nova data provável, causa do atraso e o que já foi feito.",
    texto: `Escreva uma mensagem para o comercial explicando o atraso do pedido [número] do cliente [código]. Fatos:
- Data prometida: [data]
- Nova data provável: [data], que depende de [condição, se houver]
- Causa: [ex.: quebra da prensa 3, 9 horas parada]
- O que foi feito: [ex.: ordem passada para a prensa 2, turno extra no sábado]

A mensagem deve ter no máximo 6 linhas, dar a nova data e do que ela depende, sem culpar pessoas e sem prometer o que não está nos fatos. Depois, sugira em duas linhas o que o comercial pode dizer ao cliente.`,
  },
  {
    id: "parada",
    titulo: "Plano de ação para uma parada recorrente",
    quando: "Quando a mesma parada aparece toda semana no relatório.",
    colar: "O registro de paradas do último mês da máquina: data, duração, motivo e observação.",
    texto: `Abaixo está o registro de paradas da [máquina] no último mês. Quero um plano de ação para a parada que mais se repete.

1. Monte um Pareto dos motivos, por tempo total parado e por número de ocorrências.
2. Para o motivo principal, liste as causas possíveis no formato 6M (máquina, método, material, mão de obra, medida e meio ambiente), marcando quais têm evidência nos registros e quais são hipótese.
3. Proponha até 5 ações, com a área responsável, o prazo e como medir se funcionou.

Separe sempre o que está nos dados do que é suposição.

[cole o registro aqui]`,
  },
  {
    id: "roteiro",
    titulo: "Revisar um roteiro de fabricação",
    quando: "Quando o tempo padrão de um item não bate com o que a fábrica faz.",
    colar: "O roteiro cadastrado (operações, centros, setup e ciclo padrão) e os tempos reais apontados nas últimas ordens do item.",
    texto: `Compare o roteiro cadastrado do item [código] com os tempos reais das últimas [10] ordens.
Roteiro cadastrado: [cole operação, centro, setup e ciclo padrão]
Tempos apontados: [cole ordem, operação, setup real, ciclo real e quantidade]

Para cada operação, mostre o tempo padrão, a mediana real e a diferença em %. Aponte as operações em que a diferença passa de [15]% e diga se parece erro de cadastro, erro de apontamento ou mudança de processo. Diga quantas ordens sustentam cada conclusão e não sugira trocar o padrão com menos de [5] ordens.`,
  },
  {
    id: "material",
    titulo: "Checar faltas de material da semana",
    quando: "Antes de liberar as ordens da semana para a fábrica.",
    colar: "A necessidade de material das ordens da semana (ordem, componente, quantidade) e o saldo e as entradas previstas de cada componente.",
    texto: `Cruze a necessidade de material das ordens da semana com o saldo e as entradas previstas.
Necessidade por ordem: [cole]
Saldo atual e entradas previstas, com data: [cole]

Liste os componentes que vão faltar, em que dia e quais ordens eles travam. Para cada falta, diga a quantidade e a data mínima em que o material precisa chegar. Ordene pelo impacto nas ordens com entrega mais próxima. Se algum saldo parecer inconsistente (negativo, por exemplo), avise em vez de seguir com a conta.`,
  },
  {
    id: "diretoria",
    titulo: "Resumo da semana para a diretoria",
    quando: "Sexta à tarde, para o número da semana chegar antes da segunda.",
    colar: "Programado x realizado, entregas no prazo, principais paradas e atrasos da semana.",
    texto: `Escreva o resumo semanal do PCP para a diretoria, em no máximo 10 linhas, com os dados da semana abaixo.

Estrutura:
1. Entregas no prazo (% e número de pedidos).
2. Programado x realizado.
3. As 2 maiores causas de perda.
4. Riscos para a próxima semana.
5. Uma decisão que a diretoria precisa tomar, se houver.

Comece pela exceção, não pelo que correu bem. Use os números exatamente como foram colados, sem arredondar nem completar.

[cole os dados aqui]`,
  },
];

/** O kit inteiro em texto, para baixar como .txt. */
export function textoDoKit(): string {
  const blocos = PROMPTS.map(
    (p, i) => `${i + 1}. ${p.titulo}\nQuando usar: ${p.quando}\nCole junto: ${p.colar}\n\n${p.texto}`,
  );
  return [
    "Kit de prompts de PCP · Origami Lab",
    "https://www.origamilab.com.br/kit-da-fabrica/ia-para-pcp",
    "",
    AVISO_DOS_PROMPTS,
    "",
    "Troque o que está entre [colchetes] pelo dado da sua empresa.",
    "",
    ...blocos.flatMap((b) => [b, "", "------------------------------------------------------------", ""]),
  ].join("\n");
}
