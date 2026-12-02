// Cena 3D da sacola (three.js). Carregada só quando a seção chega perto da tela (ver visualizador.tsx).
// Gira com o dedo ou o mouse, aproxima com pinça, Ctrl + rodinha ou o controle de tamanho, e só
// desenha quadros enquanto algo se mexe e a sacola está na tela.
import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { desenharDentro, desenharFrente, desenharLateral, desenharSombra, MEDIDAS } from "./arte";
import type { Estampa } from "./estampas";

export type Cena = {
  estampa(estampa: Estampa): void;
  /** Tamanho de 0 (menor) a 1 (maior). */
  tamanho(valor: number): void;
  centralizar(): void;
  destruir(): void;
};

type Opcoes = {
  estampa: Estampa;
  tamanho: number;
  movimento: boolean;
  aoMudarTamanho(valor: number): void;
  aoInteragir(): void;
};

const { largura: L, altura: A, fundo: F } = MEDIDAS;
const E = 0.003; // folga entre o lado de fora e o de dentro do papel

// Tamanho: de 0,65x a 2,4x o enquadramento inicial, em escala exponencial (o meio parece o meio).
const ZOOM_MIN = 0.65;
const ZOOM_MAX = 2.4;
export const TAMANHO_INICIAL = Math.log(1 / ZOOM_MIN) / Math.log(ZOOM_MAX / ZOOM_MIN);
const zoomDo = (valor: number) => ZOOM_MIN * (ZOOM_MAX / ZOOM_MIN) ** valor;
const valorDo = (zoom: number) => Math.log(zoom / ZOOM_MIN) / Math.log(ZOOM_MAX / ZOOM_MIN);

const GIRO_INICIAL = -0.55;
const INCLINACAO_INICIAL = 0.17;

/* ---------- Geometria ---------- */

/**
 * Sanfona de um lado (lado = 1 direita, -1 esquerda): duas metades que se dobram para dentro no meio,
 * mais no alto (onde a dobra afunda um pouco, como nas sacolas de papel) e nada embaixo.
 */
