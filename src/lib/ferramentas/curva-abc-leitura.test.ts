import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_LINHAS,
  detectarColunas,
  detectarFormato,
  detectarSeparador,
  dividirLinha,
  ehCabecalho,
  extrairItens,
  lerNumero,
  lerTabela,
  pistaDeFormato,
} from "./curva-abc-leitura";
import { EXEMPLO_DE_PLANILHA } from "./curva-abc-exemplo";

test("divide a linha respeitando aspas e polegada no meio do texto", () => {
  assert.deepEqual(dividirLinha("A;B;C", ";"), ["A", "B", "C"]);
  assert.deepEqual(dividirLinha('"Tinta; galão";189,00', ";"), ["Tinta; galão", "189,00"]);
  assert.deepEqual(dividirLinha('"Barra 2"" (kg)";14,20', ";"), ['Barra 2" (kg)', "14,20"]);
  assert.deepEqual(dividirLinha('MP-3\tBarra 2" (kg)\t14,20', "\t"), ["MP-3", 'Barra 2" (kg)', "14,20"]);
  assert.deepEqual(dividirLinha(" a , b ,", ","), ["a", "b", ""]);
});

test("separador: tabulação primeiro; entre ; e , vence o mais frequente", () => {
  assert.equal(detectarSeparador("Código\tDescrição\tConsumo"), "\t");
  assert.equal(detectarSeparador("Código;Descrição;Consumo;Custo"), ";");
  assert.equal(detectarSeparador("codigo,descricao,consumo,custo"), ",");
  assert.equal(detectarSeparador("codigo"), ";");
});

test("número em pt-BR e em inglês, com R$, espaço e parênteses", () => {
  assert.equal(lerNumero("1.234,56", "br"), 1234.56);
  assert.equal(lerNumero("R$ 7,85", "br"), 7.85);
  assert.equal(lerNumero("1.234", "br"), 1234);
  assert.equal(lerNumero("1,234.56", "en"), 1234.56);
  assert.equal(lerNumero("1234.5", "en"), 1234.5);
  assert.equal(lerNumero("(12,5)", "br"), -12.5);
  assert.equal(lerNumero("", "br"), null);
  assert.equal(lerNumero("abc", "br"), null);
  assert.equal(lerNumero(undefined, "br"), null);
});

test("formato decidido pelas células que não deixam dúvida", () => {
  assert.equal(pistaDeFormato("1.234,56"), "br");
  assert.equal(pistaDeFormato("1,234.56"), "en");
  assert.equal(pistaDeFormato("12,5"), "br");
  assert.equal(pistaDeFormato("12.5"), "en");
  assert.equal(pistaDeFormato("1.234"), null);
  assert.equal(pistaDeFormato("1.234.567"), "br");
  assert.equal(pistaDeFormato("120"), null);
  assert.equal(detectarFormato(["1.234", "12,50", "300"]), "br");
  assert.equal(detectarFormato(["1.234", "12.50", "3.75"]), "en");
  assert.equal(detectarFormato(["1.234", "100"]), "br");
});

test("cabeçalho: a linha de dados tem ao menos dois números", () => {
  assert.equal(ehCabecalho(["Código", "Descrição", "Consumo 12 meses", "Custo"]), true);
  assert.equal(ehCabecalho(["MP-001", "Chapa", "48000", "7,85"]), false);
});

test("lê a tabela com BOM, linhas vazias e sem cabeçalho", () => {
  const t = lerTabela("﻿Código;Descrição;Consumo;Custo\r\n\r\nA1;Parafuso;100;2,50\r\n");
  assert.equal(t.temCabecalho, true);
  assert.deepEqual(t.cabecalho, ["Código", "Descrição", "Consumo", "Custo"]);
  assert.deepEqual(t.linhas, [["A1", "Parafuso", "100", "2,50"]]);
  const sem = lerTabela("A1\tParafuso\t100\t2,50\t30");
  assert.equal(sem.temCabecalho, false);
  assert.deepEqual(sem.cabecalho, ["Coluna 1", "Coluna 2", "Coluna 3", "Coluna 4", "Coluna 5"]);
  assert.deepEqual(lerTabela("  \n "), { cabecalho: [], linhas: [], temCabecalho: false, cortadas: 0 });
});

