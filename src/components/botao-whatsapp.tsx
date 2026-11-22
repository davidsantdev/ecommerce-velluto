import { linkWhatsApp } from "@/lib/site";
import { IconeWhatsApp } from "./icones";

export function BotaoWhatsApp() {
  return (
    <a
      href={linkWhatsApp("Oi! Vim pelo site da Donna Velluto e queria tirar uma dúvida.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed right-4 bottom-4 z-20 grid size-14 place-items-center rounded-full bg-[#1f8f4e] text-white shadow-lg transition hover:scale-105"
    >
      <IconeWhatsApp className="size-7" />
    </a>
  );
}
