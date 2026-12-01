"""Gera public/ferramentas/planilha-de-rdo-diario-de-obra.xlsx.

Modelo de RDO, relatório diário de obra, do guia /rdo-diario-de-obra:
cadastros da obra (frentes, funções, equipamentos e itens do contrato), o
formulário do dia para imprimir em A4 e assinar, e o registro das quantidades
com o resumo do período por item, que alimenta o "Medido no período" da
planilha de boletim de medição. Fórmulas vivas, sem macro. O dia de EXEMPLO
repete o exemplo do guia: escavadeira parada à espera da liberação da área.

Uso: python3 scripts/gerar-planilha-rdo.py
"""

from datetime import date, time
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation

SAIDA = Path(__file__).resolve().parent.parent / "public" / "ferramentas" / "planilha-de-rdo-diario-de-obra.xlsx"
PAGINA = "https://www.origamilab.com.br/rdo-diario-de-obra"
BOLETIM = "https://www.origamilab.com.br/boletim-de-medicao"
RODAPE = "Origami Lab · origamilab.com.br/rdo-diario-de-obra"

TINTA = "0D1426"
VERDE = "12795D"
FUNDO_ENTRADA = PatternFill("solid", fgColor="FFFFFF")
FUNDO_FORMULA = PatternFill("solid", fgColor="EEF2F0")
FUNDO_CABECALHO = PatternFill("solid", fgColor=TINTA)
FUNDO_SECAO = PatternFill("solid", fgColor=VERDE)
FUNDO_SUB = PatternFill("solid", fgColor="E6F4EE")
ALERTA = PatternFill("solid", fgColor="FBD9D5")
FINO = Side(style="thin", color="B8C4BE")
BORDA = Border(left=FINO, right=FINO, top=FINO, bottom=FINO)
ASSINATURA = Border(bottom=Side(style="thin", color=TINTA))
TITULO = Font(name="Calibri", size=16, bold=True, color=TINTA)
SECAO = Font(name="Calibri", size=12, bold=True, color=VERDE)
NEGRITO = Font(name="Calibri", bold=True, color=TINTA)
CABECALHO = Font(name="Calibri", bold=True, color="FFFFFF")
SUB = Font(name="Calibri", bold=True, size=10, color=TINTA)
NOTA = Font(name="Calibri", italic=True, color="6C7B73")
AVISO = Font(name="Calibri", italic=True, bold=True, color="B42318")
LINK = Font(color=VERDE, underline="single")

QTD = "#,##0.00"
HORAS = "0.0"
DATA = "dd/mm/yyyy"
HORA = "hh:mm"
TEXTO = "@"

# Aba Cadastros: listas de 50 entradas e itens do contrato com 200
C_PRIMEIRA, C_ULTIMA, I_ULTIMA = 11, 60, 210
# Aba Quantidades: 500 lançamentos e resumo de 200 itens
Q_PRIMEIRA, Q_ULTIMA = 5, 504
R_PRIMEIRA = 8
R_ULTIMA = R_PRIMEIRA + (I_ULTIMA - C_PRIMEIRA)

CLIMA = '"Bom,Nublado,Chuva,Impraticável"'
TURNO = '"Diurno,Noturno,Integral"'
VINCULO = '"Próprio,Subcontratado"'
RESPONSABILIDADE = '"Contratada,Cliente,Terceiros,Clima"'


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


def cabecalho(ws, linha: int, titulos: list[tuple[str, str]]) -> None:
    for col, t in titulos:
        c = ws[f"{col}{linha}"]
        c.value = t
        c.font = CABECALHO
        c.fill = FUNDO_CABECALHO
        c.alignment = Alignment(wrap_text=True, vertical="center")
        c.border = BORDA
    ws.row_dimensions[linha].height = 30


def lista(ws, ref: str, formula: str, mostrar_erro: bool = True) -> None:
    dv = DataValidation(type="list", formula1=formula, allow_blank=True, showErrorMessage=mostrar_erro)
    ws.add_data_validation(dv)
    dv.add(ref)


# ------------------------------------------------------------------ Instruções

