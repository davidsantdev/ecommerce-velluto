import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink } from "@/components/button-link";
import { WhatsAppIcon } from "@/components/icons";
import { InfoPage } from "@/components/info-page";
import { loja } from "@/lib/loja";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Trocas e devoluções",
  description:
    "Como trocar o tamanho ou devolver uma peça da VELLUTO: prazos, condições de higiene e o passo a passo, sem complicação.",
};

export default function TrocasPage() {
  const { prazoDias, primeiraTrocaGratis } = loja.trocas;
  return (
    <InfoPage script="trocas e" title="devoluções" intro="Comprar pela internet tem que ser tranquilo. Aqui está tudo, sem letra miúda.">
      <div className="texto-velluto">
        <h2>Mudou de ideia?</h2>
        <p>
          Você tem <strong>7 dias corridos depois de receber</strong> para desistir da compra, sem precisar explicar o
          motivo. É um direito seu (artigo 49 do Código de Defesa do Consumidor). Devolvemos o valor que você pagou,
          incluindo o frete.
        </p>

        <h2>Não serviu?</h2>
        <p>
          Você pode trocar por outro tamanho em até <strong>{prazoDias} dias depois de receber</strong>, conforme a
          disponibilidade. Se o tamanho que você quer tiver esgotado, você escolhe outra peça ou recebe o valor de volta.
        </p>
        {primeiraTrocaGratis === true && (
          <p>
            <strong>A primeira troca de tamanho é por nossa conta:</strong> você não paga o frete de ida nem o de volta.
          </p>
        )}
        {primeiraTrocaGratis === null && <p>As condições do frete da troca a gente combina com você pelo WhatsApp.</p>}

        <h2>Cuidados de higiene</h2>
        <p>
          Lingerie é uma peça íntima, então ela só pode voltar se estiver como chegou até você. Isso protege você e todas
          as nossas clientes.
        </p>
        <ul>
          <li>sem uso e sem lavar;</li>
          <li>com a etiqueta presa;</li>
          <li>
            com o <strong>adesivo ou forro de proteção intacto</strong> (calcinhas, bodies, biquínis e maiôs);
          </li>
          <li>de preferência na embalagem original.</li>
        </ul>
        <p>Pode provar à vontade por cima da roupa íntima, com o adesivo de proteção no lugar.</p>

        <h2>Chegou com defeito?</h2>
        <p>
          Avise a gente em até <strong>90 dias depois de receber</strong> e resolvemos: troca pela mesma peça, por outra
          ou devolução do valor. Nesse caso, o frete é sempre por nossa conta.
        </p>

        <h2>Como pedir</h2>
        <ol>
          <li>
            Fale com a gente pelo WhatsApp ou pela <Link href="/conta#trocar">Minha conta</Link>, com o número do pedido e
            o que você quer fazer.
          </li>
          <li>A gente responde com as instruções de envio.</li>
          <li>Recebemos e conferimos a peça.</li>
          <li>
            Mandamos a peça nova ou devolvemos o dinheiro no mesmo meio de pagamento (no cartão, o estorno aparece na
            fatura conforme o prazo do banco).
          </li>
        </ol>
        <p>
          Comprou para presente? A pessoa que ganhou pode trocar o tamanho também: é só falar com a gente com o nome de
          quem comprou.
        </p>
      </div>
      <div className="mt-10 flex justify-center">
        <ButtonLink href={whatsappLink("Oi! Quero trocar ou devolver uma peça do meu pedido.")}>
          <WhatsAppIcon className="size-4" />
          pedir troca pelo WhatsApp
        </ButtonLink>
      </div>
    </InfoPage>
  );
}
