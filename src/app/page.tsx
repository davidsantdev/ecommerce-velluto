import { About } from "@/components/home/about";
import { CategoryCircles } from "@/components/home/category-circles";
import { FeaturedProducts } from "@/components/home/featured-products";
import { Guarantees } from "@/components/home/guarantees";
import { Hero } from "@/components/home/hero";
import { HowToOrder } from "@/components/home/how-to-order";
import { InstagramFeed } from "@/components/home/instagram-feed";
import { Occasions } from "@/components/home/occasions";
import { ProductRails } from "@/components/home/product-rails";
import { Quote } from "@/components/home/quote";
import { Sacolas3D } from "@/components/home/sacolas-3d";
import { NatalSection } from "@/components/natal";
import { jsonLdLoja, scriptJsonLd } from "@/lib/seo";

// O sexshop não aparece aqui: esta página recebe tráfego de anúncios do Meta.
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={scriptJsonLd(jsonLdLoja())} />
      <Hero />
      <CategoryCircles />
      <ProductRails />
      <Sacolas3D />
      <NatalSection />
      <FeaturedProducts />
      <Occasions />
      <Guarantees />
      <HowToOrder />
      <About />
      <Quote />
      <InstagramFeed />
    </>
  );
}
