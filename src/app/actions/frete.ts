"use server";

// Cotação de frete em tempo real pelo Melhor Envio (Correios, Jadlog, Loggi, J&T...).
// Liga sozinha quando o .env tem MELHOR_ENVIO_TOKEN (token do painel do Melhor Envio)
// e MELHOR_ENVIO_CONTATO (e-mail técnico, exigido pelo Melhor Envio no cabeçalho).
// Sem o token, devolve null e o site mostra só os prazos estimados.
import { loja } from "@/lib/loja";
import { cep as limparCep, inteiro } from "@/lib/servidor/validar";

export type Cotacao = {
  rapida: { nome: string; preco: number; diasMin: number; diasMax: number } | null;
  economica: { nome: string; preco: number; diasMin: number; diasMax: number } | null;
};

type ServicoME = {
  name: string;
  price?: string;
  custom_price?: string;
  delivery_time?: number;
  custom_delivery_range?: { min: number; max: number };
  delivery_range?: { min: number; max: number };
  company?: { name: string };
  error?: string;
};

const cache = new Map<string, { em: number; valor: Cotacao | null }>();

export async function cotarFreteAction(cepDestino: string, pecas: number): Promise<Cotacao | null> {
  const token = process.env.MELHOR_ENVIO_TOKEN;
  if (!token) return null;
  const destino = limparCep(cepDestino);
  const quantidade = inteiro(pecas, 1, 20) ?? 1;
  if (!destino) return null;

  const chave = `${destino}:${quantidade}`;
  const guardado = cache.get(chave);
  if (guardado && Date.now() - guardado.em < 30 * 60 * 1000) return guardado.valor;

  const { pacote } = loja;
  const base = process.env.MELHOR_ENVIO_SANDBOX === "1" ? "https://sandbox.melhorenvio.com.br" : "https://www.melhorenvio.com.br";
  try {
    const resposta = await fetch(`${base}/api/v2/me/shipment/calculate`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "User-Agent": `Loja VELLUTO (${process.env.MELHOR_ENVIO_CONTATO ?? "contato"})`,
      },
      body: JSON.stringify({
        from: { postal_code: loja.cepOrigem },
        to: { postal_code: destino },
        package: {
          height: pacote.alturaCm,
          width: pacote.larguraCm,
          length: pacote.comprimentoCm,
          weight: Math.round((pacote.pesoBaseKg + pacote.pesoPorPecaKg * quantidade) * 100) / 100,
        },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!resposta.ok) throw new Error(`Melhor Envio respondeu ${resposta.status}`);
    const servicos = ((await resposta.json()) as ServicoME[])
      .filter((s) => !s.error && (s.custom_price ?? s.price))
      .map((s) => {
        const faixa = s.custom_delivery_range ?? s.delivery_range ?? { min: s.delivery_time ?? 0, max: s.delivery_time ?? 0 };
        return {
          nome: `${s.company?.name ?? ""} ${s.name}`.trim(),
          preco: Number(s.custom_price ?? s.price),
          diasMin: faixa.min,
          diasMax: faixa.max,
        };
      })
      .filter((s) => s.preco > 0 && s.diasMax > 0);

    const valor: Cotacao = servicos.length
      ? {
          rapida: [...servicos].sort((a, b) => a.diasMax - b.diasMax || a.preco - b.preco)[0],
          economica: [...servicos].sort((a, b) => a.preco - b.preco || a.diasMax - b.diasMax)[0],
        }
      : { rapida: null, economica: null };
    cache.set(chave, { em: Date.now(), valor });
    return valor;
  } catch (erro) {
    console.error("[frete]", erro);
    return null;
  }
}
