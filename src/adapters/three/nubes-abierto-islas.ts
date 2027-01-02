import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ruido, suave } from "@modules/oasis/domain/caverna";
import { DRAGON_NUBES, ISLA, ISLAS_LEJOS, MANTA_BAJO, MANTA_COLOSAL, MANTA_PROPIA, NODOS, giroDe, type Nodo } from "@modules/nubes-abierto/data/nubes-abierto";
import { anguloVuelo } from "@modules/nubes-abierto/domain/dragon";
import type { Planta } from "@modules/nubes-abierto/domain/plantado";
import { aligera } from "@modules/nubes-abierto/domain/ligero";
import { Solidos, esHoja } from "@modules/nubes-abierto/domain/solidos";
import MEDIDAS from "@modules/nubes-modelos/data/medidas.json";
import { descomprimir } from "./centro-entrenamiento";
import { descargar, montarGlb } from "./descarga";
import { CALIMA, RELOJ, azar, materialSuelo } from "./nubes-abierto-luz";
import { materialAgua, materialSalto, salto } from "./nubes-abierto-terreno";

/**
 * LAS DIEZ ISLAS Y QUIEN LAS SOSTIENE (docs/design/nubes-abierto.md «Las islas», «El comandante»): cada una con su edificio, su
 * lago que cae por el borde y, debajo, su mini Comandante del Gas, una manta con burbujas de luz que cubre toda su base; por
 * encima de todas, el colosal, un dragón de gas que da la vuelta al anillo. Mientras llega su modelo, la isla es una hecha aquí.
 */
const TAU = Math.PI * 2;
/** The banners' cloth on the plates: green, and the two that have their own. */
const ESTANDARTE: Readonly<Record<string, number>> = { maestro: 0x3a3f7d, residencias: 0xa88ae0 };
const VERDE_ESTANDARTE = 0x1f5a3c;

// ── An island made here ─────────────────────────────────────────────────────────────────────────────────────────────
/** Its edge in a direction, as a part of its radius. */
const borde = (a: number, s: number): number => 0.9 + 0.06 * Math.sin(3 * a + s) + 0.04 * Math.sin(7 * a + s * 2.3);
/** Its ground, flat in the middle (where the building stands), with the lake's bowl and a low rim of grass. */
function sueloIsla(x: number, z: number, e: number): number {
  const d = Math.hypot(x - ISLA.lago.x, z - ISLA.lago.z) / ISLA.lago.r;
  const loma = (1.6 * ruido(x / 21 + 9, z / 21) + 0.9) * suave(0.55, 0.8, e) * suave(1, 1.35, d);
  return loma - 2.6 * suave(1.06, 0.55, d) - 1.4 * suave(0.95, 1, e);
}
interface HechaAqui {
  readonly cuerpo: THREE.BufferGeometry;
}
function isla(semilla: number, conLago: boolean, jardin = false): HechaAqui {
  const [L, R, A] = [72, 16, 16];
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const c = new THREE.Color();
  const [hierba, seca, tierra, roca, oscura, arena] = [0x5f9a34, 0x8fb04a, 0x9a7350, 0xc0a58c, 0x84706a, 0xb9a983].map((h) => new THREE.Color(h)) as [THREE.Color, THREE.Color, THREE.Color, THREE.Color, THREE.Color, THREE.Color];
  const fila = (k: number, arriba: boolean): void => {
    for (let i = 0; i < L; i++) {
      const a = (i / L) * TAU;
      const r0 = borde(a, semilla) * ISLA.r;
      if (arriba) {
        const e = k / R;
        const [x, z] = [Math.cos(a) * r0 * e, Math.sin(a) * r0 * e];
        // (The garden round an open building: flat as far as its rooms reach.)
        pos.push(x, jardin ? 2.2 * (0.4 + ruido(x / 17 + 9, z / 17)) * suave(0.66, 0.86, e) - 1.4 * suave(0.95, 1, e) : conLago ? sueloIsla(x, z, e) : 7 * (1 - e * e) * ruido(x / 24 + semilla, z / 24), z);
        const d = conLago ? Math.hypot(x - ISLA.lago.x, z - ISLA.lago.z) / ISLA.lago.r : 9;
        c.copy(hierba).lerp(seca, ruido(x / 13, z / 13 + semilla)).lerp(arena, suave(1.14, 0.98, d));
      } else {
        // The rock under it, hanging in points.
        const t = k / A;
        const e = (1 - t) ** 0.72;
        const puas = 0.5 + 0.7 * ruido(Math.cos(a) * 3.1 + semilla + 9, Math.sin(a) * 3.1 + t * 2);
        const [x, z] = [Math.cos(a) * r0 * e * (1 - 0.1 * puas * Math.sin(t * 3)), Math.sin(a) * r0 * e * (1 - 0.1 * puas * Math.sin(t * 3))];
        pos.push(x, -1.4 - ISLA.hondo * t ** 0.85 * (t > 0.97 ? 1 : puas), z);
        c.copy(t < 0.12 ? tierra : roca).lerp(oscura, suave(0.1, 1, t) * 0.8 + 0.3 * ruido(a * 9, t * 11));
      }
      col.push(c.r, c.g, c.b);
    }
  };
  for (let k = 0; k <= R; k++) fila(k, true);
  for (let k = 1; k <= A; k++) fila(k, false);
  for (let k = 0; k < R + A; k++) for (let i = 0; i < L; i++) {
    const [p, q] = [k * L + i, k * L + ((i + 1) % L)];
    idx.push(p, q, p + L, q, q + L, p + L);
  }
  const cuerpo = new THREE.BufferGeometry();
  cuerpo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  cuerpo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  cuerpo.setIndex(idx);
  cuerpo.computeVertexNormals();
  return { cuerpo };
}

