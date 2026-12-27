import * as THREE from "three";
import { CAMBIO, FORMA, type Forma } from "@modules/macrocosmos/data/catastrofe";
import { descomprimir } from "./centro-entrenamiento";
import { descargar, montarGlb } from "./descarga";

/**
 * THE GUARDIAN THAT IS A NATURAL CATASTROPHE, DRAWN (docs/design/catastrofe-guardian.md): its giant, of five pieces that walk and
 * strike (public/modelos/guerra/gigante-*.glb.gz, tools/blender/gigantes_catastrofe.py), and its storm, made here: wind turning
 * in a column over a skirt as wide as what it reaches, what it carries, and its two eyes inside. One changes into the other.
 */
const PARTES = ["cuerpo", "brazo-i", "brazo-d", "pierna-i", "pierna-d"] as const;
type Parte = (typeof PARTES)[number];

interface Aspecto {
  readonly claro: number;
  readonly oscuro: number;
  readonly ojos: number;
  /** What it carries, round and round: its colours, and how long for its width. */
  readonly lleva: readonly number[];
  readonly largo: number;
  /** Lightning in the dust: its grains charge each other as they rub (real: https://en.wikipedia.org/wiki/Dust_storm). */
  readonly rayos: boolean;
}
const ASPECTO: Readonly<Record<string, Aspecto>> = {
  "gigante-sabana": { claro: 0xf3d29a, oscuro: 0x7d4524, ojos: 0xfff0a0, lleva: [0x8c7466, 0xa8492a, 0xd8b65a, 0x6e4a2c], largo: 1, rayos: true },
  "gigante-polo": { claro: 0xffffff, oscuro: 0x5f97c4, ojos: 0xaef6ff, lleva: [0xffffff, 0xd8f3ff, 0x8fd0f0], largo: 2.6, rayos: false },
};

const cargas = new Map<string, Promise<Readonly<Record<Parte, THREE.Mesh>>>>();
/** Where a giant is downloaded from (who waits for it shows its progress: descarga.ts `Espera`). */
export const urlGigante = (id: string): string => `${import.meta.env.BASE_URL}modelos/guerra/${id}.glb.gz`;
/** The giant's five pieces, each at its joint; fetched once. */
export function piezasGigante(id: string): Promise<Readonly<Record<Parte, THREE.Mesh>>> {
  let c = cargas.get(id);
  if (!c) {
    c = descargar(urlGigante(id), async (datos, texturas) => {
      const { scene } = await montarGlb(await descomprimir(datos), texturas);
      return Object.fromEntries(PARTES.map((p) => {
        const m = scene.getObjectByName(p) as THREE.Mesh | undefined;
        if (!m) throw new Error(`${id}: sin ${p}`);
        return [p, m];
      })) as Record<Parte, THREE.Mesh>;
    });
    c.catch(() => cargas.delete(id));
    cargas.set(id, c);
  }
  return c;
}

/** The wind: bands of dust or snow that turn, climb and tear, thinner at the edges of each shell. */
const VIENTO = {
  vertexShader: /* glsl */ `
    varying vec2 vUv; varying float vBorde;
    void main() {
      vUv = uv;
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      vBorde = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz)));
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 claro; uniform vec3 oscuro; uniform float t; uniform float gira; uniform float opaco; uniform float llano;
    varying vec2 vUv; varying float vBorde;
    float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    // Noise that closes on itself every n cells round the column.
    float ruido(vec2 p, float n) {
      vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
      float a = mod(i.x, n); float b = mod(i.x + 1.0, n);
      return mix(mix(azar(vec2(a, i.y)), azar(vec2(b, i.y)), f.x), mix(azar(vec2(a, i.y + 1.0)), azar(vec2(b, i.y + 1.0)), f.x), f.y);
    }
    void main() {
      float x = vUv.x + vUv.y * 0.55 - t * gira;
      float r = ruido(vec2(x * 7.0, vUv.y * 5.0 - t * 0.5), 7.0) * 0.55 + ruido(vec2(x * 18.0, vUv.y * 13.0 - t * 0.9), 18.0) * 0.3 + ruido(vec2(x * 42.0, vUv.y * 24.0), 42.0) * 0.15;
      float cabos = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.62, 1.0, vUv.y));
      float a = smoothstep(0.24, 0.58, r) * cabos * mix(smoothstep(0.05, 0.6, vBorde), 1.0, llano) * opaco;
      gl_FragColor = vec4(mix(oscuro, claro, smoothstep(0.36, 0.68, r + vUv.y * 0.1)), a);
      #include <colorspace_fragment>
    }`,
} as const;

