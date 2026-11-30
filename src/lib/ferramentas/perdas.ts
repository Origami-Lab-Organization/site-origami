/* Perdas de produção em reais, pelas 6 grandes perdas do TPM (Nakajima,
   Introduction to TPM, Productivity Press, 1988). Funções puras, testadas em
   perdas.test.ts. Método (o mesmo explicado na página):

   Tempo (custo da hora planejada × horas perdidas):
   - quebras e falhas, setup e ajustes        → horas informadas
   - pequenas paradas                          → horas informadas
   - velocidade reduzida                       → tempo líquido × (1 − velocidade real/ideal),
     com tempo líquido = planejadas − quebras − setup − pequenas paradas
   Peças (custo por peça):
   - defeitos no processo = refugadas × custo da peça refugada + retrabalhadas × custo do retrabalho
   - perdas de partida    = peças perdidas na partida × custo da peça refugada
   Margem perdida (opcional, outra natureza: custo de oportunidade, só se a
   linha vende tudo o que produz) = (horas perdidas × peças por hora +
   peças refugadas e de partida) × margem de contribuição por peça. */

export type Valor = number | "";

export type EntradasPerdas = {
  /** Horas planejadas de produção no mês (sem refeição e paradas programadas). */
  horasPlanejadas: Valor;
  /** Custo de manter a linha por hora planejada: máquina, energia, operador. */
  custoHora: Valor;
  quebrasH: Valor;
  setupH: Valor;
  pequenasParadasH: Valor;
  /** Velocidade real em % da ideal, sem contar as pequenas paradas. Vazio = 100%. */
  velocidadePct: Valor;
  /** Opcional: só para o índice de refugo e de retrabalho. */
  pecasProduzidas: Valor;
  /** Refugo em produção estável, sem as peças da partida. */
  pecasRefugadas: Valor;
  pecasRetrabalhadas: Valor;
  /** Peças perdidas na partida da linha e no ajuste depois de setup. */
  pecasPartida: Valor;
  /** Material e processo até o defeito, por peça refugada. */
  custoPecaRefugada: Valor;
  custoRetrabalhoPeca: Valor;
  incluirMargem: boolean;
  margemPorPeca: Valor;
  /** Peças por hora no ritmo ideal. */
  pecasPorHora: Valor;
};

export type ChaveDaPerda = "quebras" | "setup" | "pequenasParadas" | "velocidade" | "defeitos" | "partida";

export type Componente = "Disponibilidade" | "Desempenho" | "Qualidade";

export type Perda = {
  chave: ChaveDaPerda;
  rotulo: string;
  /** Onde a perda aparece no OEE. */
  componente: Componente;
  /** Horas perdidas (perdas de tempo); null nas perdas por peça. */
  horas: number | null;
  /** Peças perdidas (perdas por peça); null nas perdas de tempo. */
  pecas: number | null;
  reais: number;
};

export type MargemPerdida = { pecas: number; mes: number; ano: number };

export type ResultadoPerdas =
  | {
      ok: true;
      perdas: Perda[];
      /** Custo das 6 perdas no mês, sem a margem. */
      totalMes: number;
      totalAno: number;
      horasPerdidas: number;
      /** Parte do tempo planejado perdida em paradas e velocidade (0,25 = 25%). */
      tempoPerdido: number;
      maiorPerda: ChaveDaPerda;
      /** Refugadas + partida ÷ produzidas; null sem peças produzidas. */
      indiceRefugo: number | null;
      indiceRetrabalho: number | null;
      margem: MargemPerdida | null;
    }
  | { ok: false; problema: string };

export const ROTULOS: Record<ChaveDaPerda, string> = {
  quebras: "Quebras e falhas",
  setup: "Setup e ajustes",
  pequenasParadas: "Pequenas paradas",
  velocidade: "Velocidade reduzida",
  defeitos: "Refugo e retrabalho",
  partida: "Perdas de partida",
};

const COMPONENTES: Record<ChaveDaPerda, Componente> = {
  quebras: "Disponibilidade",
  setup: "Disponibilidade",
  pequenasParadas: "Desempenho",
  velocidade: "Desempenho",
  defeitos: "Qualidade",
  partida: "Qualidade",
};

/** Exemplo ilustrativo: uma linha em dois turnos, 22 dias no mês. */
export const EXEMPLO: EntradasPerdas = {
  horasPlanejadas: 352,
  custoHora: 180,
  quebrasH: 18,
  setupH: 26,
  pequenasParadasH: 12,
  velocidadePct: 90,
  pecasProduzidas: 37_000,
  pecasRefugadas: 900,
  pecasRetrabalhadas: 600,
  pecasPartida: 300,
  custoPecaRefugada: 14,
  custoRetrabalhoPeca: 5,
  incluirMargem: false,
  margemPorPeca: 9,
  pecasPorHora: 140,
};

export const PROBLEMAS = {
  planejadas: "Informe as horas planejadas de produção no mês.",
  custo: "Informe o custo da hora da linha. Se não souber, a calculadora de custo hora-máquina ajuda.",
  paradas: "Quebras, setup e pequenas paradas somam mais que as horas planejadas. Confira os números do mês.",
  velocidade: "A velocidade real precisa ficar entre 1% e 100% da ideal. Acima de 100%, o ritmo ideal informado está baixo demais.",
} as const;

