import { cssVars } from "@/lib/motion";
import { natal } from "@/lib/site";
import { sparklePath, type Point } from "./ornaments";

/*
 * Cena de Natal das laterais do topo: ao abrir o site, a neve sobe, as árvores
 * crescem e acendem, os presentes caem, a rena levanta, o Papai Noel espia da
 * borda, pula para dentro e acena, e o trenó atravessa o céu. Tudo em SVG e CSS
 * (ver natal.css), sem JavaScript no navegador.
 *
 * As duas laterais usam a mesma caixa (520 x 400, chão embaixo). O que fica mais
 * perto do centro some nas telas estreitas (`nt-media` e `nt-larga`), para nunca
 * encostar nos textos e botões do topo.
 *
 * Cada elemento em movimento vira uma camada no navegador, então só o que se
 * nota fica em laço (luzes da árvore grande, acenos, olhos). O resto é parado.
 */

const n = (value: number) => Math.round(value * 100) / 100;
const d = (segundos: number) => cssVars({ "--d": `${n(segundos)}s` });

const COR = {
  pelo: "#fdf9f4",
  peloSombra: "#e2d3c8",
  vermelho: "#b8232f",
  vermelhoSombra: "#8c1524",
  vermelhoLuz: "#d4434b",
  pele: "#f4cdb2",
  corado: "#e5877c",
  preto: "#1d1113",
  luva: "#e3b67f",
  luvaSombra: "#b98a52",
  verde: "#24533f",
  rena: "#a8734c",
  renaSombra: "#85573a",
  renaClara: "#dcb892",
  chifre: "#d9b88d",
  tronco: "#5b3826",
  ouro: "var(--color-gold-500)",
  ouroClaro: "var(--color-gold-200)",
  ouroEscuro: "var(--color-gold-600)",
  vinho: "var(--color-wine-600)",
  vinhoEscuro: "var(--color-wine-800)",
  marfim: "var(--color-ivory)",
} as const;

/* ---------- Degradês usados pelas duas laterais ---------- */

function Bola({ id, luz, cor, sombra }: { id: string; luz: string; cor: string; sombra: string }) {
  return (
    <radialGradient id={id} cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stopColor={luz} />
      <stop offset="0.45" stopColor={cor} />
      <stop offset="1" stopColor={sombra} />
    </radialGradient>
  );
}

