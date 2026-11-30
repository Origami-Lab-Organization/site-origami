/* Leitura da planilha da curva ABC: texto colado do Excel (colunas separadas
   por tabulação) ou CSV exportado do ERP (; , ou tab, com ou sem aspas e BOM).
   Números em pt-BR ("1.234,56") ou en ("1234.56"); o formato é decidido pelo
   conjunto das células, porque "1.234" sozinho é ambíguo. Funções puras,
   testadas em curva-abc-leitura.test.ts. */

export const MAX_LINHAS = 20_000;

export type Tabela = {
  cabecalho: string[];
  linhas: string[][];
  temCabecalho: boolean;
  /** Linhas além de MAX_LINHAS, descartadas. */
  cortadas: number;
};

export type Campo = "codigo" | "descricao" | "consumo" | "custo" | "saldo";
/** Índice da coluna de cada campo; -1 = não usar. */
export type Mapeamento = Record<Campo, number>;

export type FormatoNumerico = "br" | "en";

export type ItemDeEstoque = {
  codigo: string;
  descricao: string;
  /** Quantidade consumida no período. */
  consumo: number;
  custo: number;
  /** Saldo atual; null quando a planilha não tem a coluna. */
  saldo: number | null;
};

type Leitor = { campos: string[]; atual: string; aspas: boolean };

/** Dentro de aspas: "" é uma aspa no texto; a aspa sozinha fecha o campo. Devolve quantos caracteres a mais foram consumidos. */
function lerEmAspas(l: Leitor, c: string, proximo: string | undefined): number {
  if (c !== '"') {
    l.atual += c;
    return 0;
  }
  if (proximo === '"') {
    l.atual += '"';
    return 1;
  }
  l.aspas = false;
  return 0;
}

/** Fora de aspas: a aspa só abre campo no início da célula; no meio é texto (2" de polegada). */
function lerForaDeAspas(l: Leitor, c: string, separador: string): void {
  if (c === '"' && !l.atual.trim()) {
    l.aspas = true;
    l.atual = "";
  } else if (c === separador) {
    l.campos.push(l.atual.trim());
    l.atual = "";
  } else l.atual += c;
}

export function dividirLinha(linha: string, separador: string): string[] {
  const l: Leitor = { campos: [], atual: "", aspas: false };
  for (let i = 0; i < linha.length; i++) {
    if (l.aspas) i += lerEmAspas(l, linha[i], linha[i + 1]);
    else lerForaDeAspas(l, linha[i], separador);
  }
  l.campos.push(l.atual.trim());
  return l.campos;
}

function contar(texto: string, c: string): number {
  return texto.split(c).length - 1;
}

/** Tabulação (cópia do Excel) primeiro; entre ; e , vence o que aparece mais. */
export function detectarSeparador(primeiraLinha: string): string {
  if (primeiraLinha.includes("\t")) return "\t";
  return contar(primeiraLinha, ",") > contar(primeiraLinha, ";") ? "," : ";";
}

function limparNumero(celula: string): string {
  return celula.replace(/R\$|\s| /g, "").replace(/^\((.*)\)$/, "-$1");
}

/** Pista de formato de uma célula; null quando ela não decide ("1.234", "12"). */
export function pistaDeFormato(celula: string): FormatoNumerico | null {
  const s = limparNumero(celula);
  if (!/^-?[\d.,]*\d$/.test(s)) return null;
  const ponto = s.lastIndexOf(".");
  const virgula = s.lastIndexOf(",");
  if (ponto >= 0 && virgula >= 0) return virgula > ponto ? "br" : "en";
  const pos = Math.max(ponto, virgula);
  if (pos < 0) return null;
  const sep = s[pos];
  if (s.indexOf(sep) !== pos) return sep === "." ? "br" : "en";
  if (s.length - pos - 1 === 3) return null;
  return sep === "," ? "br" : "en";
}

/** Na dúvida (empate ou nenhuma pista), pt-BR: é o formato do público do site. */
export function detectarFormato(celulas: string[]): FormatoNumerico {
  let br = 0;
  let en = 0;
  for (const c of celulas) {
    const pista = pistaDeFormato(c);
    if (pista === "br") br++;
    else if (pista === "en") en++;
  }
  return en > br ? "en" : "br";
}

export function lerNumero(celula: string | undefined, formato: FormatoNumerico): number | null {
  const s = limparNumero(celula ?? "");
  if (!s) return null;
  const normal = formato === "br" ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  return /^-?\d+(\.\d+)?$/.test(normal) ? Number(normal) : null;
}

function pareceNumero(celula: string): boolean {
  return lerNumero(celula, "br") !== null || lerNumero(celula, "en") !== null;
}

/** Linha de dados tem ao menos consumo e custo numéricos; o cabeçalho, não. */
export function ehCabecalho(primeira: string[]): boolean {
  return primeira.filter(pareceNumero).length < 2;
}

