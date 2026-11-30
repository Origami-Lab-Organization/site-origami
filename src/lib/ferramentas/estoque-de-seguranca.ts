/* Estoque de segurança e ponto de pedido de um item. Funções puras, testadas
   em estoque-de-seguranca.test.ts.

   Modelo (demanda aproximadamente normal, dias na mesma contagem do consumo):
   - d   = consumo médio por dia;  σd  = desvio padrão do consumo diário
   - LT  = prazo de reposição em dias;  σLT = desvio padrão do prazo, em dias
   - z   = inverso da normal padrão no nível de serviço (chance de não faltar no ciclo)
   - ES  = z × √(LT × σd² + d² × σLT²)    (sem variação de prazo: z × σd × √LT)
   - PP  = d × LT + ES
   - Emáx = ES + lote;  Emédio ≈ ES + lote ÷ 2
   Consumo mensal vira diário dividindo a média pelos dias de consumo do mês e
   o desvio pela raiz desses dias (dias independentes entre si). */

export type Valor = number | "";

/** Como a pessoa informa o consumo. */
export type ModoDoConsumo = "dia" | "mes" | "historico";

export type EntradaEstoqueDeSeguranca = {
  modo: ModoDoConsumo;
  /** Média do consumo, por dia ou por mês conforme o modo (ignorado no histórico). */
  consumoMedio: Valor;
  /** Desvio padrão do consumo, na mesma base da média (ignorado no histórico). */
  desvio: Valor;
  /** Consumos mensais colados: um por linha, ou separados por espaço ou ponto e vírgula. */
  historico: string;
  /** Dias de consumo num mês (para converter mês em dia). */
  diasDeConsumo: Valor;
  prazoDias: Valor;
  /** Desvio padrão do prazo do fornecedor, em dias. Vazio ou zero: prazo fixo. */
  desvioPrazoDias: Valor;
  /** Nível de serviço, entre 0 e 1 (0,95 = 95%). */
  nivel: number;
  /** Opcionais: lote de compra, custo unitário e custo anual de manter estoque (% do valor). */
  lote: Valor;
  custoUnitario: Valor;
  taxaAnual: Valor;
};

export const NIVEIS = [0.9, 0.95, 0.975, 0.98, 0.99, 0.995, 0.999] as const;

export const EXEMPLO: EntradaEstoqueDeSeguranca = {
  modo: "dia",
  consumoMedio: 20,
  desvio: 6,
  historico: "",
  diasDeConsumo: 22,
  prazoDias: 10,
  desvioPrazoDias: 2,
  nivel: 0.95,
  lote: 400,
  custoUnitario: 35,
  taxaAnual: 25,
};

export const MIN_MESES = 6;
export const MAX_MESES = 24;

export const PROBLEMAS = {
  consumo: "Informe o consumo médio, maior que zero.",
  desvio: "O desvio padrão do consumo não pode ser negativo.",
  dias: "Informe quantos dias por mês o item é consumido (22 em dias úteis, 30 se a fábrica consome todo dia).",
  poucos: `Cole de ${MIN_MESES} a ${MAX_MESES} consumos mensais, um por linha.`,
  muitos: `Use no máximo ${MAX_MESES} meses: histórico longo demais mistura realidades diferentes.`,
  invalido: "Há valores que não são números no histórico. Use um consumo por linha, só com dígitos.",
  negativo: "O histórico tem consumo negativo. Confira devoluções e estornos antes de colar.",
  zerado: "A média do histórico deu zero: não há consumo para proteger.",
  prazo: "Informe o prazo de reposição do fornecedor, em dias, maior que zero.",
  desvioPrazo: "A variação do prazo não pode ser negativa.",
  nivel: "Escolha um nível de serviço entre 50% e 99,99%.",
} as const;

/* ------------------------------------------------ inverso da normal padrão */

/* Aproximação de Peter J. Acklam (erro relativo < 1,15 × 10⁻⁹), a mesma ordem
   de precisão do INV.NORMP.N do Excel para os níveis usados em estoque. */
const A = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
const B = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1, 1];
const C = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
const D = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416, 1];
const P_BAIXO = 0.02425;

function horner(coeficientes: number[], x: number): number {
  return coeficientes.reduce((acc, c) => acc * x + c, 0);
}

function cauda(p: number): number {
  const q = Math.sqrt(-2 * Math.log(p));
  return horner(C, q) / horner(D, q);
}

/** z tal que P(Z ≤ z) = p, para 0 < p < 1. */
export function zDoNivel(p: number): number {
  if (!(p > 0 && p < 1)) return Number.NaN;
  if (p < P_BAIXO) return cauda(p);
  if (p > 1 - P_BAIXO) return -cauda(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return (horner(A, r) * q) / horner(B, r);
}

/* ------------------------------------------------------- histórico colado */

/** Número em pt-BR ("1.234,5") ou com ponto decimal ("1234.5"). NaN se não for número. */
export function lerNumero(token: string): number {
  const t = token.trim().replace(/,$/, "");
  if (!t) return Number.NaN;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, "").replace(",", "."));
  if (!/^-?[\d.,]+$/.test(t)) return Number.NaN;
  return Number(t.replace(",", "."));
}