/** What grows on the islands far off, round their edge. */
export function plantasDeIslas(): readonly Planta[] {
  const out: Planta[] = [];
  const pon = (i: number, semilla: number, k: number, lado: number, en: (x: number, z: number, e: number) => { readonly x: number; readonly y: number; readonly z: number } | undefined): void => {
    const a = k * 2.39996 + i;
    const e = 0.62 + 0.3 * azar(k, i + 70);
    const r = borde(a, semilla) * lado * e;
    const p = en(Math.cos(a) * r, Math.sin(a) * r, e);
    const q = azar(k, i + 80);
    const porte = q < 0.3 ? "helecho" : q < 0.5 ? "flor" : "mata";
    if (p) out.push({ porte, ...p, t: (porte === "mata" ? 2.2 : 9) * (0.8 + 0.6 * azar(k, i + 90)) * (lado / ISLA.r), k: azar(k, i) });
  };
  ISLAS_LEJOS.forEach((l, i) => {
    for (let k = 0; k < 46; k++) pon(i + 20, i * 2.7 + 40, k, l.r, (x, z) => ({ x: l.x + x, y: l.y, z: l.z + z }));
  });
  return out;
}

/** A round sheet of still water, as the shared water's material wants it. */
function disco(r: number): THREE.BufferGeometry {
  const g = new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2);
  const n = g.attributes.position!.count;
  g.setAttribute("hondo", new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => (i ? 0.3 : 2.4)), 1));
  g.setAttribute("cae", new THREE.Float32BufferAttribute(new Float32Array(n), 1));
  g.setAttribute("curso", new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
  return g;
}

// ── The Commander of Gas ────────────────────────────────────────────────────────────────────────────────────────────
/** Its gas: the model's colours, clear in the middle and lit along its edges; its wings beat, the more the further out. */
function materialGas(semiancho: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { t: RELOJ, calima: { value: new THREE.Color(CALIMA) }, semiancho: { value: semiancho } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexColors: true,
    vertexShader: `uniform float t; uniform float semiancho; varying vec3 vN; varying vec3 vV; varying vec3 vK; varying float vD;
      void main(){
        vec3 p = position; float ala = abs(p.x) / semiancho; float fase = instanceMatrix[3].x * 0.01 + instanceMatrix[3].z * 0.013;
        // (The bigger, the slower it beats.)
        float ritmo = 0.25 + 60.0 / (semiancho * length(instanceMatrix[0].xyz));
        p.y += semiancho * (0.13 * ala * ala * sin(t * ritmo + fase - ala * 1.4) + 0.02 * sin(t * 0.5 + fase + p.z * 4.5 / semiancho));
        vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0); vK = color.rgb;
        vN = normalize(mat3(instanceMatrix) * normal); vV = cameraPosition - w.xyz; vD = length(vV);
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 calima; varying vec3 vN; varying vec3 vV; varying vec3 vK; varying float vD;
      void main(){
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.7);
        vec3 k = mix(vK, vec3(0.93, 0.96, 1.0), 0.6 * f);
        k = mix(k, calima, 0.5 * smoothstep(900.0, 4200.0, vD));
        gl_FragColor = vec4(k, 0.62 + 0.33 * f);
        #include <colorspace_fragment>
      }`,
  });
}

