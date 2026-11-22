import "server-only";

// Pedidos de "me avise quando voltar". Ficam guardados até a peça voltar ao estoque;
// o aviso por e-mail é disparado pela Shopify (ver docs/operacao.md) ou manualmente.
import { alterar, ler, novoId } from "./dados";

export type Aviso = {
  id: string;
  criadoEm: string;
  handle: string;
  titulo: string;
  cor: string;
  tamanho: string;
  email: string;
  aceitaNovidades: boolean;
};

const ARQUIVO = "avisos-estoque";

export async function registrarAviso(dados: Omit<Aviso, "id" | "criadoEm">) {
  return alterar<Aviso[], boolean>(ARQUIVO, [], (avisos) => {
    const repetido = avisos.some(
      (a) => a.email === dados.email && a.handle === dados.handle && a.cor === dados.cor && a.tamanho === dados.tamanho,
    );
    if (repetido) return { valor: avisos, resultado: true };
    return {
      valor: [...avisos, { ...dados, id: novoId(), criadoEm: new Date().toISOString() }],
      resultado: true,
    };
  });
}

export async function listarAvisos() {
  return ler<Aviso[]>(ARQUIVO, []);
}
