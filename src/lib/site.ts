// Dados fixos da marca. Mude aqui e o site inteiro acompanha.
// Os textos e o tema de Natal vêm do site atual (pasta Documents/velluto).

export const site = {
  nome: "Donna Velluto",
  marca: "VELLUTO",
  assinatura: "lingerie • sleepwear • swimwear",
  frase: "o look começa pela lingerie.",
  url: "https://www.donnavelluto.com.br",
  // Dias úteis para separar e postar um pedido de pronta entrega.
  preparoDias: { min: 1, max: 2 },
} as const;

export const contact = {
  whatsappNumber: "5594991318190",
  whatsappDisplay: "(94) 99131-8190",
  instagramHandle: "@donnavelluto",
  instagramUrl: "https://www.instagram.com/donnavelluto/",
  city: "Novo Repartimento",
  region: "Novo Repartimento e região",
  state: "Pará",
};

export const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export function whatsappLink(message = "Oi! Vim pelo site da VELLUTO e quero fazer um pedido 💗") {
  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Tema de Natal: cena animada nas laterais do topo (árvores, Papai Noel, rena,
 * trenó), neve dourada, bolinhas, recados de Natal na faixa e a seção de
 * presentes. Depois das festas, mude `ativo` para `false`.
 */
export const natal = {
  ativo: true,
  announcements: ["natal VELLUTO", "presentes delicados pra quem você ama"],
  message: "Oi! Vim pelo site e quero ajuda pra escolher um presente de Natal 🎁",
  ideas: [
    {
      icon: "gift",
      title: "pra presentear.",
      text: "peças fáceis de acertar. na dúvida do tamanho, a gente ajuda a escolher.",
      href: "/colecoes/presente",
    },
    {
      icon: "nightgown",
      title: "pras noites de festa.",
      text: "pijamas de cetim e camisolas pra deixar as noites de fim de ano ainda mais especiais.",
      href: "/colecoes/sleepwear",
    },
    {
      icon: "bow",
      title: "pra você.",
      text: "porque você também merece um presente. compra sim, deusa!",
      href: "/colecoes/lingerie",
    },
  ],
} as const;

export const announcements = [
  "delicada nos detalhes",
  `${contact.region}: pedidos pelo WhatsApp`,
  "lingerie • sleepwear • swimwear",
  `siga ${contact.instagramHandle}`,
];

export const steps = [
  {
    title: "escolha.",
    text: "veja as peças, escolha a cor e o tamanho. na dúvida do tamanho, a gente te ajuda.",
  },
  {
    title: "peça.",
    text: "finalize pelo site ou chame a gente no WhatsApp, como preferir.",
  },
  {
    title: "receba.",
    text: `enviamos para todo o Brasil. em ${contact.region}, a entrega é combinada com você.`,
  },
];
