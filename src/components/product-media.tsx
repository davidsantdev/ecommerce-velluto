import Image from "next/image";

import { nomesTipo } from "@/lib/catalogo/nomes";
import type { Produto } from "@/lib/catalogo/tipos";
import { Emblem } from "./emblem";

type Props = {
  produto: Produto;
  index?: number;
  sizes: string;
  preload?: boolean;
  className?: string;
};

/**
 * Foto da peça ocupando o espaço do pai (que define a proporção).
 * Sem foto, mostra o emblema da VELLUTO no creme, como nas fotos do site.
 */
export function ProductMedia({ produto, index = 0, sizes, preload, className = "" }: Props) {
  const imagem = produto.imagens[index];

  if (imagem) {
    return (
      <Image
        src={imagem.src}
        alt={imagem.alt}
        fill
        sizes={sizes}
        preload={preload}
        placeholder={typeof imagem.src === "string" ? "empty" : "blur"}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`${produto.titulo}: foto em breve`}
      className={`absolute inset-0 flex flex-col items-center justify-center bg-cream bg-[radial-gradient(120%_80%_at_50%_30%,var(--color-ivory),transparent_70%)] ${className}`}
    >
      <Emblem className="h-[34%] text-gold-600/80" />
      <span className="mt-[6%] font-script text-3xl leading-none text-wine-600 md:text-4xl">
        {nomesTipo[produto.tipo].toLowerCase()}
      </span>
      <span className="mt-2 text-[0.55rem] uppercase tracking-[0.3em] text-ink/55">foto em breve</span>
    </div>
  );
}