/** The storm's shells, from the core out: [foot's radius, top's radius, height, turns per second, how solid]; and its skirt over the ground. */
const CAPAS = [[2.4, 6.5, 21, 0.62, 0.95], [4.2, 10, 19, 0.44, 0.75], [7, 13.5, 14, 0.3, 0.5]] as const;
const R = FORMA.catastrofe.radioM;
const N_LLEVA = 110;
const REINTENTA_S = 4;

const embudo = (r0: number, r1: number, alto: number): THREE.BufferGeometry =>
  new THREE.LatheGeometry(Array.from({ length: 13 }, (_, i) => new THREE.Vector2(r0 + (r1 - r0) * (i / 12) ** 1.7 + 0.5 * Math.sin(i * 1.3), (i / 12) * alto)), 32);
/** From its rim in: a low swell that hugs the ground out to where its blow is felt. */
const falda = (): THREE.BufferGeometry =>
  new THREE.LatheGeometry(Array.from({ length: 9 }, (_, i) => new THREE.Vector2(R - (R - 3) * (i / 8), 0.35 + 2.6 * Math.sin((i / 8) * Math.PI * 0.8))), 40);

const geos = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, hace: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  let g = geos.get(k);
  if (!g) geos.set(k, (g = hace()));
  return g;
};

export interface EstadoCatastrofe {
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly forma: Forma;
  /** Seconds left of its change of shape. */
  readonly cambia: number;
  readonly andando: boolean;
  /** Seconds since its last blow. */
  readonly golpe: number;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const suave = (k: number): number => k * k * (3 - 2 * k);
const entre = (k: number): number => Math.min(1, Math.max(0, k));

export class CatastrofeVista {
  readonly root = new THREE.Group();
  private readonly gigante = new THREE.Group();
  private readonly tormenta = new THREE.Group();
  private piezas: Partial<Record<Parte, THREE.Mesh>> = {};
  private readonly vientos: THREE.ShaderMaterial[] = [];
  private readonly lleva: THREE.InstancedMesh;
  private readonly rayo: THREE.LineSegments | undefined;
  private t = 0;
  private paso = 0;
  private otraVez = Infinity;

