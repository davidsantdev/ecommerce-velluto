import Image from "next/image";

import type { Imagem } from "@/lib/catalogo/tipos";
import { Emblem } from "./emblem";

type Props = {
  titulo: string;
  imagem?: Imagem;
  ativo?: boolean;
  /** Texto pequeno embaixo do nome (ex.: "12 peças"). */
  detalhe?: string;
};

/**
 * Círculo de uma seção (foto da peça + nome), para as fileiras de categorias.
 * Só o desenho: quem usa põe em volta um link ou um botão.
 */
export function SectionCircle({ titulo, imagem, ativo = false, detalhe }: Props) {
  return (
    <>
      <span
        className={`relative block size-[4.6rem] overflow-hidden rounded-full bg-cream ring-offset-2 ring-offset-ivory transition md:size-24 ${
          ativo ? "ring-2 ring-wine-700" : "ring-1 ring-gold-600/40 group-hover:ring-wine-700/60"
        }`}
      >
        {imagem ? (
          <Image
            src={imagem.src}
            alt=""
            fill
            sizes="96px"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center">
            <Emblem className="h-1/2 text-gold-600/80" />
          </span>
        )}
      </span>
      <span
        className={`mt-2 block max-w-[6.5rem] text-center text-[0.72rem] leading-tight md:max-w-[7.5rem] md:text-[0.8rem] ${
          ativo ? "font-medium text-wine-800" : "text-ink/80"
        }`}
      >
        {titulo}
      </span>
      {detalhe && <span className="mt-0.5 block text-[0.62rem] text-ink/50">{detalhe}</span>}
    </>
  );
}
