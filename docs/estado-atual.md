# Estado atual: loja Donna Velluto

Última atualização: 02/12/2026. Passo a passo de configuração e do dia a dia: [operacao.md](operacao.md).

## Resumo

- **Marca:** o nome é "Donna Velluto"; no site aparece "VELLUTO" + "lingerie • sleepwear • swimwear".
- **Cidade:** Novo Repartimento (PA). WhatsApp (94) 99131-8190. Instagram @donnavelluto.
- **Site atual (no ar):** www.donnavelluto.com.br, página única com pedidos pelo WhatsApp (feita pelo sócio).
  Código em `Documents/velluto`, publicado na **Vercel** (projeto `velluto`). Domínio na **HostGator**, com o
  DNS (A em `@` e CNAME em `www`) apontando para a Vercel.
- **Loja nova (esta pasta):** Next.js 16.4 (App Router, Cache Components), TypeScript, Tailwind 4, com o visual
  e as animações do site atual. **Ainda não publicada.**
- **Modo atual: demonstração.** Usa o catálogo de exemplo (`src/lib/catalogo/demo.ts`) e fecha pedidos pelo
  WhatsApp. As chaves da Shopify real já estão no `.env.local`, comentadas: tirando o `# `, o site passa a usar
  os produtos e o checkout da Shopify (testado com a loja real vazia e com a loja de exemplo da Shopify).

## Shopify (feito em 22/11/2026, pelo navegador do sócio)

- Loja `bqfjct-up.myshopify.com` (id 100457218366), e-mail donnavelluto@gmail.com, endereço em Novo Repartimento.
- Nome trocado de "Minha loja" para **Donna Velluto**. Plano Basic (R$ 5/mês até 23/02/2027).
- Canal **Headless** instalado, vitrine "Donna Velluto Headless"; token público conferido (lê produtos, tags,
  coleções e cria carrinho/checkout).
- **11 coleções criadas**, com os identificadores que o site usa: lingerie, sleepwear, moda-praia, noiva,
  premium, sexshop, cha-de-lingerie, noiva-e-lua-de-mel, presente, dia-dos-namorados, dia-a-dia.
  "Dia dos Namorados" tem página própria (menu e rodapé), mas fica fora da página inicial até a época
  (`naInicio: false` em `src/lib/catalogo/demo.ts`; mude para mostrar em maio e junho).
- Contas de cliente novas já ativas: `https://shopify.com/100457218366/account`.
- **Não mexi:** pagamentos, frete, políticas (salvar pede aceitar o aviso da Shopify), domínio, produtos.
- Apps personalizados agora são criados no Dev Dashboard; por isso o site também aceita Redis (Upstash pela
  Vercel) para guardar listas e avisos.

## Etapas

| Etapa | Situação |
| --- | --- |
| (a) Base com catálogo de demonstração | Feita |
| (b) Produto, tamanhos, guia de medidas e sacola | Feita (sacola local; checkout Shopify pronto para ligar) |
| (c) Frete e prazo | Feita (prazos estimados por CEP; frete fixo por região, tabela em `src/lib/loja.ts`) |
| (d) Login, minha conta e meus tamanhos | Feita (login/pedidos pela conta da Shopify; tamanhos, favoritos e listas no site) |
| (e) Lista do chá de lingerie | Feita (criar, link público, presentear, reservar, comprado pelo webhook) |
| (f) Trocas e páginas institucionais | Feita (textos para o sócio revisar) |
| (g) Pixel e medição | Feita (falta o ID do Pixel e o token da API de Conversões) |
| (h) Publicação | GitHub feito (01/12/2026). Falta: Vercel e chaves (dependem do sócio) |

## O que existe

- **Início:** topo de veludo com o emblema; categorias em círculos com foto (duas fileiras que rolam para o lado,
  setas no computador: seções, linhas e ocasiões); caixas "novidades" (data de cadastro na Shopify) e "mais
  vendidos" (ordem de vendas da Shopify, ou tag `mais-vendido`); presentes de Natal, peças em destaque, "para
  cada momento", garantias, "seu pedido", sobre, frase, Instagram e rodapé. Páginas `/novidades` e
  `/mais-vendidos`.
