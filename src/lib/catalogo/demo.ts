// CATÁLOGO DE DEMONSTRAÇÃO. Preços e estoque são ilustrativos.
// As fotos são as do site atual; as peças sem foto mostram o emblema.
// Será trocado pelos produtos reais da Shopify.
import calcinhas from "@/assets/pecas/calcinhas.jpg";
import conjuntoEleonor from "@/assets/pecas/conjunto-eleonor.jpg";
import linhaNoiva from "@/assets/pecas/linha-noiva.jpg";
import linhaPremium from "@/assets/pecas/linha-premium.jpg";
import pijamas from "@/assets/pecas/pijamas.jpg";
import sexshop from "@/assets/pecas/sexshop.jpg";
import eleonorDetalhe from "@/assets/instagram/eleonor-detalhe.jpg";
import personalidade from "@/assets/instagram/personalidade.jpg";
import pijamaChampanhe from "@/assets/instagram/pijama-champanhe.jpg";
import rendaCoracoes from "@/assets/instagram/renda-coracoes.jpg";
import type { Colecao, Cor, Imagem, Origem, Produto, TipoPeca } from "./tipos";

const C = {
  preto: { nome: "Preto", hex: "#1d1517" },
  branco: { nome: "Branco", hex: "#f4efe8" },
  vermelho: { nome: "Vermelho", hex: "#8e1426" },
  marrom: { nome: "Marrom", hex: "#5a3424" },
  rose: { nome: "Rosé", hex: "#d4949a" },
  nude: { nome: "Nude", hex: "#d8b9a3" },
  vinho: { nome: "Vinho", hex: "#5c1320" },
  chocolate: { nome: "Chocolate", hex: "#4a2c22" },
  champanhe: { nome: "Champanhe", hex: "#e6d3b3" },
  azul: { nome: "Azul-marinho", hex: "#1f2b4a" },
  verde: { nome: "Verde-oliva", hex: "#59603f" },
  lilas: { nome: "Lilás", hex: "#b7a3c9" },
  rosa: { nome: "Rosa", hex: "#e58fb0" },
  roxo: { nome: "Roxo", hex: "#6b3f8f" },
} satisfies Record<string, Cor>;

const TAM_ROUPA = ["P", "M", "G", "GG"];
const TAM_SUTIA = ["40", "42", "44", "46", "48"];

const foto = (src: Imagem["src"], alt: string): Imagem => ({ src, alt });

const FOTOS = {
  eleonor: foto(
    conjuntoEleonor,
    "Conjunto Eleonor em tule bordado nas cores vermelho, branco, preto, marrom e rosé, sobre pelúcia",
  ),
  eleonorDetalhe: foto(eleonorDetalhe, "Detalhe do bordado rosé e do laço de cetim do Conjunto Eleonor"),
  calcinhas: foto(
    calcinhas,
    "Calcinhas preta, branca e vermelha com detalhe de pérolas e etiquetas VELLUTO, sobre pelúcia creme",
  ),
  pijamas: foto(
    pijamas,
    "Pijamas de cetim nas cores vinho, chocolate e champanhe com etiqueta VELLUTO, sobre pelúcia creme",
  ),
  pijamaChampanhe: foto(pijamaChampanhe, "Pijama de cetim champanhe com etiqueta VELLUTO"),
  noiva: foto(
    linhaNoiva,
    "Conjunto branco de renda e tule com laços de cetim e pingente de coração dourado, sobre pelúcia",
  ),
  coracoes: foto(rendaCoracoes, "Conjunto branco de renda com argolas de coração douradas"),
  premium: foto(linhaPremium, "Conjunto preto de renda com bojo de cetim vestido em um busto de manequim"),
  personalidade: foto(personalidade, "Conjunto preto de tiras em um busto de manequim"),
  sexshop: foto(
    sexshop,
    "Plugs de metal com pedras em formato de coração vermelha, rosa e roxa, sobre pelúcia creme",
  ),
};

type Base = {
  handle: string;
  titulo: string;
  descricao: string;
  detalhes: string[];
  tipo: TipoPeca;
  preco: number;
  imagens?: Imagem[];
  cores: Cor[];
  tamanhos?: string[];
  colecoes: string[];
  origem?: Origem;
  prazoFornecedor?: { min: number; max: number };
  modelo?: string;
  selo?: string;
  maisVendido?: boolean;
  adulto?: boolean;
  /** Combinações esgotadas, no formato "Cor/Tamanho". */
  esgotados?: string[];
};

