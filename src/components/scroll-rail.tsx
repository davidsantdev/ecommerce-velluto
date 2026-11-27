"use client";

import { useRef } from "react";

import { ArrowRightIcon } from "./icons";

type Props = {
  children: React.ReactNode;
  /** Classes da lista que rola (grade, colunas, espaços). */
  className: string;
  rotulo: string;
};

/** Lista que rola para o lado, com setas no computador (no celular é só arrastar). */
export function ScrollRail({ children, className, rotulo }: Props) {
  const lista = useRef<HTMLUListElement>(null);

  const rolar = (sentido: 1 | -1) => {
    const el = lista.current;
    if (!el) return;
    el.scrollBy({ left: sentido * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <ul ref={lista} aria-label={rotulo} className={`no-scrollbar snap-x overflow-x-auto ${className}`}>
        {children}
      </ul>
      <Seta lado="esquerda" onClick={() => rolar(-1)} />
      <Seta lado="direita" onClick={() => rolar(1)} />
    </div>
  );
}

function Seta({ lado, onClick }: { lado: "esquerda" | "direita"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={lado === "esquerda" ? "Voltar" : "Ver mais"}
      className={`absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-wine-900/10 bg-ivory text-wine-700 shadow-md shadow-wine-900/10 transition-colors hover:bg-cream md:grid ${
        lado === "esquerda" ? "-left-5" : "-right-5"
      }`}
    >
      <ArrowRightIcon className={`size-4 ${lado === "esquerda" ? "rotate-180" : ""}`} />
    </button>
  );
}
