"use client";

import { useMemo, useRef, useState } from "react";
import { ChamadaDaOrigami } from "@/components/conteudo/ChamadaDaOrigami";
import { CapturaDeLead } from "@/components/ferramentas/CapturaDeLead";
import { DetalheBloqueado } from "@/components/ferramentas/DetalheBloqueado";
import { useDetalhamentoLiberado } from "@/components/ferramentas/liberacao";
import {
  PERGUNTAS,
  ROTULO_DO_STATUS,
  USOS,
  diagnosticarIaPcp,
  faixaDaProntidao,
  respondidas,
  respostasResumidas,
  usosPorStatus,
  type IdDaPergunta,
  type LeituraDoUso,
  type PerguntaIaPcp,
  type Respostas,
  type ResultadoIaPcp,
} from "@/lib/ferramentas/ia-pcp";
import { AVISO_DOS_PROMPTS, PROMPTS, textoDoKit, type PromptDePcp } from "@/lib/ferramentas/ia-pcp-prompts";
import { registrarEvento } from "@/lib/medicao/eventos";

const FERRAMENTA = "ia-para-pcp";
const CAMINHO = "/kit-da-fabrica/ia-para-pcp";
const ARQUIVO = "kit-de-prompts-de-pcp.txt";

function IaPcpPergunta({ p, escolha, aoEscolher }: { p: PerguntaIaPcp; escolha: number | undefined; aoEscolher: (i: number) => void }) {
  const id = `iapcp-${p.id}`;
  return (
    <div className="ol-field" role="radiogroup" aria-labelledby={id}>
      <p className="ol-field__label" id={id}>
        {p.texto}
      </p>
      {p.opcoes.map((o, i) => (
        <label key={o.rotulo} className="ol-check">
          <input type="radio" name={p.id} checked={escolha === i} onChange={() => aoEscolher(i)} />
          <span>{o.rotulo}</span>
        </label>
      ))}
    </div>
  );
}

function Medidor({ valor }: { valor: number }) {
  return (
    <div className="ol-meter" aria-hidden="true">
      <span style={{ width: `${valor}%` }} />
    </div>
  );
}

function IaPcpProgresso({ feitas }: { feitas: number }) {
  return (
    <div className="ol-card" aria-live="polite">
      <div className="ol-result__label">Progresso</div>
      <div className="ol-result__main">
        {feitas} de {PERGUNTAS.length}
      </div>
      <Medidor valor={(feitas / PERGUNTAS.length) * 100} />
      <p className="ol-result__verdict">
        Responda as dez perguntas para ver a prontidão do seu PCP e quantos dos {USOS.length} usos de IA já cabem na sua operação.
      </p>
    </div>
  );
}

function IaPcpUso({ u }: { u: LeituraDoUso }) {
  return (
    <li className={`ol-fom__item ol-iapcp__uso ol-iapcp__uso--${u.status}${u.status === "ja" ? " ol-fom__item--alta" : ""}`}>
      <div className="ol-fom__topo">
        <b>{u.nome}</b>
        <span className="ol-fom__selo">{ROTULO_DO_STATUS[u.status]}</span>
      </div>
      <p className="ol-iapcp__faz">{u.oQueFaz}</p>
      <ul className="ol-fom__motivos">
        <li>{u.motivo}</li>
        <li>
          <strong>Primeiro passo:</strong> {u.primeiroPasso}
        </li>
      </ul>
    </li>
  );
}

