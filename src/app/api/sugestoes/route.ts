// Sugestões para a sacola: primeiro as peças do mesmo modelo ("complete o conjunto"),
// depois uma peça que ajude a chegar no frete grátis.
import { listarProdutos, type Produto } from "@/lib/catalogo";
import { imagemDoProduto } from "@/lib/catalogo/imagem";

export type Sugestao = {
  handle: string;
  titulo: string;
  preco: number;
  imagem?: ReturnType<typeof imagemDoProduto>;
  motivo: "conjunto" | "frete";
};

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const modelos = (params.get("modelos") ?? "").split(",").filter(Boolean).slice(0, 6);
  const excluir = new Set((params.get("excluir") ?? "").split(",").filter(Boolean));
  const falta = Number(params.get("falta")) || 0;

  const produtos = (await listarProdutos()).filter(
    (p) => !p.adulto && !excluir.has(p.handle) && p.variantes.some((v) => v.disponivel),
  );
  const escolhidos: { produto: Produto; motivo: Sugestao["motivo"] }[] = produtos
    .filter((p) => p.modelo && modelos.includes(p.modelo))
    .slice(0, 2)
    .map((produto) => ({ produto, motivo: "conjunto" }));

  if (falta > 0 && escolhidos.length < 3) {
    const ajuda = produtos
      .filter((p) => p.preco >= falta && !escolhidos.some((e) => e.produto.handle === p.handle))
      .sort((a, b) => a.preco - b.preco)[0];
    if (ajuda) escolhidos.push({ produto: ajuda, motivo: "frete" });
  }

  const resposta: Sugestao[] = escolhidos.map(({ produto, motivo }) => ({
    handle: produto.handle,
    titulo: produto.titulo,
    preco: produto.preco,
    imagem: imagemDoProduto(produto),
    motivo,
  }));
  return Response.json(resposta);
}
