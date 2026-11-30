"""Gera public/ferramentas/planilha-de-inventario-de-estoque.xlsx.

Planilha do Kit da Fábrica (/kit-da-fabrica/inventario-de-estoque): contagem
com 1ª e 2ª contagem e status pela tolerância, resumo com acuracidade por item
e por valor (geral e por classe), as dez maiores divergências e o plano de
inventário rotativo por classe. Fórmulas vivas, sem macro.

Uso: python3 scripts/gerar-planilha-inventario.py
"""

from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation

SAIDA = Path(__file__).resolve().parent.parent / "public" / "ferramentas" / "planilha-de-inventario-de-estoque.xlsx"
PAGINA = "https://www.origamilab.com.br/kit-da-fabrica/inventario-de-estoque"
CURVA_ABC = "https://www.origamilab.com.br/kit-da-fabrica/curva-abc-de-estoque"

PRIMEIRA, ULTIMA = 2, 1001  # linhas de dados da aba Contagem
TINTA = "0D1426"
VERDE = "12795D"
FUNDO_ENTRADA = PatternFill("solid", fgColor="FFFFFF")
FUNDO_FORMULA = PatternFill("solid", fgColor="EEF2F0")
FUNDO_CABECALHO = PatternFill("solid", fgColor=TINTA)
FUNDO_PARAMETRO = PatternFill("solid", fgColor="FFF6DD")
FINO = Side(style="thin", color="DCE3DF")
BORDA = Border(left=FINO, right=FINO, top=FINO, bottom=FINO)
TITULO = Font(name="Calibri", size=16, bold=True, color=TINTA)
NEGRITO = Font(name="Calibri", bold=True, color=TINTA)
CABECALHO = Font(name="Calibri", bold=True, color="FFFFFF")
NOTA = Font(name="Calibri", italic=True, color="6C7B73")

QTD = "#,##0.###"
REAIS = '"R$" #,##0.00;[Red]-"R$" #,##0.00'
PCT = "0.0%"


def faixa(col: str) -> str:
    return f"Contagem!${col}${PRIMEIRA}:${col}${ULTIMA}"


STATUS = faixa("M")
CONTADO = " + ".join(f'COUNTIF({STATUS},"{s}")' for s in ("OK", "Recontar", "Divergente"))


def cabecalho(ws, linha: int, titulos: list[str]) -> None:
    for i, t in enumerate(titulos, start=1):
        c = ws.cell(row=linha, column=i, value=t)
        c.font = CABECALHO
        c.fill = FUNDO_CABECALHO
        c.alignment = Alignment(wrap_text=True, vertical="center")
        c.border = BORDA


def larguras(ws, valores: dict[str, float]) -> None:
    for col, w in valores.items():
        ws.column_dimensions[col].width = w


# ------------------------------------------------------------------ Instruções

def aba_instrucoes(wb: Workbook) -> None:
    ws = wb.active
    ws.title = "Instruções"
    ws["A1"] = "Planilha de inventário de estoque"
    ws["A1"].font = TITULO
    ws["A2"] = "Kit da Fábrica · Origami Lab · grátis"
    ws["A2"].font = NOTA
    ws["A3"] = PAGINA
    ws["A3"].hyperlink = PAGINA
    ws["A3"].font = Font(color=VERDE, underline="single")
    passos = [
        ("Como usar", None),
        ("1. Lista de itens", "Na aba Contagem, cole a lista exportada do ERP: código, descrição, local (endereço), unidade, custo unitário e saldo no sistema na data de corte. Linhas de 2 a 1001."),
        ("2. Classe A, B ou C", f"Informe a classe de cada item. Para calcular a curva ABC a partir da mesma lista: {CURVA_ABC}"),
        ("3. Contagem cega", "Para imprimir as listas de contagem, oculte a coluna G (saldo no sistema): quem conta não deve ver o número esperado."),
        ("4. 1ª contagem", "Lance a 1ª contagem (coluna H). O status mostra OK quando a diferença cabe na tolerância da classe e Recontar quando não cabe."),
        ("5. 2ª contagem", "Recontar vai para a 2ª contagem (coluna I), feita por outra dupla. Se continuar fora da tolerância, o status vira Divergente: investigue a causa antes de ajustar."),
        ("6. 3ª contagem", "Se o coordenador fizer uma 3ª contagem, digite o valor direto na coluna J (contagem final) daquela linha; isso substitui a fórmula só nela."),
        ("7. Resumo", "A aba Resumo traz a acuracidade por item e por valor, por classe, e as dez maiores divergências em reais. As tolerâncias por classe (células amarelas) são um exemplo: troque pelas da sua empresa."),
        ("8. Plano rotativo", "A aba Plano rotativo conta os itens de cada classe e calcula quantos contar por semana e por dia na frequência que você definir."),
        ("Exemplo", "As linhas 2 a 7 da aba Contagem são um exemplo. Apague o conteúdo das colunas A a I dessas linhas antes de usar; as fórmulas das colunas J a O continuam."),
        ("Fórmulas", None),
        ("Acuracidade por item", "(itens contados − itens fora da tolerância) ÷ itens contados"),
        ("Acuracidade por valor", "1 − (soma das divergências em R$, em módulo) ÷ valor no sistema dos itens contados. Em módulo: sobra num item não compensa falta em outro."),
        ("Tolerância", "Diferença aceita, em % do saldo no sistema, por classe. Com saldo zero, qualquer diferença fica fora."),
        ("Limites", None),
        ("Contabilidade", "Esta planilha organiza a contagem e as diferenças. Valorização do estoque, ajustes contábeis e o Bloco H da EFD ICMS/IPI são definidos com a sua contabilidade."),
    ]
    linha = 5
    for titulo, texto in passos:
        ws.cell(row=linha, column=1, value=titulo).font = NEGRITO if texto else Font(bold=True, size=12, color=VERDE)
        if texto:
            c = ws.cell(row=linha, column=2, value=texto)
            c.alignment = Alignment(wrap_text=True, vertical="top")
        linha += 1 if texto else 1
    larguras(ws, {"A": 26, "B": 110})


