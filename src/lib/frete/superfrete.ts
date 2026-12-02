// SuperFrete: serviços cotados e leitura da resposta da calculadora (POST /api/v0/calculator).
// Documentação: https://developers.superfrete.com (referência "calculateShipping").
// Sem dependências, para dar para testar sozinho.

export type ServicoCotado = { nome: string; preco: number; diasMin: number; diasMax: number };

/**
 * Serviços pedidos na cotação: 1 PAC, 2 SEDEX e 17 Mini Envios (Correios), 3 Jadlog, 31 Loggi.
 * Só voltam os que estiverem ligados no token (painel > Integrações) e que atendem a origem e a caixa.
 */
export const SERVICOS_COTADOS = "1,2,17,3,31";

const NOMES: Record<number, string> = {
  1: "PAC (Correios)",
  2: "SEDEX (Correios)",
  17: "Mini Envios (Correios)",
  3: "Jadlog",
  31: "Loggi",
  33: "J&T Express",
};

type ItemResposta = {
  id?: number;
  name?: string;
  price?: number | string;
  error?: string;
  has_error?: boolean;
  delivery_time?: number;
  delivery_range?: { min?: number; max?: number };
  company?: { name?: string };
};

/** Serviços com preço e prazo. Os que vêm com "error" (não atendem o CEP ou a caixa) ficam de fora. */
export function servicosDaResposta(resposta: unknown): ServicoCotado[] {
  if (!Array.isArray(resposta)) return [];
  return (resposta as ItemResposta[]).flatMap((s) => {
    const preco = Number(s.price);
    if (s.error || s.has_error || !Number.isFinite(preco) || preco <= 0) return [];
    const diasMin = s.delivery_range?.min ?? s.delivery_time ?? 0;
    const diasMax = s.delivery_range?.max ?? s.delivery_time ?? diasMin;
    if (!diasMax) return [];
    const nome = (s.id !== undefined && NOMES[s.id]) || [s.company?.name, s.name].filter(Boolean).join(" ");
    return [{ nome, preco, diasMin, diasMax }];
  });
}

/** A mais rápida (no empate, a mais barata) e a mais econômica (no empate, a mais rápida). */
export function rapidaEEconomica(servicos: ServicoCotado[]) {
  if (servicos.length === 0) return { rapida: null, economica: null };
  return {
    rapida: [...servicos].sort((a, b) => a.diasMax - b.diasMax || a.preco - b.preco)[0],
    economica: [...servicos].sort((a, b) => a.preco - b.preco || a.diasMax - b.diasMax)[0],
  };
}

/** Resposta 400 da SuperFrete quando nenhum serviço atende o CEP de destino. */
export function semServicoParaOCep(corpo: unknown) {
  const erros = (corpo as { errors?: Record<string, unknown> } | null)?.errors;
  return Boolean(erros && "freight.calculator.no_result" in erros);
}
