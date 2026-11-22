import "server-only";

// Pedidos de "me avise quando voltar". Ficam no Redis (Upstash, criado pela Vercel), ou na
// Shopify como metaobjeto "Aviso de estoque" (com a Admin API), ou num arquivo do servidor.
import { alterar, ler, novoId } from "./dados";
import { redis, redisAtivo } from "./redis";
import { admin, adminAtivo, falhou, TIPO_AVISO } from "./shopify-admin";

export type Aviso = {
  id: string;
  criadoEm: string;
  handle: string;
  titulo: string;
  cor: string;
  tamanho: string;
  email: string;
  aceitaNovidades: boolean;
};

const ARQUIVO = "avisos-estoque";

export async function registrarAviso(dados: Omit<Aviso, "id" | "criadoEm">) {
  const aviso: Aviso = { ...dados, id: novoId(), criadoEm: new Date().toISOString() };

  if (redisAtivo) {
    await redis(["RPUSH", "avisos-estoque", JSON.stringify(aviso)]);
    return true;
  }

  if (adminAtivo) {
    const r = await admin<{ metaobjectCreate: { userErrors: { message: string }[] } }>(
      `mutation Criar($metaobject: MetaobjectCreateInput!) {
        metaobjectCreate(metaobject: $metaobject) { metaobject { id } userErrors { field message } }
      }`,
      {
        metaobject: {
          type: TIPO_AVISO,
          fields: [
            { key: "email", value: aviso.email },
            { key: "produto", value: `${aviso.titulo} (${aviso.handle})` },
            { key: "cor", value: aviso.cor },
            { key: "tamanho", value: aviso.tamanho },
            { key: "aceita_novidades", value: String(aviso.aceitaNovidades) },
            { key: "pedido_em", value: aviso.criadoEm },
          ],
        },
      },
    );
    falhou(r.metaobjectCreate.userErrors);
    return true;
  }

  return alterar<Aviso[], boolean>(ARQUIVO, [], (avisos) => {
    const repetido = avisos.some(
      (a) => a.email === aviso.email && a.handle === aviso.handle && a.cor === aviso.cor && a.tamanho === aviso.tamanho,
    );
    return { valor: repetido ? avisos : [...avisos, aviso], resultado: true };
  });
}

export async function listarAvisos(): Promise<Aviso[]> {
  if (redisAtivo) {
    const itens = await redis<string[]>(["LRANGE", "avisos-estoque", 0, -1]);
    return itens.map((i) => JSON.parse(i) as Aviso);
  }
  return ler<Aviso[]>(ARQUIVO, []);
}
