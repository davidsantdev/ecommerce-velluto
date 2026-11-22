// Formato dos dados do catálogo usado pelo site.
// Hoje vem do catálogo de demonstração; depois vem da Shopify (Storefront API),
// convertido para este mesmo formato, sem mudar as páginas.

/** "estoque" = peça que temos aqui, envio rápido. "fornecedor" = dropshipping no Brasil. */
export type Origem = "estoque" | "fornecedor";

export type TipoPeca =
  | "conjunto"
  | "sutia"
  | "calcinha"
  | "body"
  | "camisola"
  | "pijama"
  | "robe"
  | "slip"
  | "biquini"
  | "maio"
  | "saida-de-praia"
  | "sensual";

export type Cor = { nome: string; hex: string };

export type Variante = {
  id: string;
  cor: string;
  tamanho: string;
  disponivel: boolean;
};

export type Produto = {
  id: string;
  handle: string;
  titulo: string;
  descricao: string;
  detalhes: string[];
  tipo: TipoPeca;
  /** Preço em reais (ex.: 139.9). */
  preco: number;
  cores: Cor[];
  tamanhos: string[];
  variantes: Variante[];
  colecoes: string[];
  origem: Origem;
  /** Só para "fornecedor": dias úteis até o fornecedor postar. */
  prazoFornecedor?: { min: number; max: number };
  /** Peças do mesmo modelo (ex.: sutiã e calcinha vendidos separados). */
  modelo?: string;
  maisVendido?: boolean;
  novidade?: boolean;
  /** Produto +18: fica fora da página inicial, dos anúncios e do catálogo do Meta. */
  adulto?: boolean;
};

export type Colecao = {
  handle: string;
  titulo: string;
  descricao: string;
  /** "categoria" aparece no menu; "ocasiao" aparece em "Para cada momento". */
  grupo: "categoria" | "ocasiao";
  tom: string;
  adulto?: boolean;
};
