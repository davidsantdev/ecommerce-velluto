// Ponto único de acesso ao catálogo. As páginas só falam com este arquivo.
// Quando a Shopify estiver ligada, estas funções passam a buscar na Storefront API.
import { colecoesDemo, produtosDemo } from "./demo";
import type { Colecao, Produto } from "./tipos";

export type { Colecao, Produto } from "./tipos";

export async function listarColecoes(grupo?: Colecao["grupo"]) {
  return grupo ? colecoesDemo.filter((c) => c.grupo === grupo) : colecoesDemo;
}

export async function buscarColecao(handle: string) {
  return colecoesDemo.find((c) => c.handle === handle) ?? null;
}

export async function listarProdutos() {
  return produtosDemo;
}

export async function produtosDaColecao(handle: string) {
  return produtosDemo.filter((p) => p.colecoes.includes(handle));
}

export async function buscarProduto(handle: string) {
  return produtosDemo.find((p) => p.handle === handle) ?? null;
}

/** Mais vendidos para a página inicial (nunca inclui produtos +18). */
export async function maisVendidos(limite = 6) {
  return produtosDemo.filter((p) => p.maisVendido && !p.adulto).slice(0, limite);
}

/** Outras peças do mesmo modelo (ex.: a calcinha do sutiã). */
export async function pecasDoModelo(produto: Produto) {
  if (!produto.modelo) return [];
  return produtosDemo.filter((p) => p.modelo === produto.modelo && p.handle !== produto.handle);
}

export async function relacionados(produto: Produto, limite = 4) {
  return produtosDemo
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
  const t = normalizar(termo.trim());
  if (!t) return [];
  return produtosDemo.filter((p) =>
    !p.adulto &&
    normalizar(
      [p.titulo, p.descricao, p.tipo, ...p.cores.map((c) => c.nome), ...p.colecoes].join(" "),
    ).includes(t),
  );
}

export { nomesTipo } from "./nomes";
