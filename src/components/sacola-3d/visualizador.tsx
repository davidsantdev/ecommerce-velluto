"use client";

import { useEffect, useRef, useState } from "react";

import { external, whatsappLink } from "@/lib/site";
import { buttonClasses } from "../button-link";
import { MinusIcon, PlusIcon, WhatsAppIcon } from "../icons";
import { Sparkle } from "../ornaments";
import type { Cena } from "./cena";
import { ESTAMPAS, type Estampa } from "./estampas";

// Mesmo valor de TAMANHO_INICIAL em cena.ts (o enquadramento inteiro da sacola), sem carregar o 3D.
const TAMANHO_INICIAL = Math.log(1 / 0.65) / Math.log(2.4 / 0.65);

type Situacao = "esperando" | "pronto" | "sem-3d";

/**
 * Sacola em 3D: gira com o dedo ou o mouse e muda de tamanho (pinça, Ctrl + rodinha ou o controle).
 * O three.js só é baixado quando a seção chega perto da tela; sem WebGL, mostra a frente da sacola.
 */
export function Visualizador3D() {
  const palcoRef = useRef<HTMLDivElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const reservaRef = useRef<HTMLCanvasElement>(null);
  const cenaRef = useRef<Cena | null>(null);
  const inicialRef = useRef({ estampa: "noiva" as Estampa, tamanho: TAMANHO_INICIAL });

  const [estampa, setEstampa] = useState<Estampa>("noiva");
  const [tamanho, setTamanho] = useState(TAMANHO_INICIAL);
  const [situacao, setSituacao] = useState<Situacao>("esperando");
  const [mexeu, setMexeu] = useState(false);

  useEffect(() => {
    const palco = palcoRef.current;
    const tela = telaRef.current;
    if (!palco || !tela) return;
    let cancelado = false;
    let cena: Cena | null = null;

    const carregar = async () => {
      try {
        const { criarCena } = await import("./cena");
        if (cancelado) return;
        cena = criarCena(tela, {
          ...inicialRef.current,
          movimento: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          aoMudarTamanho: setTamanho,
          aoInteragir: () => setMexeu(true),
        });
        cenaRef.current = cena;
        setSituacao("pronto");
      } catch (erro) {
        console.error("[sacola 3d] sem 3D neste aparelho:", erro);
        if (!cancelado) setSituacao("sem-3d");
      }
    };

    const perto = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        perto.disconnect();
        void carregar();
      },
      { rootMargin: "600px 0px" },
    );
    perto.observe(palco);

    return () => {
      cancelado = true;
      perto.disconnect();
      cena?.destruir();
      cenaRef.current = null;
    };
  }, []);

  // Sem 3D: a frente da sacola, desenhada no mesmo traço (a arte também só é baixada aqui).
  useEffect(() => {
    if (situacao !== "sem-3d") return;
    let cancelado = false;
    void import("./arte").then(({ desenharFrente }) => {
      if (!cancelado && reservaRef.current) desenharFrente(estampa, 1200, reservaRef.current);
    });
    return () => {
      cancelado = true;
    };
  }, [situacao, estampa]);

  const escolher = (nova: Estampa) => {
    if (nova === estampa) return;
    inicialRef.current.estampa = nova;
    setEstampa(nova);
    cenaRef.current?.estampa(nova);
  };

  const redimensionar = (valor: number) => {
    const limitado = Math.min(1, Math.max(0, valor));
    inicialRef.current.tamanho = limitado;
    setTamanho(limitado);
    cenaRef.current?.tamanho(limitado);
  };

  const atual = ESTAMPAS.find((e) => e.id === estampa)!;
  const com3d = situacao !== "sem-3d";

  return (
    <div className="mt-10 grid items-center gap-6 md:mt-14 md:grid-cols-[1.35fr_1fr] md:gap-12">
      <div
        ref={palcoRef}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-[radial-gradient(70%_60%_at_50%_42%,#fffaf2,#f1e4cf_70%,#e6d3b6)] md:aspect-[5/4]"
      >
        <canvas
          ref={telaRef}
          tabIndex={com3d ? 0 : -1}
          role="img"
          aria-label={`Sacola personalizada "${atual.descricao}" em 3D. Arraste para girar; use o controle de tamanho para aproximar.`}
          className={`absolute inset-0 size-full cursor-grab touch-pan-y outline-offset-[-6px] transition-opacity duration-700 active:cursor-grabbing ${
            situacao === "pronto" ? "opacity-100" : "opacity-0"
          } ${com3d ? "" : "hidden"}`}
        />

        {situacao === "esperando" && (
          <div aria-hidden className="absolute inset-0 grid place-items-center">
            <Sparkle className="twinkle size-6 text-gold-500" />
          </div>
        )}

        {situacao === "sem-3d" && (
          <canvas
            ref={reservaRef}
            role="img"
            aria-label={`Sacola personalizada "${atual.descricao}"`}
            className="absolute top-1/2 left-1/2 h-[82%] w-auto -translate-x-1/2 -translate-y-1/2 rounded-sm shadow-xl shadow-wine-950/20"
          />
        )}

        {situacao === "pronto" && (
          <p
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 bottom-4 text-center text-[0.62rem] uppercase tracking-[0.22em] text-wine-800/70 transition-opacity duration-700 ${
              mexeu ? "opacity-0" : "opacity-100"
            }`}
          >
            <span className="rounded-full bg-ivory/80 px-3 py-1.5">↔ arraste para girar</span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-7 md:gap-8">
        <fieldset>
          <legend className="text-[0.62rem] uppercase tracking-[0.3em] text-gold-600">escolha a estampa</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {ESTAMPAS.map((e) => {
              const ativa = e.id === estampa;
              return (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={ativa}
                  onClick={() => escolher(e.id)}
                  className={`rounded-full border px-4 py-2.5 font-serif text-lg italic transition-colors ${
                    ativa
                      ? "border-wine-700 bg-wine-700 text-ivory"
                      : "border-wine-900/15 text-wine-800 hover:border-wine-700/50"
                  }`}
                >
                  {e.nome}
                </button>
              );
            })}
          </div>
        </fieldset>

        {com3d && (
          <div>
            <label htmlFor="sacola-tamanho" className="text-[0.62rem] uppercase tracking-[0.3em] text-gold-600">
              tamanho
            </label>
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => redimensionar(tamanho - 0.15)}
                aria-label="Diminuir a sacola"
                disabled={situacao !== "pronto"}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-wine-900/15 text-wine-800 transition-colors hover:border-wine-700/50 disabled:opacity-40"
              >
                <MinusIcon className="size-4" />
              </button>
              <input
                id="sacola-tamanho"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={tamanho}
                disabled={situacao !== "pronto"}
                onChange={(e) => redimensionar(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-wine-700 disabled:opacity-40"
              />
              <button
                type="button"
                onClick={() => redimensionar(tamanho + 0.15)}
                aria-label="Aumentar a sacola"
                disabled={situacao !== "pronto"}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-wine-900/15 text-wine-800 transition-colors hover:border-wine-700/50 disabled:opacity-40"
              >
                <PlusIcon className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => cenaRef.current?.centralizar()}
              disabled={situacao !== "pronto"}
              className="mt-3 text-[0.68rem] uppercase tracking-[0.2em] text-wine-700 underline-offset-4 hover:underline disabled:opacity-40"
            >
              posição inicial
            </button>
          </div>
        )}

        <a
          href={whatsappLink(`Oi! Vi as sacolas personalizadas no site (estampa "${atual.descricao}") e quero saber mais 💗`)}
          {...external}
          className={buttonClasses("wine", "self-start")}
        >
          <WhatsAppIcon className="size-4" />
          quero as minhas
        </a>
      </div>
    </div>
  );
}
