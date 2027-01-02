import * as THREE from "three";
import { CAUCES, LAGUNAS, TERRENO_TIERRA, valle } from "@modules/earth-medium/data/earth-medium";
import { MallaTierra, agua, curso, hacia, laguna, mezcla } from "@modules/earth-medium/domain/terreno";
import { ruido, suave } from "@modules/oasis/domain/caverna";
import { detalle } from "./detalle-mundo";
import { SOL, materialSuelo } from "./nubes-abierto-luz";
import { materialAgua, sombraDelSol } from "./nubes-abierto-terreno";

/**
 * EL TERRENO DE EARTH MEDIO DIBUJADO (docs/design/earth-medium.md; lámina de Terreno v01 de Santuario-de-la-tierra): el suelo con
 * el color de cada hábitat, las lomas en capas, el río, las lagunas y las colinas de fuera. Lo que se dibuja es lo que se
 * pisa (domain/terreno.ts `MallaTierra`).
 */
/** Its haze: warm and thicker than the clouds', a humid morning. */
export const CALIMA_TIERRA = 0xd3e0dc;
export const DENSIDAD_TIERRA = 0.00033;

const c3 = (h: number): THREE.Color => new THREE.Color(h);
const HELECHAL = c3(0x7f9a3c);
const HELECHAL_CLARO = c3(0xa3b254);
const MANTILLO = c3(0x4a5a2c);
const MUSGO = c3(0x3f6329);
const HUMEDO = c3(0x5f7d3a);
const LIMO = c3(0x9a8660);
const FONDO = c3(0x4f5f4a);
const TIERRA = c3(0x86653f);
const MONTE = c3(0x2f4f2a);
const MONTE_CLARO = c3(0x4d6e38);
/** The badlands' beds: sand, ash, iron and coal, as Hell Creek's; and how thick each is, m. */
const CAPAS = [0xd8c19c, 0xab8a6c, 0xe2d2b2, 0x8b6a5c, 0xc4a17c, 0x6f5d57, 0xd2b08c].map(c3);
const CAPA_M = 2.3;
const FLORES = [c3(0xd77fa6), c3(0xf3eadf)] as const;

/** Where flowers grow thick: pink spikes (0) or white ones (1), and how much, 0–1. */
export const manchaTierra = (x: number, z: number): { readonly cual: 0 | 1; readonly k: number } => ({ cual: ruido(x / 120 + 8, z / 120 + 31) > 0.5 ? 1 : 0, k: suave(0.58, 0.74, ruido(x / 48 + 20, z / 48 + 4)) });

