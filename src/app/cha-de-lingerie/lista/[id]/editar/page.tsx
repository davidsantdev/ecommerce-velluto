import type { Metadata } from "next";
import { Suspense } from "react";

import { InfoPage } from "@/components/info-page";
import { listarProdutos, produtosDaColecao } from "@/lib/catalogo";
import { EditarLista } from "./editar-lista";

export const metadata: Metadata = {
  title: "Editar lista do chá",
  robots: { index: false },
};

export default async function EditarListaPage({ params }: PageProps<"/cha-de-lingerie/lista/[id]/editar">) {
  const [todos, doCha] = await Promise.all([listarProdutos(), produtosDaColecao("cha-de-lingerie")]);
  const ordem = new Set(doCha.map((p) => p.handle));
  const produtos = todos
    .filter((p) => !p.adulto)
    .sort((a, b) => Number(ordem.has(b.handle)) - Number(ordem.has(a.handle)));

  return (
    <InfoPage script="minha lista do" title="chá" intro="Escolha as peças e mande o link para as convidadas." wide>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-3xl bg-cream/60" />}>
        {params.then(({ id }) => (
          <EditarLista id={id} produtos={produtos} />
        ))}
      </Suspense>
    </InfoPage>
  );
}
