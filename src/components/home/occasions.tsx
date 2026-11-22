import Image from "next/image";
import Link from "next/link";

import { listarColecoes } from "@/lib/catalogo";
import { reveal } from "@/lib/motion";
import { ArrowRightIcon } from "../icons";
import { SectionTitle } from "../section-title";

/** Ocasiões em janelas de arco, como a moldura do emblema. */
export async function Occasions() {
  const ocasioes = (await listarColecoes("ocasiao")).filter((c) => c.naInicio !== false);

  return (
    <section aria-labelledby="momentos-titulo" className="bg-sand">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <SectionTitle id="momentos-titulo" script="para cada" title="momento" />
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-16 md:grid-cols-4 md:gap-x-8">
          {ocasioes.map((ocasiao, index) => (
            <li key={ocasiao.handle} {...reveal("up", (index % 4) * 120)}>
              <Link href={`/colecoes/${ocasiao.handle}`} className="group block text-center">
                <div className="relative p-1.5">
                  <span aria-hidden className="absolute inset-0 rounded-t-full border border-gold-600/50" />
                  <div className="hover-glint relative aspect-[3/4] overflow-hidden rounded-t-full bg-cream">
                    {ocasiao.imagem && (
                      <Image
                        src={ocasiao.imagem.src}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 22vw, 45vw"
                        placeholder={typeof ocasiao.imagem.src === "string" ? "empty" : "blur"}
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    )}
                  </div>
                </div>
                <h3 className="mt-4 font-serif text-xl leading-tight text-wine-800 italic md:text-2xl">
                  {ocasiao.titulo.toLowerCase()}
                </h3>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-ink/70 md:text-sm">{ocasiao.descricao}</p>
                <span className="mt-3 inline-flex items-center gap-2 text-[0.64rem] font-medium uppercase tracking-[0.22em] text-wine-700">
                  ver peças
                  <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