function Definicoes() {
  return (
    <svg width="0" height="0" className="absolute">
      <defs>
        <Bola id="nt-ouro" luz="#fff3df" cor="#dcb68c" sombra="#9a6f47" />
        <Bola id="nt-vinho" luz="#f0a3a6" cor="#a52336" sombra="#5c1320" />
        <Bola id="nt-marfim" luz="#ffffff" cor="#f3e2d6" sombra="#c9a894" />
        <Bola id="nt-nariz" luz="#ffd1cb" cor="#dc3440" sombra="#8c1524" />
        <radialGradient id="nt-brilho">
          <stop offset="0" stopColor="#ffe9c4" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#ffd796" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffd796" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nt-brilho-rosa">
          <stop offset="0" stopColor="#ffb3ad" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#ff6a6a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ff6a6a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nt-halo">
          <stop offset="0" stopColor="#e6c7a3" stopOpacity="0.34" />
          <stop offset="0.55" stopColor="#d3aa80" stopOpacity="0.12" />
          <stop offset="1" stopColor="#d3aa80" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nt-verde" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#458a6b" />
          <stop offset="0.45" stopColor="#27634a" />
          <stop offset="1" stopColor="#143a2b" />
        </linearGradient>
        <linearGradient id="nt-verde-fundo" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#2f6b52" />
          <stop offset="0.5" stopColor="#1d4c39" />
          <stop offset="1" stopColor="#112f24" />
        </linearGradient>
        <linearGradient id="nt-casaco" x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor={COR.vermelhoLuz} />
          <stop offset="0.45" stopColor={COR.vermelho} />
          <stop offset="1" stopColor={COR.vermelhoSombra} />
        </linearGradient>
        <linearGradient id="nt-saco" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#c79566" />
          <stop offset="0.5" stopColor="#a06f45" />
          <stop offset="1" stopColor="#6f482c" />
        </linearGradient>
        <linearGradient id="nt-neve" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={COR.marfim} />
        </linearGradient>
        <linearGradient id="nt-rastro" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffe9c4" stopOpacity="0" />
          <stop offset="1" stopColor="#ffe9c4" stopOpacity="0.7" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ---------- Árvore ---------- */

/** Uma saia de galhos: do topo até a barra ondulada, em volta do eixo x = 0. */
type Camada = { topo: number; base: number; meia: number; ondas: number };

const CAMADAS: Camada[] = [
  { topo: -156, base: -28, meia: 98, ondas: 7 },
  { topo: -208, base: -88, meia: 82, ondas: 6 },
  { topo: -254, base: -142, meia: 66, ondas: 5 },
  { topo: -296, base: -194, meia: 49, ondas: 4 },
  { topo: -332, base: -244, meia: 33, ondas: 3 },
];

const borda = ({ topo, base, meia }: Camada) => ({ x: n(meia * 0.3), y: n(topo + (base - topo) * 0.62) });

function contorno(camada: Camada) {
  const { topo, base, meia, ondas } = camada;
  const canto = borda(camada);
  const barra = (x: number) => base + meia * 0.16 * (1 - (x / meia) ** 2);
  const passo = (2 * meia) / ondas;
  let path = `M0 ${topo}Q${canto.x} ${canto.y} ${meia} ${base}`;
  for (let i = 0; i < ondas; i++) {
    const fim = meia - (i + 1) * passo;
    const meio = fim + passo / 2;
    path += `Q${n(meio)} ${n(barra(meio) + meia * 0.19)} ${n(fim)} ${n(barra(fim))}`;
  }
  return `${path}Q${-canto.x} ${canto.y} 0 ${topo}Z`;
}

// Cordão de luzes: uma curva pendurada perto da barra de cada camada.
const cordao = ({ base, meia }: Camada) => ({ x: meia * 0.8, ponta: base - 15, fundo: base + 16 });

function luzesDoCordao(camada: Camada): Point[] {
  const { x, ponta, fundo } = cordao(camada);
  const total = Math.max(2, Math.round(camada.meia / 15));
  return Array.from({ length: total + 1 }, (_, i) => {
    const t = i / total;
    const y = ponta * ((1 - t) ** 2 + t ** 2) + 2 * t * (1 - t) * fundo;
    return [n(x * (2 * t - 1)), n(y + 2)];
  });
}

const ENFEITES: [number, number, number, string][] = [
  [-64, -50, 9, "nt-ouro"],
  [-20, -62, 10, "nt-vinho"],
  [30, -58, 9.5, "nt-marfim"],
  [68, -47, 8, "nt-vinho"],
  [-46, -108, 8.5, "nt-marfim"],
  [4, -116, 9.5, "nt-ouro"],
  [47, -107, 8.5, "nt-vinho"],
  [-30, -163, 8, "nt-vinho"],
  [22, -166, 8.5, "nt-marfim"],
  [-6, -214, 7.5, "nt-ouro"],
  [13, -262, 6, "nt-vinho"],
];

function Luz({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill="url(#nt-brilho)" />
      <circle cx={x} cy={y} r={n(r * 0.28)} fill="#fff6e6" />
    </>
  );
}

type ArvoreProps = {
  id: string;
  /** Segundos até a primeira camada brotar. */
  inicio: number;
  /** Árvore de fundo: só galhos e luzes, sem bolas nem estrela. */
  fundo?: boolean;
};

function Arvore({ id, inicio, fundo = false }: ArvoreProps) {
  const verde = fundo ? "url(#nt-verde-fundo)" : "url(#nt-verde)";
  const pronta = inicio + CAMADAS.length * 0.16 + 0.35;
  const luzes = CAMADAS.flatMap((camada) => luzesDoCordao(camada));

  return (
    <>
      <g className="nt-cresce" style={d(inicio)}>
        <path d="M-11 -34H11L14 2H-14Z" fill={COR.tronco} />
        <path d="M3 -34H11L14 2H4Z" fill="#000" fillOpacity="0.25" />
      </g>

      {CAMADAS.map((camada, i) => {
        const acima = CAMADAS[i + 1];
        const canto = borda(camada);
        return (
          <g key={camada.base} transform={`translate(0 ${camada.base})`}>
            <g className="nt-cresce" style={d(inicio + 0.1 + i * 0.16)}>
              <g transform={`translate(0 ${-camada.base})`}>
                <path d={contorno(camada)} fill={verde} />
                {acima && (
                  <>
                    <clipPath id={`${id}-${i}`}>
                      <path d={contorno(camada)} />
                    </clipPath>
                    <g clipPath={`url(#${id}-${i})`}>
                      <path d={contorno(acima)} transform="translate(3 13)" fill="#04140d" fillOpacity="0.42" />
                    </g>
                  </>
                )}
                {/* Fio de luz dourada na borda esquerda. */}
                <path
                  d={`M0 ${camada.topo}Q${-canto.x} ${canto.y} ${-camada.meia} ${camada.base}`}
                  fill="none"
                  stroke="#f0dcc4"
                  strokeOpacity={fundo ? 0.25 : 0.5}
                  strokeWidth="1.3"
                />
              </g>
            </g>
          </g>
        );
      })}

      {!fundo &&
        CAMADAS.map((camada, i) => {
          const { x, ponta, fundo: fim } = cordao(camada);
          return (
            <path
              key={camada.base}
              d={`M${n(-x)} ${ponta}Q0 ${fim} ${n(x)} ${ponta}`}
              pathLength={1}
              className="nt-desenha"
              style={d(pronta + i * 0.14)}
              fill="none"
              stroke="#e6c7a3"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          );
        })}

      {!fundo &&
        ENFEITES.map(([x, y, r, cor], i) => (
          <g key={`${x}${y}`} className="nt-estoura" style={d(pronta + 0.3 + i * 0.07)}>
            <rect x={x - 2} y={n(y - r - 3)} width="4" height="4" rx="1" fill="#e6c7a3" />
            <circle cx={x} cy={y} r={r} fill={`url(#${cor})`} />
          </g>
        ))}

      {/* Na árvore grande, três turnos de luzes que piscam alternados; nas de fundo, luz parada. */}
      <g className="nt-acende" style={d(pronta + 0.5)}>
        {fundo
          ? luzes.map(([x, y], i) => <Luz key={i} x={x} y={y} r={6} />)
          : [0, 1, 2].map((turno) => (
              <g
                key={turno}
                className="nt-luzes"
                style={cssVars({ "--d": `${n(pronta + 1.4)}s`, "--p": `${1.5 + turno * 0.45}s` })}
              >
                {luzes.map(([x, y], i) => i % 3 === turno && <Luz key={i} x={x} y={y} r={8} />)}
              </g>
            ))}
      </g>

      {!fundo && (
        <g transform="translate(0 -338)">
          <g className="nt-estrela" style={d(pronta + 0.75)}>
            <circle r="46" fill="url(#nt-brilho)" className="nt-pulsa" />
            <path d={sparklePath([0, 0], 17)} transform="rotate(45)" fill="#e6c7a3" />
            <path d={sparklePath([0, 0], 28)} fill="#fff3df" />
            <circle r="5" fill="#fffaf0" />
          </g>
        </g>
      )}
    </>
  );
}

/* ---------- Presentes ---------- */

type PresenteProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  caixa: string;
  fita: string;
  inicio: number;
  giro?: number;
};

function Caixa({ w, h, caixa, fita }: Pick<PresenteProps, "w" | "h" | "caixa" | "fita">) {
  const tampa = n(h * 0.26);
  const faixa = n(w * 0.17);
  const laco = n(w * 0.27);
  return (
    <>
      <rect x={n(-w / 2)} y={-h} width={w} height={h} rx="2" fill={caixa} />
      <rect x={n(w * 0.14)} y={-h} width={n(w * 0.36)} height={h} fill="#000" fillOpacity="0.12" />
      <rect x={n(-faixa / 2)} y={-h} width={faixa} height={h} fill={fita} />
      <rect x={n(-w / 2 - 3)} y={n(-h - 1)} width={w + 6} height={tampa} rx="2.5" fill={caixa} />
      <rect x={n(-w / 2 - 3)} y={n(-h - 1 + tampa)} width={w + 6} height="3" fill="#000" fillOpacity="0.16" />
      <rect x={n(-faixa / 2)} y={n(-h - 1)} width={faixa} height={tampa} fill={fita} />
      <g transform={`translate(0 ${-h})`} fill={fita}>
        <path d={`M0 0C${-laco} ${n(-laco * 1.5)} ${n(-laco * 1.7)} ${n(-laco * 0.4)} 0 0Z`} />
        <path d={`M0 0C${laco} ${n(-laco * 1.5)} ${n(laco * 1.7)} ${n(-laco * 0.4)} 0 0Z`} />
        <circle r={n(faixa * 0.62)} cy="-1" />
      </g>
    </>
  );
}

function Presente({ x, y, inicio, giro = 0, ...caixa }: PresenteProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      <g className="nt-cai" style={d(inicio)}>
        <Caixa {...caixa} />
      </g>
    </g>
  );
}

