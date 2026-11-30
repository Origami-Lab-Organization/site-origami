/* Curva ABC de estoque: funções puras, testadas em curva-abc.test.ts.

   Método (o mesmo explicado na página /kit-da-fabrica/curva-abc-de-estoque):
   - valor de consumo = consumo no período × custo unitário
   - ordena do maior para o menor valor e acumula o percentual sobre o total
   - classe pelo acumulado ANTES do item: abaixo do corte A é A, abaixo do
     corte B é B, o resto é C. Assim o item que cruza o corte entra na classe
     de cima, e um item que sozinho passa de 80% ainda é A. Sem consumo é C.
   - capital em estoque = saldo × custo
   - sem giro = saldo > 0 e consumo zero no período (capital parado)
   - cobertura (meses) = saldo ÷ (consumo ÷ meses do período)
   - excesso = a parte do saldo acima da cobertura máxima, em reais
   - custo de carregar o parado = capital parado × taxa anual da empresa
   - giro anualizado = valor de consumo em 12 meses ÷ capital em estoque
     (o saldo atual faz as vezes do estoque médio) */

import type { ItemDeEstoque } from "./curva-abc-leitura";

export type Classe = "A" | "B" | "C";
export const CLASSES: Classe[] = ["A", "B", "C"];

export type Parametros = {
  /** % acumulado do valor que fecha a classe A. */
  corteA: number;
  /** % acumulado do valor que fecha a classe B. */
  corteB: number;
  /** Meses cobertos pelo consumo da planilha. */
  meses: number;
  /** Acima desta cobertura, o saldo é excesso. */
  coberturaMaxMeses: number;
  /** % ao ano: custo de capital ou de oportunidade que a empresa usa. */
  taxaAnual: number;
};

export const PARAMETROS_PADRAO: Parametros = { corteA: 80, corteB: 95, meses: 12, coberturaMaxMeses: 6, taxaAnual: 12 };

export type ItemClassificado = ItemDeEstoque & {
  posicao: number;
  valorConsumo: number;
  /** % do valor total de consumo. */
  participacao: number;
  /** % acumulado até este item, inclusive. */
  acumulado: number;
  classe: Classe;
  capital: number | null;
  /** null sem saldo informado ou sem consumo. */
  coberturaMeses: number | null;
  semGiro: boolean;
  /** Reais acima da cobertura máxima (0 quando não há excesso). */
  capitalExcesso: number;
};

export type ResumoDaClasse = { classe: Classe; itens: number; pctItens: number; valor: number; pctValor: number; capital: number };

export type Estoque = {
  capitalTotal: number;
  semGiro: { itens: number; capital: number };
  excesso: { itens: number; capital: number };
  custoAnualParado: number;
  /** Vezes por ano; null quando não há capital em estoque. */
  giroAnual: number | null;
  /** Meses de consumo que o estoque atual cobre; null sem consumo. */
  coberturaMeses: number | null;
};

export type ResultadoAbc =
  | { ok: true; itens: ItemClassificado[]; classes: ResumoDaClasse[]; totalValor: number; estoque: Estoque | null }
  | { ok: false; problema: string };

function finito(v: number): number {
  return Number.isFinite(v) ? v : 0;
}

export function problemaDosParametros(p: Parametros): string | null {
  if (!(p.corteA > 0 && p.corteA < 100)) return "O corte da classe A precisa ficar entre 0% e 100%.";
  if (!(p.corteB > p.corteA && p.corteB <= 100)) return "O corte da classe B precisa ser maior que o da A e no máximo 100%.";
  if (!(p.meses > 0)) return "Informe quantos meses de consumo a planilha cobre.";
  return null;
}

export function classificar(acumuladoAntes: number, valor: number, p: Pick<Parametros, "corteA" | "corteB">): Classe {
  if (valor <= 0) return "C";
  if (acumuladoAntes < p.corteA) return "A";
  if (acumuladoAntes < p.corteB) return "B";
  return "C";
}

function cobertura(item: ItemDeEstoque, meses: number): number | null {
  if (item.saldo === null || item.consumo <= 0) return null;
  return item.saldo / (item.consumo / meses);
}

function excessoEmReais(item: ItemDeEstoque, p: Parametros): number {
  if (item.saldo === null || item.consumo <= 0) return 0;
  const limite = (item.consumo / p.meses) * Math.max(0, p.coberturaMaxMeses);
  return Math.max(0, item.saldo - limite) * item.custo;
}

