"use client";

import { useState } from "react";
import type { Produto } from "@/lib/catalogo/tipos";
import { formatarPreco } from "@/lib/format";
import { linkWhatsApp } from "@/lib/site";
import { ProdutoImagem } from "./produto-imagem";
import { IconeWhatsApp } from "./icones";

/**
 * Galeria + escolha de cor e tamanho. Tamanho esgotado aparece riscado.
 * Na etapa (b) o botão vira "Adicionar à sacola" (carrinho da Shopify).
 */
export function EscolhaVariante({
  produto,
  topo,
  children,
}: {
  produto: Produto;
  topo: React.ReactNode;
  children?: React.ReactNode;
}) {
  const primeiraDisponivel = produto.variantes.find((v) => v.disponivel);
  const [cor, setCor] = useState(primeiraDisponivel?.cor ?? produto.cores[0].nome);
  const unico = produto.tamanhos.length === 1;
  const [tamanho, setTamanho] = useState<string | null>(unico ? produto.tamanhos[0] : null);
  const [aviso, setAviso] = useState(false);

  const corAtual = produto.cores.find((c) => c.nome === cor) ?? produto.cores[0];
  const disponivel = (t: string) =>
    produto.variantes.some((v) => v.cor === cor && v.tamanho === t && v.disponivel);
  const tamanhoValido = tamanho && disponivel(tamanho) ? tamanho : null;

  const mensagem = `Oi! Quero a peça ${produto.titulo}, cor ${cor}${tamanhoValido ? `, tamanho ${tamanhoValido}` : ""} (${formatarPreco(produto.preco)}). Ainda tem?`;

  function pedir(e: React.MouseEvent) {
    if (!tamanhoValido) {
      e.preventDefault();
      setAviso(true);
    }
  }

  return (
    <>
      <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto md:mx-0 md:grid md:grid-cols-2">
        {[0, 1, 2].map((i) => (
          <ProdutoImagem
            key={i}
            produto={produto}
            corHex={corAtual.hex}
            angulo={i}
            className={`w-[85%] shrink-0 snap-center md:w-auto ${i === 0 ? "md:col-span-2" : ""}`}
          />
        ))}
      </div>

      <div className="space-y-6">
        {topo}

        <fieldset>
          <legend className="mb-2 text-sm">
            Cor: <span className="font-medium">{cor}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {produto.cores.map((c) => (
              <button
                key={c.nome}
                type="button"
                onClick={() => setCor(c.nome)}
                aria-pressed={cor === c.nome}
                aria-label={c.nome}
                title={c.nome}
                className={`grid size-11 place-items-center rounded-full border ${cor === c.nome ? "border-vinho" : "border-transparent"}`}
              >
                <span className="size-8 rounded-full border border-tinta/15" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </fieldset>

        {!unico && (
          <fieldset>
            <legend className="mb-2 text-sm">
              Tamanho{tamanhoValido ? <>: <span className="font-medium">{tamanhoValido}</span></> : ""}
            </legend>
            <div className="flex flex-wrap gap-2">
              {produto.tamanhos.map((t) => {
                const ok = disponivel(t);
                return (
                  <button
                    key={t}
                    type="button"
                    disabled={!ok}
                    onClick={() => {
                      setTamanho(t);
                      setAviso(false);
                    }}
                    aria-pressed={tamanhoValido === t}
                    aria-label={ok ? `Tamanho ${t}` : `Tamanho ${t}, esgotado`}
                    className={`h-11 min-w-12 border px-3 text-sm ${
                      !ok
                        ? "cursor-not-allowed border-linha text-tinta/35 line-through"
                        : tamanhoValido === t
                          ? "border-vinho bg-vinho text-creme"
                          : "border-tinta/25 hover:border-vinho"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            {aviso && <p className="mt-2 text-sm text-vinho">Escolha o tamanho antes de continuar.</p>}
            <p className="mt-2 text-xs text-suave">Na dúvida entre dois tamanhos? Chame a gente no WhatsApp.</p>
          </fieldset>
        )}

        {/* No celular o botão fica preso no rodapé da tela, sempre à vista. */}
        <div className="fixed inset-x-0 bottom-0 z-10 flex gap-3 border-t border-linha bg-creme/95 p-3 pr-20 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0 md:pr-0">
          <a
            href={linkWhatsApp(mensagem)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={pedir}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-vinho px-6 text-sm tracking-widest text-creme uppercase hover:bg-vinho-escuro"
          >
            <IconeWhatsApp className="size-5" />
            Pedir pelo WhatsApp
          </a>
        </div>

        {children}
      </div>
    </>
  );
}
