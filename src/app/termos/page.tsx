import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/info-page";
import { loja } from "@/lib/loja";
import { contact, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: "As regras de compra e de uso do site da VELLUTO.",
};

export default function TermosPage() {
  const { empresa } = loja;
  return (
    <InfoPage script="termos" title="de uso" intro="As regras da casa, curtas e claras.">
      <div className="texto-velluto">
        <p className="text-sm text-ink/60">Atualizados em novembro de 2026.</p>
        <p>
          Este site é da {site.marca} ({empresa.nome}
          {empresa.documento ? `, ${empresa.documento}` : ""}), de {contact.city} ({contact.state}). Ao comprar aqui, você
          concorda com estes termos, que seguem o Código de Defesa do Consumidor.
        </p>

        <h2>Peças, fotos e preços</h2>
        <ul>
          <li>Fazemos o possível para as fotos mostrarem a cor real, mas a tela do aparelho pode mudar um pouco o tom.</li>
          <li>Os preços e o estoque podem mudar sem aviso. Vale o preço do momento em que você finaliza a compra.</li>
          <li>Se acontecer um erro evidente de preço ou de estoque, avisamos você e devolvemos o valor pago.</li>
        </ul>

        <h2>Pedido e pagamento</h2>
        <p>
          O pedido é confirmado quando o pagamento é aprovado. Pagamentos que não forem concluídos no prazo (por exemplo,
          um Pix que expirou) cancelam o pedido automaticamente, e as peças voltam para o estoque.
        </p>

        <h2>Entrega</h2>
        <p>
          Os prazos estão em <Link href="/entregas-e-prazos">entregas e prazos</Link>. Eles são estimativas em dias úteis
          e contam a partir da confirmação do pagamento.
        </p>

        <h2>Trocas e devoluções</h2>
        <p>
          Seguem a nossa <Link href="/trocas-e-devolucoes">política de trocas e devoluções</Link>, que respeita o seu
          direito de desistir em 7 dias depois de receber.
        </p>

        <h2>Lista do chá de lingerie</h2>
        <p>
          Quem cria a lista é responsável pelas informações dela. Quem tem o link de edição pode alterar a lista, então
          guarde esse link só para você. As convidadas veem o nome da noiva, a data, a mensagem, os tamanhos e as peças,
          mas não o endereço completo nem o contato.
        </p>

        <h2>Uso do site</h2>
        <p>
          As fotos, os textos e a marca {site.marca} são nossos e não podem ser copiados sem autorização. Os produtos da
          Linha Sex Shop são para maiores de 18 anos.
        </p>

        <h2>Privacidade</h2>
        <p>
          O uso dos seus dados está na <Link href="/privacidade">política de privacidade</Link>.
        </p>

        <h2>Dúvidas e reclamações</h2>
        <p>
          Fale com a gente pelo WhatsApp {contact.whatsappDisplay}. Para qualquer questão judicial, vale o foro do
          domicílio do consumidor.
        </p>
      </div>
    </InfoPage>
  );
}
