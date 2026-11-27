import "server-only";

// Catálogo vindo da Shopify, convertido para o formato do site (src/lib/catalogo/tipos.ts).
//
// Como cadastrar na Shopify para o site entender (detalhes em docs/operacao.md):
// - Opções da variante: "Cor" e "Tamanho".
// - Tipo de produto: Conjunto, Sutiã, Calcinha, Body, Camisola, Pijama, Robe, Slip, Biquíni, Maiô...
// - Tags: "fornecedor" (dropshipping no Brasil) ou "importado" (parceiro no exterior: AliExpress pelo
//   DSers; fornecedor "AliExpress"/"DSers" já conta como importado) + "prazo:3-6" (dias úteis até o
//   fornecedor postar), "modelo:aurora" (peças do mesmo modelo), "selo:novidade", "mais-vendido", "adulto".
import { cacheLife, cacheTag } from "next/cache";

import type { Colecao, Cor, Produto, TipoPeca } from "@/lib/catalogo/tipos";
import { storefront } from "./storefront";

const PRODUTO = /* GraphQL */ `
  fragment Produto on Product {
    id
    handle
    title
    description
    descriptionHtml
    productType
    vendor
    tags
    createdAt
    options {
      name
      optionValues {
        name
        swatch {
          color
        }
      }
    }
    priceRange {
      minVariantPrice {
        amount
      }
    }
    images(first: 10) {
      nodes {
        url
        altText
        width
        height
      }
    }
    variants(first: 100) {
      nodes {
        id
        availableForSale
        selectedOptions {
          name
          value
        }
      }
    }
    collections(first: 20) {
      nodes {
        handle
      }
    }
  }
`;

type ProdutoShopify = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  productType: string;
  vendor: string;
  tags: string[];
  createdAt: string;
  options: { name: string; optionValues: { name: string; swatch: { color: string | null } | null }[] }[];
  priceRange: { minVariantPrice: { amount: string } };
  images: { nodes: { url: string; altText: string | null; width: number; height: number }[] };
  variants: { nodes: { id: string; availableForSale: boolean; selectedOptions: { name: string; value: string }[] }[] };
  collections: { nodes: { handle: string }[] };
};

const semAcento = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

const ehCor = (nome: string) => /^(cor|cores|color|colour)$/.test(semAcento(nome));
const ehTamanho = (nome: string) => /^(tamanho|tam|size)$/.test(semAcento(nome));

const CORES: Record<string, string> = {
  preto: "#1d1517", preta: "#1d1517", black: "#1d1517",
  branco: "#f4efe8", branca: "#f4efe8", white: "#f4efe8", "off white": "#f1e9dc", "off-white": "#f1e9dc",
  vermelho: "#8e1426", vermelha: "#8e1426", red: "#8e1426",
  vinho: "#5c1320", bordo: "#5c1320", marsala: "#6d2532",
  rose: "#d4949a", rosa: "#e58fb0", pink: "#e58fb0", "rosa bebe": "#f2c4cf",
  nude: "#d8b9a3", bege: "#d9c4a8", champanhe: "#e6d3b3", dourado: "#d3aa80",
  marrom: "#5a3424", chocolate: "#4a2c22", caramelo: "#a86b3c",
  azul: "#2f4f86", "azul-marinho": "#1f2b4a", marinho: "#1f2b4a", "azul marinho": "#1f2b4a",
  verde: "#4f6b45", "verde-oliva": "#59603f", oliva: "#59603f",
  lilas: "#b7a3c9", roxo: "#6b3f8f", lavanda: "#c7b8e0",
  cinza: "#9a9a9a", grafite: "#4a4a4a", amarelo: "#e7c55a", laranja: "#e0874a", coral: "#e8796b",
};

function hexDaCor(nome: string) {
  return CORES[semAcento(nome)] ?? "#d3aa80";
}

const TIPOS: Record<string, TipoPeca> = {
  conjunto: "conjunto", conjuntos: "conjunto",
  sutia: "sutia", sutias: "sutia", top: "sutia",
  calcinha: "calcinha", calcinhas: "calcinha",
  body: "body", bodies: "body",
  corpete: "corpete", corpetes: "corpete", corselet: "corpete", espartilho: "corpete", bustie: "corpete",
  camisola: "camisola", camisolas: "camisola",
  pijama: "pijama", pijamas: "pijama", "short doll": "pijama",
  robe: "robe", robes: "robe",
  slip: "slip", "slip dress": "slip",
  biquini: "biquini", biquinis: "biquini",
  maio: "maio", maios: "maio",
  "saida de praia": "saida-de-praia", saida: "saida-de-praia", kimono: "saida-de-praia",
  acessorio: "acessorio", acessorios: "acessorio", "cinta-liga": "acessorio", liga: "acessorio",
  corrente: "acessorio", meia: "acessorio",
  sensual: "sensual", sexshop: "sensual",
};

function tipoDoProduto(p: ProdutoShopify): TipoPeca {
  const porTipo = TIPOS[semAcento(p.productType)];
  if (porTipo) return porTipo;
  const titulo = semAcento(p.title);
  const achado = Object.entries(TIPOS).find(([chave]) => titulo.includes(chave));
  return achado?.[1] ?? "conjunto";
}

function lerTag(tags: string[], prefixo: string) {
  const tag = tags.find((t) => semAcento(t).startsWith(prefixo));
  return tag ? tag.slice(tag.indexOf(":") + 1).trim() : undefined;
}