  /** `mat`: what the giant wears (the war's own material, with its fog). */
  constructor(private readonly id: string, private readonly mat: THREE.Material) {
    const a = ASPECTO[id] ?? ASPECTO["gigante-sabana"]!;
    this.root.add(this.gigante, this.tormenta);
    this.gigante.rotation.order = "YXZ";
    this.trae();

    const viento = (g: THREE.BufferGeometry, gira: number, opaco: number, orden: number, llano = 0): void => {
      const m = new THREE.ShaderMaterial({
        ...VIENTO, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { claro: { value: new THREE.Color(a.claro) }, oscuro: { value: new THREE.Color(a.oscuro) }, t: { value: 0 }, gira: { value: gira }, opaco: { value: opaco }, llano: { value: llano } },
      });
      m.userData.opaco = opaco;
      this.vientos.push(m);
      const malla = new THREE.Mesh(g, m);
      malla.renderOrder = orden;
      this.tormenta.add(malla);
    };
    viento(geo("falda", falda), 0.16, 0.7, 2, 1);
    CAPAS.forEach(([r0, r1, h, gira, opaco], i) => viento(geo(`embudo${i}`, () => embudo(r0, r1, h)), gira, opaco, 3 + i));

    this.lleva = new THREE.InstancedMesh(geo("piedra", () => new THREE.IcosahedronGeometry(0.34, 0)), new THREE.MeshLambertMaterial({ flatShading: true }), N_LLEVA);
    this.lleva.frustumCulled = false;
    const c = new THREE.Color();
    for (let i = 0; i < N_LLEVA; i++) this.lleva.setColorAt(i, c.set(a.lleva[i % a.lleva.length]!));
    this.lleva.userData.largo = a.largo;
    this.tormenta.add(this.lleva);
    // Its eyes, seen through the wind: it is someone.
    const luz = new THREE.MeshBasicMaterial({ color: a.ojos, transparent: true, depthTest: false });
    for (const s of [-1, 1]) {
      const ojo = new THREE.Mesh(geo("ojo", () => new THREE.SphereGeometry(1, 10, 6)), luz);
      ojo.position.set(s * 1.7, 13.2, 4.6);
      ojo.scale.set(0.95, 0.5, 0.4);
      ojo.rotation.z = s * 0.35;
      ojo.renderOrder = 7;
      this.tormenta.add(ojo);
    }
    if (a.rayos) {
      const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(8 * 2 * 3), 3));
      this.rayo = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xfff6c8, transparent: true, depthTest: false }));
      this.rayo.frustumCulled = false;
      this.rayo.renderOrder = 6;
      this.tormenta.add(this.rayo);
    }
  }

  /** Whether its giant is here. */
  get listo(): boolean {
    return !!this.piezas.cuerpo;
  }

  /** Fetches its giant; if that fails, again in a while (meanwhile it is seen as a small storm). */
  private trae(): void {
    this.otraVez = Infinity;
    piezasGigante(this.id).then((ps) => {
      for (const p of PARTES) {
        const m = new THREE.Mesh(ps[p].geometry, this.mat);
        m.position.copy(ps[p].position);
        this.gigante.add((this.piezas[p] = m));
      }
    }, (err: unknown) => {
      console.warn("guerra:", this.id, err);
      this.otraVez = this.t + REINTENTA_S;
    });
  }

  frame(dt: number, u: EstadoCatastrofe): void {
    this.t += dt;
    if (this.t > this.otraVez) this.trae();
    this.root.position.set(u.x, 0, u.z);
    // How much of a storm it is now: while it changes, on its way from the other shape.
    const k = suave(entre(1 - u.cambia / CAMBIO.duraS));
    const es = Math.max(u.forma === "catastrofe" ? k : 1 - k, this.piezas.cuerpo ? 0 : 0.5);
    this.gigante.visible = es < 0.98;
    this.tormenta.visible = es > 0.02;
    if (this.gigante.visible) this.anda(dt, u, es);
    if (this.tormenta.visible) this.sopla(u, es);
  }

  /** The giant: its legs and arms swing against each other, its fists come down together, and it sinks into the ground as it turns to wind. */
  private anda(dt: number, u: EstadoCatastrofe, es: number): void {
    const { piezas: p, gigante: g } = this;
    if (u.andando) this.paso += dt * 5;
    const v = u.andando ? Math.sin(this.paso) : 0;
    // The blow: down in a flash, up again slowly.
    const baja = u.golpe < 0.7 ? 1 - suave(entre(u.golpe / 0.7)) : 0;
    const e = 1 - 0.9 * es;
    g.scale.set(1 + 0.25 * es, e, 1 + 0.25 * es);
    g.rotation.set(0.26 * baja, u.yaw + es * es * 7, 0.035 * v);
    g.position.y = u.andando ? Math.abs(Math.cos(this.paso)) * 0.45 - 0.3 : 0.12 * Math.sin(this.t * 1.4);
    p["pierna-i"]?.rotation.set(0.5 * v, 0, 0);
    p["pierna-d"]?.rotation.set(-0.5 * v, 0, 0);
    const respira = 0.04 * Math.sin(this.t * 1.4);
    p["brazo-i"]?.rotation.set(-0.42 * v + respira - 1.0 * baja, 0, 0.3 * baja);
    p["brazo-d"]?.rotation.set(0.42 * v + respira - 1.0 * baja, 0, -0.3 * baja);
  }

  private sopla(u: EstadoCatastrofe, es: number): void {
    // Each blow, a gust: the whole storm swells.
    const rafaga = u.golpe < 0.6 ? Math.sin(entre(u.golpe / 0.6) * Math.PI) : 0;
    const a = (0.35 + 0.65 * es) * (1 + 0.06 * rafaga);
    this.tormenta.scale.set(a, es * (1 + 0.05 * Math.sin(this.t * 1.9)) + 0.01, a);
    this.tormenta.rotation.y = u.yaw;
    // The column leans and sways.
    this.tormenta.rotation.z = 0.05 * Math.sin(this.t * 1.1);
    this.tormenta.rotation.x = (u.andando ? 0.1 : 0) + 0.04 * Math.cos(this.t * 0.9);
    for (const m of this.vientos) {
      m.uniforms.t!.value = this.t;
      m.uniforms.opaco!.value = Math.min(1, (m.userData.opaco as number) * (1 + 0.35 * rafaga)) * es;
    }
    const largo = this.lleva.userData.largo as number;
    for (let i = 0; i < N_LLEVA; i++) {
      const s = (i * 0.754878) % 1;
      const sube = (s + this.t * (0.05 + 0.06 * ((i * 0.37) % 1))) % 1;
      const abajo = i % 3 === 0;
      const r = abajo ? 6 + (R - 7) * s : 4 + 9.5 * sube ** 1.4;
      const g = i * i * 0.7321 - this.t * (abajo ? 1.5 : 3.4 - 1.6 * sube);
      _p.set(Math.sin(g) * r, abajo ? 0.8 + 2.2 * Math.abs(Math.sin(this.t * 2 + i)) : 1 + sube * 19, Math.cos(g) * r);
      const e = (0.6 + 1.1 * ((i * 0.71) % 1)) * (abajo ? 1 : Math.sin(sube * Math.PI) ** 0.5);
      this.lleva.setMatrixAt(i, _m.compose(_p, _q.setFromEuler(_e.set(largo > 1 ? 0 : this.t * 3 + i, g, 0)), _s.set(e * largo, e, e)));
    }
    this.lleva.instanceMatrix.needsUpdate = true;
    if (this.rayo) this.truena(rafaga);
  }

  /** A bolt inside the dust: now and then, and with every blow, somewhere else each time. */
  private truena(rafaga: number): void {
    const r = this.rayo!;
    const turno = Math.floor(this.t * 9);
    const azar = (i: number) => { const x = Math.sin(turno * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
    r.visible = rafaga > 0.2 || azar(99) < 0.12;
    if (!r.visible) return;
    const p = r.geometry.attributes.position as THREE.BufferAttribute;
    const g = azar(1) * 6.28;
    let x = Math.sin(g) * 5, y = 18, z = Math.cos(g) * 5;
    for (let i = 0; i < 8; i++) {
      p.setXYZ(i * 2, x, y, z);
      x += (azar(i * 3 + 2) - 0.5) * 4.5;
      z += (azar(i * 3 + 3) - 0.5) * 4.5;
      y -= 2.2;
      p.setXYZ(i * 2 + 1, x, Math.max(0.3, y), z);
    }
    p.needsUpdate = true;
  }

  dispose(): void {
    this.root.removeFromParent();
    for (const m of this.vientos) m.dispose();
    this.lleva.dispose();
    this.tormenta.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.material && !(m.material instanceof THREE.ShaderMaterial)) (m.material as THREE.Material).dispose();
    });
    this.rayo?.geometry.dispose();
  }
}
