import "server-only";

// Banco Redis pela API REST (Upstash), sem instalar nada: na Vercel, em Storage >
// "Upstash for Redis" > Connect, as variáveis abaixo entram sozinhas no projeto.
// Aceita os dois nomes que a Vercel/Upstash usam.
const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";

export const redisAtivo = Boolean(url && token);

/** Executa um comando Redis, ex.: redis(["SET", "chave", "valor"]). */
export async function redis<T = unknown>(comando: (string | number)[]): Promise<T> {
  const resposta = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(comando.map(String)),
    cache: "no-store",
  });
  const json = (await resposta.json().catch(() => ({}))) as { result?: T; error?: string };
  if (!resposta.ok || json.error) throw new Error(`Redis: ${json.error ?? resposta.status}`);
  return json.result as T;
}

export async function lerRedis<T>(chave: string): Promise<T | null> {
  const valor = await redis<string | null>(["GET", chave]);
  return valor ? (JSON.parse(valor) as T) : null;
}

export async function gravarRedis(chave: string, valor: unknown) {
  await redis(["SET", chave, JSON.stringify(valor)]);
}
