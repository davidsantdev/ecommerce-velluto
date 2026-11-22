import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { Cabecalho } from "@/components/cabecalho";
import { Rodape } from "@/components/rodape";
import { BotaoWhatsApp } from "@/components/botao-whatsapp";
import { site } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.nome} | Lingerie, sleepwear e moda praia`,
    template: `%s | ${site.nome}`,
  },
  description:
    "Lingerie, sleepwear e moda praia delicados nos detalhes. Renda, bordado e cetim, com guia de medidas em cada peça.",
  openGraph: {
    siteName: site.nome,
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#5c1a2b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${jost.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <p className="bg-tinta px-4 py-1.5 text-center text-xs text-creme">
          Catálogo de demonstração: preços, fotos e estoque são ilustrativos.
        </p>
        <Cabecalho />
        <main className="flex-1">{children}</main>
        <Rodape />
        <BotaoWhatsApp />
      </body>
    </html>
  );
}
