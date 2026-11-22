import type { ImagemSimples, Produto } from "./tipos";

/** Primeira foto da peça como endereço simples (serve no servidor e no navegador). */
export function imagemDoProduto(produto: Produto, indice = 0): ImagemSimples | undefined {
  const img = produto.imagens[indice];
  if (!img) return undefined;
  if (typeof img.src === "string") return { src: img.src, width: img.width, height: img.height, alt: img.alt };
  return { src: img.src.src, width: img.src.width, height: img.src.height, alt: img.alt };
}
