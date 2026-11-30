import test from "node:test";
import assert from "node:assert/strict";
import {
  EXEMPLO,
  NIVEIS,
  PROBLEMAS,
  arredondar,
  calcularEstoqueDeSeguranca,
  consumoDiario,
  desvioAmostral,
  esPeloMetodoSimples,
  estoqueDeSeguranca,
  faixaDaCobertura,
  faixaDoPesoDoPrazo,
  lerHistorico,
  lerNumero,
  resumirHistorico,
  zDoNivel,
  type EntradaEstoqueDeSeguranca,
} from "./estoque-de-seguranca";

const perto = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const com = (extra: Partial<EntradaEstoqueDeSeguranca>): EntradaEstoqueDeSeguranca => ({ ...EXEMPLO, ...extra });

test("z do nível de serviço bate com a tabela da normal padrão", () => {
  const tabela: [number, number][] = [
    [0.5, 0],
    [0.9, 1.281552],
    [0.95, 1.644854],
    [0.975, 1.959964],
    [0.98, 2.053749],
    [0.99, 2.326348],
    [0.995, 2.575829],
    [0.999, 3.090232],
    [0.01, -2.326348],
  ];
  for (const [p, z] of tabela) perto(zDoNivel(p), z, 1e-5);
  for (const p of [0, 1, -0.1, Number.NaN]) assert.ok(Number.isNaN(zDoNivel(p)), String(p));
});

test("números colados em pt-BR ou com ponto decimal", () => {
  assert.equal(lerNumero("1.234"), 1234);
  assert.equal(lerNumero("1.234,5"), 1234.5);
  assert.equal(lerNumero("12,5"), 12.5);
  assert.equal(lerNumero("1234.5"), 1234.5);
  assert.equal(lerNumero("120,"), 120);
  assert.ok(Number.isNaN(lerNumero("abc")));
  assert.ok(Number.isNaN(lerNumero("1,2,3")));
  assert.deepEqual(lerHistorico("100\n120; 90\t110  130,"), { valores: [100, 120, 90, 110, 130], invalidos: 0 });
  assert.equal(lerHistorico("100\njan\n120").invalidos, 1);
});

test("desvio padrão amostral (n − 1), como o DESVPAD.A", () => {
  perto(desvioAmostral([2, 4, 4, 4, 5, 5, 7, 9]), 2.13809, 1e-5);
  assert.equal(desvioAmostral([5]), 0);
});

test("histórico: de 6 a 24 meses, sem negativo nem texto", () => {
  const h = resumirHistorico("400 440 360 420 380 460");
  assert.equal(h.ok, true);
  if (!h.ok) return;
  assert.equal(h.resumo.meses, 6);
  perto(h.resumo.mediaMensal, 410);
  perto(h.resumo.desvioMensal, 37.4166, 1e-4);
  assert.equal(h.resumo.maximoMensal, 460);
  assert.deepEqual(resumirHistorico("1 2 3"), { ok: false, problema: PROBLEMAS.poucos });
  assert.deepEqual(resumirHistorico(Array(25).fill("10").join("\n")), { ok: false, problema: PROBLEMAS.muitos });
  assert.deepEqual(resumirHistorico("10 10 10 10 10 -1"), { ok: false, problema: PROBLEMAS.negativo });
  assert.deepEqual(resumirHistorico("10 10 10 10 10 x"), { ok: false, problema: PROBLEMAS.invalido });
  assert.deepEqual(resumirHistorico("0 0 0 0 0 0"), { ok: false, problema: PROBLEMAS.zerado });
});

test("consumo mensal vira diário: média ÷ dias e desvio ÷ √dias", () => {
  const c = consumoDiario(com({ modo: "mes", consumoMedio: 440, desvio: 44, diasDeConsumo: 22 }));
  assert.equal(c.ok, true);
  if (!c.ok) return;
  perto(c.dia, 20);
  perto(c.desvioDia, 44 / Math.sqrt(22), 1e-9);
  assert.deepEqual(consumoDiario(com({ modo: "mes", diasDeConsumo: 0 })), { ok: false, problema: PROBLEMAS.dias });
  assert.deepEqual(consumoDiario(com({ consumoMedio: 0 })), { ok: false, problema: PROBLEMAS.consumo });
  assert.deepEqual(consumoDiario(com({ desvio: -1 })), { ok: false, problema: PROBLEMAS.desvio });
});