function produto({ esgotados: lista = [], tamanhos = TAM_ROUPA, imagens = [], origem = "estoque", ...b }: Base): Produto {
  const esgotados = new Set(lista);
  return {
    ...b,
    id: `demo-${b.handle}`,
    imagens,
    tamanhos,
    origem,
    variantes: b.cores.flatMap((cor) =>
      tamanhos.map((tamanho) => ({
        id: `demo-${b.handle}-${cor.nome}-${tamanho}`,
        cor: cor.nome,
        tamanho,
        disponivel: !esgotados.has(`${cor.nome}/${tamanho}`),
      })),
    ),
  };
}

/**
 * Coleções do site, na ordem do menu. As categorias seguem a lista da Amanda (01/12/2026): Lingerie,
 * Pijamas, Camisolas, Personalizados, Linha Sex Shop e Beachwear por último (ainda sem moda praia).
 * Com `tipos`, a categoria junta sozinha as peças daquele "Tipo de produto", além das que estiverem na
 * coleção de mesmo identificador na Shopify.
 */
export const colecoesDemo: Colecao[] = [
  {
    handle: "lingerie",
    titulo: "Lingerie",
    script: "coleção",
    curto: "lingerie",
    descricao: "seleção de lingeries, conjuntos íntimos e peças que valorizam a feminilidade.",
    grupo: "categoria",
    imagem: FOTOS.eleonor,
    tipos: ["conjunto", "sutia", "calcinha", "body", "corpete"],
  },
  {
    handle: "pijamas",
    titulo: "Pijamas",
    script: "coleção",
    curto: "pijamas",
    descricao: "pijamas e peças de dormir, do básico ao sofisticado.",
    grupo: "categoria",
    imagem: FOTOS.pijamas,
    tipos: ["pijama", "robe"],
  },
  {
    handle: "camisolas",
    titulo: "Camisolas",
    script: "coleção",
    curto: "camisolas",
    descricao: "camisolas em diferentes modelos, com delicadeza, charme e sensualidade.",
    grupo: "categoria",
    tipos: ["camisola", "slip"],
  },
  {
    // Sem tipo de peça próprio: entra o que estiver na coleção "personalizados" da Shopify.
    handle: "personalizados",
    titulo: "Personalizados",
    script: "peças",
    curto: "personalizadas",
    descricao: "peças personalizadas com detalhes exclusivos e opções de personalização.",
    grupo: "categoria",
  },
  {
    handle: "sexshop",
    titulo: "Linha Sex Shop",
    script: "linha",
    curto: "sex shop",
    descricao:
      "produtos íntimos e acessórios sensuais para explorar novas experiências e despertar desejos. para maiores de 18 anos.",
    grupo: "categoria",
    adulto: true,
    tipos: ["sensual"],
  },
  {
    // O identificador continua "moda-praia" (é o da coleção na Shopify).
    handle: "moda-praia",
    titulo: "Beachwear",
    script: "coleção",
    curto: "beachwear",
    descricao: "biquínis, maiôs, saídas de praia e acessórios de moda praia.",
    grupo: "categoria",
    tipos: ["biquini", "maio", "saida-de-praia"],
  },
  // Fora do menu desde 01/12/2026. As páginas continuam no ar para quem tiver o link.
  {
    handle: "sleepwear",
    titulo: "Sleepwear",
    script: "coleção",
    curto: "sleepwear",
    descricao: "pijamas, camisolas e slips.",
    grupo: "categoria",
    imagem: FOTOS.pijamas,
    oculta: true,
  },
  {
    handle: "noiva",
    titulo: "Linha noiva",
    script: "linha",
    curto: "noiva",
    descricao: "a delicadeza e elegância dos conjuntos brancos.",
    grupo: "categoria",
    imagem: FOTOS.noiva,
    oculta: true,
  },
  {
    handle: "premium",
    titulo: "Linha premium",
    script: "linha",
    curto: "premium",
    descricao: "peças sofisticadas, com acabamentos especiais e elegância em cada detalhe.",
    grupo: "categoria",
    imagem: FOTOS.premium,
    oculta: true,
  },
  {
    handle: "cha-de-lingerie",
    titulo: "Chá de lingerie",
    script: "para o",
    curto: "chá de lingerie",
    descricao: "as peças mais pedidas nas listas de chá, no tamanho certo da noiva.",
    grupo: "ocasiao",
    imagem: FOTOS.coracoes,
  },
  {
    handle: "noiva-e-lua-de-mel",
    titulo: "Noiva e lua de mel",
    script: "noiva e",
    curto: "lua de mel",
    descricao: "do dia do sim até a viagem.",
    grupo: "ocasiao",
    imagem: FOTOS.noiva,
  },
  {
    handle: "presente",
    titulo: "Para presentear",
    script: "para",
    curto: "presentear",
    descricao: "um presente delicado diz muito.",
    grupo: "ocasiao",
    imagem: FOTOS.eleonorDetalhe,
  },
  {
    handle: "dia-dos-namorados",
    titulo: "Dia dos Namorados",
    script: "dia dos",
    curto: "namorados",
    descricao: "presentes para celebrar o amor, no 12 de junho e em todos os dias.",
    grupo: "ocasiao",
    imagem: FOTOS.coracoes,
    naInicio: false,
  },
  {
    handle: "dia-a-dia",
    titulo: "Dia a dia",
    script: "para o",
    curto: "dia a dia",
    descricao: "conforto e delicadeza de manhã até a noite.",
    grupo: "ocasiao",
    imagem: FOTOS.calcinhas,
  },
];

