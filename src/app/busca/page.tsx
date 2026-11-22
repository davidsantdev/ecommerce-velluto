import type { Metadata } from "next";
import { Suspense } from "react";
import Form from "next/form";
import { pesquisar } from "@/lib/catalogo";
import { ProdutoCard } from "@/components/produto-card";

export const metadata: Metadata = {
  title: "Buscar",
  robots: { index: false },
};

export default function PaginaBusca({ searchParams }: PageProps<"/busca">) {
  const termo = searchParams.then((s) => (typeof s.q === "string" ? s.q : ""));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="font-serif text-4xl">Buscar</h1>
      <Suspense fallback={<CampoBusca />}>
        {termo.then((q) => (
          <>
            <CampoBusca valor={q} />
            <Resultados termo={q} />
          </>
        ))}
      </Suspense>
    </div>
  );
}

function CampoBusca({ valor = "" }: { valor?: string }) {
  return (
    <Form action="/busca" className="mt-5 flex gap-2" role="search">
      <label htmlFor="q" className="sr-only">
        O que você procura?
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={valor}
        placeholder="Ex.: camisola, renda, noiva"
        className="h-12 flex-1 border border-tinta/25 bg-white/70 px-4 text-base outline-none focus:border-vinho"
      />
      <button type="submit" className="h-12 bg-vinho px-6 text-sm tracking-widest text-creme uppercase">
        Buscar
      </button>
    </Form>
  );
}

async function Resultados({ termo }: { termo: string }) {
  if (!termo.trim()) return null;
  const produtos = (await pesquisar(termo)).filter((p) => !p.adulto);
  if (produtos.length === 0) {
    return <p className="py-16 text-center text-suave">Não achamos nada para “{termo}”. Tente outra palavra.</p>;
  }
  return (
    <>
      <p className="mt-6 text-sm text-suave">
        {produtos.length} {produtos.length === 1 ? "resultado" : "resultados"} para “{termo}”
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
        {produtos.map((p) => (
          <li key={p.handle}>
            <ProdutoCard produto={p} />
          </li>
        ))}
      </ul>
    </>
  );
}
