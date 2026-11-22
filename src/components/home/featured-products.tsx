import { maisVendidos } from "@/lib/catalogo";
import { reveal } from "@/lib/motion";
import { ButtonLink } from "../button-link";
import { ProductCard } from "../product-card";
import { SectionTitle } from "../section-title";

export async function FeaturedProducts() {
  const produtos = await maisVendidos();
  if (produtos.length === 0) return null;

  return (
    <section id="destaques" aria-labelledby="destaques-titulo" className="scroll-mt-20 bg-ivory">
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-20 md:px-6 md:pt-24 md:pb-28">
        <SectionTitle id="destaques-titulo" script="peças em" title="destaque" />
        <p
          {...reveal("up", 300)}
          className="mx-auto mt-6 max-w-md text-center text-sm leading-relaxed text-ink/70 md:text-base"
        >
          bordados, rendas, cetim e laços. viu uma que é a sua cara? toque nela para escolher a cor e o
          tamanho.
        </p>
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-16 md:grid-cols-3 md:gap-x-8 md:gap-y-14">
          {produtos.map((produto, index) => (
            // Atraso pela coluna (de 3 no computador), para a linha entrar em cascata.
            <ProductCard key={produto.handle} produto={produto} delay={(index % 3) * 130} />
          ))}
        </ul>
        <div {...reveal("up", 200)} className="mt-12 flex justify-center md:mt-16">
          <ButtonLink href="/colecoes/lingerie" variant="outline-wine">
            ver toda a coleção
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
