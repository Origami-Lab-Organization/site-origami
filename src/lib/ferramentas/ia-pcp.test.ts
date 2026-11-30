import test from "node:test";
import assert from "node:assert/strict";
import {
  NIVEIS,
  PERGUNTAS,
  USOS,
  completo,
  destaquesDo,
  diagnosticarIaPcp,
  faixaDaProntidao,
  faltasDo,
  lerUso,
  nivelDa,
  prontidao,
  respondidas,
  respostasResumidas,
  statusPelasFaltas,
  usosPorStatus,
  type IdDaPergunta,
  type IdDoUso,
  type Respostas,
} from "./ia-pcp";
import { AVISO_DOS_PROMPTS, PROMPTS, textoDoKit } from "./ia-pcp-prompts";

/** Todas as perguntas com a mesma opção (0 = melhor, 3 = pior). */
const todas = (indice: number): Respostas => Object.fromEntries(PERGUNTAS.map((p) => [p.id, indice]));
/** Parte de "tudo no melhor" e troca algumas respostas (índice da opção). */
const com = (extra: Partial<Record<IdDaPergunta, number>>): Respostas => ({ ...todas(0), ...extra });
const uso = (id: IdDoUso) => {
  const u = USOS.find((x) => x.id === id);
  assert.ok(u, id);
  return u;
};
const statusDe = (r: Respostas, id: IdDoUso) => lerUso(uso(id), r).status;

test("questionário: 10 perguntas com 4 opções de 3 a 0 pontos e ids únicos", () => {
  assert.equal(PERGUNTAS.length, 10);
  for (const p of PERGUNTAS) assert.deepEqual(p.opcoes.map((o) => o.pontos), [3, 2, 1, 0], p.id);
  assert.equal(new Set(PERGUNTAS.map((p) => p.id)).size, PERGUNTAS.length);
});

test("oito usos, cada requisito aponta para uma pergunta existente", () => {
  assert.equal(USOS.length, 8);
  const ids = new Set(PERGUNTAS.map((p) => p.id));
  for (const u of USOS) for (const r of u.requisitos) assert.ok(ids.has(r.pergunta), `${u.id}: ${r.pergunta}`);
});

test("progresso e resultado só com tudo respondido", () => {
  assert.equal(respondidas({}), 0);
  assert.equal(diagnosticarIaPcp({ carteira: 0 }), null);
  assert.equal(completo(todas(0)), true);
  assert.equal(respondidas({ carteira: 9, roteiros: -1 }), 0);
});

test("prontidão de 0 a 100 e níveis nas fronteiras", () => {
  assert.equal(prontidao(todas(0)), 100);
  assert.equal(prontidao(todas(3)), 0);
  assert.equal(prontidao(todas(1)), 67);
  assert.equal(nivelDa(0).id, "dado-primeiro");
  assert.equal(nivelDa(34).id, "dado-primeiro");
  assert.equal(nivelDa(35).id, "pelas-bordas");
  assert.equal(nivelDa(59).id, "pelas-bordas");
  assert.equal(nivelDa(60).id, "pilotos");
  assert.equal(nivelDa(80).id, "base-pronta");
  assert.equal(nivelDa(100).id, "base-pronta");
  assert.equal(NIVEIS[NIVEIS.length - 1].ate, 100);
});

test("status pelas faltas: nenhuma = já, uma = depois, duas ou mais = ainda não", () => {
  assert.equal(statusPelasFaltas(0), "ja");
  assert.equal(statusPelasFaltas(1), "depois");
  assert.equal(statusPelasFaltas(2), "ainda-nao");
  assert.equal(statusPelasFaltas(4), "ainda-nao");
});

test("base pronta: sete usos já cabem; a preditiva fica para depois, pelo sensor", () => {
  const r = diagnosticarIaPcp(todas(0));
  assert.ok(r);
  assert.equal(r.prontos, 7);
  const preditiva = r.usos.find((u) => u.id === "preditiva");
  assert.equal(preditiva?.status, "depois");
  assert.match(preditiva?.motivo ?? "", /sensores/);
  assert.match(preditiva?.motivo ?? "", /já têm/);
  assert.match(r.usos.find((u) => u.id === "reuniao")?.motivo ?? "", /Não depende de dado do ERP/);
  assert.equal(r.usos[r.usos.length - 1].id, "preditiva");
});

test("tudo no pior: só a reunião diária cabe; o resto espera", () => {
  const r = diagnosticarIaPcp(todas(3));
  assert.ok(r);
  assert.equal(r.prontos, 1);
  assert.equal(r.usos[0].id, "reuniao");
  for (const id of ["atraso", "assistente", "sequenciamento", "preditiva", "demanda"] as IdDoUso[]) assert.equal(statusDe(todas(3), id), "ainda-nao", id);
  assert.equal(statusDe(todas(3), "documentos"), "depois");
  assert.equal(statusDe(todas(3), "apontamento-voz"), "depois");
});