function Bengala({ x, y, giro, inicio, escala = 1 }: { x: number; y: number; giro: number; inicio: number; escala?: number }) {
  const gancho = "M0 0V-58C0 -82 30 -82 30 -60";
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
      <g className="nt-cresce" style={d(inicio)} fill="none" strokeLinecap="round">
        <path d={gancho} stroke={COR.pelo} strokeWidth="10" />
        <path d={gancho} stroke={COR.vermelho} strokeWidth="10" strokeDasharray="7 9" strokeLinecap="butt" />
        <path d={gancho} stroke="#fff" strokeOpacity="0.45" strokeWidth="2" transform="translate(-2 0)" />
      </g>
    </g>
  );
}

/* ---------- Rena ---------- */

function MetadeDoChifre() {
  return (
    <path
      d="M-12 -140C-16 -160 -34 -164 -38 -190M-21 -156C-32 -158 -42 -156 -49 -168M-34 -172C-27 -176 -24 -184 -25 -194"
      fill="none"
      stroke={COR.chifre}
      strokeWidth="6"
      strokeLinecap="round"
    />
  );
}

function MetadeDaRena({ mexe = false }: { mexe?: boolean }) {
  return (
    <>
      <MetadeDoChifre />
      <g transform="translate(-25 -132)">
        <g className={mexe ? "nt-orelha" : undefined}>
          <path d="M2 4C-14 -12 -30 -10 -34 2C-26 12 -10 14 2 4Z" fill={COR.renaSombra} />
          <path d="M-4 3C-14 -5 -24 -4 -28 2C-22 8 -12 8 -4 3Z" fill="#e6b7a0" />
        </g>
      </g>
    </>
  );
}