export const produtosDemo: Produto[] = [
  produto({
    handle: "conjunto-eleonor",
    titulo: "Conjunto Eleonor",
    descricao:
      "Tule bordado delicado, disponível em cores encantadoras, com laços de cetim que completam cada detalhe.",
    detalhes: ["Tule bordado", "Laços de cetim", "Sutiã com aro"],
    tipo: "conjunto",
    preco: 139.9,
    imagens: [FOTOS.eleonor, FOTOS.eleonorDetalhe],
    cores: [C.vermelho, C.branco, C.preto, C.marrom, C.rose],
    colecoes: ["lingerie", "cha-de-lingerie", "presente", "dia-dos-namorados"],
    selo: "novidade",
    maisVendido: true,
    esgotados: ["Vermelho/GG", "Branco/P"],
  }),
  produto({
    handle: "pijama-de-cetim",
    titulo: "Pijama de cetim",
    descricao:
      "Peça que une conforto, delicadeza e elegância para tornar suas noites ainda mais especiais.",
    detalhes: ["Cetim", "Short e blusa de alças"],
    tipo: "pijama",
    preco: 129.9,
    imagens: [FOTOS.pijamas, FOTOS.pijamaChampanhe],
    cores: [C.vinho, C.chocolate, C.champanhe],
    colecoes: ["sleepwear", "presente", "noiva-e-lua-de-mel"],
    selo: "novidade",
    maisVendido: true,
  }),
  produto({
    handle: "conjunto-noiva-coracao",
    titulo: "Conjunto Noiva Coração",
    descricao: "Renda e tule brancos com laços de cetim e pingente de coração dourado.",
    detalhes: ["Renda e tule", "Laços de cetim", "Pingente de coração dourado"],
    tipo: "conjunto",
    preco: 169.9,
    imagens: [FOTOS.noiva],
    cores: [C.branco],
    colecoes: ["noiva", "noiva-e-lua-de-mel", "cha-de-lingerie"],
    selo: "bride era",
    maisVendido: true,
  }),
  produto({
    handle: "calcinha-perola",
    titulo: "Calcinha Pérola",
    descricao: "Modelo delicado e confortável, com detalhe de pérolas que faz toda a diferença.",
    detalhes: ["Detalhe de pérolas", "Forro de algodão"],
    tipo: "calcinha",
    preco: 44.9,
    imagens: [FOTOS.calcinhas],
    cores: [C.preto, C.branco, C.vermelho],
    colecoes: ["lingerie", "dia-a-dia", "presente"],
    maisVendido: true,
  }),
  produto({
    handle: "conjunto-renda-cetim",
    titulo: "Conjunto Renda e Cetim",
    descricao: "Renda preta com bojo de cetim. Da linha premium, com acabamento especial.",
    detalhes: ["Renda", "Bojo de cetim", "Acabamento premium"],
    tipo: "conjunto",
    preco: 219.9,
    imagens: [FOTOS.premium],
    cores: [C.preto],
    colecoes: ["premium", "presente", "lingerie", "dia-dos-namorados"],
    maisVendido: true,
    esgotados: ["Preto/P"],
  }),
  produto({
    handle: "conjunto-coracoes",
    titulo: "Conjunto Corações",
    descricao: "Renda branca com argolas de coração douradas. Perfeito para a lista do chá.",
    detalhes: ["Renda", "Argolas douradas em formato de coração"],
    tipo: "conjunto",
    preco: 159.9,
    imagens: [FOTOS.coracoes],
    cores: [C.branco],
    colecoes: ["noiva", "cha-de-lingerie", "lingerie"],
    maisVendido: true,
  }),
  produto({
    handle: "conjunto-personalidade",
    titulo: "Conjunto Personalidade",
    descricao: "Conjunto preto de tiras, para quem gosta de presença.",
    detalhes: ["Tiras reguláveis", "Fechamento nas costas"],
    tipo: "conjunto",
    preco: 189.9,
    imagens: [FOTOS.personalidade],
    cores: [C.preto],
    colecoes: ["premium", "lingerie", "dia-dos-namorados"],
  }),
  produto({
    handle: "sutia-aurora",
    titulo: "Sutiã Aurora",
    descricao: "Renda macia com bojo leve. Combina com a Calcinha Aurora, vendida separada.",
    detalhes: ["Renda com elastano", "Bojo leve", "Alças reguláveis"],
    tipo: "sutia",
    preco: 89.9,
    cores: [C.preto, C.nude, C.vinho],
    tamanhos: TAM_SUTIA,
    colecoes: ["lingerie", "dia-a-dia"],
    modelo: "aurora",
    esgotados: ["Vinho/48"],
  }),
  produto({
    handle: "calcinha-aurora",
    titulo: "Calcinha Aurora",
    descricao: "Renda macia com cós confortável. Combina com o Sutiã Aurora.",
    detalhes: ["Renda com elastano", "Forro de algodão"],
    tipo: "calcinha",
    preco: 39.9,
    cores: [C.preto, C.nude, C.vinho],
    colecoes: ["lingerie", "dia-a-dia"],
    modelo: "aurora",
  }),
  produto({
    handle: "body-celeste",
    titulo: "Body Celeste",
    descricao: "Body de renda com decote em V e fechamento com colchetes.",
    detalhes: ["Renda", "Fechamento com colchetes", "Forro de algodão"],
    tipo: "body",
    preco: 149.9,
    cores: [C.preto, C.vinho],
    colecoes: ["lingerie", "presente"],
    origem: "fornecedor",
    prazoFornecedor: { min: 3, max: 5 },
  }),
  produto({
    handle: "camisola-lua",
    titulo: "Camisola Lua",
    descricao: "Cetim leve com alças finas e renda no decote.",
    detalhes: ["Cetim", "Renda no decote", "Alças reguláveis"],
    tipo: "camisola",
    preco: 119.9,
    cores: [C.champanhe, C.vinho, C.preto],
    colecoes: ["sleepwear", "noiva-e-lua-de-mel", "presente", "dia-dos-namorados"],
  }),
  produto({
    handle: "robe-rose",
    titulo: "Robe Rosé",
    descricao: "Robe de cetim com faixa na cintura e renda nas mangas.",
    detalhes: ["Cetim", "Faixa removível", "Renda nas mangas"],
    tipo: "robe",
    preco: 159.9,
    cores: [C.rose, C.branco],
    colecoes: ["sleepwear", "noiva", "noiva-e-lua-de-mel", "cha-de-lingerie"],
    origem: "fornecedor",
    prazoFornecedor: { min: 3, max: 6 },
  }),
  produto({
    handle: "pijama-doce-noite",
    titulo: "Pijama Doce Noite",
    descricao: "Short doll de malha macia com laço. Fresquinho para o calor.",
    detalhes: ["Malha de viscose", "Laço no decote"],
    tipo: "pijama",
    preco: 99.9,
    cores: [C.rose, C.lilas, C.branco],
    colecoes: ["sleepwear", "dia-a-dia"],
  }),
  produto({
    handle: "biquini-riviera",
    titulo: "Biquíni Riviera",
    descricao: "Top cortininha e calcinha com amarração lateral.",
    detalhes: ["Tecido com proteção UV", "Bojo removível"],
    tipo: "biquini",
    preco: 129.9,
    cores: [C.azul, C.verde, C.preto],
    colecoes: ["moda-praia"],
  }),
  produto({
    handle: "maio-capri",
    titulo: "Maiô Capri",
    descricao: "Maiô com decote nas costas e bojo.",
    detalhes: ["Tecido com proteção UV", "Bojo removível"],
    tipo: "maio",
    preco: 149.9,
    cores: [C.preto, C.vermelho],
    colecoes: ["moda-praia"],
    origem: "fornecedor",
    prazoFornecedor: { min: 3, max: 5 },
  }),
  produto({
    handle: "saida-de-praia-ibiza",
    titulo: "Saída de praia Ibiza",
    descricao: "Kimono leve de tecido fluido. Tamanho único.",
    detalhes: ["Viscose", "Tamanho único (veste do P ao G)"],
    tipo: "saida-de-praia",
    preco: 109.9,
    cores: [C.branco, C.champanhe],
    tamanhos: ["Único"],
    colecoes: ["moda-praia"],
  }),
  produto({
    handle: "plug-coracao",
    titulo: "Plug de metal Coração",
    descricao: "Plug de metal com pedra em formato de coração.",
    detalhes: ["Metal", "Pedra em formato de coração"],
    tipo: "sensual",
    preco: 69.9,
    imagens: [FOTOS.sexshop],
    cores: [C.vermelho, C.rosa, C.roxo],
    tamanhos: ["Único"],
    colecoes: ["sexshop"],
    adulto: true,
  }),
];
