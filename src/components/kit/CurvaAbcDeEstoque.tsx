"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChamadaDaOrigami } from "@/components/conteudo/ChamadaDaOrigami";
import { numero, reais } from "@/components/ferramentas/campos";
import { CapturaDeLead } from "@/components/ferramentas/CapturaDeLead";
import { useDetalhamentoLiberado } from "@/components/ferramentas/liberacao";
import { registrarEvento } from "@/lib/medicao/eventos";
import { calcularCurvaAbc, faixaDeItens, faixaDePercentual, faixaDeValor, PARAMETROS_PADRAO, type Parametros, type ResultadoAbc } from "@/lib/ferramentas/curva-abc";
import { EXEMPLO_DE_PLANILHA } from "@/lib/ferramentas/curva-abc-exemplo";
import { detectarColunas, extrairItens, lerTabela, type Campo, type Mapeamento } from "@/lib/ferramentas/curva-abc-leitura";
import { gerarCsv } from "@/lib/ferramentas/curva-abc-planilha";
import { CurvaAbcEntrada, type Entradas } from "./CurvaAbcEntrada";
import { CurvaAbcListas } from "./CurvaAbcListas";
import { CurvaAbcResultado, FERRAMENTA, pct } from "./CurvaAbcResultado";
import "@/estilos/kit-curva-abc.css";

const CAMINHO = "/kit-da-fabrica/curva-abc-de-estoque";
const ARQUIVO = "curva-abc-de-estoque.csv";

function paraParametros(e: Entradas): Parametros {
  return {
    corteA: Number(e.corteA) || 0,
    corteB: Number(e.corteB) || 0,
    meses: Number(e.meses) || 0,
    coberturaMaxMeses: Number(e.coberturaMaxMeses) || 0,
    taxaAnual: Number(e.taxaAnual) || 0,
  };
}

