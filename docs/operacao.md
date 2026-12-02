# Operação da loja VELLUTO: passo a passo

Guia para o dia a dia e para ligar cada serviço. Senha, CPF/CNPJ, dados bancários e aceite de termos
são sempre digitados por você. Onde aparecer **(você)**, é uma tarefa sua; o resto eu faço quando
tiver acesso.

---

## 1. Como o site funciona

- **Shopify é o cérebro:** produtos, estoque por tamanho, checkout, pagamentos, pedidos, e-mails e contas
  das clientes. Você trabalha no painel e no app da Shopify no celular.
- **O site (www.donnavelluto.com.br) é a vitrine:** mostra os produtos da Shopify com o visual VELLUTO,
  calcula o prazo de entrega, guia de medidas, lista do chá etc. Na hora de pagar, a cliente vai para o
  checkout da Shopify.
- **Sem a Shopify configurada**, o site funciona em **modo demonstração**: catálogo de exemplo e pedidos
  fechados pelo WhatsApp (a sacola monta a mensagem com tudo: peças, tamanhos, CEP, data, presente).
- As chaves ficam no arquivo `.env.local` (modelo em `.env.example`). Nunca no código.

---

## 2. Shopify: primeira configuração

### 2.1 Plano e loja ✓ (feito em 22/11/2026)
- Loja `bqfjct-up.myshopify.com`, renomeada de "Minha loja" para **Donna Velluto**.
- Plano **Basic** (R$ 5/mês até 23/02/2027, depois R$ 99/mês). Moeda BRL, checkout em português (Brasil).
- O "frete calculado por transportadora" da Shopify só vem nos planos **Advanced e Plus**; no Basic usamos
  uma das saídas do item 2.7.

### 2.2 Token do catálogo (Storefront API) ✓ (feito em 22/11/2026)
- Canal **Headless** instalado, com a vitrine **"Donna Velluto Headless"**. O token público já está no
  `.env.local`, comentado: quando os produtos estiverem cadastrados, apague o `# ` das duas linhas da Shopify.
- Permissões conferidas: produtos, tags, coleções, carrinho e checkout.
- Em cada produto, deixe o canal **Headless** marcado em "Canais de vendas", senão ele não aparece no site.
- Na Vercel, copie as mesmas duas linhas em **Settings > Environment Variables**.

### 2.3 Onde o site guarda as listas do chá e os avisos de estoque
Na Vercel o site não tem "disco" para guardar arquivos. Escolha um:
- **A. Redis grátis da Vercel (recomendado, 2 cliques):** no projeto da Vercel > **Storage** > **Upstash for
  Redis** > Create (plano grátis) > **Connect** ao projeto. As chaves (`KV_REST_API_URL` e
  `KV_REST_API_TOKEN`) entram sozinhas. Depois, faça um novo deploy.
- **B. Na Shopify (avançado):** a Shopify mudou a criação de apps para o **Dev Dashboard**
  (Configurações > Apps > "Desenvolver apps no Dev Dashboard"). Com um app de lá instalado na loja, coloque
  `SHOPIFY_ADMIN_TOKEN` no `.env.local` e rode `npm run shopify:configurar`: as listas e os avisos aparecem
  em **Conteúdo > Metaobjetos**. Escopos: `read_products`, `read_inventory`, `read_orders`,
  `read_metaobject_definitions`, `write_metaobject_definitions`, `read_metaobjects`, `write_metaobjects`,
  `read_customers`, `write_customers` (os dois últimos põem quem assina as novidades direto nos clientes).
- **C. Servidor próprio (VPS):** não precisa de nada; o site grava na pasta `.data` (ou em `DATA_DIR`).

### 2.3.1 Webhooks (depois que o site novo estiver no ar)
Configurações > **Notificações** > **Webhooks** > **Criar webhook**, formato JSON, URL
`https://www.donnavelluto.com.br/api/webhooks/shopify`, um para cada evento:
**Pagamento do pedido**, **Criação de produto**, **Atualização de produto**, **Exclusão de produto**,
**Atualização de coleção** e **Atualização do nível de estoque**.
Embaixo da lista aparece "Seus webhooks serão assinados com…": copie esse código para
`SHOPIFY_WEBHOOK_SECRET` (no `.env.local` e na Vercel).
Não crie antes do lançamento: com o site antigo no ar, a Shopify recebe erro e apaga os webhooks.

### 2.4 Conta da cliente (login por código no e-mail) ✓
- A loja já usa as contas novas (código por e-mail, sem senha). O endereço
  `https://shopify.com/100457218366/account` está no `.env.local` (`NEXT_PUBLIC_SHOPIFY_ACCOUNT_URL`).
- No site, **Minha conta > entrar com meu e-mail** abre essa página: pedidos, rastreio, endereços.
  "Meus tamanhos", favoritos e listas ficam no site.