# ------------------------------------------------------------------- Contagem

EXEMPLOS = [
    ("MP-0101", "Chapa aço 1020 3mm", "A-01-02", "kg", "A", 9.8, 12500, 12480, None),
    ("MP-0102", "Barra redonda 1045 50mm", "A-01-04", "kg", "A", 11.2, 3200, 2950, 2960),
    ("CO-0310", "Rolamento 6205 ZZ", "B-03-01", "pç", "B", 38.5, 140, 128, None),
    ("CO-0412", "Parafuso sext. M10x40", "B-05-03", "pç", "C", 0.42, 5000, 4920, None),
    ("EM-0021", "Caixa de papelão 40x30x20", "C-02-01", "pç", "C", 4.1, 800, 0, 0),
    ("MP-0215", "Tinta pó epóxi cinza", "A-04-02", "kg", "B", 46.0, 260, None, None),
]

COLUNAS = [
    ("A", "Código", 14), ("B", "Descrição", 32), ("C", "Local", 11), ("D", "Unidade", 9), ("E", "Classe (A/B/C)", 9),
    ("F", "Custo unitário (R$)", 13), ("G", "Saldo no sistema", 13), ("H", "1ª contagem", 12), ("I", "2ª contagem", 12),
    ("J", "Contagem final", 12), ("K", "Diferença (qtd)", 12), ("L", "Diferença (R$)", 15), ("M", "Status", 12),
    ("N", "Diferença em módulo (R$)", 15), ("O", "Ordem (auxiliar)", 10),
]


def formulas_da_linha(r: int) -> dict[str, str]:
    tolerancia = f"IFERROR(VLOOKUP(E{r},Tolerancias,2,FALSE),0)"
    return {
        "J": f'=IF(A{r}="","",IF(I{r}<>"",I{r},IF(H{r}<>"",H{r},"")))',
        "K": f'=IF(J{r}="","",J{r}-G{r})',
        "L": f'=IF(K{r}="","",K{r}*F{r})',
        "M": f'=IF(A{r}="","",IF(J{r}="","Pendente",IF(ABS(K{r})<=ABS(G{r})*{tolerancia},"OK",IF(I{r}="","Recontar","Divergente"))))',
        "N": f'=IF(L{r}="",0,ABS(L{r}))',
        "O": f"=IF(N{r}>0,N{r}+ROW()/1000000000,0)",
    }


def formatar_linha(ws, r: int) -> None:
    for col, _, _ in COLUNAS:
        c = ws[f"{col}{r}"]
        c.border = BORDA
        c.fill = FUNDO_FORMULA if col >= "J" else FUNDO_ENTRADA
    for col in "GHIJK":
        ws[f"{col}{r}"].number_format = QTD
    ws[f"F{r}"].number_format = REAIS
    ws[f"L{r}"].number_format = REAIS
    ws[f"N{r}"].number_format = REAIS