def aba_instrucoes(wb: Workbook) -> None:
    ws = wb.active
    ws.title = "Instruções"
    ws["A1"] = "Planilha de RDO, relatório diário de obra"
    ws["A1"].font = TITULO
    ws["A2"] = "Modelo grátis · Origami Lab"
    ws["A2"].font = NOTA
    ws["A3"] = PAGINA
    ws["A3"].hyperlink = PAGINA
    ws["A3"].font = LINK
    passos = [
        ("Como usar", None),
        ("1. Cadastros", "Na aba Cadastros, preencha a obra e o contrato e as listas de frentes de serviço, funções, equipamentos e itens do contrato (código, descrição e unidade). Essas listas aparecem como opções no RDO."),
        ("2. RDO do dia", "Preencha a aba RDO do dia no próprio dia, de preferência na frente de serviço: identificação, clima, efetivo, equipamentos, atividades e quantidades, ocorrências, paralisações, visitas e fotos."),
        ("3. Assinaturas", "Imprima ou salve em PDF, colha a assinatura do responsável da contratada e do representante do cliente e guarde com o número do RDO."),
        ("4. Próximo dia", "Para o dia seguinte, copie a aba (botão direito na guia > Mover ou copiar > Criar uma cópia) ou apague os campos brancos e preencha de novo, com o número seguinte."),
        ("5. Quantidades", "Lance as quantidades da seção Atividades na aba Quantidades, uma linha por item do contrato. O resumo do período soma por item entre as datas que você escolher."),
        ("6. Medição", f"O total do período por item é o Medido no período da planilha de boletim de medição: {BOLETIM}"),
        ("Exemplo", "A aba RDO do dia está preenchida com um dia de EXEMPLO, e as linhas 5 a 9 da aba Quantidades também. Apague os valores digitados (células brancas) antes de usar; as fórmulas (células cinza) continuam."),
        ("O que não pode faltar", None),
        ("Frente de serviço", "Sem a frente, as horas de equipe e de equipamento viram rateio e a margem por frente desaparece."),
        ("Horas paradas e causa", "Separe hora produtiva de hora parada e registre a causa e de quem é a responsabilidade. É o que sustenta um pleito."),
        ("Numeração", "Com número sequencial, um dia sem relatório aparece."),
        ("Fotos", "Anote o número de cada foto e o que ela mostra. Foto com data e localização ajuda, mas combine com o cliente o que ele aceita como evidência."),
        ("Limites", None),
        ("Livro de Ordem", "A Resolução nº 1.094/2017 do Confea foi revogada pela Resolução nº 1.140/2023. A exigência de diário de obra pode vir do contrato, do edital ou do cliente: confira cada caso."),
        ("Quando a planilha deixa de bastar", "Várias obras ao mesmo tempo, canteiro sem internet, fotos que precisam ficar ligadas ao registro e quantidades digitadas de novo para medir e custear. Aí o RDO pede um aplicativo ou um sistema integrado ao ERP."),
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


# ------------------------------------------------------------------- Cadastros

OBRA = [
    ("Obra", "Ampliação do pátio de estocagem"),
    ("Contrato", "CT-2026-014"),
    ("Contratante", "Cliente Exemplo S.A."),
    ("Contratada", "Sua Empresa Engenharia Ltda."),
    ("Responsável técnico", "Eng. Responsável (EXEMPLO)"),
]
FRENTES = ["Terraplenagem – pátio norte", "Drenagem – eixo 2", "Estruturas – base do silo"]
FUNCOES = ["Encarregado", "Operador de escavadeira", "Motorista", "Servente", "Pedreiro", "Armador", "Carpinteiro", "Topógrafo"]
EQUIPAMENTOS = ["Escavadeira hidráulica 20 t (EH-03)", "Caminhão basculante (CB-11)", "Caminhão basculante (CB-12)", "Rolo compactador (RC-02)", "Retroescavadeira (RT-05)"]
ITENS = [
    ("1.1", "Mobilização e instalação do canteiro", "vb"),
    ("2.1", "Escavação mecânica de material de 1ª categoria", "m³"),
    ("2.2", "Aterro compactado em camadas", "m³"),
    ("3.1", "Concreto estrutural fck 30 MPa, lançado", "m³"),
    ("4.1", "Drenagem: tubo de concreto DN 600", "m"),
]


def aba_cadastros(wb: Workbook) -> None:
    ws = wb.create_sheet("Cadastros")
    ws["A1"] = "Cadastros da obra"
    ws["A1"].font = TITULO
    ws["A2"] = "Valores de EXEMPLO: troque pelos da sua obra. As listas abaixo viram opções no RDO do dia e na aba Quantidades."
    ws["A2"].font = NOTA
    for i, (rotulo, valor) in enumerate(OBRA):
        r = 4 + i
        a = ws.cell(row=r, column=1, value=rotulo)
        a.font = NEGRITO
        a.border = BORDA
        b = ws.cell(row=r, column=2, value=valor)
        b.border = BORDA
        b.fill = FUNDO_ENTRADA
    cabecalho(ws, C_PRIMEIRA - 1, [("A", "Frentes de serviço"), ("B", "Funções"), ("C", "Equipamentos"), ("E", "Código do item"), ("F", "Descrição do item do contrato"), ("G", "Unidade")])
    for r in range(C_PRIMEIRA, I_ULTIMA + 1):
        cols = "ABCEFG" if r <= C_ULTIMA else "EFG"
        for col in cols:
            ws[f"{col}{r}"].border = BORDA
            ws[f"{col}{r}"].fill = FUNDO_ENTRADA
        ws[f"E{r}"].number_format = TEXTO
    for col, valores in (("A", FRENTES), ("B", FUNCOES), ("C", EQUIPAMENTOS)):
        for i, v in enumerate(valores):
            ws[f"{col}{C_PRIMEIRA + i}"] = v
    for i, (codigo, descricao, unidade) in enumerate(ITENS):
        r = C_PRIMEIRA + i
        ws[f"E{r}"] = codigo
        ws[f"F{r}"] = descricao
        ws[f"G{r}"] = unidade
    nomes = {
        "Frentes": f"Cadastros!$A${C_PRIMEIRA}:$A${C_ULTIMA}",
        "Funcoes": f"Cadastros!$B${C_PRIMEIRA}:$B${C_ULTIMA}",
        "Equipamentos": f"Cadastros!$C${C_PRIMEIRA}:$C${C_ULTIMA}",
        "ItensCodigo": f"Cadastros!$E${C_PRIMEIRA}:$E${I_ULTIMA}",
        "ItensDescricao": f"Cadastros!$F${C_PRIMEIRA}:$F${I_ULTIMA}",
        "ItensUnidade": f"Cadastros!$G${C_PRIMEIRA}:$G${I_ULTIMA}",
    }
    for nome, ref in nomes.items():
        wb.defined_names[nome] = DefinedName(nome, attr_text=ref)
    larguras(ws, {"A": 32, "B": 34, "C": 36, "D": 3, "E": 14, "F": 48, "G": 10})
    ws.freeze_panes = f"A{C_PRIMEIRA}"
    impressao(ws, paisagem=False, titulos=f"{C_PRIMEIRA - 1}:{C_PRIMEIRA - 1}")


# ----------------------------------------------------------------- RDO do dia

def faixa_de_secao(ws, linha: int, titulo: str) -> None:
    ws.merge_cells(f"A{linha}:H{linha}")
    c = ws[f"A{linha}"]
    c.value = titulo
    c.font = CABECALHO
    c.fill = FUNDO_SECAO
    c.alignment = Alignment(vertical="center")
    ws.row_dimensions[linha].height = 20


def sub(ws, linha: int, rotulos: list[tuple[str, str]]) -> None:
    """rotulos: (faixa, texto); faixa como 'A:C' é mesclada."""
    for faixa, texto in rotulos:
        ini, fim = (faixa.split(":") + [faixa])[:2]
        if ini != fim:
            ws.merge_cells(f"{ini}{linha}:{fim}{linha}")
        c = ws[f"{ini}{linha}"]
        c.value = texto
        c.font = SUB
        c.fill = FUNDO_SUB
        c.alignment = Alignment(wrap_text=True, vertical="center")
        for col in range(ord(ini), ord(fim) + 1):
            ws[f"{chr(col)}{linha}"].border = BORDA
    ws.row_dimensions[linha].height = 28


def campos(ws, linha: int, faixas: list[str], formula: dict[str, str] | None = None, formatos: dict[str, str] | None = None) -> None:
    formula = formula or {}
    formatos = formatos or {}
    for faixa in faixas:
        ini, fim = (faixa.split(":") + [faixa])[:2]
        if ini != fim:
            ws.merge_cells(f"{ini}{linha}:{fim}{linha}")
        for col in range(ord(ini), ord(fim) + 1):
            c = ws[f"{chr(col)}{linha}"]
            c.border = BORDA
            c.fill = FUNDO_FORMULA if ini in formula else FUNDO_ENTRADA
        if ini in formula:
            ws[f"{ini}{linha}"] = formula[ini]
        if ini in formatos:
            ws[f"{ini}{linha}"].number_format = formatos[ini]
        ws[f"{ini}{linha}"].alignment = Alignment(wrap_text=True, vertical="center")


def rotulo(ws, ref: str, texto: str) -> None:
    ws[ref] = texto
    ws[ref].font = SUB
    ws[ref].fill = FUNDO_SUB
    ws[ref].border = BORDA
    ws[ref].alignment = Alignment(wrap_text=True, vertical="center")


def entrada(ws, faixa: str, valor=None, formato: str | None = None, calculado: bool = False) -> None:
    ini, fim = (faixa.split(":") + [faixa])[:2]
    if ini != fim:
        ws.merge_cells(f"{ini}:{fim}")
    for linha in ws[f"{ini}:{fim}"]:
        for c in linha:
            c.border = BORDA
            c.fill = FUNDO_FORMULA if calculado else FUNDO_ENTRADA
    c = ws[ini]
    if valor is not None:
        c.value = valor
    if formato:
        c.number_format = formato
    c.alignment = Alignment(wrap_text=True, vertical="center")


EFETIVO = (15, 24)
EQUIP = (29, 36)
ATIV = (41, 50)
OCORR = (53, 56)
PARAL = (60, 63)
VISITAS = (67, 69)
FOTOS = (72, 76)


def bloco_identificacao(ws) -> None:
    ws.merge_cells("A1:F1")
    ws["A1"] = "RELATÓRIO DIÁRIO DE OBRA (RDO)"
    ws["A1"].font = TITULO
    rotulo(ws, "G1", "Nº do RDO")
    entrada(ws, "H1", 318, "0")
    ws["H1"].font = Font(bold=True, size=14, color=TINTA)
    ws.row_dimensions[1].height = 26
    ws["A2"] = "Modelo grátis · Origami Lab · origamilab.com.br/rdo-diario-de-obra"
    ws["A2"].font = NOTA
    ws["A3"] = "Preenchido com um dia de EXEMPLO: apague os campos brancos antes de usar."
    ws["A3"].font = AVISO
    faixa_de_secao(ws, 4, "Identificação")
    rotulo(ws, "A5", "Obra")
    entrada(ws, "B5:D5", '=IF(Cadastros!$B$4="","",Cadastros!$B$4)', calculado=True)
    rotulo(ws, "E5", "Contrato")
    entrada(ws, "F5:H5", '=IF(Cadastros!$B$5="","",Cadastros!$B$5)', calculado=True)
    rotulo(ws, "A6", "Frente de serviço")
    entrada(ws, "B6:D6", "Terraplenagem – pátio norte")
    rotulo(ws, "E6", "Data")
    entrada(ws, "F6", date(2026, 11, 24), DATA)
    rotulo(ws, "G6", "Turno")
    entrada(ws, "H6", "Diurno")
    rotulo(ws, "A7", "Responsável (contratada)")
    entrada(ws, "B7:D7", "Encarregado de terraplenagem (EXEMPLO)")
    rotulo(ws, "E7", "Dia da semana")
    entrada(ws, "F7:H7", '=IF(F6="","",CHOOSE(WEEKDAY(F6),"Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"))', calculado=True)
    lista(ws, "B6", "=Frentes", mostrar_erro=False)
    lista(ws, "H6", TURNO)


def bloco_clima(ws) -> None:
    faixa_de_secao(ws, 9, "Clima e condições")
    for ref_r, ref_v, texto, valor in (("A10", "B10", "Manhã", "Bom"), ("C10", "D10", "Tarde", "Bom"), ("E10", "F10", "Noite", None)):
        rotulo(ws, ref_r, texto)
        entrada(ws, ref_v, valor)
        lista(ws, ref_v, CLIMA)
    rotulo(ws, "G10", "Praticável?")
    entrada(ws, "H10", "Parcial")
    lista(ws, "H10", '"Sim,Parcial,Não"')
    rotulo(ws, "A11", "Acesso e terreno")
    entrada(ws, "B11:H11", "Acesso seco; área norte do pátio liberada pelo cliente às 09:30")


def bloco_efetivo(ws) -> None:
    faixa_de_secao(ws, 13, "Efetivo")
    sub(ws, 14, [("A:C", "Função"), ("D:E", "Próprio ou subcontratado"), ("F", "Quantidade"), ("G", "Horas por pessoa"), ("H", "Horas-homem")])
    ini, fim = EFETIVO
    for r in range(ini, fim + 1):
        campos(ws, r, ["A:C", "D:E", "F", "G", "H"], formula={"H": f'=IF(OR(F{r}="",G{r}=""),"",F{r}*G{r})'}, formatos={"G": HORAS, "H": HORAS, "F": "0"})
    exemplo = [("Encarregado", "Próprio", 1, 9), ("Operador de escavadeira", "Próprio", 1, 9), ("Motorista", "Subcontratado", 2, 9), ("Servente", "Próprio", 3, 9)]
    for i, (funcao, vinculo, qtd, horas) in enumerate(exemplo):
        r = ini + i
        ws[f"A{r}"] = funcao
        ws[f"D{r}"] = vinculo
        ws[f"F{r}"] = qtd
        ws[f"G{r}"] = horas
    lista(ws, f"A{ini}:A{fim}", "=Funcoes", mostrar_erro=False)
    lista(ws, f"D{ini}:D{fim}", VINCULO)
    r = fim + 1
    ws.merge_cells(f"A{r}:E{r}")
    ws[f"A{r}"] = "Total de pessoas e horas-homem"
    ws[f"A{r}"].font = NEGRITO
    for col, formula, formato in (("F", f"=SUM(F{ini}:F{fim})", "0"), ("H", f"=SUM(H{ini}:H{fim})", HORAS)):
        ws[f"{col}{r}"] = formula
        ws[f"{col}{r}"].number_format = formato
        ws[f"{col}{r}"].font = NEGRITO
        ws[f"{col}{r}"].fill = FUNDO_FORMULA
        ws[f"{col}{r}"].border = BORDA


def bloco_equipamentos(ws) -> None:
    faixa_de_secao(ws, 27, "Equipamentos")
    sub(ws, 28, [("A:C", "Equipamento"), ("D", "Horas trabalhadas"), ("E", "Horas paradas"), ("F:H", "Motivo da parada")])
    ini, fim = EQUIP
    for r in range(ini, fim + 1):
        campos(ws, r, ["A:C", "D", "E", "F:H"], formatos={"D": HORAS, "E": HORAS})
    exemplo = [("Escavadeira hidráulica 20 t (EH-03)", 7.5, 1.5, "Aguardando liberação da área pelo cliente"), ("Caminhão basculante (CB-11)", 7.5, 1.5, "Sem carga: escavadeira parada"), ("Caminhão basculante (CB-12)", 7.5, 1.5, "Sem carga: escavadeira parada")]
    for i, (equip, trab, parado, motivo) in enumerate(exemplo):
        r = ini + i
        ws[f"A{r}"] = equip
        ws[f"D{r}"] = trab
        ws[f"E{r}"] = parado
        ws[f"F{r}"] = motivo
    lista(ws, f"A{ini}:A{fim}", "=Equipamentos", mostrar_erro=False)
    r = fim + 1
    ws.merge_cells(f"A{r}:C{r}")
    ws[f"A{r}"] = "Total de horas"
    ws[f"A{r}"].font = NEGRITO
    for col in "DE":
        ws[f"{col}{r}"] = f"=SUM({col}{ini}:{col}{fim})"
        ws[f"{col}{r}"].number_format = HORAS
        ws[f"{col}{r}"].font = NEGRITO
        ws[f"{col}{r}"].fill = FUNDO_FORMULA
        ws[f"{col}{r}"].border = BORDA
    ws.conditional_formatting.add(f"E{ini}:E{fim}", FormulaRule(formula=[f'AND(ISNUMBER(E{ini}),E{ini}>0,F{ini}="")'], fill=ALERTA))


def bloco_atividades(ws) -> None:
    faixa_de_secao(ws, 39, "Atividades e quantidades")
    sub(ws, 40, [("A:C", "Serviço executado"), ("D:E", "Local / frente"), ("F", "Item do contrato"), ("G", "Unidade"), ("H", "Quantidade")])
    ini, fim = ATIV
    for r in range(ini, fim + 1):
        campos(
            ws, r, ["A:C", "D:E", "F", "G", "H"],
            formula={"G": f'=IF(F{r}="","",IFERROR(INDEX(ItensUnidade,MATCH(F{r},ItensCodigo,0)),"?"))'},
            formatos={"F": TEXTO, "H": QTD},
        )
    exemplo = [
        ("Escavação e carga de material de 1ª categoria", "Pátio norte, estacas 12 a 15", "2.1", 64),
        ("Transporte de material escavado para o bota-fora", "Pátio norte → bota-fora 2", "2.1", None),
    ]
    for i, (servico, local, item, qtd) in enumerate(exemplo):
        r = ini + i
        ws[f"A{r}"] = servico
        ws[f"D{r}"] = local
        ws[f"F{r}"] = item
        if qtd is not None:
            ws[f"H{r}"] = qtd
    lista(ws, f"F{ini}:F{fim}", "=ItensCodigo", mostrar_erro=False)


def bloco_texto(ws, titulo: str, linha_titulo: int, faixa: tuple[int, int], exemplo: list[str]) -> None:
    faixa_de_secao(ws, linha_titulo, titulo)
    ini, fim = faixa
    for r in range(ini, fim + 1):
        campos(ws, r, ["A:H"])
        ws.row_dimensions[r].height = 22
    for i, texto in enumerate(exemplo):
        ws[f"A{ini + i}"] = texto


def bloco_paralisacoes(ws) -> None:
    faixa_de_secao(ws, 58, "Paralisações")
    sub(ws, 59, [("A", "Início"), ("B", "Fim"), ("C", "Duração (h)"), ("D:E", "Frente"), ("F:G", "Causa"), ("H", "Responsabilidade")])
    ini, fim = PARAL
    for r in range(ini, fim + 1):
        campos(
            ws, r, ["A", "B", "C", "D:E", "F:G", "H"],
            formula={"C": f'=IF(OR(A{r}="",B{r}=""),"",IF(B{r}<A{r},B{r}+1-A{r},B{r}-A{r})*24)'},
            formatos={"A": HORA, "B": HORA, "C": HORAS},
        )
    ws[f"A{ini}"] = time(8, 0)
    ws[f"B{ini}"] = time(9, 30)
    ws[f"D{ini}"] = "Terraplenagem – pátio norte"
    ws[f"F{ini}"] = "Área não liberada pelo cliente (interferência com rede elétrica)"
    ws[f"H{ini}"] = "Cliente"
    lista(ws, f"D{ini}:D{fim}", "=Frentes", mostrar_erro=False)
    lista(ws, f"H{ini}:H{fim}", RESPONSABILIDADE)
    r = fim + 1
    ws.merge_cells(f"A{r}:B{r}")
    ws[f"A{r}"] = "Total parado (h)"
    ws[f"A{r}"].font = NEGRITO
    ws[f"C{r}"] = f"=SUM(C{ini}:C{fim})"
    ws[f"C{r}"].number_format = HORAS
    ws[f"C{r}"].font = NEGRITO
    ws[f"C{r}"].fill = FUNDO_FORMULA
    ws[f"C{r}"].border = BORDA


def bloco_visitas(ws) -> None:
    faixa_de_secao(ws, 66, "Visitas e orientações")
    ini, fim = VISITAS
    for r in range(ini, fim + 1):
        campos(ws, r, ["A:B", "C:H"])
        ws.row_dimensions[r].height = 22
    ws[f"A{ini}"] = "Fiscal do cliente"
    ws[f"C{ini}"] = "Liberou a área às 09:30 e pediu registro fotográfico do talude ao fim do dia."


def bloco_fotos(ws) -> None:
    faixa_de_secao(ws, 70, "Fotos")
    sub(ws, 71, [("A", "Nº da foto"), ("B:H", "O que mostra e onde")])
    ini, fim = FOTOS
    for r in range(ini, fim + 1):
        campos(ws, r, ["A", "B:H"])
    ws[f"A{ini}"] = "318-01"
    ws[f"B{ini}"] = "Área norte sem liberação às 08:00, rede elétrica do cliente no local"
    ws[f"A{ini + 1}"] = "318-02"
    ws[f"B{ini + 1}"] = "Talude da escavação, estacas 12 a 15, fim do dia"


def bloco_assinaturas(ws) -> None:
    faixa_de_secao(ws, 78, "Assinaturas")
    ws.row_dimensions[80].height = 30
    for faixa in ("A80:D80", "E80:H80"):
        for linha in ws[faixa]:
            for c in linha:
                c.border = ASSINATURA
    ws.merge_cells("A81:D81")
    ws.merge_cells("E81:H81")
    ws["A81"] = "Responsável da contratada · nome e data"
    ws["E81"] = "Representante do cliente ou fiscal · nome e data"
    for ref in ("A81", "E81"):
        ws[ref].font = NOTA
        ws[ref].alignment = Alignment(horizontal="center")
    ws["A83"] = "Depois de assinar, lance as quantidades da seção Atividades na aba Quantidades: elas somam por item no período e viram a medição."
    ws["A83"].font = NOTA


def aba_rdo(wb: Workbook) -> None:
    ws = wb.create_sheet("RDO do dia")
    bloco_identificacao(ws)
    bloco_clima(ws)
    bloco_efetivo(ws)
    bloco_equipamentos(ws)
    bloco_atividades(ws)
    bloco_texto(ws, "Ocorrências (acidente, retrabalho, falta de material, interferência, ordem do cliente)", 52, OCORR,
                ["08:00 – frente parada aguardando liberação da área norte pelo cliente (interferência com rede elétrica). Liberada às 09:30."])
    bloco_paralisacoes(ws)
    bloco_visitas(ws)
    bloco_fotos(ws)
    bloco_assinaturas(ws)
    larguras(ws, {"A": 14, "B": 13, "C": 12, "D": 13, "E": 13, "F": 13, "G": 12, "H": 14})
    ws.print_area = "A1:H83"
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.orientation = "portrait"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_margins.left = ws.page_margins.right = 0.4
    ws.page_margins.top = ws.page_margins.bottom = 0.5
    ws.oddFooter.center.text = RODAPE
    ws.oddFooter.right.text = "Página &P de &N"
    ws.sheet_view.showGridLines = False


# ----------------------------------------------------------------- Quantidades

LANCAMENTOS = [
    (date(2026, 11, 23), 317, "Terraplenagem – pátio norte", "2.1", 58, "Fotos 317-01 a 03"),
    (date(2026, 11, 24), 318, "Terraplenagem – pátio norte", "2.1", 64, "Fotos 318-01 e 02"),
    (date(2026, 11, 24), 318, "Drenagem – eixo 2", "4.1", 24, "Croqui do trecho, foto 318-03"),
    (date(2026, 11, 25), 319, "Terraplenagem – pátio norte", "2.1", 58, "Fotos 319-01 e 02"),
    (date(2026, 11, 25), 319, "Estruturas – base do silo", "3.1", 12, "Notas da concreteira 4410 e 4411"),
]


def aba_quantidades(wb: Workbook) -> None:
    ws = wb.create_sheet("Quantidades")
    ws["A1"] = "Quantidades por dia e resumo do período"
    ws["A1"].font = TITULO
    ws["A2"] = "Uma linha por item do contrato em cada RDO. O resumo à direita soma por item entre as datas escolhidas."
    ws["A2"].font = NOTA
    colunas = [("A", "Data"), ("B", "Nº do RDO"), ("C", "Frente de serviço"), ("D", "Item do contrato"), ("E", "Descrição (do cadastro)"), ("F", "Unidade"), ("G", "Quantidade"), ("H", "Evidência (foto, croqui, ticket)")]
    cabecalho(ws, Q_PRIMEIRA - 1, colunas)
    for r in range(Q_PRIMEIRA, Q_ULTIMA + 1):
        ws[f"E{r}"] = f'=IF(D{r}="","",IFERROR(INDEX(ItensDescricao,MATCH(D{r},ItensCodigo,0)),"Item não cadastrado"))'
        ws[f"F{r}"] = f'=IF(D{r}="","",IFERROR(INDEX(ItensUnidade,MATCH(D{r},ItensCodigo,0)),""))'
        for col, _ in colunas:
            c = ws[f"{col}{r}"]
            c.border = BORDA
            c.fill = FUNDO_FORMULA if col in "EF" else FUNDO_ENTRADA
        ws[f"A{r}"].number_format = DATA
        ws[f"B{r}"].number_format = "0"
        ws[f"D{r}"].number_format = TEXTO
        ws[f"G{r}"].number_format = QTD
    for i, (dia, rdo, frente, item, qtd, evidencia) in enumerate(LANCAMENTOS):
        r = Q_PRIMEIRA + i
        for col, valor in zip("ABCDGH", (dia, rdo, frente, item, qtd, evidencia)):
            ws[f"{col}{r}"] = valor
    lista(ws, f"C{Q_PRIMEIRA}:C{Q_ULTIMA}", "=Frentes", mostrar_erro=False)
    lista(ws, f"D{Q_PRIMEIRA}:D{Q_ULTIMA}", "=ItensCodigo", mostrar_erro=False)
    data_valida = DataValidation(type="date", operator="greaterThan", formula1="36526", allow_blank=True, error="Use uma data (dd/mm/aaaa).")
    ws.add_data_validation(data_valida)
    data_valida.add(f"A{Q_PRIMEIRA}:A{Q_ULTIMA}")
    ws.conditional_formatting.add(f"E{Q_PRIMEIRA}:E{Q_ULTIMA}", FormulaRule(formula=[f'E{Q_PRIMEIRA}="Item não cadastrado"'], fill=ALERTA))

    # Resumo do período
    ws["J1"] = "Resumo do período"
    ws["J1"].font = SECAO
    for r, texto, valor in ((3, "Data inicial", date(2026, 11, 1)), (4, "Data final", date(2026, 11, 30))):
        rotulo(ws, f"J{r}", texto)
        entrada(ws, f"K{r}", valor, DATA)
    ws["J5"] = "Vazio = sem limite. O total por item é o Medido no período da planilha de boletim de medição."
    ws["J5"].font = NOTA
    cabecalho(ws, R_PRIMEIRA - 1, [("J", "Item"), ("K", "Descrição"), ("L", "Unidade"), ("M", "Quantidade no período"), ("N", "Lançamentos")])
    datas = f"$A${Q_PRIMEIRA}:$A${Q_ULTIMA}"
    itens = f"$D${Q_PRIMEIRA}:$D${Q_ULTIMA}"
    quantidades = f"$G${Q_PRIMEIRA}:$G${Q_ULTIMA}"
    de = '">="&IF($K$3="",0,$K$3)'
    ate = '"<="&IF($K$4="",2958465,$K$4)'
    for i in range(R_ULTIMA - R_PRIMEIRA + 1):
        r = R_PRIMEIRA + i
        cad = C_PRIMEIRA + i
        ws[f"J{r}"] = f'=IF(Cadastros!E{cad}="","",Cadastros!E{cad})'
        ws[f"K{r}"] = f'=IF(J{r}="","",Cadastros!F{cad})'
        ws[f"L{r}"] = f'=IF(J{r}="","",Cadastros!G{cad})'
        ws[f"M{r}"] = f'=IF(J{r}="","",SUMIFS({quantidades},{itens},J{r},{datas},{de},{datas},{ate}))'
        ws[f"N{r}"] = f'=IF(J{r}="","",COUNTIFS({itens},J{r},{datas},{de},{datas},{ate}))'
        for col in "JKLMN":
            ws[f"{col}{r}"].border = BORDA
            ws[f"{col}{r}"].fill = FUNDO_FORMULA
        ws[f"M{r}"].number_format = QTD
        ws[f"M{r}"].font = NEGRITO
    larguras(ws, {"A": 12, "B": 10, "C": 28, "D": 10, "E": 40, "F": 9, "G": 12, "H": 32, "I": 3, "J": 14, "K": 40, "L": 9, "M": 14, "N": 12})
    ws.freeze_panes = f"A{Q_PRIMEIRA}"
    ws.auto_filter.ref = f"A{Q_PRIMEIRA - 1}:H{Q_ULTIMA}"
    impressao(ws, titulos=f"{Q_PRIMEIRA - 1}:{Q_PRIMEIRA - 1}")


def main() -> None:
    wb = Workbook()
    wb.properties.creator = "Origami Lab"
    wb.properties.title = "Planilha de RDO, relatório diário de obra"
    aba_instrucoes(wb)
    aba_cadastros(wb)
    aba_rdo(wb)
    aba_quantidades(wb)
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    wb.save(SAIDA)
    print(f"ok: {SAIDA}")


if __name__ == "__main__":
    main()
