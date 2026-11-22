import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CollectionHero } from "@/components/collection-hero";
import { FilteredGrid } from "@/components/filtered-grid";
import { buscarColecao, listarColecoes, produtosDaColecao } from "@/lib/catalogo";

export async function generateStaticParams() {
  const colecoes = await listarColecoes();
  return colecoes.map((c) => ({ handle: c.handle }));
}

export async function generateMetadata({ params }: PageProps<"/colecoes/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const colecao = await buscarColecao(handle);
  if (!colecao) return {};
  return {
    title: colecao.titulo,
    description: `${colecao.titulo}: ${colecao.descricao}`,
    robots: colecao.adulto ? { index: false } : undefined,
  };
}

export default async function CollectionPage({ params }: PageProps<"/colecoes/[handle]">) {
  const { handle } = await params;
  const colecao = await buscarColecao(handle);
  if (!colecao) notFound();
  const produtos = await produtosDaColecao(handle);

  return (
    <>
      <CollectionHero colecao={colecao} />
      <div className="mx-auto max-w-6xl px-4 pt-6 md:px-6 md:pt-10">
        {colecao.adulto && (
          <p className="mb-6 rounded-2xl border border-wine-900/10 bg-cream/60 px-4 py-3 text-sm text-ink/80">
            Esta seção tem produtos para maiores de 18 anos.
          </p>
        )}
        <FilteredGrid produtos={produtos} />
      </div>
    </>
  );
}