- Para "comprar de novo", devolução e cancelamento pela conta: Configurações > Contas de clientes >
  **Ações do pedido** (decisão sua).
- **O cadastro de clientes é a Shopify** (Clientes): quem compra, quem entra na conta e quem assina as
  novidades fica lá, com o consentimento de e-mail registrado. Não existe outro banco de clientes.

### 2.4.1 Novidades por e-mail (você)
O site tem o cadastro "receba as novidades" no rodapé e em Minha conta, e no "me avise quando voltar".
1. **Caixinha no pagamento:** Configurações > **Checkout** > **Opções de marketing** > ligue
   "Mostrar caixa de seleção para inscrição de marketing por e-mail" (deixe **desmarcada** por padrão).
2. **App de envio:** Shopify App Store > **Shopify Email** (da própria Shopify) > Instalar. É grátis até
   10 mil e-mails por mês. Ele já manda só para quem aceitou e põe o link de descadastro em cada e-mail.
3. **Mandar uma campanha:** Marketing > Criar campanha > Shopify Email > escolha um modelo, troque o texto
   e as fotos, público "Clientes inscritos no marketing por e-mail" > Enviar (dá para mandar um teste antes).
4. **Onde caem os cadastros do site:**
   - com o token da Admin API (2.3, opção B): direto em **Clientes**, com a tag `novidades`;
   - sem o token: no Redis (Vercel) ou na pasta `.data`. Para levar à Shopify, rode
     `npm run novidades:exportar` e importe o arquivo em **Clientes > Importar**. Depois apague o arquivo.

### 2.5 Cadastro de produtos (o que o site entende)
| Campo na Shopify | Como preencher |
| --- | --- |
| Opções da variante | **Cor** e **Tamanho** (exatamente esses nomes). Estoque por tamanho e cor em cada variante. |
| Tipo de produto | Conjunto, Sutiã (ou Top), Calcinha, Body, Corpete, Camisola, Pijama, Robe, Slip, Biquíni, Maiô, Saída de praia, Acessório ou Sensual. Define o guia de medidas e a **seção** da peça: os círculos de seções (Conjuntos, Sutiãs e tops, Bodies, Camisolas...) na página inicial, em Categorias e no topo de cada coleção aparecem sozinhos quando existe peça daquele tipo. |
| Coleções | Categorias do site (01/12/2026, nesta ordem): **Lingerie**, **Pijamas**, **Camisolas**, **Personalizados**, **Linha Sex Shop** e **Beachwear**. Lingerie, Pijamas, Camisolas, Sex Shop e Beachwear juntam as peças sozinhas pelo **Tipo de produto** (Pijamas = pijama e robe; Camisolas = camisola e slip; Beachwear = biquíni, maiô e saída de praia; Sex Shop = sensual), então não precisa pôr a peça em coleção para ela aparecer lá. **Personalizados** precisa de uma coleção na Shopify com o identificador `personalizados` (ainda não criada). As ocasiões continuam por coleção: Chá de lingerie, Noiva e lua de mel, Presente, Dia dos Namorados, Dia a dia. Sleepwear, Noiva e Premium saíram do menu (as páginas continuam no ar). Não mude o identificador (URL) das coleções; a de Beachwear continua `moda-praia`. |
| Tag `fornecedor` | Peça de **dropshipping** (aparece como "sob encomenda"). |
| Tag `prazo:3-6` | Dias úteis até o fornecedor postar (só nas peças `fornecedor`). |
| Tag `modelo:aurora` | Junta sutiã e calcinha do mesmo modelo em "complete o conjunto". |
| Tag `selo:novidade` | Selo na foto ("novidade", "bride era"...). |
| Tag `mais-vendido` | Entra em "peças em destaque" na página inicial. |
| Tag `adulto` | Produto +18: fora da página inicial, da busca, do Google e do catálogo do Meta. |
| Descrição | Parágrafos = texto da peça. Itens de lista (ou linhas começando com "-") viram a lista de detalhes. |
| Peso | Preencha (ex.: 0,15 kg): é usado no cálculo do frete. |
| Fotos | Foto da peça em destaque (como as do Instagram). Anúncio de lingerie no Meta é reprovado com pose sensual. |

Preço "de/por" (comparar com): só use se o preço "de" foi praticado de verdade.

### 2.6 Pagamento: Mercado Pago (você)
1. Crie a conta no Mercado Pago (com o CPF ou o CNPJ da empresa) e cadastre as **chaves Pix**.
2. Na Shopify: Configurações > **Pagamentos** > instale **Mercado Pago Pix** e **Mercado Pago Cartões**
   (e boleto, se quiser, pelo **Checkout Pro**).