export function lerHistorico(texto: string): { valores: number[]; invalidos: number } {
  const tokens = texto.split(/[\s;]+/).filter(Boolean);
  const lidos = tokens.map(lerNumero);
  return { valores: lidos.filter(Number.isFinite), invalidos: lidos.filter((v) => !Number.isFinite(v)).length };
}

export function media(valores: number[]): number {
  return valores.length ? valores.reduce((s, v) => s + v, 0) / valores.length : 0;
}

/** Desvio padrão amostral (n − 1), o mesmo do DESVPAD.A do Excel. */
export function desvioAmostral(valores: number[]): number {
  if (valores.length < 2) return 0;
  const m = media(valores);
  return Math.sqrt(valores.reduce((s, v) => s + (v - m) ** 2, 0) / (valores.length - 1));
}

export type ResumoDoHistorico = { meses: number; mediaMensal: number; desvioMensal: number; maximoMensal: number; variacao: number };

function problemaDoHistorico(valores: number[], invalidos: number): string | null {
  if (invalidos) return PROBLEMAS.invalido;
  if (valores.length < MIN_MESES) return PROBLEMAS.poucos;
  if (valores.length > MAX_MESES) return PROBLEMAS.muitos;
  if (valores.some((v) => v < 0)) return PROBLEMAS.negativo;
  return media(valores) > 0 ? null : PROBLEMAS.zerado;
}

export function resumirHistorico(texto: string): { ok: true; resumo: ResumoDoHistorico } | { ok: false; problema: string } {
  const { valores, invalidos } = lerHistorico(texto);
  const problema = problemaDoHistorico(valores, invalidos);
  if (problema) return { ok: false, problema };
  const mediaMensal = media(valores);
  const desvioMensal = desvioAmostral(valores);
  return {
    ok: true,
    resumo: { meses: valores.length, mediaMensal, desvioMensal, maximoMensal: Math.max(...valores), variacao: desvioMensal / mediaMensal },
  };
}

/* ------------------------------------------------------ consumo por dia */

function num(v: Valor): number {
  return v === "" ? Number.NaN : Number(v);
}

