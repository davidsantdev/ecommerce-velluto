import "server-only";

// Listas do chá de lingerie. A noiva cria a lista e recebe um link secreto de edição;
// as convidadas veem a lista pública, sem endereço nem contato da noiva.
import type { ImagemSimples, TipoPeca } from "@/lib/catalogo/tipos";
import type { MeusTamanhos } from "@/lib/medidas";
import { alterar, ler, novoId } from "./dados";

export type StatusItem = "disponivel" | "reservado" | "comprado";

export type ItemLista = {
  id: string;
  handle: string;
  titulo: string;
  tipo: TipoPeca;
  cor: string;
  tamanho: string;
  preco: number;
  imagem?: ImagemSimples;
  status: StatusItem;
  presenteadoPor?: string;
  atualizadoEm?: string;
};

export type EnderecoNoiva = {
  nome: string;
  cep: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  uf: string;
};

export type Lista = {
  id: string;
  segredo: string;
  criadaEm: string;
  noiva: string;
  dataCha: string;
  mensagem: string;
  contato: string;
  tamanhos: MeusTamanhos;
  entrega: { tipo: "noiva" | "convidada"; endereco?: EnderecoNoiva };
  itens: ItemLista[];
};

export type ListaPublica = Omit<Lista, "segredo" | "contato" | "entrega"> & {
  entrega: { tipo: "noiva" | "convidada"; cidade?: string; uf?: string };
};

type Banco = Record<string, Lista>;
const ARQUIVO = "listas";

/** Reserva feita na hora de pagar vale por 3 dias; depois a peça volta a ficar livre. */
const VALIDADE_RESERVA_MS = 3 * 24 * 60 * 60 * 1000;

function semReservaVencida(lista: Lista): Lista {
  const agora = Date.now();
  return {
    ...lista,
    itens: lista.itens.map((item) =>
      item.status === "reservado" && item.atualizadoEm && agora - Date.parse(item.atualizadoEm) > VALIDADE_RESERVA_MS
        ? { ...item, status: "disponivel", presenteadoPor: undefined }
        : item,
    ),
  };
}

export function publica(lista: Lista): ListaPublica {
  const { segredo: _segredo, contato: _contato, entrega, ...resto } = semReservaVencida(lista);
  void _segredo;
  void _contato;
  return {
    ...resto,
    entrega: { tipo: entrega.tipo, cidade: entrega.endereco?.cidade, uf: entrega.endereco?.uf },
  };
}

export async function buscarLista(id: string) {
  const banco = await ler<Banco>(ARQUIVO, {});
  const lista = banco[id];
  return lista ? semReservaVencida(lista) : null;
}

export async function buscarListaComSegredo(id: string, segredo: string) {
  const lista = await buscarLista(id);
  return lista && segredo && lista.segredo === segredo ? lista : null;
}

export async function criarLista(dados: Omit<Lista, "id" | "segredo" | "criadaEm" | "itens">) {
  return alterar<Banco, { id: string; segredo: string }>(ARQUIVO, {}, (banco) => {
    let id = novoId(5);
    while (banco[id]) id = novoId(5);
    const segredo = novoId(18);
    const lista: Lista = { ...dados, id, segredo, criadaEm: new Date().toISOString(), itens: [] };
    return { valor: { ...banco, [id]: lista }, resultado: { id, segredo } };
  });
}

/** Altera uma lista com o segredo da noiva. Devolve a lista nova, ou null se o segredo não confere. */
export async function editarLista(id: string, segredo: string, mudar: (lista: Lista) => Lista) {
  return alterar<Banco, Lista | null>(ARQUIVO, {}, (banco) => {
    const atual = banco[id];
    if (!atual || !segredo || atual.segredo !== segredo) return { valor: banco, resultado: null };
    const nova = mudar(semReservaVencida(atual));
    return { valor: { ...banco, [id]: nova }, resultado: nova };
  });
}

/** Convidada vai pagar: marca as peças como reservadas para ninguém repetir. */
export async function reservarItens(id: string, itemIds: string[], nome: string) {
  return alterar<Banco, number>(ARQUIVO, {}, (banco) => {
    const atual = banco[id];
    if (!atual) return { valor: banco, resultado: 0 };
    let reservados = 0;
    const agora = new Date().toISOString();
    const itens = semReservaVencida(atual).itens.map((item) => {
      if (!itemIds.includes(item.id) || item.status !== "disponivel") return item;
      reservados++;
      return { ...item, status: "reservado" as const, presenteadoPor: nome, atualizadoEm: agora };
    });
    return { valor: { ...banco, [id]: { ...atual, itens } }, resultado: reservados };
  });
}

/** Pagamento confirmado (webhook da Shopify): a peça fica como comprada. */
export async function marcarComprado(id: string, itemId: string, nome?: string) {
  return alterar<Banco, boolean>(ARQUIVO, {}, (banco) => {
    const atual = banco[id];
    if (!atual) return { valor: banco, resultado: false };
    const agora = new Date().toISOString();
    const itens = atual.itens.map((item) =>
      item.id === itemId
        ? { ...item, status: "comprado" as const, presenteadoPor: nome || item.presenteadoPor, atualizadoEm: agora }
        : item,
    );
    return { valor: { ...banco, [id]: { ...atual, itens } }, resultado: true };
  });
}

export function novoItemId() {
  return novoId(4);
}