function Rena() {
  return (
    <>
      <path d="M-36 2C-46 -40 -32 -88 0 -90C32 -88 46 -40 36 2Z" fill={COR.rena} />
      <path d="M8 -89C34 -84 45 -40 36 2H12C28 -30 24 -66 8 -89Z" fill={COR.renaSombra} fillOpacity="0.6" />
      <ellipse cx="0" cy="-36" rx="19" ry="30" fill={COR.renaClara} />
      <path d="M-21 -34H-7V0H-21ZM7 -34H21V0H7Z" fill={COR.rena} />
      <path d="M-22 -9H-6V2H-22ZM6 -9H22V2H6Z" fill={COR.preto} />

      <g className="nt-cabeca-rena">
        <MetadeDaRena mexe />
        <g transform="scale(-1 1)">
          <MetadeDaRena />
        </g>
        <path d="M-31 -124C-32 -146 -17 -154 0 -154C17 -154 32 -146 31 -124C32 -106 22 -86 0 -86C-22 -86 -32 -106 -31 -124Z" fill={COR.rena} />
        <path d="M-9 -154C-9 -142 -5 -136 0 -136C5 -136 9 -142 9 -154Z" fill={COR.renaSombra} />
        <ellipse cx="0" cy="-102" rx="23" ry="17" fill={COR.renaClara} />
        <path d="M-9 -95Q0 -87 9 -95" fill="none" stroke={COR.renaSombra} strokeWidth="2.4" strokeLinecap="round" />
        <g className="nt-olhos">
          <ellipse cx="-14" cy="-124" rx="4" ry="5.2" fill={COR.preto} />
          <ellipse cx="14" cy="-124" rx="4" ry="5.2" fill={COR.preto} />
          <circle cx="-12.6" cy="-126" r="1.5" fill="#fff" />
          <circle cx="15.4" cy="-126" r="1.5" fill="#fff" />
        </g>
        <circle cx="-23" cy="-112" r="5.5" fill={COR.corado} fillOpacity="0.5" />
        <circle cx="23" cy="-112" r="5.5" fill={COR.corado} fillOpacity="0.5" />
        <circle cx="0" cy="-109" r="24" fill="url(#nt-brilho-rosa)" className="nt-pulsa" />
        <ellipse cx="0" cy="-109" rx="9" ry="7.2" fill="url(#nt-nariz)" />
      </g>

      {/* Cachecol por cima do pescoço. */}
      <path d="M12 -80L26 -42L10 -38L2 -78Z" fill={COR.vermelhoSombra} />
      <path d="M12 -50L22 -53M10 -43L24 -47" stroke={COR.ouroClaro} strokeWidth="2.4" />
      <path d="M-27 -84Q0 -70 27 -84" fill="none" stroke={COR.vermelho} strokeWidth="13" strokeLinecap="round" />
      <path d="M-16 -86L-13 -72M-3 -84V-70M10 -84L9 -71" stroke={COR.ouroClaro} strokeWidth="2.4" />
    </>
  );
}

/* ---------- Boneco de neve ---------- */

function BonecoDeNeve() {
  return (
    <>
      <path d="M-32 -104C-50 -112 -56 -122 -66 -138M-57 -125L-69 -124M-54 -119L-55 -133" fill="none" stroke={COR.tronco} strokeWidth="4" strokeLinecap="round" />
      <g transform="translate(32 -104)">
        <g className="nt-aceno-neve">
          <path d="M0 0C18 -8 24 -18 34 -34M25 -21L37 -20M22 -15L23 -29" fill="none" stroke={COR.tronco} strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
      <circle cx="0" cy="-38" r="44" fill={COR.pelo} />
      <path d="M14 -80A44 44 0 0 1 30 -6A60 60 0 0 0 14 -80Z" fill={COR.peloSombra} />
      <circle cx="0" cy="-100" r="33" fill={COR.pelo} />
      <path d="M12 -131A33 33 0 0 1 20 -74A46 46 0 0 0 12 -131Z" fill={COR.peloSombra} />
      <circle cx="0" cy="-99" r="3.4" fill={COR.preto} />
      <circle cx="0" cy="-84" r="3.4" fill={COR.preto} />
      <circle cx="0" cy="-48" r="3.4" fill={COR.preto} />
      <g>
        <circle cx="0" cy="-150" r="26" fill={COR.pelo} />
        <path d="M10 -174A26 26 0 0 1 15 -129A38 38 0 0 0 10 -174Z" fill={COR.peloSombra} />
        <circle cx="-9" cy="-155" r="3.2" fill={COR.preto} />
        <circle cx="9" cy="-155" r="3.2" fill={COR.preto} />
        <path d="M-1 -149L-30 -143L0 -142Z" fill="#e08a4a" />
        <path d="M-7 -138Q3 -131 11 -139" fill="none" stroke={COR.preto} strokeWidth="2" strokeLinecap="round" />
        <circle cx="-15" cy="-146" r="4" fill={COR.corado} fillOpacity="0.45" />
        <circle cx="17" cy="-146" r="4" fill={COR.corado} fillOpacity="0.45" />
        <path d="M-30 -170Q0 -180 30 -170L29 -164Q0 -174 -29 -164Z" fill={COR.preto} />
        <path d="M-20 -171L-18 -208Q0 -214 18 -208L20 -171Q0 -178 -20 -171Z" fill={COR.preto} />
        <path d="M-20 -171L-19 -184Q0 -191 19 -184L20 -171Q0 -178 -20 -171Z" fill={COR.ouro} />
      </g>
      <path d="M-16 -120L-26 -84L-10 -80L-4 -118Z" fill={COR.vermelhoSombra} />
      <path d="M-23 -93L-9 -89M-21 -100L-8 -96" stroke={COR.ouroClaro} strokeWidth="2.4" />
      <path d="M-24 -126Q0 -114 24 -126" fill="none" stroke={COR.vermelho} strokeWidth="12" strokeLinecap="round" />
    </>
  );
}

