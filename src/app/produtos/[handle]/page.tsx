import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OriginBadge } from "@/components/origin-badge";
import { Divider, Sparkle } from "@/components/ornaments";
import { ProductCard } from "@/components/product-card";
import { SectionTitle } from "@/components/section-title";
import { VariantPicker } from "@/components/variant-picker";
import { buscarColecao, buscarProduto, listarProdutos, pecasDoModelo, relacionados } from "@/lib/catalogo";
import { formatarPreco } from "@/lib/format";
import { imagensAbsolutas, jsonLdProduto, scriptJsonLd } from "@/lib/seo";

export async function generateStaticParams() {
  const produtos = await listarProdutos();
  // Loja ainda sem produtos: o Next exige ao menos um exemplo (a página responde "não encontrada").
  return produtos.length ? produtos.map((p) => ({ handle: p.handle })) : [{ handle: "__sem-produtos" }];
}

export async function generateMetadata({ params }: PageProps<"/produtos/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const produto = await buscarProduto(handle);
  if (!produto) return {};
  return {
    title: produto.titulo,
    description: produto.descricao,
    robots: produto.adulto ? { index: false } : undefined,
    alternates: { canonical: `/produtos/${produto.handle}` },
    openGraph: produto.adulto ? undefined : { images: imagensAbsolutas(produto).slice(0, 1) },
  };
}

export default async function ProductPage({ params }: PageProps<"/produtos/[handle]">) {
  const { handle } = await params;
  const produto = await buscarProduto(handle);
  if (!produto) notFound();

  const [colecao, mesmoModelo, parecidos] = await Promise.all([
    buscarColecao(produto.colecoes[0]),
    pecasDoModelo(produto),
    relacionados(produto),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 md:px-6 md:pt-10">
      {!produto.adulto && (
        <script type="application/ld+json" dangerouslySetInnerHTML={scriptJsonLd(jsonLdProduto(produto))} />
      )}
      <nav aria-label="Caminho" className="text-[0.6rem] uppercase tracking-[0.3em] text-ink/60">
        <Link href="/" className="hover:text-wine-700">
          início
        </Link>
        {colecao && (
          <>
            <span className="mx-2 text-gold-600">•</span>
            <Link href={`/colecoes/${colecao.handle}`} className="hover:text-wine-700">
              {colecao.titulo.toLowerCase()}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-5 grid gap-8 md:grid-cols-2 md:gap-12">
        <VariantPicker
          produto={produto}
          top={
            <div>
              <h1 className="font-serif text-4xl leading-tight text-wine-800 md:text-5xl">{produto.titulo}</h1>
              <p className="mt-2 text-xl text-ink">{formatarPreco(produto.preco)}</p>
              <div className="mt-5">
                <OriginBadge produto={produto} />
              </div>
            </div>
          }
        >
          <div className="border-t border-wine-900/10 pt-7">
            <Divider className="text-gold-600" />
            <p className="mt-5 font-serif text-xl leading-relaxed text-ink/85 italic">{produto.descricao}</p>
            <ul className="mt-5 space-y-2 text-sm text-ink/75">
              {produto.detalhes.map((d) => (
                <li key={d} className="flex items-center gap-2.5">
                  <Sparkle className="size-2.5 shrink-0 text-gold-600" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </VariantPicker>
      </div>

      {mesmoModelo.length > 0 && (
        <section aria-labelledby="conjunto-titulo" className="mt-20 md:mt-28">
          <SectionTitle id="conjunto-titulo" script="complete o" title="conjunto" />
          <p className="mx-auto mt-5 max-w-md text-center text-sm leading-relaxed text-ink/70">
            vendidas separadas, para você escolher um tamanho em cima e outro embaixo.
          </p>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8">
            {mesmoModelo.map((p, i) => (
              <ProductCard key={p.handle} produto={p} delay={i * 130} />
            ))}
          </ul>
        </section>
      )}

      {parecidos.length > 0 && (
        <section aria-labelledby="parecidos-titulo" className="mt-20 md:mt-28">
          <SectionTitle id="parecidos-titulo" script="você também" title="vai amar" />
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-14 md:grid-cols-4 md:gap-x-8">
            {parecidos.map((p, i) => (
              <ProductCard key={p.handle} produto={p} delay={(i % 4) * 110} sizes="(min-width: 768px) 22vw, 50vw" />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
