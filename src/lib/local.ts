"use client";

// Dados guardados no aparelho da cliente (sacola, favoritos, meus tamanhos...).
// Tudo passa por aqui para os componentes ficarem em sincronia, inclusive entre abas.
// Se o navegador bloquear o armazenamento (janela anônima), o site continua funcionando.
import { useCallback, useSyncExternalStore } from "react";

const PREFIXO = "velluto:";
const cache = new Map<string, { raw: string | null; value: unknown }>();
const ouvintes = new Map<string, Set<() => void>>();

function avisar(chave: string) {
  ouvintes.get(chave)?.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key?.startsWith(PREFIXO)) return;
    const chave = e.key.slice(PREFIXO.length);
    cache.delete(chave);
    avisar(chave);
  });
}

function lerBruto(chave: string) {
  try {
    return window.localStorage.getItem(PREFIXO + chave);
  } catch {
    return null;
  }
}

export function lerLocal<T>(chave: string, padrao: T): T {
  if (typeof window === "undefined") return padrao;
  const raw = lerBruto(chave);
  const guardado = cache.get(chave);
  if (guardado && guardado.raw === raw) return guardado.value as T;
  let value: unknown = padrao;
  if (raw) {
    try {
      value = JSON.parse(raw);
    } catch {
      value = padrao;
    }
  }
  cache.set(chave, { raw, value });
  return value as T;
}

export function gravarLocal<T>(chave: string, valor: T) {
  const raw = JSON.stringify(valor);
  try {
    window.localStorage.setItem(PREFIXO + chave, raw);
  } catch {
    // Sem armazenamento: guarda só nesta visita.
  }
  cache.set(chave, { raw: lerBruto(chave) ?? raw, value: valor });
  avisar(chave);
}

/**
 * Estado guardado no aparelho. `padrao` precisa ser uma constante (fora do componente).
 * No servidor e no primeiro desenho devolve o padrão, para não haver diferença na hidratação.
 */
export function useLocal<T>(chave: string, padrao: T) {
  const subscribe = useCallback(
    (fn: () => void) => {
      if (!ouvintes.has(chave)) ouvintes.set(chave, new Set());
      ouvintes.get(chave)!.add(fn);
      return () => ouvintes.get(chave)?.delete(fn);
    },
    [chave],
  );
  const valor = useSyncExternalStore(
    subscribe,
    () => lerLocal(chave, padrao),
    () => padrao,
  );
  const definir = useCallback(
    (novo: T | ((anterior: T) => T)) => {
      const anterior = lerLocal(chave, padrao);
      gravarLocal(chave, typeof novo === "function" ? (novo as (a: T) => T)(anterior) : novo);
    },
    [chave, padrao],
  );
  return [valor, definir] as const;
}

/** Estado só da visita (não guardado), compartilhado entre componentes. */
const memoria = new Map<string, unknown>();
export function useMemoria<T>(chave: string, padrao: T) {
  const subscribe = useCallback(
    (fn: () => void) => {
      const k = `mem:${chave}`;
      if (!ouvintes.has(k)) ouvintes.set(k, new Set());
      ouvintes.get(k)!.add(fn);
      return () => ouvintes.get(k)?.delete(fn);
    },
    [chave],
  );
  const valor = useSyncExternalStore(
    subscribe,
    () => (memoria.has(chave) ? (memoria.get(chave) as T) : padrao),
    () => padrao,
  );
  const definir = useCallback(
    (novo: T) => {
      memoria.set(chave, novo);
      avisar(`mem:${chave}`);
    },
    [chave],
  );
  return [valor, definir] as const;
}

export function definirMemoria<T>(chave: string, valor: T) {
  memoria.set(chave, valor);
  avisar(`mem:${chave}`);
}

const nada = () => () => {};

/** false no servidor e na hidratação; true depois que a página "acordou" no navegador. */
export function useHidratado() {
  return useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
}
