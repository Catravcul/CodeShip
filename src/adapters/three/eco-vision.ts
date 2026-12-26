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
  /**
   * La altura del fondo en (x, z): sin ella, solo los animales. Undefined donde no hay nada (2026-12-16: el vacío bajo el
   * reino de las nubes; el terreno, el hielo, los pisos y las nubes que se pisan, en `magia/domain/eco-escena.ts` `alturaEco`).
   */
  readonly suelo?: (x: number, z: number) => number | undefined;
  /** Los animales de alrededor, ahora. */
  readonly seres: () => readonly EcoBlanco[];
  /**
   * D10 (T129): una escena sin terreno (la nave del 2): sus formas de alrededor, ahora (su pared, sus burbujas y esferas,
   * las cajas de lo construido); cada pulso, rayos en todas las direcciones que vuelven de lo primero que tocan.
   */
  readonly formas?: (o: { readonly x: number; readonly y: number; readonly z: number }, alcanceM: number) => readonly FormaEco[];
  /**
   * 2026-12-16 (Berón: «los animales no se llenaban de luces»): las mallas instanciadas que son cuerpos (los rebaños del 1,
   * sus animales cercanos con esqueleto): el eco cae sobre cada copia a su alcance, con su pose de ahora. Los animales
   * dibujados así no llevan además su elipsoide (`blancoDeSer`).
   */
  readonly cuerpos?: () => readonly THREE.InstancedMesh[];
}

/** Lo que el grimorio sabe de un ser de la escena (`GrimorioEntorno.seres`): su sitio y, si los tiene, su cuerpo y su largo. */
export interface SerConCuerpo {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly clase: "persona" | "animal";
  /** Su largo real en la escena (m; con su escala: ×2 en la fauna de base). */
  readonly largo?: number;
  readonly yaw?: number;
  /** Su malla (una figura, el dragón, la abeja, un protector): el eco cae sobre su superficie. */
  readonly objeto?: THREE.Object3D;
}

/**
 * 2026-12-16: las mallas instanciadas de cuerpos bajo `root` (los rebaños, `userData.category === "animal"`; los cercanos
 * con esqueleto, `userData.morfologia`), para `EcoFuentes.cuerpos`. Recorre `root`: una vez por pulso, no cada fotograma.
 */
export function cuerposInstanciados(...roots: readonly (THREE.Object3D | undefined)[]): THREE.InstancedMesh[] {
  const out: THREE.InstancedMesh[] = [];
  for (const r of roots)
    r?.traverseVisible((o) => {
      const m = o as THREE.InstancedMesh;
      if (m.isInstancedMesh && (m.userData.category === "animal" || m.userData.morfologia)) out.push(m);
    });
  return out;
}

const _caja = new THREE.Box3();
const _centro = new THREE.Vector3();
const _tam = new THREE.Vector3();
/**
 * 2026-12-16: un cuerpo de la escena que no está en la lista de seres (un colosal: la anaconda, los cerdos gigantes; un
 * protector, un emblema) como ser del eco: su sitio, el centro de su caja en el mundo, y su largo, lo mayor de ella.
 * Undefined si no se ve. Se llama una vez por pulso.
 */
export function cuerpoDeObjeto(objeto: THREE.Object3D, clase: "persona" | "animal" = "animal", marco?: THREE.Object3D): SerConCuerpo | undefined {
  if (!objeto.visible) return undefined;
  objeto.updateWorldMatrix(true, true);
  _caja.setFromObject(objeto);
  if (_caja.isEmpty()) return undefined;
  _caja.getCenter(_centro);
  _caja.getSize(_tam);
  // Its centre in the eco's frame (where the pulse's origin is: the 2's turning ship, D8), not the world's.
  if (marco) {
    marco.updateWorldMatrix(true, false);
    marco.worldToLocal(_centro);
  }
  return { x: _centro.x, y: _centro.y, z: _centro.z, clase, largo: Math.max(_tam.x, _tam.y, _tam.z), objeto };
}

