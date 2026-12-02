import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink } from "@/components/button-link";
import { WhatsAppIcon } from "@/components/icons";
import { InfoPage } from "@/components/info-page";
import { formatarPreco, intervaloDias } from "@/lib/format";
import { avisoImpostoImportado, prazoInternacional } from "@/lib/frete/estimativa";
import { loja } from "@/lib/loja";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Perguntas frequentes",
  description: "Tamanhos, prazos, trocas, presentes e lista do chá de lingerie: as dúvidas mais comuns sobre comprar na VELLUTO.",
};

const perguntas: { p: string; r: React.ReactNode }[] = [
  {
    p: "Como descubro o meu tamanho?",
    r: (
      <>
        Use o <Link href="/guia-de-medidas">guia de medidas</Link>: coloque busto, cintura e quadril e ele sugere o
        tamanho de cada tipo de peça. Salvando em “meus tamanhos”, o site já escolhe o seu tamanho nas próximas peças.
      </>
    ),
  },
  {
    p: "Quanto tempo demora para chegar?",
    r: (
      <>
        Depende do seu CEP e de a peça ser de pronta entrega ou sob encomenda. Na página de cada peça tem o campo “Quando
        você precisa receber?”, que mostra as datas. Veja também <Link href="/entregas-e-prazos">entregas e prazos</Link>.
      </>
    ),
  },
  {
    p: "O que é “envio internacional”?",
    r: (
      <>
        São peças que vêm direto de um parceiro no exterior. Chegam em{" "}
        {intervaloDias(prazoInternacional().min, prazoInternacional().max)}, com rastreio, e o prazo aparece na página da
        peça antes de você comprar. {avisoImpostoImportado()} A troca e a devolução seguem as mesmas regras das outras
        peças.
      </>
    ),
  },
  {
    p: "Vocês entregam em Novo Repartimento e região?",
    r: "Sim! Em Novo Repartimento a retirada é grátis. Finalize pelo WhatsApp e a gente combina a entrega ou a retirada com você.",
  },
  {
    p: "Quanto custa o frete?",
    r: (
      <>
        É um valor fixo para cada região do Brasil, de {formatarPreco(Math.min(...loja.frete.regioes.map((r) => r.valor)))} a{" "}
        {formatarPreco(Math.max(...loja.frete.regioes.map((r) => r.valor)))}. A tabela completa está em{" "}
        <Link href="/entregas-e-prazos">entregas e prazos</Link>, e o valor aparece assim que você coloca o CEP na página
        da peça ou na sacola.
      </>
    ),
  },
  {
    p: "Tem frete grátis?",
    r: loja.freteGratis.ativo
      ? `Tem: nas compras a partir de ${formatarPreco(loja.freteGratis.aPartirDe)}, para todo o Brasil. A barrinha na sacola mostra quanto falta.`
      : "Consulte as condições na sacola, na hora de finalizar.",
  },
  {
    p: "Quais as formas de pagamento?",
    r: "As formas disponíveis aparecem na hora de pagar. Comprando pelo WhatsApp, a gente combina com você o que fica melhor.",
  },
  {
    p: "Posso trocar se não servir?",
    r: (
      <>
        Pode, desde que a peça esteja sem uso, com etiqueta e com o adesivo de proteção. Os prazos e o passo a passo estão
        em <Link href="/trocas-e-devolucoes">trocas e devoluções</Link>.
      </>
    ),
  },
  {
    p: "É para presente. Dá para mandar um bilhete?",
    r: "Dá! Na sacola, marque “É presente?”, escreva o bilhete e escolha se quer o preço fora do pacote.",
  },
  {
    p: "Como funciona a lista do chá de lingerie?",
    r: (
      <>
        A noiva cria a lista com a data do chá, os tamanhos dela e as peças que quer, e manda o link para as convidadas.
        Elas compram direto da lista, já no tamanho certo, e a lista mostra o que já foi presenteado.{" "}
        <Link href="/cha-de-lingerie">Saiba mais</Link>.
      </>
    ),
  },
  {
    p: "Comprar pelo site é seguro?",
    r: "Sim. O pagamento é feito num ambiente protegido, e os dados do seu cartão não ficam com a gente.",
  },
  {
    p: "Uma peça esgotou. Vai voltar?",
    r: "Toque no tamanho esgotado e deixe seu e-mail em “me avise quando voltar”: a gente avisa assim que chegar.",
  },
];

export default function FaqPage() {
  return (
    <InfoPage script="perguntas" title="frequentes" intro="Se a sua dúvida não estiver aqui, chama a gente no WhatsApp.">
      <div className="divide-y divide-wine-900/10 border-y border-wine-900/10">
        {perguntas.map(({ p, r }) => (
          <details key={p} className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-serif text-xl leading-snug text-wine-800 marker:hidden">
              {p}
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-full border border-wine-900/20 text-wine-700 transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="texto-velluto pb-5">
              <p>{r}</p>
            </div>
          </details>
        ))}
      </div>
      <div className="mt-10 flex justify-center">
        <ButtonLink href={whatsappLink(`Oi! Tenho uma dúvida sobre a ${site.marca} 💗`)}>
          <WhatsAppIcon className="size-4" />
          falar com a gente
        </ButtonLink>
      </div>
    </InfoPage>
  );
}
