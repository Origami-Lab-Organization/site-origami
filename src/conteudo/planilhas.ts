/* Planilhas modelo oferecidas nos guias. O arquivo só sai depois do cadastro
   (nome, e-mail e WhatsApp): a página descreve as abas, o botão de baixar
   aparece com o contato liberado, e a URL do .xlsx não vai para link aberto,
   JSON-LD nem llms.txt. Os arquivos são gerados por scripts/gerar-planilha-*.py.
   O guarda está em planilhas.test.ts. */

export type AbaDaPlanilha = { nome: string; texto: string };

export type Opcao = { valor: string; rotulo: string };

/** Pergunta opcional que ajuda o comercial a entender o tamanho da operação. */
export type PerguntaDeQualificacao = { campo: string; rotulo: string; opcoes: Opcao[] };

export type TextosDoCadastro = {
  /** Antes do contato: o que a pessoa recebe ao deixar o cadastro. */
  titulo: string;
  descricao: string;
  botao: string;
  /** Depois do contato (aqui ou em outra ferramenta): a conversa comercial. */
  tituloLiberado: string;
  descricaoLiberado: string;
  botaoLiberado: string;
  /** Mensagem do WhatsApp quando o envio falha. */
  whatsapp: string;
};

export type PlanilhaDoGuia = {
  /** Slug que identifica a origem do lead e dos eventos de download. */
  ferramenta: string;
  /** Caminho público do .xlsx em /public. */
  arquivo: string;
  nome: string;
  /** Página do guia que oferece a planilha. */
  pagina: string;
  abas: AbaDaPlanilha[];
  /** Primeira orientação depois de baixar. */
  comoComecar: string;
  pergunta: PerguntaDeQualificacao;
  cadastro: TextosDoCadastro;
};

const OBRAS_ATIVAS: PerguntaDeQualificacao = {
  campo: "obras_ativas",
  rotulo: "Obras ou contratos em andamento",
  opcoes: [
    { valor: "1-2", rotulo: "1 ou 2" },
    { valor: "3-10", rotulo: "De 3 a 10" },
    { valor: "11-30", rotulo: "De 11 a 30" },
    { valor: "30+", rotulo: "Mais de 30" },
  ],
};