/**
 * 2026-12-16: un ser de la escena como blanco del eco: con su malla, sobre ella; una persona, su silueta de pie; un animal
 * sin malla, el elipsoide de su largo real con los pies en `y` (antes, 1,2 m a y + 0,5: dentro de un oso ×2, tapado por
 * él). Undefined si su cuerpo ya está en `EcoFuentes.cuerpos` (`enCuerpos`).
 */
export function blancoDeSer(q: SerConCuerpo, enCuerpos = false): EcoBlanco | undefined {
  const yaw = q.yaw === undefined ? {} : { yaw: q.yaw };
  if (q.objeto) return { x: q.x, y: q.y, z: q.z, largo: q.largo ?? 1.7, objeto: q.objeto, ...yaw };
  if (q.clase === "persona") return { x: q.x, y: q.y, z: q.z, largo: q.largo ?? 1.7, humano: true, ...yaw };
  if (enCuerpos) return undefined;
  const L = q.largo ?? 1.2;
  return { x: q.x, y: q.y + L / 6, z: q.z, largo: L, ...yaw };
}

const FONDO_MAX = 5200;
/** D10 (T129): los rayos de un pulso en la nave (cada uno, un punto si vuelve). */
const RAYOS_MAX = 4600;
const POR_SER = 56;
const SERES_MAX = 80;
/** H6: los puntos de todos los seres de un pulso (los cuerpos con malla llevan más: hasta `POR_OBJETO_MAX`). */
const SERES_PUNTOS = 16000;
/** 2026-12-16: los puntos de los cuerpos instanciados de un pulso (un rebaño cerca), y su paso (m) si caben. */
const CUERPOS_PUNTOS = 7000;
const PASO_CUERPOS_M = 0.3;
const POR_OBJETO_MAX = 2500;
const POR_HUMANO = 150;
const CURVA_M = 10;
const C_FONDO = [0.36, 1.0, 1.0] as const;
const C_CURVA = [0.55, 1.0, 0.95] as const;
const C_SER = [1.0, 0.62, 0.22] as const;