/** The ground's material, with the badlands' beds drawn level across their walls, by their height (`lomas`, how much of them each corner has). */
function materialTerreno(): THREE.MeshLambertMaterial {
  const m = materialSuelo();
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    s.uniforms.capas = { value: CAPAS };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float lomas; varying float vLomas;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLomas = lomas;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLomas; uniform vec3 capas[7];").replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      if (vLomas > 0.01) {
        float h = (vMundo.y + 2.2 * texture2D(trama, vMundo.xz * 0.006).r) / ${CAPA_M.toFixed(1)};
        int i = int(mod(floor(h), 7.0)); int j = int(mod(floor(h) + 1.0, 7.0));
        vec3 capa = mix(capas[i], capas[j], smoothstep(0.82, 1.0, fract(h)));
        float luz = dot(diffuseColor.rgb, vec3(0.33)) / 0.33;
        diffuseColor.rgb = mix(diffuseColor.rgb, capa * (0.55 + 0.45 * luz), vLomas);
      }`,
    );
  };
  m.customProgramCacheKey = () => "earth-medium-suelo";
  return m;
}

const q = new THREE.Color();
function color(x: number, y: number, z: number, ny: number, o: THREE.Color): THREE.Color {
  const v = ruido(x / 26, z / 26);
  const fuera = suave(1, 1.06, hacia(x, z));
  const m = mezcla(x, z);
  o.copy(HELECHAL).lerp(HELECHAL_CLARO, suave(0.3, 0.8, ruido(x / 80 + 2, z / 80)));
  o.lerp(q.copy(MANTILLO).lerp(MUSGO, v), m.bosque);
  o.lerp(q.copy(HUMEDO).lerp(MUSGO, v * 0.7), 0.85 * m.humedal);
  const flor = manchaTierra(x, z);
  o.lerp(FLORES[flor.cual], 0.34 * flor.k * Math.min(1, m.llanura + 0.4 * m.humedal));
  if (m.lomas === 0) o.lerp(TIERRA, 0.8 * suave(0.84, 0.66, ny));
  o.lerp(q.copy(MONTE).lerp(MONTE_CLARO, v), fuera);
  const w = agua(x, z, y);
  if (w !== undefined) o.copy(LIMO).lerp(FONDO, suave(0.2, 2.6, w - y));
  else {
    // The banks: silt by the water.
    const e = laguna(x, z);
    if (e.e < 1.18) o.lerp(LIMO, 0.7 * (1 - suave(1.04, 1.18, e.e)));
  }
  return o;
}

/** Two triangles to a square, the same diagonal as `MallaTierra.suelo`; `quita`, the squares that are not drawn. */
function reja(m: MallaTierra, quita?: (i: number, j: number) => boolean): THREE.BufferGeometry {
  const n = m.n;
  const pos = new Float32Array((n + 1) ** 2 * 3);
  for (let k = 0; k < (n + 1) ** 2; k++) pos.set([m.x[k]!, m.y[k]!, m.z[k]!], k * 3);
  const idx: number[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      if (quita?.(i, j)) continue;
      const k = j * (n + 1) + i;
      idx.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export interface TerrenoTierraVista {
  readonly root: THREE.Group;
  readonly malla: MallaTierra;
  /** Darkens the ground under a crown or an island: done before it is drawn the first time. */
  sombrea(x: number, z: number, r: number, k: number): void;
}
export function terrenoTierra(): TerrenoTierraVista {
  const root = new THREE.Group();
  root.name = "terreno";
  const malla = new MallaTierra();
  const g = reja(malla);
  const nor = g.attributes.normal!;
  const sol = sombraDelSol(malla);
  const total = malla.x.length;
  const col = new Float32Array(total * 3);
  const lomas = new Float32Array(total);
  const o = new THREE.Color();
  for (let k = 0; k < total; k++) {
    // (A little of the plain's green stays on their flat tops.)
    lomas[k] = mezcla(malla.x[k]!, malla.z[k]!).lomas * (1 - 0.6 * suave(0.965, 0.995, nor.getY(k)));
    color(malla.x[k]!, malla.y[k]!, malla.z[k]!, nor.getY(k), o);
    const cara = Math.max(0, nor.getX(k) * SOL.x + nor.getY(k) * SOL.y + nor.getZ(k) * SOL.z);
    const l = 1 - 0.5 * (1 - sol[k]!) * Math.min(1, cara * 1.3);
    col.set([o.r * l, o.g * l, o.b * l], k * 3);
  }
  const ac = new THREE.BufferAttribute(col, 3);
  g.setAttribute("color", ac);
  g.setAttribute("lomas", new THREE.BufferAttribute(lomas, 1));
  const suelo = new THREE.Mesh(g, materialTerreno());
  suelo.name = "suelo";
  root.add(suelo, lejos(malla), aguas());
  const n = malla.n;
  return {
    root,
    malla,
    sombrea(x, z, r, fuerza) {
      if (!detalle().sombras) return;
      const [a, b] = [(v: number) => Math.max(0, Math.ceil((v + malla.lado) / malla.paso)), (v: number) => Math.min(n, Math.floor((v + malla.lado) / malla.paso))];
      for (let j = a(z - r); j <= b(z + r); j++)
        for (let i = a(x - r); i <= b(x + r); i++) {
          const k = j * (n + 1) + i;
          const f = 1 - fuerza * (1 - suave(0.35, 1, Math.hypot(malla.x[k]! - x, malla.z[k]! - z) / r));
          for (let c = 0; c < 3; c++) col[k * 3 + c] = Math.max(0.016, col[k * 3 + c]! * f);
        }
      ac.needsUpdate = true;
    },
  };
}

/** The hills beyond, to the haze: in squares twenty times as wide, sewn to the fine ones by a curtain under their edge. */
function lejos(fina: MallaTierra): THREE.Mesh {
  const { lado } = TERRENO_TIERRA;
  const paso = 180;
  const total = Math.round(TERRENO_TIERRA.lejos / paso) * paso;
  const m = new MallaTierra(total, paso);
  const [a, b] = [(total - lado) / paso, (total + lado) / paso];
  const g = reja(m, (i, j) => i >= a && i < b && j >= a && j < b);
  const col: number[] = [];
  const o = new THREE.Color();
  for (let k = 0; k < m.x.length; k++) {
    // (Woods and clearings: what the trees of the near hills look like from here.)
    o.copy(MONTE).lerp(MONTE_CLARO, suave(0.35, 0.8, ruido(m.x[k]! / 420, m.z[k]! / 420 + 5))).multiplyScalar(0.72);
    col.push(o.r, o.g, o.b);
  }
  const pos = [...(g.attributes.position!.array as Float32Array)];
  const idx = [...g.index!.array];
  const n = fina.n;
  const orilla = [...Array(n + 1).keys()].flatMap((i) => [[i, 0], [i, n], [0, i], [n, i]] as const);
  const pares = new Map<string, number>();
  for (const [i, j] of orilla) {
    const k = j * (n + 1) + i;
    pares.set(`${i},${j}`, pos.length / 3);
    pos.push(fina.x[k]!, fina.y[k]!, fina.z[k]!, fina.x[k]!, fina.y[k]! - 60, fina.z[k]!);
    for (let c = 0; c < 2; c++) col.push(MONTE.r, MONTE.g, MONTE.b);
  }
  for (const [i, j] of orilla)
    for (const [di, dj] of [[1, 0], [0, 1]] as const) {
      if (di ? j !== 0 && j !== n : i !== 0 && i !== n) continue;
      const [p, r] = [pares.get(`${i},${j}`)!, pares.get(`${i + di},${j + dj}`)];
      if (r !== undefined) idx.push(p, r, p + 1, r, r + 1, p + 1);
    }
  const s = new THREE.BufferGeometry();
  s.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  s.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  s.setIndex(idx);
  s.computeVertexNormals();
  const o3 = new THREE.Mesh(s, materialSuelo({ caras: THREE.DoubleSide }));
  o3.name = "colinas";
  return o3;
}

/** The lagoons, a grid over each; and a ribbon along each watercourse. */
function aguas(): THREE.Mesh {
  const [pos, hondo, cae, sigue]: number[][] = [[], [], [], []];
  const idx: number[] = [];
  const pon = (x: number, y: number, z: number, h: number, sx: number, sy: number): number => {
    pos!.push(x, y, z);
    hondo!.push(h);
    cae!.push(0);
    sigue!.push(sx, sy);
    return pos!.length / 3 - 1;
  };
  const P = 8;
  // (One grid for all: two that touch share their squares, with no gap between them.)
  const fila = new Map<string, number>();
  for (const l of LAGUNAS)
    for (let i = Math.floor((l.x - l.rx * 1.3) / P); i <= (l.x + l.rx * 1.3) / P; i++)
      for (let j = Math.floor((l.z - l.rz * 1.3) / P); j <= (l.z + l.rz * 1.3) / P; j++) {
        const [x, z] = [i * P, j * P];
        const e = laguna(x, z);
        if (e.e < 1.15 && !fila.has(`${i},${j}`)) fila.set(`${i},${j}`, pon(x, e.y, z, Math.max(0, e.hondo * suave(0, 0.6, 1 - e.e)), 0, 0));
      }
  for (const k of fila.keys()) {
    const [i, j] = k.split(",").map(Number) as [number, number];
    const c = [k, `${i},${j + 1}`, `${i + 1},${j}`, `${i + 1},${j + 1}`].map((w) => fila.get(w));
    if (c.every((w) => w !== undefined)) idx.push(c[0]!, c[1]!, c[2]!, c[2]!, c[1]!, c[3]!);
  }
  for (const r of CAUCES) {
    const ps = curso(r.p).filter(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) < TERRENO_TIERRA.lado);
    let s = 1;
    let antes: number[] | undefined;
    ps.forEach(([x, z], i) => {
      const [a, b] = [ps[Math.max(0, i - 1)]!, ps[Math.min(ps.length - 1, i + 1)]!];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, nz] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      if (i) s += Math.hypot(x - ps[i - 1]![0], z - ps[i - 1]![1]);
      const fila = [-1.15, -0.6, 0, 0.6, 1.15].map((k) => pon(x + nx * r.medio * k, valle(z) - 0.4, z + nz * r.medio * k, Math.max(0.15, 3 * (1 - k * k)), k * r.medio, s));
      if (antes) for (let k = 0; k < 4; k++) idx.push(antes[k]!, fila[k]!, antes[k + 1]!, antes[k + 1]!, fila[k]!, fila[k + 1]!);
      antes = fila;
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos!, 3));
  g.setAttribute("hondo", new THREE.Float32BufferAttribute(hondo!, 1));
  g.setAttribute("cae", new THREE.Float32BufferAttribute(cae!, 1));
  g.setAttribute("curso", new THREE.Float32BufferAttribute(sigue!, 2));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, materialAgua(CALIMA_TIERRA, DENSIDAD_TIERRA));
  m.name = "agua";
  m.renderOrder = 1;
  return m;
}