3. **Pix (importante):** no app Mercado Pago Pix > Gerenciar > Configurar > "Escolher como exibir o Pix",
   o modo **"Pix sem redirecionamento"** vence em **7 minutos** (é o que derrubou pedidos na outra loja).
   Use **"Pix personalizado"**, onde o prazo de vencimento é configurável, e coloque um prazo longo
   (sugestão: 24 horas).
4. **Cartão:** no app Mercado Pago Cartões > "Configuração de parcelas e taxas". Por padrão, os juros do
   parcelamento ficam com a cliente; "parcelas sem acréscimo" saem do nosso bolso. **Decisão sua**:
   sugiro até 3x sem juros acima de R$ 150 e o resto com juros, conferindo a taxa no painel do Mercado Pago.
5. Configurações > **Checkout**: forma de contato **e-mail**; peça **CPF** (necessário para nota e transporte).

### 2.7 Frete: valor fixo por região, etiquetas pela SuperFrete (decidido em 02/12/2026)
- **A tabela:** fica em `src/lib/loja.ts` (`frete.regioes`): Pará, Norte, Nordeste, Centro-Oeste, Sudeste e
  Sul, com os estados de cada uma e o valor. Dá para pôr um segundo valor, `expressa`, numa região: aí aparece
  também a opção "mais rápida" (SEDEX). O site mostra a tabela na página da peça, na sacola, na mensagem do
  WhatsApp, em Entregas e prazos e nas Perguntas frequentes. Os valores atuais são **de exemplo**.
- **Como chegar nos valores:** no painel da SuperFrete, cote o pacote de sempre (com 1 ou 2 peças) para a
  capital e para a cidade mais distante de cada região, e use o **maior** valor da região (arredondado), para o
  frete fixo cobrir a cidade mais cara.
- **Na Shopify (o pagamento precisa cobrar igual):** Configurações > **Envio e entrega** > Perfil geral > crie
  uma zona para cada região, com os mesmos estados e o mesmo valor (taxa "Envio com rastreio"; e "Mais rápida",
  se usar `expressa`). Na taxa normal, ative **grátis em pedidos acima de R$ 199** (`loja.freteGratis`). Mudou um
  valor? Mude nos dois lugares. (O plano Basic não aceita frete calculado por app no pagamento; por isso a
  tabela.)
- **Retirada e entrega na cidade:** em Envio e entrega, ative **Retirada no local** (endereço, horário e
  instruções que vão no e-mail "pedido pronto") e **Entrega local** (CEPs de Novo Repartimento: 68473 e 68474).
  No site, quem é de Novo Repartimento vê "Retirar na cidade" (grátis) e "Entrega na cidade" (valor em
  `frete.entregaNaCidade`, ou combinado pelo WhatsApp).
- **Etiquetas:** no painel da SuperFrete (sem mensalidade, aceita CPF). O app SuperFrete da Shopify lê os
  pedidos para emitir as etiquetas (conferir no primeiro pedido).