/* ---------- Papai Noel ---------- */

function SacoDePresentes() {
  return (
    <>
      <g transform="translate(-20 -84) rotate(-14)">
        <Caixa w={30} h={34} caixa={COR.verde} fita={COR.ouroClaro} />
      </g>
      <g transform="translate(16 -82) rotate(10)">
        <Caixa w={34} h={28} caixa="var(--color-blush)" fita={COR.vinho} />
      </g>
      <g transform="translate(2 -80) rotate(-4) scale(0.62)" fill="none">
        <path d="M0 0V-58C0 -82 30 -82 30 -60" stroke={COR.pelo} strokeWidth="10" strokeLinecap="round" />
        <path d="M0 0V-58C0 -82 30 -82 30 -60" stroke={COR.vermelho} strokeWidth="10" strokeDasharray="7 9" />
      </g>
      <path d="M-44 2C-68 -20 -60 -62 -32 -82H32C60 -62 68 -20 44 2Z" fill="url(#nt-saco)" />
      <path d="M-18 -78C-30 -50 -30 -24 -22 0M14 -78C24 -52 26 -26 20 0" fill="none" stroke="#4d301c" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-40 -96C-24 -86 24 -86 40 -96C40 -84 36 -76 30 -74H-30C-36 -76 -40 -84 -40 -96Z" fill="#b98659" />
      <path d="M-33 -77Q0 -70 33 -77" fill="none" stroke={COR.ouroClaro} strokeWidth="5" strokeLinecap="round" />
      <path d={sparklePath([2, -38], 13)} fill="#f0dcc4" fillOpacity="0.85" />
    </>
  );
}