test("previsão de demanda pelo histórico: 3 anos já, 1 a 2 anos depois, menos ainda não", () => {
  assert.equal(statusDe(com({ historico: 0 }), "demanda"), "ja");
  assert.equal(statusDe(com({ historico: 1 }), "demanda"), "depois");
  assert.match(lerUso(uso("demanda"), com({ historico: 1 })).motivo, /três anos/);
  assert.equal(statusDe(com({ historico: 2 }), "demanda"), "ainda-nao");
  assert.equal(statusDe(com({ historico: 3 }), "demanda"), "ainda-nao");
});

test("previsão de atraso precisa de carteira, roteiro e apontamento no sistema", () => {
  assert.equal(statusDe(com({ apontamento: 2 }), "atraso"), "depois");
  assert.equal(faltasDo(uso("atraso"), com({ apontamento: 2 })).length, 1);
  assert.equal(statusDe(com({ apontamento: 2, roteiros: 2 }), "atraso"), "ainda-nao");
  assert.equal(statusDe(com({ apontamento: 1, roteiros: 1, carteira: 1 }), "atraso"), "ja");
});

test("sequenciamento: programação em Excel é a falta; o resto no lugar deixa para depois", () => {
  const r = com({ programacao: 2 });
  assert.equal(statusDe(r, "sequenciamento"), "depois");
  assert.match(lerUso(uso("sequenciamento"), r).motivo, /APS/);
  assert.equal(statusDe(com({ programacao: 2, estoque: 2 }), "sequenciamento"), "ainda-nao");
});

test("assistente de status depende de o dado sair do ERP sozinho", () => {
  assert.equal(statusDe(com({ integracao: 1 }), "assistente"), "ja");
  assert.equal(statusDe(com({ integracao: 2 }), "assistente"), "depois");
});

test("apontamento por WhatsApp: precisa de ordem com número; destaca quando o apontamento é papel", () => {
  assert.equal(statusDe(com({ programacao: 2 }), "apontamento-voz"), "ja");
  assert.equal(statusDe(com({ programacao: 3 }), "apontamento-voz"), "depois");
  const papel = lerUso(uso("apontamento-voz"), com({ apontamento: 3 }));
  assert.equal(papel.status, "ja");
  assert.match(papel.motivo, /papel/);
  assert.doesNotMatch(lerUso(uso("apontamento-voz"), com({ apontamento: 0 })).motivo, /papel/);
});

test("preditiva nunca sai como já; sem motivo de parada fica para ainda não", () => {
  for (const i of [0, 1, 2, 3]) assert.notEqual(statusDe(com({ paradas: i }), "preditiva"), "ja");
  assert.equal(statusDe(com({ paradas: 1 }), "preditiva"), "depois");
  assert.equal(statusDe(com({ paradas: 2 }), "preditiva"), "ainda-nao");
});

test("destaques só com resposta dada e dentro do limite", () => {
  assert.deepEqual(destaquesDo(uso("atraso"), {}), []);
  assert.equal(destaquesDo(uso("atraso"), com({ replanejamento: 2 })).length, 1);
  assert.equal(destaquesDo(uso("atraso"), com({ replanejamento: 1 })).length, 0);
  assert.equal(destaquesDo(uso("reuniao"), com({ equipe: 2 })).length, 1);
});

test("usos ordenados: já, depois, ainda não", () => {
  const r = diagnosticarIaPcp(com({ apontamento: 2, historico: 1 }));
  assert.ok(r);
  const ordem = { ja: 0, depois: 1, "ainda-nao": 2 } as const;
  for (let i = 1; i < r.usos.length; i++) assert.ok(ordem[r.usos[i - 1].status] <= ordem[r.usos[i].status]);
  assert.equal(usosPorStatus(r, "ja").split("; ").length, r.prontos);
});

test("respostas resumidas e faixa da prontidão para o lead e a medição", () => {
  const resumo = respostasResumidas({ carteira: 0, apontamento: 3, x: 1 } as Respostas);
  assert.deepEqual(resumo, {
    "Onde está a carteira de pedidos": "No ERP, atualizada pelo comercial",
    "Como a produção é apontada": "Em papel, lançado depois (ou não lançado)",
  });
  assert.equal(faixaDaProntidao(0), "ate-34");
  assert.equal(faixaDaProntidao(35), "35-59");
  assert.equal(faixaDaProntidao(79), "60-79");
  assert.equal(faixaDaProntidao(80), "80+");
  const r = diagnosticarIaPcp(todas(0));
  assert.ok(r);
  assert.ok(usosPorStatus(r, "ja").length <= 200);
});

test("kit de prompts: 8 a 12, ids únicos, com o que colar e o aviso no arquivo", () => {
  assert.ok(PROMPTS.length >= 8 && PROMPTS.length <= 12);
  assert.equal(new Set(PROMPTS.map((p) => p.id)).size, PROMPTS.length);
  for (const p of PROMPTS) {
    assert.ok(p.colar.length > 20, p.id);
    assert.ok(p.texto.length > 120, p.id);
  }
  const arquivo = textoDoKit();
  assert.ok(arquivo.startsWith("Kit de prompts de PCP"));
  assert.ok(arquivo.includes(AVISO_DOS_PROMPTS));
  for (const p of PROMPTS) assert.ok(arquivo.includes(p.titulo), p.id);
});
