"""Gera public/ferramentas/planilha-de-pcp.xlsx.

Planilha de PCP do guia /planejamento-de-producao, com os cinco pontos que o
guia diz que um sistema de PCP precisa ter: todo pedido num fluxo único,
capacidade por setor, sequência por prazo e prioridade, atraso com motivo e
retorno do apontamento (data de conclusão). Fórmulas vivas, sem macro e sem
funções exclusivas do Excel 365.

As datas dos pedidos de EXEMPLO são fórmulas relativas a HOJE(): o exemplo
continua fazendo sentido (alguns atrasados, carga nas próximas semanas) em
qualquer dia em que a planilha for aberta. Os pedidos reais são digitados.

Uso: python3 scripts/gerar-planilha-pcp.py
"""

from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

SAIDA = Path(__file__).resolve().parent.parent / "public" / "ferramentas" / "planilha-de-pcp.xlsx"
PAGINA = "https://www.origamilab.com.br/planejamento-de-producao"
RODAPE = "Origami Lab · origamilab.com.br/planejamento-de-producao"

SETORES = 6
S_PRIMEIRA = 5  # linhas 5..10 da aba Setores
P_PRIMEIRA, P_ULTIMA = 5, 304  # pedidos
SEMANAS = 8
MOTIVOS = ["Falta de material", "Máquina parada", "Retrabalho", "Mudança do cliente", "Capacidade", "Outro"]
CANAIS = ["WhatsApp", "E-mail", "Telefone", "Representante", "ERP"]
STATUS = ["Aguardando", "Em produção", "Concluído"]

TINTA = "0D1426"
VERDE = "12795D"
FUNDO_ENTRADA = PatternFill("solid", fgColor="FFFFFF")
FUNDO_FORMULA = PatternFill("solid", fgColor="EEF2F0")
FUNDO_CABECALHO = PatternFill("solid", fgColor=TINTA)
FUNDO_TOTAL = PatternFill("solid", fgColor="E6F4EE")
OK = PatternFill("solid", fgColor="D7F3E6")
ATENCAO = PatternFill("solid", fgColor="FFF0C7")
ALERTA = PatternFill("solid", fgColor="FBD9D5")
FINO = Side(style="thin", color="DCE3DF")
BORDA = Border(left=FINO, right=FINO, top=FINO, bottom=FINO)
TITULO = Font(name="Calibri", size=16, bold=True, color=TINTA)
SECAO = Font(name="Calibri", size=12, bold=True, color=VERDE)
NEGRITO = Font(name="Calibri", bold=True, color=TINTA)
CABECALHO = Font(name="Calibri", bold=True, color="FFFFFF")
NOTA = Font(name="Calibri", italic=True, color="6C7B73")
VERMELHO = Font(name="Calibri", bold=True, color="B42318")
LINK = Font(color=VERDE, underline="single")

HORAS = "#,##0.0"
PCT = "0%"
DATA = "dd/mm/yyyy"
DIA_MES = "dd/mm"

# Colunas da aba Pedidos
COL_SETOR = [get_column_letter(9 + i) for i in range(SETORES)]  # I..N
COL = {
    "numero": "A", "cliente": "B", "produto": "C", "quantidade": "D", "canal": "E", "entrada": "F", "prazo": "G", "prioridade": "H",
    "horas": "O", "status": "P", "situacao": "Q", "conclusao": "R", "motivo": "S", "folga": "T", "alerta": "U", "posicao": "V",
    "chave": "W", "ordem_atraso": "X",
}


def faixa(col: str) -> str:
    return f"Pedidos!${col}${P_PRIMEIRA}:${col}${P_ULTIMA}"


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


def celula(ws, ref: str, valor, formato: str | None = None, calculada: bool = True, fonte: Font | None = None) -> None:
    c = ws[ref]
    c.value = valor
    c.border = BORDA
    c.fill = FUNDO_FORMULA if calculada else FUNDO_ENTRADA
    if formato:
        c.number_format = formato
    if fonte:
        c.font = fonte


# ------------------------------------------------------------------ Instruções