- **Natal (topo da página inicial):** ao abrir, as laterais se montam sozinhas. Esquerda: árvore que cresce e
  acende, presentes e rena. Direita: Papai Noel que espia da borda, entra e acena, saco de presentes e boneco de
  neve. O trenó passa no céu a cada 32 segundos. No celular, o Papai Noel e a rena espiam ao lado do emblema. Desenho
  em `src/components/natal-cena.tsx`, animação em `src/app/natal.css`; `natal.ativo` em `src/lib/site.ts` desliga
  tudo.
- **Sacolas personalizadas em 3D (início, logo depois das caixas de produtos, 02/12/2026):** as duas estampas
  do mockup ("na minha era de noiva" e "safada/cansada", que vira "fada casada"), com laços nas laterais e alça
  de fita de cetim. A cliente gira com o dedo ou o mouse, muda o tamanho (pinça, Ctrl + rodinha ou o controle) e
  troca a estampa; "quero as minhas" abre o WhatsApp com a estampa escolhida. Feito com three.js, baixado só
  quando a seção chega perto da tela; fora da tela não gasta nada. Arte em `src/components/sacola-3d/arte.ts`
  (letras já convertidas em desenho em `glifos.ts`: Fraunces, Amatic SC e Jost).
- **Categorias do menu (pedido da Amanda, 01/12/2026):** Lingerie, Pijamas, Camisolas, Personalizados,
  Linha Sex Shop e Beachwear (por último). Pijamas, Camisolas e as outras juntam as peças pelo tipo; Personalizados
  depende da coleção `personalizados` na Shopify (falta criar). Sleepwear, Linha noiva e Linha premium saíram do
  menu. Fica para depois: categoria "Sacolas personalizadas" com PDF liberado após o pagamento.
- **Coleções** com seções em círculos no topo (Conjuntos, Sutiãs e tops, Bodies...; o link guarda a seção em
  `?secao=`), filtros (tamanho, cor, preço, só pronta entrega) e ordenação. **Busca.**
- **Categorias (`/categorias`):** lista de categorias à esquerda e as seções da escolhida à direita, em círculos
  com foto. Também em "compre por seção" na página inicial e no menu. As seções saem do tipo das peças, então
  aparecem sozinhas quando chega peça de um tipo novo (nada a cadastrar). Sem +18.
- **Produto:** galeria, cor e tamanho (esgotado riscado, toque abre "me avise quando voltar"), guia de medidas
  com calculadora e desenho, "seu tamanho" já escolhido, favoritar, selo pronta entrega ou sob encomenda com
  prazo, "Quando você precisa receber?" (CEP + data), complete o conjunto, botão de compra fixo no celular,
  dados estruturados para o Google.
- **Sacola lateral:** quantidade, barra de frete grátis, sugestões (conjunto e "garante o frete grátis"),
  presente com bilhete e "sem preço no pacote", prazo por CEP e data, finalizar pela Shopify ou pelo WhatsApp
  (mensagem pronta). Cliente da região com peças de pronta entrega é levada ao WhatsApp.
- **Minha conta:** pedidos (página da Shopify), meus tamanhos, favoritos, minhas listas, novidades por e-mail,
  "quero trocar".
- **Novidades por e-mail:** cadastro no rodapé, em Minha conta e no "me avise quando voltar" (se marcar). Com
  consentimento escrito, campo-isca contra robôs e limite de 5 tentativas a cada 10 minutos por endereço.
- **Chá de lingerie:** página explicativa, criar lista (data, tamanhos, entrega na casa da noiva ou não), link
  secreto de edição, link público para as convidadas, presentear no tamanho certo, peça reservada/comprada some
  para as outras. Endereço e contato da noiva não aparecem para as convidadas.
- **Ajuda e políticas:** guia de medidas, entregas e prazos, trocas e devoluções, perguntas frequentes, sobre,
  contato, privacidade (LGPD) e termos.
- **Medição:** aviso de cookies; Pixel só depois do aceite (PageView, ViewContent, AddToCart, InitiateCheckout,
  AddToWishlist); UTMs, fbclid, _fbc e _fbp vão para o pedido; API de Conversões no webhook de pagamento com
  deduplicação pelo número do pedido; feed Google/Meta em `/feeds/produtos.xml`; `sitemap.xml` e `robots.txt`.

## Decisões tomadas (técnicas)

- **Sexshop:** no site (pedido do sócio), mas fora da página inicial, da faixa de coleções do topo, da busca, do
  Google (`noindex`) e do feed do Meta. Aparece só no menu do celular e no rodapé.
