// Ponto único de acesso ao catálogo. As páginas só falam com este arquivo.
// Sem a Shopify configurada, usa o catálogo de demonstração; com ela, os produtos reais.
import { colecoesDaShopify, produtosDaShopify } from "@/lib/shopify/catalogo";
import { shopifyAtivo } from "@/lib/shopify/storefront";
import { colecoesDemo, produtosDemo } from "./demo";
import { secoesDe, type Secao } from "./secoes";
import type { Colecao, Imagem, Produto } from "./tipos";

export type { Colecao, Produto } from "./tipos";
export { nomesTipo } from "./nomes";

// Categorias que juntam as peças pelo tipo (Pijamas, Camisolas...).
const PELO_TIPO = colecoesDemo.filter((c) => c.tipos && !c.oculta);

/**
 * Põe a peça nas categorias do seu tipo, antes das coleções da Shopify (a primeira é a do caminho
 * "início • pijamas" na página do produto). Peça de categoria +18 vira +18.
 */
function comCategorias(produto: Produto): Produto {
  const categorias = PELO_TIPO.filter((c) => c.tipos!.includes(produto.tipo));
  if (categorias.length === 0) return produto;
  return {
    ...produto,
    colecoes: [...new Set([...categorias.map((c) => c.handle), ...produto.colecoes])],
    adulto: produto.adulto || categorias.some((c) => c.adulto),
  };
}

async function todosProdutos(): Promise<Produto[]> {
  if (!shopifyAtivo) return produtosDemo.map(comCategorias);
  try {
    return (await produtosDaShopify()).map(comCategorias);
  } catch (erro) {
    console.error("[catalogo] falha ao ler a Shopify:", erro);
    return [];
  }
}

/** Coleções do site (menu e ocasiões). Com a Shopify, texto e foto vêm de lá. */
async function todasColecoes(): Promise<Colecao[]> {
  if (!shopifyAtivo) return colecoesDemo;
  let daLoja: Record<string, Partial<Colecao>> = {};
  try {
    daLoja = await colecoesDaShopify();
  } catch (erro) {
    console.error("[catalogo] falha ao ler coleções da Shopify:", erro);
  }
  const conhecidas = colecoesDemo.map((c) => {
    const loja = daLoja[c.handle];
    return loja ? { ...c, descricao: loja.descricao ?? c.descricao, imagem: loja.imagem ?? c.imagem } : c;
  });
  const extras = Object.entries(daLoja)
    .filter(([handle]) => !colecoesDemo.some((c) => c.handle === handle))
    .map(
      ([handle, c]): Colecao => ({
        handle,
        titulo: c.titulo ?? handle,
        script: "coleção",
        curto: (c.titulo ?? handle).toLowerCase(),
        descricao: c.descricao ?? "",
        grupo: "categoria",
        imagem: c.imagem,
        oculta: true,
      }),
    );
  return [...conhecidas, ...extras];
}

export async function listarColecoes(grupo?: Colecao["grupo"]) {
  const colecoes = (await todasColecoes()).filter((c) => !c.oculta);
  return grupo ? colecoes.filter((c) => c.grupo === grupo) : colecoes;
}

export async function buscarColecao(handle: string) {
  return (await todasColecoes()).find((c) => c.handle === handle) ?? null;
}

export async function listarProdutos() {
  return todosProdutos();
}

export async function produtosDaColecao(handle: string) {
  return (await todosProdutos()).filter((p) => p.colecoes.includes(handle));
}

export async function buscarProduto(handle: string) {
  return (await todosProdutos()).find((p) => p.handle === handle) ?? null;
}

export type Departamento = { colecao: Colecao; secoes: Secao[]; total: number };

/**
 * Categorias com as suas seções (Lingerie > Conjuntos, Sutiãs...), para a página de categorias e a
 * página inicial. Fica de fora o que é +18.
 */