function puntos(n: number, tamano: number, maxPx: number, tex: THREE.Texture, minPx = maxPx / 4): { p: THREE.Points; pos: Float32Array; col: Float32Array; base: Float32Array; d: Float32Array; tam: Float32Array } {
  const pos = new Float32Array(n * 3);
  // 2026-12-16: su color con su alfa (cuánto brilla ahora): mezcla normal, no aditiva, para que se vea también sobre el
  // hielo y la nieve claros del 1 (sumar azul a un blanco no se ve: «los animales no se llenaban de luces»).
  const col = new Float32Array(n * 4);
  // H6: el tamaño de cada punto (× `tamano`): en un cuerpo enorme, del paso entre sus puntos, para que se lea su forma.
  const tam = new Float32Array(n).fill(1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 4));
  g.setAttribute("tam", new THREE.BufferAttribute(tam, 1));
  g.setDrawRange(0, 0);
  const m = new THREE.PointsMaterial({ size: tamano, sizeAttenuation: true, vertexColors: true, map: tex, transparent: true, depthWrite: false, blending: THREE.NormalBlending, fog: false });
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
  /**
   * 2026-12-16: el ancla de cada punto de un ser con malla: su malla, su copia (−1 si no es instanciada) y dónde cayó en
   * ella (en local). El dragón vuela a cientos de m/s batiendo alas de 3,9 km: su eco se quedaba atrás, en el aire; cada
   * fotograma, cada punto sigue a su sitio del cuerpo (`seguir`).
   */
  readonly ancla: (THREE.Mesh | null)[];
  readonly anclaI: Int32Array;
  readonly anclaL: Float32Array;
  hayAnclas: boolean;
  /** Desde dónde salió el pulso (los puntos van un poco hacia allí). */
  o: { x: number; y: number; z: number };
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
      const t: Tanda = { fondo: puntos(FONDO_MAX, 1, 9 * dpr, this.tex), seres: puntos(SERES_PUNTOS, 0.5, 40 * dpr, this.tex, 3 * dpr), nFondo: 0, nSeres: 0, edad: 1e9, alcance: 1, intensidad: 1, ancla: new Array<THREE.Mesh | null>(SERES_PUNTOS).fill(null), anclaI: new Int32Array(SERES_PUNTOS), anclaL: new Float32Array(SERES_PUNTOS * 3), hayAnclas: false, o: { x: 0, y: 0, z: 0 } };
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
    if (algo) for (const t of this.tandas) this.seguir(t);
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
          const h = f.suelo(x, z);
          if (h === undefined) {
            ys[j] = NaN;
            continue;
          }
          const y = h + 0.15;
          ys[j] = y;
          ponerFondo(x, y, z);
          // En las paredes (la altura sube más que la distancia entre anillos), puntos en medio: la pared se ve entera.
          const y0p = prev?.[j];
          const y0 = y0p === undefined || Number.isNaN(y0p) ? y : y0p;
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
    // D10 (T129): la nave del 2 (sin terreno): su pared, sus burbujas, sus esferas y lo construido, como el fondo; desde el
    // 2026-12-16, en toda escena: las paredes de lo construido (el suelo ya da sus pisos y lo alto de cada cosa).
    const formas = f.formas?.(o, alcance);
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
    // Las mallas dan puntos en el mundo; el eco se dibuja en el marco de su padre (D8: el de ella, que gira en el 2).
    this.root.updateWorldMatrix(true, false);
    const aLocal = this.root.matrixWorld.clone().invert();
    const esIdentidad = aLocal.equals(IDENTIDAD);
    const _w = new THREE.Vector3();
    let ancla: Ancla | undefined;
    const ponerMundo = (x: number, y: number, z: number, a?: Ancla): void => {
      ancla = a;
      if (esIdentidad) poner(x, y, z);
      else {
        _w.set(x, y, z).applyMatrix4(aLocal);
        poner(_w.x, _w.y, _w.z);
      }
      ancla = undefined;
    };
    t.o = { x: o.x, y: o.y, z: o.z };
    t.hayAnclas = false;
    const poner = (x: number, y: number, z: number): void => {
      if (m >= SERES_PUNTOS) return;
      const d = Math.min(tope, Math.hypot(x - o.x, y - o.y, z - o.z));
      // Un poco hacia quien lo lanza (2 %, hasta 3 m): sobre su piel, el punto no queda tapado por la malla misma.
      const k = d > 0 ? Math.min(0.02 * d, 3) / d : 0;
      S.pos.set([x - (x - o.x) * k, y - (y - o.y) * k, z - (z - o.z) * k], m * 3);
      S.base.set(C_SER, m * 3);
      S.tam[m] = tam;
      S.d[m] = d;
      t.ancla[m] = ancla?.m ?? null;
      if (ancla) {
        t.hayAnclas = true;
        t.anclaI[m] = ancla.i;
        t.anclaL[m * 3] = ancla.x;
        t.anclaL[m * 3 + 1] = ancla.y;
        t.anclaL[m * 3 + 2] = ancla.z;
      }
      m++;
    };
    const seres = f.seres().filter((q) => Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) - (q.objeto ? q.largo / 2 : 0) <= alcance)
      // Los cuerpos con malla (el emblema, el protector, las personas) primero: nunca se quedan fuera por los muchos peces;
      // entre ellos, los más cercanos.
      .sort((a, b) => (b.objeto ? 1 : 0) - (a.objeto ? 1 : 0) || Math.hypot(a.x - o.x, a.y - o.y, a.z - o.z) - Math.hypot(b.x - o.x, b.y - o.y, b.z - o.z))
      .slice(0, SERES_MAX);
    for (const q of seres) {
      if (q.objeto) {
        const n = Math.min(POR_OBJETO_MAX, Math.max(POR_HUMANO, Math.round(90 * Math.pow(Math.max(1, q.largo), 0.6))));
        tope = alcance * 0.98;
        // El paso entre sus puntos (de su área): cada punto, del tamaño de ese paso (el cuerpo se ve lleno).
        // 2026-12-16: un cuerpo mucho mayor que el alcance (el dragón de 3,6 km): se toman 4 veces más y se quedan los
        // más cercanos a ella; su lado cercano se llena (si no, 2 500 puntos en 3 km se verían sueltos).
        if (q.largo > 2 * alcance) {
          const muchos: number[] = [];
          const anclas: (Ancla | undefined)[] = [];
          muestrearSuperficie(q.objeto, n * 4, (x, y, z, a) => {
            muchos.push(x, y, z);
            anclas.push(a);
          });
          const k = muchos.length / 3;
          const orden = Array.from({ length: k }, (_, i) => i);
          const d2 = (i: number) => {
            _w.set(muchos[i * 3]!, muchos[i * 3 + 1]!, muchos[i * 3 + 2]!);
            if (!esIdentidad) _w.applyMatrix4(aLocal);
            return (_w.x - o.x) ** 2 + (_w.y - o.y) ** 2 + (_w.z - o.z) ** 2;
          };
          const dd = orden.map(d2);
          orden.sort((i, j) => dd[i]! - dd[j]!);
          const cerca = orden.slice(0, n);
          // El paso: el del área que cubren los puntos que quedan (un cuarto del cuerpo).
          tam = Math.min(60, Math.max(0.3, (0.9 * Math.sqrt(areaDe(q.objeto) / (n * 4))) / 0.5));
          for (const i of cerca) ponerMundo(muchos[i * 3]!, muchos[i * 3 + 1]!, muchos[i * 3 + 2]!, anclas[i]);
        } else {
          tam = Math.min(60, Math.max(0.3, (0.9 * Math.sqrt(areaDe(q.objeto) / n)) / 0.5));
          muestrearSuperficie(q.objeto, n, ponerMundo);
        }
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
    // 2026-12-16: los cuerpos instanciados (los rebaños, los cercanos con esqueleto): cada copia a su alcance, con su pose.
    const cuerpos = f.cuerpos?.();
    if (cuerpos?.length) {
      tope = alcance * 0.98;
      const loc = new THREE.Vector3(o.x, o.y, o.z).applyMatrix4(this.root.matrixWorld);
      muestrearInstancias(cuerpos, loc, alcance, Math.min(CUERPOS_PUNTOS, SERES_PUNTOS - m), PASO_CUERPOS_M, (paso) => (tam = Math.min(20, Math.max(0.3, (0.9 * paso) / 0.5))), ponerMundo);
      tope = Infinity;
      tam = 1;
    }
    t.nSeres = m;
    for (let i = m; i < SERES_PUNTOS && t.ancla[i]; i++) t.ancla[i] = null;
    (S.p.geometry.getAttribute("tam") as THREE.BufferAttribute).needsUpdate = true;
    S.p.geometry.setDrawRange(0, m);
    (S.p.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  }

  private static readonly V = new THREE.Vector3();
  /**
   * 2026-12-16: cada punto anclado, donde está ahora su sitio del cuerpo (su malla, su copia, su punto en local), en el
   * marco del eco y un poco hacia donde salió el pulso, como al caer. Las matrices, una vez por malla y copia.
   */
  private seguir(t: Tanda): void {
    if (!t.hayAnclas) return;
    const { V } = EcoVision;
    this.root.updateWorldMatrix(true, false);
    const inv = this.root.matrixWorld.clone().invert();
    const cache = new Map<THREE.Mesh, Map<number, THREE.Matrix4>>();
    const o = t.o;
    for (let i = 0; i < t.nSeres; i++) {
      const mesh = t.ancla[i];
      if (!mesh) continue;
      const c = t.anclaI[i]!;
      let porMalla = cache.get(mesh);
      if (!porMalla) cache.set(mesh, (porMalla = new Map()));
      let M = porMalla.get(c);
      if (!M) {
        M = new THREE.Matrix4();
        if (c >= 0) M.fromArray((mesh as unknown as THREE.InstancedMesh).instanceMatrix.array as Float32Array, c * 16).premultiply(mesh.matrixWorld);
        else M.copy(mesh.matrixWorld);
        M.premultiply(inv);
        porMalla.set(c, M);
      }
      V.fromArray(t.anclaL, i * 3).applyMatrix4(M);
      const d = Math.hypot(V.x - o.x, V.y - o.y, V.z - o.z);
      const k = d > 0 ? Math.min(0.02 * d, 3) / d : 0;
      V.set(V.x - (V.x - o.x) * k, V.y - (V.y - o.y) * k, V.z - (V.z - o.z) * k).toArray(t.seres.pos, i * 3);
    }
    (t.seres.p.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  }

  /** Los colores de una tanda según la edad de su pulso; false si ya no brilla nada. */
  private pintar(t: Tanda): boolean {
    let algo = false;
    for (const [P, n] of [[t.fondo, t.nFondo], [t.seres, t.nSeres]] as const) {
      for (let i = 0; i < n; i++) {
        const k = brilloEco(t.edad, P.d[i]!, t.alcance, t.intensidad);
        if (k > 0) algo = true;
        // Su color entero (más claro si brilla más de 1) y su alfa, lo que brilla.
        const e = Math.max(1, k);
        P.col[i * 4] = Math.min(1, P.base[i * 3]! * e);
        P.col[i * 4 + 1] = Math.min(1, P.base[i * 3 + 1]! * e);
        P.col[i * 4 + 2] = Math.min(1, P.base[i * 3 + 2]! * e);
        P.col[i * 4 + 3] = Math.min(1, k);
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

const IDENTIDAD = new THREE.Matrix4();

/**
 * 2026-12-16: puntos sobre las copias de mallas instanciadas que están a `alcance` de `o` (en el mundo): cada copia con su
 * matriz (`getMatrixAt` por la de la malla); una copia escondida (escala 0) no tiene área y no da nada. Repartidos por
 * área, uno cada `paso` m (más separados si no caben en `max`); `alPaso` recibe el paso de verdad (el tamaño del punto).
 */
export function muestrearInstancias(mallas: readonly THREE.InstancedMesh[], o: THREE.Vector3, alcance: number, max: number, paso: number, alPaso: (paso: number) => void, poner: (x: number, y: number, z: number) => void): void {
  if (max <= 0) return;
  const copias: { readonly m: THREE.InstancedMesh; readonly M: THREE.Matrix4; readonly acum: Float32Array; readonly a: number }[] = [];
  let suma = 0;
  const M = new THREE.Matrix4();
  const c = new THREE.Vector3();
  for (const malla of mallas) {
    if (!malla.visible || !malla.count) continue;
    malla.updateWorldMatrix(true, false);
    const g = malla.geometry;
    const pos = g.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!pos) continue;
    const idx = g.index;
    const nt = (idx ? idx.count : pos.count) / 3;
    // Solo mallas sencillas (los bloques de los cuerpos: cajas de 12 triángulos): su área exacta por copia.
    if (nt > 64) continue;
    const arr = malla.instanceMatrix.array as Float32Array;
    const r = (g.boundingSphere ?? (g.computeBoundingSphere(), g.boundingSphere!)).radius;
    for (let i = 0; i < malla.count; i++) {
      const k = i * 16;
      // Escondida (escala 0): nada.
      if (arr[k] === 0 && arr[k + 1] === 0 && arr[k + 2] === 0) continue;
      M.fromArray(arr, k).premultiply(malla.matrixWorld);
      c.setFromMatrixPosition(M);
      if (c.distanceTo(o) - r * M.getMaxScaleOnAxis() > alcance) continue;
      const acum = new Float32Array(nt);
      let a = 0;
      for (let t = 0; t < nt; t++) {
        const [ia, ib, ic] = idx ? [idx.getX(t * 3), idx.getX(t * 3 + 1), idx.getX(t * 3 + 2)] : [t * 3, t * 3 + 1, t * 3 + 2];
        _a.fromBufferAttribute(pos, ia).applyMatrix4(M);
        _b.fromBufferAttribute(pos, ib).applyMatrix4(M).sub(_a);
        _c.fromBufferAttribute(pos, ic).applyMatrix4(M).sub(_a);
        a += _b.cross(_c).length() / 2;
        acum[t] = a;
      }
      if (a <= 0) continue;
      copias.push({ m: malla, M: M.clone(), acum, a });
      suma += a;
    }
  }
  if (!suma) return;
  const n = Math.min(max, Math.ceil(suma / (paso * paso)));
  alPaso(Math.sqrt(suma / n));
  const p = new THREE.Vector3();
  for (const q of copias) {
    // Al menos un punto por copia (un pingüino lejano se ve); el resto, por su área.
    const k = Math.max(1, Math.round((n * q.a) / suma));
    const g = q.m.geometry;
    const pos = g.getAttribute("position") as THREE.BufferAttribute;
    const idx = g.index;
    for (let j = 0; j < k; j++) {
      const r = Math.random() * q.a;
      let lo = 0;
      let hi = q.acum.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (q.acum[mid]! < r) lo = mid + 1;
        else hi = mid;
      }
      const [ia, ib, ic] = idx ? [idx.getX(lo * 3), idx.getX(lo * 3 + 1), idx.getX(lo * 3 + 2)] : [lo * 3, lo * 3 + 1, lo * 3 + 2];
      _a.fromBufferAttribute(pos, ia);
      _b.fromBufferAttribute(pos, ib);
      _c.fromBufferAttribute(pos, ic);
      let u = Math.random();
      let v = Math.random();
      if (u + v > 1) {
        u = 1 - u;
        v = 1 - v;
      }
      p.copy(_a).multiplyScalar(1 - u - v).addScaledVector(_b, u).addScaledVector(_c, v).applyMatrix4(q.M);
      poner(p.x, p.y, p.z);
    }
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

/**
 * H6: las superficies visibles de `obj` en el mundo, con su peso (su área con su escala). 2026-12-16: también cada copia
 * de sus mallas instanciadas (el cuerpo de nube del dragón son bolas instanciadas: «no he visto que se pongan luces sobre
 * el dragón»), con su matriz; las escondidas (escala 0), fuera.
 */
interface Superficie {
  readonly m: THREE.Mesh;
  readonly a: ReturnType<typeof areas>;
  readonly w: number;
  /** La matriz de una copia instanciada (en el mundo); sin ella, la de la malla (con sus huesos). */
  readonly M?: THREE.Matrix4;
  /** Su copia (en una malla instanciada). */
  readonly i?: number;
}
function superficies(obj: THREE.Object3D): Superficie[] {
  obj.updateWorldMatrix(true, true);
  const out: Superficie[] = [];
  obj.traverseVisible((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    const a = areas(m.geometry);
    if (!a.n || !a.total) return;
    const im = m as unknown as THREE.InstancedMesh;
    if (!im.isInstancedMesh) {
      const e = m.matrixWorld.getMaxScaleOnAxis();
      out.push({ m, a, w: a.total * e * e });
      return;
    }
    const arr = im.instanceMatrix.array as Float32Array;
    for (let i = 0; i < im.count; i++) {
      const M = new THREE.Matrix4().fromArray(arr, i * 16).premultiply(m.matrixWorld);
      const e = M.getMaxScaleOnAxis();
      if (e > 0) out.push({ m, a, w: a.total * e * e, M, i });
    }
  });
  return out;
}

/** H6: el área de las mallas visibles de `obj` en el mundo (con su escala), m². */
function areaDe(obj: THREE.Object3D): number {
  return superficies(obj).reduce((s, q) => s + q.w, 0);
}

/**
 * H6: `n` puntos sobre la superficie de las mallas visibles de `obj` (en el mundo), repartidos por su área (con su escala),
 * cada uno en un triángulo al azar y un punto al azar de él (su pose de ahora: `getVertexPosition` sigue huesos y morphs;
 * 2026-12-16: y sus copias instanciadas, cada una con su matriz).
 */
/** 2026-12-16: dónde cayó un punto del eco en un cuerpo: su malla, su copia (−1: no instanciada) y el punto en local. */
export interface Ancla {
  readonly m: THREE.Mesh;
  readonly i: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export function muestrearSuperficie(obj: THREE.Object3D, n: number, poner: (x: number, y: number, z: number, ancla?: Ancla) => void): void {
  const mallas = superficies(obj);
  const suma = mallas.reduce((s, q) => s + q.w, 0);
  if (!suma) return;
  const p = new THREE.Vector3();
  const tapado = bolasQueTapan(mallas);
  // Muchas copias pequeñas (las bolas de una nube): el resto de cada una se acumula, para que sumen `n` y no cero.
  let resto = 0;
  for (const { m, a, w, M, i: copia } of mallas) {
    const x = (n * w) / suma + resto;
    const k = Math.floor(x);
    resto = x - k;
    const idx = m.geometry.index;
    const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute;
    // Los que caen dentro de otra bola de la misma nube no se ven: se prueba otra vez (hasta 3 veces por punto).
    for (let j = 0, intentos = 0; j < k; j++) {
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
      if (M) {
        _a.fromBufferAttribute(pos, ia);
        _b.fromBufferAttribute(pos, ib);
        _c.fromBufferAttribute(pos, ic);
      } else {
        m.getVertexPosition(ia, _a);
        m.getVertexPosition(ib, _b);
        m.getVertexPosition(ic, _c);
      }
      let u = Math.random();
      let v = Math.random();
      if (u + v > 1) {
        u = 1 - u;
        v = 1 - v;
      }
      p.copy(_a).multiplyScalar(1 - u - v).addScaledVector(_b, u).addScaledVector(_c, v);
      // Anclado a su malla (no en una con huesos de verdad: su punto local cambia con la pose).
      const an: Ancla | undefined = (m as unknown as THREE.SkinnedMesh).isSkinnedMesh || m.morphTargetInfluences?.length ? undefined : { m, i: copia ?? -1, x: p.x, y: p.y, z: p.z };
      p.applyMatrix4(M ?? m.matrixWorld);
      if (M && copia !== undefined && tapado?.(m, copia, p) && intentos < 3 * k) {
        intentos++;
        j--;
        continue;
      }
      poner(p.x, p.y, p.z, an);
    }
  }
}

/**
 * 2026-12-16: en un cuerpo de muchas bolas instanciadas que se solapan (la nube del dragón), ¿cae un punto de la bola
 * `copia` dentro de otra bola de la misma malla? (por una rejilla de su radio mayor). Undefined si no hay tales mallas.
 */
function bolasQueTapan(mallas: readonly Superficie[]): ((m: THREE.Mesh, copia: number, p: THREE.Vector3) => boolean) | undefined {
  const porMalla = new Map<THREE.Mesh, { c: number[]; r: number[]; i: number[] }>();
  for (const q of mallas) {
    if (!q.M || q.i === undefined) continue;
    const g = q.m.geometry;
    const rs = (g.boundingSphere ?? (g.computeBoundingSphere(), g.boundingSphere!)).radius * q.M.getMaxScaleOnAxis();
    let b = porMalla.get(q.m);
    if (!b) porMalla.set(q.m, (b = { c: [], r: [], i: [] }));
    b.c.push(q.M.elements[12]!, q.M.elements[13]!, q.M.elements[14]!);
    b.r.push(rs);
    b.i.push(q.i);
  }
  const rejillas = new Map<THREE.Mesh, { lado: number; celdas: Map<string, number[]>; c: number[]; r: number[]; i: number[] }>();
  for (const [m, b] of porMalla) {
    if (b.r.length < 8) continue;
    const lado = Math.max(...b.r) * 2;
    const celdas = new Map<string, number[]>();
    for (let k = 0; k < b.r.length; k++) {
      const key = `${Math.floor(b.c[k * 3]! / lado)},${Math.floor(b.c[k * 3 + 1]! / lado)},${Math.floor(b.c[k * 3 + 2]! / lado)}`;
      const l = celdas.get(key);
      if (l) l.push(k);
      else celdas.set(key, [k]);
    }
    rejillas.set(m, { lado, celdas, ...b });
  }
  if (!rejillas.size) return undefined;
  return (m, copia, p) => {
    const R = rejillas.get(m);
    if (!R) return false;
    const cx = Math.floor(p.x / R.lado);
    const cy = Math.floor(p.y / R.lado);
    const cz = Math.floor(p.z / R.lado);
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++)
          for (const k of R.celdas.get(`${cx + dx},${cy + dy},${cz + dz}`) ?? []) {
            if (R.i[k] === copia) continue;
            const r = R.r[k]! * 0.97;
            if ((p.x - R.c[k * 3]!) ** 2 + (p.y - R.c[k * 3 + 1]!) ** 2 + (p.z - R.c[k * 3 + 2]!) ** 2 < r * r) return true;
          }
    return false;
  };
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
