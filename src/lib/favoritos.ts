"use client";

import { useLocal } from "@/lib/local";
import type { MeusTamanhos } from "@/lib/medidas";

const NENHUM: string[] = [];
const SEM_TAMANHOS: MeusTamanhos = {};

/** Favoritos (handles das peças), guardados no aparelho. */
export function useFavoritos() {
  const [favoritos, definir] = useLocal<string[]>("favoritos", NENHUM);
  return {
    favoritos,
    eFavorito: (handle: string) => favoritos.includes(handle),
    alternar: (handle: string) =>
      definir((atual) => (atual.includes(handle) ? atual.filter((h) => h !== handle) : [handle, ...atual].slice(0, 100))),
  };
}

/** "Meus tamanhos", guardados no aparelho. */
export function useMeusTamanhos() {
  return useLocal<MeusTamanhos>("tamanhos", SEM_TAMANHOS);
}

/** Listas do chá criadas neste aparelho (com o link secreto de edição). */
export type MinhaLista = { id: string; segredo: string; noiva: string; dataCha: string };
const SEM_LISTAS: MinhaLista[] = [];

export function useMinhasListas() {
  return useLocal<MinhaLista[]>("minhas-listas", SEM_LISTAS);
}
