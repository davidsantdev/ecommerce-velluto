import "server-only";

// Limite de tentativas por endereço (contra robôs enchendo os formulários).
// Com Redis vale para todos os servidores; sem ele, conta na memória deste servidor.
import { headers } from "next/headers";

import { redis, redisAtivo } from "./redis";

const memoria = new Map<string, { n: number; ate: number }>();

export async function ipDoPedido() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim().slice(0, 64);
}

/** true enquanto a chave não passou de `maximo` tentativas na janela de `segundos`. */
export async function dentroDoLimite(chave: string, maximo: number, segundos: number) {
  if (redisAtivo) {
    try {
      const n = await redis<number>(["INCR", `limite:${chave}`]);
      if (n === 1) await redis(["EXPIRE", `limite:${chave}`, segundos]);
      return n <= maximo;
    } catch {
      // Redis fora do ar: não trava o cadastro por causa do limite.
      return true;
    }
  }

  const agora = Date.now();
  for (const [k, v] of memoria) if (v.ate < agora) memoria.delete(k);
  const atual = memoria.get(chave);
  if (!atual) {
    memoria.set(chave, { n: 1, ate: agora + segundos * 1000 });
    return true;
  }
  atual.n += 1;
  return atual.n <= maximo;
}
