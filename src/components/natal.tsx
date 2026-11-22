import type { CSSProperties } from "react";
import Link from "next/link";

import { cssVars, reveal } from "@/lib/motion";
import { natal, whatsappLink } from "@/lib/site";
import { ButtonLink } from "./button-link";
import { ArrowRightIcon, BowIcon, GiftIcon, NightgownIcon, WhatsAppIcon } from "./icons";
import { Sparkle, sparklePath } from "./ornaments";
import { SectionTitle } from "./section-title";
import { Wave } from "./wave";

const n = (value: number) => Math.round(value * 100) / 100;

/* ---------- Neve dourada ---------- */

// Sorteio com semente: o servidor e o navegador desenham a mesma neve.
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

type Flake = {
  kind: "dot" | "star" | "flake";
  x: number;
  y: number;
  size: number;
  fall: number;
  delay: number;
  sway: number;
  swayPeriod: number;
  opacity: number;
};

function makeFlakes(count: number, seed: number): Flake[] {
  const random = seeded(seed);
  return Array.from({ length: count }, (_, index) => {
    const kind = index % 5 === 0 ? "flake" : index % 3 === 0 ? "star" : "dot";
    const fall = 11 + random() * 10;
    return {
      kind,
      x: n(random() * 98 + 1),
      y: n(random() * 90 + 4),
      size: n(kind === "flake" ? 9 + random() * 5 : kind === "star" ? 5 + random() * 4 : 2 + random() * 2.5),
      fall: n(fall),
      // Atraso negativo: a neve já está caindo quando a página abre.
      delay: n(-random() * fall),
      sway: n(8 + random() * 16),
      swayPeriod: n(2.6 + random() * 2.4),
      opacity: n(kind === "dot" ? 0.55 + random() * 0.35 : 0.5 + random() * 0.3),
    };
  });
}

/** Floco de seis braços em traço fino, no desenho do emblema. */
function SnowflakeIcon({ style }: { style?: CSSProperties }) {
  const arms = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      viewBox="-10 -10 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      aria-hidden
      style={style}
    >
      {arms.map((turn) => (
        <path key={turn} transform={`rotate(${turn})`} d="M0 0V-9M0 -5.5L-2.4 -7.6M0 -5.5L2.4 -7.6" />
      ))}
    </svg>
  );
}

type SnowfallProps = {
  count?: number;
  seed?: number;
  /** Posição e recortes da camada (por padrão cobre a seção inteira). */
  className?: string;
};

/**
 * Neve dourada caindo devagar sobre o veludo. Com "reduzir movimento" ligado, os
 * flocos ficam parados, espalhados pela seção.
 */