const ENTIDADES: Record<string, string> = {
  nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", ordm: "º", ordf: "ª", deg: "°",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú",
  acirc: "â", ecirc: "ê", ocirc: "ô", Acirc: "Â", Ecirc: "Ê", Ocirc: "Ô",
  atilde: "ã", otilde: "õ", Atilde: "Ã", Otilde: "Õ", agrave: "à", Agrave: "À",
  ccedil: "ç", Ccedil: "Ç", uuml: "ü",
};

/** Tira as tags e troca as entidades (o editor da Shopify grava "é" como "&eacute;"). */
function textoDoHtml(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|div|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (inteira, nome: string) => ENTIDADES[nome] ?? inteira);
}

/**
 * Parágrafos viram a descrição; itens de lista (ou linhas que começam com "-") viram os detalhes.
 * Usa o HTML porque o campo "description" da Shopify vem numa linha só, sem as quebras.
 */
function separarDescricao(html: string, textoPlano: string) {
  const itens = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((m) => textoDoHtml(m[1]).replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const semListas = html ? textoDoHtml(html.replace(/<(ul|ol)[^>]*>[\s\S]*?<\/\1>/gi, "\n")) : textoPlano;
  const linhas = semListas
    .split(/\n+/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const detalhes = [
    ...itens,
    ...linhas.filter((l) => /^[-•*]/.test(l)).map((l) => l.replace(/^[-•*]\s*/, "")),
  ];
  const descricao = linhas.filter((l) => !/^[-•*]/.test(l)).join(" ");
  return { descricao, detalhes };
}

function converter(p: ProdutoShopify): Produto {
  const tags = p.tags.map((t) => t.trim());
  const tagsSimples = tags.map(semAcento);
  const opcaoCor = p.options.find((o) => ehCor(o.name));
  const opcaoTamanho = p.options.find((o) => ehTamanho(o.name));

  const cores: Cor[] = opcaoCor
    ? opcaoCor.optionValues.map((v) => ({ nome: v.name, hex: v.swatch?.color || hexDaCor(v.name) }))
    : [{ nome: "Único", hex: "#d3aa80" }];
  const tamanhos = opcaoTamanho ? opcaoTamanho.optionValues.map((v) => v.name) : ["Único"];

  const prazo = lerTag(tags, "prazo:")?.match(/(\d+)\s*-\s*(\d+)/);
  const importado =
    tagsSimples.some((t) => ["importado", "importada", "internacional", "aliexpress", "dsers"].includes(t)) ||
    /aliexpress|dsers/.test(semAcento(p.vendor ?? ""));
  const fornecedor = tagsSimples.some((t) => ["fornecedor", "dropshipping", "sob encomenda", "sob-encomenda"].includes(t));
  const colecoes = p.collections.nodes.map((c) => c.handle);
  const { descricao, detalhes } = separarDescricao(p.descriptionHtml ?? "", p.description);

  return {
    id: p.id,
    handle: p.handle,
    titulo: p.title,
    descricao,
    detalhes,
    tipo: tipoDoProduto(p),
    preco: Number(p.priceRange.minVariantPrice.amount),
    imagens: p.images.nodes.map((i) => ({ src: i.url, alt: i.altText || p.title, width: i.width, height: i.height })),
    cores,
    tamanhos,
    variantes: p.variants.nodes.map((v) => ({
      id: v.id,
      cor: v.selectedOptions.find((o) => ehCor(o.name))?.value ?? "Único",
      tamanho: v.selectedOptions.find((o) => ehTamanho(o.name))?.value ?? "Único",
      disponivel: v.availableForSale,
    })),
    colecoes,
    origem: importado ? "internacional" : fornecedor ? "fornecedor" : "estoque",
    prazoFornecedor: prazo ? { min: Number(prazo[1]), max: Number(prazo[2]) } : undefined,
    modelo: lerTag(tags, "modelo:"),
    selo: lerTag(tags, "selo:"),
    maisVendido: tagsSimples.includes("mais-vendido") || tagsSimples.includes("mais vendido"),
    adulto: tagsSimples.includes("adulto") || colecoes.includes("sexshop"),
    criadoEm: p.createdAt,
  };
}

/** Todos os produtos publicados no canal do site (até 1.000). */
export async function produtosDaShopify(): Promise<Produto[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogo");

  const produtos: Produto[] = [];
  let depois: string | null = null;
  for (let pagina = 0; pagina < 10; pagina++) {
    const dados: {
      products: { nodes: ProdutoShopify[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
    } = await storefront(
      `${PRODUTO}
      query Produtos($depois: String) {
        products(first: 100, after: $depois, sortKey: BEST_SELLING) {
          nodes { ...Produto }
          pageInfo { hasNextPage endCursor }
        }
      }`,
      { depois },
    );
    produtos.push(...dados.products.nodes.map(converter));
    if (!dados.products.pageInfo.hasNextPage) break;
    depois = dados.products.pageInfo.endCursor;
  }
  return produtos;
}

type ColecaoShopify = {
  handle: string;
  title: string;
  description: string;
  image: { url: string; altText: string | null; width: number; height: number } | null;
};

/** Título, descrição e foto das coleções da Shopify, por handle. */
export async function colecoesDaShopify(): Promise<Record<string, Partial<Colecao>>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogo");

  const dados = await storefront<{ collections: { nodes: ColecaoShopify[] } }>(`
    query Colecoes {
      collections(first: 100) {
        nodes { handle title description image { url altText width height } }
      }
    }`);
  return Object.fromEntries(
    dados.collections.nodes.map((c) => [
      c.handle,
      {
        titulo: c.title,
        descricao: c.description || undefined,
        imagem: c.image
          ? { src: c.image.url, alt: c.image.altText || c.title, width: c.image.width, height: c.image.height }
          : undefined,
      },
    ]),
  );
}
