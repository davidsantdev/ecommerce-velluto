"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";

import { buttonClasses } from "@/components/button-link";
import { ArrowRightIcon, BagIcon, BowIcon, HeartIcon, PinIcon, RulerIcon, WhatsAppIcon } from "@/components/icons";
import { Modal } from "@/components/modal";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductCard } from "@/components/product-card";
import { SizeGuide } from "@/components/size-guide";
import type { Produto } from "@/lib/catalogo/tipos";
import { dataLonga } from "@/lib/frete/datas";
import { useFavoritos, useMeusTamanhos, useMinhasListas } from "@/lib/favoritos";
import { useHidratado } from "@/lib/local";
import { guias, type GuiaId } from "@/lib/medidas";
import { external, whatsappLink } from "@/lib/site";

/** Área da cliente. Pedidos e endereços ficam na conta da Shopify (login por código no e-mail). */
export function MinhaConta({ contaShopifyUrl }: { contaShopifyUrl?: string }) {
  const hidratado = useHidratado();
  return (
    <div className="space-y-6">
      <Cartao titulo="meus pedidos" icone={<BagIcon className="size-6" />}>
        {contaShopifyUrl ? (
          <>
            <p>
              Veja o status e o rastreio de cada pedido, seus endereços salvos e compre de novo. Para entrar, é só o seu
              e-mail: a gente manda um código, sem senha para lembrar. Primeira vez? A conta é criada na hora.
            </p>
            <a href={contaShopifyUrl} className={buttonClasses("wine", "mt-4")}>
              entrar com meu e-mail <ArrowRightIcon className="size-4" />
            </a>
          </>
        ) : (
          <>
            <p>
              O código de rastreio chega por e-mail quando o pedido sai. Comprou pelo WhatsApp? É só pedir o status por
              lá.
            </p>
            <a
              href={whatsappLink("Oi! Queria saber como está o meu pedido 💗")}
              {...external}
              className={buttonClasses("outline-wine", "mt-4")}
            >
              <WhatsAppIcon className="size-4" /> acompanhar pelo WhatsApp
            </a>
          </>
        )}
      </Cartao>

      {hidratado ? (
        <>
          <MeusTamanhos />
          <Favoritos />
          <MinhasListas />
        </>
      ) : (
        <div className="h-40 animate-pulse rounded-3xl bg-cream/60" />
      )}

      <Cartao titulo="novidades por e-mail" icone={<BowIcon className="size-6" />}>
        <p>Lançamentos, peças que voltaram e promoções, direto no seu e-mail.</p>
        <NewsletterForm origem="conta" className="mt-4" />
      </Cartao>

      <QueroTrocar />
    </div>
  );
}

