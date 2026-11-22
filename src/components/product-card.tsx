import Link from "next/link";

import type { Produto } from "@/lib/catalogo/tipos";
import { formatarPreco } from "@/lib/format";
import { reveal } from "@/lib/motion";
import { FavoriteButton } from "./favorite-button";
import { ArrowRightIcon, HeartIcon } from "./icons";
import { OriginBadge } from "./origin-badge";
import { ProductMedia } from "./product-media";

type Props = {
  produto: Produto;
  /** Atraso da entrada ao rolar (para a linha entrar em cascata). */
  delay?: number;
  sizes?: string;
};

/** Cartão de peça no estilo dos "destaques" do site: foto que se revela, selo, nome e "ver peça". */
export function ProductCard({ produto, delay = 0, sizes = "(min-width: 768px) 30vw, 50vw" }: Props) {
  return (
    <li {...reveal("up", delay)} className="relative">
      <Link href={`/produtos/${produto.handle}`} className="group block">
        <div {...reveal("image", delay + 80)} className="hover-glint relative aspect-[4/5] overflow-hidden bg-cream">
          <div className="reveal-zoom absolute inset-0">
            <ProductMedia
              produto={produto}
              sizes={sizes}
              className="transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
          {produto.selo && (
            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-wine-700 px-2.5 py-1 text-[0.56rem] font-medium uppercase tracking-[0.2em] text-ivory md:top-4 md:left-4 md:px-3 md:text-[0.62rem]">
              <HeartIcon className="size-2.5 text-gold-300" />
              {produto.selo}
            </span>
          )}
        </div>
        <h3 className="mt-4 font-serif text-xl leading-tight text-wine-800 md:text-2xl">{produto.titulo}</h3>
        <p className="mt-1 text-[0.95rem] text-ink">{formatarPreco(produto.preco)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {produto.cores.length > 1 && (
            <span className="flex -space-x-0.5" aria-label={`${produto.cores.length} cores`}>
              {produto.cores.slice(0, 5).map((c) => (
                <span
                  key={c.nome}
                  className="size-3 rounded-full border border-ivory ring-1 ring-ink/15"
                  style={{ background: c.hex }}
                />
              ))}
            </span>
          )}
          <OriginBadge produto={produto} compact />
        </div>
        <span className="mt-3 inline-flex items-center gap-2 text-[0.64rem] font-medium uppercase tracking-[0.22em] text-wine-700">
          ver peça
          <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
      <FavoriteButton handle={produto.handle} titulo={produto.titulo} />
    </li>
  );
}