function sanfona(lado: 1 | -1, dentro: boolean) {
  const linhas = 12;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const xBorda = (lado * L) / 2;
  const metades: [number, number][] = [
    [F / 2, 0],
    [0, -F / 2],
  ];
  for (const [zA, zB] of metades) {
    const base = pos.length / 3;
    for (let j = 0; j <= linhas; j++) {
      const t = j / linhas;
      const dobra = 0.055 * t ** 2;
      const yBorda = A * t;
      const yDobra = (A - 0.05) * t;
      for (const z of [zA, zB]) {
        // A ponta que fica no meio (z = 0) é a da dobra.
        const x = z === 0 ? lado * (L / 2 - dobra) : xBorda;
        const y = z === 0 ? yDobra : yBorda;
        pos.push(x - (dentro ? lado * E : 0), y, z);
        // u = 0 na borda que fica à esquerda de quem olha de fora.
        uv.push(lado === 1 ? (F / 2 - z) / F : (z + F / 2) / F, y / A);
      }
      if (j < linhas) {
        const a = base + j * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
  }
  // A frente dos triângulos aponta para fora da sacola (ou para dentro, na face de dentro).
  const p = (i: number) => new Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  const normal = new Vector3()
    .subVectors(p(idx[1]), p(idx[0]))
    .cross(new Vector3().subVectors(p(idx[2]), p(idx[0])));
  if (Math.sign(normal.x) !== (dentro ? -lado : lado)) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Alça de fita de cetim: uma tira que sai de dentro da sacola, faz o arco e volta. */
function alca(sentido: 1 | -1) {
  const zi = sentido * (F / 2 - 0.014);
  const z = (avanco: number) => zi + sentido * avanco;
  const curva = new CatmullRomCurve3(
    [
      // Sai de dentro da sacola, passa rente à borda e cai um pouco para fora, como fita solta.
      new Vector3(-0.225, A - 0.16, zi),
      new Vector3(-0.23, A - 0.02, z(0)),
      new Vector3(-0.22, A + 0.08, z(0.03)),
      new Vector3(-0.17, A + 0.16, z(0.07)),
      new Vector3(-0.06, A + 0.195, z(0.1)),
      new Vector3(0.06, A + 0.195, z(0.1)),
      new Vector3(0.17, A + 0.16, z(0.07)),
      new Vector3(0.22, A + 0.08, z(0.03)),
      new Vector3(0.23, A - 0.02, z(0)),
      new Vector3(0.225, A - 0.16, zi),
    ],
    false,
    "centripetal",
  );
  const passos = 120;
  const larguraFita = 0.075;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const frente = new Vector3(0, 0, 1);
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    const p = curva.getPointAt(t);
    const tangente = curva.getTangentAt(t);
    // A largura da fita fica no plano da sacola, com uma leve torção nas pernas.
    const lado = new Vector3().crossVectors(tangente, frente).normalize();
    lado.applyAxisAngle(tangente, 0.32 * Math.sin(2 * Math.PI * t));
    const a = p.clone().addScaledVector(lado, larguraFita / 2);
    const b = p.clone().addScaledVector(lado, -larguraFita / 2);
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    uv.push(0, t, 1, t);
    if (i < passos) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- Cena ---------- */

export function criarCena(canvas: HTMLCanvasElement, opcoes: Opcoes): Cena {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const ambiente = new RoomEnvironment();
  scene.environment = pmrem.fromScene(ambiente, 0.04).texture;
  scene.environmentIntensity = 0.42;
  ambiente.dispose();
  pmrem.dispose();

  const luz = new DirectionalLight("#fff1de", 2.5);
  luz.position.set(-2.2, 3.2, 3);
  const contraLuz = new DirectionalLight("#ffd9bd", 0.9);
  contraLuz.position.set(2.6, 2, -2.4);
  scene.add(luz, contraLuz, new HemisphereLight("#fff7ec", "#8a5a3c", 0.45));

  const camera = new PerspectiveCamera(30, 1, 0.05, 40);
  const alvo = new Vector3(0, 0.76, 0);

  // Texturas: altura em pixels conforme a memória do aparelho.
  const pouca = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4) <= 2;
  const alturaTextura = pouca ? 1024 : 2048;
  const anisotropia = renderer.capabilities.getMaxAnisotropy();
  const textura = (c: HTMLCanvasElement) => {
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = anisotropia;
    return t;
  };

  let texturaFrente = textura(desenharFrente(opcoes.estampa, alturaTextura));
  const texturaLateral = textura(desenharLateral(alturaTextura));
  const texturaDentro = textura(desenharDentro());
  const texturaSombra = textura(desenharSombra());

  const matFrente = new MeshStandardMaterial({ map: texturaFrente, roughness: 0.8 });
  const matLateral = new MeshStandardMaterial({ map: texturaLateral, roughness: 0.8 });
  const matDentro = new MeshStandardMaterial({ map: texturaDentro, roughness: 0.9 });
  const matFita = new MeshPhysicalMaterial({
    color: "#7c0c1a",
    roughness: 0.42,
    sheen: 1,
    sheenRoughness: 0.3,
    sheenColor: "#ff8f9b",
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    side: DoubleSide,
  });
  const matSombra = new MeshBasicMaterial({ map: texturaSombra, transparent: true, depthWrite: false });

  const sacola = new Group();
  const plano = new PlaneGeometry(L, A);
  const pecas: Mesh[] = [];
  const peca = (geometria: BufferGeometry, material: MeshStandardMaterial | MeshBasicMaterial, ajuste?: (m: Mesh) => void) => {
    const m = new Mesh(geometria, material);
    ajuste?.(m);
    pecas.push(m);
    sacola.add(m);
    return m;
  };

  peca(plano, matFrente, (m) => m.position.set(0, A / 2, F / 2));
  peca(plano, matFrente, (m) => {
    m.position.set(0, A / 2, -F / 2);
    m.rotation.y = Math.PI;
  });
  peca(plano, matDentro, (m) => {
    m.position.set(0, A / 2, F / 2 - E);
    m.rotation.y = Math.PI;
  });
  peca(plano, matDentro, (m) => m.position.set(0, A / 2, -F / 2 + E));
  peca(new PlaneGeometry(L, F), matDentro, (m) => {
    m.rotation.x = -Math.PI / 2;
    m.position.y = E;
  });
  for (const lado of [1, -1] as const) {
    peca(sanfona(lado, false), matLateral);
    peca(sanfona(lado, true), matDentro);
  }
  peca(new PlaneGeometry(L * 1.7, F * 2.6), matSombra, (m) => {
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.002;
    m.renderOrder = -1;
  });
  const alcas = [alca(1), alca(-1)];
  for (const g of alcas) {
    const m = new Mesh(g, matFita);
    sacola.add(m);
  }
  scene.add(sacola);

  /* ---------- Estado e movimento ---------- */

  let giro = GIRO_INICIAL;
  let velocidade = 0; // rad/s
  let automatico = 0; // rad/s, o giro sozinho quando ninguém mexe
  let parado = 0; // segundos sem interação
  let inclinacao = INCLINACAO_INICIAL;
  let inclinacaoAlvo = INCLINACAO_INICIAL;
  let zoom = zoomDo(opcoes.tamanho);
  let zoomAlvo = zoom;
  let distanciaBase = 4;
  let estampaPendente: Estampa | null = null;
  let visivel = false;
  let quadro = 0;
  let ultimo = 0;

  const enquadrar = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const meia = Math.tan((camera.fov * Math.PI) / 360);
    // Cabe a sacola inteira (com alça e sombra), girando para qualquer lado.
    distanciaBase = Math.max(1.1 / meia, 0.72 / (meia * camera.aspect));
    pedir();
  };

  const trocarTextura = (estampa: Estampa) => {
    const antiga = texturaFrente;
    texturaFrente = textura(desenharFrente(estampa, alturaTextura));
    matFrente.map = texturaFrente;
    matFrente.needsUpdate = true;
    antiga.dispose();
  };

  const meiaVolta = (g: number) => Math.floor((g - Math.PI / 2) / Math.PI);

  function atualizar(dt: number) {
    const antes = giro;
    parado += dt;
    const querAuto = opcoes.movimento && parado > 2.5 && ponteiros.size === 0;
    automatico += ((querAuto ? 0.32 : 0) - automatico) * Math.min(1, dt * 1.5);
    if (ponteiros.size === 0) {
      giro += velocidade * dt;
      velocidade *= Math.exp(-dt * 3.2);
      if (Math.abs(velocidade) < 0.002) velocidade = 0;
    }
    giro += automatico * dt;
    inclinacao += (inclinacaoAlvo - inclinacao) * Math.min(1, dt * 10);
    zoom += (zoomAlvo - zoom) * Math.min(1, dt * 10);

    // Troca a estampa quando a frente e as costas passam de lado para a câmera.
    if (estampaPendente && meiaVolta(antes) !== meiaVolta(giro)) {
      trocarTextura(estampaPendente);
      estampaPendente = null;
    }

    sacola.rotation.y = giro;
    const d = distanciaBase / zoom;
    camera.position.set(alvo.x, alvo.y + Math.sin(inclinacao) * d, alvo.z + Math.cos(inclinacao) * d);
    camera.lookAt(alvo);

    // Com movimento liberado, segue desenhando enquanto estiver na tela (para o giro sozinho voltar).
    return (
      opcoes.movimento ||
      ponteiros.size > 0 ||
      velocidade !== 0 ||
      Math.abs(zoomAlvo - zoom) > 1e-4 ||
      Math.abs(inclinacaoAlvo - inclinacao) > 1e-4 ||
      estampaPendente !== null
    );
  }

  // Só girando sozinho, ninguém mexendo: 30 quadros por segundo bastam (metade do trabalho no celular).
  const calmo = () =>
    ponteiros.size === 0 &&
    velocidade === 0 &&
    estampaPendente === null &&
    Math.abs(zoomAlvo - zoom) < 1e-4 &&
    Math.abs(inclinacaoAlvo - inclinacao) < 1e-4;

  function desenhar(agora: number) {
    quadro = 0;
    if (ultimo && calmo() && agora - ultimo < 31) {
      pedir();
      return;
    }
    const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0;
    ultimo = agora;
    const continuar = atualizar(dt);
    renderer.render(scene, camera);
    if (continuar) pedir();
    else ultimo = 0;
  }

  function pedir() {
    if (!quadro && visivel) quadro = requestAnimationFrame(desenhar);
  }

  function interagiu() {
    parado = 0;
    opcoes.aoInteragir();
  }

  function mudarZoom(novo: number) {
    zoomAlvo = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, novo));
    opcoes.aoMudarTamanho(valorDo(zoomAlvo));
    pedir();
  }

  /* ---------- Toque, mouse e teclado ---------- */

  const ponteiros = new Map<number, { x: number; y: number; t: number }>();
  let pinca = 0;

  const distancia = () => {
    const [a, b] = [...ponteiros.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  function aoApertar(e: PointerEvent) {
    canvas.setPointerCapture(e.pointerId);
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (ponteiros.size === 2) pinca = distancia();
    velocidade = 0;
    interagiu();
    pedir();
  }

  function aoMover(e: PointerEvent) {
    const p = ponteiros.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    const dt = Math.max(1, e.timeStamp - p.t) / 1000;
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (ponteiros.size === 1) {
      const passo = dx * 0.009;
      giro += passo;
      velocidade = velocidade * 0.5 + (passo / dt) * 0.5;
      if (e.pointerType === "mouse") inclinacaoAlvo = Math.min(0.6, Math.max(-0.06, inclinacaoAlvo + dy * 0.005));
    } else if (ponteiros.size === 2 && pinca) {
      const agora = distancia();
      mudarZoom(zoomAlvo * (agora / pinca));
      pinca = agora;
    }
    parado = 0;
    pedir();
  }

  function aoSoltar(e: PointerEvent) {
    const p = ponteiros.get(e.pointerId);
    // Soltou depois de parar o dedo: sem embalo.
    if (p && e.timeStamp - p.t > 90) velocidade = 0;
    ponteiros.delete(e.pointerId);
    pinca = ponteiros.size === 2 ? distancia() : 0;
    pedir();
  }

  // Rodinha só com Ctrl (ou o gesto de pinça do touchpad): sem Ctrl, a página rola normalmente.
  function aoRolar(e: WheelEvent) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    interagiu();
    mudarZoom(zoomAlvo * Math.exp(-e.deltaY * 0.0025));
  }

  function aoTeclar(e: KeyboardEvent) {
    const acoes: Record<string, () => void> = {
      ArrowLeft: () => (velocidade -= 2.4),
      ArrowRight: () => (velocidade += 2.4),
      ArrowUp: () => (inclinacaoAlvo = Math.min(0.6, inclinacaoAlvo + 0.1)),
      ArrowDown: () => (inclinacaoAlvo = Math.max(-0.06, inclinacaoAlvo - 0.1)),
      "+": () => mudarZoom(zoomAlvo * 1.2),
      "=": () => mudarZoom(zoomAlvo * 1.2),
      "-": () => mudarZoom(zoomAlvo / 1.2),
    };
    const acao = acoes[e.key];
    if (!acao) return;
    e.preventDefault();
    acao();
    interagiu();
    pedir();
  }

  canvas.addEventListener("pointerdown", aoApertar);
  canvas.addEventListener("pointermove", aoMover);
  canvas.addEventListener("pointerup", aoSoltar);
  canvas.addEventListener("pointercancel", aoSoltar);
  canvas.addEventListener("wheel", aoRolar, { passive: false });
  canvas.addEventListener("keydown", aoTeclar);

  const tamanhoObs = new ResizeObserver(enquadrar);
  tamanhoObs.observe(canvas);
  const telaObs = new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    if (visivel) pedir();
  });
  telaObs.observe(canvas);
  enquadrar();

  return {
    estampa(estampa) {
      if (!opcoes.movimento) {
        trocarTextura(estampa);
        pedir();
        return;
      }
      // Meia volta rápida (passa de lado para a câmera e troca a estampa nesse instante).
      estampaPendente = estampa;
      velocidade = 11;
      interagiu();
      pedir();
    },
    tamanho(valor) {
      zoomAlvo = zoomDo(Math.min(1, Math.max(0, valor)));
      interagiu();
      pedir();
    },
    centralizar() {
      velocidade = 0;
      const volta = 2 * Math.PI;
      giro = GIRO_INICIAL + Math.round((giro - GIRO_INICIAL) / volta) * volta;
      inclinacaoAlvo = INCLINACAO_INICIAL;
      mudarZoom(1);
      interagiu();
    },
    destruir() {
      cancelAnimationFrame(quadro);
      tamanhoObs.disconnect();
      telaObs.disconnect();
      canvas.removeEventListener("pointerdown", aoApertar);
      canvas.removeEventListener("pointermove", aoMover);
      canvas.removeEventListener("pointerup", aoSoltar);
      canvas.removeEventListener("pointercancel", aoSoltar);
      canvas.removeEventListener("wheel", aoRolar);
      canvas.removeEventListener("keydown", aoTeclar);
      for (const m of pecas) m.geometry.dispose();
      for (const g of alcas) g.dispose();
      for (const t of [texturaFrente, texturaLateral, texturaDentro, texturaSombra]) t.dispose();
      for (const m of [matFrente, matLateral, matDentro, matFita, matSombra]) m.dispose();
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