def aba_contagem(wb: Workbook) -> None:
    ws = wb.create_sheet("Contagem")
    cabecalho(ws, 1, [t for _, t, _ in COLUNAS])
    larguras(ws, {col: w for col, _, w in COLUNAS})
    ws.row_dimensions[1].height = 34
    for r in range(PRIMEIRA, ULTIMA + 1):
        for col, formula in formulas_da_linha(r).items():
            ws[f"{col}{r}"] = formula
        formatar_linha(ws, r)
    for i, linha in enumerate(EXEMPLOS):
        for col, valor in zip("ABCDEFGHI", linha):
            if valor is not None:
                ws[f"{col}{PRIMEIRA + i}"] = valor
    classe = DataValidation(type="list", formula1='"A,B,C"', allow_blank=True)
    ws.add_data_validation(classe)
    classe.add(f"E{PRIMEIRA}:E{ULTIMA}")
    alvo = f"M{PRIMEIRA}:M{ULTIMA}"
    for valor, cor in (("OK", "D7F3E6"), ("Recontar", "FFF0C7"), ("Divergente", "FBD9D5")):
        ws.conditional_formatting.add(alvo, CellIsRule(operator="equal", formula=[f'"{valor}"'], fill=PatternFill("solid", fgColor=cor)))
    ws.column_dimensions["O"].hidden = True
    ws.freeze_panes = "C2"
    ws.auto_filter.ref = f"A1:N{ULTIMA}"
    ws.page_setup.orientation = "landscape"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_title_rows = "1:1"


# --------------------------------------------------------------------- Resumo

def bloco_indicadores(ws) -> None:
    linhas = [
        (9, "Itens na lista", f"=COUNTA({faixa('A')})", "0"),
        (10, "Itens contados", f"={CONTADO}", "0"),
        (11, "Pendentes de contagem", f'=COUNTIF({STATUS},"Pendente")', "0"),
        (12, "Para recontar (fora da tolerância na 1ª)", f'=COUNTIF({STATUS},"Recontar")', "0"),
        (13, "Divergentes (fora da tolerância após a 2ª)", f'=COUNTIF({STATUS},"Divergente")', "0"),
        (14, "Acuracidade por item", '=IF(B10=0,"",(B10-B12-B13)/B10)', PCT),
        (15, "Valor no sistema dos itens contados", f'=SUMPRODUCT(({STATUS}="OK")+({STATUS}="Recontar")+({STATUS}="Divergente"),{faixa("F")},{faixa("G")})', REAIS),
        (16, "Divergência em módulo (falta + sobra)", f"=SUM({faixa('N')})", REAIS),
        (17, "Acuracidade por valor", '=IF(B15<=0,"",MAX(0,1-B16/B15))', PCT),
        (18, "Ajuste líquido (sobra − falta)", f"=SUM({faixa('L')})", REAIS),
    ]
    ws["A8"] = "Indicadores"
    ws["A8"].font = Font(bold=True, size=12, color=VERDE)
    for linha, rotulo, formula, formato in linhas:
        ws.cell(row=linha, column=1, value=rotulo).border = BORDA
        c = ws.cell(row=linha, column=2, value=formula)
        c.number_format = formato
        c.fill = FUNDO_FORMULA
        c.border = BORDA
    for linha in (14, 17):
        ws.cell(row=linha, column=1).font = NEGRITO
        ws.cell(row=linha, column=2).font = Font(bold=True, size=13, color=VERDE)


def bloco_por_classe(ws) -> None:
    ws["A20"] = "Por classe"
    ws["A20"].font = Font(bold=True, size=12, color=VERDE)
    cabecalho(ws, 21, ["Classe", "Itens contados", "Fora da tolerância", "Acuracidade por item"])
    for i, classe in enumerate("ABC"):
        r = 22 + i
        e = faixa("E")
        contados = " + ".join(f'COUNTIFS({e},"{classe}",{STATUS},"{s}")' for s in ("OK", "Recontar", "Divergente"))
        fora = " + ".join(f'COUNTIFS({e},"{classe}",{STATUS},"{s}")' for s in ("Recontar", "Divergente"))
        ws.cell(row=r, column=1, value=classe)
        ws.cell(row=r, column=2, value=f"={contados}")
        ws.cell(row=r, column=3, value=f"={fora}")
        ws.cell(row=r, column=4, value=f'=IF(B{r}=0,"",(B{r}-C{r})/B{r})').number_format = PCT
        for col in range(1, 5):
            ws.cell(row=r, column=col).border = BORDA


def bloco_maiores(ws) -> None:
    ws["A27"] = "As dez maiores divergências em reais (em módulo)"
    ws["A27"].font = Font(bold=True, size=12, color=VERDE)
    cabecalho(ws, 28, ["#", "Código", "Descrição", "Diferença (qtd)", "Diferença (R$)"])
    ordem = faixa("O")
    for k in range(1, 11):
        r = 28 + k
        maior = f"LARGE({ordem},{k})"
        linha = f"MATCH({maior},{ordem},0)"
        ws.cell(row=r, column=1, value=k)
        for col, origem, formato in ((2, "A", None), (3, "B", None), (4, "K", QTD), (5, "L", REAIS)):
            c = ws.cell(row=r, column=col, value=f'=IFERROR(IF({maior}=0,"",INDEX({faixa(origem)},{linha})),"")')
            if formato:
                c.number_format = formato
        for col in range(1, 6):
            ws.cell(row=r, column=col).border = BORDA