### 2.8 E-mails, políticas e domínio
1. Configurações > **Notificações**: confira que estão em português, coloque o logo e as cores
   (vinho #5c1320, dourado #d3aa80).
2. Configurações > **Políticas**: cole os textos das páginas do site (trocas, privacidade, termos, entregas).
3. **Domínio do checkout:** em Configurações > Domínios, conecte `checkout.donnavelluto.com.br` (CNAME
   para `shops.myshopify.com` na HostGator). Assim o pagamento aparece com o nosso endereço.

### 2.9 Descontos de kit (automáticos)
- **Sutiã + calcinha do mesmo modelo:** Descontos > Criar > **Compre X, ganhe Y**: compre o sutiã, ganhe
  X% na calcinha do mesmo modelo.
- **Leve 3 calcinhas:** Descontos > **Valor fixo ou porcentagem em produtos**, coleção das calcinhas,
  quantidade mínima 3.
- Os descontos automáticos aparecem no checkout; a sacola avisa "descontos de kit calculados no pagamento".

---

## 3. Meta (Instagram e Facebook)

1. **Gerenciador de Eventos** > Conectar dados > Web > crie o **Pixel**. Copie o ID para
   `NEXT_PUBLIC_META_PIXEL_ID`.
2. No Pixel > Configurações > **API de Conversões** > Gerar token. Copie para `META_CAPI_TOKEN`.
3. **Compra no checkout da Shopify:** Configurações > **Eventos de clientes** > Adicionar pixel
   personalizado ("Meta Compra"), permissão **Marketing**, e cole (trocando o ID):
   ```js
   const PIXEL = "SEU_PIXEL_ID";
   !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
   fbq("init", PIXEL);
   analytics.subscribe("checkout_completed", (event) => {
     const c = event.data.checkout;
     const id = (v) => String(v ?? "").split("/").pop();
     fbq("track", "Purchase", {
       value: Number(c.totalPrice?.amount ?? 0),
       currency: c.currencyCode,
       content_type: "product",
       content_ids: c.lineItems.map((l) => id(l.variant?.id)),
     }, { eventID: id(c.order?.id) });
   });
   ```
   O servidor manda a mesma compra pela API de Conversões com o mesmo id (número do pedido), e o Meta
   junta as duas (deduplicação). As UTMs e o fbclid da chegada vão no pedido, em "Detalhes adicionais".
4. **Catálogo:** Commerce Manager > Catálogo > Fontes de dados > **Feed de dados** > URL
   `https://www.donnavelluto.com.br/feeds/produtos.xml`, atualização diária. Tem cor, tamanho, gênero e
   faixa etária por variante; produtos +18 ficam de fora.
5. **Testar:** coloque `META_TEST_EVENT_CODE` (Gerenciador de Eventos > Testar eventos) e faça um pedido.
   Depois apague essa linha.
6. **Regras de anúncio de lingerie:** foto do produto (peça na pelúcia, no manequim), conforto e ocasião.
   Nada de pose sensual nem foco no corpo. As páginas de produto e coleção já seguem essa linha.

## 4. Google
- **Merchant Center** > Produtos > Feeds > adicionar feed por URL:
  `https://www.donnavelluto.com.br/feeds/produtos.xml`.
- **Search Console:** adicione o domínio e envie `https://www.donnavelluto.com.br/sitemap.xml`.

---

## 5. Publicação

### Vercel (recomendado: o site atual já está lá)
1. **(você)** Crie no GitHub um repositório **privado** e **vazio** chamado `donna-velluto`.
   Eu envio o código com `git push`.
2. **(você)** Na Vercel: **Add New > Project** > importe `donna-velluto` > em **Environment Variables**,
   cole o conteúdo do `.env.local` > **Deploy**. Teste no endereço `.vercel.app`.
3. **Trocar o site no ar:** no projeto antigo `velluto` > Settings > Domains, remova
   `www.donnavelluto.com.br` e `donnavelluto.com.br`; no projeto novo, adicione os dois. O DNS da HostGator
   já aponta para a Vercel, então a troca é na hora. Para voltar atrás, é só inverter.

### Servidor próprio (VPS, porta 3002)
Primeira vez:
```bash
git clone https://github.com/SEU_USUARIO/donna-velluto.git /var/www/donna-velluto
cd /var/www/donna-velluto && cp .env.example .env.local && nano .env.local
npm ci && npm run build
pm2 start npm --name donna-velluto -- start -- -p 3002 && pm2 save
```
Para publicar cada atualização:
```bash
cd /var/www/donna-velluto && git pull && npm ci && npm run build && pm2 restart donna-velluto
```
No nginx, um `server` para `donnavelluto.com.br` com `proxy_pass http://127.0.0.1:3002;` e o certificado
com `certbot --nginx`.

---

## 6. Dia a dia

- **Pedido pago:** chega no app da Shopify. A "Data desejada", o bilhete de presente, "sem preço na nota",
  a lista do chá e a origem (UTMs) aparecem em **Detalhes adicionais** do pedido. Priorize pela data.
- **Enviou?** Lance o código de rastreio no pedido com **"Notificar cliente" ligado**: o e-mail vai sozinho.
- **Peça sob encomenda (dropshipping):** faça o pedido no fornecedor com o endereço da cliente e lance o
  rastreio do fornecedor no pedido da Shopify.
- **Pedido pelo WhatsApp:** a mensagem já vem com peças, tamanhos, CEP, forma de entrega, data e presente.
  Confirme o estoque, mande o Pix ou o link de pagamento e registre o pedido na Shopify (Pedidos > Criar pedido).
- **Cliente de Novo Repartimento e região:** o site manda para o WhatsApp quando as peças são de pronta
  entrega. Cidades da região: `src/lib/loja.ts` (conferir a lista).
- **Listas do chá:** Shopify > Conteúdo > Metaobjetos > "Lista do chá (site)". Presentes pagos pelo site
  são marcados como comprados sozinhos; os do WhatsApp ficam "reservados" por 3 dias (a noiva pode liberar).
- **Avisos de "voltou ao estoque":** Shopify > Conteúdo > Metaobjetos > "Aviso de estoque (site)". Quando a
  peça voltar, mande o aviso (só para quem marcou que aceita novidades você pode mandar promoções).
- **Avaliações com foto:** instale um app de avaliações (ex.: Judge.me, plano grátis) que pede a avaliação
  alguns dias depois da entrega. Só avaliações de clientes reais.
- **Natal:** depois das festas, em `src/lib/site.ts`, mude `natal.ativo` para `false`.
- **Frete grátis, prazo de preparo, troca:** valores em `src/lib/loja.ts`.
