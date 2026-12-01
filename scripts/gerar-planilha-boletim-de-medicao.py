"""Gera public/ferramentas/planilha-de-boletim-de-medicao.xlsx.

Modelo de boletim de medição do guia /boletim-de-medicao: dados do contrato e
da medição, o boletim com as colunas do guia (contratado, acumulado, medido no
período, saldo, glosa, valor aprovado e evidência), o controle de glosas e a
margem do período por item (valor medido x custo apropriado). Fórmulas vivas,
sem macro. As linhas de EXEMPLO repetem o exemplo do guia (escavação de
1.000 m³ com 620 m³ acumulados e 180 m³ medidos: acumulado 800, saldo 200).

Uso: python3 scripts/gerar-planilha-boletim-de-medicao.py
"""

from datetime import date
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

SAIDA = Path(__file__).resolve().parent.parent / "public" / "ferramentas" / "planilha-de-boletim-de-medicao.xlsx"
PAGINA = "https://www.origamilab.com.br/boletim-de-medicao"
RDO = "https://www.origamilab.com.br/rdo-diario-de-obra"
RODAPE = "Origami Lab · origamilab.com.br/boletim-de-medicao"

PRIMEIRA, ULTIMA = 6, 205  # linhas de itens nas abas Boletim e Margem
G_PRIMEIRA, G_ULTIMA = 5, 104  # linhas da aba Glosas

TINTA = "0D1426"
VERDE = "12795D"
FUNDO_ENTRADA = PatternFill("solid", fgColor="FFFFFF")
FUNDO_FORMULA = PatternFill("solid", fgColor="EEF2F0")
FUNDO_CABECALHO = PatternFill("solid", fgColor=TINTA)
FUNDO_TOTAL = PatternFill("solid", fgColor="E6F4EE")
ALERTA = PatternFill("solid", fgColor="FBD9D5")
ATENCAO = PatternFill("solid", fgColor="FFF0C7")
FINO = Side(style="thin", color="DCE3DF")
BORDA = Border(left=FINO, right=FINO, top=FINO, bottom=FINO)
TITULO = Font(name="Calibri", size=16, bold=True, color=TINTA)
SECAO = Font(name="Calibri", size=12, bold=True, color=VERDE)
NEGRITO = Font(name="Calibri", bold=True, color=TINTA)
CABECALHO = Font(name="Calibri", bold=True, color="FFFFFF")
NOTA = Font(name="Calibri", italic=True, color="6C7B73")
LINK = Font(color=VERDE, underline="single")
VERMELHO = Font(name="Calibri", bold=True, color="B42318")

QTD = "#,##0.00"
REAIS = '"R$" #,##0.00;[Red]-"R$" #,##0.00'
PCT = "0.0%"
DATA = "dd/mm/yyyy"
TEXTO = "@"


def cabecalho(ws, linha: int, titulos: list[str], coluna_inicial: int = 1) -> None:
    for i, t in enumerate(titulos, start=coluna_inicial):
        c = ws.cell(row=linha, column=i, value=t)
        c.font = CABECALHO
        c.fill = FUNDO_CABECALHO
        c.alignment = Alignment(wrap_text=True, vertical="center")
        c.border = BORDA
    ws.row_dimensions[linha].height = 34


def larguras(ws, valores: dict[str, float]) -> None:
    for col, w in valores.items():
        ws.column_dimensions[col].width = w


def impressao(ws, paisagem: bool = True, titulos: str | None = None) -> None:
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.orientation = "landscape" if paisagem else "portrait"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    if titulos:
        ws.print_title_rows = titulos
    ws.oddFooter.center.text = RODAPE
    ws.oddFooter.right.text = "Página &P de &N"


def titulo_da_aba(ws, titulo: str, nota: str) -> None:
    ws["A1"] = titulo
    ws["A1"].font = TITULO
    ws["A2"] = nota
    ws["A2"].font = NOTA


# ------------------------------------------------------------------ Instruções

