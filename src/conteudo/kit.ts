/* Kit da Fábrica: área própria do site com as ferramentas do dia a dia de quem
   toca a produção (perdas, estoque, PCP). Fonte única do hub, da navegação do
   Kit e dos cartões "continue no Kit". Página nova do Kit: entra aqui e em
   paginas.ts. */

export const KIT = {
  caminho: "/kit-da-fabrica",
  nome: "Kit da Fábrica",
} as const;

export type TrilhaDoKit = "perdas" | "estoque" | "pcp";

export const TRILHAS: Record<TrilhaDoKit, { nome: string; pergunta: string; texto: string }> = {
  perdas: {
    nome: "Perdas e custo",
    pergunta: "Quanto a fábrica perde, e onde?",
    texto: "Paradas, velocidade, refugo e retrabalho traduzidos em reais, com o custo da hora de máquina por trás.",
  },
  estoque: {
    nome: "Estoque",
    pergunta: "Quanto dinheiro está parado no almoxarifado?",
    texto: "Curva ABC, itens sem giro, estoque de segurança, ponto de pedido e o inventário de fim de ano.",
  },
  pcp: {
    nome: "PCP e IA",
    pergunta: "Onde a IA já ajuda o planejamento?",
    texto: "O que dá para fazer com o dado que o PCP já tem, e os prompts para usar amanhã cedo.",
  },
};

export type FerramentaDoKit = {
  caminho: string;
  trilha: TrilhaDoKit;
  /** Rótulo curto da navegação do Kit. */
  curto: string;
  titulo: string;
  tipo: "Calculadora" | "Raio-X" | "Kit" | "Diagnóstico" | "Guia";
  texto: string;
  /** O que a pessoa recebe ao deixar nome, e-mail e WhatsApp (guias não pedem contato). */
  libera?: string;
  /** Página que já existia fora do Kit (URL na raiz do site); fica fora do menu do Kit. */
  externa?: boolean;
};

export const FERRAMENTAS_DO_KIT: FerramentaDoKit[] = [
  {
    caminho: "/kit-da-fabrica/calculadora-de-perdas-de-producao",
    trilha: "perdas",
    curto: "Perdas em R$",
    titulo: "Calculadora de perdas de produção",
    tipo: "Calculadora",
    texto: "Quanto a fábrica perde por mês em paradas, velocidade, refugo e retrabalho, em reais e por tipo de perda.",
    libera: "Perda por tipo, as 6 grandes perdas e o relatório para a diretoria",
  },
  {
    caminho: "/calculadora-de-oee",
    trilha: "perdas",
    curto: "OEE",
    titulo: "Calculadora de OEE",
    tipo: "Calculadora",
    texto: "Disponibilidade, desempenho e qualidade de uma máquina ou linha, com as perdas em minutos e em peças.",
    libera: "Decomposição do OEE e planilha em Excel",
    externa: true,
  },
  {
    caminho: "/calculadora-custo-hora-maquina",
    trilha: "perdas",
    curto: "Hora-máquina",
    titulo: "Custo hora-máquina",
    tipo: "Calculadora",
    texto: "Depreciação, energia, manutenção e operador numa hora de máquina, e o peso da ociosidade.",
    libera: "Composição do custo e efeito da ociosidade",
    externa: true,
  },
  {
    caminho: "/kit-da-fabrica/curva-abc-de-estoque",
    trilha: "estoque",
    curto: "Curva ABC",
    titulo: "Curva ABC de estoque",
    tipo: "Raio-X",
    texto: "Cole a planilha do ERP e veja a curva ABC, os itens sem giro e quanto dinheiro está parado. A planilha não sai do seu computador.",
    libera: "Lista completa por classe e planilha tratada para baixar",
  },
  {
    caminho: "/kit-da-fabrica/estoque-de-seguranca-e-ponto-de-pedido",
    trilha: "estoque",
    curto: "Estoque de segurança",
    titulo: "Estoque de segurança e ponto de pedido",
    tipo: "Calculadora",
    texto: "Estoque de segurança, ponto de pedido e estoque máximo a partir do consumo, do prazo do fornecedor e do nível de serviço.",
    libera: "Memória de cálculo e comparação por nível de serviço",
  },
  {
    caminho: "/kit-da-fabrica/inventario-de-estoque",
    trilha: "estoque",
    curto: "Inventário",
    titulo: "Inventário de estoque",
    tipo: "Kit",
    texto: "Planilha de contagem com acuracidade, checklist do inventário de fim de ano e plano de inventário rotativo.",
    libera: "Planilha de inventário em Excel e checklist",
  },
  {
    caminho: "/kit-da-fabrica/ia-para-pcp",
    trilha: "pcp",
    curto: "IA no PCP",
    titulo: "IA para PCP",
    tipo: "Diagnóstico",
    texto: "Dez perguntas sobre o seu PCP e os usos de IA que já cabem nele, com o kit de prompts para o dia a dia.",
    libera: "Roteiro por uso de IA e o kit de prompts de PCP",
  },
  {
    caminho: "/planejamento-de-producao",
    trilha: "pcp",
    curto: "Guia de PCP",
    titulo: "Planejamento e controle da produção",
    tipo: "Guia",
    texto: "O PCP que depende de uma pessoa e de uma planilha, o que o módulo do ERP não resolve e o que um sistema de PCP precisa ter.",
    externa: true,
  },
  {
    caminho: "/ia-na-industria",
    trilha: "pcp",
    curto: "IA na indústria",
    titulo: "IA na indústria",
    tipo: "Guia",
    texto: "Onde a IA já ajuda a operação, onde ainda é cedo e o que precisa estar no lugar antes.",
    externa: true,
  },
];

export function ferramentaDoKit(caminho: string): FerramentaDoKit {
  const f = FERRAMENTAS_DO_KIT.find((x) => x.caminho === caminho);
  if (!f) throw new Error(`Ferramenta fora do Kit: ${caminho}`);
  return f;
}

export function ferramentasDaTrilha(trilha: TrilhaDoKit): FerramentaDoKit[] {
  return FERRAMENTAS_DO_KIT.filter((f) => f.trilha === trilha);
}
