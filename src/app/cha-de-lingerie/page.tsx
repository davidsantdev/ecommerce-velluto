import type { Metadata } from "next";

import { ButtonLink } from "@/components/button-link";
import { GiftIcon, HeartIcon, BowIcon } from "@/components/icons";
import { InfoPage } from "@/components/info-page";
import { ProductCard } from "@/components/product-card";
import { SectionTitle } from "@/components/section-title";
import { produtosDaColecao } from "@/lib/catalogo";
import { cssVars, reveal } from "@/lib/motion";
import { MinhasListasAtalho } from "./minhas-listas-atalho";

export const metadata: Metadata = {
  title: "Lista do chá de lingerie",
  description:
    "Crie a lista do seu chá de lingerie na VELLUTO: suas peças favoritas, nos seus tamanhos, com link para as convidadas e sem presente repetido.",
};

const passos = [
  {
    Icon: HeartIcon,
    titulo: "monte sua lista.",
    texto: "escolha as peças que você ama e coloque seus tamanhos. leva dois minutinhos.",
  },
  {
    Icon: GiftIcon,
    titulo: "mande o link.",
    texto: "compartilhe no grupo do WhatsApp ou no Instagram. as convidadas já compram no seu tamanho.",
  },
  {
    Icon: BowIcon,
    titulo: "sem presente repetido.",
    texto: "a lista mostra o que já foi presenteado, e você escolhe se recebe em casa ou no dia do chá.",
  },
];

const dicas = [
  "Crie a lista com pelo menos 3 semanas de antecedência: dá tempo de todo mundo comprar e receber.",
  "Coloque peças de preços variados, de calcinhas a conjuntos, para caber no bolso de todas.",
  "Misture o dia a dia com peças especiais para a lua de mel.",
  "Confira seus tamanhos no guia de medidas antes de montar a lista.",
  "No convite, mande o link da lista e a data limite para comprar.",
];

export default async function ChaPage() {
  const sugestoes = (await produtosDaColecao("cha-de-lingerie")).slice(0, 6);
  return (
    <InfoPage
      script="lista do chá de"
      title="lingerie"
      intro="Suas peças favoritas, nos seus tamanhos, sem presente repetido."
      wide
    >
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <ButtonLink href="/cha-de-lingerie/criar">criar minha lista</ButtonLink>
        <MinhasListasAtalho />
      </div>

      <ol className="mt-14 grid gap-10 md:grid-cols-3">
        {passos.map(({ Icon, titulo, texto }, i) => (
          <li
            key={titulo}
            {...reveal("up", i * 140)}
            className="flex flex-col items-center rounded-t-full border border-gold-600/40 bg-cream/40 px-6 pt-14 pb-8 text-center"
            style={cssVars({ "--reveal-delay": `${i * 140}ms`, "--draw-delay": `${0.3 + i * 0.2}s` })}
          >
            <Icon className="draw size-14 text-wine-700" />
            <span className="mt-4 font-serif text-4xl font-light text-gold-600">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="mt-2 font-serif text-2xl text-wine-800 italic">{titulo}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">{texto}</p>
          </li>
        ))}
      </ol>

      {sugestoes.length > 0 && (
        <section className="mt-20">
          <SectionTitle script="as mais" title="pedidas" />
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8">
            {sugestoes.map((p, i) => (
              <ProductCard key={p.handle} produto={p} delay={(i % 3) * 130} />
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto mt-20 max-w-2xl rounded-3xl bg-sand px-6 py-10 md:px-10">
        <SectionTitle script="dicas para o" title="chá" />
        <ul className="texto-velluto mt-8">
          {dicas.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/cha-de-lingerie/criar">começar agora</ButtonLink>
        </div>
      </section>
    </InfoPage>
  );
}
