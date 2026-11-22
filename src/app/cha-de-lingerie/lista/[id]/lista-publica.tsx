"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { buttonClasses } from "@/components/button-link";
import { Emblem } from "@/components/emblem";
import { CheckIcon, GiftIcon, HeartIcon, WhatsAppIcon } from "@/components/icons";
import { Divider } from "@/components/ornaments";
import { Wave } from "@/components/wave";
import type { Produto } from "@/lib/catalogo/tipos";
import { useMinhasListas } from "@/lib/favoritos";
import { formatarPreco } from "@/lib/format";
import { dataLonga, diasEntre, hojeEmBelem } from "@/lib/frete/datas";
import { useHidratado } from "@/lib/local";
import { guias, type GuiaId } from "@/lib/medidas";
import { rastrear } from "@/lib/medicao";
import { cssVars } from "@/lib/motion";
import { abrirSacola, linhaDoProduto, useSacola } from "@/lib/sacola";
import type { ItemLista, ListaPublica } from "@/lib/servidor/listas";

export function ListaPublicaView({ lista, produtos }: { lista: ListaPublica; produtos: Produto[] }) {
  const hidratado = useHidratado();
  const [minhas] = useMinhasListas();
  const minha = minhas.find((l) => l.id === lista.id);
  const faltam = hidratado ? diasEntre(hojeEmBelem(), lista.dataCha) : null;
  const itens = [...lista.itens].sort((a, b) => Number(a.status !== "disponivel") - Number(b.status !== "disponivel"));
  const tamanhos = (Object.keys(guias) as GuiaId[]).filter((g) => lista.tamanhos[g]);

  return (
    <>
      <section className="velvet light-sweep text-blush">
        <div className="relative mx-auto max-w-3xl px-4 pt-12 pb-24 text-center md:pt-16 md:pb-32">
          <Emblem draw shine className="mx-auto h-24 text-gold-500" />
          <h1 className="mt-6 flex flex-col items-center">
            <span
              className="hero-rise relative z-10 -mb-1 -translate-x-[12%] font-script text-5xl leading-none text-gold-400 md:text-6xl"
              style={cssVars({ "--d": "0.3s" })}
            >
              chá de lingerie da
            </span>
            <span
              className="hero-title shine-text block font-serif text-5xl leading-tight uppercase tracking-[0.16em] md:text-7xl"
              style={cssVars({ "--d": "0.4s", "--shine-base": "var(--color-ivory)", "--shine-light": "var(--color-gold-300)" })}
            >
              {lista.noiva}
            </span>
          </h1>
          <Divider animate className="mt-5 text-gold-500" style={cssVars({ "--d": "0.9s" })} />
          <p className="hero-rise mt-5 font-serif text-2xl text-ivory italic" style={cssVars({ "--d": "1s" })}>
            {dataLonga(lista.dataCha)}
            {faltam !== null && faltam > 0 && (
              <span className="block text-base text-blush/80 not-italic">
                {faltam === 1 ? "é amanhã!" : `faltam ${faltam} dias`}
              </span>
            )}
          </p>
          {lista.mensagem && (
            <p className="hero-rise mx-auto mt-6 max-w-lg text-sm leading-relaxed text-blush/90" style={cssVars({ "--d": "1.2s" })}>
              “{lista.mensagem}”
            </p>
          )}
        </div>
        <Wave position="bottom" />
      </section>

      <div className="mx-auto max-w-5xl px-4 pt-6 md:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard titulo="os tamanhos dela">
            {tamanhos.length ? (
              <ul className="space-y-1">
                {tamanhos.map((g) => (
                  <li key={g} className="flex justify-between gap-3">
                    <span>{guias[g].titulo.split(",")[0]}</span>
                    <span className="font-serif text-xl text-wine-800">{lista.tamanhos[g]}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>As peças da lista já estão no tamanho certo.</p>
            )}
          </InfoCard>
          <InfoCard titulo="entrega">
            {lista.entrega.tipo === "noiva" ? (
              <p>
                O presente vai direto para a casa da noiva
                {lista.entrega.cidade ? `, em ${lista.entrega.cidade}` : ""}. O endereço já aparece preenchido no
                pagamento.
              </p>
            ) : (
              <p>Você recebe em casa e leva o presente no dia do chá. Confira o prazo de entrega na sacola.</p>
            )}
          </InfoCard>
          <InfoCard titulo="como presentear">
            <p>Toque em “presentear”, finalize a compra e pronto: a peça sai da lista para ninguém repetir.</p>
          </InfoCard>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Compartilhar noiva={lista.noiva} />
          {minha && (
            <Link href={`/cha-de-lingerie/lista/${lista.id}/editar#${minha.segredo}`} className={buttonClasses("wine")}>
              editar minha lista
            </Link>
          )}
        </div>

        {itens.length === 0 ? (
          <p className="py-16 text-center font-serif text-2xl text-wine-800 italic">a lista ainda está sendo montada 💗</p>
        ) : (
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8">
            {itens.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                listaId={lista.id}
                noiva={lista.noiva}
                produto={produtos.find((p) => p.handle === item.handle)}
              />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function InfoCard({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-wine-900/10 bg-cream/40 p-5 text-sm leading-relaxed text-ink/80">
      <p className="mb-2 text-[0.6rem] uppercase tracking-[0.3em] text-wine-700">{titulo}</p>
      {children}
    </div>
  );
}

function Compartilhar({ noiva }: { noiva: string }) {
  const [copiado, setCopiado] = useState(false);
  const compartilhar = () => {
    const url = window.location.href.split("#")[0];
    const texto = `Oi! Essa é a lista do chá de lingerie da ${noiva} 💗 ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener,noreferrer");
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };
  return (
    <>
      <button type="button" onClick={compartilhar} className={buttonClasses("outline-wine")}>
        <WhatsAppIcon className="size-4" /> mandar no WhatsApp
      </button>
      <button type="button" onClick={copiar} className={buttonClasses("outline-wine")}>
        {copiado ? <CheckIcon className="size-4" /> : null}
        {copiado ? "link copiado" : "copiar link"}
      </button>
    </>
  );
}

function ItemCard({
  item,
  listaId,
  noiva,
  produto,
}: {
  item: ItemLista;
  listaId: string;
  noiva: string;
  produto?: Produto;
}) {
  const { sacola, adicionar } = useSacola();
  const naSacola = sacola.linhas.some((l) => l.lista?.itemId === item.id);
  const variante = produto?.variantes.find((v) => v.cor === item.cor && v.tamanho === item.tamanho);
  const livre = item.status === "disponivel";
  const podeComprar = livre && produto && variante?.disponivel;

  function presentear() {
    if (!produto) return;
    const linha = linhaDoProduto(produto, item.cor, item.tamanho, { id: listaId, itemId: item.id, noiva });
    if (!linha) return;
    if (!naSacola) {
      adicionar(linha);
      rastrear("AddToCart", { content_ids: [linha.varianteId], value: produto.preco, currency: "BRL" });
    }
    abrirSacola();
  }

  return (
    <li className={livre ? "" : "opacity-70"}>
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        {item.imagem ? (
          <Image src={item.imagem.src} alt={item.imagem.alt} fill sizes="(min-width: 768px) 30vw, 50vw" className="object-cover" />
        ) : (
          <span className="grid size-full place-items-center">
            <Emblem className="h-1/3 text-gold-600/70" />
          </span>
        )}
        {!livre && (
          <span className="absolute inset-0 grid place-items-center bg-wine-900/45">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-3 py-1.5 text-[0.62rem] font-medium uppercase tracking-[0.18em] text-wine-700">
              <HeartIcon className="size-3" /> já presenteado
            </span>
          </span>
        )}
      </div>
      <h2 className="mt-3 font-serif text-xl leading-tight text-wine-800">{item.titulo}</h2>
      <p className="mt-0.5 text-xs text-ink/70">
        {[item.cor !== "Único" ? item.cor : null, item.tamanho !== "Único" ? `tam. ${item.tamanho}` : null]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <p className="mt-1 text-[0.95rem]">{formatarPreco(produto?.preco ?? item.preco)}</p>
      {livre && (
        <button
          type="button"
          onClick={presentear}
          disabled={!podeComprar}
          className={buttonClasses(naSacola ? "outline-wine" : "wine", "mt-3 w-full py-3 disabled:opacity-50")}
        >
          <GiftIcon className="size-4" />
          {!podeComprar ? "esgotada no momento" : naSacola ? "na sua sacola" : "presentear"}
        </button>
      )}
    </li>
  );
}
