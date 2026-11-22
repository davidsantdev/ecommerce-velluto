// CATÁLOGO DE DEMONSTRAÇÃO. Nomes, preços e estoque são ilustrativos.
// Será trocado pelos produtos reais da Shopify.
import type { Colecao, Cor, Produto, TipoPeca, Origem } from "./tipos";

const C = {
  preto: { nome: "Preto", hex: "#1d1517" },
  branco: { nome: "Branco", hex: "#f4efe8" },
  vermelho: { nome: "Vermelho", hex: "#9b1b30" },
  marrom: { nome: "Marrom", hex: "#6b4433" },
  rose: { nome: "Rosé", hex: "#d9a7a0" },
  nude: { nome: "Nude", hex: "#d8b9a3" },
  vinho: { nome: "Vinho", hex: "#5c1a2b" },
  champanhe: { nome: "Champanhe", hex: "#e6d3b3" },
  azul: { nome: "Azul-marinho", hex: "#1f2b4a" },
  verde: { nome: "Verde-oliva", hex: "#59603f" },
  lilas: { nome: "Lilás", hex: "#b7a3c9" },
} satisfies Record<string, Cor>;

const TAM_ROUPA = ["P", "M", "G", "GG"];
const TAM_SUTIA = ["40", "42", "44", "46", "48"];

type Base = {
  handle: string;
  titulo: string;
  descricao: string;
  detalhes: string[];
  tipo: TipoPeca;
  preco: number;
  cores: Cor[];
  tamanhos?: string[];
  colecoes: string[];
  origem?: Origem;
  prazoFornecedor?: { min: number; max: number };
  modelo?: string;
  maisVendido?: boolean;
  novidade?: boolean;
  adulto?: boolean;
  /** Combinações esgotadas, no formato "Cor/Tamanho". */
  esgotados?: string[];
};

