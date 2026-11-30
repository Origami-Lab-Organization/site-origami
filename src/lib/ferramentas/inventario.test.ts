import test from "node:test";
import assert from "node:assert/strict";
import {
  CHECKLIST,
  EXEMPLO_ACURACIDADE,
  ITENS_ABERTOS_POR_ETAPA,
  calcularAcuracidade,
  faixaDeAcuracidade,
  itensAbertos,
  itensBloqueados,
  ondeEstaOErro,
  porValor,
  porcentagem,
  totalDeItensDoChecklist,
  type EntradaAcuracidade,
} from "./inventario";

const perto = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const com = (extra: Partial<EntradaAcuracidade>): EntradaAcuracidade => ({ ...EXEMPLO_ACURACIDADE, ...extra });

test("exemplo: acuracidade por item e por valor", () => {
  const r = calcularAcuracidade(EXEMPLO_ACURACIDADE);
  assert.ok(r.ok);
  perto(r.porItem, 364 / 400);
  assert.equal(r.itensCertos, 364);
  assert.ok(r.porValor !== null);
  perto(r.porValor, 0.875);
  assert.equal(r.divergenciaAcimaDoValor, false);
  assert.equal(r.onde, "itens-caros");
});

test("sem valor no sistema, só a acuracidade por item", () => {
  const r = calcularAcuracidade(com({ valorSistema: "", valorDivergencia: "" }));
  assert.ok(r.ok);
  assert.equal(r.porValor, null);
  assert.equal(r.onde, null);
});

test("divergência maior que o valor no sistema: por valor vai a zero e avisa", () => {
  assert.deepEqual(porValor(100, 150), { taxa: 0, acima: true });
  assert.deepEqual(porValor(0, 150), { taxa: null, acima: false });
  const r = calcularAcuracidade(com({ valorSistema: 50_000, valorDivergencia: 80_000 }));
  assert.ok(r.ok);
  assert.equal(r.porValor, 0);
  assert.equal(r.divergenciaAcimaDoValor, true);
});

test("onde está o erro: item caro, item barato ou espalhado", () => {
  assert.equal(ondeEstaOErro(0.95, 0.8), "itens-caros");
  assert.equal(ondeEstaOErro(0.8, 0.97), "itens-baratos");
  assert.equal(ondeEstaOErro(0.9, 0.91), "espalhado");
  assert.equal(ondeEstaOErro(0.9, null), null);
});

test("entradas inválidas viram problema explicado", () => {
  for (const e of [
    com({ itensContados: "" }),
    com({ itensContados: 0 }),
    com({ itensContados: 10.5 }),
    com({ itensDivergentes: 401 }),
    com({ itensDivergentes: -1 }),
    com({ valorDivergencia: -10 }),
  ]) {
    const r = calcularAcuracidade(e);
    assert.equal(r.ok, false, JSON.stringify(e));
    if (!r.ok) assert.ok(r.problema.length > 10);
  }
});

test("nenhum item divergente dá 100% por item", () => {
  const r = calcularAcuracidade(com({ itensDivergentes: 0, valorDivergencia: 0 }));
  assert.ok(r.ok);
  assert.equal(r.porItem, 1);
  assert.equal(r.porValor, 1);
});

test("faixas da medição", () => {
  assert.equal(faixaDeAcuracidade(0.5), "ate-80");
  assert.equal(faixaDeAcuracidade(0.85), "80-90");
  assert.equal(faixaDeAcuracidade(0.91), "90-95");
  assert.equal(faixaDeAcuracidade(0.96), "95-98");
  assert.equal(faixaDeAcuracidade(0.99), "98+");
});

test("porcentagem com uma casa, no formato brasileiro", () => {
  assert.equal(porcentagem(0.91), "91,0%");
  assert.equal(porcentagem(0.93), "93,0%");
});

test("checklist: três etapas, parte aberta e parte liberada com contato", () => {
  assert.deepEqual(
    CHECKLIST.map((e) => e.id),
    ["antes", "durante", "depois"],
  );
  for (const etapa of CHECKLIST) {
    assert.equal(itensAbertos(etapa).length, ITENS_ABERTOS_POR_ETAPA);
    assert.ok(itensBloqueados(etapa).length > 0, etapa.id);
    assert.equal(itensAbertos(etapa).length + itensBloqueados(etapa).length, etapa.itens.length);
  }
  assert.equal(totalDeItensDoChecklist(), 21);
});
