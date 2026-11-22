import Link from "next/link";

import { cssVars } from "@/lib/motion";
import { Divider } from "./ornaments";
import { Wave } from "./wave";

type Props = {
  script: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
  /** Largura do conteúdo: texto corrido (estreito) ou ferramentas (largo). */
  wide?: boolean;
};

/** Páginas de ajuda e políticas: topo de veludo no estilo do site e texto confortável de ler. */
export function InfoPage({ script, title, intro, children, wide = false }: Props) {
  return (
    <>
      <section className="velvet light-sweep text-blush">
        <div className="relative mx-auto max-w-4xl px-4 pt-10 pb-20 text-center md:pt-14 md:pb-28">
          <nav aria-label="Caminho" className="hero-rise text-[0.6rem] uppercase tracking-[0.3em] text-blush/70">
            <Link href="/" className="hover:text-gold-300">
              início
            </Link>
            <span className="mx-2 text-gold-500">•</span>
            <span>{`${script} ${title}`}</span>
          </nav>
          <h1 className="mt-6 flex flex-col items-center">
            <span
              className="hero-rise relative z-10 -mb-1 -translate-x-[18%] font-script text-5xl leading-none text-gold-400 md:-mb-1.5 md:text-6xl"
              style={cssVars({ "--d": "0.2s" })}
            >
              {script}
            </span>
            <span
              className="hero-title shine-text block font-serif text-4xl leading-tight font-normal uppercase tracking-[0.16em] md:text-6xl"
              style={cssVars({
                "--d": "0.3s",
                "--shine-base": "var(--color-ivory)",
                "--shine-light": "var(--color-gold-300)",
                "--shine-period": "9s",
              })}
            >
              {title}
            </span>
          </h1>
          <Divider animate className="mt-5 text-gold-500" style={cssVars({ "--d": "0.8s" })} />
          {intro && (
            <p
              className="hero-rise mx-auto mt-5 max-w-lg font-serif text-xl font-light text-blush italic"
              style={cssVars({ "--d": "1s" })}
            >
              {intro}
            </p>
          )}
        </div>
        <Wave position="bottom" />
      </section>
      <div className={`mx-auto px-4 pt-8 md:px-6 md:pt-12 ${wide ? "max-w-5xl" : "max-w-2xl"}`}>{children}</div>
    </>
  );
}