/** The colossal dragon: its body bent along its way round the islands (domain/dragon.ts), swaying the more the nearer its tail. */
function materialDragon(gasa: boolean): THREE.ShaderMaterial {
  const D = DRAGON_NUBES;
  const f = (v: number): string => v.toFixed(4);
  return new THREE.ShaderMaterial({
    uniforms: { t: RELOJ, calima: { value: new THREE.Color(CALIMA) }, origen: { value: 0 } },
    transparent: true,
    depthWrite: !gasa,
    side: THREE.DoubleSide,
    vertexColors: true,
    vertexShader: `uniform float t; uniform float origen; varying vec3 vN; varying vec3 vV; varying vec3 vK; varying float vD;
      void main(){
        vec3 p = position; float cola = smoothstep(90.0, -170.0, p.x);
        p.y += cola * 9.0 * sin(t * 0.42 + p.x * 0.036); p.z += cola * 13.0 * sin(t * 0.31 + p.x * 0.028 + 1.0);
        float a = origen + p.x * ${f(D.k)} / ${f(D.r)};
        vec3 T = vec3(-sin(a), 0.0, cos(a)), R = vec3(cos(a), 0.0, sin(a));
        vec3 w = R * (${f(D.r)} - p.z * ${f(D.k)}); w.y = ${f(D.y)} + ${f(D.sube)} * sin(a * ${f(D.ondas)}) + p.y * ${f(D.k)};
        vK = color.rgb; vN = normalize(T * normal.x + vec3(0.0, normal.y, 0.0) - R * normal.z); vV = cameraPosition - w; vD = length(vV);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `uniform vec3 calima; varying vec3 vN; varying vec3 vV; varying vec3 vK; varying float vD;
      void main(){
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.7);
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        vec3 k = mix(vK * mix(vec3(0.6, 0.58, 0.8), vec3(1.04, 1.02, 1.0), 0.5 + 0.5 * n.y), vec3(0.97, 0.97, 1.0), 0.4 * f);
        k = mix(k, calima, 0.45 * smoothstep(900.0, 4200.0, vD));
        gl_FragColor = vec4(k, ${gasa ? "0.1 + 0.28 * f" : "0.72 + 0.26 * f"});
        #include <colorspace_fragment>
      }`,
  });
}

/** Wisps rising from each manta to its island: what holds it up (the arrows of the plates). */
function alientos(): THREE.Points {
  const pos: number[] = [];
  const dato: number[] = [];
  for (const [i, n] of NODOS.entries())
    for (let k = 0; k < 46; k++) {
      const a = azar(k, i) * TAU;
      const r = ISLA.r * (0.8 + 0.35 * azar(k, i + 20));
      pos.push(n.x + Math.cos(a) * r, n.y - MANTA_BAJO - 6, n.z + Math.sin(a) * r);
      dato.push(azar(k, i + 40), 26 + 20 * azar(k, i + 60));
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("dato", new THREE.Float32BufferAttribute(dato, 2));
  const m = new THREE.ShaderMaterial({
    uniforms: { t: RELOJ },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec2 dato; uniform float t; varying float vO; void main(){ float k = fract(t * 0.07 + dato.x); vec3 p = position; p.y += dato.y * k; vO = sin(k * 3.1416); vec4 v = modelViewMatrix * vec4(p, 1.0); gl_PointSize = clamp(5200.0 / -v.z, 2.0, 90.0); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying float vO; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(0.94, 0.96, 1.0, 0.3 * vO * (1.0 - r) * (1.0 - r)); }`,
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  p.renderOrder = 4;
  p.name = "alientos";
  return p;
}

// ── The buildings' models ───────────────────────────────────────────────────────────────────────────────────────────
type Mallas = ReadonlyMap<string, THREE.BufferGeometry>;
export async function mallas(nombre: string, carpeta = "nubes"): Promise<Mallas> {
  return descargar(`${import.meta.env.BASE_URL}modelos/${carpeta}/${nombre}.glb.gz`, async (datos, texturas) => {
    const { scene } = await montarGlb(await descomprimir(datos), texturas);
    const ms = new Map<string, THREE.BufferGeometry>();
    scene.traverse((o) => void ((o as THREE.Mesh).isMesh && ms.set(o.name, (o as THREE.Mesh).geometry)));
    if (!ms.has(nombre)) throw new Error(`${nombre}: sin malla`);
    return ms;
  });
}
/** What an island's model is painted with: its solid parts, its glass and its mini. */
export interface PinturaIsla {
  readonly liso: THREE.Material;
  readonly vidrio: THREE.Material;
  readonly mini: THREE.Material;
}
/** An island in its model (`<nombre>`, `-vidrio`, `-mini`, `-tela`): near, whole; far, light. */
export function visteIsla(w: IslaVista, ms: Mallas, nombre: string, p: PinturaIsla, tela: number, radio: readonly [number, number], lago: Lago): void {
  const cuerpo = ms.get(nombre)!;
  const cerca = new THREE.Group();
  cerca.add(new THREE.Mesh(cuerpo, p.liso));
  for (const [cual, m, orden] of [["vidrio", p.vidrio, 2], ["mini", p.mini, 3], ["tela", new THREE.MeshLambertMaterial({ color: tela, side: THREE.DoubleSide }), 0]] as const) {
    const g = ms.get(`${nombre}-${cual}`);
    if (!g) continue;
    const o = new THREE.Mesh(g, m);
    o.renderOrder = orden;
    o.name = cual;
    cerca.add(o);
  }
  const lejos = new THREE.Group();
  lejos.add(new THREE.Mesh(deLejos(cuerpo), p.liso));
  const mini = ms.get(`${nombre}-mini`);
  if (mini) lejos.add(new THREE.Mesh(mini, p.mini));
  const lod = new THREE.LOD();
  lod.addLevel(cerca, 0).addLevel(lejos, LEJOS_M, 0.06);
  w.root.clear();
  w.root.add(lod);
  const glass = ms.get(`${nombre}-vidrio`);
  w.viste(glass ? [cuerpo, glass] : [cuerpo], radio, lago);
}
/** From how far an island is drawn light, m, and its cells. */
const LEJOS_M = 420;
const CELDA_LEJOS = 2.6;
export function deLejos(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const c = g.attributes.color!;
  const rgb = new Float32Array(c.count * 3);
  for (let i = 0; i < c.count; i++) rgb.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3);
  const l = aligera(g.attributes.position!.array, rgb, g.index?.array ?? Uint32Array.from({ length: c.count }, (_, i) => i), CELDA_LEJOS);
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", new THREE.BufferAttribute(l.pos, 3));
  o.setAttribute("color", new THREE.BufferAttribute(l.color, 3));
  o.setIndex(new THREE.BufferAttribute(l.indice, 1));
  return o;
}