/** Maior valor primeiro; empate pelo capital parado e depois pelo código, para o resultado não mudar de uma conta para outra. */
function ordenar(itens: ItemDeEstoque[]): ItemDeEstoque[] {
  const valor = (i: ItemDeEstoque) => i.consumo * i.custo;
  const capital = (i: ItemDeEstoque) => (i.saldo ?? 0) * i.custo;
  return [...itens].sort((a, b) => valor(b) - valor(a) || capital(b) - capital(a) || a.codigo.localeCompare(b.codigo, "pt-BR"));
}

function classificarTodos(itens: ItemDeEstoque[], total: number, p: Parametros): ItemClassificado[] {
  let acumulado = 0;
  return ordenar(itens).map((item, i) => {
    const valorConsumo = item.consumo * item.custo;
    const participacao = (valorConsumo / total) * 100;
    const classe = classificar(acumulado, valorConsumo, p);
    acumulado += participacao;
    return {
      ...item,
      posicao: i + 1,
      valorConsumo,
      participacao,
      acumulado: Math.min(100, acumulado),
      classe,
      capital: item.saldo === null ? null : item.saldo * item.custo,
      coberturaMeses: cobertura(item, p.meses),
      semGiro: item.saldo !== null && item.saldo > 0 && item.consumo === 0,
      capitalExcesso: excessoEmReais(item, p),
    };
  });
}

export function resumirClasses(itens: ItemClassificado[], total: number): ResumoDaClasse[] {
  return CLASSES.map((classe) => {
    const daClasse = itens.filter((i) => i.classe === classe);
    const valor = daClasse.reduce((s, i) => s + i.valorConsumo, 0);
    return {
      classe,
      itens: daClasse.length,
      pctItens: (daClasse.length / itens.length) * 100,
      valor,
      pctValor: (valor / total) * 100,
      capital: daClasse.reduce((s, i) => s + (i.capital ?? 0), 0),
    };
  });
}

export function resumirEstoque(itens: ItemClassificado[], total: number, p: Parametros): Estoque | null {
  if (!itens.some((i) => i.capital !== null)) return null;
  const capitalTotal = itens.reduce((s, i) => s + (i.capital ?? 0), 0);
  const parados = itens.filter((i) => i.semGiro);
  const capitalParado = parados.reduce((s, i) => s + (i.capital ?? 0), 0);
  const emExcesso = itens.filter((i) => i.capitalExcesso > 0);
  const consumoMensal = total / p.meses;
  return {
    capitalTotal,
    semGiro: { itens: parados.length, capital: capitalParado },
    excesso: { itens: emExcesso.length, capital: emExcesso.reduce((s, i) => s + i.capitalExcesso, 0) },
    custoAnualParado: capitalParado * (Math.max(0, finito(p.taxaAnual)) / 100),
    giroAnual: capitalTotal > 0 ? (consumoMensal * 12) / capitalTotal : null,
    coberturaMeses: consumoMensal > 0 ? capitalTotal / consumoMensal : null,
  };
}

export function calcularCurvaAbc(itens: ItemDeEstoque[], p: Parametros): ResultadoAbc {
  const problema = problemaDosParametros(p);
  if (problema) return { ok: false, problema };
  if (!itens.length) return { ok: false, problema: "Nenhuma linha com consumo e custo válidos. Confira as colunas escolhidas abaixo da planilha." };
  const totalValor = itens.reduce((s, i) => s + i.consumo * i.custo, 0);
  if (!(totalValor > 0)) return { ok: false, problema: "Nenhum item teve consumo no período: sem consumo não há curva ABC." };
  const classificados = classificarTodos(itens, totalValor, p);
  return { ok: true, itens: classificados, classes: resumirClasses(classificados, totalValor), totalValor, estoque: resumirEstoque(classificados, totalValor, p) };
}

/* Faixas para a medição: o valor exato e os itens não saem do navegador. */

export function faixaDeItens(n: number): string {
  if (n < 100) return "ate-100";
  if (n < 1000) return "100-1000";
  if (n < 5000) return "1000-5000";
  return "5000+";
}

export function faixaDeValor(reais: number): string {
  if (reais <= 0) return "zero";
  if (reais < 50_000) return "ate-50mil";
  if (reais < 250_000) return "50-250mil";
  if (reais < 1_000_000) return "250mil-1mi";
  return "1mi+";
}

export function faixaDePercentual(pct: number): string {
  if (pct < 10) return "ate-10";
  if (pct < 20) return "10-20";
  if (pct < 30) return "20-30";
  return "30+";
}
