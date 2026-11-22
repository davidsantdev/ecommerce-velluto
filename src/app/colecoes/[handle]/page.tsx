import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarColecao, listarColecoes, produtosDaColecao } from "@/lib/catalogo";
import { VitrineFiltrada } from "@/components/vitrine-filtrada";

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
    description: colecao.descricao,
    robots: colecao.adulto ? { index: false } : undefined,
  };
}

export default async function PaginaColecao({ params }: PageProps<"/colecoes/[handle]">) {
  const { handle } = await params;
  const colecao = await buscarColecao(handle);
  if (!colecao) notFound();
  const produtos = await produtosDaColecao(handle);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <nav aria-label="Caminho" className="text-xs text-suave">
        <Link href="/" className="hover:text-vinho">
          Início
        </Link>{" "}
        / <span>{colecao.titulo}</span>
      </nav>
      <h1 className="mt-3 font-serif text-4xl">{colecao.titulo}</h1>
      <p className="mt-2 max-w-xl text-suave">{colecao.descricao}</p>
      {colecao.adulto && (
        <p className="mt-4 border-l-2 border-vinho bg-white/60 px-3 py-2 text-sm">
          Esta seção tem produtos para maiores de 18 anos.
        </p>
      )}
      <VitrineFiltrada produtos={produtos} />
    </div>
  );
}
