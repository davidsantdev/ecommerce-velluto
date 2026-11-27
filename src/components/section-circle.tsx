import Image from "next/image";

import type { Imagem } from "@/lib/catalogo/tipos";
import { Emblem } from "./emblem";

type Props = {
  titulo: string;
  imagem?: Imagem;
  ativo?: boolean;
  /** Texto pequeno embaixo do nome (ex.: "12 peças"). */
  detalhe?: string;
  /** "grande" na página inicial. */
  tamanho?: "normal" | "grande";
};

/**
 * Círculo de uma seção (foto da peça + nome), para as fileiras de categorias.
 * Só o desenho: quem usa põe em volta um link ou um botão.
 */
export function SectionCircle({ titulo, imagem, ativo = false, detalhe, tamanho = "normal" }: Props) {
  const grande = tamanho === "grande";
  return (
    <>
      <span
        className={`relative block overflow-hidden rounded-full bg-cream ring-offset-2 ring-offset-ivory transition ${
          grande ? "size-[5.25rem] md:size-[6.75rem]" : "size-[4.6rem] md:size-24"
        } ${
          ativo ? "ring-2 ring-wine-700" : "ring-1 ring-gold-600/40 group-hover:ring-wine-700/60"
        }`}
      >
        {imagem ? (
          <Image
            src={imagem.src}
            alt=""
            fill
            sizes={grande ? "108px" : "96px"}
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center">
            <Emblem className="h-1/2 text-gold-600/80" />
          </span>
        )}
      </span>
      <span
        className={`mt-2 block max-w-[6.5rem] text-center leading-tight md:max-w-[7.5rem] ${
          grande ? "text-[0.78rem] md:text-[0.92rem]" : "text-[0.72rem] md:text-[0.8rem]"
        } ${
          ativo ? "font-medium text-wine-800" : "text-ink/80"
        }`}
      >
        {titulo}
      </span>
      {detalhe && <span className="mt-0.5 block text-[0.62rem] text-ink/50">{detalhe}</span>}
    </>
  );
}
