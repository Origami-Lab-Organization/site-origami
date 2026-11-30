"""Gera public/ferramentas/planilha-de-estoque-de-seguranca.xlsx.

Planilha do Kit da Fábrica: estoque de segurança e ponto de pedido com
fórmulas vivas (o Excel recalcula ao trocar os números). Mesma conta da
calculadora em src/lib/ferramentas/estoque-de-seguranca.ts:

    ES = z × √(LT × σd² + d² × σLT²);  PP = d × LT + ES

Rodar da raiz do repositório:  python3 scripts/gerar-planilha-estoque-de-seguranca.py
As fórmulas usam os nomes clássicos (NORMSINV, STDEV), que o Excel em
português mostra como INV.NORMP e DESVPAD.
"""

from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

DESTINO = Path(__file__).resolve().parent.parent / "public" / "ferramentas" / "planilha-de-estoque-de-seguranca.xlsx"

VERDE = "12795D"
TINTA = "0D1426"
ENTRADA = PatternFill("solid", fgColor="FFF6D6")
CABECALHO = PatternFill("solid", fgColor="E6F4EE")
RESULTADO = PatternFill("solid", fgColor="EAF7F1")
FINA = Side(style="thin", color="DCE3DF")
BORDA = Border(left=FINA, right=FINA, top=FINA, bottom=FINA)

TITULO = Font(name="Calibri", size=16, bold=True, color=TINTA)
SUBTITULO = Font(name="Calibri", size=10, italic=True, color="6C7B73")
NEGRITO = Font(name="Calibri", size=11, bold=True, color=TINTA)
ROTULO = Font(name="Calibri", size=11, color=TINTA)
SECAO = Font(name="Calibri", size=11, bold=True, color=VERDE)

INTEIRO = "#,##0"
DECIMAL = "#,##0.00"
PORCENTO = "0.0%"
REAIS = '"R$" #,##0.00'

LINHAS_DE_ITENS = 200


def celula(ws, ref, valor, fonte=ROTULO, formato=None, preenchimento=None):
    c = ws[ref]
    c.value = valor
    c.font = fonte
    c.border = BORDA
    if formato:
        c.number_format = formato
    if preenchimento:
        c.fill = preenchimento
    return c


def linha(ws, numero, rotulo, valor, formato, preenchimento, ajuda=""):
    celula(ws, f"A{numero}", rotulo)
    celula(ws, f"B{numero}", valor, NEGRITO if preenchimento is RESULTADO else ROTULO, formato, preenchimento)
    if ajuda:
        ws[f"C{numero}"].value = ajuda
        ws[f"C{numero}"].font = SUBTITULO
        ws[f"C{numero}"].alignment = Alignment(wrap_text=True, vertical="top")


def validar_nivel(ws, intervalo):
    dv = DataValidation(type="decimal", operator="between", formula1="0.5", formula2="0.9999", allow_blank=True)
    dv.error = "Use um nível de serviço entre 50% e 99,99%."
    dv.errorTitle = "Nível de serviço"
    ws.add_data_validation(dv)
    dv.add(intervalo)


