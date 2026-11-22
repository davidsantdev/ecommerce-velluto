"use server";

// Ações da lista do chá de lingerie (criar, editar, presentear).
import { buscarProduto } from "@/lib/catalogo";
import { imagemDoProduto } from "@/lib/catalogo/imagem";
import { ufDoCep } from "@/lib/frete/cep";
import type { MeusTamanhos } from "@/lib/medidas";
import {
  buscarListaComSegredo,
  criarLista,
  editarLista,
  novoItemId,
  reservarItens,
  type EnderecoNoiva,
  type Lista,
} from "@/lib/servidor/listas";
import { cep, data, texto, textoLongo } from "@/lib/servidor/validar";

export type DadosNovaLista = {
  noiva: string;
  dataCha: string;
  mensagem: string;
  contato: string;
  tamanhos: MeusTamanhos;
  entregaTipo: "noiva" | "convidada";
  endereco?: Partial<EnderecoNoiva>;
};

function limparTamanhos(t: MeusTamanhos | undefined): MeusTamanhos {
  return {
    sutia: texto(t?.sutia, 6) || undefined,
    calcinha: texto(t?.calcinha, 6) || undefined,
    roupa: texto(t?.roupa, 6) || undefined,
  };
}

function limparEndereco(e: Partial<EnderecoNoiva> | undefined): EnderecoNoiva | null {
  if (!e) return null;
  const endereco: EnderecoNoiva = {
    nome: texto(e.nome, 80),
    cep: cep(e.cep),
    rua: texto(e.rua, 120),
    numero: texto(e.numero, 20),
    complemento: texto(e.complemento, 80) || undefined,
    bairro: texto(e.bairro, 80),
    cidade: texto(e.cidade, 80),
    uf: texto(e.uf, 2).toUpperCase(),
  };
  const completo = endereco.nome && endereco.cep && endereco.rua && endereco.numero && endereco.bairro && endereco.cidade;
  if (!completo) return null;
  return { ...endereco, uf: ufDoCep(endereco.cep) ?? endereco.uf };
}

export async function criarListaAction(dados: DadosNovaLista) {
  const noiva = texto(dados?.noiva, 60);
  const dataCha = data(dados?.dataCha);
  const contato = texto(dados?.contato, 120);
  if (!noiva) return { erro: "Conte o nome da noiva." } as const;
  if (!dataCha) return { erro: "Escolha a data do chá." } as const;
  if (!contato) return { erro: "Deixe um WhatsApp ou e-mail para a gente falar com você." } as const;

  const entregaTipo = dados?.entregaTipo === "noiva" ? "noiva" : "convidada";
  const endereco = entregaTipo === "noiva" ? limparEndereco(dados.endereco) : null;
  if (entregaTipo === "noiva" && !endereco) return { erro: "Complete o endereço de entrega." } as const;

  const criada = await criarLista({
    noiva,
    dataCha,
    mensagem: textoLongo(dados?.mensagem, 400),
    contato,
    tamanhos: limparTamanhos(dados?.tamanhos),
    entrega: endereco ? { tipo: "noiva", endereco } : { tipo: "convidada" },
  });
  return { ok: true, ...criada } as const;
}

/** Lista completa para a noiva editar (com endereço e contato). */
export async function lerListaParaEditar(id: string, segredo: string) {
  const lista = await buscarListaComSegredo(texto(id, 20), texto(segredo, 40));
  if (!lista) return null;
  const { segredo: _segredo, ...resto } = lista;
  void _segredo;
  return resto;
}

export async function adicionarItemAction(id: string, segredo: string, handle: string, cor: string, tamanho: string) {
  const produto = await buscarProduto(texto(handle, 120));
  if (!produto || produto.adulto) return { erro: "Peça não encontrada." } as const;
  const variante = produto.variantes.find((v) => v.cor === cor && v.tamanho === tamanho);
  if (!variante) return { erro: "Escolha a cor e o tamanho." } as const;

  const lista = await editarLista(texto(id, 20), texto(segredo, 40), (l) => {
    const repetido = l.itens.some((i) => i.handle === produto.handle && i.cor === cor && i.tamanho === tamanho);
    if (repetido || l.itens.length >= 60) return l;
    return {
      ...l,
      itens: [
        ...l.itens,
        {
          id: novoItemId(),
          handle: produto.handle,
          titulo: produto.titulo,
          tipo: produto.tipo,
          cor,
          tamanho,
          preco: produto.preco,
          imagem: imagemDoProduto(produto),
          status: "disponivel",
        },
      ],
    };
  });
  return lista ? ({ ok: true, total: lista.itens.length } as const) : ({ erro: "Link de edição inválido." } as const);
}

export async function removerItemAction(id: string, segredo: string, itemId: string) {
  const lista = await editarLista(texto(id, 20), texto(segredo, 40), (l) => ({
    ...l,
    itens: l.itens.filter((i) => i.id !== itemId),
  }));
  return Boolean(lista);
}

/** A noiva libera uma peça reservada (por exemplo, a convidada desistiu). */
export async function liberarItemAction(id: string, segredo: string, itemId: string) {
  const lista = await editarLista(texto(id, 20), texto(segredo, 40), (l) => ({
    ...l,
    itens: l.itens.map((i) =>
      i.id === itemId ? { ...i, status: "disponivel" as const, presenteadoPor: undefined, atualizadoEm: undefined } : i,
    ),
  }));
  return Boolean(lista);
}

export async function atualizarListaAction(
  id: string,
  segredo: string,
  dados: Pick<DadosNovaLista, "mensagem" | "dataCha" | "tamanhos">,
) {
  const dataCha = data(dados?.dataCha);
  const lista = await editarLista(texto(id, 20), texto(segredo, 40), (l: Lista) => ({
    ...l,
    mensagem: textoLongo(dados?.mensagem, 400),
    dataCha: dataCha || l.dataCha,
    tamanhos: limparTamanhos(dados?.tamanhos),
  }));
  return Boolean(lista);
}

/** Convidada finalizou pelo WhatsApp: reserva as peças com o nome dela. */
export async function reservarItensAction(id: string, itemIds: string[], nome: string) {
  const ids = (Array.isArray(itemIds) ? itemIds : []).slice(0, 20).map((i) => texto(i, 20));
  return reservarItens(texto(id, 20), ids, texto(nome, 40) || "uma convidada");
}
