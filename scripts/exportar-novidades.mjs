// Gera um CSV com quem se cadastrou para receber novidades, no formato de importação de clientes da
// Shopify (Clientes > Importar). Só é preciso enquanto o site não tem o token da Admin API: com ele,
// o cadastro já cai direto nos clientes da Shopify.
//   npm run novidades:exportar
// Lê do Redis (KV_REST_API_URL/KV_REST_API_TOKEN no .env.local) ou do arquivo .data/novidades.json.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";

async function lerAssinantes() {
  if (url && token) {
    const r = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["HVALS", "novidades"]),
    });
    const json = await r.json();
    if (!r.ok || json.error) throw new Error(`Redis: ${json.error ?? r.status}`);
    return json.result.map((v) => JSON.parse(v));
  }
  const arquivo = path.join(process.env.DATA_DIR || path.join(process.cwd(), ".data"), "novidades.json");
  try {
    return JSON.parse(await readFile(arquivo, "utf8"));
  } catch {
    return [];
  }
}

const celula = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

const assinantes = await lerAssinantes();
const linhas = [
  ["First Name", "Last Name", "Email", "Accepts Email Marketing", "Tags"],
  ...assinantes.map((a) => [a.nome, "", a.email, "yes", `novidades, origem-${a.origem}`]),
];
const saida = "novidades-para-shopify.csv";
await writeFile(saida, linhas.map((l) => l.map(celula).join(",")).join("\n") + "\n", "utf8");
console.log(`${assinantes.length} cadastro(s) em ${saida}. Na Shopify: Clientes > Importar.`);
console.log("Apague o arquivo depois de importar: ele tem e-mails de clientes.");
