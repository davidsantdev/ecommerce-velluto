# Estado atual: loja Donna Velluto

Última atualização: 21/11/2026, etapa (a) com o visual e as animações do site atual.

## Resumo

- **Marca:** o nome é "Donna Velluto"; no logo aparece "VELLUTO" + "lingerie • sleepwear • swimwear".
- **Cidade:** Novo Repartimento (PA). WhatsApp (94) 99131-8190. Instagram @donnavelluto.
- **Site atual (no ar):** www.donnavelluto.com.br, página única em Next.js com pedidos pelo WhatsApp (feito pelo
  sócio). Código na pasta `Documents/velluto`, publicado na **Vercel** (projeto `velluto`). Domínio registrado na
  **HostGator**, que guarda o DNS (registro A em `@` e CNAME em `www` apontando para a Vercel).
  O site novo deve substituí-lo quando estiver pronto (a confirmar).
- **Site novo:** Next.js 16.4 (App Router, Cache Components ligado), TypeScript, Tailwind 4. Ainda **sem Shopify**:
  usa o catálogo de demonstração em `src/lib/catalogo/demo.ts`.

## Etapas

| Etapa | Situação |
| --- | --- |
| (a) Base do site com catálogo de demonstração | **Feita** |
| (b) Produto com tamanhos, guia de medidas e carrinho | A fazer (precisa da Shopify ligada) |
| (c) Frete e prazo | A fazer |
| (d) Login, minha conta e meus tamanhos | A fazer |
| (e) Lista do chá de lingerie | A fazer |
| (f) Trocas e páginas institucionais | A fazer |
| (g) Pixel e medição | A fazer |
| (h) Publicação | A fazer |

## Visual (vem do site atual)

Copiado da pasta `Documents/velluto` e adaptado para a loja:

- Paleta (vinho, dourado, blush, marfim, creme, areia) e fontes Cormorant Garamond, Jost e Allura (manuscrita).
- Textura de veludo (`.velvet`, `.grain`), ondas entre seções (`wave.tsx`), emblema em SVG que se desenha
  (`emblem.tsx`), estrelinhas e divisores (`ornaments.tsx`), títulos "manuscrito + caixa alta" (`section-title.tsx`).
- Animações (`src/app/motion.css`): brilho dourado nas letras, luz passando no veludo, revelação ao rolar, reflexo
  nas fotos, barra de progresso de leitura, faixa de avisos correndo e botão do WhatsApp pulsando. Com "reduzir
  movimento" ligado no celular, tudo fica parado e visível.
- Tema de Natal (`src/app/natal.css` + `natal` em `src/lib/site.ts`): neve dourada, bolinhas no topo e a seção
  "presentes de natal". **Depois das festas, mude `natal.ativo` para `false`.**
- Fotos reais das peças e do Instagram em `src/assets/` (as peças de demonstração sem foto mostram o emblema).
- Diferenças em relação ao site atual: a revelação ao rolar também funciona quando a página troca sem recarregar
  (`reveal-observer.tsx`, com rede de segurança ao rolar), e o menu do celular é um painel de veludo.

## O que já existe

- Início: topo de veludo com o emblema, "nossas linhas", presentes de Natal, peças em destaque, "para cada momento"
  (chá de lingerie, noiva e lua de mel, presente, dia a dia), garantias, "seu pedido", sobre a VELLUTO, frase,
  Instagram e rodapé.
- Coleções (`/colecoes/[handle]`) com topo de veludo, filtros de tamanho, cor, tipo, preço e "só pronta entrega",
  e ordenação.
- Produto (`/produtos/[handle]`): galeria, cor, tamanho (esgotado riscado), selo pronta entrega ou fornecedor com
  prazo, "Complete o conjunto" (sutiã e calcinha do mesmo modelo vendidos separados), relacionados.
  O botão hoje é "Pedir pelo WhatsApp" com a peça, cor e tamanho já escritos; vira "Adicionar à sacola" na etapa (b).
- Busca (`/busca?q=`), página 404, menu de celular, botão fixo de WhatsApp.

## Decisões tomadas

- **Sexshop entra no site** (pedido do sócio), mas: fica fora da página inicial, da faixa de coleções do topo e da
  busca (aparece só no menu do celular e no rodapé), as páginas têm `noindex`,
  e o produto tem a marca `adulto: true` para ficar fora do catálogo/feed do Meta e das páginas de anúncio
  (o Meta reprova esses produtos e pode restringir a conta).
- **Estoque próprio x fornecedor:** cada produto tem `origem` ("estoque" ou "fornecedor") e, no fornecedor,
  `prazoFornecedor`. Na Shopify isso vai virar uma tag ou metacampo.
- **Clientes da região:** quando a peça é de pronta entrega e a cliente é de Novo Repartimento e região, o site manda
  para o WhatsApp (a regra completa por CEP entra na etapa (c)).
- **Nada de urgência falsa nem preço "de/por" inventado.** Sem seção de avaliações até termos avaliações reais.

## Textos que ainda precisam de confirmação (não escrever no site antes)

- Embalagem discreta (caixa sem marca de lingerie por fora).
- Embalagem de presente: cobrada ou não, e quanto.
- Primeira troca de tamanho com frete grátis.
- Formas de pagamento e parcelas (depende do Mercado Pago).
- Valor do frete grátis.

## Pendências do sócio (quando der)

- Tamanhos e faixa de preço reais; fotos (próprias ou do fornecedor).
- CNPJ ou CPF.
- Hospedagem: o site atual já está na Vercel; sugestão é publicar o novo lá também e trocar quando estiver pronto
  (confirmar com o sócio).
- Shopify: ligar o conector da Shopify no Claude (ou a extensão do Chrome) para eu acessar a loja.
- GitHub: criar o repositório privado (ou instalar o GitHub CLI) para o push.

## IDs e contas

- Shopify: (a preencher)
- Meta (Pixel, Catálogo): (a preencher)
- Domínio: www.donnavelluto.com.br (registrado na HostGator; hoje aponta para a Vercel, projeto `velluto`)
- GitHub: (a preencher)

## Comandos

```bash
npm install          # instala as dependências (só na primeira vez)
npm run dev          # site em modo de desenvolvimento: http://localhost:3000
npx next typegen     # gera os tipos das rotas (rode antes do tsc numa pasta nova)
npx tsc --noEmit     # confere os tipos
npx eslint           # confere o código
npm run build        # gera a versão de produção
npm run start        # roda a versão de produção
```
