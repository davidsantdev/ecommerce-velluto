import "server-only";

// API de Conversões do Meta: manda a compra direto do servidor (não depende do navegador).
// O event_id é o número do pedido; o Pixel do checkout usa o mesmo id, e o Meta junta os dois.
// Só envia quando a cliente aceitou os cookies de marketing no site (atributo _consentimento).
// Configurar no .env: META_PIXEL_ID, META_CAPI_TOKEN (e META_TEST_EVENT_CODE para testar).
import { createHash } from "node:crypto";

import { site } from "@/lib/site";

const versao = process.env.META_API_VERSION || "v23.0";

export type PedidoShopify = {
  id: number;
  email?: string | null;
  phone?: string | null;
  currency?: string;
  total_price?: string;
  created_at?: string;
  processed_at?: string | null;
  browser_ip?: string | null;
  client_details?: { user_agent?: string | null } | null;
  customer?: { id?: number; first_name?: string | null; last_name?: string | null; phone?: string | null } | null;
  billing_address?: { first_name?: string; last_name?: string; city?: string; province_code?: string; zip?: string; phone?: string } | null;
  shipping_address?: { city?: string; province_code?: string; zip?: string; phone?: string } | null;
  note_attributes?: { name: string; value: string }[];
  line_items?: {
    variant_id?: number | null;
    quantity: number;
    properties?: { name: string; value: string }[];
  }[];
};

function hash(valor?: string | null) {
  const limpo = valor?.trim().toLowerCase();
  return limpo ? createHash("sha256").update(limpo).digest("hex") : undefined;
}

function soDigitos(valor?: string | null) {
  const d = valor?.replace(/\D/g, "");
  if (!d) return undefined;
  return d.startsWith("55") ? d : `55${d}`;
}

export function atributo(pedido: PedidoShopify, nome: string) {
  return pedido.note_attributes?.find((a) => a.name === nome)?.value;
}

export async function enviarCompraAoMeta(pedido: PedidoShopify) {
  const pixel = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixel || !token) return { enviado: false, motivo: "sem configuração" };
  if (atributo(pedido, "_consentimento") !== "marketing") return { enviado: false, motivo: "sem consentimento" };

  const endereco = pedido.billing_address ?? pedido.shipping_address ?? {};
  const cobranca = pedido.billing_address ?? {};
  const telefone = pedido.phone ?? pedido.customer?.phone ?? endereco.phone;
  const valores = (lista: (string | undefined)[]) => {
    const limpos = lista.filter((v): v is string => Boolean(v));
    return limpos.length ? limpos : undefined;
  };

  const evento = {
    event_name: "Purchase",
    event_time: Math.floor(Date.parse(pedido.processed_at ?? pedido.created_at ?? "") / 1000) || Math.floor(Date.now() / 1000),
    event_id: String(pedido.id),
    action_source: "website",
    event_source_url: `${site.url}${atributo(pedido, "_landing") ?? "/"}`,
    user_data: {
      em: valores([hash(pedido.email)]),
      ph: valores([hash(soDigitos(telefone))]),
      fn: valores([hash(pedido.customer?.first_name ?? cobranca.first_name)]),
      ln: valores([hash(pedido.customer?.last_name ?? cobranca.last_name)]),
      ct: valores([hash(endereco.city?.replace(/\s/g, ""))]),
      st: valores([hash(endereco.province_code)]),
      zp: valores([hash(endereco.zip?.replace(/\D/g, ""))]),
      country: [hash("br")!],
      external_id: valores([hash(pedido.customer?.id ? String(pedido.customer.id) : undefined)]),
      fbc: atributo(pedido, "_fbc"),
      fbp: atributo(pedido, "_fbp"),
      client_ip_address: pedido.browser_ip ?? undefined,
      client_user_agent: pedido.client_details?.user_agent ?? undefined,
    },
    custom_data: {
      currency: pedido.currency ?? "BRL",
      value: Number(pedido.total_price ?? 0),
      order_id: String(pedido.id),
      content_type: "product",
      content_ids: (pedido.line_items ?? []).map((l) => String(l.variant_id ?? "")).filter(Boolean),
      num_items: (pedido.line_items ?? []).reduce((t, l) => t + l.quantity, 0),
    },
  };

  const resposta = await fetch(`https://graph.facebook.com/${versao}/${pixel}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      data: [evento],
      access_token: token,
      ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
    }),
  });
  if (!resposta.ok) {
    console.error("[meta-capi]", resposta.status, await resposta.text().catch(() => ""));
    return { enviado: false, motivo: `meta respondeu ${resposta.status}` };
  }
  return { enviado: true };
}
