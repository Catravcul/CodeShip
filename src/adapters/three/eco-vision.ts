import * as THREE from "three";
import { anillosEco, brilloEco, ecosDeFormas, periodoPulsoS, type FormaEco } from "@modules/magia/domain/eco";

/**
 * LO QUE SE VE CON «ECOVISIÓN» (D10, Berón 2026-12-15; magia/data/hechizos.ts `ECOVISION`, magia/domain/eco.ts). REAL la
 * ecolocalización (un pulso sale, rebota y vuelve: lo lejano vuelve después); NUESTRO lo visual: mientras está activa,
 * cada pulso (domain/eco.ts `periodoPulsoS`) toma una foto del fondo alrededor (anillos de puntos sobre el terreno, `anillosEco`,
 * más brillantes en las curvas de nivel, cada 10 m) y de los animales (una nube de puntos sobre su silueta, ámbar), y
 * cada punto se enciende cuando vuelve su eco y se apaga (`brilloEco`). Dos tandas: la del pulso de antes se sigue
 * apagando mientras llega la nueva. Sin luz: se ve en la oscuridad (sin niebla), aditivo. Creada una vez; cada pulso
 * rellena sus búferes, cada fotograma solo cambia sus colores.
 */
export interface EcoBlanco {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Su largo (m) y hacia dónde apunta (rad; su eje largo, (sin, cos)). */
  readonly largo: number;
  readonly yaw?: number;
  /**
   * H6 (Berón 2026-12-15: «luces formando como una esfera en medio de un humano, ¿no debería llenar su forma?»): su
   * cuerpo 3D, si se tiene: el eco cae sobre su superficie (puntos repartidos por área sobre sus mallas). Sin él, una
   * persona (`humano`: `y` en sus pies) toma la silueta de un cuerpo de pie; un animal, el elipsoide de su largo.
   */
  readonly objeto?: THREE.Object3D;
  readonly humano?: boolean;
}

export interface EcoFuentes {
  /** La altura del fondo en (x, z): sin ella, solo los animales. */
  readonly suelo?: (x: number, z: number) => number;
  /** Los animales de alrededor, ahora. */
  readonly seres: () => readonly EcoBlanco[];
  /**
   * D10 (T129): una escena sin terreno (la nave del 2): sus formas de alrededor, ahora (su pared, sus burbujas y esferas,
   * las cajas de lo construido); cada pulso, rayos en todas las direcciones que vuelven de lo primero que tocan.
   */
  readonly formas?: () => readonly FormaEco[];
}

const FONDO_MAX = 5200;
/** D10 (T129): los rayos de un pulso en la nave (cada uno, un punto si vuelve). */
const RAYOS_MAX = 4600;
const POR_SER = 56;
const SERES_MAX = 80;
/** H6: los puntos de todos los seres de un pulso (los cuerpos con malla llevan más: hasta `POR_OBJETO_MAX`). */
const SERES_PUNTOS = 12000;
const POR_OBJETO_MAX = 2500;
const POR_HUMANO = 150;
const CURVA_M = 10;
const C_FONDO = [0.25, 0.85, 1.0] as const;
const C_CURVA = [0.55, 1.0, 0.95] as const;
const C_SER = [1.0, 0.62, 0.22] as const;

