import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/info-page";
import { formatarPreco, intervaloDias } from "@/lib/format";
import { avisoImpostoImportado, prazoInternacional } from "@/lib/frete/estimativa";
import { loja } from "@/lib/loja";
import { contact } from "@/lib/site";

export const metadata: Metadata = {
  title: "Entregas e prazos",
  description:
    "Prazos de entrega da VELLUTO: pronta entrega, peças sob encomenda e importadas, entrega em Novo Repartimento e região e envio para todo o Brasil.",
};

export default function EntregasPage() {
  const cidades = loja.regiao.map((r) => r.cidade);
  const importada = prazoInternacional();
  const imposto = avisoImpostoImportado();
  return (
    <InfoPage script="entregas e" title="prazos" intro="Para a sua peça chegar no dia certo, principalmente quando tem data marcada.">
      <div className="texto-velluto">
        <h2>Pronta entrega</h2>
        <p>
          As peças marcadas como <strong>pronta entrega</strong> estão aqui com a gente. Separamos e postamos em até{" "}
          {intervaloDias(loja.preparoDias.min, loja.preparoDias.max)} depois da confirmação do pagamento. Pedidos
          confirmados até as {loja.horaLimite}h (horário de Belém) já entram na separação do mesmo dia.
        </p>

        <h2>Sob encomenda</h2>
        <p>
          Algumas peças saem direto de fornecedores parceiros aqui do Brasil. Elas aparecem como{" "}
          <strong>sob encomenda</strong>, com o prazo de envio de cada uma na página da peça. Se a sua sacola tiver peças
          de pronta entrega e sob encomenda, elas podem chegar em pacotes separados.
        </p>

        <h2>Envio internacional</h2>
        <p>
          Algumas peças vêm direto de um parceiro no exterior. Elas aparecem como <strong>envio internacional</strong> e
          chegam em {intervaloDias(importada.min, importada.max)} depois da confirmação do pagamento, com código de
          rastreio. Se a data for importante, prefira as peças de pronta entrega.
          {imposto && <> {imposto}</>}
        </p>

        <h2>{contact.region}</h2>
        <p>
          Mora em {cidades.slice(0, -1).join(", ")} ou {cidades.at(-1)}? Finalize pelo WhatsApp e a gente combina a
          entrega ou a retirada com você. Em {contact.city}, a <strong>retirada é grátis</strong> e dá para receber no
          mesmo dia ou no dia seguinte.
        </p>

        <h2>Todo o Brasil</h2>
        <p>
          Enviamos pelos Correios e por transportadoras parceiras, sempre com código de rastreio. O frete é um valor fixo
          para cada região:
        </p>
        <ul>
          {loja.frete.regioes.map((r) => (
            <li key={r.nome}>
              <strong>{r.nome}</strong> ({r.ufs.join(", ")}): {formatarPreco(r.valor)}
              {r.expressa !== undefined && <> · mais rápida: {formatarPreco(r.expressa)}</>}
            </li>
          ))}
        </ul>
        {loja.freteGratis.ativo && (
          <p>
            Compras a partir de <strong>{formatarPreco(loja.freteGratis.aPartirDe)}</strong> têm frete grátis
            {loja.frete.regioes.some((r) => r.expressa !== undefined) ? " no envio normal" : ""}.
          </p>
        )}

        <h2>Tem data marcada?</h2>
        <p>
          Chá de lingerie, aniversário, viagem… Na página da peça e na sacola tem o campo{" "}
          <strong>“Quando você precisa receber?”</strong>: coloque o CEP e a data, e o site mostra quais entregas chegam a
          tempo. A data vai junto com o pedido, para a gente priorizar o envio.
        </p>
        <p>
          Os prazos são estimados em dias úteis (sem contar fins de semana e feriados). Se estiver apertado,{" "}
          <Link href="/contato">fale com a gente</Link> antes de comprar.
        </p>

        <h2>Acompanhando o pedido</h2>
        <p>
          Quando o pedido sair, você recebe o código de rastreio por e-mail (ou pelo WhatsApp, se comprou por lá). Também
          dá para ver tudo em <Link href="/conta">Minha conta</Link>.
        </p>
        <p>
          Confira bem o endereço antes de finalizar. Se o pacote voltar por endereço incompleto ou ninguém para receber,
          um novo envio tem frete à parte.
        </p>
      </div>
    </InfoPage>
  );
}
