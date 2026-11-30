import test from "node:test";
import assert from "node:assert/strict";
import {
  PARAMETROS_PADRAO,
  calcularCurvaAbc,
  classificar,
  faixaDeItens,
  faixaDePercentual,
  faixaDeValor,
  problemaDosParametros,
  type Parametros,
} from "./curva-abc";
import { celulaCsv, gerarCsv } from "./curva-abc-planilha";
import { detectarColunas, extrairItens, lerTabela, type ItemDeEstoque } from "./curva-abc-leitura";
import { EXEMPLO_DE_PLANILHA } from "./curva-abc-exemplo";

const perto = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const item = (codigo: string, consumo: number, custo: number, saldo: number | null = null): ItemDeEstoque => ({ codigo, descricao: "", consumo, custo, saldo });
const com = (extra: Partial<Parametros>): Parametros => ({ ...PARAMETROS_PADRAO, ...extra });

function ok(itens: ItemDeEstoque[], p: Parametros = PARAMETROS_PADRAO) {
  const r = calcularCurvaAbc(itens, p);
  if (!r.ok) throw new Error(r.problema);
  return r;
}

test("classe pelo acumulado antes do item: quem cruza o corte fica na classe de cima", () => {
  const corte = { corteA: 80, corteB: 95 };
  assert.equal(classificar(0, 10, corte), "A");
  assert.equal(classificar(79.9, 10, corte), "A");
  assert.equal(classificar(80, 10, corte), "B");
  assert.equal(classificar(94.9, 10, corte), "B");
  assert.equal(classificar(95, 10, corte), "C");
  assert.equal(classificar(0, 0, corte), "C");
});

test("dez itens: ordem por valor, participação, acumulado e classes", () => {
  const itens = [item("j", 1, 10), item("a", 1, 500), item("b", 1, 200), item("c", 1, 100), item("d", 1, 60), item("e", 1, 50), item("f", 1, 40), item("g", 1, 20), item("h", 1, 15), item("i", 1, 5)];
  const r = ok(itens);
  assert.equal(r.totalValor, 1000);
  assert.deepEqual(r.itens.map((i) => i.codigo), ["a", "b", "c", "d", "e", "f", "g", "h", "j", "i"]);
  assert.deepEqual(r.itens.map((i) => i.classe).join(""), "AAABBBCCCC");
  perto(r.itens[2].acumulado, 80);
  assert.deepEqual(
    r.classes.map((c) => [c.classe, c.itens, c.pctItens, c.pctValor]),
    [
      ["A", 3, 30, 80],
      ["B", 3, 30, 15],
      ["C", 4, 40, 5],
    ],
  );
});

test("um item que sozinho passa do corte A continua sendo A", () => {
  const r = ok([item("x", 1, 900), item("y", 1, 60), item("z", 1, 40)]);
  assert.deepEqual(r.itens.map((i) => i.classe), ["A", "B", "C"]);
});

test("cortes ajustáveis mudam as classes", () => {
  const itens = [item("a", 1, 500), item("b", 1, 300), item("c", 1, 200)];
  assert.deepEqual(ok(itens, com({ corteA: 50, corteB: 80 })).itens.map((i) => i.classe), ["A", "B", "C"]);
  assert.deepEqual(ok(itens, com({ corteA: 90, corteB: 99 })).itens.map((i) => i.classe), ["A", "A", "A"]);
});

test("item sem consumo é C, fica no fim e, com saldo, é capital parado", () => {
  const r = ok([item("parado", 0, 1000, 3), item("gira", 120, 10, 30)]);
  assert.deepEqual(r.itens.map((i) => [i.codigo, i.classe, i.semGiro]), [
    ["gira", "A", false],
    ["parado", "C", true],
  ]);
  assert.equal(r.estoque?.semGiro.itens, 1);
  assert.equal(r.estoque?.semGiro.capital, 3000);
  perto(r.estoque?.custoAnualParado ?? 0, 360);
});

test("cobertura e excesso: só a parte do saldo acima da cobertura máxima", () => {
  /* 120 por ano = 10 por mês; saldo 100 = 10 meses; limite 6 meses = 60; excesso 40 × R$ 5 */
  const r = ok([item("a", 120, 5, 100), item("b", 120, 5, 30)]);
  perto(r.itens.find((i) => i.codigo === "a")?.coberturaMeses ?? 0, 10);
  assert.equal(r.itens.find((i) => i.codigo === "a")?.capitalExcesso, 200);
  assert.equal(r.itens.find((i) => i.codigo === "b")?.capitalExcesso, 0);
  assert.deepEqual(r.estoque?.excesso, { itens: 1, capital: 200 });
  assert.equal(ok([item("a", 120, 5, 100)], com({ coberturaMaxMeses: 12 })).estoque?.excesso.capital, 0);
});

