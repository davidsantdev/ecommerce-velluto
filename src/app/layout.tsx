import type { Metadata, Viewport } from "next";
import { Allura, Cormorant_Garamond, Jost } from "next/font/google";
import { Suspense } from "react";

import { AnnouncementBar } from "@/components/announcement-bar";
import { CartDrawer } from "@/components/cart-drawer";
import { RevealObserver } from "@/components/reveal-observer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { AvisoCookies, Medicao } from "@/components/tracking";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { shopifyAtivo } from "@/lib/shopify/storefront";
import { site } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

const allura = Allura({
  variable: "--font-allura",
  subsets: ["latin"],
  weight: "400",
});

const description =
  "delicada nos detalhes. Lingerie, sleepwear e swimwear com renda, bordado e cetim. Enviamos para todo o Brasil.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `VELLUTO — ${site.frase}`,
    template: "%s · VELLUTO",
  },
  description,
  openGraph: {
    description,
    siteName: "VELLUTO",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#330e14",
};

// Antes da primeira pintura: liga as revelações ao rolar (sem JS, nada fica escondido).
// Se o React não assumir em 4s, desliga de novo para nenhuma seção ficar invisível.
const revealScript = `(function(){var d=document.documentElement;d.classList.add("reveal-on");setTimeout(function(){if(!d.hasAttribute("data-reveal-ready"))d.classList.remove("reveal-on")},4000)})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${cormorant.variable} ${jost.variable} ${allura.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans">
        <div aria-hidden className="scroll-progress" />
        {!shopifyAtivo && (
          <p className="bg-ink px-4 py-1.5 text-center text-[0.62rem] uppercase tracking-[0.2em] text-blush/80">
            catálogo de demonstração: preços e estoque ilustrativos
          </p>
        )}
        <AnnouncementBar />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <WhatsAppFloat />
        <CartDrawer modo={shopifyAtivo ? "shopify" : "whatsapp"} />
        <AvisoCookies />
        <Suspense fallback={null}>
          <Medicao pixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID} />
        </Suspense>
        <RevealObserver />
      </body>
    </html>
  );
}
