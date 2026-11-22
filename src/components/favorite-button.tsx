"use client";

import { useFavoritos } from "@/lib/favoritos";
import { rastrear } from "@/lib/medicao";
import { HeartIcon, HeartOutlineIcon } from "./icons";

type Props = { handle: string; titulo: string; variant?: "card" | "inline" };

/** Coração de favoritar (guardado no aparelho; aparece em "Minha conta"). */
export function FavoriteButton({ handle, titulo, variant = "card" }: Props) {
  const { eFavorito, alternar } = useFavoritos();
  const ativo = eFavorito(handle);

  const clicar = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!ativo) rastrear("AddToWishlist", { content_ids: [handle], content_name: titulo });
    alternar(handle);
  };

  const Icone = ativo ? HeartIcon : HeartOutlineIcon;

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={clicar}
        aria-pressed={ativo}
        className="inline-flex h-11 items-center gap-2 text-[0.66rem] font-medium uppercase tracking-[0.22em] text-wine-700"
      >
        <Icone className="size-5" />
        {ativo ? "nos favoritos" : "favoritar"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={clicar}
      aria-pressed={ativo}
      aria-label={ativo ? `Tirar ${titulo} dos favoritos` : `Favoritar ${titulo}`}
      className="absolute top-2 right-2 z-10 grid size-10 place-items-center rounded-full bg-ivory/85 text-wine-700 shadow-sm backdrop-blur-sm transition hover:scale-105 md:top-3 md:right-3"
    >
      <Icone className="size-[1.15rem]" />
    </button>
  );
}