function n(v: Valor): number {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
}

function velocidade(e: EntradasPerdas): number {
  return e.velocidadePct === "" ? 1 : e.velocidadePct / 100;
}

export function problemaDasEntradas(e: EntradasPerdas): string | null {
  if (!n(e.horasPlanejadas)) return PROBLEMAS.planejadas;
  if (e.custoHora === "" || !Number.isFinite(e.custoHora) || e.custoHora < 0) return PROBLEMAS.custo;
  if (n(e.quebrasH) + n(e.setupH) + n(e.pequenasParadasH) > n(e.horasPlanejadas)) return PROBLEMAS.paradas;
  const v = velocidade(e);
  if (!Number.isFinite(v) || v <= 0 || v > 1) return PROBLEMAS.velocidade;
  return null;
}

/** Horas perdidas em cada perda de tempo. A velocidade incide só sobre o tempo líquido. */
export function horasPerdidas(e: EntradasPerdas): Record<"quebras" | "setup" | "pequenasParadas" | "velocidade", number> {
  const quebras = n(e.quebrasH);
  const setup = n(e.setupH);
  const pequenasParadas = n(e.pequenasParadasH);
  const liquido = Math.max(0, n(e.horasPlanejadas) - quebras - setup - pequenasParadas);
  return { quebras, setup, pequenasParadas, velocidade: liquido * (1 - velocidade(e)) };
}

function perdaDeTempo(chave: ChaveDaPerda, horas: number, custoHora: number): Perda {
  return { chave, rotulo: ROTULOS[chave], componente: COMPONENTES[chave], horas, pecas: null, reais: horas * custoHora };
}

function perdaDePecas(chave: ChaveDaPerda, pecas: number, reais: number): Perda {
  return { chave, rotulo: ROTULOS[chave], componente: COMPONENTES[chave], horas: null, pecas, reais };
}

export function montarPerdas(e: EntradasPerdas): Perda[] {
  const h = horasPerdidas(e);
  const custo = n(e.custoHora);
  const refugadas = n(e.pecasRefugadas);
  const retrabalhadas = n(e.pecasRetrabalhadas);
  const partida = n(e.pecasPartida);
  return [
    perdaDeTempo("quebras", h.quebras, custo),
    perdaDeTempo("setup", h.setup, custo),
    perdaDeTempo("pequenasParadas", h.pequenasParadas, custo),
    perdaDeTempo("velocidade", h.velocidade, custo),
    perdaDePecas("defeitos", refugadas + retrabalhadas, refugadas * n(e.custoPecaRefugada) + retrabalhadas * n(e.custoRetrabalhoPeca)),
    perdaDePecas("partida", partida, partida * n(e.custoPecaRefugada)),
  ];
}

/** A maior perda em reais; no empate, a que vem primeiro na lista. */
export function maiorPerda(perdas: Perda[]): ChaveDaPerda {
  return perdas.reduce((maior, p) => (p.reais > maior.reais ? p : maior), perdas[0]).chave;
}

export function indices(e: EntradasPerdas): { refugo: number | null; retrabalho: number | null } {
  const produzidas = n(e.pecasProduzidas);
  if (!produzidas) return { refugo: null, retrabalho: null };
  return { refugo: (n(e.pecasRefugadas) + n(e.pecasPartida)) / produzidas, retrabalho: n(e.pecasRetrabalhadas) / produzidas };
}

/** Margem que deixou de entrar: só faz sentido quando a linha vende tudo o que produz. */
export function margemPerdida(e: EntradasPerdas, horas: number): MargemPerdida | null {
  if (!e.incluirMargem || !n(e.margemPorPeca)) return null;
  const pecas = horas * n(e.pecasPorHora) + n(e.pecasRefugadas) + n(e.pecasPartida);
  const mes = pecas * n(e.margemPorPeca);
  return { pecas, mes, ano: mes * 12 };
}

export function calcularPerdas(e: EntradasPerdas): ResultadoPerdas {
  const problema = problemaDasEntradas(e);
  if (problema) return { ok: false, problema };
  const perdas = montarPerdas(e);
  const totalMes = perdas.reduce((s, p) => s + p.reais, 0);
  const horas = perdas.reduce((s, p) => s + (p.horas ?? 0), 0);
  const { refugo, retrabalho } = indices(e);
  return {
    ok: true,
    perdas,
    totalMes,
    totalAno: totalMes * 12,
    horasPerdidas: horas,
    tempoPerdido: horas / n(e.horasPlanejadas),
    maiorPerda: maiorPerda(perdas),
    indiceRefugo: refugo,
    indiceRetrabalho: retrabalho,
    margem: margemPerdida(e, horas),
  };
}

/** Faixa da perda mensal para a medição (o valor exato não sai do navegador). */
export function faixaDaPerda(totalMes: number): string {
  if (totalMes < 10_000) return "ate-10mil";
  if (totalMes < 50_000) return "10-50mil";
  if (totalMes < 200_000) return "50-200mil";
  if (totalMes < 1_000_000) return "200mil-1mi";
  return "1mi+";
}

export function faixaDoTempoPerdido(fracao: number): string {
  if (fracao < 0.1) return "ate-10";
  if (fracao < 0.2) return "10-20";
  if (fracao < 0.35) return "20-35";
  return "35+";
}