function puntos(n: number, tamano: number, maxPx: number, tex: THREE.Texture, minPx = maxPx / 4): { p: THREE.Points; pos: Float32Array; col: Float32Array; base: Float32Array; d: Float32Array; tam: Float32Array } {
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  // H6: el tamaño de cada punto (× `tamano`): en un cuerpo enorme, del paso entre sus puntos, para que se lea su forma.
  const tam = new Float32Array(n).fill(1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setAttribute("tam", new THREE.BufferAttribute(tam, 1));
  g.setDrawRange(0, 0);
  const m = new THREE.PointsMaterial({ size: tamano, sizeAttenuation: true, vertexColors: true, map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.maxPx = { value: maxPx };
    sh.uniforms.minPx = { value: minPx };
    sh.vertexShader = sh.vertexShader.replace("uniform float size;", "uniform float size;\nuniform float maxPx;\nuniform float minPx;\nattribute float tam;").replace("gl_PointSize = size;", "gl_PointSize = size * tam;").replace("#include <fog_vertex>", "#include <fog_vertex>\n\tgl_PointSize = clamp(gl_PointSize, minPx, maxPx);");
  };
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  p.renderOrder = 6;
  return { p, pos, col, base: new Float32Array(n * 3), d: new Float32Array(n), tam };
}

interface Tanda {
  readonly fondo: ReturnType<typeof puntos>;
  readonly seres: ReturnType<typeof puntos>;
  nFondo: number;
  nSeres: number;
  edad: number;
  alcance: number;
  intensidad: number;
}

export class EcoVision {
  readonly root = new THREE.Group();
  private readonly tandas: Tanda[] = [];
  private readonly tex: THREE.CanvasTexture;
  private actual = 0;
  private espera = 0;
  private on = false;

  constructor(parent: THREE.Object3D, dpr = 1) {
    this.root.name = "hechizo-ecovision";
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.45, "rgba(255,255,255,.7)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 32);
    this.tex = new THREE.CanvasTexture(c);
    for (let i = 0; i < 2; i++) {
      const t: Tanda = { fondo: puntos(FONDO_MAX, 1, 9 * dpr, this.tex), seres: puntos(SERES_PUNTOS, 0.5, 40 * dpr, this.tex, 3 * dpr), nFondo: 0, nSeres: 0, edad: 1e9, alcance: 1, intensidad: 1 };
      this.root.add(t.fondo.p, t.seres.p);
      this.tandas.push(t);
    }
    this.root.visible = false;
    parent.add(this.root);
  }

  /** Cada fotograma: activa o no, desde `origen`, con su alcance y su intensidad; lo que hay, de `fuentes`. */
  update(dt: number, on: boolean, origen: { readonly x: number; readonly y: number; readonly z: number }, ef: { readonly alcanceM: number; readonly intensidad?: number }, fuentes: EcoFuentes): void {
    if (on && !this.on) this.espera = 0;
    this.on = on;
    for (const t of this.tandas) t.edad += dt;
    if (on && (this.espera -= dt) <= 0) {
      this.actual = 1 - this.actual;
      this.pulso(this.tandas[this.actual]!, origen, ef.alcanceM, ef.intensidad ?? 1, fuentes);
      this.espera = periodoPulsoS(ef.alcanceM);
    }
    let algo = false;
    for (const t of this.tandas) algo = this.pintar(t) || algo;
    this.root.visible = algo;
  }

  /** Un pulso: la foto de lo que hay a su alcance (el fondo en rejilla, los animales en su silueta). */
  private pulso(t: Tanda, o: { x: number; y: number; z: number }, alcance: number, intensidad: number, f: EcoFuentes): void {
    t.edad = 0;
    t.alcance = alcance;
    t.intensidad = intensidad;
    let n = 0;
    const F = t.fondo;
    const ponerFondo = (x: number, y: number, z: number): void => {
      const d = Math.hypot(x - o.x, y - o.y, z - o.z);
      if (d > alcance || n >= FONDO_MAX) return;
      F.pos.set([x, y, z], n * 3);
      // Las curvas de nivel (cada 10 m), más brillantes: el relieve se lee de un vistazo (nuestro).
      const fr = (((y / CURVA_M) % 1) + 1) % 1;
      const curva = Math.min(fr, 1 - fr) * CURVA_M < 0.9;
      const c = curva ? C_CURVA : C_FONDO;
      const b = curva ? 1.1 : 0.7;
      F.base.set([c[0] * b, c[1] * b, c[2] * b], n * 3);
      F.d[n] = d;
      n++;
    };
    if (f.suelo) {
      let prev: Float32Array | undefined;
      let prevR = 0;
      for (const [ia, an] of anillosEco(alcance, FONDO_MAX * 0.8).entries()) {
        const ys = new Float32Array(an.puntos);
        for (let j = 0; j < an.puntos; j++) {
          // Cada anillo, girado medio paso respecto al anterior (no forman radios).
          const th = ((j + (ia % 2) * 0.5) / an.puntos) * Math.PI * 2;
          const x = o.x + Math.cos(th) * an.radio;
          const z = o.z + Math.sin(th) * an.radio;
          const y = f.suelo(x, z) + 0.15;
          ys[j] = y;
          ponerFondo(x, y, z);
          // En las paredes (la altura sube más que la distancia entre anillos), puntos en medio: la pared se ve entera.
          const y0 = prev?.[j] ?? y;
          const paso = an.radio - prevR;
          const k = paso > 0 ? Math.min(6, Math.floor(Math.abs(y - y0) / Math.max(1, paso))) : 0;
          for (let i = 1; i <= k; i++) {
            const u = i / (k + 1);
            const r = prevR + (an.radio - prevR) * u;
            ponerFondo(o.x + Math.cos(th) * r, y0 + (y - y0) * u, o.z + Math.sin(th) * r);
          }
        }
        prev = ys;
        prevR = an.radio;
      }
    }
    // D10 (T129): la nave del 2 (sin terreno): su pared, sus burbujas, sus esferas y lo construido, como el fondo.
    const formas = f.formas?.();
    if (formas?.length) for (const e of ecosDeFormas(o, alcance, formas, Math.min(RAYOS_MAX, FONDO_MAX - n))) ponerFondo(e.x, e.y, e.z);
    t.nFondo = n;
    F.p.geometry.setDrawRange(0, n);
    (F.p.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    // Los seres: el eco sobre su cuerpo (H6: su malla, o la silueta de una persona de pie, o el elipsoide de su largo).
    const S = t.seres;
    let m = 0;
    // Un cuerpo enorme (el emblema, el protector) cuyo lado cercano está al alcance devuelve el eco entero: lo de más allá
    // vuelve al final, al borde del alcance (nuestro: si no, de un pez de 233 m se vería solo un trozo).
    let tope = Infinity;
    let tam = 1;
    const poner = (x: number, y: number, z: number): void => {
      if (m >= SERES_PUNTOS) return;
      const d = Math.min(tope, Math.hypot(x - o.x, y - o.y, z - o.z));
      // Un poco hacia quien lo lanza (2 %, hasta 3 m): sobre su piel, el punto no queda tapado por la malla misma.
      const k = d > 0 ? Math.min(0.02 * d, 3) / d : 0;
      S.pos.set([x - (x - o.x) * k, y - (y - o.y) * k, z - (z - o.z) * k], m * 3);
      S.base.set(C_SER, m * 3);
      S.tam[m] = tam;
      S.d[m] = d;
      m++;
    };
    const seres = f.seres().filter((q) => Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) - (q.objeto ? q.largo / 2 : 0) <= alcance)
      // Los cuerpos con malla (el emblema, el protector, las personas) primero: nunca se quedan fuera por los muchos peces.
      .sort((a, b) => (b.objeto ? 1 : 0) - (a.objeto ? 1 : 0))
      .slice(0, SERES_MAX);
    for (const q of seres) {
      if (q.objeto) {
        const n = Math.min(POR_OBJETO_MAX, Math.max(POR_HUMANO, Math.round(90 * Math.pow(Math.max(1, q.largo), 0.6))));
        tope = alcance * 0.98;
        // El paso entre sus puntos (de su área): cada punto, del tamaño de ese paso (el cuerpo se ve lleno).
        tam = Math.min(60, Math.max(0.3, (0.9 * Math.sqrt(areaDe(q.objeto) / n)) / 0.5));
        muestrearSuperficie(q.objeto, n, poner);
        tope = Infinity;
        tam = 1;
        continue;
      }
      if (q.humano) {
        tam = 0.35;
        siluetaHumana(q.x, q.y, q.z, q.largo, q.yaw ?? 0, poner);
        tam = 1;
        continue;
      }
      const L = Math.max(0.3, q.largo);
      const a = L / 2;
      const b = L / 6;
      const ca = Math.cos(q.yaw ?? 0);
      const sa = Math.sin(q.yaw ?? 0);
      for (let i = 0; i < POR_SER; i++) {
        // Puntos repartidos (espiral de Fibonacci) sobre el elipsoide.
        const u = 1 - (2 * (i + 0.5)) / POR_SER;
        const r = Math.sqrt(1 - u * u);
        const th = i * 2.399963;
        const lx = r * Math.cos(th) * b;
        const ly = r * Math.sin(th) * b * 0.9;
        const lz = u * a;
        poner(q.x + lx * ca + lz * sa, q.y + ly, q.z - lx * sa + lz * ca);
      }
    }
    t.nSeres = m;
    (S.p.geometry.getAttribute("tam") as THREE.BufferAttribute).needsUpdate = true;
    S.p.geometry.setDrawRange(0, m);
    (S.p.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  }

  /** Los colores de una tanda según la edad de su pulso; false si ya no brilla nada. */
  private pintar(t: Tanda): boolean {
    let algo = false;
    for (const [P, n] of [[t.fondo, t.nFondo], [t.seres, t.nSeres]] as const) {
      for (let i = 0; i < n; i++) {
        const k = brilloEco(t.edad, P.d[i]!, t.alcance, t.intensidad);
        if (k > 0) algo = true;
        P.col[i * 3] = P.base[i * 3]! * k;
        P.col[i * 3 + 1] = P.base[i * 3 + 1]! * k;
        P.col[i * 3 + 2] = P.base[i * 3 + 2]! * k;
      }
      if (n) (P.p.geometry.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
    }
    return algo;
  }

  dispose(): void {
    this.root.removeFromParent();
    for (const t of this.tandas)
      for (const P of [t.fondo, t.seres]) {
        P.p.geometry.dispose();
        (P.p.material as THREE.Material).dispose();
      }
    this.tex.dispose();
  }
}

/** H6: las áreas acumuladas de los triángulos de una geometría (en local), una vez por geometría. */
const AREAS = new WeakMap<THREE.BufferGeometry, { readonly acum: Float32Array; readonly total: number; readonly n: number }>();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();

function areas(g: THREE.BufferGeometry): { readonly acum: Float32Array; readonly total: number; readonly n: number } {
  const hit = AREAS.get(g);
  if (hit) return hit;
  const pos = g.getAttribute("position") as THREE.BufferAttribute | undefined;
  const idx = g.index;
  const n = pos ? (idx ? idx.count : pos.count) / 3 : 0;
  const acum = new Float32Array(n);
  let total = 0;
  for (let i = 0; i < n; i++) {
    const [ia, ib, ic] = idx ? [idx.getX(i * 3), idx.getX(i * 3 + 1), idx.getX(i * 3 + 2)] : [i * 3, i * 3 + 1, i * 3 + 2];
    _a.fromBufferAttribute(pos!, ia);
    _b.fromBufferAttribute(pos!, ib).sub(_a);
    _c.fromBufferAttribute(pos!, ic).sub(_a);
    total += _b.cross(_c).length() / 2;
    acum[i] = total;
  }
  const r = { acum, total, n };
  AREAS.set(g, r);
  return r;
}

/** H6: el área de las mallas visibles de `obj` en el mundo (con su escala), m². */
function areaDe(obj: THREE.Object3D): number {
  obj.updateWorldMatrix(true, true);
  let a = 0;
  obj.traverseVisible((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh || !m.geometry) return;
    const e = m.matrixWorld.getMaxScaleOnAxis();
    a += areas(m.geometry).total * e * e;
  });
  return a;
}

/**
 * H6: `n` puntos sobre la superficie de las mallas visibles de `obj` (en el mundo), repartidos por su área (con su escala),
 * cada uno en un triángulo al azar y un punto al azar de él (su pose de ahora: `getVertexPosition` sigue huesos y morphs).
 */
export function muestrearSuperficie(obj: THREE.Object3D, n: number, poner: (x: number, y: number, z: number) => void): void {
  obj.updateWorldMatrix(true, true);
  const mallas: { readonly m: THREE.Mesh; readonly a: ReturnType<typeof areas>; readonly w: number }[] = [];
  let suma = 0;
  obj.traverseVisible((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh || !m.geometry) return;
    const a = areas(m.geometry);
    if (!a.n || !a.total) return;
    const e = m.matrixWorld.getMaxScaleOnAxis();
    const w = a.total * e * e;
    mallas.push({ m, a, w });
    suma += w;
  });
  if (!suma) return;
  const p = new THREE.Vector3();
  for (const { m, a, w } of mallas) {
    const k = Math.round((n * w) / suma);
    const idx = m.geometry.index;
    for (let j = 0; j < k; j++) {
      // El triángulo: búsqueda binaria en el área acumulada.
      const r = Math.random() * a.total;
      let lo = 0;
      let hi = a.n - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (a.acum[mid]! < r) lo = mid + 1;
        else hi = mid;
      }
      const [ia, ib, ic] = idx ? [idx.getX(lo * 3), idx.getX(lo * 3 + 1), idx.getX(lo * 3 + 2)] : [lo * 3, lo * 3 + 1, lo * 3 + 2];
      m.getVertexPosition(ia, _a);
      m.getVertexPosition(ib, _b);
      m.getVertexPosition(ic, _c);
      let u = Math.random();
      let v = Math.random();
      if (u + v > 1) {
        u = 1 - u;
        v = 1 - v;
      }
      p.copy(_a).multiplyScalar(1 - u - v).addScaledVector(_b, u).addScaledVector(_c, v).applyMatrix4(m.matrixWorld);
      poner(p.x, p.y, p.z);
    }
  }
}

/**
 * H6: una persona de pie de `alto` m con los pies en (x, y, z), mirando a `yaw`: cabeza, cuello, tronco, brazos y piernas
 * como cápsulas, con `POR_HUMANO` puntos sobre ellas (proporciones de 7,5 cabezas; nuestro).
 */
function siluetaHumana(x: number, y: number, z: number, alto: number, yaw: number, poner: (x: number, y: number, z: number) => void): void {
  const h = alto / 7.5;
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);
  // [lado (m, a su derecha), altura de abajo, altura de arriba, radio]
  const partes: readonly (readonly [number, number, number, number])[] = [
    [0, 6.5 * h, 7.5 * h, 0.5 * h],
    [0, 6.2 * h, 6.6 * h, 0.22 * h],
    [0, 4 * h, 6.3 * h, 0.85 * h],
    [-0.42 * h, 0.1 * h, 4.1 * h, 0.32 * h],
    [0.42 * h, 0.1 * h, 4.1 * h, 0.32 * h],
    [-1.15 * h, 3.4 * h, 6.1 * h, 0.22 * h],
    [1.15 * h, 3.4 * h, 6.1 * h, 0.22 * h],
  ];
  const pesos = partes.map(([, y0, y1, r]) => r * (y1 - y0 + r));
  const suma = pesos.reduce((s, w) => s + w, 0);
  partes.forEach(([lado, y0, y1, r], i) => {
    const k = Math.round((POR_HUMANO * pesos[i]!) / suma);
    for (let j = 0; j < k; j++) {
      const th = j * 2.399963;
      const u = (j + 0.5) / k;
      const py = y0 + (y1 - y0) * u;
      // Un poco más estrecho de frente a espalda que de lado (0,7).
      const lx = lado + Math.cos(th) * r;
      const lz = Math.sin(th) * r * 0.7;
      poner(x + lx * ca + lz * sa, y + py, z - lx * sa + lz * ca);
    }
  });
}