test("período diferente de 12 meses entra na cobertura e no giro", () => {
  /* 60 em 6 meses = 10 por mês; valor 600 em 6 meses = 1.200 por ano; capital 300 */
  const r = ok([item("a", 60, 10, 30)], com({ meses: 6 }));
  perto(r.itens[0].coberturaMeses ?? 0, 3);
  perto(r.estoque?.giroAnual ?? 0, 4);
  perto(r.estoque?.coberturaMeses ?? 0, 3);
});

test("sem coluna de saldo não há bloco de estoque", () => {
  const r = ok([item("a", 10, 10), item("b", 5, 10)]);
  assert.equal(r.estoque, null);
  assert.equal(r.itens[0].capital, null);
  assert.equal(r.itens[0].coberturaMeses, null);
});

test("taxa vazia ou negativa não gera custo de carregar o parado", () => {
  const itens = [item("parado", 0, 100, 10), item("gira", 10, 10, 1)];
  assert.equal(ok(itens, com({ taxaAnual: Number.NaN })).estoque?.custoAnualParado, 0);
  assert.equal(ok(itens, com({ taxaAnual: -5 })).estoque?.custoAnualParado, 0);
});

test("problemas: parâmetros, lista vazia e consumo zerado", () => {
  assert.match(problemaDosParametros(com({ corteA: 0 })) ?? "", /classe A/);
  assert.match(problemaDosParametros(com({ corteB: 70 })) ?? "", /classe B/);
  assert.match(problemaDosParametros(com({ meses: 0 })) ?? "", /meses/);
  assert.equal(problemaDosParametros(PARAMETROS_PADRAO), null);
  assert.equal(calcularCurvaAbc([], PARAMETROS_PADRAO).ok, false);
  const zerado = calcularCurvaAbc([item("a", 0, 10, 5)], PARAMETROS_PADRAO);
  assert.equal(zerado.ok, false);
  if (!zerado.ok) assert.match(zerado.problema, /sem consumo/);
});

test("exemplo: a classe A concentra o valor em poucos itens e há capital parado", () => {
  const t = lerTabela(EXEMPLO_DE_PLANILHA);
  const r = ok(extrairItens(t, detectarColunas(t)).itens);
  const [a, b, c] = r.classes;
  assert.equal(a.itens + b.itens + c.itens, 41);
  assert.ok(a.pctItens < 35 && a.pctValor >= 79, `A: ${a.pctItens}% dos itens, ${a.pctValor}% do valor`);
  assert.equal(r.estoque?.semGiro.itens, 6);
  assert.equal(r.estoque?.semGiro.capital, 86 * 24 + 6800 + 9200 + 4300 * 2 + 1250 * 3 + 32 * 410);
  perto(r.itens.at(-1)?.acumulado ?? 0, 100);
});

test("planilha tratada: BOM, ponto e vírgula, vírgula decimal e cabeçalho", () => {
  const r = ok([item("A-1", 10, 2.5, 4), item("B-2", 0, 1, 3)]);
  const csv = gerarCsv(r.itens);
  assert.ok(csv.startsWith("﻿Posição;Código;Descrição;"));
  const linhas = csv.trim().split("\r\n");
  assert.equal(linhas.length, 3);
  assert.equal(linhas[1], "1;A-1;;10,000;2,5000;25,00;100,000;100,000;A;4,000;10,00;4,8;não;0,00");
  assert.equal(linhas[2], "2;B-2;;0,000;1,0000;0,00;0,000;100,000;C;3,000;3,00;;sim;0,00");
});

test("célula da planilha: aspas quando precisa e sem virar fórmula no Excel", () => {
  assert.equal(celulaCsv("Parafuso"), "Parafuso");
  assert.equal(celulaCsv("Tinta; galão"), '"Tinta; galão"');
  assert.equal(celulaCsv('Barra 2"'), '"Barra 2"""');
  assert.equal(celulaCsv("=HYPERLINK(1)"), "'=HYPERLINK(1)");
  assert.equal(celulaCsv("-10"), "'-10");
});

test("faixas da medição", () => {
  assert.equal(faixaDeItens(41), "ate-100");
  assert.equal(faixaDeItens(1200), "1000-5000");
  assert.equal(faixaDeValor(0), "zero");
  assert.equal(faixaDeValor(120_000), "50-250mil");
  assert.equal(faixaDeValor(2_000_000), "1mi+");
  assert.equal(faixaDePercentual(18), "10-20");
});
