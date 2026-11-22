import Link from "next/link";

import type { Colecao } from "@/lib/catalogo/tipos";
import { cssVars } from "@/lib/motion";
import { Divider } from "./ornaments";
import { Wave } from "./wave";

/** Topo das coleções: veludo vinho com o título no estilo do site (manuscrito + caixa alta). */
export function CollectionHero({ colecao }: { colecao: Colecao }) {
  return (
    <section aria-labelledby="colecao-titulo" className="velvet light-sweep text-blush">
      <div className="relative mx-auto max-w-4xl px-4 pt-10 pb-20 text-center md:pt-14 md:pb-28">
        <nav aria-label="Caminho" className="hero-rise text-[0.6rem] uppercase tracking-[0.3em] text-blush/70">
          <Link href="/" className="hover:text-gold-300">
            início
          </Link>
          <span className="mx-2 text-gold-500">•</span>
          <span>{colecao.titulo.toLowerCase()}</span>
        </nav>
        <h1 id="colecao-titulo" className="mt-6 flex flex-col items-center">
          <span
            className="hero-rise relative z-10 -mb-1 -translate-x-[18%] font-script text-5xl leading-none text-gold-400 md:-mb-1.5 md:text-6xl"
            style={cssVars({ "--d": "0.2s" })}
          >
            {colecao.script}
          </span>
          <span
            className="hero-title shine-text block font-serif text-4xl leading-tight font-normal uppercase tracking-[0.18em] md:text-6xl"
            style={cssVars({
              "--d": "0.3s",
              "--shine-base": "var(--color-ivory)",
              "--shine-light": "var(--color-gold-300)",
              "--shine-period": "9s",
            })}
          >
            {colecao.curto}
          </span>
        </h1>
        <Divider animate className="mt-5 text-gold-500" style={cssVars({ "--d": "0.8s" })} />
        <p
          className="hero-rise mx-auto mt-5 max-w-md font-serif text-xl font-light italic text-blush"
          style={cssVars({ "--d": "1s" })}
        >
          {colecao.descricao}
        </p>
      </div>
      <Wave position="bottom" />
    </section>
  );
}