function PapaiNoel() {
  return (
    <>
      {/* Braço que acena: fica atrás do corpo e gira no ombro. */}
      <g transform="translate(44 -126)">
        <g className="nt-acena" fill="none" strokeLinecap="round">
          <path d="M0 2Q30 -2 42 -36" stroke="url(#nt-casaco)" strokeWidth="31" />
          <circle cx="47" cy="-66" r="14.5" fill={COR.luva} />
          <ellipse cx="33" cy="-61" rx="6" ry="9.5" transform="rotate(-28 33 -61)" fill={COR.luva} />
          <path d="M52 -78A14.5 14.5 0 0 1 56 -55" stroke={COR.luvaSombra} strokeWidth="4" />
          <path d="M33 -43L55 -49" stroke={COR.pelo} strokeWidth="15" />
        </g>
      </g>

      {/* Pernas e botas. */}
      <path d="M-36 -62H36L33 -24H-33Z" fill={COR.vermelhoSombra} />
      <path d="M-48 2C-50 -14 -40 -26 -32 -28H-5V2Z" fill={COR.preto} />
      <path d="M48 2C50 -14 40 -26 32 -28H5V2Z" fill={COR.preto} />
      <path d="M-42 -6C-41 -14 -36 -19 -30 -21" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
      <path d="M-33 -30H-9M9 -30H33" stroke={COR.pelo} strokeWidth="12" strokeLinecap="round" />

      <g>
        {/* Casaco. */}
        <path d="M-66 -56C-76 -112 -52 -156 0 -158C52 -156 76 -112 66 -56C42 -42 -42 -42 -66 -56Z" fill="url(#nt-casaco)" />
        <path d="M30 -151C70 -134 74 -92 66 -56C58 -51 46 -48 34 -46C50 -78 52 -120 30 -151Z" fill={COR.vermelhoSombra} fillOpacity="0.55" />
        <path d="M0 -140V-50" stroke={COR.pelo} strokeWidth="15" />
        <path d="M-62 -54Q0 -36 62 -54" fill="none" stroke={COR.pelo} strokeWidth="19" strokeLinecap="round" />
        <path d="M-58 -48Q0 -30 58 -48" fill="none" stroke={COR.peloSombra} strokeWidth="4" strokeLinecap="round" />
        <path d="M-70 -90Q0 -72 70 -90" fill="none" stroke={COR.preto} strokeWidth="15" />
        <rect x="-15" y="-94" width="30" height="25" rx="5" fill="none" stroke={COR.ouro} strokeWidth="5" />
        <path d="M-12 -92H6" stroke="#fff3df" strokeWidth="1.6" strokeLinecap="round" />

        {/* Braço que segura o saco. */}
        <path d="M-46 -128Q-80 -120 -88 -86" fill="none" stroke="url(#nt-casaco)" strokeWidth="31" strokeLinecap="round" />
        <path d="M-99 -86L-76 -84" stroke={COR.pelo} strokeWidth="15" strokeLinecap="round" />
        <circle cx="-90" cy="-70" r="14" fill={COR.luva} />
        <ellipse cx="-78" cy="-72" rx="5.5" ry="9" transform="rotate(20 -78 -72)" fill={COR.luva} />
        <path d="M-103 -64A14 14 0 0 0 -82 -59" fill="none" stroke={COR.luvaSombra} strokeWidth="4" strokeLinecap="round" />

        {/* Cabeça. */}
        <g className="nt-cabeca">
          <circle cx="-36" cy="-184" r="8" fill={COR.pele} />
          <circle cx="36" cy="-184" r="8" fill={COR.pele} />
          <path d="M-37 -196C-40 -164 -24 -146 0 -146C24 -146 40 -164 37 -196C30 -214 -30 -214 -37 -196Z" fill={COR.pele} />
          <circle cx="-23" cy="-178" r="8.5" fill={COR.corado} fillOpacity="0.55" />
          <circle cx="23" cy="-178" r="8.5" fill={COR.corado} fillOpacity="0.55" />

          <path
            d="M-39 -192C-52 -184 -56 -166 -47 -156C-54 -142 -46 -128 -34 -128C-30 -112 -14 -108 0 -98C14 -108 30 -112 34 -128C46 -128 54 -142 47 -156C56 -166 52 -184 39 -192C36 -176 24 -168 0 -168C-24 -168 -36 -176 -39 -192Z"
            fill={COR.pelo}
          />
          <path
            d="M-30 -140C-26 -130 -20 -126 -14 -124M30 -140C26 -130 20 -126 14 -124M-5 -118Q0 -112 5 -118M-40 -164C-40 -156 -36 -150 -32 -148M40 -164C40 -156 36 -150 32 -148"
            fill="none"
            stroke={COR.peloSombra}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <ellipse cx="0" cy="-153" rx="10" ry="8" fill="#6d1620" />
          <path d="M-6 -149Q0 -153 6 -149Q0 -143 -6 -149Z" fill="#e2736e" />
          <path
            d="M0 -167C-10 -178 -28 -176 -38 -159C-28 -153 -10 -153 0 -161C10 -153 28 -153 38 -159C28 -176 10 -178 0 -167Z"
            fill="#fff"
          />
          <path d="M-34 -158C-24 -154 -10 -154 0 -161C10 -154 24 -154 34 -158" fill="none" stroke={COR.peloSombra} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="0" cy="-174" rx="8.5" ry="7.2" fill="#ec9f88" />
          <ellipse cx="-2.4" cy="-176.4" rx="2.6" ry="1.8" fill="#fff" fillOpacity="0.6" />

          <g className="nt-olhos">
            <ellipse cx="-14" cy="-187" rx="4" ry="5" fill={COR.preto} />
            <ellipse cx="14" cy="-187" rx="4" ry="5" fill={COR.preto} />
            <circle cx="-12.6" cy="-189" r="1.5" fill="#fff" />
            <circle cx="15.4" cy="-189" r="1.5" fill="#fff" />
          </g>
          <path d="M-21 -196Q-14 -202 -7 -197M7 -197Q14 -202 21 -196" fill="none" stroke={COR.pelo} strokeWidth="4.5" strokeLinecap="round" />

          {/* Gorro caído para o lado, com o pompom balançando. */}
          <path d="M38 -206C38 -238 16 -262 -12 -260C-42 -258 -60 -238 -68 -208C-57 -224 -48 -229 -38 -226C-39 -219 -38 -212 -37 -206C-14 -216 14 -216 38 -206Z" fill="url(#nt-casaco)" />
          <path d="M-38 -226C-30 -232 -22 -236 -12 -236C-22 -228 -28 -220 -30 -211L-37 -206C-38 -212 -39 -219 -38 -226Z" fill={COR.vermelhoSombra} fillOpacity="0.7" />
          <path d="M-36 -205Q0 -217 36 -205" fill="none" stroke={COR.pelo} strokeWidth="19" strokeLinecap="round" />
          <path d="M-34 -200Q0 -211 34 -200" fill="none" stroke={COR.peloSombra} strokeWidth="3" strokeLinecap="round" />
          <g transform="translate(-66 -214)">
            <g className="nt-pompom">
              <circle cx="-2" cy="9" r="12.5" fill={COR.pelo} />
              <path d="M-6 20A12.5 12.5 0 0 0 10 6" fill="none" stroke={COR.peloSombra} strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </g>
    </>
  );
}

/* ---------- Trenó no céu ---------- */

