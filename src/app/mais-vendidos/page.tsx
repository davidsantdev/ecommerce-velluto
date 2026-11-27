import type { Metadata } from "next";

import { FilteredGrid } from "@/components/filtered-grid";
import { InfoPage } from "@/components/info-page";
import { maisVendidos } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Mais vendidos",
  description: "As peças que as clientes da VELLUTO mais levam.",
};

export default async function MaisVendidosPage() {
  const produtos = await maisVendidos(60);
  return (
    <InfoPage script="os mais" title="vendidos" intro="As peças que as clientes mais levam." wide>
      <FilteredGrid produtos={produtos} />
    </InfoPage>
  );
}
