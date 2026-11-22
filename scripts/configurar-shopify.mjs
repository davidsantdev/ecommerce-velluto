// Prepara a loja da Shopify para o site (rodar uma vez, depois de criar o app personalizado):
//   npm run shopify:configurar
// 1. Cria os metaobjetos onde o site guarda as listas do chá e os avisos de estoque.
// 2. Cadastra os webhooks (pagamento de pedido e mudanças no catálogo) apontando para o site.
// Lê do .env.local: SHOPIFY_STORE_DOMAIN, SHOPIFY_ADMIN_TOKEN e SITE_URL (opcional).

const dominio = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");
const token = process.env.SHOPIFY_ADMIN_TOKEN;
const versao = process.env.SHOPIFY_API_VERSION || "2026-07";
const site = (process.env.SITE_URL || "https://www.donnavelluto.com.br").replace(/\/$/, "");

if (!dominio || !token) {
  console.error("Faltou SHOPIFY_STORE_DOMAIN ou SHOPIFY_ADMIN_TOKEN no .env.local.");
  process.exit(1);
}

async function admin(query, variables = {}) {
  const r = await fetch(`https://${dominio}/admin/api/${versao}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await r.json();
  if (!r.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json));
  return json.data;
}

const DEFINICOES = [
  {
    type: "velluto_lista",
    name: "Lista do chá (site)",
    description: "Listas do chá de lingerie criadas no site. Não edite o campo dados.",
    displayNameKey: "noiva",
    fieldDefinitions: [
      { key: "noiva", name: "Noiva", type: "single_line_text_field" },
      { key: "data_cha", name: "Data do chá", type: "date" },
      { key: "contato", name: "Contato", type: "single_line_text_field" },
      { key: "dados", name: "Dados", type: "json" },
    ],
  },
  {
    type: "velluto_aviso_estoque",
    name: "Aviso de estoque (site)",
    description: "Clientes que pediram aviso quando a peça voltar ao estoque.",
    displayNameKey: "email",
    fieldDefinitions: [
      { key: "email", name: "E-mail", type: "single_line_text_field" },
      { key: "produto", name: "Produto", type: "single_line_text_field" },
      { key: "cor", name: "Cor", type: "single_line_text_field" },
      { key: "tamanho", name: "Tamanho", type: "single_line_text_field" },
      { key: "aceita_novidades", name: "Aceita novidades", type: "boolean" },
      { key: "pedido_em", name: "Pedido em", type: "date_time" },
    ],
  },
];

const WEBHOOKS = [
  "ORDERS_PAID",
  "PRODUCTS_CREATE",
  "PRODUCTS_UPDATE",
  "PRODUCTS_DELETE",
  "COLLECTIONS_UPDATE",
  "INVENTORY_LEVELS_UPDATE",
];

console.log(`Loja: ${dominio} (API ${versao})`);

for (const definicao of DEFINICOES) {
  const existe = await admin(`query($type: String!) { metaobjectDefinitionByType(type: $type) { id } }`, {
    type: definicao.type,
  });
  if (existe.metaobjectDefinitionByType) {
    console.log(`✓ metaobjeto ${definicao.type} já existe`);
    continue;
  }
  const r = await admin(
    `mutation($definition: MetaobjectDefinitionCreateInput!) {
      metaobjectDefinitionCreate(definition: $definition) { metaobjectDefinition { id } userErrors { field message } }
    }`,
    { definition: definicao },
  );
  const erros = r.metaobjectDefinitionCreate.userErrors;
  console.log(erros.length ? `✗ ${definicao.type}: ${erros.map((e) => e.message).join("; ")}` : `✓ metaobjeto ${definicao.type} criado`);
}

const endereco = `${site}/api/webhooks/shopify`;
for (const topico of WEBHOOKS) {
  const criar = (campo) =>
    admin(
      `mutation($topic: WebhookSubscriptionTopic!, $sub: WebhookSubscriptionInput!) {
        webhookSubscriptionCreate(topic: $topic, webhookSubscription: $sub) { webhookSubscription { id } userErrors { field message } }
      }`,
      { topic: topico, sub: { [campo]: endereco, format: "JSON" } },
    );
  let r;
  try {
    r = await criar("uri");
  } catch {
    r = await criar("callbackUrl");
  }
  const erros = r.webhookSubscriptionCreate.userErrors;
  const jaExiste = erros.some((e) => /taken|already|existe/i.test(e.message));
  console.log(
    erros.length && !jaExiste ? `✗ webhook ${topico}: ${erros.map((e) => e.message).join("; ")}` : `✓ webhook ${topico} → ${endereco}`,
  );
}

console.log(`
Pronto. Agora coloque no .env.local (e na hospedagem):
  SHOPIFY_WEBHOOK_SECRET = a "Chave secreta da API" do app personalizado
  (é com ela que a Shopify assina os webhooks criados por este script).`);
