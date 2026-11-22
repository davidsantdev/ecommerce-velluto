// Dados fixos da marca. Mude aqui e o site inteiro acompanha.
export const site = {
  nome: "Donna Velluto",
  marca: "Velluto",
  assinatura: "lingerie • sleepwear • swimwear",
  frase: "o look começa pela lingerie.",
  url: "https://donnavelluto.com.br",
  whatsapp: "5594991318190",
  whatsappExibicao: "(94) 99131-8190",
  instagram: "donnavelluto",
  cidade: "Novo Repartimento",
  uf: "PA",
  // Dias úteis para separar e postar um pedido de pronta entrega.
  preparoDias: { min: 1, max: 2 },
} as const;

export function linkWhatsApp(mensagem?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}

export const linkInstagram = `https://instagram.com/${site.instagram}`;
