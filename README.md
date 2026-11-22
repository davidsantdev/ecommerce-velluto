# Donna Velluto: loja online

Vitrine em Next.js (App Router, TypeScript, Tailwind) que vai falar com a Shopify pela Storefront API.

- Estado do projeto, decisões e pendências: [docs/estado-atual.md](docs/estado-atual.md)
- Catálogo de demonstração: `src/lib/catalogo/demo.ts`
- Dados da marca (WhatsApp, Instagram, cidade, avisos da faixa, tema de Natal): `src/lib/site.ts`
- Visual e animações (vindos do site atual, pasta `Documents/velluto`): `src/app/globals.css`,
  `src/app/motion.css`, `src/app/natal.css` e `src/components/`
- Fotos: `src/assets/`

```bash
npm install
npm run dev   # http://localhost:3000
```

Tokens e senhas só no `.env.local` (nunca no código nem no commit).
