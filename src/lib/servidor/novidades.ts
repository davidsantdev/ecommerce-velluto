import "server-only";

// Quem pediu para receber novidades e promoções por e-mail.
// O cadastro de clientes é a própria Shopify: com a Admin API, a pessoa vira cliente da loja com
// "aceita e-mail de marketing" e as campanhas saem pelo app Shopify Email (com link de descadastro).
// Sem a Admin API, a lista fica no Redis (Vercel) ou num arquivo do servidor; para levar à Shopify:
// npm run novidades:exportar (gera um CSV para Clientes > Importar).
import { alterar, ler } from "./dados";
import { redis, redisAtivo } from "./redis";
import { admin, adminAtivo, falhou } from "./shopify-admin";

export type Assinante = {
  email: string;
  nome: string;
  /** Onde a pessoa se cadastrou: rodape, conta, aviso-estoque. */
  origem: string;
  criadoEm: string;
};

const CHAVE = "novidades";

export async function assinarNovidades(dados: Omit<Assinante, "criadoEm">) {
  const assinante: Assinante = { ...dados, criadoEm: new Date().toISOString() };

  if (adminAtivo) return assinarNaShopify(assinante);

  if (redisAtivo) {
    // HSETNX: quem já está na lista continua com a data do primeiro cadastro.
    await redis(["HSETNX", CHAVE, assinante.email, JSON.stringify(assinante)]);
    return;
  }

  await alterar<Assinante[], void>(CHAVE, [], (lista) => ({
    valor: lista.some((a) => a.email === assinante.email) ? lista : [...lista, assinante],
    resultado: undefined,
  }));
}

export async function listarAssinantes(): Promise<Assinante[]> {
  if (redisAtivo) {
    const valores = await redis<string[]>(["HVALS", CHAVE]);
    return valores.map((v) => JSON.parse(v) as Assinante);
  }
  return ler<Assinante[]>(CHAVE, []);
}

type ErroUsuario = { field?: string[] | null; message: string };

async function assinarNaShopify(a: Assinante) {
  const consentimento = {
    marketingState: "SUBSCRIBED",
    marketingOptInLevel: "SINGLE_OPT_IN",
    consentUpdatedAt: a.criadoEm,
  };
  const tags = ["novidades", `origem-${a.origem}`];

  const busca = await admin<{ customers: { nodes: { id: string }[] } }>(
    `query Cliente($q: String!) { customers(first: 1, query: $q) { nodes { id } } }`,
    { q: `email:"${a.email}"` },
  );
  const existente = busca.customers.nodes[0];

  if (existente) {
    const r = await admin<{ customerEmailMarketingConsentUpdate: { userErrors: ErroUsuario[] } }>(
      `mutation Consentimento($input: CustomerEmailMarketingConsentUpdateInput!) {
        customerEmailMarketingConsentUpdate(input: $input) { userErrors { field message } }
      }`,
      { input: { customerId: existente.id, emailMarketingConsent: consentimento } },
    );
    falhou(r.customerEmailMarketingConsentUpdate.userErrors);
    const t = await admin<{ tagsAdd: { userErrors: ErroUsuario[] } }>(
      `mutation Tags($id: ID!, $tags: [String!]!) { tagsAdd(id: $id, tags: $tags) { userErrors { field message } } }`,
      { id: existente.id, tags },
    );
    falhou(t.tagsAdd.userErrors);
    return;
  }

  const r = await admin<{ customerCreate: { userErrors: ErroUsuario[] } }>(
    `mutation Criar($input: CustomerInput!) {
      customerCreate(input: $input) { customer { id } userErrors { field message } }
    }`,
    {
      input: {
        email: a.email,
        ...(a.nome ? { firstName: a.nome } : {}),
        emailMarketingConsent: consentimento,
        tags,
      },
    },
  );
  falhou(r.customerCreate.userErrors);
}
