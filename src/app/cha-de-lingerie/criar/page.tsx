import type { Metadata } from "next";

import { InfoPage } from "@/components/info-page";
import { CriarLista } from "./criar-lista";

export const metadata: Metadata = {
  title: "Criar lista do chá de lingerie",
  robots: { index: false },
};

export default function CriarListaPage() {
  return (
    <InfoPage script="criar minha" title="lista" intro="Primeiro, conta um pouquinho do seu chá.">
      <CriarLista />
    </InfoPage>
  );
}
