// Endereços absolutos e dados estruturados (Google) a partir do catálogo.
import { imagemDoProduto } from "@/lib/catalogo/imagem";
import type { Produto } from "@/lib/catalogo/tipos";
import { contact, site } from "@/lib/site";

export function urlAbsoluta(caminho: string) {
  return caminho.startsWith("http") ? caminho : `${site.url}${caminho.startsWith("/") ? "" : "/"}${caminho}`;
}

export function imagensAbsolutas(produto: Produto) {
  return produto.imagens.map((_, i) => urlAbsoluta(imagemDoProduto(produto, i)!.src));
}

/** JSON-LD de produto (aparece no Google com preço e disponibilidade). */
export function jsonLdProduto(produto: Produto) {
  const disponivel = produto.variantes.some((v) => v.disponivel);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: produto.titulo,
    description: produto.descricao,
    image: imagensAbsolutas(produto),
    sku: produto.id,
    brand: { "@type": "Brand", name: site.marca },
    color: produto.cores.map((c) => c.nome).join(", "),
    offers: {
      "@type": "Offer",
      url: urlAbsoluta(`/produtos/${produto.handle}`),
      priceCurrency: "BRL",
      price: produto.preco.toFixed(2),
      availability: disponivel ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: site.nome },
    },
  };
}

/** JSON-LD da loja (página inicial). */
export function jsonLdLoja() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "ClothingStore",
      name: site.nome,
      alternateName: site.marca,
      url: site.url,
      image: urlAbsoluta("/opengraph-image.jpg"),
      sameAs: [contact.instagramUrl],
      telephone: `+${contact.whatsappNumber}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: contact.city,
        addressRegion: "PA",
        addressCountry: "BR",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.marca,
      url: site.url,
      potentialAction: {
        "@type": "SearchAction",
        target: `${site.url}/busca?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

/** <script> com JSON-LD, escapando "<" como pede a documentação do Next. */
export function scriptJsonLd(dados: unknown) {
  return { __html: JSON.stringify(dados).replace(/</g, "\\u003c") };
}
