import * as THREE from "three";
import { anillosEco, brilloEco, periodoPulsoS } from "@modules/magia/domain/eco";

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
}

export interface EcoFuentes {
  /** La altura del fondo en (x, z): sin ella, solo los animales. */
  readonly suelo?: (x: number, z: number) => number;
  /** Los animales de alrededor, ahora. */
  readonly seres: () => readonly EcoBlanco[];
}

const FONDO_MAX = 5200;
const POR_SER = 56;
const SERES_MAX = 80;
const CURVA_M = 10;
const C_FONDO = [0.25, 0.85, 1.0] as const;
const C_CURVA = [0.55, 1.0, 0.95] as const;
const C_SER = [0.7, 0.45, 0.16] as const;

function puntos(n: number, tamano: number, maxPx: number, tex: THREE.Texture): { p: THREE.Points; pos: Float32Array; col: Float32Array; base: Float32Array; d: Float32Array } {
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setDrawRange(0, 0);
  const m = new THREE.PointsMaterial({ size: tamano, sizeAttenuation: true, vertexColors: true, map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.maxPx = { value: maxPx };
    sh.uniforms.minPx = { value: maxPx / 4 };
    sh.vertexShader = sh.vertexShader.replace("uniform float size;", "uniform float size;\nuniform float maxPx;\nuniform float minPx;").replace("#include <fog_vertex>", "#include <fog_vertex>\n\tgl_PointSize = clamp(gl_PointSize, minPx, maxPx);");
  };
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  p.renderOrder = 6;
  return { p, pos, col, base: new Float32Array(n * 3), d: new Float32Array(n) };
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
      const t: Tanda = { fondo: puntos(FONDO_MAX, 1, 9 * dpr, this.tex), seres: puntos(SERES_MAX * POR_SER, 0.5, 7 * dpr, this.tex), nFondo: 0, nSeres: 0, edad: 1e9, alcance: 1, intensidad: 1 };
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
    if (f.suelo) {
      const poner = (x: number, y: number, z: number): void => {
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
          poner(x, y, z);
          // En las paredes (la altura sube más que la distancia entre anillos), puntos en medio: la pared se ve entera.
          const y0 = prev?.[j] ?? y;
          const paso = an.radio - prevR;
          const k = paso > 0 ? Math.min(6, Math.floor(Math.abs(y - y0) / Math.max(1, paso))) : 0;
          for (let i = 1; i <= k; i++) {
            const u = i / (k + 1);
            const r = prevR + (an.radio - prevR) * u;
            poner(o.x + Math.cos(th) * r, y0 + (y - y0) * u, o.z + Math.sin(th) * r);
          }
        }
        prev = ys;
        prevR = an.radio;
      }
    }
    t.nFondo = n;
    F.p.geometry.setDrawRange(0, n);
    (F.p.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    // Los animales: una nube de puntos sobre un elipsoide de su largo (el eco de su cuerpo).
    const S = t.seres;
    let m = 0;
    const seres = f.seres().filter((q) => Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) <= alcance).slice(0, SERES_MAX);
    for (const q of seres) {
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
        const x = q.x + lx * ca + lz * sa;
        const z = q.z - lx * sa + lz * ca;
        const y = q.y + ly;
        S.pos.set([x, y, z], m * 3);
        S.base.set(C_SER, m * 3);
        S.d[m] = Math.hypot(x - o.x, y - o.y, z - o.z);
        m++;
      }
    }
    t.nSeres = m;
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
