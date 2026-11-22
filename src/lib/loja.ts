// Regras do negócio que aparecem no site. Mude aqui (valores marcados "a confirmar"
// são sugestões e estão anotados em docs/estado-atual.md).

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

  /** Embalagem usada na cotação do Melhor Envio (caixa pequena de lingerie). */
  pacote: { alturaCm: 6, larguraCm: 12, comprimentoCm: 17, pesoBaseKg: 0.1, pesoPorPecaKg: 0.15 },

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
