import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarColecao, buscarProduto, listarProdutos, pecasDoModelo, relacionados } from "@/lib/catalogo";
import { formatarPreco } from "@/lib/format";
import { ProdutoCard } from "@/components/produto-card";
import { EscolhaVariante } from "@/components/escolha-variante";
import { SeloOrigem } from "@/components/selo-origem";

export async function generateStaticParams() {
  const produtos = await listarProdutos();
  return produtos.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: PageProps<"/produtos/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const produto = await buscarProduto(handle);
  if (!produto) return {};
  return {
    title: produto.titulo,
    description: produto.descricao,
    robots: produto.adulto ? { index: false } : undefined,
  };
}

export default async function PaginaProduto({ params }: PageProps<"/produtos/[handle]">) {
  const { handle } = await params;
  const produto = await buscarProduto(handle);
  if (!produto) notFound();

  const [colecao, mesmoModelo, parecidos] = await Promise.all([
    buscarColecao(produto.colecoes[0]),
    pecasDoModelo(produto),
    relacionados(produto),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <nav aria-label="Caminho" className="text-xs text-suave">
        <Link href="/" className="hover:text-vinho">
          Início
        </Link>
        {colecao && (
          <>
            {" / "}
            <Link href={`/colecoes/${colecao.handle}`} className="hover:text-vinho">
              {colecao.titulo}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-12">
        <EscolhaVariante
          produto={produto}
          topo={
            <div className="space-y-3">
              <h1 className="font-serif text-3xl leading-tight md:text-4xl">{produto.titulo}</h1>
              <p className="text-xl">{formatarPreco(produto.preco)}</p>
              <SeloOrigem produto={produto} />
            </div>
          }
        >
          <div className="space-y-4 border-t border-linha pt-6">
            <p className="text-suave">{produto.descricao}</p>
            <ul className="list-inside list-disc space-y-1 text-sm text-suave">
              {produto.detalhes.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </EscolhaVariante>
      </div>

      {mesmoModelo.length > 0 && (
        <section className="mt-14">
          <h2 className="font-serif text-2xl">Complete o conjunto</h2>
          <p className="mt-1 text-sm text-suave">Vendidas separadas, para você escolher um tamanho em cima e outro embaixo.</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {mesmoModelo.map((p) => (
              <li key={p.handle}>
                <ProdutoCard produto={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {parecidos.length > 0 && (
        <section className="mt-14">
          <h2 className="font-serif text-2xl">Você também pode gostar</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {parecidos.map((p) => (
              <li key={p.handle}>
                <ProdutoCard produto={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
