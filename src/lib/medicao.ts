"use client";

// Medição de anúncios (Meta) com respeito à LGPD:
// - o Pixel só carrega depois que a cliente aceita os cookies de marketing;
// - as UTMs da chegada ficam guardadas e vão junto para o pedido (checkout da Shopify),
//   para a venda não aparecer "sem origem";
// - cada evento tem um id, para o Meta juntar o do navegador com o do servidor (API de Conversões).
import { gravarLocal, lerLocal, useLocal } from "@/lib/local";

export type Consentimento = { marketing: boolean; em: string } | null;

type Origem = Partial<
  Record<
    | "utm_source"
    | "utm_medium"
    | "utm_campaign"
    | "utm_content"
    | "utm_term"
    | "fbclid"
    | "gclid"
    | "landing"
    | "referrer"
    | "em",
    string
  >
>;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };
  }
}

const SEM_CONSENTIMENTO: Consentimento = null;

export function useConsentimento() {
  return useLocal<Consentimento>("consentimento", SEM_CONSENTIMENTO);
}

export function temConsentimentoMarketing() {
  return lerLocal<Consentimento>("consentimento", null)?.marketing === true;
}

const PARAMETROS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"] as const;

/** Guarda de onde a cliente veio (anúncio, Instagram...). Vale a última chegada com UTM. */
export function capturarOrigem() {
  const params = new URLSearchParams(window.location.search);
  const achados = PARAMETROS.filter((p) => params.get(p));
  if (achados.length === 0) {
    if (!lerLocal<Origem | null>("origem", null) && document.referrer && !document.referrer.includes(location.host)) {
      gravarLocal<Origem>("origem", { referrer: document.referrer.slice(0, 200), landing: location.pathname, em: new Date().toISOString() });
    }
    return;
  }
  const origem: Origem = { landing: location.pathname, em: new Date().toISOString() };
  for (const p of achados) origem[p] = params.get(p)!.slice(0, 200);
  if (document.referrer) origem.referrer = document.referrer.slice(0, 200);
  gravarLocal("origem", origem);
}

function lerCookie(nome: string) {
  return document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${nome}=`))
    ?.split("=")[1];
}

/** Atributos ocultos (com "_") que vão para o pedido na Shopify. */
export function atributosDeOrigem(): { chave: string; valor: string }[] {
  const origem = lerLocal<Origem | null>("origem", null) ?? {};
  const atributos = Object.entries(origem)
    .filter(([chave, valor]) => valor && chave !== "em")
    .map(([chave, valor]) => ({ chave: `_${chave}`, valor: String(valor) }));
  if (temConsentimentoMarketing()) {
    const fbp = lerCookie("_fbp");
    const fbc = lerCookie("_fbc") ?? (origem.fbclid ? `fb.1.${Date.parse(origem.em ?? "") || Date.now()}.${origem.fbclid}` : undefined);
    if (fbp) atributos.push({ chave: "_fbp", valor: fbp });
    if (fbc) atributos.push({ chave: "_fbc", valor: fbc });
    atributos.push({ chave: "_consentimento", valor: "marketing" });
  }
  return atributos;
}

export function novoEventoId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Envia um evento ao Pixel (só com consentimento e Pixel carregado). */
export function rastrear(evento: string, dados?: Record<string, unknown>, eventoId?: string) {
  if (!temConsentimentoMarketing() || typeof window.fbq !== "function") return;
  window.fbq("track", evento, dados ?? {}, eventoId ? { eventID: eventoId } : undefined);
}