export function lerTabela(texto: string): Tabela {
  const linhasDeTexto = texto.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  if (!linhasDeTexto.length) return { cabecalho: [], linhas: [], temCabecalho: false, cortadas: 0 };
  const separador = detectarSeparador(linhasDeTexto[0]);
  const todas = linhasDeTexto.map((l) => dividirLinha(l, separador));
  const temCabecalho = ehCabecalho(todas[0]);
  const dados = temCabecalho ? todas.slice(1) : todas;
  const colunas = Math.max(...todas.slice(0, 50).map((l) => l.length));
  const cabecalho = Array.from({ length: colunas }, (_, i) => (temCabecalho && todas[0][i]) || `Coluna ${i + 1}`);
  return { cabecalho, linhas: dados.slice(0, MAX_LINHAS), temCabecalho, cortadas: Math.max(0, dados.length - MAX_LINHAS) };
}

export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/* Ordem importa: "Custo médio" é custo, "Valor em estoque" não é saldo. */
const PISTAS: { campo: Campo; inclui: RegExp; exclui?: RegExp }[] = [
  { campo: "consumo", inclui: /consum|saida|demanda|requisi|utiliza|vendid|vendas/ },
  { campo: "custo", inclui: /custo|preco|unit|cmm|medio/, exclui: /total/ },
  { campo: "saldo", inclui: /saldo|estoque|disponiv|fisico|existencia/, exclui: /valor|custo|r\$|total/ },
  { campo: "codigo", inclui: /^cod|codigo|sku|^ref|referencia|part ?number|^material$|^item$/ },
  { campo: "descricao", inclui: /desc|nome|produto|item|material|denomina/ },
];

const POSICIONAL: Mapeamento = { codigo: 0, descricao: 1, consumo: 2, custo: 3, saldo: 4 };

function semCabecalho(colunas: number): Mapeamento {
  const m = { ...POSICIONAL };
  for (const campo of Object.keys(m) as Campo[]) if (m[campo] >= colunas) m[campo] = -1;
  return m;
}

/** Colunas pelo nome do cabeçalho; sem cabeçalho, pela posição de costume. */
export function detectarColunas(tabela: Tabela): Mapeamento {
  if (!tabela.temCabecalho) return semCabecalho(tabela.cabecalho.length);
  const nomes = tabela.cabecalho.map(normalizar);
  const usadas = new Set<number>();
  const m: Mapeamento = { codigo: -1, descricao: -1, consumo: -1, custo: -1, saldo: -1 };
  for (const p of PISTAS) {
    const i = nomes.findIndex((n, j) => !usadas.has(j) && p.inclui.test(n) && !p.exclui?.test(n));
    if (i >= 0) usadas.add(i);
    m[p.campo] = i;
  }
  return m;
}

/** Células numéricas das colunas mapeadas, para decidir pt-BR ou en. */
export function formatoDaTabela(tabela: Tabela, m: Mapeamento): FormatoNumerico {
  const colunas = [m.consumo, m.custo, m.saldo].filter((i) => i >= 0);
  const celulas = tabela.linhas.slice(0, 2000).flatMap((l) => colunas.map((i) => l[i] ?? ""));
  return detectarFormato(celulas);
}

function celula(linha: string[], i: number): string {
  return i >= 0 ? (linha[i] ?? "").trim() : "";
}

/** Consumo em branco vale zero (item sem saída); custo em branco ou inválido descarta a linha. */
function lerItem(linha: string[], m: Mapeamento, formato: FormatoNumerico, n: number): ItemDeEstoque | null {
  const custo = lerNumero(celula(linha, m.custo), formato);
  const bruto = celula(linha, m.consumo);
  const consumo = bruto ? lerNumero(bruto, formato) : 0;
  if (custo === null || consumo === null || custo < 0 || consumo < 0) return null;
  const saldo = m.saldo >= 0 ? Math.max(0, lerNumero(celula(linha, m.saldo), formato) ?? 0) : null;
  return { codigo: celula(linha, m.codigo) || `Linha ${n}`, descricao: celula(linha, m.descricao), consumo, custo, saldo };
}

export function extrairItens(tabela: Tabela, m: Mapeamento): { itens: ItemDeEstoque[]; ignoradas: number } {
  if (m.consumo < 0 || m.custo < 0) return { itens: [], ignoradas: tabela.linhas.length };
  const formato = formatoDaTabela(tabela, m);
  const itens: ItemDeEstoque[] = [];
  tabela.linhas.forEach((linha, i) => {
    const item = lerItem(linha, m, formato, i + 1 + Number(tabela.temCabecalho));
    if (item) itens.push(item);
  });
  return { itens, ignoradas: tabela.linhas.length - itens.length };
}