function IaPcpResultado({ r }: { r: ResultadoIaPcp }) {
  return (
    <div className="ol-card" aria-live="polite">
      <div className="ol-result__label">Prontidão do PCP para IA</div>
      <div className="ol-result__main">{r.prontidao}/100</div>
      <Medidor valor={r.prontidao} />
      <p className="ol-result__verdict">
        <strong>{r.nivel.nome}.</strong> {r.nivel.descricao}
      </p>
      <p className="ol-result__verdict">
        Pelas suas respostas, <strong>{r.prontos === 1 ? "1 uso" : `${r.prontos} usos`} de IA</strong> de {USOS.length} já{" "}
        {r.prontos === 1 ? "cabe" : "cabem"} no seu PCP.
      </p>
      <DetalheBloqueado ferramenta={FERRAMENTA} oQueLibera="Cada uso de IA com o status, o motivo e o primeiro passo">
        <ol className="ol-fom__lista">
          {r.usos.map((u) => (
            <IaPcpUso key={u.id} u={u} />
          ))}
        </ol>
      </DetalheBloqueado>
      <p className="ol-result__note">
        Autoavaliação calculada no seu navegador. As respostas só são enviadas se você deixar o contato. O passo anterior à IA costuma ser o{" "}
        <a href="/apontamento-de-producao">apontamento</a> e a <a href="/integracao-erp-chao-de-fabrica">integração com o ERP</a>.
      </p>
    </div>
  );
}

function baixarKit() {
  const blob = new Blob([textoDoKit()], { type: "text/plain;charset=utf-8" });
  const endereco = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = endereco;
  link.download = ARQUIVO;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(endereco), 1000);
  registrarEvento("download", { ferramenta: FERRAMENTA, arquivo: ARQUIVO });
}

function IaPcpPrompt({ p, liberado }: { p: PromptDePcp; liberado: boolean }) {
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(p.texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
      registrarEvento("prompt_copy", { ferramenta: FERRAMENTA, prompt: p.id });
    } catch {
      setCopiado(false);
    }
  }
  return (
    <li className="ol-iapcp__prompt">
      <b className="ol-iapcp__nome">{p.titulo}</b>
      <p className="ol-iapcp__quando">{p.quando}</p>
      <p className="ol-iapcp__colar">
        <span>Cole junto:</span> {p.colar}
      </p>
      {liberado ? (
        <>
          <pre className="ol-iapcp__texto">{p.texto}</pre>
          <button className="ol-btn ol-btn--claro ol-iapcp__copiar" type="button" onClick={copiar} aria-live="polite">
            {copiado ? "Copiado" : "Copiar o prompt"}
          </button>
        </>
      ) : null}
    </li>
  );
}

