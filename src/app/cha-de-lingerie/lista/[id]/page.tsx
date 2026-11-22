import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { Emblem } from "@/components/emblem";
import { produtosPorHandle } from "@/lib/catalogo";
import { buscarLista, publica } from "@/lib/servidor/listas";
import { ListaPublicaView } from "./lista-publica";

export async function generateMetadata({ params }: PageProps<"/cha-de-lingerie/lista/[id]">): Promise<Metadata> {
  const { id } = await params;
  const lista = await buscarLista(id).catch(() => null);
  const titulo = lista ? `Chá de lingerie da ${lista.noiva}` : "Lista do chá de lingerie";
  return {
    title: titulo,
    description: "Escolha um presente da lista, já no tamanho certo. A lista mostra o que já foi presenteado.",
    robots: { index: false },
    openGraph: { title: titulo },
  };
}

export default function ListaPage({ params }: PageProps<"/cha-de-lingerie/lista/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Emblem draw className="h-28 text-gold-600" />
        </div>
      }
    >
      {params.then(({ id }) => (
        <Conteudo id={id} />
      ))}
    </Suspense>
  );
}

async function Conteudo({ id }: { id: string }) {
  await connection();
  const lista = await buscarLista(id);
  if (!lista) notFound();
  const dados = publica(lista);
  const produtos = await produtosPorHandle([...new Set(dados.itens.map((i) => i.handle))]);
  return <ListaPublicaView lista={dados} produtos={produtos} />;
}
