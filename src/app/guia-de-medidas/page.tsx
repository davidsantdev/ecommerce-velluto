import type { Metadata } from "next";

import { InfoPage } from "@/components/info-page";
import { SizeGuide } from "@/components/size-guide";

export const metadata: Metadata = {
  title: "Guia de medidas",
  description:
    "Descubra seu tamanho de sutiã, calcinha, conjuntos e sleepwear: tabela de medidas, como medir e calculadora de tamanho.",
};

export default function GuiaDeMedidasPage() {
  return (
    <InfoPage
      script="guia de"
      title="medidas"
      intro="Errar o tamanho é o que mais faz trocar. Dois minutinhos com a fita métrica resolvem."
    >
      <div className="rounded-3xl bg-ivory p-1 md:p-2">
        <SizeGuide />
      </div>
      <p className="mt-8 text-center text-xs leading-relaxed text-ink/60">
        Os tamanhos podem variar um pouco de modelo para modelo. Quando uma peça veste diferente, avisamos na página dela.
      </p>
    </InfoPage>
  );
}
