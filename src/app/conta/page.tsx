import type { Metadata } from "next";

import { InfoPage } from "@/components/info-page";
import { MinhaConta } from "./minha-conta";

export const metadata: Metadata = {
  title: "Minha conta",
  robots: { index: false },
};

export default function ContaPage() {
  return (
    <InfoPage script="minha" title="conta" intro="Seus pedidos, seus tamanhos, seus favoritos e suas listas." wide>
      <MinhaConta contaShopifyUrl={process.env.NEXT_PUBLIC_SHOPIFY_ACCOUNT_URL} />
    </InfoPage>
  );
}