def aba_instrucoes(wb: Workbook) -> None:
    ws = wb.active
    ws.title = "Instruções"
    ws["A1"] = "Planilha de boletim de medição"
    ws["A1"].font = TITULO
    ws["A2"] = "Modelo grátis · Origami Lab"
    ws["A2"].font = NOTA
    ws["A3"] = PAGINA
    ws["A3"].hyperlink = PAGINA
    ws["A3"].font = LINK
    passos = [
        ("Como usar", None),
        ("1. Contrato", "Na aba Contrato, preencha contratante, contratada, número do contrato, obra, número da medição, período, data-base dos preços e versão do boletim."),
        ("2. Itens do contrato", "Na aba Boletim, cole a planilha contratual: item ou código da EAP, descrição, unidade, quantidade contratada vigente (já com os aditivos) e preço unitário. Linhas 6 a 205."),
        ("3. Acumulado anterior", "Informe o acumulado medido até o boletim anterior. No mês seguinte, copie a coluna Acumulado atual e cole como valores na coluna Acumulado anterior."),
        ("4. Medido no período", "Lance a quantidade executada e comprovada no período. Cada linha precisa de evidência: RDO, foto, levantamento, ticket de balança ou folha de horas."),
        ("5. Glosa", "Se o cliente ou o fiscal não aceitar parte da quantidade, lance a glosa e o motivo. O valor aprovado já desconta a glosa. Registre a pendência na aba Glosas."),
        ("6. Alertas", "A coluna Alerta avisa quando o saldo fica negativo (a execução passou do contratado: o aditivo vem antes da medição), quando a glosa é maior que o medido e quando há medição sem evidência."),
        ("7. Margem", "Na aba Margem, informe o custo apropriado de cada item no mesmo período. A margem do contrato aparece durante a obra, e não só no encerramento."),
        ("8. Aprovação e nota", "Depois da aprovação, registre aprovador, data e número da nota fiscal na aba Contrato. O valor aprovado do boletim precisa bater com a nota."),
        ("Exemplo", "As linhas 6 a 10 da aba Boletim, a primeira linha da aba Glosas e os custos da aba Margem são EXEMPLO. Apague os valores digitados (células brancas) antes de usar; as fórmulas (células cinza) continuam."),
        ("Fórmulas", None),
        ("Valor contratado", "Quantidade contratada vigente × preço unitário."),
        ("Acumulado atual", "Acumulado anterior + medido no período."),
        ("Saldo", "Quantidade contratada vigente − acumulado atual. Não pode ficar negativo."),
        ("Valor do período", "Medido no período × preço unitário."),
        ("Valor aprovado", "(Medido no período − glosa) × preço unitário."),
        ("Margem do período", "Valor medido no período − custo apropriado no período (mão de obra, equipamentos, materiais e subcontratados)."),
        ("Limites", None),
        ("Contratos públicos", "Em contratos regidos pela Lei 14.133/2021, siga o critério de medição do contrato e do edital. Nos regimes de preço global, integrada e semi-integrada, a medição segue etapas do cronograma, não quantidades de itens."),
        ("Quando a planilha deixa de bastar", "Muitos contratos ao mesmo tempo, um formato de boletim por cliente, quantidades digitadas de novo a partir do campo e custo que vive no ERP. Aí o problema deixa de ser a fórmula e passa a ser a origem do dado."),
        ("RDO", f"As quantidades do período podem vir da aba Quantidades da planilha de RDO: {RDO}"),
    ]
    linha = 5
    for titulo, texto in passos:
        ws.cell(row=linha, column=1, value=titulo).font = NEGRITO if texto else SECAO
        if texto:
            c = ws.cell(row=linha, column=2, value=texto)
            c.alignment = Alignment(wrap_text=True, vertical="top")
        linha += 1
    larguras(ws, {"A": 30, "B": 110})
    impressao(ws, paisagem=False)


# -------------------------------------------------------------------- Contrato

CAMPOS_DO_CONTRATO = [
    ("Contratante", "Cliente Exemplo S.A.", None),
    ("Contratada", "Sua Empresa Engenharia Ltda.", None),
    ("Nº do contrato", "CT-2026-014", None),
    ("Obra", "Ampliação do pátio de estocagem", None),
    ("Nº da medição", 9, "0"),
    ("Início do período", date(2026, 11, 1), DATA),
    ("Fim do período (data de corte)", date(2026, 11, 30), DATA),
    ("Data-base dos preços", date(2026, 3, 1), DATA),
    ("Versão do boletim", "1", TEXTO),
    ("Enviado ao cliente em", date(2026, 12, 2), DATA),
    ("Aprovado por", "", None),
    ("Data de aprovação", None, DATA),
    ("Nº da nota fiscal", "", TEXTO),
]

