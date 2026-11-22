"use client";

import { useId, useState } from "react";

import { pedirAvisoAction } from "@/app/actions/avisos";
import { external, whatsappLink } from "@/lib/site";
import { buttonClasses } from "./button-link";
import { CheckIcon, WhatsAppIcon } from "./icons";
import { Modal } from "./modal";

type Props = {
  open: boolean;
  onClose: () => void;
  handle: string;
  titulo: string;
  cor: string;
  tamanho: string;
};

/** "Me avise quando voltar" para um tamanho esgotado. */
export function BackInStock({ open, onClose, handle, titulo, cor, tamanho }: Props) {
  const [email, setEmail] = useState("");
  const [novidades, setNovidades] = useState(false);
  const [estado, setEstado] = useState<"form" | "enviando" | "ok">("form");
  const [erro, setErro] = useState("");
  const idEmail = useId();

  const fechar = () => {
    onClose();
    setEstado("form");
    setErro("");
  };

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    const resposta = await pedirAvisoAction({ handle, cor, tamanho, email, aceitaNovidades: novidades });
    if ("ok" in resposta) setEstado("ok");
    else {
      setErro(resposta.erro);
      setEstado("form");
    }
  }

  return (
    <Modal open={open} onClose={fechar} title="me avise quando voltar">
      {estado === "ok" ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-wine-700 text-ivory">
            <CheckIcon className="size-6" />
          </span>
          <p className="mt-4 font-serif text-2xl text-wine-800">combinado!</p>
          <p className="mt-2 max-w-sm text-sm text-ink/75">
            Assim que o {titulo} {cor !== "Único" ? `${cor.toLowerCase()} ` : ""}tamanho {tamanho} voltar, a gente te
            avisa por e-mail.
          </p>
          <button type="button" onClick={fechar} className={buttonClasses("wine", "mt-6")}>
            continuar olhando
          </button>
        </div>
      ) : (
        <form onSubmit={enviar} className="space-y-4">
          <p className="text-sm leading-relaxed text-ink/80">
            <strong className="font-medium text-wine-800">{titulo}</strong>
            {cor !== "Único" ? `, ${cor.toLowerCase()}` : ""}, tamanho {tamanho} esgotou. Deixe seu e-mail que a gente te
            avisa quando voltar.
          </p>
          <label htmlFor={idEmail} className="block">
            <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">seu e-mail</span>
            <input
              id={idEmail}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 w-full rounded-full border border-wine-900/20 bg-ivory px-4 text-base outline-none focus:border-wine-700"
            />
          </label>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink/80">
            <input
              type="checkbox"
              checked={novidades}
              onChange={(e) => setNovidades(e.target.checked)}
              className="mt-0.5 size-4 accent-wine-700"
            />
            Quero receber novidades e promoções da VELLUTO por e-mail.
          </label>
          <p className="text-xs text-ink/55">Usamos seu e-mail só para isso. Você pode sair quando quiser.</p>
          {erro && (
            <p role="alert" className="text-sm text-wine-700">
              {erro}
            </p>
          )}
          <button type="submit" disabled={estado === "enviando"} className={buttonClasses("wine", "w-full disabled:opacity-60")}>
            {estado === "enviando" ? "guardando…" : "me avise"}
          </button>
          <a
            href={whatsappLink(`Oi! Quero o ${titulo}${cor !== "Único" ? ` ${cor}` : ""} tamanho ${tamanho}. Vai voltar?`)}
            {...external}
            className="flex items-center justify-center gap-2 text-[0.66rem] uppercase tracking-[0.22em] text-wine-700"
          >
            <WhatsAppIcon className="size-4" /> ou pergunte no WhatsApp
          </a>
        </form>
      )}
    </Modal>
  );
}
