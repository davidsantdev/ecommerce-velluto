import type { Metadata } from "next";

import { CategoriesBrowser } from "@/components/categories-browser";
import { InfoPage } from "@/components/info-page";
import { departamentos, listarColecoes } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Categorias",
  description: "Todas as seções da VELLUTO: conjuntos, sutiãs, bodies, camisolas, pijamas, robes, moda praia e mais.",
};

export default async function CategoriasPage() {
  const [deps, ocasioes] = await Promise.all([departamentos(), listarColecoes("ocasiao")]);

  return (
    <InfoPage script="todas as" title="categorias" intro="Escolha a categoria e depois a seção." wide>
      <CategoriesBrowser departamentos={deps} ocasioes={ocasioes} />
    </InfoPage>
  );
}
