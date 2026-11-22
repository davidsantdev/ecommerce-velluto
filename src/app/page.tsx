import { About } from "@/components/home/about";
import { Categories } from "@/components/home/categories";
import { FeaturedProducts } from "@/components/home/featured-products";
import { Guarantees } from "@/components/home/guarantees";
import { Hero } from "@/components/home/hero";
import { HowToOrder } from "@/components/home/how-to-order";
import { InstagramFeed } from "@/components/home/instagram-feed";
import { Occasions } from "@/components/home/occasions";
import { Quote } from "@/components/home/quote";
import { NatalSection } from "@/components/natal";

// O sexshop não aparece aqui: esta página recebe tráfego de anúncios do Meta.
export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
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