LINHA_CONTRATO = 4  # primeira linha dos campos; a ordem acima define o resto


def ref_contrato(rotulo: str) -> str:
    indice = [c[0] for c in CAMPOS_DO_CONTRATO].index(rotulo)
    return f"Contrato!$B${LINHA_CONTRATO + indice}"


def aba_contrato(wb: Workbook) -> None:
    ws = wb.create_sheet("Contrato")
    titulo_da_aba(ws, "Dados do contrato e da medição", "Valores de EXEMPLO: troque pelos do seu contrato. Células brancas são para preencher; cinza são calculadas.")
    for i, (rotulo, valor, formato) in enumerate(CAMPOS_DO_CONTRATO):
        r = LINHA_CONTRATO + i
        a = ws.cell(row=r, column=1, value=rotulo)
        a.font = NEGRITO
        a.border = BORDA
        b = ws.cell(row=r, column=2, value=valor if valor != "" else None)
        b.fill = FUNDO_ENTRADA
        b.border = BORDA
        if formato:
            b.number_format = formato
    r = LINHA_CONTRATO + len(CAMPOS_DO_CONTRATO) + 1
    ws.cell(row=r, column=1, value="Resumo do boletim").font = SECAO
    resumo = [
        ("Valor contratado (R$)", f"=SUM(Boletim!F{PRIMEIRA}:F{ULTIMA})"),
        ("Valor medido no período (R$)", f"=SUM(Boletim!L{PRIMEIRA}:L{ULTIMA})"),
        ("Glosa no período (R$)", f"=SUM(Boletim!L{PRIMEIRA}:L{ULTIMA})-SUM(Boletim!O{PRIMEIRA}:O{ULTIMA})"),
        ("Valor aprovado no período (R$) · confira com a nota", f"=SUM(Boletim!O{PRIMEIRA}:O{ULTIMA})"),
        ("Alertas no boletim", f"=SUMPRODUCT((LEN(Boletim!Q{PRIMEIRA}:Q{ULTIMA})>0)*1)"),
    ]
    for i, (rotulo, formula) in enumerate(resumo, start=1):
        a = ws.cell(row=r + i, column=1, value=rotulo)
        a.border = BORDA
        b = ws.cell(row=r + i, column=2, value=formula)
        b.fill = FUNDO_FORMULA
        b.border = BORDA
        b.number_format = "0" if "Alertas" in rotulo else REAIS
    ws.cell(row=r + 4, column=1).font = NEGRITO
    ws.cell(row=r + 4, column=2).font = Font(bold=True, size=13, color=VERDE)
    larguras(ws, {"A": 46, "B": 40})
    impressao(ws, paisagem=False)


# --------------------------------------------------------------------- Boletim

COLUNAS = [
    ("A", "Item / EAP", 10, "entrada"),
    ("B", "Descrição do serviço", 44, "entrada"),
    ("C", "Unidade", 9, "entrada"),
    ("D", "Qtd. contratada vigente", 13, "entrada"),
    ("E", "Preço unitário (R$)", 14, "entrada"),
    ("F", "Valor contratado (R$)", 16, "formula"),
    ("G", "Acumulado anterior (qtd)", 13, "entrada"),
    ("H", "Medido no período (qtd)", 13, "entrada"),
    ("I", "Acumulado atual (qtd)", 13, "formula"),
    ("J", "Saldo (qtd)", 12, "formula"),
    ("K", "% executado", 10, "formula"),
    ("L", "Valor do período (R$)", 16, "formula"),
    ("M", "Glosa (qtd)", 11, "entrada"),
    ("N", "Motivo da glosa", 30, "entrada"),
    ("O", "Valor aprovado no período (R$)", 16, "formula"),
    ("P", "Evidência (RDO, foto, ticket)", 30, "entrada"),
    ("Q", "Alerta", 34, "formula"),
]

