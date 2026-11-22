# Estado atual: loja Donna Velluto

Última atualização: 21/11/2026, fim da etapa (a).

## Resumo

- **Marca:** o nome é "Donna Velluto"; no logo aparece "VELLUTO" + "lingerie • sleepwear • swimwear".
- **Cidade:** Novo Repartimento (PA). WhatsApp (94) 99131-8190. Instagram @donnavelluto.
- **Site atual (no ar):** donnavelluto.com.br, página única em Next.js com pedidos pelo WhatsApp (feito pelo sócio).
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

## O que já existe

- Início: chamada principal, coleções, mais vendidos, "Para cada momento" (chá de lingerie, noiva e lua de mel,
  presente, dia a dia), garantias e bloco "Mora em Novo Repartimento ou região? Peça pelo WhatsApp".
- Coleções (`/colecoes/[handle]`) com filtros de tamanho, cor, tipo, preço e "só pronta entrega", e ordenação.
- Produto (`/produtos/[handle]`): galeria, cor, tamanho (esgotado riscado), selo pronta entrega ou fornecedor com
  prazo, "Complete o conjunto" (sutiã e calcinha do mesmo modelo vendidos separados), relacionados.
  O botão hoje é "Pedir pelo WhatsApp" com a peça, cor e tamanho já escritos; vira "Adicionar à sacola" na etapa (b).
- Busca (`/busca?q=`), página 404, menu de celular, botão fixo de WhatsApp.

## Decisões tomadas

- **Sexshop entra no site** (pedido do sócio), mas: fica fora da página inicial e da busca, as páginas têm `noindex`,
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
- Hospedagem (Vercel ou VPS porta 3002) e se o site novo substitui o atual no domínio.
- Shopify: ligar o conector da Shopify no Claude (ou a extensão do Chrome) para eu acessar a loja.
- GitHub: criar o repositório privado (ou instalar o GitHub CLI) para o push.

## IDs e contas

- Shopify: (a preencher)
- Meta (Pixel, Catálogo): (a preencher)
- Domínio: donnavelluto.com.br (registro.br; onde aponta hoje: a conferir)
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
