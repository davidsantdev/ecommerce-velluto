const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** 1234.56 -> "R$ 1.234,56" (com espaço comum, não o espaço especial do Intl). */
export function formatarPreco(valor: number) {
  return brl.format(valor).replace(/ /g, " ");
}

export function intervaloDias(min: number, max: number) {
  return min === max ? `${min} dias úteis` : `${min} a ${max} dias úteis`;
}
