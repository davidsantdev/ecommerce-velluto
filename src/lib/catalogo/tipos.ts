// Formato dos dados do catálogo usado pelo site.
// Hoje vem do catálogo de demonstração; depois vem da Shopify (Storefront API),
// convertido para este mesmo formato, sem mudar as páginas.
import type { StaticImageData } from "next/image";

/**
 * "estoque" = peça que temos aqui, envio rápido. "fornecedor" = dropshipping no Brasil.
 * "internacional" = dropshipping de parceiro no exterior (AliExpress pelo DSers), prazo bem maior.
 */
export type Origem = "estoque" | "fornecedor" | "internacional";

export type TipoPeca =
  | "conjunto"
  | "sutia"
  | "calcinha"
  | "body"
  | "corpete"
  | "camisola"
  | "pijama"
  | "robe"
  | "slip"
  | "biquini"
  | "maio"
  | "saida-de-praia"
  | "acessorio"
  | "sensual";

export type Cor = { nome: string; hex: string };

/** Foto já resolvida para endereço (para guardar na sacola, nas listas e no feed). */
export type ImagemSimples = { src: string; width?: number; height?: number; alt: string };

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
  /** Só para "fornecedor" e "internacional": dias úteis até o fornecedor postar. */
  prazoFornecedor?: { min: number; max: number };
  /** Peças do mesmo modelo (ex.: sutiã e calcinha vendidos separados). */
  modelo?: string;
  /** Selo na foto, como no site atual ("novidade", "bride era"). */
  selo?: string;
  maisVendido?: boolean;
  /** Produto +18: fica fora da página inicial, da busca, dos anúncios e do catálogo do Meta. */
  adulto?: boolean;
  /** Quando a peça foi cadastrada (ISO), para "novidades". */
  criadoEm?: string;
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
  /**
   * Categoria que junta sozinha as peças destes tipos (ex.: Pijamas = pijamas e robes), além das que
   * estiverem na coleção de mesmo identificador na Shopify.
   */
  tipos?: TipoPeca[];
  /** Existe (na Shopify ou por link antigo) mas não aparece nos menus. */
  oculta?: boolean;
  /** false = fica fora de "para cada momento" na página inicial (ex.: datas sazonais). */
  naInicio?: boolean;
};
