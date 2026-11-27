import type { MetadataRoute } from "next";

import { listarColecoes, listarProdutos } from "@/lib/catalogo";
import { urlAbsoluta } from "@/lib/seo";

const PAGINAS = [
  "/",
  "/categorias",
  "/novidades",
  "/mais-vendidos",
  "/cha-de-lingerie",
  "/guia-de-medidas",
  "/entregas-e-prazos",
  "/trocas-e-devolucoes",
  "/perguntas-frequentes",
  "/sobre",
  "/contato",
  "/privacidade",
  "/termos",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [colecoes, produtos] = await Promise.all([listarColecoes(), listarProdutos()]);
  return [
    ...PAGINAS.map((p) => ({ url: urlAbsoluta(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.5 })),
    ...colecoes
      .filter((c) => !c.adulto)
      .map((c) => ({ url: urlAbsoluta(`/colecoes/${c.handle}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...produtos
      .filter((p) => !p.adulto)
      .map((p) => ({ url: urlAbsoluta(`/produtos/${p.handle}`), changeFrequency: "daily" as const, priority: 0.7 })),
  ];
}
