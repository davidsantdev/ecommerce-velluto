import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/info-page";
import { loja } from "@/lib/loja";
import { contact, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Como a VELLUTO cuida dos seus dados pessoais, de acordo com a LGPD.",
};

export default function PrivacidadePage() {
  const { empresa } = loja;
  return (
    <InfoPage script="sua" title="privacidade" intro="Como cuidamos dos seus dados, em linguagem simples.">
      <div className="texto-velluto">
        <p className="text-sm text-ink/60">Atualizada em novembro de 2026.</p>
        <p>
          Esta política explica quais dados pessoais a {site.marca} usa, para quê e quais são os seus direitos, de acordo
          com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, a LGPD).
        </p>

        <h2>Quem cuida dos seus dados</h2>
        <p>
          {empresa.nome}
          {empresa.documento ? `, ${empresa.documento}` : ""}, com sede em {contact.city} ({contact.state}), é a
          responsável pelos dados tratados neste site. Para falar sobre privacidade, use o WhatsApp{" "}
          {contact.whatsappDisplay}
          {empresa.email ? ` ou o e-mail ${empresa.email}` : ""}.
        </p>

        <h2>Quais dados usamos</h2>
        <ul>
          <li>
            <strong>Para entregar seu pedido:</strong> nome, e-mail, telefone, CPF (quando exigido para a nota fiscal ou o
            transporte) e endereço.
          </li>
          <li>
            <strong>Para pagamento:</strong> os dados do pagamento são tratados pela plataforma de pagamento; não
            guardamos os dados do seu cartão.
          </li>
          <li>
            <strong>No seu aparelho:</strong> sacola, favoritos, “meus tamanhos” e preferências ficam guardados no seu
            navegador, para o site lembrar de você.
          </li>
          <li>
            <strong>Lista do chá de lingerie:</strong> nome da noiva, data do chá, tamanhos, contato e, se ela escolher,
            o endereço de entrega dos presentes.
          </li>
          <li>
            <strong>Avisos de estoque:</strong> o e-mail que você deixa em “me avise quando voltar”.
          </li>
          <li>
            <strong>Novidades por e-mail:</strong> o e-mail que você cadastra para receber novidades e promoções, com a
            data em que você aceitou. Para sair, use o link no fim de qualquer e-mail nosso.
          </li>
          <li>
            <strong>Navegação e anúncios:</strong> páginas visitadas e de qual anúncio ou link você veio. Os cookies de
            marketing só são usados se você aceitar.
          </li>
        </ul>

        <h2>Para que usamos</h2>
        <ul>
          <li>processar, entregar e acompanhar seus pedidos, trocas e devoluções (execução do contrato);</li>
          <li>emitir notas e cumprir obrigações legais (obrigação legal);</li>
          <li>atender você pelo WhatsApp, Instagram ou e-mail;</li>
          <li>avisar quando uma peça voltar ao estoque, quando você pedir;</li>
          <li>enviar novidades e promoções, só se você autorizar (consentimento);</li>
          <li>medir quais anúncios funcionam, só se você aceitar os cookies de marketing (consentimento);</li>
          <li>prevenir fraudes e manter o site seguro (legítimo interesse).</li>
        </ul>

        <h2>Com quem compartilhamos</h2>
        <p>Só com quem precisa para a sua compra acontecer:</p>
        <ul>
          <li>a plataforma da loja e de pagamento (Shopify e a empresa de pagamentos);</li>
          <li>Correios e transportadoras, para a entrega;</li>
          <li>Meta (Facebook e Instagram), para medir anúncios, só com o seu consentimento;</li>
          <li>autoridades, quando a lei exigir.</li>
        </ul>
        <p>
          Algumas dessas empresas guardam dados em servidores fora do Brasil, com as proteções exigidas pela LGPD. Nunca
          vendemos seus dados.
        </p>

        <h2>Cookies</h2>
        <p>
          Usamos cookies essenciais (para a sacola e o site funcionarem) e, se você aceitar, cookies de marketing (Pixel
          do Meta). Você pode mudar sua escolha quando quiser em “preferências de cookies”, no fim de qualquer página.
        </p>

        <h2>Por quanto tempo guardamos</h2>
        <p>
          Os dados de pedidos ficam guardados pelo tempo exigido pela lei fiscal e de defesa do consumidor. Os demais,
          enquanto forem necessários para a finalidade ou até você pedir para apagar.
        </p>

        <h2>Seus direitos</h2>
        <p>
          Você pode pedir, a qualquer momento: confirmação de que tratamos seus dados, acesso, correção, anonimização,
          portabilidade, exclusão, informação sobre com quem compartilhamos e revogação do consentimento. É só chamar no
          WhatsApp {contact.whatsappDisplay}. Você também pode reclamar na Autoridade Nacional de Proteção de Dados (ANPD).
        </p>

        <h2>Menores de idade</h2>
        <p>Este site é voltado para pessoas maiores de 18 anos. Não coletamos dados de menores de propósito.</p>

        <h2>Mudanças</h2>
        <p>
          Se esta política mudar, a data lá em cima muda junto. Veja também os <Link href="/termos">termos de uso</Link>.
        </p>
      </div>
    </InfoPage>
  );
}
