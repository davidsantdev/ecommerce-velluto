import type { Produto, TipoPeca } from "./tipos";

export const nomesTipo: Record<Produto["tipo"], string> = {
  conjunto: "Conjunto",
  sutia: "Sutiã",
  calcinha: "Calcinha",
  body: "Body",
  corpete: "Corpete",
  camisola: "Camisola",
  pijama: "Pijama",
  robe: "Robe",
  slip: "Slip dress",
  biquini: "Biquíni",
  maio: "Maiô",
  "saida-de-praia": "Saída de praia",
  acessorio: "Acessório",
  sensual: "Sensual",
};

/** Nome da seção (o tipo de peça no plural), como aparece nos círculos das categorias. */
export const nomesSecao: Record<TipoPeca, string> = {
  conjunto: "Conjuntos",
  sutia: "Sutiãs e tops",
  calcinha: "Calcinhas",
  body: "Bodies",
  corpete: "Corpetes",
  camisola: "Camisolas",
  pijama: "Pijamas e short dolls",
  robe: "Robes",
  slip: "Slip dresses",
  biquini: "Biquínis",
  maio: "Maiôs",
  "saida-de-praia": "Saídas de praia",
  acessorio: "Ligas e acessórios",
  sensual: "Sensual",
};

/** Ordem das seções dentro de cada categoria. */
export const ORDEM_TIPOS: TipoPeca[] = [
  "conjunto",
  "sutia",
  "calcinha",
  "body",
  "corpete",
  "camisola",
  "pijama",
  "robe",
  "slip",
  "biquini",
  "maio",
  "saida-de-praia",
  "acessorio",
  "sensual",
];