EXEMPLOS = [
    # item, descrição, unidade, contratado, preço, acumulado anterior, medido, glosa, motivo, evidência
    ("1.1", "[EXEMPLO] Mobilização e instalação do canteiro", "vb", 1, 85000, 1, 0, None, None, "Termo de mobilização, set/2026"),
    ("2.1", "[EXEMPLO] Escavação mecânica de material de 1ª categoria", "m³", 1000, 18.5, 620, 180, None, None, "RDO 301 a 322; levantamento topográfico de 28/11"),
    ("2.2", "[EXEMPLO] Aterro compactado em camadas", "m³", 600, 32, 410, 240, None, None, "RDO 305 a 322; ensaios de compactação"),
    ("3.1", "[EXEMPLO] Concreto estrutural fck 30 MPa, lançado", "m³", 220, 690, 95, 40, 5, "Sem laudo de rompimento do lote 12", "RDO 305 e 311; notas da concreteira"),
    ("4.1", "[EXEMPLO] Drenagem: tubo de concreto DN 600", "m", 480, 245, 120, 96, None, None, None),
]


def formulas_do_boletim(r: int) -> dict[str, str]:
    vazio = f'A{r}=""'
    return {
        "F": f'=IF({vazio},"",D{r}*E{r})',
        "I": f'=IF({vazio},"",G{r}+H{r})',
        "J": f'=IF({vazio},"",D{r}-I{r})',
        "K": f'=IF(OR({vazio},D{r}=0),"",I{r}/D{r})',
        "L": f'=IF({vazio},"",H{r}*E{r})',
        "O": f'=IF({vazio},"",(H{r}-M{r})*E{r})',
        "Q": (
            f'=IF({vazio},"",IF(J{r}<0,"Saldo negativo: aditivo antes de medir",'
            f'IF(M{r}>H{r},"Glosa maior que o medido",'
            f'IF(AND(H{r}>0,P{r}=""),"Medido sem evidência",""))))'
        ),
    }


FORMATOS_DO_BOLETIM = {"A": TEXTO, "D": QTD, "E": REAIS, "F": REAIS, "G": QTD, "H": QTD, "I": QTD, "J": QTD, "K": PCT, "L": REAIS, "M": QTD, "O": REAIS}