// ── All of them ─────────────────────────────────────────────────────────────────────────────────────────────────────
export interface Lago {
  readonly x: number;
  readonly z: number;
  readonly rx: number;
  readonly rz: number;
  readonly y: number;
  /** Turned, rad (the pool of a room). */
  readonly a?: number;
}
/** A point in a lake's own axes, 1 at its edge. */
export const enElLago = (l: Lago, p: { readonly x: number; readonly z: number }): number => {
  const [c, s, x, z] = [Math.cos(l.a ?? 0), Math.sin(l.a ?? 0), p.x - l.x, p.z - l.z];
  return Math.hypot((x * c - z * s) / l.rx, (x * s + z * c) / l.rz);
};
export class IslaVista {
  readonly root = new THREE.Group();
  /** How far anything of it reaches from its middle, m. */
  r: number = ISLA.r;
  /** Half axes of its ground, m. */
  tierra: { readonly rx: number; readonly rz: number } = { rx: 74, rz: 57 };
  lago: Lago = { x: ISLA.lago.x, z: ISLA.lago.z, rx: ISLA.lago.r, rz: ISLA.lago.r, y: -0.35 };
  /** Its model is in its place. */
  lista = false;
  private readonly cos: number;
  private readonly sen: number;
  private hecho: Solidos | undefined;
  constructor(
    readonly nodo: Nodo,
    private partes: readonly THREE.BufferGeometry[],
  ) {
    const g = giroDe(nodo);
    [this.cos, this.sen] = [Math.cos(g), Math.sin(g)];
    this.root.name = `isla-${nodo.id}`;
    this.root.position.set(nodo.x, nodo.y, nodo.z);
    this.root.rotation.y = g;
  }
  /** A point of the world in its own metres, and back. */
  dentro(x: number, z: number): { readonly x: number; readonly z: number } {
    const [a, b] = [x - this.nodo.x, z - this.nodo.z];
    return { x: a * this.cos - b * this.sen, z: a * this.sen + b * this.cos };
  }
  fuera(x: number, z: number): { readonly x: number; readonly z: number } {
    return { x: this.nodo.x + x * this.cos + z * this.sen, z: this.nodo.z - x * this.sen + z * this.cos };
  }
  /** What is walked on, worked out the first time she comes near. */
  get solidos(): Solidos {
    return (this.hecho ??= new Solidos(esquinas(this.partes), undefined, this.r));
  }
  /** Its model in place of what was made here. */
  viste(partes: readonly THREE.BufferGeometry[], [rx, rz]: readonly [number, number], lago: Lago): void {
    this.partes = partes;
    this.hecho = undefined;
    [this.r, this.lago, this.lista] = [Math.max(rx, rz) + 12, lago, true];
    this.tierra = { rx: rx - 6, rz: rz - 5 };
  }