- **Estoque próprio x dropshipping:** tag `fornecedor` + `prazo:3-6` na Shopify. O prazo do site soma o preparo
  (1 a 2 dias úteis) ou o prazo do fornecedor + o transporte.
- **Dropshipping pela SIHI (decisão do sócio em 22/11/2026):** agente na China (app.sihidropshipping.com, app
  "SIHI Dropshipping Fulfillment" na Shopify). Produto com tag `importado` ou fornecedor "SIHI" aparece como
  **envio internacional**: o site soma postagem (2 a 5 dias úteis) + viagem (10 a 20), total de 12 a 25 dias úteis
  (`loja.internacional` em `src/lib/loja.ts`). O pedido original falava em fornecedores só do Brasil; a SIHI envia
  da China.
- **SIHI abandonada (23/11/2026):** o app da SIHI saiu da Shopify App Store (não dá para instalar) e o painel
  dela só abre com uma loja conectada. O sócio pediu para trocar por um fornecedor mais barato.
- **Fornecedor atual: AliExpress pelo app DSers** (instalado na loja em 23/11/2026, plano grátis). O AliExpress
  cobra o ICMS junto com a compra (Remessa Conforme), então a cliente não paga nada na entrega
  (`impostoNaEntrega: false`). Entrega "Choice" para Novo Repartimento: 15 a 25 dias corridos; o site mostra 10 a
  20 dias úteis. Pré-seleção de peças em [catalogo-aliexpress.md](catalogo-aliexpress.md). O CPF da cliente vem
  do campo nativo CPF/CNPJ do checkout da Shopify para endereços no Brasil (o AliExpress exige).
  Aviso da Shopify: o DSers ainda não é compatível com o frete gerenciado em "Mercados"; conferir a importação
  dos pedidos no primeiro teste.
- **Onde ficam as listas do chá e os avisos de estoque:** Redis grátis (Upstash, criado dentro da Vercel) é o
  caminho recomendado: dois cliques e funciona na Vercel. Alternativas: metaobjetos da Shopify (exige app no
  Dev Dashboard) ou arquivo do servidor (`.data/`, só computador ou VPS). O site escolhe sozinho pelo que estiver
  configurado.
- **Login:** contas novas da Shopify (código por e-mail), abertas pela "Minha conta". Integrar a Customer Account
  API dentro do site fica para depois de a loja estar no ar.
- **Cadastro de clientes e novidades (26/11/2026):** sem banco próprio. A Shopify é o cadastro (Clientes): quem
  compra, entra na conta ou assina as novidades fica lá, com o consentimento de e-mail. As campanhas saem pelo
  Shopify Email (grátis até 10 mil e-mails/mês, com descadastro). Sem o token da Admin API, os cadastros ficam
  no Redis ou em `.data` e vão para a Shopify com `npm run novidades:exportar` (operacao.md, 2.4.1).
- **Descrição dos produtos:** o site lê o HTML da descrição (parágrafos viram o texto, itens de lista viram os
  detalhes), porque o campo de texto simples da Shopify vem numa linha só.
- **Frete: valor fixo por região (decisão de 02/12/2026).** "Para tal região, tal valor": tabela em
  `src/lib/loja.ts`, mostrada no site e repetida na Shopify (o plano Basic não aceita frete calculado por app no
  pagamento). Etiquetas pela SuperFrete. Em Novo Repartimento, retirada grátis ou entrega na cidade.
  Detalhes em operacao.md, item 2.7.
- **Pix:** usar o modo "Pix personalizado" do app Mercado Pago (prazo configurável). O modo "sem redirecionamento"
  vence em 7 minutos.
- **Sem urgência falsa, sem preço "de/por" inventado, sem avaliações inventadas** (seção de avaliações só com app
  de avaliações reais).

## A confirmar com o sócio (está no site como sugestão)

- Valores do frete por região (`loja.frete` em `src/lib/loja.ts`, hoje de exemplo: Pará R$ 19,90, Norte R$ 29,90,
  Nordeste R$ 26,90, Centro-Oeste R$ 27,90, Sudeste R$ 29,90, Sul R$ 32,90) e o da entrega em Novo Repartimento.
