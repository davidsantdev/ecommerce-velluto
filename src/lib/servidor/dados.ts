import "server-only";

// Armazenamento simples em arquivos JSON numa pasta do servidor. É o padrão no computador
// e serve em VPS (pasta persistente). Com a Admin API da Shopify configurada, as listas e
// os avisos vão para a Shopify (ver shopify-admin.ts), que funciona em qualquer hospedagem.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const pasta = process.env.DATA_DIR || path.join(process.cwd(), ".data");

// Uma tarefa por vez em cada chave, para dois pedidos ao mesmo tempo não se atropelarem.
const filas = new Map<string, Promise<unknown>>();

export function emFila<R>(chave: string, tarefa: () => Promise<R>): Promise<R> {
  const anterior = filas.get(chave) ?? Promise.resolve();
  const atual = anterior.catch(() => undefined).then(tarefa);
  filas.set(chave, atual);
  return atual;
}

function arquivo(nome: string) {
  if (!/^[a-z0-9-]+$/.test(nome)) throw new Error("nome de coleção inválido");
  return path.join(pasta, `${nome}.json`);
}

export async function ler<T>(nome: string, padrao: T): Promise<T> {
  try {
    return JSON.parse(await readFile(arquivo(nome), "utf8")) as T;
  } catch (erro) {
    if ((erro as NodeJS.ErrnoException).code === "ENOENT") return padrao;
    throw erro;
  }
}

/** Lê, altera e grava o arquivo de uma vez só (sem perder alterações simultâneas). */
export function alterar<T, R>(nome: string, padrao: T, mudar: (atual: T) => { valor: T; resultado: R }): Promise<R> {
  return emFila(`arquivo:${nome}`, async () => {
    const atual = await ler(nome, padrao);
    const { valor, resultado } = mudar(atual);
    await mkdir(pasta, { recursive: true });
    const temporario = `${arquivo(nome)}.${randomBytes(4).toString("hex")}.tmp`;
    await writeFile(temporario, JSON.stringify(valor, null, 2), "utf8");
    await rename(temporario, arquivo(nome));
    return resultado;
  });
}

const ALFABETO = "abcdefghijkmnpqrstuvwxyz23456789";

/** Identificador em minúsculas, fácil de ler num link e aceito como handle na Shopify. */
export function novoId(tamanho = 8) {
  const bytes = randomBytes(tamanho);
  return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join("");
}

/** Segredo longo (para o link de edição da lista). */
export function novoSegredo() {
  return randomBytes(18).toString("base64url");
}
