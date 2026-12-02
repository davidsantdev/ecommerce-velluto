// Opções de entrega por CEP: prazo estimado em dias úteis (médias dos Correios a partir de
// Novo Repartimento, PA: SEDEX = "mais rápida", PAC = "mais econômica") e o valor do frete,
// que é fixo por região (tabela em loja.frete).
import type { Origem } from "@/lib/catalogo/tipos";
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

type Prazo = { min: number; max: number };

export type ItemPrazo = { origem: Origem; prazoFornecedor?: Prazo };

/** Dias úteis, da compra até chegar, de uma peça importada (postagem do parceiro + viagem). */
export function prazoInternacional(postagem?: Prazo): Prazo {
  const p = postagem ?? loja.internacional.postagem;
  const t = loja.internacional.transito;
  return { min: p.min + t.min, max: p.max + t.max };
}

/** Aviso de imposto das peças importadas (só aparece depois de confirmado em loja.internacional). */
export function avisoImpostoImportado() {
  const naEntrega = loja.internacional.impostoNaEntrega;
  if (naEntrega === null) return null;
  return naEntrega
    ? "Por ser importada, pode haver cobrança de imposto (ICMS) na entrega, feita pelos Correios."
    : "O imposto de importação já está incluído: não tem nada para pagar na entrega.";
}

export type Chegada = "sim" | "talvez" | "nao";

export type OpcaoEntrega = {
  id: "retirada" | "local" | "rapida" | "economica" | "internacional";
  nome: string;
  detalhe: string;
  dataMin: string;
  dataMax: string;
  chega?: Chegada;
  /** Valor do frete pela tabela da região. 0 = grátis; sem valor = combinado pelo WhatsApp. */
  preco?: number;
};

/** Linha da tabela de frete do estado (loja.frete). */
export function regiaoDoFrete(uf: UF) {
  return loja.frete.regioes.find((r) => r.ufs.includes(uf)) ?? null;
}

export type Estimativa = {
  cep: string;
  uf: UF;
  cidadeRegiao: string | null;
  /** Região da tabela de frete ("Pará", "Nordeste"...). */
  regiaoFrete: string | null;
  /** Cliente da região com todas as peças de pronta entrega: atendimento pelo WhatsApp. */
  atendimentoLocal: boolean;
  /** Tem peça que não está com a gente (fornecedor no Brasil ou importada). */
  temFornecedor: boolean;
  temInternacional: boolean;
  /** Peças com a gente e peças de fornecedor juntas: chegam em pacotes separados. */
  misto: boolean;
  opcoes: OpcaoEntrega[];
};

function transito(destino: UF, origem: Origem): [Faixa, Faixa] {
  if (origem === "internacional") {
    const t: Faixa = [loja.internacional.transito.min, loja.internacional.transito.max];
    return [t, t];
  }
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
  freteGratis = false,
}: {
  cep: string;
  itens: ItemPrazo[];
  dataDesejada?: string;
  agora?: Date;
  /** O pedido já chegou no frete grátis (vale para o envio normal). */
  freteGratis?: boolean;
}): Estimativa | null {
  const limpo = limparCep(cep);
  const uf = ufDoCep(limpo);
  if (!uf || itens.length === 0) return null;

  const cidadeRegiao = cidadeDaRegiao(limpo);
  const temFornecedor = itens.some((i) => i.origem !== "estoque");
  const temInternacional = itens.some((i) => i.origem === "internacional");
  const soInternacional = itens.every((i) => i.origem === "internacional");
  const temEstoque = itens.some((i) => i.origem === "estoque");
  const inicio = inicioDaSeparacao(agora, loja.horaLimite);

  // Para cada serviço, a janela é a do item que chega por último.
  const janela = (servico: 0 | 1) => {
    let min = inicio;
    let max = inicio;
    for (const item of itens) {
      const preparo =
        item.origem === "estoque"
          ? loja.preparoDias
          : (item.prazoFornecedor ??
            (item.origem === "internacional" ? loja.internacional.postagem : loja.prazoFornecedorPadrao));
      const [tMin, tMax] = transito(uf, item.origem)[servico];
      const itemMin = somarDiasUteis(inicio, preparo.min + tMin);
      const itemMax = somarDiasUteis(inicio, preparo.max + tMax);
      if (itemMin > min) min = itemMin;
      if (itemMax > max) max = itemMax;
    }
    return { dataMin: min, dataMax: max };
  };

  const opcoes: OpcaoEntrega[] = [];
  const atendimentoLocal = Boolean(cidadeRegiao) && !temFornecedor;
  const tabela = regiaoDoFrete(uf);
  const base = { cep: limpo, uf, cidadeRegiao, regiaoFrete: tabela?.nome ?? null, atendimentoLocal, temFornecedor, temInternacional };

  if (atendimentoLocal) {
    const naCidade = cidadeRegiao === "Novo Repartimento";
    const dataMin = inicio;
    const dataMax = somarDiasUteis(inicio, naCidade ? 1 : 2);
    const chega = chegaATempo(dataMin, dataMax, dataDesejada);
    if (naCidade) {
      opcoes.push({
        id: "retirada",
        nome: "Retirar na cidade",
        detalhe: "o lugar e o horário a gente combina pelo WhatsApp",
        dataMin,
        dataMax,
        chega,
        preco: 0,
      });
    }
    opcoes.push({
      id: "local",
      nome: naCidade ? "Entrega na cidade" : `Entrega em ${cidadeRegiao}`,
      detalhe: "combinada com você pelo WhatsApp",
      dataMin,
      dataMax,
      chega,
      preco: naCidade ? (loja.frete.entregaNaCidade ?? undefined) : undefined,
    });
    // Em Novo Repartimento não tem por que mandar pelos Correios.
    if (naCidade) return { ...base, misto: false, opcoes };
  }

  // Só peças importadas: um único envio, feito pelo parceiro (não dá para escolher o serviço).
  if (soInternacional) {
    const unica = janela(1);
    opcoes.push({
      id: "internacional",
      nome: "Envio internacional",
      detalhe: "direto do parceiro, com rastreio",
      ...unica,
      chega: chegaATempo(unica.dataMin, unica.dataMax, dataDesejada),
    });
    return { ...base, misto: false, opcoes };
  }

  // Valor da tabela da região; o envio normal fica grátis quando o pedido chega no valor mínimo.
  const economica = janela(1);
  const valor = tabela ? (freteGratis ? 0 : tabela.valor) : undefined;
  if (tabela?.expressa) {
    const rapida = janela(0);
    opcoes.push({
      id: "rapida",
      nome: "Mais rápida",
      detalhe: "SEDEX ou transportadora expressa",
      ...rapida,
      chega: chegaATempo(rapida.dataMin, rapida.dataMax, dataDesejada),
      preco: tabela.expressa,
    });
  }
  opcoes.push({
    id: "economica",
    nome: tabela?.expressa ? "Mais econômica" : "Envio com rastreio",
    detalhe: "Correios ou transportadora",
    ...economica,
    chega: chegaATempo(economica.dataMin, economica.dataMax, dataDesejada),
    preco: valor,
  });

  return { ...base, misto: temFornecedor && temEstoque, opcoes };
}
