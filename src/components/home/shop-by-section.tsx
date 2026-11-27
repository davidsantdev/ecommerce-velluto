import Link from "next/link";

import { departamentos } from "@/lib/catalogo";
import type { Imagem } from "@/lib/catalogo/tipos";
import { reveal } from "@/lib/motion";
import { ArrowRightIcon } from "../icons";
import { SectionCircle } from "../section-circle";

/** Fileira de seções em círculos (Conjuntos, Sutiãs, Camisolas...), que crescem com o catálogo. */
export async function ShopBySection() {
  const deps = await departamentos();
  const itens: { href: string; titulo: string; imagem?: Imagem }[] = [];
  const vistos = new Set<string>();
  for (const d of deps) {
    for (const s of d.secoes) {
      if (vistos.has(s.tipo)) continue;
      vistos.add(s.tipo);
      itens.push({ href: `/colecoes/${d.colecao.handle}?secao=${s.tipo}`, titulo: s.titulo, imagem: s.imagem });
    }
  }
  if (itens.length < 3) return null;

  return (
    <section aria-labelledby="secoes-titulo" className="bg-ivory">
      <div className="mx-auto max-w-6xl px-4 pt-12 md:px-6 md:pt-16">
        <div {...reveal("fade")} className="flex items-baseline justify-between gap-4">
          <h2
            id="secoes-titulo"
            className="pl-[0.3em] text-xs font-medium uppercase tracking-[0.3em] text-wine-700 md:text-sm"
          >
            compre por seção
          </h2>
          <Link
            href="/categorias"
            className="inline-flex shrink-0 items-center gap-1.5 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-wine-700"
          >
            todas as categorias <ArrowRightIcon className="size-3" />
          </Link>
        </div>
        <ul className="no-scrollbar -mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:justify-center md:gap-8 md:px-0">
          {itens.map((item, index) => (
            <li key={item.href} {...reveal("up", Math.min(index, 6) * 80)} className="shrink-0">
              <Link href={item.href} className="group flex flex-col items-center">
                <SectionCircle titulo={item.titulo} imagem={item.imagem} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
