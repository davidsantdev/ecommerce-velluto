"use server";

import { buscarProduto } from "@/lib/catalogo";
import { registrarAviso } from "@/lib/servidor/avisos";
import { dentroDoLimite, ipDoPedido } from "@/lib/servidor/limite";
import { assinarNovidades } from "@/lib/servidor/novidades";
import { email as validarEmail, texto } from "@/lib/servidor/validar";

/** "Me avise quando voltar": guarda o pedido para avisar por e-mail. */
export async function pedirAvisoAction(dados: {
  handle: string;
  cor: string;
  tamanho: string;
  email: string;
  aceitaNovidades: boolean;
}) {
  const email = validarEmail(dados?.email);
  if (!email) return { erro: "Confira o e-mail." } as const;
  if (!(await dentroDoLimite(`avisos:${await ipDoPedido()}`, 10, 600))) {
    return { erro: "Muitas tentativas seguidas. Tente de novo daqui a alguns minutos." } as const;
  }
  const produto = await buscarProduto(texto(dados?.handle, 120));
  if (!produto) return { erro: "Peça não encontrada." } as const;
  try {
    await registrarAviso({
      handle: produto.handle,
      titulo: produto.titulo,
      cor: texto(dados.cor, 40),
      tamanho: texto(dados.tamanho, 10),
      email,
      aceitaNovidades: Boolean(dados.aceitaNovidades),
    });
    if (dados.aceitaNovidades) {
      // O aviso já foi guardado; se a lista de novidades falhar, não atrapalha a cliente.
      await assinarNovidades({ email, nome: "", origem: "aviso-estoque" }).catch((erro) =>
        console.error("[novidades]", erro),
      );
    }
    return { ok: true } as const;
  } catch (erro) {
    console.error("[avisos]", erro);
    return { erro: "Não deu para guardar agora. Tente de novo ou chame a gente no WhatsApp." } as const;
  }
}
