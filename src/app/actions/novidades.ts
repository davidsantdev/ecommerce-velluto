"use server";

import { dentroDoLimite, ipDoPedido } from "@/lib/servidor/limite";
import { assinarNovidades } from "@/lib/servidor/novidades";
import { email as validarEmail, texto } from "@/lib/servidor/validar";

const ORIGENS = ["rodape", "conta"] as const;

/** Cadastro para receber novidades e promoções por e-mail. */
export async function assinarNovidadesAction(dados: { email: string; nome?: string; origem?: string; site?: string }) {
  // "site" é um campo escondido: só robô preenche. Responde ok e não guarda nada.
  if (texto(dados?.site, 100)) return { ok: true } as const;

  const email = validarEmail(dados?.email);
  if (!email) return { erro: "Confira o e-mail." } as const;

  if (!(await dentroDoLimite(`novidades:${await ipDoPedido()}`, 5, 600))) {
    return { erro: "Muitas tentativas seguidas. Tente de novo daqui a alguns minutos." } as const;
  }

  const origem = ORIGENS.find((o) => o === dados?.origem) ?? "rodape";
  try {
    await assinarNovidades({ email, nome: texto(dados?.nome, 60), origem });
    return { ok: true } as const;
  } catch (erro) {
    console.error("[novidades]", erro);
    return { erro: "Não deu para cadastrar agora. Tente de novo ou chame a gente no WhatsApp." } as const;
  }
}
