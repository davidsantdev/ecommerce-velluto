import { About } from "@/components/home/about";
import { Categories } from "@/components/home/categories";
import { FeaturedProducts } from "@/components/home/featured-products";
import { Guarantees } from "@/components/home/guarantees";
import { Hero } from "@/components/home/hero";
import { HowToOrder } from "@/components/home/how-to-order";
import { InstagramFeed } from "@/components/home/instagram-feed";
import { Occasions } from "@/components/home/occasions";
import { Quote } from "@/components/home/quote";
import { ShopBySection } from "@/components/home/shop-by-section";
import { NatalSection } from "@/components/natal";
import { jsonLdLoja, scriptJsonLd } from "@/lib/seo";

// O sexshop não aparece aqui: esta página recebe tráfego de anúncios do Meta.
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={scriptJsonLd(jsonLdLoja())} />
      <Hero />
      <Categories />
      <ShopBySection />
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
