"use client";

// Sacola de compras guardada no aparelho da cliente.
// Com a Shopify ligada, ela vira um carrinho da Shopify na hora de pagar (ver app/actions/checkout.ts);
// sem a Shopify, o pedido vai montado para o WhatsApp.
import { useMemo } from "react";

import { imagemDoProduto } from "@/lib/catalogo/imagem";
import type { ImagemSimples, Origem, Produto, TipoPeca } from "@/lib/catalogo/tipos";
import { definirMemoria, useLocal, useMemoria } from "@/lib/local";

export type ImagemLinha = ImagemSimples;

export type ListaDaLinha = { id: string; itemId: string; noiva: string };

export type LinhaSacola = {
  /** Variante + item da lista (a mesma peça pode estar na sacola para você e para uma lista). */
  chave: string;
  varianteId: string;
  handle: string;
  titulo: string;
  cor: string;
  tamanho: string;
  preco: number;
  quantidade: number;
  imagem?: ImagemLinha;
  tipo: TipoPeca;
  origem: Origem;
  prazoFornecedor?: { min: number; max: number };
  modelo?: string;
  lista?: ListaDaLinha;
};

export type Sacola = {
  linhas: LinhaSacola[];
  presente: boolean;
  bilhete: string;
  semPreco: boolean;
};

export type Entrega = { cep: string; dataDesejada: string };

export const SACOLA_VAZIA: Sacola = { linhas: [], presente: false, bilhete: "", semPreco: true };
export const ENTREGA_VAZIA: Entrega = { cep: "", dataDesejada: "" };

export function linhaDoProduto(
  produto: Produto,
  cor: string,
  tamanho: string,
  lista?: ListaDaLinha,
): Omit<LinhaSacola, "quantidade"> | null {
  const variante = produto.variantes.find((v) => v.cor === cor && v.tamanho === tamanho);
  if (!variante) return null;
  return {
    chave: `${variante.id}|${lista?.itemId ?? ""}`,
    varianteId: variante.id,
    handle: produto.handle,
    titulo: produto.titulo,
    cor,
    tamanho,
    preco: produto.preco,
    imagem: imagemDoProduto(produto),
    tipo: produto.tipo,
    origem: produto.origem,
    prazoFornecedor: produto.prazoFornecedor,
    modelo: produto.modelo,
    lista,
  };
}

export function abrirSacola() {
  definirMemoria("sacola-aberta", true);
}

export function fecharSacola() {
  definirMemoria("sacola-aberta", false);
}

export function useSacolaAberta() {
  return useMemoria("sacola-aberta", false)[0];
}

export function useEntrega() {
  return useLocal<Entrega>("entrega", ENTREGA_VAZIA);
}

export function useSacola() {
  const [sacola, definir] = useLocal<Sacola>("sacola", SACOLA_VAZIA);

  return useMemo(() => {
    const quantidade = sacola.linhas.reduce((t, l) => t + l.quantidade, 0);
    const subtotal = sacola.linhas.reduce((t, l) => t + l.quantidade * l.preco, 0);

    return {
      sacola,
      quantidade,
      subtotal,
      adicionar(linha: Omit<LinhaSacola, "quantidade">, quantidade = 1) {
        definir((s) => {
          const existe = s.linhas.find((l) => l.chave === linha.chave);
          const linhas = existe
            ? s.linhas.map((l) =>
                l.chave === linha.chave ? { ...l, quantidade: Math.min(l.quantidade + quantidade, 10) } : l,
              )
            : [...s.linhas, { ...linha, quantidade }];
          return { ...s, linhas };
        });
      },
      alterarQuantidade(chave: string, quantidade: number) {
        definir((s) => ({
          ...s,
          linhas: s.linhas
            .map((l) => (l.chave === chave ? { ...l, quantidade: Math.max(0, Math.min(quantidade, 10)) } : l))
            .filter((l) => l.quantidade > 0),
        }));
      },
      remover(chave: string) {
        definir((s) => ({ ...s, linhas: s.linhas.filter((l) => l.chave !== chave) }));
      },
      definirPresente(dados: Partial<Pick<Sacola, "presente" | "bilhete" | "semPreco">>) {
        definir((s) => ({ ...s, ...dados }));
      },
      esvaziar() {
        definir(SACOLA_VAZIA);
      },
    };
  }, [sacola, definir]);
}
