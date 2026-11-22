import type { Metadata } from "next";

import { ButtonLink } from "@/components/button-link";
import { InfoPage } from "@/components/info-page";
import { contact } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre a VELLUTO",
  description:
    "VELLUTO é veludo em italiano: macio, elegante e cheio de presença. Lingerie, sleepwear e swimwear delicados nos detalhes, de Novo Repartimento para o Brasil.",
};

export default function SobrePage() {
  return (
    <InfoPage script="sobre a" title="velluto" intro="delicada nos detalhes.">
      <div className="texto-velluto">
        <p>
          <strong>Velluto</strong> é veludo em italiano: macio, elegante e cheio de presença. É assim que a gente quer
          que você se sinta.
        </p>
        <p>
          Rendas, bordados, cetim e laços: cada peça tem aquele detalhe que faz o look começar por dentro, do dia a dia
          ao grande dia. Escolhemos peça por peça pensando no caimento, no conforto e em como ela vai fazer você se
          sentir.
        </p>
        <p>
          Nascemos em {contact.city}, no {contact.state}, atendendo pelo WhatsApp e pelo Instagram. Agora a VELLUTO chega
          ao Brasil inteiro, com o mesmo cuidado de sempre: ajuda para escolher o tamanho, prazo de entrega claro e troca
          sem complicação.
        </p>
        <h2>O que você pode esperar da gente</h2>
        <ul>
          <li>Peças escolhidas com carinho, com foto real e descrição honesta.</li>
          <li>Guia de medidas em cada peça e ajuda de verdade quando bater a dúvida.</li>
          <li>Prazo de entrega mostrado antes de comprar, principalmente quando tem data marcada.</li>
          <li>Nada de pressa falsa: sem contador inventado e sem “últimas unidades” que não são.</li>
        </ul>
        <p className="font-serif text-2xl text-wine-700 italic">mova-se como se tudo fosse dar certo, porque vai.</p>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/colecoes/lingerie">ver as peças</ButtonLink>
        <ButtonLink href={contact.instagramUrl} variant="outline-wine">
          {contact.instagramHandle}
        </ButtonLink>
      </div>
    </InfoPage>
  );
}
