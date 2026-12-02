// Regras do negócio que aparecem no site. Mude aqui (valores marcados "a confirmar"
// são sugestões e estão anotados em docs/estado-atual.md).
import type { UF } from "./frete/cep";

/** Uma linha da tabela de frete: o mesmo valor para qualquer CEP dos estados da região. */
export type RegiaoFrete = {
  nome: string;
  ufs: UF[];
  /** Envio normal (Correios ou transportadora, com rastreio). */
  valor: number;
  /** Opcional: com ele, aparece também a opção "mais rápida" (SEDEX ou expressa). */
  expressa?: number;
};

export const loja = {
  /** Frete grátis a partir deste valor (sugestão; a confirmar com o sócio). */
  freteGratis: { ativo: true, aPartirDe: 199 },

  /** CEP de onde saem os pacotes de pronta entrega (Novo Repartimento, PA). */
  cepOrigem: "68473000",

  /** Pedidos feitos depois deste horário (de Belém) começam a ser separados no dia útil seguinte. */
  horaLimite: 14,

  /** Dias úteis para separar e postar um pedido de pronta entrega. */
  preparoDias: { min: 1, max: 2 },

  /** Prazo padrão do fornecedor (dropshipping) quando a peça não informa o dela. */
  prazoFornecedorPadrao: { min: 3, max: 7 },

  /**
   * Peças importadas (dropshipping do AliExpress pelo app DSers), em dias úteis.
   * O AliExpress Choice mostra entrega em 15 a 25 dias corridos para Novo Repartimento
   * (cerca de 11 a 18 dias úteis); aqui fica a conta com folga, para a cliente não se frustrar.
   */
  internacional: {
    postagem: { min: 1, max: 3 },
    transito: { min: 9, max: 17 },
    /**
     * Imposto (ICMS): false = o fornecedor recolhe na compra (o AliExpress cobra junto com o pedido,
     * pelo Remessa Conforme), nada a pagar na entrega; true = a cliente pode ter que pagar na entrega;
     * null = não confirmado (o site não fala do assunto).
     */
    impostoNaEntrega: false as boolean | null,
  },

  /**
   * Frete por região: "para tal região, tal valor". A Shopify precisa ter a mesma tabela
   * (Configurações > Envio e entrega), para o pagamento cobrar o que o site mostra. As etiquetas
   * saem pela SuperFrete. VALORES DE EXEMPLO, a confirmar (ver docs/operacao.md, item 2.7).
   */
  frete: {
    regioes: [
      { nome: "Pará", ufs: ["PA"], valor: 19.9 },
      { nome: "Norte", ufs: ["AC", "AM", "AP", "RO", "RR", "TO"], valor: 29.9 },
      { nome: "Nordeste", ufs: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"], valor: 26.9 },
      { nome: "Centro-Oeste", ufs: ["DF", "GO", "MS", "MT"], valor: 27.9 },
      { nome: "Sudeste", ufs: ["ES", "MG", "RJ", "SP"], valor: 29.9 },
      { nome: "Sul", ufs: ["PR", "RS", "SC"], valor: 32.9 },
    ] as RegiaoFrete[],
    /** Entrega em Novo Repartimento: valor, ou null para combinar pelo WhatsApp. A retirada é grátis. */
    entregaNaCidade: null as number | null,
  },

  /**
   * Cidades atendidas pelo WhatsApp com entrega combinada (motoboy ou retirada).
   * Faixas de CEP pelos 5 primeiros dígitos. Conferir com o sócio.
   */
  regiao: [
    { cidade: "Novo Repartimento", de: "68473", ate: "68474" },
    { cidade: "Tucuruí", de: "68455", ate: "68459" },
    { cidade: "Breu Branco", de: "68488", ate: "68489" },
    { cidade: "Pacajá", de: "68485", ate: "68485" },
    { cidade: "Jacundá", de: "68590", ate: "68590" },
    { cidade: "Goianésia do Pará", de: "68639", ate: "68639" },
    { cidade: "Itupiranga", de: "68580", ate: "68580" },
  ],

  presente: {
    /** Tamanho máximo do bilhete. */
    bilheteMax: 240,
  },

  trocas: {
    /** Prazo para pedir troca de tamanho (o mínimo da lei para compras online). A confirmar. */
    prazoDias: 7,
    /** Primeira troca de tamanho com frete grátis? null = ainda não decidido (o texto não promete). */
    primeiraTrocaGratis: null as boolean | null,
  },

  /** Quem vende (aparece na política de privacidade e nos termos). Preencher CNPJ/CPF e e-mail. */
  empresa: {
    nome: "Donna Velluto",
    documento: null as string | null,
    email: null as string | null,
  },
};
