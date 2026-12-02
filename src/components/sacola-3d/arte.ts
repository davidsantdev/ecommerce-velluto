// Arte das sacolas desenhada em <canvas>: vira a textura do 3D (e a imagem de reserva sem 3D).
// Tudo em unidades da arte: a frente tem 1000 x 1400, a sanfona (lateral) 440 x 1400.
import { sparklePath, type Point } from "../ornaments";
import type { Estampa } from "./estampas";
import { GLIFOS, type Glifo } from "./glifos";

/** Proporção da sacola (largura 1): a frente é 1 x 1,4 e a sanfona tem 0,44 de fundo. */
export const MEDIDAS = { largura: 1, altura: 1.4, fundo: 0.44 };

const COR = {
  papel: "#f3e4c8",
  tinta: "#7b1820",
  risco: "#c81d25",
};

type Ctx = CanvasRenderingContext2D;

/* ---------- Peças do desenho ---------- */

function larguraDo(g: Glifo, caixaAlta: number, sx = 1) {
  return g.largura * (caixaAlta / g.caixaAlta) * sx;
}

/** Linha de texto a partir dos contornos; `grossura` engorda a letra com um traço arredondado. */
function texto(ctx: Ctx, g: Glifo, x: number, base: number, caixaAlta: number, sx = 1, grossura = 0) {
  const k = caixaAlta / g.caixaAlta;
  const contorno = new Path2D(g.d);
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(k * sx, k);
  ctx.fillStyle = COR.tinta;
  ctx.fill(contorno);
  if (grossura) {
    ctx.strokeStyle = COR.tinta;
    ctx.lineJoin = "round";
    ctx.lineWidth = grossura / k;
    ctx.stroke(contorno);
  }
  ctx.restore();
}

/** Estrela de quatro pontas do logo, com estrelinhas em volta: [dx, dy, raio] relativos ao raio. */
function brilho(ctx: Ctx, x: number, y: number, r: number, satelites: Point[] = []) {
  ctx.fillStyle = COR.tinta;
  ctx.fill(new Path2D(sparklePath([x, y], r)));
  for (const [dx, dy] of satelites) ctx.fill(new Path2D(sparklePath([x + dx * r, y + dy * r], r * 0.24)));
}

// Laço desenhado: alças vazadas em traço e pontas cheias, com o nó em (0, 0).
const LACADAS =
  "M-6 -4C-30 -30 -78 -52 -92 -34C-104 -18 -90 4 -60 6C-40 8 -20 2 -6 -2" +
  "M6 -4C30 -30 78 -52 92 -34C104 -18 90 4 60 6C40 8 20 2 6 -2";
const PONTAS =
  "M-6 6C-24 40 -40 92 -30 150C-24 186 -30 214 -44 236C-40 241 -35 241 -32 236" +
  "C-13 212 -9 184 -15 150C-23 100 -11 48 4 10Z" +
  "M6 6C26 30 46 62 44 96C42 124 52 146 70 162C69 168 63 171 59 168C37 148 27 124 29 96C31 64 18 34 -2 10Z";

function laco(ctx: Ctx, x: number, y: number, escala: number, giro = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.scale(escala, escala);
  ctx.strokeStyle = ctx.fillStyle = COR.tinta;
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(LACADAS));
  ctx.fill(new Path2D(PONTAS));
  ctx.beginPath();
  ctx.ellipse(0, 1, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Risco em X feito a pincel, de (x0, y0) a (x1, y1). */
function xis(ctx: Ctx, x0: number, y0: number, x1: number, y1: number) {
  ctx.save();
  ctx.strokeStyle = COR.risco;
  ctx.globalAlpha = 0.94;
  ctx.lineCap = "round";
  ctx.lineWidth = 15;
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx + 8, my - 6, x1, y1);
  ctx.stroke();
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x1 - 2, y0 + 8);
  ctx.quadraticCurveTo(mx - 6, my + 8, x0 + 8, y1 - 2);
  ctx.stroke();
  ctx.restore();
}

function rodape(ctx: Ctx) {
  const caixaAlta = 25;
  const g = GLIFOS.comAmor;
  texto(ctx, g, 500 - larguraDo(g, caixaAlta) / 2, 1338, caixaAlta);
}

