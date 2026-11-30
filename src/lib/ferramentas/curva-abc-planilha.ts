/* Planilha tratada da curva ABC, gerada no navegador: CSV com ; e vírgula
   decimal, e BOM para o Excel em português abrir com acentos e colunas certas.
   Testada em curva-abc.test.ts. */

import type { ItemClassificado } from "./curva-abc";

const CABECALHO = [
  "Posição",
  "Código",
  "Descrição",
  "Consumo no período",
  "Custo unitário (R$)",
  "Valor de consumo (R$)",
  "Participação (%)",
  "% acumulado",
  "Classe",
  "Saldo atual",
  "Capital em estoque (R$)",
  "Cobertura (meses)",
  "Sem giro",
  "Excesso acima da cobertura (R$)",
];

function num(v: number | null, casas = 2): string {
  if (v === null || !Number.isFinite(v)) return "";
  return v.toFixed(casas).replace(".", ",");
}

/** Aspas quando o texto tem ; " ou quebra; apóstrofo na frente de =, +, - e @
 *  para o Excel não executar o conteúdo como fórmula. */
export function celulaCsv(valor: string): string {
  const seguro = /^[=+\-@]/.test(valor) ? `'${valor}` : valor;
  return /[;"\r\n]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
}

function linha(i: ItemClassificado): string[] {
  return [
    String(i.posicao),
    celulaCsv(i.codigo),
    celulaCsv(i.descricao),
    num(i.consumo, 3),
    num(i.custo, 4),
    num(i.valorConsumo),
    num(i.participacao, 3),
    num(i.acumulado, 3),
    i.classe,
    num(i.saldo, 3),
    num(i.capital),
    num(i.coberturaMeses, 1),
    i.semGiro ? "sim" : "não",
    num(i.capitalExcesso),
  ];
}

export function gerarCsv(itens: ItemClassificado[]): string {
  const linhas = [CABECALHO.map(celulaCsv), ...itens.map(linha)].map((l) => l.join(";"));
  return `﻿${linhas.join("\r\n")}\r\n`;
}
