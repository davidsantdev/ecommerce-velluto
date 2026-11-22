import "server-only";

// Admin API da Shopify (só no servidor). Usada para guardar as listas do chá e os avisos
// de estoque como "metaobjetos" da loja: assim funcionam em qualquer hospedagem (inclusive
// Vercel) e aparecem no painel da Shopify em Conteúdo > Metaobjetos.
// .env.local: SHOPIFY_STORE_DOMAIN e SHOPIFY_ADMIN_TOKEN (token do app personalizado,
// com permissão de metaobjetos). Rode uma vez: npm run shopify:configurar

const versao = process.env.SHOPIFY_API_VERSION || "2026-07";
const dominio = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");
const token = process.env.SHOPIFY_ADMIN_TOKEN ?? "";

export const adminAtivo = Boolean(dominio && token);

export const TIPO_LISTA = "velluto_lista";
export const TIPO_AVISO = "velluto_aviso_estoque";

export async function admin<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!adminAtivo) throw new Error("Admin API da Shopify não configurada");
  const resposta = await fetch(`https://${dominio}/admin/api/${versao}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });
  if (!resposta.ok) throw new Error(`Shopify Admin respondeu ${resposta.status}`);
  const json = (await resposta.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  return json.data as T;
}

type ErroUsuario = { field?: string[] | null; message: string };

export function falhou(erros: ErroUsuario[] | undefined) {
  if (erros?.length) throw new Error(erros.map((e) => e.message).join("; "));
}

/** Lê o campo "dados" (JSON) de um metaobjeto pelo handle. */
export async function lerMetaobjeto<T>(tipo: string, handle: string): Promise<T | null> {
  const dados = await admin<{ metaobjectByHandle: { dados: { value: string } | null } | null }>(
    `query Ler($handle: MetaobjectHandleInput!) {
      metaobjectByHandle(handle: $handle) { dados: field(key: "dados") { value } }
    }`,
    { handle: { type: tipo, handle } },
  );
  const valor = dados.metaobjectByHandle?.dados?.value;
  return valor ? (JSON.parse(valor) as T) : null;
}

/** Cria ou atualiza um metaobjeto pelo handle. */
export async function gravarMetaobjeto(tipo: string, handle: string, campos: Record<string, string>) {
  const dados = await admin<{ metaobjectUpsert: { userErrors: ErroUsuario[] } }>(
    `mutation Gravar($handle: MetaobjectHandleInput!, $metaobject: MetaobjectUpsertInput!) {
      metaobjectUpsert(handle: $handle, metaobject: $metaobject) { metaobject { id } userErrors { field message } }
    }`,
    {
      handle: { type: tipo, handle },
      metaobject: { fields: Object.entries(campos).map(([key, value]) => ({ key, value })) },
    },
  );
  falhou(dados.metaobjectUpsert.userErrors);
}
