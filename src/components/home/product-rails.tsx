import Link from "next/link";

import { maisVendidos, novidades, type Produto } from "@/lib/catalogo";
import { formatarPreco } from "@/lib/format";
import { ArrowRightIcon } from "../icons";
import { ProductMedia } from "../product-media";

/** Logo depois das categorias: caixas de "novidades" e "mais vendidos", com as peças lado a lado. */
export async function ProductRails() {
  const [novas, vendidas] = await Promise.all([novidades(9), maisVendidos(9)]);
  if (novas.length === 0 && vendidas.length === 0) return null;

  return (
    <section aria-label="Peças em destaque" className="bg-ivory">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 pt-8 md:grid-cols-2 md:gap-6 md:px-6 md:pt-10">
        <Caixa titulo="novidades" href="/novidades" produtos={novas} />
        <Caixa titulo="mais vendidos" href="/mais-vendidos" produtos={vendidas} />
      </div>
    </section>
  );
}

function Caixa({ titulo, href, produtos }: { titulo: string; href: string; produtos: Produto[] }) {
  if (produtos.length === 0) return null;
  const id = `caixa-${href.slice(1)}`;
  return (
    <div className="min-w-0 rounded-3xl border border-wine-900/10 bg-white/70 p-4 shadow-sm shadow-wine-900/5 md:p-5">
      <Link href={href} className="group flex items-center justify-between">
        <h2 id={id} className="font-serif text-2xl text-wine-800 italic md:text-[1.7rem]">
          {titulo}
        </h2>
        <span className="grid size-9 place-items-center rounded-full text-wine-700 transition-colors group-hover:bg-cream">
          <ArrowRightIcon className="size-4" />
          <span className="sr-only">ver todas</span>
        </span>
      </Link>
      <ul
        aria-labelledby={id}
        className="no-scrollbar -mx-4 mt-3 flex snap-x gap-2.5 overflow-x-auto px-4 md:-mx-5 md:gap-3 md:px-5"
      >
        {produtos.map((p) => (
          <li key={p.handle} className="w-[31%] min-w-[6.5rem] shrink-0 snap-start">
            <Link href={`/produtos/${p.handle}`} className="group block">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-cream">
                <ProductMedia
                  produto={p}
                  sizes="(min-width: 768px) 180px, 32vw"
                  className="transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-1.5 truncate text-[0.72rem] text-ink/70">{p.titulo}</p>
              <p className="text-sm font-medium text-wine-800">{formatarPreco(p.preco)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