function RenaVoando({ x, y, lider = false }: { x: number; y: number; lider?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-18 -4C-18 -12 -8 -14 2 -12C8 -12 12 -14 15 -20C17 -25 20 -27 23 -27L31 -23C32 -21 31 -20 29 -20L23 -19C20 -16 19 -10 17 -5C15 1 10 3 4 2C-4 2 -10 3 -15 3C-19 2 -19 -1 -18 -4Z"
        fill="currentColor"
      />
      <path
        d="M13 0L23 5L30 2M10 1L17 9L24 10M-14 1L-22 7L-30 5M-11 2L-16 10L-24 13M-18 -7L-23 -11"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 -27C20 -33 15 -36 14 -42M20 -33C23 -36 25 -38 25 -43M17 -37L11 -37"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {lider && (
        <>
          <circle cx="31" cy="-22" r="9" fill="url(#nt-brilho-rosa)" />
          <circle cx="31" cy="-22" r="2.4" fill="#e8444c" />
        </>
      )}
    </g>
  );
}

// Poeira dourada atrás do trenó: [x, y, raio].
const POEIRA: [number, number, number][] = [
  [-60, 8, 5],
  [-88, -6, 3.5],
  [-108, 12, 6],
  [-138, -2, 4],
  [-164, 10, 5],
  [-192, 0, 3],
  [-40, 22, 3.5],
];

function Treno() {
  return (
    <div className="nt-voo absolute top-0 left-0 text-gold-400">
      <svg viewBox="-240 -80 520 120" className="nt-treno block overflow-visible">
        <path d="M-236 8C-160 18 -100 12 -30 2" fill="none" stroke="url(#nt-rastro)" strokeWidth="5" strokeLinecap="round" />
        {[0, 1].map((turno) => (
          <path
            key={turno}
            d={POEIRA.filter((_, i) => i % 2 === turno)
              .map(([x, y, r]) => sparklePath([x, y], r))
              .join("")}
            fill="#ffe9c4"
            className="nt-poeira"
            style={d(turno * -0.9)}
          />
        ))}

        {/* Saco, Papai Noel e trenó. */}
        <circle cx="-14" cy="-24" r="14" fill="#b48a60" />
        <path d="M-2 -10C-4 -30 2 -38 11 -38C20 -38 24 -28 23 -8Z" fill="#d4434b" />
        <path d="M14 -28L34 -20" stroke="#d4434b" strokeWidth="6" strokeLinecap="round" />
        <circle cx="12" cy="-44" r="7.5" fill="#f4cdb2" />
        <path d="M6 -42C6 -33 18 -31 20 -42Z" fill="#fdf9f4" />
        <path d="M4 -47C4 -57 12 -60 20 -56C15 -54 19 -50 20 -47Z" fill="#d4434b" />
        <path d="M4 -47H20" stroke="#fdf9f4" strokeWidth="3" strokeLinecap="round" />
        <circle cx="3" cy="-54" r="2.8" fill="#fdf9f4" />
        <path d="M4 -55L12 -58L8 -50Z" fill="#d4434b" />
        <path
          d="M-34 -20C-36 -2 -30 8 -14 8L30 8C42 8 48 -2 46 -12C44 -19 36 -18 36 -11C36 -4 26 -4 20 -8C12 -14 6 -16 -2 -16L-18 -16C-24 -18 -28 -30 -40 -30C-37 -27 -34 -25 -34 -20Z"
          fill="currentColor"
        />
        <path d="M-40 18H38C50 18 54 8 47 4M-18 8V18M22 8V18" fill="none" stroke="#e6c7a3" strokeWidth="3" strokeLinecap="round" />

        <path d="M34 -20C70 -14 110 -22 138 -16C170 -24 190 -24 206 -22C222 -28 236 -30 250 -30" fill="none" stroke="#f0dcc4" strokeOpacity="0.7" strokeWidth="1.2" />
        <g className="nt-galope">
          <RenaVoando x={106} y={-4} />
          <RenaVoando x={168} y={-10} />
          <RenaVoando x={230} y={-16} lider />
        </g>
      </svg>
    </div>
  );
}

/* ---------- As duas laterais ---------- */

function LadoEsquerdo() {
  return (
    <svg viewBox="0 0 520 400" className="nt-lado nt-esquerda">
      <ellipse cx="130" cy="215" rx="190" ry="200" fill="url(#nt-halo)" className="nt-halo" style={d(1)} />

      <g className="nt-media" transform="translate(262 372) scale(0.62)">
        <Arvore id="nt-a2" inicio={1.2} fundo />
      </g>
      <g className="nt-larga" transform="translate(446 396) scale(0.36)">
        <Arvore id="nt-a3" inicio={1.5} fundo />
      </g>

      <g className="nt-sobe" style={d(0.2)}>
        <path d="M0 410V318C80 300 180 330 270 364C350 390 440 394 520 402V410Z" fill={COR.peloSombra} />
      </g>

      <g className="nt-media" transform="translate(352 392) scale(0.92)">
        <g className="nt-levanta" style={d(2.5)}>
          <Rena />
        </g>
      </g>

      <g transform="translate(112 352) scale(0.92)">
        <Arvore id="nt-a1" inicio={0.5} />
      </g>

      <g className="nt-sobe" style={d(0.35)}>
        <path d="M0 410V344C60 326 130 334 200 356C290 382 400 386 520 400V410Z" fill="url(#nt-neve)" />
      </g>

      <Presente x={44} y={366} w={44} h={36} caixa={COR.vermelho} fita={COR.ouroClaro} inicio={2.1} giro={-3} />
      <Presente x={182} y={372} w={52} h={42} caixa={COR.ouro} fita={COR.vinhoEscuro} inicio={2.35} giro={2} />
      <Presente x={226} y={382} w={36} h={28} caixa={COR.pelo} fita={COR.vermelho} inicio={2.6} giro={-4} />
      <Presente x={138} y={382} w={34} h={26} caixa={COR.verde} fita={COR.ouroClaro} inicio={2.8} giro={4} />
    </svg>
  );
}