- Frete grátis a partir de **R$ 199** no envio normal (`src/lib/loja.ts`).
- Troca de tamanho em **7 dias**; frete da primeira troca grátis? (hoje o texto diz "a gente combina").
- "A pessoa que ganhou de presente pode trocar o tamanho" e "reenvio por endereço errado tem frete à parte"
  (página de trocas/entregas).
- Cidades atendidas pelo WhatsApp: Novo Repartimento, Tucuruí, Breu Branco, Pacajá, Jacundá, Goianésia do Pará
  e Itupiranga (faixas de CEP em `src/lib/loja.ts`).
- Tabela de medidas padrão (conferir peça por peça com a do fornecedor).
- Ainda **não** está no site (esperando confirmação): embalagem discreta, preço da embalagem de presente,
  parcelas sem juros, formas de pagamento específicas.

## Pendências do sócio

- [ ] Cadastrar os produtos na Shopify (operacao.md, item 2.5) e tirar o `# ` das linhas da Shopify no `.env.local`.
      Andamento (26/11/2026): 28 peças parecidas com as do Instagram importadas no DSers (lista de importação).
      Regra de preço do DSers: custo da peça × 3,1 a 10 por faixa (cobre imposto, frete de US$ 3,50 e margem de
      2,5×), centavos ,90. 16 já com nome, descrição, coleções e cores em português; 1 enviada à Shopify como
      rascunho ("Camisola de cetim com renda"). Falta: terminar as outras 12, enviar todas como rascunho, pôr a tag
      `importado` em todas (Shopify > Produtos > selecionar > Adicionar tags) e o sócio aprovar os preços.
- [ ] Mercado Pago com Pix "personalizado" e decisão das parcelas (2.6).
- [ ] Valores do frete por região (os do site são de exemplo) e a mesma tabela na Shopify (2.7).
- [ ] Pixel e token da API de Conversões (3).
- [x] GitHub: código enviado em 01/12/2026 para davidsantdev/ecommerce-velluto. Está **público**; o sócio vai
      mudar para privado (Settings > Danger Zone > Change visibility).
- [ ] Vercel: criar o projeto e, no lançamento, trocar o domínio (5).
- [ ] CNPJ ou CPF e e-mail de contato (aparecem na política de privacidade e nos termos: `src/lib/loja.ts`).
- [ ] Revisar os textos das políticas.

## Checklist antes de vender

- [ ] Domínio próprio apontando para o site e para o checkout
- [ ] Pagamento testado (Pix e cartão) com um pedido real de valor baixo, depois estornado
- [ ] Frete testado para a nossa cidade, para o estado e para o outro lado do Brasil
- [ ] Guia de medidas conferido peça por peça com a tabela do fornecedor
- [ ] Lista de presentes testada do início ao fim (já testada no modo demonstração: criar, compartilhar,
      presentear, reservar e marcar como comprado pelo webhook)
- [ ] E-mails da Shopify em português e com a nossa marca
- [ ] Políticas (trocas, privacidade, entregas) publicadas
- [ ] Pixel e API de Conversões conferidos no Gerenciador de Eventos
- [ ] Teste completo no celular, do anúncio até o "pedido confirmado"

## IDs e contas

- Shopify: (a preencher)
- Meta (Pixel, Catálogo): (a preencher)
- Domínio: www.donnavelluto.com.br (HostGator; aponta para a Vercel, projeto `velluto`)
- GitHub do site atual: davidsantdev/velluto. Loja nova: davidsantdev/ecommerce-velluto (branch main)

## Comandos

```bash
npm install                 # instala as dependências (só na primeira vez)
npm run dev                 # site em modo de desenvolvimento: http://localhost:3000
npm run verificar           # tipos + lint + build (rodar antes de publicar)
npm run build && npm start  # versão de produção
npm run shopify:configurar  # cria metaobjetos e webhooks na Shopify (uma vez, com o .env.local pronto)
```

## Onde mexer

| O quê | Onde |
| --- | --- |
| WhatsApp, Instagram, avisos da faixa, Natal | `src/lib/site.ts` |
| Frete grátis, preparo, cidades da região, trocas, empresa | `src/lib/loja.ts` |
| Tabelas de medidas | `src/lib/medidas.ts` |
| Prazos estimados por região | `src/lib/frete/estimativa.ts` |
| Catálogo de demonstração | `src/lib/catalogo/demo.ts` |
| Textos das políticas | `src/app/trocas-e-devolucoes`, `entregas-e-prazos`, `privacidade`, `termos`... |
