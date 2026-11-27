import Link from "next/link";

import { atalhosDaInicio } from "@/lib/catalogo";
import { ScrollRail } from "../scroll-rail";
import { SectionCircle } from "../section-circle";

/**
 * Categorias em círculos com foto, duas fileiras que rolam para o lado (8 por fileira no computador).
 * Crescem sozinhas com o catálogo: cada tipo novo de peça vira um círculo.
 */
export async function CategoryCircles() {
  const atalhos = await atalhosDaInicio();
  if (atalhos.length === 0) return null;

  return (
    <section id="colecoes" aria-labelledby="colecoes-titulo" className="bg-ivory">
      <div className="mx-auto max-w-6xl px-4 pt-6 md:px-6 md:pt-10">
        <h2 id="colecoes-titulo" className="sr-only">
          Categorias
        </h2>
        <ScrollRail
          rotulo="Categorias"
          className="-mx-4 grid grid-flow-col grid-rows-2 auto-cols-[5.9rem] gap-x-2 gap-y-5 px-4 pb-2 md:mx-0 md:auto-cols-[calc((100%-7*1rem)/8)] md:gap-x-4 md:gap-y-7 md:px-0"
        >
          {atalhos.map((a) => (
            <li key={a.href} className="snap-start">
              <Link href={a.href} className="group flex flex-col items-center">
                <SectionCircle titulo={a.titulo} imagem={a.imagem} tamanho="grande" />
              </Link>
            </li>
          ))}
        </ScrollRail>
      </div>
    </section>
  );
}
