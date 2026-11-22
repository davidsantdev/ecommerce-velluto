// Feed de produtos para o Google Merchant Center e o Catálogo do Meta (mesmo arquivo serve aos dois).
// Uma linha por variante (cor + tamanho), com gênero e faixa etária. Produtos +18 ficam de fora.
// Endereço: https://www.donnavelluto.com.br/feeds/produtos.xml
import { listarProdutos, nomesTipo } from "@/lib/catalogo";
import type { Produto } from "@/lib/catalogo/tipos";
import { imagensAbsolutas, urlAbsoluta } from "@/lib/seo";
import { site } from "@/lib/site";

const CATEGORIA_GOOGLE: Partial<Record<Produto["tipo"], string>> = {
  camisola: "Apparel & Accessories > Clothing > Sleepwear & Loungewear",
  pijama: "Apparel & Accessories > Clothing > Sleepwear & Loungewear",
  robe: "Apparel & Accessories > Clothing > Sleepwear & Loungewear",
  slip: "Apparel & Accessories > Clothing > Sleepwear & Loungewear",
  biquini: "Apparel & Accessories > Clothing > Swimwear",
  maio: "Apparel & Accessories > Clothing > Swimwear",
  "saida-de-praia": "Apparel & Accessories > Clothing > Swimwear",
};

function xml(texto: string) {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Shopify usa "gid://shopify/ProductVariant/123"; o feed usa só o número. */
function idCurto(id: string) {
  return id.split("/").pop() ?? id;
}

function itens(produto: Produto) {
  const imagens = imagensAbsolutas(produto);
  if (imagens.length === 0) return [];
  const categoria = CATEGORIA_GOOGLE[produto.tipo] ?? "Apparel & Accessories > Clothing > Underwear & Socks";
  return produto.variantes.map((v) => {
    const partes = [produto.titulo, v.cor !== "Único" ? v.cor : null, v.tamanho !== "Único" ? v.tamanho : null];
    const link = new URL(urlAbsoluta(`/produtos/${produto.handle}`));
    if (v.cor !== "Único") link.searchParams.set("cor", v.cor);
    if (v.tamanho !== "Único") link.searchParams.set("tamanho", v.tamanho);
    return `
    <item>
      <g:id>${xml(idCurto(v.id))}</g:id>
      <g:item_group_id>${xml(idCurto(produto.id))}</g:item_group_id>
      <title>${xml(partes.filter(Boolean).join(" - "))}</title>
      <description>${xml(produto.descricao || produto.titulo)}</description>
      <link>${xml(link.toString())}</link>
      <g:image_link>${xml(imagens[0])}</g:image_link>
${imagens
  .slice(1, 10)
  .map((i) => `      <g:additional_image_link>${xml(i)}</g:additional_image_link>`)
  .join("\n")}
      <g:availability>${v.disponivel ? "in_stock" : "out_of_stock"}</g:availability>
      <g:price>${produto.preco.toFixed(2)} BRL</g:price>
      <g:brand>${xml(site.marca)}</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:color>${xml(v.cor)}</g:color>
      <g:size>${xml(v.tamanho)}</g:size>
      <g:size_system>BR</g:size_system>
      <g:gender>female</g:gender>
      <g:age_group>adult</g:age_group>
      <g:google_product_category>${xml(categoria)}</g:google_product_category>
      <g:product_type>${xml(`${produto.colecoes[0] ?? "lingerie"} > ${nomesTipo[produto.tipo]}`)}</g:product_type>
    </item>`;
  });
}

export async function GET() {
  const produtos = (await listarProdutos()).filter((p) => !p.adulto);
  const corpo = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${xml(site.nome)}</title>
    <link>${xml(site.url)}</link>
    <description>${xml(`${site.marca}: ${site.assinatura}`)}</description>${produtos.flatMap(itens).join("")}
  </channel>
</rss>`;
  return new Response(corpo, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=900" },
  });
}
