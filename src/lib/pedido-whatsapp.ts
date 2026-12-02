// Monta a mensagem do pedido para o WhatsApp (quando a Shopify não está ligada,
// ou quando a cliente é da região e prefere combinar a entrega).
import { formatarPreco } from "@/lib/format";
import type { OpcaoEntrega } from "@/lib/frete/estimativa";
import { dataLonga } from "@/lib/frete/datas";
import { mascararCep } from "@/lib/frete/cep";
import type { Entrega, Sacola } from "@/lib/sacola";

type Dados = {
  sacola: Sacola;
  entrega: Entrega;
  nome: string;
  pagamento: string;
  opcao?: OpcaoEntrega | null;
  cidadeRegiao?: string | null;
  freteGratis: boolean;
};

export function mensagemDoPedido({ sacola, entrega, nome, pagamento, opcao, cidadeRegiao, freteGratis }: Dados) {
  const linhas = sacola.linhas.map((l) => {
    const detalhes = [l.cor !== "Único" ? l.cor : null, l.tamanho !== "Único" ? `tam. ${l.tamanho}` : null]
      .filter(Boolean)
      .join(", ");
    const lista = l.lista ? ` 🎁 lista de ${l.lista.noiva}` : "";
    return `• ${l.quantidade}x ${l.titulo}${detalhes ? ` (${detalhes})` : ""} — ${formatarPreco(l.preco * l.quantidade)}${lista}`;
  });
  const subtotal = sacola.linhas.reduce((t, l) => t + l.preco * l.quantidade, 0);

  const partes = [
    `Oi! Sou ${nome.trim()} e quero fazer este pedido pelo site da VELLUTO 💗`,
    "",
    ...linhas,
    "",
    `Subtotal: ${formatarPreco(subtotal)}${freteGratis ? " (com frete grátis)" : ""}`,
  ];

  if (entrega.cep) {
    partes.push(`CEP: ${mascararCep(entrega.cep)}${cidadeRegiao ? ` (${cidadeRegiao})` : ""}`);
  }
  if (opcao) {
    const frete = opcao.preco === undefined ? "" : opcao.preco === 0 ? " (grátis)" : ` (${formatarPreco(opcao.preco)})`;
    partes.push(`Entrega: ${opcao.nome.toLowerCase()}${frete}, ${opcao.detalhe}`);
    if (opcao.preco) partes.push(`Total com frete: ${formatarPreco(subtotal + opcao.preco)}`);
  }
  if (entrega.dataDesejada) {
    partes.push(`Preciso receber até: ${dataLonga(entrega.dataDesejada)}`);
  }
  if (sacola.presente) {
    partes.push(
      `É presente${sacola.semPreco ? ", sem preço na nota" : ""}.${sacola.bilhete.trim() ? ` Bilhete: "${sacola.bilhete.trim()}"` : ""}`,
    );
  }
  if (pagamento) partes.push(`Pagamento: ${pagamento}`);
  partes.push("", "Pode confirmar pra mim?");

  return partes.join("\n");
}
