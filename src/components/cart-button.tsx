"use client";

import { abrirSacola, useSacola } from "@/lib/sacola";
import { BagIcon } from "./icons";

export function CartButton() {
  const { quantidade } = useSacola();
  return (
    <button
      type="button"
      onClick={abrirSacola}
      aria-label={quantidade ? `Abrir sacola, ${quantidade} ${quantidade === 1 ? "peça" : "peças"}` : "Abrir sacola"}
      className="relative grid size-11 place-items-center text-wine-700 transition-colors hover:text-wine-600"
    >
      <BagIcon className="size-[1.35rem]" />
      {quantidade > 0 && (
        <span className="absolute top-1 right-0.5 grid h-[1.1rem] min-w-[1.1rem] place-items-center rounded-full bg-wine-700 px-1 text-[0.6rem] font-medium leading-none text-ivory ring-2 ring-ivory">
          {quantidade}
        </span>
      )}
    </button>
  );
}
