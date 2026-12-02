"use client";

import { useEffect, useState } from "react";

import { adicionarItemAction } from "@/app/actions/listas";
import type { Produto } from "@/lib/catalogo/tipos";
import { useMeusTamanhos, useMinhasListas } from "@/lib/favoritos";
import { formatarPreco } from "@/lib/format";
import { useHidratado } from "@/lib/local";
import { loja } from "@/lib/loja";
import { guiaDoTipo } from "@/lib/medidas";
import { novoEventoId, rastrear } from "@/lib/medicao";
import { abrirSacola, linhaDoProduto, useSacola } from "@/lib/sacola";
import { external, whatsappLink } from "@/lib/site";
import { BackInStock } from "./back-in-stock";
import { buttonClasses } from "./button-link";
import { DeliveryEstimator } from "./delivery-estimator";
import { FavoriteButton } from "./favorite-button";
import { BagIcon, CheckIcon, HeartIcon, RulerIcon, WhatsAppIcon } from "./icons";
import { Modal } from "./modal";
import { ProductMedia } from "./product-media";
import { SizeGuide } from "./size-guide";

type Props = {
  produto: Produto;
  /** Nome, preço e prazo, vindos do servidor. */
  top: React.ReactNode;
  /** Descrição e detalhes, abaixo do botão. */
  children?: React.ReactNode;
};

/** Lê ?cor= e ?tamanho= do link (anúncios e catálogo do Meta apontam para a variante). */
function useVarianteDoLink() {
  const hidratado = useHidratado();
  if (!hidratado) return { cor: null, tamanho: null };
  const params = new URLSearchParams(window.location.search);
  return { cor: params.get("cor"), tamanho: params.get("tamanho") };
}

/**
 * Galeria + cor + tamanho + sacola. Tamanho esgotado aparece riscado e abre o "me avise".
 * Se a cliente salvou "meus tamanhos", o tamanho dela já vem escolhido.
 */