def aba_boletim(wb: Workbook) -> None:
    ws = wb.create_sheet("Boletim")
    ws["A1"] = "Boletim de medição"
    ws["A1"].font = TITULO
    ws["A2"] = f'="Contrato "&{ref_contrato("Nº do contrato")}&"  ·  Obra: "&{ref_contrato("Obra")}&"  ·  Medição nº "&{ref_contrato("Nº da medição")}&"  ·  Versão "&{ref_contrato("Versão do boletim")}'
    ws["A2"].font = NEGRITO
    ws["A3"] = "Período:"
    ws["B3"] = f'=IF({ref_contrato("Início do período")}="","",{ref_contrato("Início do período")})'
    ws["C3"] = "a"
    ws["D3"] = f'=IF({ref_contrato("Fim do período (data de corte)")}="","",{ref_contrato("Fim do período (data de corte)")})'
    for ref in ("B3", "D3"):
        ws[ref].number_format = DATA
        ws[ref].alignment = Alignment(horizontal="left")
    # Totais acima do cabeçalho: ficam visíveis com o painel congelado.
    ws["A4"] = "Totais"
    ws["A4"].font = NEGRITO
    for col in ("F", "L", "O"):
        ws[f"{col}4"] = f"=SUM({col}{PRIMEIRA}:{col}{ULTIMA})"
        ws[f"{col}4"].number_format = REAIS
    ws["K4"] = f'=IF(F4=0,"",SUMPRODUCT(I{PRIMEIRA}:I{ULTIMA},E{PRIMEIRA}:E{ULTIMA})/F4)'
    ws["K4"].number_format = PCT
    ws["Q4"] = f'=SUMPRODUCT((LEN(Q{PRIMEIRA}:Q{ULTIMA})>0)*1)&" alerta(s)"'
    for col, _, _, _ in COLUNAS:
        c = ws[f"{col}4"]
        c.fill = FUNDO_TOTAL
        c.border = BORDA
        if col != "A":
            c.font = NEGRITO
    cabecalho(ws, 5, [t for _, t, _, _ in COLUNAS])
    larguras(ws, {col: w for col, _, w, _ in COLUNAS})
    for r in range(PRIMEIRA, ULTIMA + 1):
        for col, formula in formulas_do_boletim(r).items():
            ws[f"{col}{r}"] = formula
        for col, _, _, tipo in COLUNAS:
            c = ws[f"{col}{r}"]
            c.border = BORDA
            c.fill = FUNDO_FORMULA if tipo == "formula" else FUNDO_ENTRADA
            if col in FORMATOS_DO_BOLETIM:
                c.number_format = FORMATOS_DO_BOLETIM[col]
    for i, (item, descricao, unidade, contratado, preco, anterior, medido, glosa, motivo, evidencia) in enumerate(EXEMPLOS):
        r = PRIMEIRA + i
        for col, valor in zip("ABCDEGHMNP", (item, descricao, unidade, contratado, preco, anterior, medido, glosa, motivo, evidencia)):
            if valor is not None:
                ws[f"{col}{r}"] = valor
    nao_negativo = DataValidation(type="decimal", operator="greaterThanOrEqual", formula1="0", allow_blank=True,
                                  error="Use um número maior ou igual a zero.", errorTitle="Valor inválido")
    ws.add_data_validation(nao_negativo)
    for col in "DEGHM":
        nao_negativo.add(f"{col}{PRIMEIRA}:{col}{ULTIMA}")
    ws.conditional_formatting.add(f"J{PRIMEIRA}:J{ULTIMA}", FormulaRule(formula=[f"AND(ISNUMBER(J{PRIMEIRA}),J{PRIMEIRA}<0)"], fill=ALERTA, font=VERMELHO))
    ws.conditional_formatting.add(f"M{PRIMEIRA}:M{ULTIMA}", FormulaRule(formula=[f"AND(ISNUMBER(M{PRIMEIRA}),M{PRIMEIRA}>H{PRIMEIRA})"], fill=ALERTA))
    ws.conditional_formatting.add(f"Q{PRIMEIRA}:Q{ULTIMA}", FormulaRule(formula=[f'LEN(Q{PRIMEIRA})>0'], fill=ATENCAO, font=VERMELHO))
    ws.freeze_panes = f"C{PRIMEIRA}"
    ws.auto_filter.ref = f"A5:Q{ULTIMA}"
    impressao(ws, titulos="5:5")


# ---------------------------------------------------------------------- Glosas

