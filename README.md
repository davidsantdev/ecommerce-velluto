# Donna Velluto: loja online

Vitrine em Next.js 16 (App Router, TypeScript, Tailwind 4) com o visual do site atual da VELLUTO, falando com a
Shopify pela Storefront API. Sem as chaves da Shopify, roda em modo demonstração e fecha pedidos pelo WhatsApp.

- **Estado do projeto, decisões e pendências:** [docs/estado-atual.md](docs/estado-atual.md)
- **Passo a passo (Shopify, Mercado Pago, frete, Meta, publicação, dia a dia):** [docs/operacao.md](docs/operacao.md)
- **Chaves:** copie `.env.example` para `.env.local` (nunca no código nem no Git).

```bash
npm install
npm run dev          # http://localhost:3000
npm run verificar    # tipos + lint + build
```

## Onde fica cada coisa

| O quê | Onde |
| --- | --- |
| Marca, WhatsApp, Instagram, Natal | `src/lib/site.ts` |
| Regras da loja (frete grátis, prazos, região, trocas) | `src/lib/loja.ts` |
| Catálogo (demo ou Shopify) | `src/lib/catalogo/`, `src/lib/shopify/` |
| Sacola, frete e prazo | `src/lib/sacola.ts`, `src/lib/frete/`, `src/components/cart-drawer.tsx` |
| Guia de medidas | `src/lib/medidas.ts`, `src/components/size-guide.tsx` |
| Lista do chá | `src/app/cha-de-lingerie/`, `src/lib/servidor/listas.ts` |
| Medição (cookies, Pixel, UTMs, API de Conversões) | `src/lib/medicao.ts`, `src/components/tracking.tsx`, `src/lib/servidor/meta-capi.ts` |
| Webhooks da Shopify | `src/app/api/webhooks/shopify/route.ts` |
| Sacolas em 3D (início) | `src/components/sacola-3d/`, `src/components/home/sacolas-3d.tsx` |
| Visual e animações | `src/app/globals.css`, `src/app/motion.css`, `src/app/natal.css`, `src/components/` |