function baixarArquivo(conteudo: string, nome: string): void {
  const url = URL.createObjectURL(new Blob([conteudo], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Só totais vão com o contato: a lista de itens nunca sai do navegador. */
function dadosParaOLead(r: ResultadoAbc, p: Parametros, ignoradas: number, ehExemplo: boolean): Record<string, string | number> {
  const base = {
    origem_dos_dados: ehExemplo ? "exemplo do site" : "planilha da empresa",
    meses_do_periodo: p.meses,
    cortes_abc: `${p.corteA}/${p.corteB}`,
    linhas_ignoradas: ignoradas,
  };
  if (!r.ok) return { ...base, resultado: "não calculado" };
  const classes = Object.fromEntries(r.classes.map((c) => [`classe_${c.classe.toLowerCase()}`, `${c.itens} itens (${pct(c.pctItens)}), ${pct(c.pctValor)} do valor`]));
  const e = r.estoque;
  const estoque: Record<string, string | number> = e
    ? {
        capital_em_estoque: reais(e.capitalTotal),
        capital_sem_giro: reais(e.semGiro.capital),
        itens_sem_giro: e.semGiro.itens,
        excesso_de_cobertura: `${reais(e.excesso.capital)} em ${e.excesso.itens} itens (acima de ${p.coberturaMaxMeses} meses)`,
        giro_anual: e.giroAnual === null ? "-" : numero(e.giroAnual, 1),
        custo_anual_do_parado: `${reais(e.custoAnualParado)} a ${p.taxaAnual}% ao ano`,
      }
    : { saldo: "não informado" };
  return { ...base, itens_analisados: r.itens.length, valor_consumido: reais(r.totalValor), ...classes, ...estoque };
}

function eventoDeConclusao(r: Extract<ResultadoAbc, { ok: true }>) {
  return {
    ferramenta: FERRAMENTA,
    itens_faixa: faixaDeItens(r.itens.length),
    classe_a_itens_faixa: faixaDePercentual(r.classes[0].pctItens),
    tem_saldo: r.estoque !== null,
    parado_faixa: r.estoque ? faixaDeValor(r.estoque.semGiro.capital) : "sem-saldo",
  };
}

export function CurvaAbcDeEstoque() {
  const [texto, setTexto] = useState(EXEMPLO_DE_PLANILHA);
  const [ajustes, setAjustes] = useState<Partial<Mapeamento>>({});
  const [entradas, setEntradas] = useState<Entradas>(PARAMETROS_PADRAO);
  const eventos = useRef({ inicio: false, completo: false });
  const liberado = useDetalhamentoLiberado();
  const ehExemplo = texto === EXEMPLO_DE_PLANILHA;

  const tabela = useMemo(() => lerTabela(texto), [texto]);
  const mapeamento = useMemo<Mapeamento>(() => ({ ...detectarColunas(tabela), ...ajustes }), [tabela, ajustes]);
  const { itens, ignoradas } = useMemo(() => extrairItens(tabela, mapeamento), [tabela, mapeamento]);
  const parametros = useMemo(() => paraParametros(entradas), [entradas]);
  const resultado = useMemo(() => calcularCurvaAbc(itens, parametros), [itens, parametros]);

  /* Conclusão conta quando a pessoa chega a um resultado com dado dela, não com o exemplo. */
  useEffect(() => {
    if (eventos.current.completo || ehExemplo || !resultado.ok) return;
    eventos.current.completo = true;
    registrarEvento("tool_complete", eventoDeConclusao(resultado));
  }, [resultado, ehExemplo]);

  function marcarInicio() {
    if (eventos.current.inicio) return;
    eventos.current.inicio = true;
    registrarEvento("tool_start", { ferramenta: FERRAMENTA });
  }

  function mudarTexto(novo: string) {
    setTexto(novo);
    setAjustes({});
    marcarInicio();
  }

  function mapear(campo: Campo, indice: number) {
    setAjustes((a) => ({ ...a, [campo]: indice }));
    marcarInicio();
  }

  function mudarParametro(campo: keyof Parametros, valor: number | "") {
    setEntradas((e) => ({ ...e, [campo]: valor }));
    marcarInicio();
  }

  function baixar() {
    if (!resultado.ok) return;
    baixarArquivo(gerarCsv(resultado.itens), ARQUIVO);
    registrarEvento("download", { ferramenta: FERRAMENTA, arquivo: ARQUIVO });
  }

  return (
    <>
      <section className="ol-tool" id="ferramenta" aria-labelledby="ferramenta-titulo">
        <div className="ol-tool__inner">
          <CurvaAbcEntrada
            texto={texto}
            ehExemplo={ehExemplo}
            aoMudarTexto={mudarTexto}
            usarExemplo={() => mudarTexto(EXEMPLO_DE_PLANILHA)}
            tabela={tabela}
            mapeamento={mapeamento}
            aoMapear={mapear}
            entradas={entradas}
            aoMudarParametro={mudarParametro}
            lidos={itens.length}
            ignoradas={ignoradas}
          />
          <CurvaAbcResultado r={resultado} meses={parametros.meses} cobertura={parametros.coberturaMaxMeses} taxa={parametros.taxaAnual} aoBaixar={baixar} />
        </div>
        {liberado ? <CurvaAbcListas r={resultado} cobertura={parametros.coberturaMaxMeses} /> : null}
      </section>
      <div className="ol-capture">
        <CapturaDeLead
          ferramenta={FERRAMENTA}
          titulo={liberado ? "Quer o estoque certo sem refazer a planilha todo mês?" : "Libere a curva completa e as listas de itens"}
          descricao={
            liberado
              ? "Envie os totais da sua curva para um especialista avaliar com você como tirar curva ABC, ponto de pedido e inventário direto do ERP. A lista de itens não é enviada."
              : "Deixe seu nome, e-mail e WhatsApp para ver a curva, o giro, o estoque acima da cobertura e as listas de itens A, sem giro e com estoque demais, e baixar a planilha tratada. Só os totais seguem com o contato: a lista de itens fica no seu computador."
          }
          rotuloBotao={liberado ? "Quero analisar meu estoque" : "Ver a curva completa"}
          dados={dadosParaOLead(resultado, parametros, ignoradas, ehExemplo)}
          mensagemDeSucesso={
            <>
              Pronto. A curva completa e as listas estão liberadas na ferramenta, e você pode{" "}
              <button className="ol-abc__link" type="button" onClick={baixar}>
                baixar a planilha tratada (.csv)
              </button>
              . Os totais chegaram a um especialista da Origami; se fizer sentido, ele fala com você.
            </>
          }
        />
      </div>
      <ChamadaDaOrigami frente="estoque" pagina={CAMINHO} formulario={`#contato-${FERRAMENTA}`} />
    </>
  );
}