def aba_glosas(wb: Workbook) -> None:
    ws = wb.create_sheet("Glosas")
    titulo_da_aba(ws, "Controle de glosas", "Toda glosa precisa de motivo, responsável e data de reapresentação, ou se perde entre um mês e outro.")
    colunas = [
        ("A", "Item", 10), ("B", "Descrição (do Boletim)", 40), ("C", "Medição nº", 10), ("D", "Quantidade glosada", 12),
        ("E", "Preço unitário (R$)", 14), ("F", "Valor (R$)", 14), ("G", "Motivo", 34), ("H", "Responsável", 20),
        ("I", "Reapresentar até", 13), ("J", "Status", 15), ("K", "Alerta", 22),
    ]
    cabecalho(ws, 4, [t for _, t, _ in colunas])
    larguras(ws, {col: w for col, _, w in colunas})
    boletim_a = f"Boletim!$A${PRIMEIRA}:$A${ULTIMA}"
    for r in range(G_PRIMEIRA, G_ULTIMA + 1):
        ws[f"B{r}"] = f'=IF(A{r}="","",IFERROR(INDEX(Boletim!$B${PRIMEIRA}:$B${ULTIMA},MATCH(A{r},{boletim_a},0)),"Item não encontrado no Boletim"))'
        ws[f"E{r}"] = f'=IF(A{r}="","",IFERROR(INDEX(Boletim!$E${PRIMEIRA}:$E${ULTIMA},MATCH(A{r},{boletim_a},0)),""))'
        ws[f"F{r}"] = f'=IF(OR(D{r}="",E{r}=""),"",D{r}*E{r})'
        ws[f"K{r}"] = f'=IF(AND(J{r}="Pendente",I{r}<>"",I{r}<TODAY()),"Prazo de reapresentação vencido","")'
        for col, _, _ in colunas:
            c = ws[f"{col}{r}"]
            c.border = BORDA
            c.fill = FUNDO_FORMULA if col in "BEFK" else FUNDO_ENTRADA
        ws[f"A{r}"].number_format = TEXTO
        ws[f"D{r}"].number_format = QTD
        ws[f"E{r}"].number_format = REAIS
        ws[f"F{r}"].number_format = REAIS
        ws[f"I{r}"].number_format = DATA
    exemplo = {"A": "3.1", "C": 9, "D": 5, "G": "[EXEMPLO] Sem laudo de rompimento do lote 12", "H": "Engenharia de campo", "I": date(2026, 12, 10), "J": "Pendente"}
    for col, valor in exemplo.items():
        ws[f"{col}{G_PRIMEIRA}"] = valor
    item = DataValidation(type="list", formula1=f"={boletim_a}", allow_blank=True, showErrorMessage=False)
    status = DataValidation(type="list", formula1='"Pendente,Reapresentada,Aceita,Perdida"', allow_blank=True)
    ws.add_data_validation(item)
    ws.add_data_validation(status)
    item.add(f"A{G_PRIMEIRA}:A{G_ULTIMA}")
    status.add(f"J{G_PRIMEIRA}:J{G_ULTIMA}")
    ws.conditional_formatting.add(f"K{G_PRIMEIRA}:K{G_ULTIMA}", FormulaRule(formula=[f"LEN(K{G_PRIMEIRA})>0"], fill=ALERTA, font=VERMELHO))
    # Resumo por status, à direita
    ws["M4"] = "Status"
    ws["N4"] = "Glosas"
    ws["O4"] = "Valor (R$)"
    for ref in ("M4", "N4", "O4"):
        ws[ref].font = CABECALHO
        ws[ref].fill = FUNDO_CABECALHO
        ws[ref].border = BORDA
    faixa_j = f"$J${G_PRIMEIRA}:$J${G_ULTIMA}"
    faixa_f = f"$F${G_PRIMEIRA}:$F${G_ULTIMA}"
    for i, s in enumerate(("Pendente", "Reapresentada", "Aceita", "Perdida")):
        r = 5 + i
        ws[f"M{r}"] = s
        ws[f"N{r}"] = f'=COUNTIF({faixa_j},M{r})'
        ws[f"O{r}"] = f'=SUMIFS({faixa_f},{faixa_j},M{r})'
        ws[f"O{r}"].number_format = REAIS
        for col in "MNO":
            ws[f"{col}{r}"].border = BORDA
            if col != "M":
                ws[f"{col}{r}"].fill = FUNDO_FORMULA
    ws["M10"] = "Total pendente (pendente + reapresentada)"
    ws["M10"].font = NEGRITO
    ws["O10"] = "=O5+O6"
    ws["O10"].number_format = REAIS
    ws["O10"].font = Font(bold=True, size=13, color=VERDE)
    ws["O10"].fill = FUNDO_FORMULA
    larguras(ws, {"L": 3, "M": 38, "N": 10, "O": 16})
    ws.freeze_panes = f"A{G_PRIMEIRA}"
    impressao(ws, titulos="4:4")


# ---------------------------------------------------------------------- Margem

CUSTOS_DE_EXEMPLO = {
    # linha do Boletim: (mão de obra, equipamentos, materiais, subcontratados)
    PRIMEIRA + 1: (900, 1850, 0, 0),
    PRIMEIRA + 2: (1400, 3900, 1200, 0),
    PRIMEIRA + 3: (6200, 1500, 17800, 2900),
    PRIMEIRA + 4: (4100, 2600, 11800, 0),
}


