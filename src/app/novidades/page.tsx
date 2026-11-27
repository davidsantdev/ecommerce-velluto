import type { Metadata } from "next";

import { FilteredGrid } from "@/components/filtered-grid";
import { InfoPage } from "@/components/info-page";
import { novidades } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Novidades",
  description: "As peças que acabaram de chegar na VELLUTO.",
};

export default async function NovidadesPage() {
  const produtos = await novidades(60);
  return (
    <InfoPage script="acabou de" title="chegar" intro="As peças mais novas da loja." wide>
      <FilteredGrid produtos={produtos} />
    </InfoPage>
  );
}
