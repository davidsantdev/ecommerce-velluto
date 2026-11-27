// Guia de medidas: tabelas por tipo de peça e a sugestão de tamanho.
// Tabela padrão VELLUTO. Antes de vender, conferir peça por peça com a tabela do fornecedor
// (está no checklist de docs/estado-atual.md).
import type { TipoPeca } from "@/lib/catalogo/tipos";

export type Medida = "busto" | "sobBusto" | "cintura" | "quadril";
export type GuiaId = "sutia" | "calcinha" | "roupa";

export const nomesMedida: Record<Medida, string> = {
  busto: "Busto",
  sobBusto: "Sob o busto",
  cintura: "Cintura",
  quadril: "Quadril",
};

export const comoMedir: Record<Medida, string> = {
  busto: "Passe a fita na parte mais cheia dos seios, sem apertar, com um sutiã sem bojo.",
  sobBusto: "Passe a fita logo abaixo dos seios, rente ao corpo, onde fica o elástico do sutiã.",
  cintura: "Passe a fita na parte mais fina da cintura, um pouco acima do umbigo.",
  quadril: "Com os pés juntos, passe a fita na parte mais larga do quadril e do bumbum.",
};

type Linha = { tamanho: string; faixas: Partial<Record<Medida, [number, number]>> };

export type Guia = {
  id: GuiaId;
  titulo: string;
  usaEm: string;
  medidas: Medida[];
  linhas: Linha[];
  dica: string;
};

export const guias: Record<GuiaId, Guia> = {
  sutia: {
    id: "sutia",
    titulo: "Sutiãs",
    usaEm: "sutiãs e tops com numeração",
    medidas: ["busto", "sobBusto"],
    linhas: [
      { tamanho: "40", faixas: { busto: [80, 84], sobBusto: [66, 70] } },
      { tamanho: "42", faixas: { busto: [85, 89], sobBusto: [71, 75] } },
      { tamanho: "44", faixas: { busto: [90, 94], sobBusto: [76, 80] } },
      { tamanho: "46", faixas: { busto: [95, 99], sobBusto: [81, 85] } },
      { tamanho: "48", faixas: { busto: [100, 104], sobBusto: [86, 90] } },
      { tamanho: "50", faixas: { busto: [105, 109], sobBusto: [91, 95] } },
    ],
    dica: "Ficou entre dois números? No sutiã, prefira o maior: o aro não pode apertar.",
  },
  calcinha: {
    id: "calcinha",
    titulo: "Calcinhas",
    usaEm: "calcinhas e partes de baixo",
    medidas: ["cintura", "quadril"],
    linhas: [
      { tamanho: "P", faixas: { cintura: [62, 67], quadril: [90, 95] } },
      { tamanho: "M", faixas: { cintura: [68, 73], quadril: [96, 101] } },
      { tamanho: "G", faixas: { cintura: [74, 79], quadril: [102, 107] } },
      { tamanho: "GG", faixas: { cintura: [80, 86], quadril: [108, 114] } },
    ],
    dica: "Na dúvida, guie-se pelo quadril: é ele que define o caimento da calcinha.",
  },
  roupa: {
    id: "roupa",
    titulo: "Conjuntos, bodies, sleepwear e moda praia",
    usaEm: "conjuntos, bodies, camisolas, pijamas, robes, biquínis e maiôs",
    medidas: ["busto", "cintura", "quadril"],
    linhas: [
      { tamanho: "P", faixas: { busto: [84, 88], cintura: [62, 67], quadril: [90, 95] } },
      { tamanho: "M", faixas: { busto: [89, 94], cintura: [68, 73], quadril: [96, 101] } },
      { tamanho: "G", faixas: { busto: [95, 100], cintura: [74, 79], quadril: [102, 107] } },
      { tamanho: "GG", faixas: { busto: [101, 107], cintura: [80, 86], quadril: [108, 114] } },
    ],
    dica: "Se cada medida der um tamanho, escolha pelo maior. Peças de cetim e malha têm folga.",
  },
};

export function guiaDoTipo(tipo: TipoPeca): GuiaId | null {
  switch (tipo) {
    case "sutia":
      return "sutia";
    case "calcinha":
      return "calcinha";
    case "conjunto":
    case "body":
    case "corpete":
    case "camisola":
    case "pijama":
    case "robe":
    case "slip":
    case "biquini":
    case "maio":
      return "roupa";
    default:
      return null;
  }
}

export type MedidasCliente = Partial<Record<Medida, number>>;

export type Sugestao = {
  tamanho: string | null;
  porMedida: Partial<Record<Medida, string>>;
  /** Alguma medida passou da maior faixa da tabela. */
  acimaDaTabela: boolean;
  abaixoDaTabela: boolean;
  /** As medidas apontam tamanhos diferentes. */
  dividida: boolean;
};

/** Sugere o tamanho de uma tabela a partir das medidas (em cm). */
export function sugerirTamanho(guiaId: GuiaId, medidas: MedidasCliente): Sugestao {
  const guia = guias[guiaId];
  const porMedida: Partial<Record<Medida, string>> = {};
  let indice = -1;
  let acima = false;
  let abaixo = false;

  for (const medida of guia.medidas) {
    const valor = medidas[medida];
    if (!valor || valor <= 0) continue;
    let achou = guia.linhas.findIndex((l) => {
      const f = l.faixas[medida];
      return f ? valor >= f[0] && valor < f[1] + 1 : false;
    });
    if (achou === -1) {
      const primeira = guia.linhas[0].faixas[medida]!;
      if (valor < primeira[0]) {
        achou = 0;
        abaixo = true;
      } else {
        achou = guia.linhas.length - 1;
        acima = true;
      }
    }
    porMedida[medida] = guia.linhas[achou].tamanho;
    indice = Math.max(indice, achou);
  }

  const tamanhos = new Set(Object.values(porMedida));
  return {
    tamanho: indice >= 0 ? guia.linhas[indice].tamanho : null,
    porMedida,
    acimaDaTabela: acima,
    abaixoDaTabela: abaixo,
    dividida: tamanhos.size > 1,
  };
}

/** "Meus tamanhos", guardados no aparelho da cliente (e na conta, quando ela entrar). */
export type MeusTamanhos = {
  sutia?: string;
  calcinha?: string;
  roupa?: string;
  medidas?: MedidasCliente;
};