def aba_calculo(wb):
    ws = wb.active
    ws.title = "Cálculo"
    ws["A1"].value = "Estoque de segurança e ponto de pedido"
    ws["A1"].font = TITULO
    ws["A2"].value = "Células amarelas: troque pelos números do item. Verdes: calculadas. Kit da Fábrica · origamilab.com.br"
    ws["A2"].font = SUBTITULO

    ws["A3"].value = "ENTRADAS"
    ws["A3"].font = SECAO
    entradas = [
        (4, "Consumo médio por dia (un/dia)", 20, DECIMAL, "Mesma contagem de dias do prazo. Tem o consumo por mês? Use o bloco ao lado."),
        (5, "Desvio padrão do consumo diário (un/dia)", 6, DECIMAL, "Zero se o consumo é praticamente constante."),
        (6, "Prazo de reposição (dias)", 10, DECIMAL, "Do pedido ao material disponível para uso."),
        (7, "Desvio padrão do prazo (dias)", 2, DECIMAL, "Zero se o fornecedor sempre entrega no prazo."),
        (8, "Nível de serviço", 0.95, PORCENTO, "Chance de não faltar durante um ciclo de reposição."),
        (9, "Lote de compra (un)", 400, INTEIRO, "Opcional: para estoque máximo e médio."),
        (10, "Custo unitário (R$)", 35, REAIS, "Opcional: para o valor parado no estoque de segurança."),
        (11, "Custo anual de manter estoque (% do valor)", 0.25, PORCENTO, "Opcional: capital, armazenagem, seguro e perdas. Use o número da sua controladoria."),
    ]
    for numero, rotulo, valor, formato, ajuda in entradas:
        linha(ws, numero, rotulo, valor, formato, ENTRADA, ajuda)
    validar_nivel(ws, "B8")

    ws["A13"].value = "RESULTADOS"
    ws["A13"].font = SECAO
    resultados = [
        (14, "z do nível de serviço", "=NORMSINV(B8)", "0.000", "INV.NORMP.N(nível) no Excel em português."),
        (15, "Desvio da demanda durante o prazo (un)", "=SQRT(B6*B5^2+B4^2*B7^2)", DECIMAL, "√(LT × σd² + d² × σLT²)"),
        (16, "Estoque de segurança (un)", "=B14*B15", DECIMAL, "z × desvio da demanda no prazo"),
        (17, "Estoque de segurança, arredondado (un)", "=ROUNDUP(B16,0)", INTEIRO, "Sempre para cima: não existe meia peça na prateleira."),
        (18, "Consumo médio durante o prazo (un)", "=B4*B6", DECIMAL, "d × LT"),
        (19, "Ponto de pedido (un)", "=ROUNDUP(B18+B16,0)", INTEIRO, "Comprar quando o saldo chegar a este número."),
        (20, "Estoque máximo (un)", '=IF(B9="","",B17+B9)', INTEIRO, "Estoque de segurança + lote"),
        (21, "Estoque médio (un)", '=IF(B9="","",B17+B9/2)', INTEIRO, "Estoque de segurança + lote ÷ 2"),
        (22, "Valor do estoque de segurança (R$)", '=IF(B10="","",B17*B10)', REAIS, ""),
        (23, "Custo anual de manter o estoque de segurança (R$)", '=IF(OR(B10="",B11=""),"",B22*B11)', REAIS, ""),
        (24, "Cobertura do estoque de segurança (dias)", "=IF(B4>0,B16/B4,\"\")", DECIMAL, "Dias de consumo médio que a reserva cobre."),
        (25, "Parte da reserva que vem da variação do prazo", "=IF(B15>0,(B4^2*B7^2)/B15^2,\"\")", PORCENTO, "Alta? Negociar prazo firme reduz mais estoque que prever melhor o consumo."),
    ]
    for numero, rotulo, formula, formato, ajuda in resultados:
        linha(ws, numero, rotulo, formula, formato, RESULTADO, ajuda)

    ws["E3"].value = "DO MÊS PARA O DIA"
    ws["E3"].font = SECAO
    mensal = [
        (4, "Consumo médio por mês (un)", 440, ENTRADA, DECIMAL),
        (5, "Desvio padrão mensal (un)", 44, ENTRADA, DECIMAL),
        (6, "Dias de consumo no mês", 22, ENTRADA, INTEIRO),
        (7, "Consumo médio por dia", "=IF(F6>0,F4/F6,\"\")", RESULTADO, DECIMAL),
        (8, "Desvio padrão diário", "=IF(F6>0,F5/SQRT(F6),\"\")", RESULTADO, DECIMAL),
    ]
    for numero, rotulo, valor, preenchimento, formato in mensal:
        celula(ws, f"E{numero}", rotulo)
        celula(ws, f"F{numero}", valor, NEGRITO if preenchimento is RESULTADO else ROTULO, formato, preenchimento)
    ws["E9"].value = "Copie F7 e F8 para B4 e B5. O desvio diário divide pela raiz dos dias."
    ws["E9"].font = SUBTITULO

    ws.column_dimensions["A"].width = 48
    ws.column_dimensions["B"].width = 16
    ws.column_dimensions["C"].width = 62
    ws.column_dimensions["D"].width = 3
    ws.column_dimensions["E"].width = 30
    ws.column_dimensions["F"].width = 14
    ws.freeze_panes = "A4"


COLUNAS = [
    ("Código", None, 14, None),
    ("Descrição", None, 30, None),
    ("Consumo médio (un/dia)", None, 14, DECIMAL),
    ("Desvio do consumo (un/dia)", None, 14, DECIMAL),
    ("Prazo (dias)", None, 10, DECIMAL),
    ("Desvio do prazo (dias)", None, 12, DECIMAL),
    ("Nível de serviço", None, 11, PORCENTO),
    ("Lote (un)", None, 10, INTEIRO),
    ("Custo unitário (R$)", None, 13, REAIS),
    ("z", '=IF(C{n}="","",NORMSINV(G{n}))', 8, "0.000"),
    ("Estoque de segurança (un)", '=IF(C{n}="","",ROUNDUP(J{n}*SQRT(E{n}*D{n}^2+C{n}^2*F{n}^2),0))', 14, INTEIRO),
    ("Ponto de pedido (un)", '=IF(C{n}="","",ROUNDUP(C{n}*E{n}+J{n}*SQRT(E{n}*D{n}^2+C{n}^2*F{n}^2),0))', 13, INTEIRO),
    ("Estoque máximo (un)", '=IF(OR(C{n}="",H{n}=""),"",K{n}+H{n})', 13, INTEIRO),
    ("Valor do estoque de segurança (R$)", '=IF(OR(C{n}="",I{n}=""),"",K{n}*I{n})', 16, REAIS),
]

