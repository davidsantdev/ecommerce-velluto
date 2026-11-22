// Estimativa de prazo de entrega por CEP, em dias úteis.
// São médias dos Correios (SEDEX = "mais rápida", PAC = "mais econômica") a partir de
// Novo Repartimento (PA). Quando o Melhor Envio estiver ligado, os prazos e valores
// passam a vir da cotação real (ver src/lib/frete/melhor-envio.ts).
import { loja } from "@/lib/loja";
import { cidadeDaRegiao, limparCep, ufDoCep, type UF } from "./cep";
import { diasEntre, inicioDaSeparacao, somarDiasUteis } from "./datas";

type Regiao = "N" | "NE" | "CO" | "SE" | "S";
type Faixa = [number, number];

const REGIAO: Record<UF, Regiao> = {
  AC: "N", AM: "N", AP: "N", PA: "N", RO: "N", RR: "N", TO: "N",
  AL: "NE", BA: "NE", CE: "NE", MA: "NE", PB: "NE", PE: "NE", PI: "NE", RN: "NE", SE: "NE",
  DF: "CO", GO: "CO", MS: "CO", MT: "CO",
  ES: "SE", MG: "SE", RJ: "SE", SP: "SE",
  PR: "S", RS: "S", SC: "S",
};

/** Dias úteis de transporte [mais rápida, mais econômica] saindo do interior do Pará. */
const DO_PARA: Record<Regiao | "PA", [Faixa, Faixa]> = {
  PA: [[2, 4], [5, 9]],
  N: [[4, 7], [9, 15]],
  NE: [[3, 6], [7, 12]],
  CO: [[3, 6], [7, 12]],
  SE: [[3, 6], [7, 12]],
  S: [[4, 7], [9, 14]],
};

/** Saindo de um fornecedor no Sudeste (dropshipping). */
const DO_SUDESTE: Record<Regiao, [Faixa, Faixa]> = {
  SE: [[1, 3], [4, 7]],
  S: [[2, 3], [5, 8]],
  CO: [[2, 4], [5, 9]],
  NE: [[3, 5], [7, 11]],
  N: [[4, 7], [8, 14]],
};

export type ItemPrazo = { origem: "estoque" | "fornecedor"; prazoFornecedor?: { min: number; max: number } };

export type Chegada = "sim" | "talvez" | "nao";

export type OpcaoEntrega = {
  id: "local" | "rapida" | "economica";
  nome: string;
  detalhe: string;
  dataMin: string;
  dataMax: string;
  chega?: Chegada;
  /** Valor do frete (só com a cotação real do Melhor Envio). 0 = grátis. */
  preco?: number;
};

/** Cotação real (Melhor Envio) para as peças de pronta entrega: substitui as médias. */
export type CotacaoReal = {
  rapida: { nome: string; preco: number; diasMin: number; diasMax: number } | null;
  economica: { nome: string; preco: number; diasMin: number; diasMax: number } | null;
};

export type Estimativa = {
  cep: string;
  uf: UF;
  cidadeRegiao: string | null;
  /** Cliente da região com todas as peças de pronta entrega: atendimento pelo WhatsApp. */
  atendimentoLocal: boolean;
  temFornecedor: boolean;
  misto: boolean;
  opcoes: OpcaoEntrega[];
};

function transito(destino: UF, origem: ItemPrazo["origem"]): [Faixa, Faixa] {
  if (origem === "fornecedor") return DO_SUDESTE[REGIAO[destino]];
  if (destino === "PA") return DO_PARA.PA;
  return DO_PARA[REGIAO[destino]];
}

function chegaATempo(dataMin: string, dataMax: string, desejada?: string): Chegada | undefined {
  if (!desejada) return undefined;
  if (diasEntre(dataMax, desejada) >= 0) return "sim";
  if (diasEntre(dataMin, desejada) >= 0) return "talvez";
  return "nao";
}

/**
 * Calcula as opções de entrega para os itens da sacola (ou da peça aberta).
 * Com peças de pronta entrega e do fornecedor juntas, vale o prazo da mais demorada.
 */
export function estimarEntrega({
  cep,
  itens,
  dataDesejada,
  agora = new Date(),
  cotacao,
  freteGratis = false,
}: {
  cep: string;
  itens: ItemPrazo[];
  dataDesejada?: string;
  agora?: Date;
  cotacao?: CotacaoReal | null;
  /** O pedido já chegou no frete grátis (vale para a opção econômica). */
  freteGratis?: boolean;
}): Estimativa | null {
  const limpo = limparCep(cep);
  const uf = ufDoCep(limpo);
  if (!uf || itens.length === 0) return null;

  const cidadeRegiao = cidadeDaRegiao(limpo);
  const temFornecedor = itens.some((i) => i.origem === "fornecedor");
  const temEstoque = itens.some((i) => i.origem === "estoque");
  const inicio = inicioDaSeparacao(agora, loja.horaLimite);

  // Para cada serviço, a janela é a do item que chega por último.
  const janela = (servico: 0 | 1) => {
    let min = inicio;
    let max = inicio;
    for (const item of itens) {
      const preparo =
        item.origem === "estoque" ? loja.preparoDias : (item.prazoFornecedor ?? loja.prazoFornecedorPadrao);
      const real = item.origem === "estoque" ? (servico === 0 ? cotacao?.rapida : cotacao?.economica) : null;
      const [tMin, tMax] = real ? [real.diasMin, real.diasMax] : transito(uf, item.origem)[servico];
      const itemMin = somarDiasUteis(inicio, preparo.min + tMin);
      const itemMax = somarDiasUteis(inicio, preparo.max + tMax);
      if (itemMin > min) min = itemMin;
      if (itemMax > max) max = itemMax;
    }
    return { dataMin: min, dataMax: max };
  };

  const opcoes: OpcaoEntrega[] = [];
  const atendimentoLocal = Boolean(cidadeRegiao) && !temFornecedor;

  if (atendimentoLocal) {
    const mesmoDia = cidadeRegiao === "Novo Repartimento";
    const dataMin = inicio;
    const dataMax = somarDiasUteis(inicio, mesmoDia ? 1 : 2);
    opcoes.push({
      id: "local",
      nome: mesmoDia ? "Entrega na cidade ou retirada" : `Entrega em ${cidadeRegiao}`,
      detalhe: "combinada com você pelo WhatsApp",
      dataMin,
      dataMax,
      chega: chegaATempo(dataMin, dataMax, dataDesejada),
    });
  }

  const rapida = janela(0);
  const economica = janela(1);
  opcoes.push({
    id: "rapida",
    nome: "Mais rápida",
    detalhe: cotacao?.rapida?.nome || "SEDEX ou transportadora expressa",
    ...rapida,
    chega: chegaATempo(rapida.dataMin, rapida.dataMax, dataDesejada),
    preco: cotacao?.rapida?.preco,
  });
  opcoes.push({
    id: "economica",
    nome: "Mais econômica",
    detalhe: cotacao?.economica?.nome || "PAC ou transportadora econômica",
    ...economica,
    chega: chegaATempo(economica.dataMin, economica.dataMax, dataDesejada),
    preco: cotacao?.economica ? (freteGratis ? 0 : cotacao.economica.preco) : undefined,
  });

  return {
    cep: limpo,
    uf,
    cidadeRegiao,
    atendimentoLocal,
    temFornecedor,
    misto: temFornecedor && temEstoque,
    opcoes,
  };
}