export function Snowfall({ count = 30, seed = 7, className = "inset-0" }: SnowfallProps) {
  if (!natal.ativo) return null;

  return (
    <div aria-hidden className={`snowfall pointer-events-none absolute ${className}`}>
      {makeFlakes(count, seed).map((flake, index) => (
        <span
          key={index}
          className="snowflake"
          style={cssVars({
            "--x": `${flake.x}%`,
            "--y": `${flake.y}%`,
            "--o": `${flake.opacity}`,
            "--fall": `${flake.fall}s`,
            "--delay": `${flake.delay}s`,
            "--sway": `${flake.sway}px`,
            "--sway-period": `${flake.swayPeriod}s`,
          })}
        >
          {flake.kind === "dot" ? (
            <span
              className="block rounded-full bg-gold-200 shadow-[0_0_6px_rgb(255_236_210/0.7)]"
              style={{ width: flake.size, height: flake.size }}
            />
          ) : flake.kind === "star" ? (
            <Sparkle className="block text-gold-300" style={{ width: flake.size, height: flake.size }} />
          ) : (
            <span className="block text-gold-200">
              <SnowflakeIcon style={{ width: flake.size, height: flake.size, display: "block" }} />
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

/* ---------- Bolinhas penduradas no topo ---------- */

// [esquerda %, comprimento do fio, raio da bola, atraso do balanço, aparece no celular]
const BAUBLES: [number, number, number, number, boolean][] = [
  [5, 30, 11, 0, true],
  [13, 96, 16, 1.3, false],
  [86, 62, 15, 0.6, false],
  [94, 22, 11, 1.9, true],
];

function Bauble({ thread, r }: { thread: number; r: number }) {
  const cap = n(r * 0.32);
  const cy = n(thread + cap + r - 0.5);
  const band = n(r * 0.32);
  const reach = n(Math.sqrt(r * r - band * band));
  const sag = n(r * 0.35);
  const width = r * 2 + 4;
  const height = cy + r + 2;

  return (
    <svg
      viewBox={`${-width / 2} 0 ${width} ${n(height)}`}
      width={width}
      height={n(height)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="draw block overflow-visible"
    >
      <path d={`M0 0V${thread}`} pathLength={1} strokeOpacity="0.55" strokeWidth="0.8" />
      <path d={`M${n(-r * 0.28)} ${thread}h${n(r * 0.56)}v${cap}h${n(-r * 0.56)}Z`} pathLength={1} />
      <path
        d={`M0 ${n(cy - r)}A${r} ${r} 0 1 1 0 ${n(cy + r)}A${r} ${r} 0 1 1 0 ${n(cy - r)}`}
        pathLength={1}
      />
      <path d={`M${-reach} ${n(cy - band)}Q0 ${n(cy - band + sag)} ${reach} ${n(cy - band)}`} pathLength={1} />
      <path d={`M${-reach} ${n(cy + band)}Q0 ${n(cy + band + sag)} ${reach} ${n(cy + band)}`} pathLength={1} />
      <path
        d={sparklePath([0, n(cy + sag / 2)], n(r * 0.27))}
        fill="currentColor"
        stroke="none"
        className="draw-fill"
      />
    </svg>
  );
}

/** Bolinhas douradas em traço fino, presas no alto do topo, balançando devagar. */
export function HangingBaubles() {
  if (!natal.ativo) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0">
      {BAUBLES.map(([left, thread, r, delay, mobile], index) => (
        <div
          key={left}
          className={`bauble absolute top-0 text-gold-500 ${mobile ? "" : "hidden md:block"}`}
          style={{
            left: `calc(${left}% - ${r + 2}px)`,
            ...cssVars({
              "--d": `${1.4 + index * 0.25}s`,
              "--draw-period": "2.4s",
              "--fill-delay": "2s",
              "--swing-delay": `${-delay}s`,
              "--swing-period": `${4.2 + (index % 2) * 1.1}s`,
            }),
          }}
        >
          <Bauble thread={thread} r={r} />
        </div>
      ))}
    </div>
  );
}

/* ---------- Seção de presentes ---------- */

const ideaIcons = { gift: GiftIcon, nightgown: NightgownIcon, bow: BowIcon };

export function NatalSection() {
  if (!natal.ativo) return null;

  return (
    <section
      id="natal"
      aria-labelledby="natal-titulo"
      className="velvet light-sweep mt-16 text-blush md:mt-24"
      style={cssVars({ "--sweep-delay": "3s" })}
    >
      <Wave position="top" />
      <Snowfall count={26} seed={23} className="inset-x-0 top-12 bottom-12 md:top-20 md:bottom-20" />

      <div className="relative mx-auto max-w-6xl px-4 py-26 md:px-6 md:py-36">
        <SectionTitle id="natal-titulo" script="presentes de" title="natal" tone="dark" />
        <p
          {...reveal("up", 300)}
          className="mx-auto mt-6 max-w-md text-center text-sm leading-relaxed text-blush/80 md:text-base"
        >
          um presente delicado diz muito. lingerie, pijamas de cetim e peças especiais pra quem você
          ama, ou pra você mesma. quer ajuda pra escolher? chama a gente.
        </p>

        <ul className="mx-auto mt-12 grid max-w-sm gap-6 md:mt-16 md:max-w-none md:grid-cols-3 md:gap-8">
          {natal.ideas.map((idea, index) => {
            const Icon = ideaIcons[idea.icon];
            return (
              <li key={idea.title} {...reveal("up", 150 * index)} className="h-full">
                {/* Cartão em arco, como a moldura do emblema. */}
                <Link
                  href={idea.href}
                  className="group flex h-full flex-col items-center rounded-t-full border border-gold-500/30 bg-wine-950/20 px-6 pb-8 pt-14 text-center transition duration-300 hover:-translate-y-1 hover:border-gold-400/70 hover:bg-gold-500/5"
                >
                  <Icon className="draw size-16 text-gold-400" />
                  <h3 className="mt-5 font-serif text-2xl italic text-ivory">{idea.title}</h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-blush/80">{idea.text}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[0.64rem] font-medium uppercase tracking-[0.22em] text-gold-300">
                    ver peças
                    <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div {...reveal("zoom", 200)} className="mt-12 flex justify-center md:mt-16">
          <ButtonLink href={whatsappLink(natal.message)} variant="gold">
            <WhatsAppIcon className="size-4" />
            montar meu presente
          </ButtonLink>
        </div>
      </div>
      <Wave position="bottom" />
    </section>
  );
}