test("acima do limite, as linhas excedentes são cortadas e contadas", () => {
  const linhas = Array.from({ length: MAX_LINHAS + 5 }, (_, i) => `I${i};10;1`);
  const t = lerTabela(["cod;consumo;custo", ...linhas].join("\n"));
  assert.equal(t.linhas.length, MAX_LINHAS);
  assert.equal(t.cortadas, 5);
});

test("colunas pelo nome do cabeçalho, sem confundir valor em estoque com saldo", () => {
  const t = lerTabela("Cód. produto;Descrição do material;Valor em estoque (R$);Saídas no ano;Custo médio;Saldo físico\nA;B;1;2;3;4");
  assert.deepEqual(detectarColunas(t), { codigo: 0, descricao: 1, consumo: 3, custo: 4, saldo: 5 });
  const exemplo = lerTabela(EXEMPLO_DE_PLANILHA);
  assert.deepEqual(detectarColunas(exemplo), { codigo: 0, descricao: 1, consumo: 2, custo: 3, saldo: 4 });
});

test("sem cabeçalho, as colunas seguem a posição de costume", () => {
  assert.deepEqual(detectarColunas(lerTabela("A1;Parafuso;100;2,50")), { codigo: 0, descricao: 1, consumo: 2, custo: 3, saldo: -1 });
});

test("sem coluna de consumo ou custo detectada, ela fica para a pessoa escolher", () => {
  const t = lerTabela("Código;Descrição;Quantidade;Valor\nA;B;1;2");
  const m = detectarColunas(t);
  assert.equal(m.consumo, -1);
  assert.equal(m.custo, -1);
  assert.deepEqual(extrairItens(t, m), { itens: [], ignoradas: 1 });
});

test("extrai itens: consumo em branco vale zero, custo inválido descarta, saldo negativo vira zero", () => {
  const t = lerTabela("Código;Descrição;Consumo;Custo;Saldo\nA;Item A;1.200;2,50;10\nB;Item B;;3,00;5\nC;Item C;10;abc;1\n;Sem código;5;1,00;-3");
  const { itens, ignoradas } = extrairItens(t, detectarColunas(t));
  assert.equal(ignoradas, 1);
  assert.deepEqual(itens, [
    { codigo: "A", descricao: "Item A", consumo: 1200, custo: 2.5, saldo: 10 },
    { codigo: "B", descricao: "Item B", consumo: 0, custo: 3, saldo: 5 },
    { codigo: "Linha 5", descricao: "Sem código", consumo: 5, custo: 1, saldo: 0 },
  ]);
});

test("sem coluna de saldo, o saldo fica nulo", () => {
  const t = lerTabela("cod,consumo,custo\nA,1200.5,2.75");
  const { itens } = extrairItens(t, detectarColunas(t));
  assert.deepEqual(itens, [{ codigo: "A", descricao: "", consumo: 1200.5, custo: 2.75, saldo: null }]);
});

test("o exemplo inteiro é lido sem perder linha", () => {
  const t = lerTabela(EXEMPLO_DE_PLANILHA);
  const { itens, ignoradas } = extrairItens(t, detectarColunas(t));
  assert.equal(ignoradas, 0);
  assert.equal(itens.length, 41);
  assert.deepEqual(itens[2], { codigo: "MP-003", descricao: 'Barra redonda SAE 4140 2" (kg)', consumo: 6500, custo: 14.2, saldo: 3900 });
  assert.equal(itens.find((i) => i.codigo === "RP-051")?.custo, 9200);
});
