import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { PAGINAS } from "./paginas";
import { nomeDoArquivo, PLANILHAS, type PlanilhaDoGuia } from "./planilhas";

/* Guarda da regra "sempre captar lead": toda planilha dos guias existe, sai
   da pasta coberta pelo noindex e não aparece em link aberto, no llms.txt nem
   no código das páginas. */

const RAIZ = process.cwd();
const LISTA: PlanilhaDoGuia[] = Object.values(PLANILHAS);
const SLUG_DO_LEAD = /^[a-z0-9-]{2,60}$/; // mesmo padrão de src/lib/leads/validacao.ts

function arquivosTsx(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = path.join(pasta, nome);
    if (statSync(caminho).isDirectory()) return arquivosTsx(caminho);
    return caminho.endsWith(".tsx") ? [caminho] : [];
  });
}

test("cada planilha existe em /public como .xlsx de verdade (zip)", () => {
  for (const p of LISTA) {
    const local = path.join(RAIZ, "public", p.arquivo);
    assert.ok(existsSync(local), `${p.arquivo} não existe`);
    assert.equal(readFileSync(local).subarray(0, 2).toString("latin1"), "PK", `${p.arquivo} não é um .xlsx`);
  }
});

test("as planilhas ficam em /ferramentas/, a pasta que o vercel.json marca como noindex", () => {
  const vercel = JSON.parse(readFileSync(path.join(RAIZ, "vercel.json"), "utf8")) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  const regra = vercel.headers.find((h) => h.source === "/ferramentas/(.*).xlsx");
  assert.ok(regra?.headers.some((h) => h.key === "X-Robots-Tag" && h.value.includes("noindex")), "falta o X-Robots-Tag noindex das planilhas");
  for (const p of LISTA) assert.match(p.arquivo, /^\/ferramentas\/[a-z0-9-]+\.xlsx$/);
});

test("slugs válidos para o lead, sem repetição, e página publicada", () => {
  const slugs = LISTA.map((p) => p.ferramenta);
  assert.equal(new Set(slugs).size, slugs.length);
  const publicadas = new Set(PAGINAS.map((p) => p.caminho));
  for (const p of LISTA) {
    assert.match(p.ferramenta, SLUG_DO_LEAD);
    assert.ok(publicadas.has(p.pagina), `${p.pagina} não está em PAGINAS`);
    assert.ok(p.abas.length > 0 && p.pergunta.opcoes.length > 0);
    assert.match(p.pergunta.campo, /^[a-z_]{2,40}$/);
  }
});

test("a URL do arquivo não vaza no llms.txt", () => {
  const llms = readFileSync(path.join(RAIZ, "public", "llms.txt"), "utf8");
  assert.doesNotMatch(llms, /\.xlsx/);
});

test("nenhuma página em src/app aponta para um .xlsx: o arquivo só sai pelo cadastro", () => {
  const comXlsx = arquivosTsx(path.join(RAIZ, "src", "app")).filter((f) => readFileSync(f, "utf8").includes(".xlsx"));
  assert.deepEqual(comXlsx, []);
});

test("nomeDoArquivo tira a pasta", () => {
  assert.equal(nomeDoArquivo(PLANILHAS.boletim), "planilha-de-boletim-de-medicao.xlsx");
  assert.equal(nomeDoArquivo(PLANILHAS.frota), "planilha-de-manutencao-de-frota.xlsx");
});