EXEMPLOS = [
    ("MP-001", "Chapa de aço 3 mm (exemplo)", 20, 6, 10, 2, 0.95, 400, 35),
    ("MP-002", "Tinta pó epóxi (exemplo)", 8, 3, 15, 4, 0.98, 120, 60),
    ("MRO-010", "Rolamento 6205 (exemplo)", 1.5, 1.2, 20, 5, 0.99, 20, 48),
]


def aba_itens(wb):
    ws = wb.create_sheet("Vários itens")
    ws["A1"].value = "Estoque de segurança e ponto de pedido por item"
    ws["A1"].font = TITULO
    ws["A2"].value = "Uma linha por item. Preencha as colunas amarelas; as verdes calculam sozinhas. Apague as três linhas de exemplo."
    ws["A2"].font = SUBTITULO
    for i, (nome, _, largura, _) in enumerate(COLUNAS, start=1):
        c = ws.cell(row=4, column=i, value=nome)
        c.font = NEGRITO
        c.fill = CABECALHO
        c.border = BORDA
        c.alignment = Alignment(wrap_text=True, vertical="center")
        ws.column_dimensions[c.column_letter].width = largura
    ws.row_dimensions[4].height = 46
    for n in range(5, 5 + LINHAS_DE_ITENS):
        exemplo = EXEMPLOS[n - 5] if n - 5 < len(EXEMPLOS) else None
        for i, (_, formula, _, formato) in enumerate(COLUNAS, start=1):
            c = ws.cell(row=n, column=i)
            c.border = BORDA
            if formula:
                c.value = formula.format(n=n)
                c.fill = RESULTADO
            else:
                c.value = exemplo[i - 1] if exemplo else None
                c.fill = ENTRADA
            if formato:
                c.number_format = formato
    validar_nivel(ws, f"G5:G{4 + LINHAS_DE_ITENS}")
    ws.freeze_panes = "C5"


def aba_historico(wb):
    ws = wb.create_sheet("Histórico mensal")
    ws["A1"].value = "Do histórico de consumo para a média e o desvio"
    ws["A1"].font = TITULO
    ws["A2"].value = "Cole de 6 a 24 meses de consumo do item na coluna B (sem devoluções e estornos)."
    ws["A2"].font = SUBTITULO
    celula(ws, "A4", "Mês", NEGRITO, preenchimento=CABECALHO)
    celula(ws, "B4", "Consumo (un)", NEGRITO, preenchimento=CABECALHO)
    exemplo = [400, 440, 360, 420, 380, 460]
    for i in range(24):
        celula(ws, f"A{5 + i}", i + 1, formato=INTEIRO)
        celula(ws, f"B{5 + i}", exemplo[i] if i < len(exemplo) else None, formato=DECIMAL, preenchimento=ENTRADA)
    resumo = [
        (4, "Meses informados", "=COUNT(B5:B28)", INTEIRO, RESULTADO),
        (5, "Consumo médio por mês", "=IF(E4>0,AVERAGE(B5:B28),\"\")", DECIMAL, RESULTADO),
        (6, "Desvio padrão mensal (amostral)", "=IF(E4>1,STDEV(B5:B28),\"\")", DECIMAL, RESULTADO),
        (7, "Dias de consumo no mês", 22, INTEIRO, ENTRADA),
        (8, "Consumo médio por dia", "=IF(AND(E4>0,E7>0),E5/E7,\"\")", DECIMAL, RESULTADO),
        (9, "Desvio padrão diário", "=IF(AND(E4>1,E7>0),E6/SQRT(E7),\"\")", DECIMAL, RESULTADO),
        (10, "Prazo de reposição (dias)", 10, DECIMAL, ENTRADA),
        (11, "Método simples: (máximo − média) × prazo", "=IF(AND(E4>0,E7>0),(MAX(B5:B28)-E5)*E10/E7,\"\")", DECIMAL, RESULTADO),
    ]
    for numero, rotulo, valor, formato, preenchimento in resumo:
        celula(ws, f"D{numero}", rotulo)
        celula(ws, f"E{numero}", valor, NEGRITO if preenchimento is RESULTADO else ROTULO, formato, preenchimento)
    ws["D13"].value = "Leve E8 e E9 para a aba Cálculo (B4 e B5). O método simples fica só para comparação:"
    ws["D14"].value = "ele ignora o nível de serviço e a variação do prazo."
    ws["D13"].font = SUBTITULO
    ws["D14"].font = SUBTITULO
    ws.column_dimensions["A"].width = 8
    ws.column_dimensions["B"].width = 16
    ws.column_dimensions["C"].width = 3
    ws.column_dimensions["D"].width = 44
    ws.column_dimensions["E"].width = 16


def main():
    wb = Workbook()
    aba_calculo(wb)
    aba_itens(wb)
    aba_historico(wb)
    wb.properties.title = "Estoque de segurança e ponto de pedido"
    wb.properties.creator = "Origami Lab"
    DESTINO.parent.mkdir(parents=True, exist_ok=True)
    wb.save(DESTINO)
    print(f"ok: {DESTINO}")


if __name__ == "__main__":
    main()