def aba_instrucoes(wb: Workbook) -> None:
    ws = wb.active
    ws.title = "Instruções"
    ws["A1"] = "Planilha de PCP: pedidos, capacidade e sequência"
    ws["A1"].font = TITULO
    ws["A2"] = "Modelo grátis · Origami Lab"
    ws["A2"].font = NOTA
    ws["A3"] = PAGINA
    ws["A3"].hyperlink = PAGINA
    ws["A3"].font = LINK
    passos = [
        ("Como usar", None),
        ("1. Setores", "Na aba Setores, cadastre até seis setores ou recursos que limitam a entrega (corte, usinagem, montagem, pintura...), com turnos, horas por turno, quantas pessoas ou máquinas trabalham em paralelo e a eficiência. Sai a capacidade em horas por dia e por semana."),
        ("2. Pedidos", "Todo pedido entra na aba Pedidos, venha do WhatsApp, do e-mail, do telefone, do representante ou do ERP. Se não está ali, não existe para a fábrica."),
        ("3. Horas por setor", "Para cada pedido, informe as horas estimadas em cada setor, na mesma unidade da aba Setores (horas de pessoa ou de máquina)."),
        ("4. Antes de prometer o prazo", "Confira a aba Carga x capacidade: ela soma as horas dos pedidos em aberto pela semana do prazo e compara com a capacidade de cada setor. Acima de 100%, o prazo não cabe sem hora extra, terceiro ou outra data."),
        ("5. Sequência", "A aba Sequência lista os pedidos em aberto pela ordem de prazo e, no mesmo prazo, de prioridade. Quem programa ajusta a ordem mudando prazo ou prioridade na aba Pedidos."),
        ("6. Apontamento", "Quando o pedido termina, marque Concluído e informe a data de conclusão. Sem esse retorno, o plano é feito sobre uma fábrica que já não existe."),
        ("7. Atrasos", "Pedido atrasado precisa de motivo (falta de material, máquina parada, retrabalho, mudança do cliente, capacidade). A aba Atrasos mostra onde a entrega está sendo perdida e a taxa de entrega no prazo."),
        ("Exemplo", "As linhas 5 a 16 da aba Pedidos são EXEMPLO de uma indústria sob encomenda. As datas do exemplo são fórmulas que acompanham o dia de hoje. Apague as linhas 5 a 16 (colunas A a N, P, R e S) antes de usar; as fórmulas das outras colunas continuam."),
        ("Contas", None),
        ("Horas disponíveis por dia", "Turnos × horas por turno × recursos × eficiência."),
        ("Carga da semana", "Soma das horas, no setor, dos pedidos em aberto com prazo naquela semana. Pedidos já atrasados entram na semana atual."),
        ("Ocupação", "Carga ÷ capacidade da semana. Até 85% verde, de 85% a 100% amarelo, acima de 100% vermelho."),
        ("Entrega no prazo", "Pedidos concluídos até o prazo ÷ pedidos concluídos com data de conclusão."),
        ("Limites", None),
        ("Conta simplificada", "Toda a carga do pedido cai na semana do prazo. Em pedidos longos, divida as horas em mais de uma linha ou use o prazo de cada etapa."),
        ("Quando a planilha deixa de bastar", "O volume de pedidos cresce, a programação é refeita todo dia, várias pessoas lançam ao mesmo tempo, o apontamento chega no fim do turno e o pedido precisa conversar com o ERP. Aí o problema deixa de ser a fórmula."),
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


# --------------------------------------------------------------------- Setores

SETORES_EXEMPLO = [
    ("Corte", 1, 8.8, 1, 0.85, 5),
    ("Usinagem", 2, 8, 1, 0.8, 5),
    ("Montagem", 1, 8.8, 6, 0.85, 5),
    ("Pintura", 1, 8.8, 2, 0.8, 5),
    ("Embalagem", 1, 8.8, 2, 0.9, 5),
    ("Expedição", 1, 8.8, 1, 0.9, 5),
]


def aba_setores(wb: Workbook) -> None:
    ws = wb.create_sheet("Setores")
    titulo_da_aba(ws, "Setores e capacidade", "Valores de EXEMPLO. Cadastre só os setores que limitam a entrega. Feriado ou parada na semana? Ajuste os dias úteis.")
    cabecalho(ws, 4, ["Setor", "Turnos por dia", "Horas por turno", "Recursos (pessoas ou máquinas)", "Eficiência (%)", "Horas disponíveis por dia", "Dias úteis por semana", "Horas disponíveis por semana"])
    for i in range(SETORES):
        r = S_PRIMEIRA + i
        nome, turnos, horas, recursos, eficiencia, dias = SETORES_EXEMPLO[i]
        for col, valor, formato in (("A", nome, None), ("B", turnos, "0"), ("C", horas, "0.0"), ("D", recursos, "0"), ("E", eficiencia, PCT), ("G", dias, "0")):
            celula(ws, f"{col}{r}", valor, formato, calculada=False)
        celula(ws, f"F{r}", f'=IF(A{r}="","",B{r}*C{r}*D{r}*E{r})', HORAS)
        celula(ws, f"H{r}", f'=IF(A{r}="","",F{r}*G{r})', HORAS, fonte=NEGRITO)
    eficiencia = DataValidation(type="decimal", operator="between", formula1="0", formula2="1", allow_blank=True,
                                error="Use um percentual entre 0% e 100%.", errorTitle="Eficiência")
    ws.add_data_validation(eficiencia)
    eficiencia.add(f"E{S_PRIMEIRA}:E{S_PRIMEIRA + SETORES - 1}")
    ws["A12"] = (
        "Recursos: quantas pessoas ou máquinas trabalham ao mesmo tempo no setor. Eficiência: a parte do turno que vira produção, "
        "descontando setup, pausas e paradas. Para medir a eficiência real de uma máquina, use a calculadora de OEE da Origami Lab."
    )
    ws["A12"].font = NOTA
    ws["A12"].alignment = Alignment(wrap_text=True, vertical="top")
    ws.merge_cells("A12:H12")
    ws.row_dimensions[12].height = 32
    larguras(ws, {"A": 22, "B": 12, "C": 12, "D": 16, "E": 12, "F": 16, "G": 13, "H": 16})
    ws.freeze_panes = "A5"
    impressao(ws)


# --------------------------------------------------------------------- Pedidos

# nº, cliente, produto, qtd, canal, entrada (dias a partir de hoje), prazo (dias), prioridade,
# horas por setor, status, conclusão (dias, ou None), motivo
PEDIDOS_EXEMPLO = [
    ("P-1038", "Escola Eta", "Carteiras escolares", 120, "ERP", -40, -12, 2, (30, 10, 80, 20, 10, 4), "Concluído", -10, "Máquina parada"),
    ("P-1039", "Clínica Theta", "Balcão de recepção", 1, "E-mail", -35, -8, 1, (4, 2, 10, 4, 1, 1), "Concluído", -9, None),
    ("P-1040", "Escritório Gama", "Painéis divisórios", 25, "Telefone", -30, -6, 2, (8, 0, 20, 10, 3, 1), "Concluído", -7, None),
    ("P-1041", "Construtora Alfa", "Estações de trabalho 1,40 m (lote 1)", 40, "Representante", -20, -3, 1, (18, 0, 60, 14, 6, 2), "Em produção", None, "Falta de material"),
    ("P-1042", "Construtora Alfa", "Gaveteiros volantes", 40, "Representante", -18, -1, 2, (10, 0, 20, 6, 4, 1), "Em produção", None, None),
    ("P-1043", "Banco Beta – agência Centro", "Mesa de reunião 3,20 m", 2, "WhatsApp", -15, 2, 1, (6, 4, 12, 5, 2, 1), "Em produção", None, None),
    ("P-1044", "Escritório Gama", "Armários altos com porta de correr", 12, "E-mail", -14, 5, 2, (14, 0, 30, 10, 4, 2), "Aguardando", None, None),
    ("P-1046", "Hospital Delta", "Bancadas em aço inox", 8, "Telefone", -10, 9, 1, (20, 16, 24, 0, 4, 2), "Aguardando", None, None),
    ("P-1047", "Construtora Alfa", "Estações de trabalho 1,40 m (lote 2)", 40, "ERP", -9, 16, 2, (18, 0, 60, 14, 6, 2), "Aguardando", None, None),
    ("P-1049", "Coworking Épsilon", "Cabines acústicas", 4, "WhatsApp", -6, 23, 2, (10, 6, 40, 12, 4, 2), "Aguardando", None, None),
    ("P-1050", "Indústria Zeta", "Estantes porta-palete sob medida", 30, "Representante", -5, 30, 3, (24, 12, 20, 16, 4, 3), "Aguardando", None, None),
    ("P-1051", "Banco Beta – agência Norte", "Mesa de reunião 2,40 m", 3, "WhatsApp", -2, 40, 2, (6, 4, 12, 5, 2, 1), "Aguardando", None, None),
]


def dias(n: int) -> str:
    return "=TODAY()" if n == 0 else f"=TODAY(){n:+d}"


def formulas_do_pedido(r: int) -> dict[str, str]:
    a, g, p, q, r_ = f"A{r}", f"G{r}", f"P{r}", f"Q{r}", f"R{r}"
    return {
        "O": f'=IF({a}="","",SUM(I{r}:N{r}))',
        "Q": (
            f'=IF({a}="","",IF({p}="Concluído",IF(OR({r_}="",{g}=""),"Concluído",IF({r_}>{g},"Entregue com atraso","Entregue no prazo")),'
            f'IF(AND({g}<>"",{g}<TODAY()),"Atrasado",IF({p}="","Aguardando",{p}))))'
        ),
        "T": f'=IF(OR({a}="",{g}="",{p}="Concluído"),"",{g}-TODAY())',
        "U": (
            f'=IF({a}="","",IF(AND(OR({q}="Atrasado",{q}="Entregue com atraso"),S{r}=""),"Informe o motivo do atraso",'
            f'IF({g}="","Sem prazo prometido",IF(O{r}=0,"Sem horas estimadas",""))))'
        ),
        "W": f'=IF(OR({a}="",{g}="",{p}="Concluído"),"",{g}*10+IF(H{r}="",2,H{r})+ROW()/100000)',
        "V": f'=IF(W{r}="","",COUNTIF($W${P_PRIMEIRA}:$W${P_ULTIMA},"<"&W{r})+1)',
        "X": f'=IF({q}="Atrasado",{g}+ROW()/100000,"")',
    }


COLUNAS_DE_PEDIDOS = [
    ("A", "Nº do pedido", 11, "entrada"), ("B", "Cliente", 24, "entrada"), ("C", "Produto / descrição", 34, "entrada"),
    ("D", "Quantidade", 10, "entrada"), ("E", "Canal de entrada", 14, "entrada"), ("F", "Data de entrada", 12, "entrada"),
    ("G", "Prazo prometido", 12, "entrada"), ("H", "Prioridade (1 alta, 3 baixa)", 11, "entrada"),
    *[(c, "", 11, "entrada") for c in COL_SETOR],
    ("O", "Horas totais", 10, "formula"), ("P", "Status", 13, "entrada"), ("Q", "Situação", 18, "formula"),
    ("R", "Data de conclusão (apontamento)", 13, "entrada"), ("S", "Motivo do atraso", 19, "entrada"),
    ("T", "Dias até o prazo", 10, "formula"), ("U", "Alerta", 26, "formula"), ("V", "Posição na sequência", 10, "formula"),
    ("W", "Chave (auxiliar)", 6, "formula"), ("X", "Ordem do atraso (auxiliar)", 6, "formula"),
]
FORMATOS_DE_PEDIDOS = {"D": "#,##0", "F": DATA, "G": DATA, "H": "0", "O": HORAS, "R": DATA, "T": "0", "V": "0"}


def aba_pedidos(wb: Workbook) -> None:
    ws = wb.create_sheet("Pedidos")
    titulo_da_aba(ws, "Pedidos: fluxo único", "Todo pedido entra aqui, venha de onde vier. Células brancas: preencher. Cinza: calculadas. Linhas 5 a 16: EXEMPLO.")
    ws["I3"] = "Horas estimadas por setor (nomes vêm da aba Setores)"
    ws["I3"].font = NEGRITO
    cabecalho(ws, 4, [t for _, t, _, _ in COLUNAS_DE_PEDIDOS])
    for i, col in enumerate(COL_SETOR):
        ws[f"{col}4"] = f'=IF(Setores!$A${S_PRIMEIRA + i}="","Setor {i + 1}",Setores!$A${S_PRIMEIRA + i})'
    larguras(ws, {col: w for col, _, w, _ in COLUNAS_DE_PEDIDOS})
    for r in range(P_PRIMEIRA, P_ULTIMA + 1):
        for col, formula in formulas_do_pedido(r).items():
            ws[f"{col}{r}"] = formula
        for col, _, _, tipo in COLUNAS_DE_PEDIDOS:
            c = ws[f"{col}{r}"]
            c.border = BORDA
            c.fill = FUNDO_FORMULA if tipo == "formula" else FUNDO_ENTRADA
            if col in FORMATOS_DE_PEDIDOS:
                c.number_format = FORMATOS_DE_PEDIDOS[col]
            elif col in COL_SETOR:
                c.number_format = HORAS
    for i, (numero, cliente, produto, qtd, canal, entrada, prazo, prioridade, horas, status, conclusao, motivo) in enumerate(PEDIDOS_EXEMPLO):
        r = P_PRIMEIRA + i
        for col, valor in (("A", numero), ("B", cliente), ("C", produto), ("D", qtd), ("E", canal), ("F", dias(entrada)), ("G", dias(prazo)), ("H", prioridade), ("P", status)):
            ws[f"{col}{r}"] = valor
        for col, h in zip(COL_SETOR, horas):
            ws[f"{col}{r}"] = h
        if conclusao is not None:
            ws[f"R{r}"] = dias(conclusao)
        if motivo:
            ws[f"S{r}"] = motivo
    validacoes = [
        (f"E{P_PRIMEIRA}:E{P_ULTIMA}", f'"{",".join(CANAIS)}"'),
        (f"H{P_PRIMEIRA}:H{P_ULTIMA}", '"1,2,3"'),
        (f"P{P_PRIMEIRA}:P{P_ULTIMA}", f'"{",".join(STATUS)}"'),
        (f"S{P_PRIMEIRA}:S{P_ULTIMA}", f'"{",".join(MOTIVOS)}"'),
    ]
    for ref, formula in validacoes:
        dv = DataValidation(type="list", formula1=formula, allow_blank=True)
        ws.add_data_validation(dv)
        dv.add(ref)
    datas = DataValidation(type="date", operator="greaterThan", formula1="36526", allow_blank=True, error="Use uma data (dd/mm/aaaa).")
    horas = DataValidation(type="decimal", operator="greaterThanOrEqual", formula1="0", allow_blank=True)
    ws.add_data_validation(datas)
    ws.add_data_validation(horas)
    for col in "FGR":
        datas.add(f"{col}{P_PRIMEIRA}:{col}{P_ULTIMA}")
    horas.add(f"{COL_SETOR[0]}{P_PRIMEIRA}:{COL_SETOR[-1]}{P_ULTIMA}")
    q = f"Q{P_PRIMEIRA}"
    for valor, cor in (("Atrasado", ALERTA), ("Entregue com atraso", ATENCAO), ("Entregue no prazo", OK)):
        ws.conditional_formatting.add(f"Q{P_PRIMEIRA}:Q{P_ULTIMA}", FormulaRule(formula=[f'{q}="{valor}"'], fill=cor))
    ws.conditional_formatting.add(f"T{P_PRIMEIRA}:T{P_ULTIMA}", FormulaRule(formula=[f"AND(ISNUMBER(T{P_PRIMEIRA}),T{P_PRIMEIRA}<0)"], font=VERMELHO))
    ws.conditional_formatting.add(f"U{P_PRIMEIRA}:U{P_ULTIMA}", FormulaRule(formula=[f"LEN(U{P_PRIMEIRA})>0"], fill=ATENCAO, font=VERMELHO))
    ws.column_dimensions["W"].hidden = True
    ws.column_dimensions["X"].hidden = True
    ws.freeze_panes = f"C{P_PRIMEIRA}"
    ws.auto_filter.ref = f"A4:V{P_ULTIMA}"
    impressao(ws, titulos="4:4")


# ---------------------------------------------------------- Carga x capacidade

def aba_carga(wb: Workbook) -> None:
    ws = wb.create_sheet("Carga x capacidade")
    titulo_da_aba(ws, "Carga x capacidade por semana", "Horas dos pedidos em aberto pela semana do prazo, comparadas à capacidade de cada setor. Pedidos atrasados entram na semana atual.")
    cols = [get_column_letter(2 + j) for j in range(SEMANAS)]  # B..I
    ws["A4"] = "Semana de (segunda-feira)"
    ws["A5"] = "até (domingo)"
    for j, col in enumerate(cols):
        ws[f"{col}4"] = "=TODAY()-WEEKDAY(TODAY(),3)" if j == 0 else f"={cols[j - 1]}4+7"
        ws[f"{col}5"] = f"={col}4+6"
        for linha in (4, 5):
            c = ws[f"{col}{linha}"]
            c.number_format = DIA_MES
            c.font = CABECALHO
            c.fill = FUNDO_CABECALHO
            c.border = BORDA
            c.alignment = Alignment(horizontal="center")
    for ref in ("A4", "A5"):
        ws[ref].font = CABECALHO
        ws[ref].fill = FUNDO_CABECALHO
        ws[ref].border = BORDA
    blocos = (("Carga (horas)", 7), ("Capacidade (horas)", 15), ("Ocupação", 23))
    status = faixa("P")
    prazos = faixa("G")
    for titulo, inicio in blocos:
        ws[f"A{inicio}"] = titulo
        ws[f"A{inicio}"].font = SECAO
        for i in range(SETORES):
            r = inicio + 1 + i
            s = S_PRIMEIRA + i
            celula(ws, f"A{r}", f'=IF(Setores!$A${s}="","",Setores!$A${s})', fonte=NEGRITO)
            horas_do_setor = faixa(COL_SETOR[i])
            for j, col in enumerate(cols):
                if titulo.startswith("Carga"):
                    janela = f'{prazos},"<="&{col}$5' if j == 0 else f'{prazos},">="&{col}$4,{prazos},"<="&{col}$5'
                    valor = f'=IF($A{r}="","",SUMIFS({horas_do_setor},{status},"<>Concluído",{janela}))'
                    formato = HORAS
                elif titulo.startswith("Capacidade"):
                    valor = f'=IF($A{r}="","",Setores!$H${s})'
                    formato = HORAS
                else:
                    carga = f"{col}{8 + i}"
                    capacidade = f"{col}{16 + i}"
                    valor = f'=IF(OR($A{r}="",N({capacidade})=0),"",{carga}/{capacidade})'
                    formato = PCT
                celula(ws, f"{col}{r}", valor, formato)
    ocupacao = f"B24:{cols[-1]}{23 + SETORES}"
    ws.conditional_formatting.add(ocupacao, FormulaRule(formula=["AND(ISNUMBER(B24),B24>1)"], fill=ALERTA, font=VERMELHO))
    ws.conditional_formatting.add(ocupacao, FormulaRule(formula=["AND(ISNUMBER(B24),B24>0.85,B24<=1)"], fill=ATENCAO))
    ws.conditional_formatting.add(ocupacao, FormulaRule(formula=["AND(ISNUMBER(B24),B24<=0.85)"], fill=OK))
    linha_gargalo = 24 + SETORES + 1
    ws[f"A{linha_gargalo}"] = "Gargalo da semana"
    ws[f"A{linha_gargalo + 1}"] = "Maior ocupação"
    for ref in (f"A{linha_gargalo}", f"A{linha_gargalo + 1}"):
        ws[ref].font = NEGRITO
        ws[ref].border = BORDA
    fim = 23 + SETORES
    for col in cols:
        bloco = f"{col}24:{col}{fim}"
        celula(ws, f"{col}{linha_gargalo}", f'=IF(MAX({bloco})=0,"—",INDEX($A$24:$A${fim},MATCH(MAX({bloco}),{bloco},0)))', fonte=NEGRITO)
        celula(ws, f"{col}{linha_gargalo + 1}", f'=IF(MAX({bloco})=0,"",MAX({bloco}))', PCT)
    ws.conditional_formatting.add(f"B{linha_gargalo + 1}:{cols[-1]}{linha_gargalo + 1}", FormulaRule(formula=[f"AND(ISNUMBER(B{linha_gargalo + 1}),B{linha_gargalo + 1}>1)"], fill=ALERTA, font=VERMELHO))
    ws[f"A{linha_gargalo + 3}"] = (
        "Verde até 85%, amarelo de 85% a 100%, vermelho acima de 100%: o prazo não cabe sem hora extra, terceiro ou outra data. "
        "Conta simplificada: toda a carga do pedido cai na semana do prazo."
    )
    ws[f"A{linha_gargalo + 3}"].font = NOTA
    larguras(ws, {"A": 26, **{c: 11 for c in cols}})
    ws.freeze_panes = "B6"
    impressao(ws)


# ------------------------------------------------------------------- Sequência

def aba_sequencia(wb: Workbook) -> None:
    ws = wb.create_sheet("Sequência")
    titulo_da_aba(ws, "Sequência dos pedidos em aberto", "Ordem por prazo e, no mesmo prazo, por prioridade. Para mudar a ordem, ajuste prazo ou prioridade na aba Pedidos.")
    titulos = ["Posição", "Nº do pedido", "Cliente", "Produto", "Prazo", "Prioridade", "Horas totais", "Dias até o prazo", "Situação"]
    cabecalho(ws, 4, titulos)
    origem = (("B", "A", None), ("C", "B", None), ("D", "C", None), ("E", "G", DATA), ("F", "H", "0"), ("G", "O", HORAS), ("H", "T", "0"), ("I", "Q", None))
    posicoes = faixa("V")
    for k in range(1, P_ULTIMA - P_PRIMEIRA + 2):
        r = 4 + k
        celula(ws, f"A{r}", f'=IF(COUNT({posicoes})>={k},{k},"")', "0", fonte=NEGRITO)
        for col, fonte_col, formato in origem:
            celula(ws, f"{col}{r}", f'=IF($A{r}="","",IFERROR(INDEX({faixa(fonte_col)},MATCH($A{r},{posicoes},0)),""))', formato)
    ws.conditional_formatting.add(f"I5:I{P_ULTIMA + 1}", FormulaRule(formula=['I5="Atrasado"'], fill=ALERTA, font=VERMELHO))
    ws.conditional_formatting.add(f"H5:H{P_ULTIMA + 1}", FormulaRule(formula=["AND(ISNUMBER(H5),H5<0)"], font=VERMELHO))
    larguras(ws, {"A": 9, "B": 12, "C": 26, "D": 36, "E": 12, "F": 10, "G": 11, "H": 11, "I": 16})
    ws.freeze_panes = "A5"
    impressao(ws, titulos="4:4")


# --------------------------------------------------------------------- Atrasos

def aba_atrasos(wb: Workbook) -> None:
    ws = wb.create_sheet("Atrasos")
    titulo_da_aba(ws, "Atrasos e motivos", "Sem o motivo, a reunião de produção discute opinião. Com ele, mostra onde a entrega está sendo perdida.")
    situacao = faixa("Q")
    motivo = faixa("S")
    indicadores = [
        ("Pedidos em aberto", f'=SUMPRODUCT((LEN({faixa("A")})>0)*({faixa("P")}<>"Concluído"))', "0"),
        ("Em aberto e atrasados", f'=COUNTIF({situacao},"Atrasado")', "0"),
        ("Concluídos no prazo", f'=COUNTIF({situacao},"Entregue no prazo")', "0"),
        ("Concluídos com atraso", f'=COUNTIF({situacao},"Entregue com atraso")', "0"),
        ("Entrega no prazo", '=IF((B6+B7)=0,"",B6/(B6+B7))', PCT),
    ]
    for i, (rotulo, formula, formato) in enumerate(indicadores):
        r = 4 + i
        ws.cell(row=r, column=1, value=rotulo).border = BORDA
        celula(ws, f"B{r}", formula, formato, fonte=NEGRITO)
    ws["B8"].font = Font(bold=True, size=13, color=VERDE)
    ws["A8"].font = NEGRITO

    ws["A10"] = "Por motivo"
    ws["A10"].font = SECAO
    cabecalho(ws, 11, ["Motivo", "Atrasados em aberto", "Entregues com atraso", "Total", "% do total"])
    linhas = MOTIVOS + ["Sem motivo informado"]
    total_linha = 12 + len(linhas)
    for i, m in enumerate(linhas):
        r = 12 + i
        criterio = '""' if m == "Sem motivo informado" else f"A{r}"
        ws.cell(row=r, column=1, value=m).border = BORDA
        celula(ws, f"B{r}", f'=COUNTIFS({situacao},"Atrasado",{motivo},{criterio})', "0")
        celula(ws, f"C{r}", f'=COUNTIFS({situacao},"Entregue com atraso",{motivo},{criterio})', "0")
        celula(ws, f"D{r}", f"=B{r}+C{r}", "0", fonte=NEGRITO)
        celula(ws, f"E{r}", f'=IF($D${total_linha}=0,"",D{r}/$D${total_linha})', PCT)
    ws.cell(row=total_linha, column=1, value="Total").font = NEGRITO
    for col in "BCD":
        celula(ws, f"{col}{total_linha}", f"=SUM({col}12:{col}{total_linha - 1})", "0", fonte=NEGRITO)
        ws[f"{col}{total_linha}"].fill = FUNDO_TOTAL
    ws.conditional_formatting.add(f"A{total_linha - 1}:E{total_linha - 1}", FormulaRule(formula=[f"$D${total_linha - 1}>0"], fill=ATENCAO))

    inicio = total_linha + 2
    ws[f"A{inicio}"] = "Pedidos em aberto e atrasados (do mais antigo para o mais recente)"
    ws[f"A{inicio}"].font = SECAO
    cabecalho(ws, inicio + 1, ["Nº do pedido", "Cliente", "Prazo", "Dias de atraso", "Motivo"])
    ordem = faixa("X")
    for k in range(1, 31):
        r = inicio + 1 + k
        menor = f"SMALL({ordem},{k})"
        linha = f"MATCH({menor},{ordem},0)"
        for col, fonte_col, formato in (("A", "A", None), ("B", "B", None), ("C", "G", DATA), ("E", "S", None)):
            celula(ws, f"{col}{r}", f'=IFERROR(INDEX({faixa(fonte_col)},{linha}),"")', formato)
        celula(ws, f"D{r}", f'=IF(C{r}="","",TODAY()-C{r})', "0")
        ws[f"E{r}"].value = f'=IFERROR(IF(INDEX({faixa("S")},{linha})="","(informe o motivo)",INDEX({faixa("S")},{linha})),"")'
    larguras(ws, {"A": 26, "B": 26, "C": 20, "D": 14, "E": 22})
    impressao(ws, paisagem=False)


def main() -> None:
    wb = Workbook()
    wb.properties.creator = "Origami Lab"
    wb.properties.title = "Planilha de PCP"
    aba_instrucoes(wb)
    aba_setores(wb)
    aba_pedidos(wb)
    aba_carga(wb)
    aba_sequencia(wb)
    aba_atrasos(wb)
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    wb.save(SAIDA)
    print(f"ok: {SAIDA}")


if __name__ == "__main__":
    main()
