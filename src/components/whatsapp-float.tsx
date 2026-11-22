import { external, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

export function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink("Oi! Vim pelo site da VELLUTO e queria tirar uma dúvida 💗")}
      {...external}
      aria-label="Falar com a gente no WhatsApp"
      className="float-pulse fixed right-4 bottom-4 z-50 grid size-14 place-items-center rounded-full bg-wine-700 text-ivory shadow-lg ring-2 shadow-wine-950/30 ring-gold-500 transition-transform hover:scale-105 md:right-8 md:bottom-8"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