/** Vazio ou inválido vira 0 (campos opcionais). */
function opcional(v: Valor): number {
  const n = num(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

type Consumo = { ok: true; dia: number; desvioDia: number; historico: ResumoDoHistorico | null } | { ok: false; problema: string };

function porDia(mediaBase: number, desvioBase: number, dias: number): { dia: number; desvioDia: number } {
  return { dia: mediaBase / dias, desvioDia: desvioBase / Math.sqrt(dias) };
}

function consumoInformado(e: EntradaEstoqueDeSeguranca, dias: number): Consumo {
  const m = num(e.consumoMedio);
  const s = e.desvio === "" ? 0 : num(e.desvio);
  if (!(m > 0)) return { ok: false, problema: PROBLEMAS.consumo };
  if (!(s >= 0)) return { ok: false, problema: PROBLEMAS.desvio };
  if (e.modo === "dia") return { ok: true, dia: m, desvioDia: s, historico: null };
  return { ok: true, ...porDia(m, s, dias), historico: null };
}

export function consumoDiario(e: EntradaEstoqueDeSeguranca): Consumo {
  const dias = num(e.diasDeConsumo);
  if (e.modo !== "dia" && !(dias > 0 && dias <= 31)) return { ok: false, problema: PROBLEMAS.dias };
  if (e.modo !== "historico") return consumoInformado(e, dias);
  const h = resumirHistorico(e.historico);
  if (!h.ok) return h;
  return { ok: true, ...porDia(h.resumo.mediaMensal, h.resumo.desvioMensal, dias), historico: h.resumo };
}

/* ---------------------------------------------------------------- cálculo */

/** Variância da demanda durante o prazo: parcela do consumo e parcela do prazo. */
export function variancias(dia: number, desvioDia: number, prazo: number, desvioPrazo: number) {
  return { consumo: prazo * desvioDia ** 2, prazo: dia ** 2 * desvioPrazo ** 2 };
}

export function estoqueDeSeguranca(z: number, dia: number, desvioDia: number, prazo: number, desvioPrazo: number): number {
  const v = variancias(dia, desvioDia, prazo, desvioPrazo);
  return Math.max(0, z * Math.sqrt(v.consumo + v.prazo));
}

export type LinhaPorNivel = { nivel: number; z: number; es: number; valor: number | null; custoAnual: number | null };

export type Financeiro = { valor: number; custoAnual: number | null };

export type ResultadoEstoqueDeSeguranca =
  | {
      ok: true;
      dia: number;
      desvioDia: number;
      z: number;
      desvioNoPrazo: number;
      consumoNoPrazo: number;
      es: number;
      pontoDePedido: number;
      /** Dias de consumo médio que o estoque de segurança cobre. */
      coberturaDias: number;
      /** Fração da variância que vem da variação do prazo (0 a 1). */
      pesoDoPrazo: number;
      estoqueMaximo: number | null;
      estoqueMedio: number | null;
      financeiro: Financeiro | null;
      porNivel: LinhaPorNivel[];
      historico: ResumoDoHistorico | null;
      /** ES pelo método "consumo máximo − consumo médio" × prazo (só com histórico). */
      esMetodoSimples: number | null;
    }
  | { ok: false; problema: string };

function problemaDoPrazo(prazo: number, desvioPrazo: number, nivel: number): string | null {
  if (!(prazo > 0)) return PROBLEMAS.prazo;
  if (!(desvioPrazo >= 0)) return PROBLEMAS.desvioPrazo;
  if (!(nivel >= 0.5 && nivel < 1)) return PROBLEMAS.nivel;
  return null;
}

function financeiro(es: number, custoUnitario: number, taxaAnual: number): Financeiro | null {
  if (!custoUnitario) return null;
  const valor = es * custoUnitario;
  return { valor, custoAnual: taxaAnual ? (valor * taxaAnual) / 100 : null };
}

function tabelaPorNivel(c: { dia: number; desvioDia: number }, prazo: number, desvioPrazo: number, custoUnitario: number, taxaAnual: number): LinhaPorNivel[] {
  return NIVEIS.map((nivel) => {
    const z = zDoNivel(nivel);
    const es = estoqueDeSeguranca(z, c.dia, c.desvioDia, prazo, desvioPrazo);
    const f = financeiro(es, custoUnitario, taxaAnual);
    return { nivel, z, es, valor: f?.valor ?? null, custoAnual: f?.custoAnual ?? null };
  });
}

/** O método de livro "(consumo máximo − consumo médio) × prazo", em meses. */
export function esPeloMetodoSimples(h: ResumoDoHistorico | null, prazoDias: number, diasDeConsumo: number): number | null {
  if (!h || !(diasDeConsumo > 0)) return null;
  return (h.maximoMensal - h.mediaMensal) * (prazoDias / diasDeConsumo);
}

type Prazo = { prazo: number; desvioPrazo: number };

function lerPrazo(e: EntradaEstoqueDeSeguranca): Prazo {
  return { prazo: num(e.prazoDias), desvioPrazo: e.desvioPrazoDias === "" ? 0 : num(e.desvioPrazoDias) };
}

function montarResultado(e: EntradaEstoqueDeSeguranca, c: { dia: number; desvioDia: number; historico: ResumoDoHistorico | null }, p: Prazo): ResultadoEstoqueDeSeguranca {
  const z = zDoNivel(e.nivel);
  const v = variancias(c.dia, c.desvioDia, p.prazo, p.desvioPrazo);
  const es = estoqueDeSeguranca(z, c.dia, c.desvioDia, p.prazo, p.desvioPrazo);
  const lote = opcional(e.lote);
  const [custoUnitario, taxaAnual] = [opcional(e.custoUnitario), opcional(e.taxaAnual)];
  return {
    ok: true,
    dia: c.dia,
    desvioDia: c.desvioDia,
    z,
    desvioNoPrazo: Math.sqrt(v.consumo + v.prazo),
    consumoNoPrazo: c.dia * p.prazo,
    es,
    pontoDePedido: c.dia * p.prazo + es,
    coberturaDias: es / c.dia,
    pesoDoPrazo: v.consumo + v.prazo > 0 ? v.prazo / (v.consumo + v.prazo) : 0,
    estoqueMaximo: lote ? es + lote : null,
    estoqueMedio: lote ? es + lote / 2 : null,
    financeiro: financeiro(es, custoUnitario, taxaAnual),
    porNivel: tabelaPorNivel(c, p.prazo, p.desvioPrazo, custoUnitario, taxaAnual),
    historico: c.historico,
    esMetodoSimples: esPeloMetodoSimples(c.historico, p.prazo, num(e.diasDeConsumo)),
  };
}

export function calcularEstoqueDeSeguranca(e: EntradaEstoqueDeSeguranca): ResultadoEstoqueDeSeguranca {
  const consumo = consumoDiario(e);
  if (!consumo.ok) return consumo;
  const p = lerPrazo(e);
  const problema = problemaDoPrazo(p.prazo, p.desvioPrazo, e.nivel);
  if (problema) return { ok: false, problema };
  return montarResultado(e, consumo, p);
}

/** Unidades para comprar e guardar: sempre para cima (não existe meia peça na prateleira). */
export function arredondar(quantidade: number): number {
  return Math.ceil(quantidade - 1e-9);
}

/* ------------------------------------------------ faixas para a medição */

export function faixaDaCobertura(dias: number): string {
  if (dias < 2) return "ate-2-dias";
  if (dias < 5) return "2-5-dias";
  if (dias < 10) return "5-10-dias";
  if (dias < 20) return "10-20-dias";
  return "20-dias+";
}

export function faixaDoPesoDoPrazo(peso: number): string {
  if (peso < 0.25) return "ate-25";
  if (peso < 0.5) return "25-50";
  if (peso < 0.75) return "50-75";
  return "75+";
}
