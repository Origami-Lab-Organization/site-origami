"use client";

import { useState } from "react";
import { CapturaDeLead, type Entrega } from "@/components/ferramentas/CapturaDeLead";
import { CampoSelecao } from "@/components/ferramentas/campos";
import { useDetalhamentoLiberado } from "@/components/ferramentas/liberacao";
import { nomeDoArquivo, PLANILHAS, type ChaveDaPlanilha } from "@/conteudo/planilhas";
import { registrarEvento } from "@/lib/medicao/eventos";

/* Planilha modelo de um guia, entregue só com cadastro (nome, e-mail e
   WhatsApp). O cartão fica no meio do texto, onde o modelo é explicado; o
   formulário fica depois do texto. A liberação é a mesma das ferramentas:
   quem já deixou o contato em qualquer uma baixa direto, e o formulário vira
   a conversa com o especialista. */

function baixar(chave: ChaveDaPlanilha) {
  const p = PLANILHAS[chave];
  registrarEvento("download", { ferramenta: p.ferramenta, arquivo: nomeDoArquivo(p) });
}

function LinkDeBaixar({ chave, className, children }: { chave: ChaveDaPlanilha; className?: string; children: string }) {
  return (
    <a className={className} href={PLANILHAS[chave].arquivo} download onClick={() => baixar(chave)}>
      {children}
    </a>
  );
}

/** O que a planilha tem e o botão: baixar, se o contato já foi deixado; senão, ir ao cadastro. */
export function CartaoDaPlanilha({ planilha }: { planilha: ChaveDaPlanilha }) {
  const p = PLANILHAS[planilha];
  const liberado = useDetalhamentoLiberado();
  const titulo = `planilha-${p.ferramenta}`;
  return (
    <aside className="ol-card ol-planilha" aria-labelledby={titulo}>
      <p className="ol-result__label">Grátis · Excel, sem macro</p>
      <p className="ol-card__title" id={titulo}>
        {p.nome}
      </p>
      <ul className="ol-planilha__abas">
        {p.abas.map((a) => (
          <li key={a.nome}>
            <b>{a.nome}</b>
            <span>{a.texto}</span>
          </li>
        ))}
      </ul>
      {liberado ? (
        <LinkDeBaixar chave={planilha} className="ol-btn ol-btn--primary ol-planilha__botao">
          Baixar a planilha (.xlsx)
        </LinkDeBaixar>
      ) : (
        <a className="ol-btn ol-btn--primary ol-planilha__botao" href={`#contato-${p.ferramenta}`}>
          {p.cadastro.botao}
        </a>
      )}
      <p className="ol-result__note">{liberado ? p.comoComecar : "Liberada na hora com nome, e-mail e WhatsApp."}</p>
    </aside>
  );
}

const SE_FIZER_SENTIDO = "Se fizer sentido, ele fala com você pelo contato que deixou.";

/* O envio (ou a falha dele) libera a planilha na hora, e o formulário passa a
   ser lido como "liberado" antes do cartão de sucesso aparecer. Por isso o
   aviso de falha e a mensagem de sucesso não dependem do estado: os dois
   sempre apontam para a planilha, que nesse momento já está liberada. */
const NA_FALHA = ", mas a planilha já está liberada para baixar";

function entregaDa(liberado: boolean): Entrega {
  const passos = liberado
    ? ["Um especialista da Origami lê o que você contou.", SE_FIZER_SENTIDO]
    : ["A planilha é liberada na hora, nesta página.", "Um especialista da Origami recebe o seu contato.", SE_FIZER_SENTIDO];
  return { passos, naFalha: NA_FALHA, aposEnvio: null };
}

/** Formulário de cadastro que libera a planilha (ou, já liberada, pede a conversa). */
export function CadastroDaPlanilha({ planilha }: { planilha: ChaveDaPlanilha }) {
  const p = PLANILHAS[planilha];
  const c = p.cadastro;
  const liberado = useDetalhamentoLiberado();
  const [resposta, setResposta] = useState("");
  return (
    <div className="ol-capture ol-capture--guia" id="planilha-cadastro">
      <CapturaDeLead
        ferramenta={p.ferramenta}
        titulo={liberado ? c.tituloLiberado : c.titulo}
        descricao={liberado ? c.descricaoLiberado : c.descricao}
        rotuloBotao={liberado ? c.botaoLiberado : c.botao}
        dados={{ material: p.nome, [p.pergunta.campo]: resposta }}
        camposAdicionais={<CampoSelecao rotulo={`${p.pergunta.rotulo} (opcional)`} valor={resposta} aoMudar={setResposta} opcoes={p.pergunta.opcoes} nome={p.pergunta.campo} />}
        pedirMensagem={liberado}
        mensagemAlternativa={c.whatsapp}
        entrega={entregaDa(liberado)}
        mensagemDeSucesso={
          <>
            Pronto.{" "}
            <LinkDeBaixar chave={planilha}>Baixar a planilha (.xlsx)</LinkDeBaixar>. {p.comoComecar} O seu contato
            também chegou a um especialista da Origami; se fizer sentido, ele escreve para você.
          </>
        }
      />
    </div>
  );
}
