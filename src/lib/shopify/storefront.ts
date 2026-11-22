import "server-only";

// Conexão com a Storefront API da Shopify. Fica ligada quando o .env.local tem:
//   SHOPIFY_STORE_DOMAIN=sua-loja.myshopify.com
//   SHOPIFY_STOREFRONT_TOKEN=token público da Storefront API (canal Headless)
// (SHOPIFY_STOREFRONT_ENDPOINT substitui o endereço inteiro; serve para testes.)

const versao = process.env.SHOPIFY_API_VERSION || "2026-07";
const dominio = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");

export const storefrontEndpoint =
  process.env.SHOPIFY_STOREFRONT_ENDPOINT || (dominio ? `https://${dominio}/api/${versao}/graphql.json` : "");

const token = process.env.SHOPIFY_STOREFRONT_TOKEN ?? "";

export const shopifyAtivo = Boolean(storefrontEndpoint);

type Resposta<T> = { data?: T; errors?: { message: string }[] };

export async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!storefrontEndpoint) throw new Error("Shopify não configurada");
  const resposta = await fetch(storefrontEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "X-Shopify-Storefront-Access-Token": token } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!resposta.ok) throw new Error(`Shopify respondeu ${resposta.status}`);
  const json = (await resposta.json()) as Resposta<T>;
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  if (!json.data) throw new Error("Shopify sem dados");
  return json.data;
}
