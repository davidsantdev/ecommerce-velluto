import { cssVars, reveal } from "@/lib/motion";
import { BoxIcon, ChatIcon, ExchangeIcon, TapeIcon } from "../icons";

const items = [
  { Icon: BoxIcon, title: "pronta entrega.", text: "peças em estoque saem em até 2 dias úteis." },
  { Icon: TapeIcon, title: "tamanho certo.", text: "na dúvida entre dois tamanhos, a gente te ajuda a escolher." },
  { Icon: ExchangeIcon, title: "7 dias para desistir.", text: "comprou pela internet e mudou de ideia? é seu direito." },
  { Icon: ChatIcon, title: "atendimento de verdade.", text: "tire suas dúvidas com a gente pelo WhatsApp." },
];

/** Garantias com ícones que se desenham ao aparecer. */
export function Guarantees() {
  return (
    <section aria-label="Por que comprar na VELLUTO" className="bg-ivory">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 md:grid-cols-4 md:px-6 md:py-20">
        {items.map(({ Icon, title, text }, index) => (
          <li
            key={title}
            {...reveal("up", index * 120)}
            className="flex flex-col items-center text-center"
            style={cssVars({ "--reveal-delay": `${index * 120}ms`, "--draw-delay": `${0.2 + index * 0.15}s` })}
          >
            <Icon className="draw size-12 text-wine-700 md:size-14" />
            <h3 className="mt-4 font-serif text-xl text-wine-800 italic">{title}</h3>
            <p className="mt-1.5 max-w-[16rem] text-[0.8rem] leading-relaxed text-ink/70 md:text-sm">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