function LadoDireito() {
  return (
    <svg viewBox="0 0 520 400" className="nt-lado nt-direita">
      <ellipse cx="400" cy="230" rx="190" ry="190" fill="url(#nt-halo)" className="nt-halo" style={d(1.2)} />

      <g className="nt-media" transform="translate(246 372) scale(0.68)">
        <Arvore id="nt-b1" inicio={0.9} fundo />
      </g>
      <g className="nt-media" transform="translate(486 356) scale(0.84)">
        <Arvore id="nt-b2" inicio={0.7} fundo />
      </g>
      <g className="nt-larga" transform="translate(72 396) scale(0.34)">
        <Arvore id="nt-b3" inicio={1.4} fundo />
      </g>

      <g className="nt-sobe" style={d(0.2)}>
        <path d="M520 410V316C440 300 340 330 250 364C170 390 80 394 0 402V410Z" fill={COR.peloSombra} />
      </g>

      <g className="nt-larga" transform="translate(160 392) scale(0.8)">
        <g className="nt-levanta" style={d(3)}>
          <BonecoDeNeve />
        </g>
      </g>

      {/* No celular o Papai Noel espia lá de cima e o boneco de neve fica aqui. */}
      <g className="nt-celular">
        <g transform="translate(372 384) scale(0.34)">
          <Arvore id="nt-b4" inicio={1.2} fundo />
        </g>
        <g transform="translate(446 376) scale(0.95)">
          <g className="nt-levanta" style={d(1.8)}>
            <BonecoDeNeve />
          </g>
        </g>
      </g>

      <g className="nt-media" transform="translate(290 374)">
        <g className="nt-cai" style={d(3.1)}>
          <SacoDePresentes />
        </g>
      </g>

      <g className="nt-computador" transform="translate(396 356) scale(0.96)">
        <g className="nt-espia" style={d(1.5)}>
          <PapaiNoel />
        </g>
      </g>

      <g className="nt-media">
        {["ho", "ho", "ho!"].map((texto, i) => (
          <text
            key={i}
            x={262 + i * 34}
            y={118 - i * 24}
            className="nt-ho font-script"
            style={d(4.2 + i * 0.35)}
            fontSize={34 + i * 5}
            fill="#f0dcc4"
          >
            {texto}
          </text>
        ))}
      </g>

      <g className="nt-sobe" style={d(0.35)}>
        <path d="M520 410V350C460 334 390 344 320 362C230 384 120 388 0 400V410Z" fill="url(#nt-neve)" />
      </g>

      <Presente x={490} y={376} w={46} h={38} caixa={COR.ouro} fita={COR.vinhoEscuro} inicio={2.9} giro={4} />
      <g className="nt-fora-do-tablet">
        <Bengala x={222} y={388} giro={-10} escala={0.72} inicio={2.4} />
        <Presente x={250} y={390} w={34} h={26} caixa={COR.vermelho} fita={COR.ouroClaro} inicio={3.3} giro={-3} />
      </g>
    </svg>
  );
}

/** Celular: a rena e o Papai Noel espiam das bordas, ao lado do emblema. */
function Espiadas() {
  return (
    <>
      <svg viewBox="0 0 300 300" className="nt-espiada left-0">
        <g className="nt-entra" style={cssVars({ "--d": "2s", "--de": "-260px" })}>
          <g transform="translate(70 306) rotate(20)">
            <Rena />
          </g>
        </g>
      </svg>
      <svg viewBox="0 0 300 300" className="nt-espiada right-0">
        <g className="nt-entra" style={cssVars({ "--d": "1.2s", "--de": "260px" })}>
          <g transform="translate(222 330) rotate(-22)">
            <PapaiNoel />
          </g>
        </g>
      </svg>
    </>
  );
}

/** Laterais de Natal do topo. Fica atrás dos textos e botões e não recebe cliques. */
export function NatalCena() {
  if (!natal.ativo) return null;

  return (
    <div aria-hidden className="natal-cena pointer-events-none absolute inset-0">
      <Definicoes />
      <Treno />
      <LadoEsquerdo />
      <LadoDireito />
      <Espiadas />
    </div>
  );
}
