"use server";

// Cotação de frete em tempo real pela SuperFrete (Correios PAC, SEDEX e Mini Envios, Jadlog, Loggi).
// Liga sozinha quando o .env tem SUPERFRETE_TOKEN (painel da SuperFrete > Integrações > Desenvolvedores)
// e SUPERFRETE_CONTATO (e-mail técnico, que a SuperFrete pede no cabeçalho User-Agent).
// Sem o token, devolve null e o site mostra só os prazos estimados.
import { rapidaEEconomica, semServicoParaOCep, SERVICOS_COTADOS, servicosDaResposta } from "@/lib/frete/superfrete";
import { loja } from "@/lib/loja";
import { cep as limparCep, inteiro } from "@/lib/servidor/validar";

export type Cotacao = {
  rapida: { nome: string; preco: number; diasMin: number; diasMax: number } | null;
  economica: { nome: string; preco: number; diasMin: number; diasMax: number } | null;
};

const cache = new Map<string, { em: number; valor: Cotacao | null }>();

export async function cotarFreteAction(cepDestino: string, pecas: number): Promise<Cotacao | null> {
  const token = process.env.SUPERFRETE_TOKEN;
  if (!token) return null;
  const destino = limparCep(cepDestino);
  const quantidade = inteiro(pecas, 1, 20) ?? 1;
  if (!destino) return null;

  const chave = `${destino}:${quantidade}`;
  const guardado = cache.get(chave);
  if (guardado && Date.now() - guardado.em < 30 * 60 * 1000) return guardado.valor;

  const { pacote } = loja;
  const base = process.env.SUPERFRETE_SANDBOX === "1" ? "https://sandbox.superfrete.com" : "https://api.superfrete.com";
  const contato = process.env.SUPERFRETE_CONTATO;
  try {
    const resposta = await fetch(`${base}/api/v0/calculator`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "User-Agent": contato ? `LojaVelluto (${contato})` : "LojaVelluto",
      },
      body: JSON.stringify({
        from: { postal_code: loja.cepOrigem },
        to: { postal_code: destino },
        services: SERVICOS_COTADOS,
        options: { own_hand: false, receipt: false, insurance_value: 0, use_insurance_value: false },
        package: {
          height: pacote.alturaCm,
          width: pacote.larguraCm,
          length: pacote.comprimentoCm,
          weight: Math.round((pacote.pesoBaseKg + pacote.pesoPorPecaKg * quantidade) * 100) / 100,
        },
      }),
      signal: AbortSignal.timeout(8000),
    });
    const corpo: unknown = await resposta.json().catch(() => null);

    let valor: Cotacao;
    if (resposta.ok) valor = rapidaEEconomica(servicosDaResposta(corpo));
    else if (resposta.status === 400 && semServicoParaOCep(corpo)) valor = { rapida: null, economica: null };
    else throw new Error(`SuperFrete respondeu ${resposta.status}: ${JSON.stringify(corpo).slice(0, 300)}`);

    cache.set(chave, { em: Date.now(), valor });
    return valor;
  } catch (erro) {
    console.error("[frete]", erro);
    return null;
  }
}
