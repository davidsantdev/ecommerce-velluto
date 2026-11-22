// Formato dos dados do catálogo usado pelo site.
// Hoje vem do catálogo de demonstração; depois vem da Shopify (Storefront API),
// convertido para este mesmo formato, sem mudar as páginas.
import type { StaticImageData } from "next/image";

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

/** Foto local (importada) ou da Shopify (endereço + tamanho). */
export type Imagem = {
  src: StaticImageData | string;
  alt: string;
  width?: number;
  height?: number;
};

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
  imagens: Imagem[];
  cores: Cor[];
  tamanhos: string[];
  variantes: Variante[];
  colecoes: string[];
  origem: Origem;
  /** Só para "fornecedor": dias úteis até o fornecedor postar. */
  prazoFornecedor?: { min: number; max: number };
  /** Peças do mesmo modelo (ex.: sutiã e calcinha vendidos separados). */
  modelo?: string;
  /** Selo na foto, como no site atual ("novidade", "bride era"). */
  selo?: string;
  maisVendido?: boolean;
  /** Produto +18: fica fora da página inicial, da busca, dos anúncios e do catálogo do Meta. */
  adulto?: boolean;
};

export type Colecao = {
  handle: string;
  titulo: string;
  /** Título no estilo do site: palavra manuscrita + palavra em caixa alta. */
  script: string;
  curto: string;
  descricao: string;
  /** "categoria" aparece no menu; "ocasiao" aparece em "para cada momento". */
  grupo: "categoria" | "ocasiao";
  imagem?: Imagem;
  adulto?: boolean;
};
