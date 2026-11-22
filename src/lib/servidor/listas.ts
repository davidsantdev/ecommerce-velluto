import "server-only";

// Listas do chá de lingerie. A noiva cria a lista e recebe um link secreto de edição;
// as convidadas veem a lista pública, sem endereço nem contato da noiva.
// Onde ficam guardadas, na ordem: Redis (Upstash, criado pela Vercel), Shopify (metaobjeto
// "velluto_lista", com a Admin API) ou um arquivo do servidor (.data/listas.json).
import type { ImagemSimples, TipoPeca } from "@/lib/catalogo/tipos";
import type { MeusTamanhos } from "@/lib/medidas";
import { alterar, emFila, ler, novoId, novoSegredo } from "./dados";
import { gravarRedis, lerRedis, redisAtivo } from "./redis";
import { adminAtivo, gravarMetaobjeto, lerMetaobjeto, TIPO_LISTA } from "./shopify-admin";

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

/* ---------- Onde as listas ficam guardadas ---------- */

type Banco = Record<string, Lista>;
const ARQUIVO = "listas";

async function obter(id: string): Promise<Lista | null> {
  if (!/^[a-z0-9]{4,20}$/.test(id)) return null;
  if (redisAtivo) return lerRedis<Lista>(`lista:${id}`);
  if (adminAtivo) return lerMetaobjeto<Lista>(TIPO_LISTA, id);
  return (await ler<Banco>(ARQUIVO, {}))[id] ?? null;
}

async function gravar(lista: Lista) {
  if (redisAtivo) {
    await gravarRedis(`lista:${lista.id}`, lista);
    return;
  }
  if (adminAtivo) {
    await gravarMetaobjeto(TIPO_LISTA, lista.id, {
      noiva: lista.noiva,
      data_cha: lista.dataCha,
      contato: lista.contato,
      dados: JSON.stringify(lista),
    });
    return;
  }
  await alterar<Banco, void>(ARQUIVO, {}, (banco) => ({ valor: { ...banco, [lista.id]: lista }, resultado: undefined }));
}

/** Lê, altera e grava uma lista, uma alteração por vez. `mudar` devolve null para não gravar. */
function atualizar<R>(id: string, mudar: (lista: Lista) => { lista: Lista | null; resultado: R }, padrao: R) {
  return emFila(`lista:${id}`, async () => {
    const atual = await obter(id);
    if (!atual) return padrao;
    const { lista, resultado } = mudar(semReservaVencida(atual));
    if (lista) await gravar(lista);
    return resultado;
  });
}

/* ---------- Regras ---------- */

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
  const lista = await obter(id);
  return lista ? semReservaVencida(lista) : null;
}

export async function buscarListaComSegredo(id: string, segredo: string) {
  const lista = await buscarLista(id);
  return lista && segredo && lista.segredo === segredo ? lista : null;
}

export async function criarLista(dados: Omit<Lista, "id" | "segredo" | "criadaEm" | "itens">) {
  let id = novoId(7);
  while (await obter(id)) id = novoId(7);
  const lista: Lista = { ...dados, id, segredo: novoSegredo(), criadaEm: new Date().toISOString(), itens: [] };
  await gravar(lista);
  return { id, segredo: lista.segredo };
}

/** Altera uma lista com o segredo da noiva. Devolve a lista nova, ou null se o segredo não confere. */
export function editarLista(id: string, segredo: string, mudar: (lista: Lista) => Lista) {
  return atualizar<Lista | null>(
    id,
    (atual) => {
      if (!segredo || atual.segredo !== segredo) return { lista: null, resultado: null };
      const nova = mudar(atual);
      return { lista: nova, resultado: nova };
    },
    null,
  );
}

/** Convidada vai pagar: marca as peças como reservadas para ninguém repetir. */
export function reservarItens(id: string, itemIds: string[], nome: string) {
  return atualizar(
    id,
    (atual) => {
      let reservados = 0;
      const agora = new Date().toISOString();
      const itens = atual.itens.map((item) => {
        if (!itemIds.includes(item.id) || item.status !== "disponivel") return item;
        reservados++;
        return { ...item, status: "reservado" as const, presenteadoPor: nome, atualizadoEm: agora };
      });
      return { lista: reservados ? { ...atual, itens } : null, resultado: reservados };
    },
    0,
  );
}

/** Pagamento confirmado (webhook da Shopify): a peça fica como comprada. */
export function marcarComprado(id: string, itemId: string, nome?: string) {
  return atualizar(
    id,
    (atual) => {
      const agora = new Date().toISOString();
      const itens = atual.itens.map((item) =>
        item.id === itemId
          ? { ...item, status: "comprado" as const, presenteadoPor: nome || item.presenteadoPor, atualizadoEm: agora }
          : item,
      );
      return { lista: { ...atual, itens }, resultado: true };
    },
    false,
  );
}

export function novoItemId() {
  return novoId(6);
}