export const PLANILHAS = {
  boletim: {
    ferramenta: "planilha-boletim-de-medicao",
    arquivo: "/ferramentas/planilha-de-boletim-de-medicao.xlsx",
    nome: "Planilha de boletim de medição",
    pagina: "/boletim-de-medicao",
    abas: [
      { nome: "Contrato", texto: "Dados do contrato e da medição: período, data de corte, versão do boletim, aprovador e nota fiscal." },
      { nome: "Boletim", texto: "As colunas do modelo desta página, com acumulado, saldo, % executado, valor do período e glosa calculados, e alerta quando o saldo fica negativo." },
      { nome: "Glosas", texto: "Cada glosa com valor, motivo, responsável, data de reapresentação e status, e o total ainda pendente." },
      { nome: "Margem", texto: "Valor medido contra custo apropriado por item: a margem do período, durante a obra." },
    ],
    comoComecar: "Comece pela aba Instruções. As linhas marcadas como EXEMPLO mostram o preenchimento e podem ser apagadas.",
    pergunta: OBRAS_ATIVAS,
    cadastro: {
      titulo: "Baixe a planilha de boletim de medição",
      descricao: "Deixe seu nome, e-mail e WhatsApp para baixar o modelo em Excel, com fórmulas, controle de glosas e a aba de margem por item. É grátis.",
      botao: "Liberar a planilha",
      tituloLiberado: "Quer a medição saindo do campo direto para o faturamento?",
      descricaoLiberado: "Conte como a medição chega hoje à nota fiscal. Um especialista avalia com você o que a planilha e o ERP já atendem e onde integração ou software sob medida resolvem.",
      botaoLiberado: "Quero falar sobre meus contratos",
      whatsapp: "Olá! Quero a planilha de boletim de medição do site da Origami Lab.",
    },
  },
  rdo: {
    ferramenta: "planilha-rdo",
    arquivo: "/ferramentas/planilha-de-rdo-diario-de-obra.xlsx",
    nome: "Modelo de RDO em Excel",
    pagina: "/rdo-diario-de-obra",
    abas: [
      { nome: "Cadastros", texto: "Obra, frentes de serviço, funções, equipamentos e itens do contrato, usados como lista nas outras abas." },
      { nome: "RDO do dia", texto: "O relatório do dia para imprimir em A4: clima, efetivo, equipamentos, atividades, ocorrências, paralisações, fotos e assinaturas." },
      { nome: "Quantidades", texto: "As quantidades de cada dia por item do contrato, somadas no período: é o que alimenta o boletim de medição." },
    ],
    comoComecar: "Comece pela aba Instruções e preencha os Cadastros antes do primeiro RDO. As linhas marcadas como EXEMPLO podem ser apagadas.",
    pergunta: OBRAS_ATIVAS,
    cadastro: {
      titulo: "Baixe o modelo de RDO em Excel",
      descricao: "Deixe seu nome, e-mail e WhatsApp para baixar o relatório diário de obra pronto para imprimir, com cadastros e a soma das quantidades para a medição. É grátis.",
      botao: "Liberar o modelo de RDO",
      tituloLiberado: "O que acontece na sua obra chega ao escritório no mesmo dia?",
      descricaoLiberado: "Conte como o RDO é preenchido hoje e para onde ele vai. Um especialista avalia com você onde a planilha basta e onde um registro de campo integrado à medição e ao custo resolve.",
      botaoLiberado: "Quero falar sobre minhas obras",
      whatsapp: "Olá! Quero o modelo de RDO do site da Origami Lab.",
    },
  },
  pcp: {
    ferramenta: "planilha-pcp",
    arquivo: "/ferramentas/planilha-de-pcp.xlsx",
    nome: "Planilha de PCP",
    pagina: "/planejamento-de-producao",
    abas: [
      { nome: "Setores", texto: "Turnos, horas, recursos e eficiência de cada setor: a capacidade real por dia." },
      { nome: "Pedidos", texto: "Todo pedido num lugar só, com canal de entrada, prazo, prioridade, horas por setor, status e motivo do atraso." },
      { nome: "Carga x capacidade", texto: "As próximas 8 semanas por setor, com a ocupação em % e o gargalo de cada semana." },
      { nome: "Sequência", texto: "Os pedidos abertos em ordem de prazo e prioridade, com a folga de cada um." },
      { nome: "Atrasos", texto: "Entrega no prazo e os motivos de atraso, para a reunião de produção discutir causa, não opinião." },
    ],
    comoComecar: "Comece pela aba Instruções e cadastre os Setores antes dos pedidos. Os pedidos marcados como EXEMPLO podem ser apagados.",
    pergunta: {
      campo: "pedidos_por_mes",
      rotulo: "Pedidos novos por mês",
      opcoes: [
        { valor: "ate-30", rotulo: "Até 30" },
        { valor: "31-100", rotulo: "De 31 a 100" },
        { valor: "101-300", rotulo: "De 101 a 300" },
        { valor: "300+", rotulo: "Mais de 300" },
      ],
    },
    cadastro: {
      titulo: "Baixe a planilha de PCP",
      descricao: "Deixe seu nome, e-mail e WhatsApp para baixar a planilha com pedidos num fluxo único, carga contra capacidade por setor, sequência e motivos de atraso. É grátis.",
      botao: "Liberar a planilha de PCP",
      tituloLiberado: "O seu PCP ainda depende de uma pessoa e de uma planilha?",
      descricaoLiberado: "Conte como o pedido vira produção na sua fábrica. Um especialista avalia com você se o módulo do ERP resolve ou onde um sistema de PCP integrado faz diferença.",
      botaoLiberado: "Quero falar sobre o meu PCP",
      whatsapp: "Olá! Quero a planilha de PCP do site da Origami Lab.",
    },
  },
  frota: {
    ferramenta: "planilha-manutencao-de-frota",
    arquivo: "/ferramentas/planilha-de-manutencao-de-frota.xlsx",
    nome: "Planilha de manutenção de frota",
    pagina: "/controle-de-manutencao-de-frota",
    abas: [
      { nome: "Veículos e Plano preventivo", texto: "Cadastro de veículos e máquinas e plano por km, horas ou dias, com status em dia, vence em breve ou vencido." },
      { nome: "Ordens de serviço", texto: "Cada manutenção com causa, peças, custo e dias parado." },
      { nome: "Abastecimento e Pneus", texto: "Consumo calculado por veículo e CPK de cada pneu pelo número de fogo." },
      { nome: "Indicadores", texto: "Custo por km, consumo médio, dias parados e corretivas por veículo." },
    ],
    comoComecar: "Comece pela aba Leia-me. As linhas marcadas como EXEMPLO mostram o preenchimento e podem ser apagadas; os intervalos dos exemplos são fictícios: use os do fabricante e da sua oficina.",
    pergunta: {
      campo: "tamanho_da_frota",
      rotulo: "Veículos e máquinas na frota",
      opcoes: [
        { valor: "ate-10", rotulo: "Até 10" },
        { valor: "11-50", rotulo: "De 11 a 50" },
        { valor: "51-200", rotulo: "De 51 a 200" },
        { valor: "200+", rotulo: "Mais de 200" },
      ],
    },
    cadastro: {
      titulo: "Baixe a planilha de manutenção de frota",
      descricao: "Deixe seu nome, e-mail e WhatsApp para baixar a planilha com plano preventivo, ordens de serviço, abastecimento, pneus e indicadores por veículo. É grátis.",
      botao: "Liberar a planilha",
      tituloLiberado: "Sua frota sabe quanto custa cada quilômetro?",
      descricaoLiberado: "Conte como a manutenção é controlada hoje. Um especialista avalia com você o que a planilha ou o sistema atual já atendem e onde integração ou software sob medida resolvem.",
      botaoLiberado: "Quero falar sobre minha frota",
      whatsapp: "Olá! Quero a planilha de manutenção de frota do site da Origami Lab.",
    },
  },
} satisfies Record<string, PlanilhaDoGuia>;

export type ChaveDaPlanilha = keyof typeof PLANILHAS;

/** Nome do arquivo, sem a pasta: vai no evento de download. */
export function nomeDoArquivo(planilha: PlanilhaDoGuia): string {
  return planilha.arquivo.slice(planilha.arquivo.lastIndexOf("/") + 1);
}
