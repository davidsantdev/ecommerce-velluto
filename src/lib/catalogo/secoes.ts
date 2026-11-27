// Seções de cada categoria (Conjuntos, Sutiãs, Camisolas...). Não são cadastradas à parte:
// saem do "Tipo de produto" das peças, então aparecem sozinhas quando chega uma peça de um tipo novo.
import { nomesSecao, ORDEM_TIPOS } from "./nomes";
import type { Imagem, Produto, TipoPeca } from "./tipos";

export type Secao = {
  tipo: TipoPeca;
  titulo: string;
  total: number;
  /** Foto da primeira peça da seção que tiver foto. */
  imagem?: Imagem;
};

export function secoesDe(produtos: Produto[]): Secao[] {
  const grupos = new Map<TipoPeca, Produto[]>();
  for (const p of produtos) grupos.set(p.tipo, [...(grupos.get(p.tipo) ?? []), p]);
  return ORDEM_TIPOS.filter((tipo) => grupos.has(tipo)).map((tipo) => {
    const pecas = grupos.get(tipo)!;
    return {
      tipo,
      titulo: nomesSecao[tipo],
      total: pecas.length,
      imagem: pecas.find((p) => p.imagens[0])?.imagens[0],
    };
  });
}

export function ehTipo(valor: string | null | undefined): valor is TipoPeca {
  return ORDEM_TIPOS.includes(valor as TipoPeca);
}