function IaPcpKitDePrompts() {
  const liberado = useDetalhamentoLiberado();
  return (
    <section className="ol-iapcp" id="prompts" aria-labelledby="prompts-titulo">
      <div className="ol-iapcp__inner">
        <span className="ol-kicker ol-kicker--ink">Kit de prompts de PCP</span>
        <h2 className="ol-iapcp__titulo" id="prompts-titulo">
          {PROMPTS.length} prompts para o PCP usar <em className="ol-em">amanhã cedo</em>
        </h2>
        <p className="ol-iapcp__lead">
          Funcionam no ChatGPT, no Claude, no Copilot ou no Gemini. Cada um diz o que colar junto e como a resposta deve vir. O que está entre [colchetes]
          você troca pelo dado da sua empresa.
        </p>
        <div className="ol-note">
          <strong>Antes de colar.</strong> {AVISO_DOS_PROMPTS.replace(/^Antes de colar: /, "")}
        </div>
        <DetalheBloqueado ferramenta={FERRAMENTA} oQueLibera={`O texto completo dos ${PROMPTS.length} prompts, com botão de copiar e o arquivo .txt`}>
          <div className="ol-iapcp__barra">
            <button className="ol-btn ol-btn--primary" type="button" onClick={baixarKit}>
              Baixar o kit (.txt)
            </button>
            <span>Ou copie um prompt de cada vez, abaixo.</span>
          </div>
        </DetalheBloqueado>
        <ol className="ol-iapcp__grade">
          {PROMPTS.map((p) => (
            <IaPcpPrompt key={p.id} p={p} liberado={liberado} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function dadosDoLead(r: ResultadoIaPcp | null, respostas: Respostas): Record<string, string | number> {
  const resumo = respostasResumidas(respostas);
  if (!r) return { Diagnóstico: `incompleto (${respondidas(respostas)} de ${PERGUNTAS.length})`, ...resumo };
  return {
    "Prontidão do PCP para IA": r.prontidao,
    Nível: r.nivel.nome,
    "Usos que cabem já": usosPorStatus(r, "ja"),
    "Usos depois de arrumar o dado": usosPorStatus(r, "depois"),
    ...resumo,
  };
}

export function DiagnosticoIaPcp() {
  const [respostas, setRespostas] = useState<Respostas>({});
  const eventos = useRef({ inicio: false, resultado: false });
  const resultado = useMemo(() => diagnosticarIaPcp(respostas), [respostas]);
  const liberado = useDetalhamentoLiberado();

  function medir(novas: Respostas) {
    if (!eventos.current.inicio) {
      eventos.current.inicio = true;
      registrarEvento("tool_start", { ferramenta: FERRAMENTA });
    }
    const r = diagnosticarIaPcp(novas);
    if (r && !eventos.current.resultado) {
      eventos.current.resultado = true;
      registrarEvento("tool_complete", { ferramenta: FERRAMENTA, nivel: r.nivel.id, prontidao_faixa: faixaDaProntidao(r.prontidao), usos_ja: r.prontos });
    }
  }

  function escolher(id: IdDaPergunta, indice: number) {
    const novas = { ...respostas, [id]: indice };
    setRespostas(novas);
    medir(novas);
  }

  return (
    <>
      <section className="ol-tool" id="ferramenta" aria-labelledby="ferramenta-titulo">
        <div className="ol-tool__inner">
          <div className="ol-card">
            <h2 className="ol-card__title" id="ferramenta-titulo">
              Dez perguntas sobre o dado do seu PCP
            </h2>
            <p className="ol-card__lead">Escolha a opção mais perto do dia a dia, não do ideal. O resultado aparece ao lado assim que a última for respondida.</p>
            <div className="ol-fields">
              {PERGUNTAS.map((p) => (
                <IaPcpPergunta key={p.id} p={p} escolha={respostas[p.id]} aoEscolher={(i) => escolher(p.id, i)} />
              ))}
            </div>
          </div>
          <aside className="ol-tool__result">{resultado ? <IaPcpResultado r={resultado} /> : <IaPcpProgresso feitas={respondidas(respostas)} />}</aside>
        </div>
      </section>
      <IaPcpKitDePrompts />
      <div className="ol-capture">
        <CapturaDeLead
          ferramenta={FERRAMENTA}
          titulo={liberado ? "Quer ajuda para tirar o primeiro uso do papel?" : "Libere o roteiro de IA e o kit de prompts"}
          descricao={
            liberado
              ? "Envie o seu diagnóstico para um especialista da Origami. Ele olha as respostas e volta com o uso de IA que cabe primeiro na sua operação e o dado que precisa estar certo antes. Sem compromisso."
              : "Deixe seu nome, e-mail e WhatsApp para ver cada uso de IA com o status, o motivo e o primeiro passo, e para copiar e baixar os prompts de PCP. As respostas também chegam a um especialista da Origami."
          }
          rotuloBotao={liberado ? "Quero a leitura do especialista" : "Liberar o roteiro e os prompts"}
          dados={dadosDoLead(resultado, respostas)}
          mensagemDeSucesso={
            <>
              Pronto. O roteiro por uso de IA e os {PROMPTS.length} prompts estão liberados: <a href="#prompts">ir para o kit de prompts</a>. As suas respostas
              também chegaram a um especialista da Origami; se fizer sentido, ele fala com você.
            </>
          }
        />
      </div>
      <ChamadaDaOrigami frente="producao" pagina={CAMINHO} formulario={`#contato-${FERRAMENTA}`} />
    </>
  );
}
