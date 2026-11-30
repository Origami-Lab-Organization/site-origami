import test from "node:test";
import assert from "node:assert/strict";
import {
  EXEMPLO,
  PROBLEMAS,
  calcularPerdas,
  faixaDaPerda,
  faixaDoTempoPerdido,
  horasPerdidas,
  indices,
  maiorPerda,
  margemPerdida,
  montarPerdas,
  problemaDasEntradas,
  type EntradasPerdas,
} from "./perdas";

const perto = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const com = (extra: Partial<EntradasPerdas>): EntradasPerdas => ({ ...EXEMPLO, ...extra });

test("horas perdidas: a velocidade incide só sobre o tempo líquido", () => {
  const h = horasPerdidas(EXEMPLO);
  assert.equal(h.quebras, 18);
  assert.equal(h.setup, 26);
  assert.equal(h.pequenasParadas, 12);
  perto(h.velocidade, 29.6);
  assert.equal(horasPerdidas(com({ velocidadePct: "" })).velocidade, 0);
  assert.equal(horasPerdidas(com({ velocidadePct: 100 })).velocidade, 0);
});

test("valores vazios ou negativos contam como zero", () => {
  const h = horasPerdidas(com({ quebrasH: "", setupH: -5, pequenasParadasH: Number.NaN }));
  assert.equal(h.quebras, 0);
  assert.equal(h.setup, 0);
  assert.equal(h.pequenasParadas, 0);
  perto(h.velocidade, 35.2);
});

test("as seis perdas, na ordem do TPM, com o componente do OEE", () => {
  const perdas = montarPerdas(EXEMPLO);
  assert.deepEqual(
    perdas.map((p) => [p.chave, p.componente]),
    [
      ["quebras", "Disponibilidade"],
      ["setup", "Disponibilidade"],
      ["pequenasParadas", "Desempenho"],
      ["velocidade", "Desempenho"],
      ["defeitos", "Qualidade"],
      ["partida", "Qualidade"],
    ],
  );
  assert.equal(perdas[0].reais, 18 * 180);
  perto(perdas[3].reais, 29.6 * 180);
  assert.equal(perdas[4].reais, 900 * 14 + 600 * 5);
  assert.equal(perdas[4].pecas, 1500);
  assert.equal(perdas[4].horas, null);
  assert.equal(perdas[5].reais, 300 * 14);
});

test("exemplo completo: total do mês, do ano e tempo perdido", () => {
  const r = calcularPerdas(EXEMPLO);
  assert.ok(r.ok);
  perto(r.horasPerdidas, 85.6);
  perto(r.totalMes, 85.6 * 180 + 15_600 + 4_200);
  perto(r.totalAno, r.totalMes * 12);
  perto(r.tempoPerdido, 85.6 / 352, 0.0001);
  assert.equal(r.maiorPerda, "defeitos");
  assert.equal(r.margem, null);
});

test("índice de refugo inclui a partida; sem produzidas não há índice", () => {
  const i = indices(EXEMPLO);
  perto(i.refugo ?? -1, 1200 / 37_000, 0.00001);
  perto(i.retrabalho ?? -1, 600 / 37_000, 0.00001);
  assert.deepEqual(indices(com({ pecasProduzidas: "" })), { refugo: null, retrabalho: null });
});

test("margem perdida só com a opção marcada e margem informada", () => {
  assert.equal(margemPerdida(EXEMPLO, 85.6), null);
  assert.equal(margemPerdida(com({ incluirMargem: true, margemPorPeca: 0 }), 85.6), null);
  const m = margemPerdida(com({ incluirMargem: true }), 85.6);
  assert.ok(m);
  perto(m.pecas, 85.6 * 140 + 900 + 300);
  perto(m.mes, m.pecas * 9);
  perto(m.ano, m.mes * 12);
  const r = calcularPerdas(com({ incluirMargem: true }));
  assert.ok(r.ok);
  perto(r.totalMes, 85.6 * 180 + 15_600 + 4_200);
});

test("maior perda em reais; empate fica com a primeira", () => {
  const r = calcularPerdas(com({ custoPecaRefugada: 0, custoRetrabalhoPeca: 0 }));
  assert.ok(r.ok);
  assert.equal(r.maiorPerda, "velocidade");
  assert.equal(maiorPerda(montarPerdas(com({ custoHora: 0, custoPecaRefugada: 0, custoRetrabalhoPeca: 0 }))), "quebras");
});

test("entradas inválidas voltam com o problema", () => {
  assert.equal(problemaDasEntradas(com({ horasPlanejadas: "" })), PROBLEMAS.planejadas);
  assert.equal(problemaDasEntradas(com({ horasPlanejadas: 0 })), PROBLEMAS.planejadas);
  assert.equal(problemaDasEntradas(com({ custoHora: "" })), PROBLEMAS.custo);
  assert.equal(problemaDasEntradas(com({ custoHora: -1 })), PROBLEMAS.custo);
  assert.equal(problemaDasEntradas(com({ quebrasH: 300, setupH: 60 })), PROBLEMAS.paradas);
  assert.equal(problemaDasEntradas(com({ velocidadePct: 120 })), PROBLEMAS.velocidade);
  assert.equal(problemaDasEntradas(com({ velocidadePct: 0 })), PROBLEMAS.velocidade);
  assert.deepEqual(calcularPerdas(com({ horasPlanejadas: "" })), { ok: false, problema: PROBLEMAS.planejadas });
  assert.equal(problemaDasEntradas(com({ custoHora: 0 })), null);
});

test("faixas para a medição", () => {
  assert.equal(faixaDaPerda(9_999), "ate-10mil");
  assert.equal(faixaDaPerda(35_000), "10-50mil");
  assert.equal(faixaDaPerda(120_000), "50-200mil");
  assert.equal(faixaDaPerda(500_000), "200mil-1mi");
  assert.equal(faixaDaPerda(2_000_000), "1mi+");
  assert.equal(faixaDoTempoPerdido(0.05), "ate-10");
  assert.equal(faixaDoTempoPerdido(0.15), "10-20");
  assert.equal(faixaDoTempoPerdido(0.243), "20-35");
  assert.equal(faixaDoTempoPerdido(0.4), "35+");
});
