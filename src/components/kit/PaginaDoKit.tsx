import type { ComponentProps, ReactNode } from "react";
import { PaginaDeConteudo, Seta } from "@/components/conteudo/PaginaDeConteudo";
import { FERRAMENTAS_DO_KIT, ferramentaDoKit, KIT, TRILHAS, type TrilhaDoKit } from "@/conteudo/kit";
import "@/estilos/ferramentas.css";
import "@/estilos/kit.css";

/* Esqueleto das páginas do Kit da Fábrica: a página de conteúdo de sempre,
   com a trilha "Kit da Fábrica" e o menu do Kit no topo. O Kit não aparece
   no menu principal nem na home: a entrada é por busca e por IA (SEO/GEO).
   A ferramenta, o texto e a FAQ vêm em `children`. */

/** Menu do Kit: a marca leva ao hub; os links, às ferramentas. */
export function NavegacaoDoKit({ atual }: { atual?: string }) {
  return (
    <nav className="ol-kitnav" aria-label={KIT.nome}>
      <a className="ol-kitnav__marca" href={KIT.caminho} aria-current={atual ? undefined : "page"}>
        <span className="ol-kitnav__selo" aria-hidden="true">K</span>
        {KIT.nome}
      </a>
      <ul className="ol-kitnav__lista">
        {FERRAMENTAS_DO_KIT.filter((f) => !f.externa).map((f) => (
          <li key={f.caminho}>
            <a className="ol-kitnav__link" href={f.caminho} aria-current={f.caminho === atual ? "page" : undefined}>
              {f.curto}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** "Continue no Kit": as outras ferramentas, primeiro as da mesma trilha. */
export function OutrasDoKit({ atual }: { atual: string }) {
  const trilha = ferramentaDoKit(atual).trilha;
  const outras = FERRAMENTAS_DO_KIT.filter((f) => f.caminho !== atual).sort(
    (a, b) => Number(b.trilha === trilha) - Number(a.trilha === trilha),
  );
  return (
    <section className="ol-kitmais" aria-labelledby="kit-mais-titulo">
      <div className="ol-kitmais__inner">
        <p className="ol-kitmais__rotulo">{KIT.nome}</p>
        <h2 className="ol-kitmais__titulo" id="kit-mais-titulo">
          Continue no Kit
        </h2>
        <ul className="ol-kitmais__grade">
          {outras.slice(0, 6).map((f) => (
            <li key={f.caminho}>
              <a className="ol-kitmais__card" href={f.caminho}>
                <span className="ol-kitmais__trilha">{TRILHAS[f.trilha].nome}</span>
                <b>{f.titulo}</b>
                <span>{f.texto}</span>
              </a>
            </li>
          ))}
        </ul>
        <a className="ol-kitmais__todas" href={KIT.caminho}>
          Ver o Kit da Fábrica completo <Seta />
        </a>
      </div>
    </section>
  );
}

type PropsDaPagina = Omit<ComponentProps<typeof PaginaDeConteudo>, "migalhas" | "ativo" | "faixa"> & {
  /** Caminho da ferramenta (um dos de FERRAMENTAS_DO_KIT). */
  caminho: string;
  children: ReactNode;
};

/** Página de uma ferramenta do Kit. A trilha e o menu saem de FERRAMENTAS_DO_KIT. */
export function PaginaDoKit({ caminho, children, ...pagina }: PropsDaPagina) {
  const ferramenta = ferramentaDoKit(caminho);
  return (
    <PaginaDeConteudo
      {...pagina}
      faixa={<NavegacaoDoKit atual={caminho} />}
      migalhas={[{ nome: KIT.nome, caminho: KIT.caminho }, { nome: ferramenta.titulo }]}
    >
      {children}
    </PaginaDeConteudo>
  );
}

export function trilhaDaFerramenta(caminho: string): TrilhaDoKit {
  return ferramentaDoKit(caminho).trilha;
}