// Grão do papel: ruído fixo (o mesmo a cada desenho), bem leve.
let grao: HTMLCanvasElement | null = null;
function graoDoPapel() {
  if (grao) return grao;
  grao = document.createElement("canvas");
  grao.width = grao.height = 160;
  const g = grao.getContext("2d")!;
  const img = g.createImageData(160, 160);
  let semente = 7;
  for (let i = 0; i < img.data.length; i += 4) {
    semente = (semente * 16807) % 2147483647;
    const v = semente % 256;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return grao;
}

function papel(ctx: Ctx, w: number, h: number) {
  ctx.fillStyle = COR.papel;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.045;
  ctx.fillStyle = ctx.createPattern(graoDoPapel(), "repeat")!;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Sombra leve perto do fundo e a marca da dobra da borda (por cima da estampa). */
function acabamento(ctx: Ctx, w: number, h: number) {
  const fundo = ctx.createLinearGradient(0, h, 0, h * 0.72);
  fundo.addColorStop(0, "rgba(96, 56, 30, 0.13)");
  fundo.addColorStop(1, "rgba(96, 56, 30, 0)");
  ctx.fillStyle = fundo;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.fillStyle = "rgba(96, 56, 30, 0.07)";
  ctx.fillRect(0, 54, w, 3);
}

/* ---------- As estampas ---------- */

function frenteNoiva(ctx: Ctx) {
  const caixaAlta = 92;
  const sx = 0.88;
  const linhas: [Glifo, number][] = [
    [GLIFOS.naMinha, 600],
    [GLIFOS.eraDe, 728],
    [GLIFOS.noiva, 856],
  ];
  for (const [g, base] of linhas) texto(ctx, g, 500 - larguraDo(g, caixaAlta, sx) / 2, base, caixaAlta, sx, 6);

  brilho(ctx, 300, 362, 44, [
    [1.05, -0.95],
    [1.45, -0.3],
  ]);
  brilho(ctx, 800, 352, 34);
  brilho(ctx, 192, 694, 46, [
    [-0.9, -0.85],
    [-1.05, 0.7],
  ]);
  brilho(ctx, 884, 772, 38, [
    [-0.95, -0.95],
    [-0.8, 0.85],
  ]);
  brilho(ctx, 262, 1090, 40);
  brilho(ctx, 520, 1180, 34, [
    [-0.95, -0.9],
    [0.9, -1.05],
  ]);
  brilho(ctx, 900, 1262, 30);
  laco(ctx, 700, 1006, 0.95, -0.06);
  rodape(ctx);
}

function frenteCasada(ctx: Ctx) {
  const caixaAlta = 168;
  const sx = 1.32;
  const k = (caixaAlta / GLIFOS.safada.caixaAlta) * sx;
  const sa = GLIFOS.safada;
  const ca = GLIFOS.cansada;
  const x1 = 520 - larguraDo(sa, caixaAlta, sx) / 2;
  const x2 = 500 - larguraDo(ca, caixaAlta, sx) / 2;
  const b1 = 664;
  const b2 = 858;
  texto(ctx, sa, x1, b1, caixaAlta, sx, 9);
  texto(ctx, ca, x2, b2, caixaAlta, sx, 9);
  // Riscos no "SA" de SAFADA e no "N" de CANSADA: sobra "FADA CASADA".
  xis(ctx, x1 + sa.letras[0] * k - 10, b1 - caixaAlta - 12, x1 + sa.letras[2] * k + 6, b1 + 16);
  xis(ctx, x2 + ca.letras[2] * k - 8, b2 - caixaAlta * 0.8, x2 + ca.letras[3] * k + 12, b2 - caixaAlta * 0.06);
  rodape(ctx);
}

/* ---------- Texturas ---------- */

function tela(largura: number, altura: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(largura);
  c.height = Math.round(altura);
  return c;
}

/** Frente (e costas) com a estampa. `altura` em pixels; a largura segue a proporção 1 x 1,4. */
export function desenharFrente(estampa: Estampa, altura: number, destino?: HTMLCanvasElement) {
  const c = destino ?? tela(altura / 1.4, altura);
  if (destino) {
    c.width = Math.round(altura / 1.4);
    c.height = Math.round(altura);
  }
  const ctx = c.getContext("2d")!;
  ctx.setTransform(c.height / 1400, 0, 0, c.height / 1400, 0, 0);
  papel(ctx, 1000, 1400);
  if (estampa === "noiva") frenteNoiva(ctx);
  else frenteCasada(ctx);
  acabamento(ctx, 1000, 1400);
  return c;
}

/** Sanfona: laços em duas colunas desencontradas, uma em cada metade da dobra. */
export function desenharLateral(altura: number) {
  const c = tela((altura * 440) / 1400, altura);
  const ctx = c.getContext("2d")!;
  ctx.setTransform(c.height / 1400, 0, 0, c.height / 1400, 0, 0);
  papel(ctx, 440, 1400);
  const giros = [-0.18, 0.12, -0.05, 0.2, -0.14, 0.06];
  for (let i = 0; i < 6; i++) {
    laco(ctx, 110, 92 + i * 232, 0.5, giros[i]);
    laco(ctx, 330, 208 + i * 232, 0.5, -giros[(i + 3) % 6]);
  }
  acabamento(ctx, 440, 1400);
  return c;
}

/** Lado de dentro: papel liso, mais escuro no fundo da sacola. */
export function desenharDentro() {
  const c = tela(16, 256);
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#efe0c3");
  g.addColorStop(1, "#b99d77");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);
  return c;
}

/** Sombra suave embaixo da sacola. */
export function desenharSombra() {
  const c = tela(256, 256);
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(70, 35, 25, 0.5)");
  g.addColorStop(0.45, "rgba(70, 35, 25, 0.28)");
  g.addColorStop(1, "rgba(70, 35, 25, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}
