"use server";

// Leva a sacola para o checkout da Shopify (pagamento, frete e nota ficam lá).
import { storefront, shopifyAtivo } from "@/lib/shopify/storefront";
import { buscarLista, reservarItens } from "@/lib/servidor/listas";
import { inteiro, texto, textoLongo } from "@/lib/servidor/validar";

type LinhaEntrada = { varianteId: string; quantidade: number; lista?: { id: string; itemId: string } };
type Entrada = { linhas: LinhaEntrada[]; atributos: { chave: string; valor: string }[]; nota?: string };

const CHAVE_VALIDA = /^[_A-Za-zÀ-ú0-9 ]{1,40}$/;

const CRIAR = /* GraphQL */ `
  mutation Criar($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        checkoutUrl
      }
      userErrors {
        message
      }
    }
  }
`;

type Resultado = { cartCreate: { cart: { checkoutUrl: string } | null; userErrors: { message: string }[] } };

export async function iniciarCheckout(entrada: Entrada): Promise<{ url: string } | { erro: string }> {
  if (!shopifyAtivo) return { erro: "O pagamento pelo site ainda não está ligado." };

  const linhas = (Array.isArray(entrada?.linhas) ? entrada.linhas : []).slice(0, 50).flatMap((l) => {
    const varianteId = texto(l?.varianteId, 120);
    const quantidade = inteiro(l?.quantidade, 1, 10);
    if (!varianteId.startsWith("gid://shopify/ProductVariant/") || !quantidade) return [];
    const lista = l.lista ? { id: texto(l.lista.id, 20), itemId: texto(l.lista.itemId, 20) } : undefined;
    return [{ varianteId, quantidade, lista }];
  });
  if (linhas.length === 0) return { erro: "Sua sacola está vazia." };

  const atributos = (Array.isArray(entrada?.atributos) ? entrada.atributos : [])
    .slice(0, 25)
    .map((a) => ({ key: texto(a?.chave, 40), value: textoLongo(a?.valor, 500) }))
    .filter((a) => CHAVE_VALIDA.test(a.key) && a.value);

  // Presente para uma lista com entrega na casa da noiva: o endereço já vai preenchido.
  const idsListas = [...new Set(linhas.map((l) => l.lista?.id).filter(Boolean))] as string[];
  let endereco: Record<string, string> | null = null;
  if (idsListas.length === 1 && linhas.every((l) => l.lista)) {
    const lista = await buscarLista(idsListas[0]);
    const e = lista?.entrega.tipo === "noiva" ? lista.entrega.endereco : undefined;
    if (e) {
      const [primeiro, ...resto] = e.nome.split(" ");
      endereco = {
        firstName: primeiro,
        lastName: resto.join(" ") || primeiro,
        address1: `${e.rua}, ${e.numero}`,
        address2: [e.complemento, e.bairro].filter(Boolean).join(" - "),
        city: e.cidade,
        province: e.uf,
        zip: e.cep,
        country: "BR",
      };
    }
  }

  const input = {
    lines: linhas.map((l) => ({
      merchandiseId: l.varianteId,
      quantity: l.quantidade,
      attributes: l.lista
        ? [
            { key: "_lista_id", value: l.lista.id },
            { key: "_lista_item", value: l.lista.itemId },
          ]
        : [],
    })),
    attributes: atributos,
    note: textoLongo(entrada?.nota, 500) || undefined,
    buyerIdentity: {
      countryCode: "BR",
      ...(endereco ? { deliveryAddressPreferences: [{ deliveryAddress: endereco }] } : {}),
    },
  };

  try {
    let dados = await storefront<Resultado>(CRIAR, { input }).catch(() => null);
    // Se a versão da API não aceitar o endereço preenchido, tenta de novo sem ele.
    if (!dados?.cartCreate.cart && endereco) {
      dados = await storefront<Resultado>(CRIAR, { input: { ...input, buyerIdentity: { countryCode: "BR" } } });
    }
    const url = dados?.cartCreate.cart?.checkoutUrl;
    if (!url) {
      console.error("[checkout]", dados?.cartCreate.userErrors);
      return { erro: "Não conseguimos abrir o pagamento. Tente de novo ou chame a gente no WhatsApp." };
    }
    for (const id of idsListas) {
      const itens = linhas.filter((l) => l.lista?.id === id).map((l) => l.lista!.itemId);
      await reservarItens(id, itens, "uma convidada").catch(() => 0);
    }
    return { url };
  } catch (erro) {
    console.error("[checkout]", erro);
    return { erro: "Não conseguimos abrir o pagamento. Tente de novo ou chame a gente no WhatsApp." };
  }
}