def aba_resumo(wb: Workbook) -> None:
    ws = wb.create_sheet("Resumo")
    ws["A1"] = "Resumo do inventário"
    ws["A1"].font = TITULO
    ws["A3"] = "Tolerância por classe (% do saldo no sistema) · exemplo, ajuste à sua regra"
    ws["A3"].font = NEGRITO
    for i, (classe, tolerancia) in enumerate((("A", 0), ("B", 0.02), ("C", 0.05))):
        ws.cell(row=4 + i, column=1, value=classe).border = BORDA
        c = ws.cell(row=4 + i, column=2, value=tolerancia)
        c.number_format = PCT
        c.fill = FUNDO_PARAMETRO
        c.border = BORDA
    wb.defined_names["Tolerancias"] = DefinedName("Tolerancias", attr_text="Resumo!$A$4:$B$6")
    bloco_indicadores(ws)
    bloco_por_classe(ws)
    bloco_maiores(ws)
    larguras(ws, {"A": 44, "B": 22, "C": 34, "D": 18, "E": 18})


# ------------------------------------------------------------- Plano rotativo

def aba_plano(wb: Workbook) -> None:
    ws = wb.create_sheet("Plano rotativo")
    ws["A1"] = "Plano de inventário rotativo"
    ws["A1"].font = TITULO
    ws["A2"] = "Cada classe é contada um número de vezes por ano. Os valores amarelos são exemplo (A mensal, B trimestral, C semestral): ajuste à sua operação."
    ws["A2"].font = NOTA
    cabecalho(ws, 4, ["Classe", "Itens na classe", "Contagens por ano", "Uma volta a cada (semanas)", "Contagens no ano"])
    for i, (classe, vezes) in enumerate((("A", 12), ("B", 4), ("C", 2))):
        r = 5 + i
        ws.cell(row=r, column=1, value=classe)
        ws.cell(row=r, column=2, value=f'=COUNTIF({faixa("E")},"{classe}")').fill = FUNDO_FORMULA
        ws.cell(row=r, column=3, value=vezes).fill = FUNDO_PARAMETRO
        ws.cell(row=r, column=4, value=f'=IF(C{r}=0,"",ROUND($B$11/C{r},1))').fill = FUNDO_FORMULA
        ws.cell(row=r, column=5, value=f"=B{r}*C{r}").fill = FUNDO_FORMULA
        for col in range(1, 6):
            ws.cell(row=r, column=col).border = BORDA
    ws["A8"] = "Total"
    ws["A8"].font = NEGRITO
    ws["E8"] = "=SUM(E5:E7)"
    ws["E8"].font = NEGRITO
    ws["A10"] = "Calendário"
    ws["A10"].font = Font(bold=True, size=12, color=VERDE)
    for r, rotulo, valor in ((11, "Semanas de contagem no ano", 48), (12, "Dias de contagem por semana", 5)):
        ws.cell(row=r, column=1, value=rotulo)
        ws.cell(row=r, column=2, value=valor).fill = FUNDO_PARAMETRO
    ws["A14"] = "Itens a contar por semana"
    ws["B14"] = '=IF(B11=0,"",ROUNDUP(E8/B11,0))'
    ws["A15"] = "Itens a contar por dia"
    ws["B15"] = '=IF(OR(B11=0,B12=0),"",ROUNDUP(E8/B11/B12,0))'
    for ref in ("A14", "A15"):
        ws[ref].font = NEGRITO
    for ref in ("B14", "B15"):
        ws[ref].font = Font(bold=True, size=13, color=VERDE)
        ws[ref].fill = FUNDO_FORMULA
    ws["A17"] = "Itens na classe vem da aba Contagem. Se a sua lista de contagem não tem o cadastro inteiro, digite o número de itens por classe por cima da fórmula."
    ws["A17"].font = NOTA
    larguras(ws, {"A": 34, "B": 16, "C": 18, "D": 26, "E": 18})


def main() -> None:
    wb = Workbook()
    wb.properties.creator = "Origami Lab"
    wb.properties.title = "Planilha de inventário de estoque"
    aba_instrucoes(wb)
    aba_contagem(wb)
    aba_resumo(wb)
    aba_plano(wb)
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    wb.save(SAIDA)
    print(f"ok: {SAIDA}")


if __name__ == "__main__":
    main()