export async function departamentos(): Promise<Departamento[]> {
  const [categorias, produtos] = await Promise.all([listarColecoes("categoria"), todosProdutos()]);
  const livres = produtos.filter((p) => !p.adulto);
  return categorias
    .filter((c) => !c.adulto)
    .map((colecao) => {
      const daColecao = livres.filter((p) => p.colecoes.includes(colecao.handle));
      return { colecao, secoes: secoesDe(daColecao), total: daColecao.length };
    });
}

export type Atalho = { href: string; titulo: string; imagem?: Imagem };

/**
 * Círculos da página inicial: primeiro as seções (Conjuntos, Sutiãs...), depois as categorias que não
 * saem de um tipo de peça (Personalizados) e as ocasiões. Seções e categorias só aparecem quando têm
 * peça. Nada +18.
 */
export async function atalhosDaInicio(): Promise<Atalho[]> {
  const [deps, ocasioes, produtos] = await Promise.all([
    departamentos(),
    listarColecoes("ocasiao"),
    todosProdutos(),
  ]);
  const livres = produtos.filter((p) => !p.adulto);
  const fotoDa = (c: Colecao) =>
    c.imagem ?? livres.find((p) => p.colecoes.includes(c.handle) && p.imagens[0])?.imagens[0];

  const atalhos: Atalho[] = [];
  const tipos = new Set<string>();
  for (const d of deps) {
    for (const s of d.secoes) {
      if (tipos.has(s.tipo)) continue;
      tipos.add(s.tipo);
      atalhos.push({ href: `/colecoes/${d.colecao.handle}?secao=${s.tipo}`, titulo: s.titulo, imagem: s.imagem });
    }
  }
  const avulsas = deps.filter((d) => !d.colecao.tipos && d.total > 0).map((d) => d.colecao);
  for (const c of [...avulsas, ...ocasioes]) {
    atalhos.push({ href: `/colecoes/${c.handle}`, titulo: c.titulo, imagem: fotoDa(c) });
  }
  return atalhos;
}

/** Peças mais novas (pela data de cadastro na Shopify). Sem data, as marcadas como "novidade" vêm antes. */
export async function novidades(limite = 12) {
  const produtos = (await todosProdutos()).filter((p) => !p.adulto);
  const ordenados = produtos.some((p) => p.criadoEm)
    ? [...produtos].sort((a, b) => (b.criadoEm ?? "").localeCompare(a.criadoEm ?? ""))
    : [...produtos].sort((a, b) => Number(b.selo === "novidade") - Number(a.selo === "novidade"));
  return ordenados.slice(0, limite);
}

/** Mais vendidos para a página inicial (nunca inclui produtos +18). */
export async function maisVendidos(limite = 6) {
  const produtos = (await todosProdutos()).filter((p) => !p.adulto);
  const marcados = produtos.filter((p) => p.maisVendido);
  return (marcados.length >= 3 ? marcados : produtos).slice(0, limite);
}

/** Outras peças do mesmo modelo (ex.: a calcinha do sutiã). */
export async function pecasDoModelo(produto: Produto) {
  if (!produto.modelo) return [];
  return (await todosProdutos()).filter((p) => p.modelo === produto.modelo && p.handle !== produto.handle);
}

export async function relacionados(produto: Produto, limite = 4) {
  return (await todosProdutos())
    .filter(
      (p) =>
        p.handle !== produto.handle &&
        !!p.adulto === !!produto.adulto &&
        p.colecoes.some((c) => produto.colecoes.includes(c)),
    )
    .slice(0, limite);
}

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Busca por nome, descrição, tipo, cor ou coleção (sem produtos +18). */
export async function pesquisar(termo: string) {
  const palavras = normalizar(termo).split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return [];
  return (await todosProdutos()).filter((p) => {
    if (p.adulto) return false;
    const texto = normalizar([p.titulo, p.descricao, p.tipo, ...p.cores.map((c) => c.nome), ...p.colecoes].join(" "));
    return palavras.every((palavra) => texto.includes(palavra));
  });
}

/** Produtos por handle (favoritos, listas), na ordem pedida. */
export async function produtosPorHandle(handles: string[]) {
  const produtos = await todosProdutos();
  return handles.map((h) => produtos.find((p) => p.handle === h)).filter((p): p is Produto => Boolean(p));
}