  // ── Its building, open (docs/design/nubes-abierto.md «Los interiores») ──
  private cerrada: { readonly hijos: readonly THREE.Object3D[]; readonly hecho: Solidos; readonly lago: Lago; readonly tierra: IslaVista["tierra"] } | undefined;
  /** Its rooms are in the place of its building. */
  get abierta(): boolean {
    return this.cerrada !== undefined;
  }
  /** Its rooms and their garden (`tierra`: half axes of its ground) in the place of its building: everything that asks the island what is walked on gets theirs. */
  abre({ root: sala, solidos, tierra }: SalasVista, lago: Lago): void {
    this.cierra();
    this.cerrada = { hijos: [...this.root.children], hecho: this.solidos, lago: this.lago, tierra: this.tierra };
    this.root.clear();
    this.root.add(sala);
    [this.hecho, this.lago, this.tierra] = [solidos, lago, tierra];
  }
  cierra(): void {
    const c = this.cerrada;
    if (!c) return;
    this.cerrada = undefined;
    this.root.clear();
    this.root.add(...c.hijos);
    [this.hecho, this.lago, this.tierra] = [c.hecho, c.lago, c.tierra];
  }
  /** What is walked on of its building, open or not. */
  get solidosFuera(): Solidos {
    return this.cerrada?.hecho ?? this.solidos;
  }
}
export interface IslasVista {
  readonly root: THREE.Group;
  readonly islas: readonly IslaVista[];
  /** The island whose column a point is in, if any. */
  en(x: number, z: number): IslaVista | undefined;
  /** Told as an island puts its model on (she may be standing there). */
  alVestir?: (w: IslaVista) => void;
  /** When every model has come (or failed: `fallos`). */
  readonly listo: Promise<void>;
  readonly fallos: string[];
}