def aba_margem(wb: Workbook) -> None:
    ws = wb.create_sheet("Margem")
    titulo_da_aba(ws, "Margem do período por item", "Valor medido no período (vem do Boletim) comparado ao custo apropriado no mesmo período e no mesmo item.")
    ws["A3"] = (
        "O custo precisa vir da mesma frente ou item da medição: horas de equipe e de equipamento do RDO, materiais requisitados e subcontratados de cada frente. "
        "Quando o custo só existe rateado no fechamento do mês, ou é digitado de novo a partir do ERP, é aqui que a planilha deixa de bastar."
    )
    ws["A3"].font = NOTA
    ws["A3"].alignment = Alignment(wrap_text=True, vertical="top")
    ws.merge_cells("A3:K3")
    ws.row_dimensions[3].height = 32
    colunas = [
        ("A", "Item", 10), ("B", "Descrição", 44), ("C", "Valor medido no período (R$)", 16), ("D", "Mão de obra (R$)", 14),
        ("E", "Equipamentos (R$)", 14), ("F", "Materiais (R$)", 14), ("G", "Subcontratados (R$)", 14), ("H", "Custo apropriado (R$)", 16),
        ("I", "Margem (R$)", 15), ("J", "Margem (%)", 11), ("K", "Alerta", 30),
    ]
    ws["A4"] = "Totais"
    ws["A4"].font = NEGRITO
    for col in "CDEFGHI":
        ws[f"{col}4"] = f"=SUM({col}{PRIMEIRA}:{col}{ULTIMA})"
        ws[f"{col}4"].number_format = REAIS
    ws["J4"] = '=IF(C4=0,"",I4/C4)'
    ws["J4"].number_format = PCT
    for col, _, _ in colunas:
        ws[f"{col}4"].fill = FUNDO_TOTAL
        ws[f"{col}4"].border = BORDA
        ws[f"{col}4"].font = NEGRITO
    cabecalho(ws, 5, [t for _, t, _ in colunas])
    larguras(ws, {col: w for col, _, w in colunas})
    for r in range(PRIMEIRA, ULTIMA + 1):
        ws[f"A{r}"] = f'=IF(Boletim!A{r}="","",Boletim!A{r})'
        ws[f"B{r}"] = f'=IF(A{r}="","",Boletim!B{r})'
        ws[f"C{r}"] = f'=IF(A{r}="","",Boletim!L{r})'
        ws[f"H{r}"] = f'=IF(A{r}="","",SUM(D{r}:G{r}))'
        ws[f"I{r}"] = f'=IF(A{r}="","",C{r}-H{r})'
        ws[f"J{r}"] = f'=IF(OR(A{r}="",C{r}=0),"",I{r}/C{r})'
        ws[f"K{r}"] = f'=IF(A{r}="","",IF(AND(H{r}>0,C{r}=0),"Custo sem medição no período",IF(I{r}<0,"Margem negativa","")))'
        for col, _, _ in colunas:
            c = ws[f"{col}{r}"]
            c.border = BORDA
            c.fill = FUNDO_ENTRADA if col in "DEFG" else FUNDO_FORMULA
            c.number_format = PCT if col == "J" else (REAIS if col in "CDEFGHI" else c.number_format)
    for r, custos in CUSTOS_DE_EXEMPLO.items():
        for col, valor in zip("DEFG", custos):
            ws[f"{col}{r}"] = valor
    nao_negativo = DataValidation(type="decimal", operator="greaterThanOrEqual", formula1="0", allow_blank=True)
    ws.add_data_validation(nao_negativo)
    nao_negativo.add(f"D{PRIMEIRA}:G{ULTIMA}")
    ws.conditional_formatting.add(f"I{PRIMEIRA}:J{ULTIMA}", FormulaRule(formula=[f"AND(ISNUMBER($I{PRIMEIRA}),$I{PRIMEIRA}<0)"], fill=ALERTA, font=VERMELHO))
    ws.conditional_formatting.add(f"K{PRIMEIRA}:K{ULTIMA}", FormulaRule(formula=[f"LEN(K{PRIMEIRA})>0"], fill=ATENCAO, font=VERMELHO))
    ws.freeze_panes = f"C{PRIMEIRA}"
    impressao(ws, titulos="5:5")


def main() -> None:
    wb = Workbook()
    wb.properties.creator = "Origami Lab"
    wb.properties.title = "Planilha de boletim de medição"
    aba_instrucoes(wb)
    aba_contrato(wb)
    aba_boletim(wb)
    aba_glosas(wb)
    aba_margem(wb)
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    wb.save(SAIDA)
    print(f"ok: {SAIDA}")


if __name__ == "__main__":
    main()