test("fórmula completa e o caso sem variação de prazo", () => {
  const z = zDoNivel(0.95);
  perto(estoqueDeSeguranca(z, 20, 6, 10, 2), z * Math.sqrt(10 * 36 + 400 * 4), 1e-9);
  perto(estoqueDeSeguranca(z, 20, 6, 10, 0), z * 6 * Math.sqrt(10), 1e-9);
  assert.equal(estoqueDeSeguranca(z, 20, 0, 10, 0), 0);
});

test("exemplo resolvido da página: 20/dia, desvio 6, prazo 10 ± 2 dias, 95%", () => {
  const r = calcularEstoqueDeSeguranca(EXEMPLO);
  assert.equal(r.ok, true);
  if (!r.ok) return;
  perto(r.desvioNoPrazo, 44.2719, 1e-4);
  perto(r.es, 72.82, 0.01);
  assert.equal(r.consumoNoPrazo, 200);
  perto(r.pontoDePedido, 272.82, 0.01);
  assert.equal(arredondar(r.es), 73);
  assert.equal(arredondar(r.pontoDePedido), 273);
  perto(r.pesoDoPrazo, 1600 / 1960, 1e-9);
  perto(r.coberturaDias, 3.641, 0.001);
  perto(r.estoqueMaximo ?? 0, 472.82, 0.01);
  perto(r.estoqueMedio ?? 0, 272.82, 0.01);
  perto(r.financeiro?.valor ?? 0, 72.82 * 35, 0.5);
  perto(r.financeiro?.custoAnual ?? 0, 72.82 * 35 * 0.25, 0.2);
  assert.equal(r.esMetodoSimples, null);
});

test("tabela por nível de serviço cresce com o nível", () => {
  const r = calcularEstoqueDeSeguranca(EXEMPLO);
  assert.ok(r.ok);
  assert.deepEqual(r.porNivel.map((l) => l.nivel), [...NIVEIS]);
  for (let i = 1; i < r.porNivel.length; i++) assert.ok(r.porNivel[i].es > r.porNivel[i - 1].es);
  perto(r.porNivel[1].es, r.es, 1e-9);
  perto(r.porNivel[6].es, 136.81, 0.01);
});

test("sem lote nem custo, os opcionais ficam de fora", () => {
  const r = calcularEstoqueDeSeguranca(com({ lote: "", custoUnitario: "", taxaAnual: "" }));
  assert.ok(r.ok);
  assert.equal(r.estoqueMaximo, null);
  assert.equal(r.estoqueMedio, null);
  assert.equal(r.financeiro, null);
  assert.equal(r.porNivel[0].valor, null);
  const semTaxa = calcularEstoqueDeSeguranca(com({ taxaAnual: "" }));
  assert.ok(semTaxa.ok);
  assert.equal(semTaxa.financeiro?.custoAnual, null);
});

test("prazo e nível inválidos", () => {
  assert.deepEqual(calcularEstoqueDeSeguranca(com({ prazoDias: 0 })), { ok: false, problema: PROBLEMAS.prazo });
  assert.deepEqual(calcularEstoqueDeSeguranca(com({ prazoDias: "" })), { ok: false, problema: PROBLEMAS.prazo });
  assert.deepEqual(calcularEstoqueDeSeguranca(com({ desvioPrazoDias: -1 })), { ok: false, problema: PROBLEMAS.desvioPrazo });
  assert.deepEqual(calcularEstoqueDeSeguranca(com({ nivel: 1 })), { ok: false, problema: PROBLEMAS.nivel });
  assert.equal(calcularEstoqueDeSeguranca(com({ desvioPrazoDias: "" })).ok, true);
});

test("com histórico: modelo estatístico e o método simples lado a lado", () => {
  const r = calcularEstoqueDeSeguranca(com({ modo: "historico", historico: "400 440 360 420 380 460", diasDeConsumo: 20, desvioPrazoDias: 0 }));
  assert.ok(r.ok);
  perto(r.dia, 20.5);
  perto(r.desvioDia, 37.4166 / Math.sqrt(20), 1e-4);
  perto(r.esMetodoSimples ?? 0, (460 - 410) * (10 / 20));
  assert.equal(r.historico?.meses, 6);
  assert.equal(esPeloMetodoSimples(null, 10, 20), null);
});

test("faixas da medição", () => {
  assert.equal(faixaDaCobertura(1), "ate-2-dias");
  assert.equal(faixaDaCobertura(3.6), "2-5-dias");
  assert.equal(faixaDaCobertura(25), "20-dias+");
  assert.equal(faixaDoPesoDoPrazo(0.82), "75+");
  assert.equal(faixaDoPesoDoPrazo(0.1), "ate-25");
});