export function VariantPicker({ produto, top, children }: Props) {
  const doLink = useVarianteDoLink();
  const [meus] = useMeusTamanhos();
  const [listas] = useMinhasListas();
  const { adicionar } = useSacola();

  const corDoLink = produto.cores.some((c) => c.nome === doLink.cor) ? doLink.cor : null;
  const primeiraDisponivel = produto.variantes.find((v) => v.disponivel);
  const [corEscolhida, setCor] = useState<string | null>(null);
  const cor = corEscolhida ?? corDoLink ?? primeiraDisponivel?.cor ?? produto.cores[0].nome;

  const unico = produto.tamanhos.length === 1;
  const guia = guiaDoTipo(produto.tipo);
  const meuTamanho = guia ? meus[guia] : undefined;
  const disponivel = (t: string) => produto.variantes.some((v) => v.cor === cor && v.tamanho === t && v.disponivel);

  const [tamanhoEscolhido, setTamanho] = useState<string | null>(null);
  const sugerido = [doLink.tamanho, meuTamanho].find((t) => t && produto.tamanhos.includes(t) && disponivel(t));
  const tamanho = unico ? produto.tamanhos[0] : (tamanhoEscolhido ?? sugerido ?? null);
  const tamanhoValido = tamanho && disponivel(tamanho) ? tamanho : null;
  const corEsgotada = !produto.tamanhos.some(disponivel);

  const [aviso, setAviso] = useState("");
  const [guiaAberto, setGuiaAberto] = useState(false);
  const [esgotado, setEsgotado] = useState<string | null>(null);
  const [adicionado, setAdicionado] = useState(false);
  const [listaMsg, setListaMsg] = useState("");

  // Meta: "viu a peça" (só envia se a cliente aceitou os cookies de marketing).
  useEffect(() => {
    rastrear("ViewContent", {
      content_ids: [produto.id],
      content_name: produto.titulo,
      content_type: "product_group",
      value: produto.preco,
      currency: "BRL",
    });
  }, [produto.id, produto.titulo, produto.preco]);

  function escolherTamanho(t: string) {
    setAviso("");
    if (!disponivel(t)) {
      setEsgotado(t);
      return;
    }
    setTamanho(t);
  }

  function colocarNaSacola() {
    if (!tamanhoValido) {
      setAviso(corEsgotada ? "Essa cor esgotou. Escolha outra cor." : "Escolha o tamanho antes de continuar.");
      return;
    }
    const linha = linhaDoProduto(produto, cor, tamanhoValido);
    if (!linha) return;
    adicionar(linha);
    rastrear(
      "AddToCart",
      { content_ids: [linha.varianteId], content_type: "product", value: produto.preco, currency: "BRL" },
      novoEventoId(),
    );
    setAdicionado(true);
    setTimeout(() => setAdicionado(false), 2200);
    abrirSacola();
  }

  async function colocarNaLista(id: string, segredo: string) {
    if (!tamanhoValido) {
      setAviso("Escolha o tamanho para a sua lista.");
      return;
    }
    setListaMsg("adicionando…");
    const r = await adicionarItemAction(id, segredo, produto.handle, cor, tamanhoValido);
    setListaMsg("ok" in r ? "Adicionada à sua lista do chá 💗" : r.erro);
  }

  const fotos = Math.max(produto.imagens.length, 1);
  const mensagem = `Oi! Tenho uma dúvida sobre ${produto.titulo}${cor !== "Único" ? `, cor ${cor}` : ""}${
    tamanhoValido && !unico ? `, tamanho ${tamanhoValido}` : ""
  } 💗`;

  return (
    <>
      {/* Galeria: no celular desliza para o lado; no computador, fotos empilhadas. */}
      <div className="relative">
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:gap-3 md:overflow-visible md:px-0">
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
              {i === 0 && <FavoriteButton handle={produto.handle} titulo={produto.titulo} />}
              {fotos > 1 && (
                <span className="absolute right-3 bottom-3 rounded-full bg-ivory/85 px-2.5 py-0.5 text-[0.6rem] tracking-[0.2em] text-ink md:hidden">
                  {i + 1}/{fotos}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-7 md:sticky md:top-24 md:self-start">
        {top}

        <fieldset>
          <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">
            cor: <span className="text-sm tracking-normal text-ink normal-case">{cor}</span>
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {produto.cores.map((c) => {
              const algumTamanho = produto.variantes.some((v) => v.cor === c.nome && v.disponivel);
              return (
                <button
                  key={c.nome}
                  type="button"
                  onClick={() => {
                    setCor(c.nome);
                    setAviso("");
                  }}
                  aria-pressed={cor === c.nome}
                  aria-label={algumTamanho ? c.nome : `${c.nome}, esgotada`}
                  title={c.nome}
                  className={`relative grid size-11 place-items-center rounded-full border transition-colors ${
                    cor === c.nome ? "border-wine-700" : "border-transparent hover:border-wine-900/20"
                  }`}
                >
                  <span
                    className={`size-8 rounded-full ring-1 ring-ink/15 ${algumTamanho ? "" : "opacity-40"}`}
                    style={{ background: c.hex }}
                  />
                  {!algumTamanho && <span aria-hidden className="absolute h-px w-9 rotate-45 bg-ink/50" />}
                </button>
              );
            })}
          </div>
        </fieldset>

        {!unico && (
          <fieldset>
            <div className="mb-3 flex items-center justify-between gap-3">
              <legend className="text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">
                tamanho
                {tamanhoValido && (
                  <span className="text-sm tracking-normal text-ink normal-case">: {tamanhoValido}</span>
                )}
              </legend>
              {guia && (
                <button
                  type="button"
                  onClick={() => setGuiaAberto(true)}
                  className="inline-flex items-center gap-1.5 text-[0.62rem] uppercase tracking-[0.2em] text-wine-700 underline underline-offset-4"
                >
                  <RulerIcon className="size-4" /> guia de medidas
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {produto.tamanhos.map((t) => {
                const ok = disponivel(t);
                const selected = tamanhoValido === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => escolherTamanho(t)}
                    aria-pressed={selected}
                    aria-label={ok ? `Tamanho ${t}` : `Tamanho ${t}, esgotado: toque para ser avisada quando voltar`}
                    className={`h-11 min-w-12 rounded-full border px-4 text-sm transition-colors ${
                      !ok
                        ? "border-dashed border-wine-900/20 text-ink/40 line-through"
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
            {meuTamanho && produto.tamanhos.includes(meuTamanho) && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-wine-700">
                <CheckIcon className="size-4" />
                {disponivel(meuTamanho)
                  ? `Seu tamanho salvo: ${meuTamanho}`
                  : `Seu tamanho (${meuTamanho}) esgotou nessa cor. Toque nele para ser avisada.`}
              </p>
            )}
            {!meuTamanho && !corEsgotada && (
              <p className="mt-3 text-xs text-ink/60">Na dúvida? Use o guia de medidas: ele sugere o seu tamanho.</p>
            )}
            {corEsgotada && (
              <p className="mt-3 text-sm text-ink/70">Essa cor esgotou. Toque num tamanho para ser avisada quando voltar.</p>
            )}
          </fieldset>
        )}

        {aviso && (
          <p role="alert" className="-mt-3 text-sm text-wine-700">
            {aviso}
          </p>
        )}

        {/* No celular o botão fica preso embaixo da tela, sempre à vista. */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-wine-900/10 bg-ivory/95 p-3 pr-22 backdrop-blur-sm md:static md:border-0 md:bg-transparent md:p-0 md:pr-0 md:backdrop-blur-none">
          <span className="shrink-0 font-serif text-xl text-wine-800 md:hidden">{formatarPreco(produto.preco)}</span>
          <button
            type="button"
            onClick={colocarNaSacola}
            className={buttonClasses("wine", "h-12 flex-1 md:gap-2.5 md:px-7 md:text-[0.7rem] md:tracking-[0.22em]", "sm")}
          >
            {adicionado ? <CheckIcon className="size-4" /> : <BagIcon className="size-4" />}
            {adicionado ? "na sacola!" : "adicionar à sacola"}
          </button>
        </div>

        <div className="-mt-3 flex flex-wrap items-center justify-between gap-2">
          <FavoriteButton handle={produto.handle} titulo={produto.titulo} variant="inline" />
          <a
            href={whatsappLink(mensagem)}
            {...external}
            className="inline-flex h-11 items-center gap-2 text-[0.66rem] font-medium uppercase tracking-[0.22em] text-wine-700"
          >
            <WhatsAppIcon className="size-4" /> tirar dúvida
          </a>
        </div>

        {listas.length > 0 && !produto.adulto && (
          <div className="rounded-2xl border border-gold-600/30 bg-cream/40 p-4">
            <p className="text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">sua lista do chá</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {listas.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => colocarNaLista(l.id, l.segredo)}
                  className={buttonClasses("outline-wine", "py-2.5")}
                >
                  <HeartIcon className="size-3" /> adicionar à lista de {l.noiva}
                </button>
              ))}
            </div>
            {listaMsg && <p className="mt-2 text-xs text-ink/70">{listaMsg}</p>}
          </div>
        )}

        <DeliveryEstimator
          itens={[{ origem: produto.origem, prazoFornecedor: produto.prazoFornecedor }]}
          freteGratis={loja.freteGratis.ativo && produto.preco >= loja.freteGratis.aPartirDe}
          notaValor="O valor do frete você vê na sacola, na hora de finalizar."
        />

        {children}
      </div>

      {guia && (
        <Modal open={guiaAberto} onClose={() => setGuiaAberto(false)} title="guia de medidas">
          <SizeGuide
            guiaInicial={guia}
            tamanhosDaPeca={produto.tamanhos}
            onEscolher={(t) => {
              escolherTamanho(t);
              setGuiaAberto(false);
            }}
          />
        </Modal>
      )}

      <BackInStock
        open={esgotado !== null}
        onClose={() => setEsgotado(null)}
        handle={produto.handle}
        titulo={produto.titulo}
        cor={cor}
        tamanho={esgotado ?? ""}
      />
    </>
  );
}
