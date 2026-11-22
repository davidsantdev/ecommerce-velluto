import type { Metadata } from "next";

import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { InfoPage } from "@/components/info-page";
import { loja } from "@/lib/loja";
import { contact, external, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a VELLUTO pelo WhatsApp ou pelo Instagram. Atendimento de Novo Repartimento (PA) para todo o Brasil.",
};

export default function ContatoPage() {
  return (
    <InfoPage script="vamos" title="conversar?" intro="A gente responde com carinho, de verdade.">
      <ul className="grid gap-4 sm:grid-cols-2">
        <li>
          <a
            href={whatsappLink("Oi! Vim pelo site da VELLUTO 💗")}
            {...external}
            className="flex h-full flex-col items-center rounded-t-full border border-gold-600/40 bg-cream/40 px-6 pt-12 pb-8 text-center transition hover:-translate-y-1 hover:border-wine-700/40"
          >
            <WhatsAppIcon className="size-9 text-wine-700" />
            <span className="mt-4 text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">WhatsApp</span>
            <span className="mt-2 font-serif text-2xl text-wine-800">{contact.whatsappDisplay}</span>
            <span className="mt-2 text-sm text-ink/70">pedidos, tamanhos, trocas e dúvidas</span>
          </a>
        </li>
        <li>
          <a
            href={contact.instagramUrl}
            {...external}
            className="flex h-full flex-col items-center rounded-t-full border border-gold-600/40 bg-cream/40 px-6 pt-12 pb-8 text-center transition hover:-translate-y-1 hover:border-wine-700/40"
          >
            <InstagramIcon className="size-9 text-wine-700" />
            <span className="mt-4 text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">Instagram</span>
            <span className="mt-2 font-serif text-2xl text-wine-800">{contact.instagramHandle}</span>
            <span className="mt-2 text-sm text-ink/70">novidades e bastidores</span>
          </a>
        </li>
      </ul>
      <div className="texto-velluto mt-10 text-center">
        <p>
          Estamos em <strong>{contact.city}, {contact.state}</strong>, e enviamos para todo o Brasil.
          {loja.empresa.email && (
            <>
              {" "}
              E-mail: <a href={`mailto:${loja.empresa.email}`}>{loja.empresa.email}</a>.
            </>
          )}
        </p>
      </div>
    </InfoPage>
  );
}