function Cartao({
  titulo,
  icone,
  children,
  id,
}: {
  titulo: string;
  icone: React.ReactNode;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="scroll-mt-28 rounded-3xl border border-wine-900/10 bg-ivory p-5 md:p-7">
      <h2 className="flex items-center gap-3 font-serif text-2xl text-wine-800">
        <span className="text-wine-700">{icone}</span>
        {titulo}
      </h2>
      <div className="mt-3 text-sm leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}

function MeusTamanhos() {
  const [meus, definir] = useMeusTamanhos();
  const [aberto, setAberto] = useState(false);
  const algum = (Object.keys(guias) as GuiaId[]).some((g) => meus[g]);

  return (
    <Cartao titulo="meus tamanhos" icone={<RulerIcon className="size-6" />}>
      <p>Com seus tamanhos salvos, o site já escolhe o tamanho certo em cada peça.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {(Object.keys(guias) as GuiaId[]).map((g) => (
          <label key={g} className="block rounded-2xl bg-cream/60 px-4 py-3">
            <span className="block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">
              {guias[g].titulo.split(",")[0]}
            </span>
            <select
              value={meus[g] ?? ""}
              onChange={(e) => definir({ ...meus, [g]: e.target.value || undefined })}
              className="mt-1 w-full bg-transparent font-serif text-2xl text-wine-800 outline-none"
            >
              <option value="">—</option>
              {guias[g].linhas.map((l) => (
                <option key={l.tamanho} value={l.tamanho}>
                  {l.tamanho}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button type="button" onClick={() => setAberto(true)} className={buttonClasses("outline-wine", "mt-4")}>
        {algum ? "recalcular pelas medidas" : "descobrir meus tamanhos"}
      </button>
      <Modal open={aberto} onClose={() => setAberto(false)} title="meus tamanhos">
        <SizeGuide />
      </Modal>
    </Cartao>
  );
}

function Favoritos() {
  const { favoritos } = useFavoritos();
  const [produtos, setProdutos] = useState<Produto[] | null>(null);
  const chave = favoritos.join(",");

  useEffect(() => {
    if (!chave) return;
    const controle = new AbortController();
    fetch(`/api/produtos?handles=${encodeURIComponent(chave)}`, { signal: controle.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then(setProdutos)
      .catch(() => undefined);
    return () => controle.abort();
  }, [chave]);

  const visiveis = chave ? (produtos ?? []).filter((p) => favoritos.includes(p.handle)) : [];

  return (
    <Cartao titulo="favoritos" icone={<HeartIcon className="size-5" />}>
      {favoritos.length === 0 ? (
        <p>
          Toque no coração das peças para guardar aqui.{" "}
          <Link href="/colecoes/lingerie" className="text-wine-700 underline underline-offset-2">
            Ver lingerie
          </Link>
        </p>
      ) : (
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
          {visiveis.map((p) => (
            <ProductCard key={p.handle} produto={p} />
          ))}
        </ul>
      )}
    </Cartao>
  );
}

function MinhasListas() {
  const [listas] = useMinhasListas();
  return (
    <Cartao titulo="minhas listas do chá" icone={<HeartIcon className="size-5" />}>
      {listas.length === 0 ? (
        <>
          <p>Vai ter chá de lingerie? Crie sua lista e mande o link para as convidadas.</p>
          <Link href="/cha-de-lingerie/criar" className={buttonClasses("wine", "mt-4")}>
            criar minha lista
          </Link>
        </>
      ) : (
        <ul className="mt-2 space-y-3">
          {listas.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream/60 px-4 py-3">
              <span>
                <span className="block font-serif text-xl text-wine-800">lista de {l.noiva}</span>
                <span className="block text-xs text-ink/65">chá em {dataLonga(l.dataCha)}</span>
              </span>
              <span className="flex gap-2">
                <Link href={`/cha-de-lingerie/lista/${l.id}`} className={buttonClasses("outline-wine", "py-2.5")}>
                  ver
                </Link>
                <Link
                  href={`/cha-de-lingerie/lista/${l.id}/editar#${l.segredo}`}
                  className={buttonClasses("wine", "py-2.5")}
                >
                  editar
                </Link>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Cartao>
  );
}

function QueroTrocar() {
  const [pedido, setPedido] = useState("");
  const [peca, setPeca] = useState("");
  const [motivo, setMotivo] = useState("Trocar o tamanho");
  const [detalhe, setDetalhe] = useState("");
  const id = useId();

  const mensagem = [
    "Oi! Quero fazer uma troca/devolução 💗",
    pedido && `Pedido: ${pedido}`,
    peca && `Peça: ${peca}`,
    `O que eu quero: ${motivo}`,
    detalhe && `Detalhes: ${detalhe}`,
  ]
    .filter(Boolean)
    .join("\n");

  const campo = "h-12 w-full rounded-full border border-wine-900/20 bg-ivory px-4 text-base outline-none focus:border-wine-700";

  return (
    <Cartao id="trocar" titulo="quero trocar" icone={<PinIcon className="size-6" />}>
      <p>
        Conte o que aconteceu e a gente resolve pelo WhatsApp. Antes, dá uma olhada nas{" "}
        <Link href="/trocas-e-devolucoes" className="text-wine-700 underline underline-offset-2">
          condições de troca
        </Link>
        .
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label htmlFor={`${id}-pedido`} className="block">
          <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">nº do pedido</span>
          <input id={`${id}-pedido`} value={pedido} onChange={(e) => setPedido(e.target.value)} className={campo} />
        </label>
        <label htmlFor={`${id}-peca`} className="block">
          <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">peça</span>
          <input
            id={`${id}-peca`}
            value={peca}
            onChange={(e) => setPeca(e.target.value)}
            placeholder="ex.: Conjunto Eleonor M"
            className={campo}
          />
        </label>
      </div>
      <fieldset className="mt-4">
        <legend className="mb-2 text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">o que você quer</legend>
        <div className="flex flex-wrap gap-2">
          {["Trocar o tamanho", "Trocar por outra peça", "Devolver (desisti)", "Peça com defeito"].map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={motivo === m}
              onClick={() => setMotivo(m)}
              className={`h-10 rounded-full border px-4 text-sm ${motivo === m ? "border-wine-700 bg-wine-700 text-ivory" : "border-wine-900/20"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </fieldset>
      <label htmlFor={`${id}-detalhe`} className="mt-4 block">
        <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">detalhes (opcional)</span>
        <textarea
          id={`${id}-detalhe`}
          rows={3}
          value={detalhe}
          onChange={(e) => setDetalhe(e.target.value)}
          placeholder="ex.: quero o tamanho G"
          className="w-full resize-none rounded-2xl border border-wine-900/20 bg-ivory px-4 py-3 text-base outline-none focus:border-wine-700"
        />
      </label>
      <a href={whatsappLink(mensagem)} {...external} className={buttonClasses("wine", "mt-4")}>
        <WhatsAppIcon className="size-4" /> enviar pelo WhatsApp
      </a>
    </Cartao>
  );
}
