import type { StaticImageData } from "next/image";

import compraSimDeusa from "@/assets/instagram/compra-sim-deusa.jpg";
import eleonorDetalhe from "@/assets/instagram/eleonor-detalhe.jpg";
import facaAcontecer from "@/assets/instagram/faca-acontecer.jpg";
import personalidade from "@/assets/instagram/personalidade.jpg";
import pijamaChampanhe from "@/assets/instagram/pijama-champanhe.jpg";
import rendaCoracoes from "@/assets/instagram/renda-coracoes.jpg";

export const instagramPosts: { image: StaticImageData; alt: string }[] = [
  {
    image: compraSimDeusa,
    alt: "Post com a frase: dinheiro volta, mas algumas peças saem do estoque para sempre. Compra sim, deusa!",
  },
  { image: rendaCoracoes, alt: "Conjunto branco de renda com argolas de coração douradas" },
  { image: personalidade, alt: "Conjunto preto de tiras em um busto de manequim" },
  { image: facaAcontecer, alt: "Post com a frase: faça acontecer, ninguém fará por você." },
  { image: eleonorDetalhe, alt: "Detalhe do bordado rosé e do laço de cetim do Conjunto Eleonor" },
  { image: pijamaChampanhe, alt: "Pijama de cetim champanhe com etiqueta VELLUTO" },
];
