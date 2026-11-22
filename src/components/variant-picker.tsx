"use client";

import { useState } from "react";

import type { Produto } from "@/lib/catalogo/tipos";
import { formatarPreco } from "@/lib/format";
import { external, whatsappLink } from "@/lib/site";
import { buttonClasses } from "./button-link";
import { HeartIcon, WhatsAppIcon } from "./icons";
import { ProductMedia } from "./product-media";

type Props = {
  produto: Produto;
  /** Nome, preço e prazo, vindos do servidor. */
  top: React.ReactNode;
  /** Descrição e detalhes, abaixo do botão. */
  children?: React.ReactNode;
};

/**
 * Galeria + escolha de cor e tamanho. Tamanho esgotado aparece riscado.
 * Na etapa (b) o botão vira "Adicionar à sacola" (carrinho da Shopify).
 */
export function VariantPicker({ produto, top, children }: Props) {
  const primeiraDisponivel = produto.variantes.find((v) => v.disponivel);
  const [cor, setCor] = useState(primeiraDisponivel?.cor ?? produto.cores[0].nome);
  const unico = produto.tamanhos.length === 1;
  const [tamanho, setTamanho] = useState<string | null>(unico ? produto.tamanhos[0] : null);
  const [aviso, setAviso] = useState(false);

  const disponivel = (t: string) => produto.variantes.some((v) => v.cor === cor && v.tamanho === t && v.disponivel);
  const tamanhoValido = tamanho && disponivel(tamanho) ? tamanho : null;
  const corEsgotada = !produto.tamanhos.some(disponivel);

  const mensagem = `Oi! Quero a peça ${produto.titulo}, cor ${cor}${
    tamanhoValido && !unico ? `, tamanho ${tamanhoValido}` : ""
  } (${formatarPreco(produto.preco)}). Ainda tem? 💗`;

  function pedir(e: React.MouseEvent) {
    if (!tamanhoValido) {
      e.preventDefault();
      setAviso(true);
    }
  }

  const fotos = Math.max(produto.imagens.length, 1);

  return (
    <>
      {/* Galeria: no celular desliza para o lado; no computador, fotos empilhadas. */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-3 md:overflow-visible md:px-0">
        {Array.from({ length: fotos }, (_, i) => (
          <div
            key={i}
            className={`relative aspect-[4/5] shrink-0 snap-center overflow-hidden bg-cream ${
              fotos > 1 ? "w-[86%]" : "w-full"
            } md:w-auto ${i === 0 ? "md:col-span-2" : ""}`}
          >
            <ProductMedia
              produto={produto}
              index={i}
              preload={i === 0}
              sizes={i === 0 ? "(min-width: 768px) 50vw, 90vw" : "(min-width: 768px) 25vw, 90vw"}
            />
            {i === 0 && produto.selo && (
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-wine-700 px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ivory">
                <HeartIcon className="size-2.5 text-gold-300" />
                {produto.selo}
              </span>
            )}
            {fotos > 1 && (
              <span className="absolute right-3 bottom-3 rounded-full bg-ivory/85 px-2.5 py-0.5 text-[0.6rem] tracking-[0.2em] text-ink md:hidden">
                {i + 1}/{fotos}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-7 md:sticky md:top-24 md:self-start">
        {top}

        <fieldset>
          <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">
            cor: <span className="text-ink normal-case tracking-normal text-sm">{cor}</span>
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {produto.cores.map((c) => (
              <button
                key={c.nome}
                type="button"
                onClick={() => {
                  setCor(c.nome);
                  setAviso(false);
                }}
                aria-pressed={cor === c.nome}
                aria-label={c.nome}
                title={c.nome}
                className={`grid size-11 place-items-center rounded-full border transition-colors ${
                  cor === c.nome ? "border-wine-700" : "border-transparent hover:border-wine-900/20"
                }`}
              >
                <span className="size-8 rounded-full ring-1 ring-ink/15" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </fieldset>

        {!unico && (
          <fieldset>
            <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">
              tamanho
              {tamanhoValido && <span className="text-ink normal-case tracking-normal text-sm">: {tamanhoValido}</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {produto.tamanhos.map((t) => {
                const ok = disponivel(t);
                const selected = tamanhoValido === t;
                return (
                  <button
                    key={t}
                    type="button"
                    disabled={!ok}
                    onClick={() => {
                      setTamanho(t);
                      setAviso(false);
                    }}
                    aria-pressed={selected}
                    aria-label={ok ? `Tamanho ${t}` : `Tamanho ${t}, esgotado`}
                    className={`h-11 min-w-12 rounded-full border px-4 text-sm transition-colors ${
                      !ok
                        ? "cursor-not-allowed border-wine-900/10 text-ink/35 line-through"
                        : selected
                          ? "border-wine-700 bg-wine-700 text-ivory"
                          : "border-wine-900/20 text-ink hover:border-wine-700"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            {aviso && (
              <p role="alert" className="mt-3 text-sm text-wine-700">
                Escolha o tamanho antes de continuar.
              </p>
            )}
            {corEsgotada ? (
              <p className="mt-3 text-sm text-ink/70">Essa cor esgotou. Escolha outra ou chame a gente no WhatsApp.</p>
            ) : (
              <p className="mt-3 text-xs text-ink/60">Na dúvida entre dois tamanhos? Chame a gente no WhatsApp.</p>
            )}
          </fieldset>
        )}

        {/* No celular o botão fica preso embaixo da tela, sempre à vista. */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-wine-900/10 bg-ivory/95 p-3 pr-22 backdrop-blur-sm md:static md:border-0 md:bg-transparent md:p-0 md:pr-0 md:backdrop-blur-none">
          <a
            href={whatsappLink(mensagem)}
            {...external}
            onClick={pedir}
            className={buttonClasses("wine", "h-12 w-full py-0")}
          >
            <WhatsAppIcon className="size-4" />
            pedir pelo WhatsApp
          </a>
        </div>

        {children}
      </div>
    </>
  );
}
