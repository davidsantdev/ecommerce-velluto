"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { assinarNovidadesAction } from "@/app/actions/novidades";
import { buttonClasses } from "./button-link";
import { CheckIcon } from "./icons";

type Props = {
  /** "escuro" no rodapé vinho; "claro" nas páginas de fundo creme. */
  tema?: "escuro" | "claro";
  origem: "rodape" | "conta";
  className?: string;
};

/** Cadastro para receber novidades e promoções por e-mail (com consentimento explícito). */
export function NewsletterForm({ tema = "claro", origem, className = "" }: Props) {
  const [email, setEmail] = useState("");
  const [site, setSite] = useState("");
  const [estado, setEstado] = useState<"form" | "enviando" | "ok">("form");
  const [erro, setErro] = useState("");
  const id = useId();
  const escuro = tema === "escuro";

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    setErro("");
    const resposta = await assinarNovidadesAction({ email, origem, site }).catch(() => ({
      erro: "Sem conexão agora. Tente de novo em instantes.",
    }));
    if ("ok" in resposta) setEstado("ok");
    else {
      setErro(resposta.erro);
      setEstado("form");
    }
  }

  if (estado === "ok") {
    return (
      <p
        role="status"
        className={`flex items-center gap-3 ${escuro ? "justify-center text-ivory" : "text-wine-800"} ${className}`}
      >
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-full ${escuro ? "bg-gold-500 text-wine-900" : "bg-wine-700 text-ivory"}`}
        >
          <CheckIcon className="size-5" />
        </span>
        <span className="font-serif text-xl">pronto! as novidades vão chegar no seu e-mail.</span>
      </p>
    );
  }

  return (
    <form onSubmit={enviar} className={`relative ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          seu e-mail
        </label>
        <input
          id={`${id}-email`}
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`h-12 min-w-0 flex-1 rounded-full border px-5 text-base outline-none ${
            escuro
              ? "border-gold-500/40 bg-wine-800/60 text-ivory placeholder:text-blush/60 focus:border-gold-400"
              : "border-wine-900/20 bg-ivory text-ink focus:border-wine-700"
          }`}
        />
        {/* Campo-isca: invisível para pessoas, robôs costumam preencher. */}
        <input
          type="text"
          name="site"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={site}
          onChange={(e) => setSite(e.target.value)}
          className="absolute -left-[9999px] size-px opacity-0"
        />
        <button
          type="submit"
          disabled={estado === "enviando"}
          className={buttonClasses(escuro ? "gold" : "wine", "shrink-0 disabled:opacity-60")}
        >
          {estado === "enviando" ? "cadastrando…" : "quero receber"}
        </button>
      </div>
      {erro && (
        <p role="alert" className={`mt-2 text-sm ${escuro ? "text-gold-300" : "text-wine-700"}`}>
          {erro}
        </p>
      )}
      <p className={`mt-3 text-xs leading-relaxed ${escuro ? "text-blush/70" : "text-ink/60"}`}>
        Ao se cadastrar, você aceita receber e-mails de novidades e promoções da VELLUTO. Dá para sair quando quiser,
        pelo link no fim de cada e-mail.{" "}
        <Link href="/privacidade" className="underline underline-offset-2">
          Privacidade
        </Link>
        .
      </p>
    </form>
  );
}