/** The corners of what is solid in some meshes (not their leaves, unless asked), three to a triangle. */
function esquinas(gs: readonly THREE.BufferGeometry[], hojas = false): Float32Array {
  const out = new Float32Array(gs.reduce((a, g) => a + (g.index?.count ?? g.attributes.position!.count), 0) * 3);
  let k = 0;
  for (const g of gs) {
    const [p, c, x] = [g.attributes.position!, g.attributes.color!, g.index];
    for (let t = 0, n = x?.count ?? p.count; t < n; t += 3) {
      const a = x ? x.getX(t) : t;
      if (!hojas && esHoja(c.getX(a), c.getY(a), c.getZ(a), p.getY(a))) continue;
      for (let j = 0; j < 3; j++) {
        const i = x ? x.getX(t + j) : t + j;
        out[k++] = p.getX(i);
        out[k++] = p.getY(i);
        out[k++] = p.getZ(i);
      }
    }
  }
  return out.subarray(0, k);
}

/** The rooms' floor over their island's ground, m: one step up. */
export const SALAS_SUBE_M = 0.35;
/** The rooms of a building, in the island's own metres, with the garden they stand in; `suelta` frees them. */
export interface SalasVista {
  readonly root: THREE.Group;
  readonly solidos: Solidos;
  /** Half axes of the garden's ground, m. */
  readonly tierra: { readonly rx: number; readonly rz: number };
  suelta(): void;
}
/** What a building's rooms stand in: its garden, its paint and how far its ground goes; and its banners' cloth. */
export interface JardinSalas {
  jardin(): THREE.BufferGeometry;
  material(): THREE.Material;
  readonly tierra: SalasVista["tierra"];
  readonly tela: number;
}
/** (The garden, within the narrowest of its edge.) */
export const salasDe = (id: string, radio: number): Promise<SalasVista> =>
  salasEn(id, "nubes", radio, {
    jardin: () => isla(NODOS.findIndex((n) => n.id === id) * 1.9 + 1, true, true).cuerpo,
    material: materialSuelo,
    tierra: { rx: ISLA.r * 0.78, rz: ISLA.r * 0.78 },
    tela: ESTANDARTE[id] ?? VERDE_ESTANDARTE,
  });
export async function salasEn(id: string, carpeta: string, radio: number, j: JardinSalas): Promise<SalasVista> {
  const nombre = `sala-${id}`;
  const ms = await mallas(nombre, carpeta);
  const root = new THREE.Group();
  root.name = nombre;
  const jardin = j.jardin();
  const mats = {
    "": new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true }),
    "-mini": new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    "-tela": new THREE.MeshLambertMaterial({ color: j.tela, side: THREE.DoubleSide }),
    "-vidrio": new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.24, depthWrite: false }),
  };
  root.add(new THREE.Mesh(jardin, j.material()));
  const duros: THREE.BufferGeometry[] = [jardin];
  for (const [cual, m] of Object.entries(mats)) {
    const g = ms.get(nombre + cual)?.translate(0, SALAS_SUBE_M, 0);
    if (!g) continue;
    const o = new THREE.Mesh(g, m);
    o.renderOrder = cual === "-vidrio" ? 2 : 0;
    root.add(o);
    if (cual === "" || cual === "-vidrio") duros.push(g);
  }
  return {
    root,
    solidos: new Solidos(esquinas(duros, true), undefined, radio, 0.5),
    tierra: j.tierra,
    suelta: () => root.traverse((o) => {
      if (o instanceof THREE.Sprite) o.material.map?.dispose();
      else if (o instanceof THREE.Mesh) o.geometry.dispose();
      else return;
      (o.material as THREE.Material).dispose();
    }),
  };
}

