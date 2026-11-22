import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";

import { SearchIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { SectionTitle } from "@/components/section-title";
import { pesquisar } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Buscar",
  robots: { index: false },
};

export default function SearchPage({ searchParams }: PageProps<"/busca">) {
  const termo = searchParams.then((s) => (typeof s.q === "string" ? s.q : ""));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 md:px-6 md:pt-16">
      <h1 className="sr-only">Buscar peças</h1>
      <SectionTitle script="o que você" title="procura?" />
      <Suspense fallback={<SearchField />}>
        {termo.then((q) => (
          <>
            <SearchField value={q} />
            <Results termo={q} />
          </>
        ))}
      </Suspense>
    </div>
  );
}

function SearchField({ value = "" }: { value?: string }) {
  return (
    <Form action="/busca" role="search" className="mx-auto mt-10 flex max-w-xl items-center gap-2">
      <label htmlFor="q" className="sr-only">
        Buscar peças
      </label>
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-wine-700" />
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={value}
          placeholder="camisola, renda, noiva…"
          className="h-12 w-full rounded-full border border-wine-900/20 bg-ivory pr-4 pl-12 text-base outline-none placeholder:text-ink/40 focus:border-wine-700"
        />
      </div>
      <button
        type="submit"
        className="glint-sweep h-12 rounded-full bg-wine-700 px-6 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-ivory hover:bg-wine-600"
      >
        buscar
      </button>
    </Form>
  );
}

async function Results({ termo }: { termo: string }) {
  if (!termo.trim()) return null;
  const produtos = await pesquisar(termo);

  if (produtos.length === 0) {
    return (
      <p className="py-20 text-center font-serif text-2xl text-wine-800 italic">
        não achamos nada para “{termo}”. tente outra palavra.
      </p>
    );
  }

  return (
    <>
      <p className="mt-10 text-center text-[0.66rem] uppercase tracking-[0.22em] text-ink/60">
        {produtos.length} {produtos.length === 1 ? "resultado" : "resultados"} para “{termo}”
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-14">
        {produtos.map((p, i) => (
          <ProductCard key={p.handle} produto={p} delay={(i % 3) * 130} />
        ))}
      </ul>
    </>
  );
}