function produto(b: Base): Produto {
  const tamanhos = b.tamanhos ?? TAM_ROUPA;
  const esgotados = new Set(b.esgotados ?? []);
  return {
    id: `demo-${b.handle}`,
    handle: b.handle,
    titulo: b.titulo,
    descricao: b.descricao,
    detalhes: b.detalhes,
    tipo: b.tipo,
    preco: b.preco,
    cores: b.cores,
    tamanhos,
    colecoes: b.colecoes,
    origem: b.origem ?? "estoque",
    prazoFornecedor: b.prazoFornecedor,
    modelo: b.modelo,
    maisVendido: b.maisVendido,
    novidade: b.novidade,
    adulto: b.adulto,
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

export const colecoesDemo: Colecao[] = [
  {
    handle: "lingerie",
    titulo: "Lingerie",
    descricao: "Conjuntos, sutiãs, calcinhas e bodies. Renda, bordado e tule.",
    grupo: "categoria",
    tom: "#5c1a2b",
  },
  {
    handle: "sleepwear",
    titulo: "Sleepwear",
    descricao: "Pijamas, camisolas, robes e slips para dormir bonita.",
    grupo: "categoria",
    tom: "#8a6a5a",
  },
  {
    handle: "moda-praia",
    titulo: "Moda praia",
    descricao: "Biquínis, maiôs e saídas de praia.",
    grupo: "categoria",
    tom: "#1f2b4a",
  },
  {
    handle: "noiva",
    titulo: "Linha noiva",
    descricao: "Branco, renda e cetim para o grande dia e a lua de mel.",
    grupo: "categoria",
    tom: "#c9b79c",
  },
  {
    handle: "premium",
    titulo: "Linha premium",
    descricao: "Peças com acabamento especial, para ocasiões especiais.",
    grupo: "categoria",
    tom: "#a8844f",
  },
  {
    handle: "sexshop",
    titulo: "Sexshop",
    descricao: "Produtos íntimos e sensuais. Para maiores de 18 anos.",
    grupo: "categoria",
    tom: "#3e0f1c",
    adulto: true,
  },
  {
    handle: "cha-de-lingerie",
    titulo: "Chá de lingerie",
    descricao: "As peças mais pedidas nas listas de chá. Escolha o tamanho certo da noiva.",
    grupo: "ocasiao",
    tom: "#d9a7a0",
  },
  {
    handle: "noiva-e-lua-de-mel",
    titulo: "Noiva e lua de mel",
    descricao: "Do dia do sim até a viagem.",
    grupo: "ocasiao",
    tom: "#e6d3b3",
  },
  {
    handle: "presente",
    titulo: "Para presentear",
    descricao: "Peças fáceis de acertar, com opção de bilhete.",
    grupo: "ocasiao",
    tom: "#9b1b30",
  },
  {
    handle: "dia-a-dia",
    titulo: "Dia a dia",
    descricao: "Conforto para usar de manhã até a noite.",
    grupo: "ocasiao",
    tom: "#d8b9a3",
  },
];

export const produtosDemo: Produto[] = [
  produto({
    handle: "conjunto-eleonor",
    titulo: "Conjunto Eleonor",
    descricao:
      "Tule bordado com acabamento delicado. Sutiã com aro e calcinha de cós baixo. Um clássico da casa.",
    detalhes: ["Tule bordado", "Sutiã com aro e bojo removível", "Calcinha com forro de algodão"],
    tipo: "conjunto",
    preco: 139.9,
    cores: [C.vermelho, C.branco, C.preto, C.marrom, C.rose],
    colecoes: ["lingerie", "cha-de-lingerie", "presente"],
    maisVendido: true,
    esgotados: ["Vermelho/GG", "Branco/P"],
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
    maisVendido: true,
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
    handle: "kit-3-calcinhas-algodao",
    titulo: "Kit 3 calcinhas de algodão",
    descricao: "Três calcinhas de algodão com renda no cós. Para o dia a dia, sem marcar.",
    detalhes: ["Algodão com elastano", "Cores sortidas do kit: preto, nude e branco"],
    tipo: "calcinha",
    preco: 59.9,
    cores: [{ nome: "Sortido", hex: "#d8b9a3" }],
    colecoes: ["lingerie", "dia-a-dia"],
    maisVendido: true,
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
    novidade: true,
  }),
  produto({
    handle: "camisola-lua",
    titulo: "Camisola Lua",
    descricao: "Cetim leve com alças finas e renda no decote.",
    detalhes: ["Cetim", "Renda no decote", "Alças reguláveis"],
    tipo: "camisola",
    preco: 119.9,
    cores: [C.champanhe, C.vinho, C.preto],
    colecoes: ["sleepwear", "noiva-e-lua-de-mel", "presente"],
    maisVendido: true,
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
    handle: "robe-seda-rose",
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
    handle: "slip-dress-veludo",
    titulo: "Slip dress Veludo",
    descricao: "Camisola longa de veludo molhado. Elegante, para noites especiais.",
    detalhes: ["Veludo molhado", "Fenda lateral", "Alças finas"],
    tipo: "slip",
    preco: 179.9,
    cores: [C.vinho, C.preto],
    colecoes: ["sleepwear", "premium"],
    novidade: true,
  }),
  produto({
    handle: "conjunto-noiva-bianca",
    titulo: "Conjunto Noiva Bianca",
    descricao: "Renda branca com detalhe de pérolas. Feito para o grande dia.",
    detalhes: ["Renda", "Detalhe de pérolas", "Sutiã com bojo"],
    tipo: "conjunto",
    preco: 169.9,
    cores: [C.branco],
    colecoes: ["noiva", "noiva-e-lua-de-mel", "cha-de-lingerie"],
    maisVendido: true,
  }),
  produto({
    handle: "body-noiva-grace",
    titulo: "Body Noiva Grace",
    descricao: "Body de tule e renda com costas abertas.",
    detalhes: ["Tule e renda", "Costas abertas"],
    tipo: "body",
    preco: 189.9,
    cores: [C.branco, C.champanhe],
    colecoes: ["noiva", "noiva-e-lua-de-mel", "premium"],
    origem: "fornecedor",
    prazoFornecedor: { min: 4, max: 7 },
  }),
  produto({
    handle: "conjunto-valentina",
    titulo: "Conjunto Valentina",
    descricao: "Renda francesa com cinta-liga removível. Da linha premium.",
    detalhes: ["Renda", "Cinta-liga removível", "Acabamento com fio dourado"],
    tipo: "conjunto",
    preco: 229.9,
    cores: [C.preto, C.vinho],
    colecoes: ["premium", "presente"],
    esgotados: ["Vinho/P"],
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
    handle: "oleo-de-massagem",
    titulo: "Óleo de massagem",
    descricao: "Óleo corporal para massagem, com aroma suave.",
    detalhes: ["120 ml", "Uso externo"],
    tipo: "sensual",
    preco: 49.9,
    cores: [{ nome: "Único", hex: "#a8844f" }],
    tamanhos: ["Único"],
    colecoes: ["sexshop"],
    adulto: true,
  }),
];