export function islasNubes(): IslasVista {
  const root = new THREE.Group();
  root.name = "islas";
  const suelo = materialSuelo();
  const liso = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
  const vidrio = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.24, depthWrite: false });
  const deAgua = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false });

  const islas = NODOS.map((n, i): IslaVista => {
    const { cuerpo } = isla(i * 1.9 + 1, true);
    const partes = [cuerpo];
    const w = new IslaVista(n, partes);
    w.root.add(new THREE.Mesh(cuerpo, suelo));
    const lago = new THREE.Mesh(disco(ISLA.lago.r * 1.02), materialAgua());
    lago.position.set(ISLA.lago.x, w.lago.y, ISLA.lago.z);
    lago.renderOrder = 1;
    w.root.add(lago);
    // Its lake spills over the nearest edge.
    const a = Math.atan2(ISLA.lago.z, ISLA.lago.x);
    const r = borde(a, i * 1.9 + 1) * ISLA.r;
    const cae = new THREE.Mesh(salto(Math.cos(a) * (r - 1), -0.9, Math.sin(a) * (r - 1), a, 6, 170), materialSalto());
    cae.renderOrder = 3;
    w.root.add(cae);
    root.add(w.root);
    return w;
  });

  /** An island in its model. */
  async function viste(w: IslaVista, hecha: () => void): Promise<void> {
    const nombre = `nubes-${w.nodo.id}`;
    const M = MEDIDAS.islas[w.nodo.id as keyof typeof MEDIDAS.islas];
    const [x, z, rx, rz] = M.lago as [number, number, number, number];
    visteIsla(w, await mallas(nombre), nombre, { liso, vidrio, mini: deAgua }, ESTANDARTE[w.nodo.id] ?? VERDE_ESTANDARTE, M.radioM as [number, number], { x, z, rx, rz, y: 0 });
    hecha();
  }

  // Far off, those with nobody.
  const lejos = mergeGeometries(ISLAS_LEJOS.map((l, i) => isla(i * 2.7 + 40, false).cuerpo.scale(l.r / ISLA.r, l.r / ISLA.r, l.r / ISLA.r).translate(l.x, l.y, l.z)))!;
  root.add(new THREE.Mesh(lejos, suelo), alientos());

  const fallos: string[] = [];
  const vista: { -readonly [K in keyof IslasVista]: IslasVista[K] } = { root, islas, en: (x, z) => islas.find((w) => Math.hypot(x - w.nodo.x, z - w.nodo.z) < w.r + 1), listo: Promise.resolve(), fallos };
  const sin = (que: string) => (e: unknown): void => void (fallos.push(que), console.warn(`nubes: ${que}`, e));
  /** The dragon, over everything: its body with its bubbles, and then the gauze round it, clear. */
  async function dragon(): Promise<void> {
    for (const [nombre, g] of await mallas("nubes-dragon")) {
      const gasa = nombre.endsWith("vidrio");
      const mat = materialDragon(gasa);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = false;
      m.renderOrder = gasa ? 8 : 7;
      m.name = nombre;
      m.onBeforeRender = () => void (mat.uniforms.origen!.value = anguloVuelo(RELOJ.value) % TAU);
      root.add(m);
    }
  }
  /** The mantas: one under each island, its back against its rock. */
  async function mantas(nombre: string, puestos: readonly THREE.Matrix4[]): Promise<void> {
    const g = (await mallas(nombre)).get(nombre)!;
    g.computeVertexNormals();
    g.computeBoundingBox();
    const m = new THREE.InstancedMesh(g, materialGas(g.boundingBox!.max.x), puestos.length);
    puestos.forEach((p, i) => m.setMatrixAt(i, p));
    m.frustumCulled = false;
    // (After the clouds: it writes no depth, and those behind it would be drawn over it.)
    m.renderOrder = 6;
    m.name = nombre;
    root.add(m);
  }
  const puesto = (x: number, y: number, z: number, giro: number, k: number): THREE.Matrix4 => new THREE.Matrix4().makeRotationY(giro).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);
  vista.listo = (async () => {
    await Promise.all([
      mantas("nubes-manta-gas", [puesto(MANTA_COLOSAL.x, MANTA_COLOSAL.y, MANTA_COLOSAL.z, 0.7, MANTA_COLOSAL.k), ...NODOS.map((n) => {
        const [g, p] = [giroDe(n), MANTA_PROPIA[n.id] ?? { sube: 0, delante: 0 }];
        return puesto(n.x + Math.sin(g) * p.delante, n.y - MANTA_BAJO + p.sube, n.z + Math.cos(g) * p.delante, g, 1);
      })]).catch(sin("las mantas")),
      dragon().catch(sin("el Comandante colosal")),
    ]);
    // One after another: a phone unpacks each in a breath.
    for (const w of islas) if (!w.lista) await viste(w, () => vista.alVestir?.(w)).catch(sin(w.nodo.nombre));
  })();

  return vista;
}
