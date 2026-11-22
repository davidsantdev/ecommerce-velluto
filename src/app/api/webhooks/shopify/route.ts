// Avisos automáticos da Shopify (webhooks). Cadastrar na Shopify, apontando para
// https://www.donnavelluto.com.br/api/webhooks/shopify, os eventos:
// - "Pagamento de pedido" (orders/paid): marca presentes da lista do chá e envia a compra ao Meta;
// - "Atualização de produto", "Criação de produto", "Exclusão de produto", "Atualização de coleção"
//   e "Atualização de níveis de estoque": atualiza o catálogo do site na hora.
// A assinatura é conferida com SHOPIFY_WEBHOOK_SECRET (o "segredo" mostrado na tela de webhooks).
import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

import { marcarComprado } from "@/lib/servidor/listas";
import { enviarCompraAoMeta, type PedidoShopify } from "@/lib/servidor/meta-capi";

function assinaturaValida(corpo: string, assinatura: string | null) {
  const segredo = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!segredo || !assinatura) return false;
  const esperada = createHmac("sha256", segredo).update(corpo, "utf8").digest();
  const recebida = Buffer.from(assinatura, "base64");
  return esperada.length === recebida.length && timingSafeEqual(esperada, recebida);
}

export async function POST(request: Request) {
  const corpo = await request.text();
  if (!assinaturaValida(corpo, request.headers.get("x-shopify-hmac-sha256"))) {
    return new Response("assinatura inválida", { status: 401 });
  }
  const topico = request.headers.get("x-shopify-topic") ?? "";

  if (topico === "orders/paid") {
    const pedido = JSON.parse(corpo) as PedidoShopify;
    const nome = pedido.customer?.first_name ?? pedido.billing_address?.first_name ?? undefined;
    for (const linha of pedido.line_items ?? []) {
      const lista = linha.properties?.find((p) => p.name === "_lista_id")?.value;
      const item = linha.properties?.find((p) => p.name === "_lista_item")?.value;
      if (lista && item) await marcarComprado(lista, item, nome).catch((e) => console.error("[lista]", e));
    }
    await enviarCompraAoMeta(pedido).catch((e) => console.error("[meta-capi]", e));
  } else if (/^(products|collections|inventory_levels)\//.test(topico)) {
    revalidateTag("catalogo", "max");
  }

  return new Response("ok");
}
