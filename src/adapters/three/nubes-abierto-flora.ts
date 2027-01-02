import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Plantada, Porte } from "@modules/nubes-abierto/domain/plantado";
import { CALVERO } from "@modules/nubes-abierto/data/nubes-abierto";
import { agua, mezcla, orilla, type Malla } from "@modules/nubes-abierto/domain/terreno";
import { detalle } from "./detalle-mundo";
import { conFundido } from "./fundido";
import { RELOJ, azar, materialSuelo, pintada } from "./nubes-abierto-luz";
import { manchaDeFlor } from "./nubes-abierto-terreno";

/**
 * LO QUE CRECE EN LAS NUBES (docs/design/nubes-abierto.md; los hábitats de la lámina de Terreno v01): las plantas de la lámina «Santuario de las nubes»
 * (Berón 2027-01-01): helechos arbóreos y bajos, sus brotes enrollados, colas de caballo, torres de la ciénaga y piñas de la
 * pradera; y los árboles en flor de las islas, rocas, cristales violetas, lotos y, alrededor de quien camina, la hierba con sus
 * flores. Cada porte, una malla instanciada: tronco y hojas juntos, las hojas recortadas de una textura pintada aquí.
 */
const TAU = Math.PI * 2;
export type V = readonly [number, number, number];

/** The leaves' sheet, five pictures of 256: leaves, blossoms, hanging vines, a frond and plain bark (its colour comes from the corners). */
let hojas: THREE.CanvasTexture | undefined;
const texHojas = (): THREE.CanvasTexture =>
  (hojas ??= pintada(1280, 256, (g) => {
    const hoja = (x: number, y: number, a: number, l: number, w: number, c: string): void => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(l * 0.45, -w, l, 0);
      g.quadraticCurveTo(l * 0.45, w, 0, 0);
      g.fill();
      g.restore();
    };
    for (let i = 0; i < 420; i++) {
      const a = azar(i, 1) * TAU;
      const r = Math.sqrt(azar(i, 2)) * 96;
      const v = Math.floor(135 + 110 * azar(i, 3) * (i / 420) + 10);
      hoja(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, a + (azar(i, 4) - 0.5) * 2, 18 + 12 * azar(i, 5), 5 + 3 * azar(i, 6), `rgb(${v},${v},${v})`);
    }
    for (let i = 0; i < 300; i++) {
      const a = azar(i, 11) * TAU;
      const r = Math.sqrt(azar(i, 12)) * 100;
      const v = Math.floor(170 + 85 * azar(i, 13));
      g.fillStyle = `rgb(${v},${v},${v})`;
      for (let p = 0; p < 5; p++) {
        g.beginPath();
        g.arc(384 + Math.cos(a) * r + Math.cos((p / 5) * TAU) * 5, 128 + Math.sin(a) * r + Math.sin((p / 5) * TAU) * 5, 4.4, 0, TAU);
        g.fill();
      }
    }
    for (let i = 0; i < 11; i++) {
      const x = 524 + i * 23;
      const fin = 110 + 140 * azar(i, 21);
      for (let y = 0; y < fin; y += 7) {
        const v = Math.floor(150 + 90 * azar(i, y));
        hoja(x + 5 * Math.sin(y * 0.05 + i), y, 1.57 + (y % 2 ? 0.9 : -0.9), 14, 4, `rgb(${v},${v},${v})`);
      }
    }
    g.fillStyle = "#fff";
    g.fillRect(1024, 0, 256, 256);
    // The frond, its foot below: pinnae in pairs, shorter at both ends.
    for (let i = 0; i < 24; i++) {
      const s = i / 23;
      const l = 122 * Math.min(1, 0.4 + s * 3) * (1 - s ** 2.2) + 5;
      const v = Math.floor(170 + 70 * azar(i, 31));
      for (const k of [-1, 1]) {
        const a = -Math.PI / 2 + k * (1.3 - 0.5 * s);
        const c = `rgb(${v},${v},${v})`;
        hoja(896, 250 - s * 244, a, l, 4, c);
        // (Each pinna, a little frond itself.)
        for (let j = 1; j < l / 9; j++) {
          const [x, y] = [896 + Math.cos(a) * j * 9, 250 - s * 244 + Math.sin(a) * j * 9];
          const h = 10.5 * (1 - (j * 9) / l) + 3.5;
          for (const o of [-1, 1]) hoja(x, y, a + o * 0.95, h, 5, c);
        }
      }
    }
    g.fillStyle = "#8f8f78";
    g.fillRect(893, 8, 6, 248);
  }));
export const CUADRO = { hoja: 0, flor: 1, liana: 2, fronda: 3 } as const;
/** How many pictures the sheet has, and where its plain one is. */
const CUADROS = 5;
const LISO_U = 0.9;

/** Leaves: cut out of their sheet, lit as the round crown they make, swaying at the tips. */
export function materialHojas(): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: texHojas(), alphaTest: 0.42, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.t = RELOJ;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float t;").replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      { float f = (1.0 - step(0.8, uv.x)) * 0.012; vec4 o = instanceMatrix[3]; float w = t * 1.3 + o.x * 0.07 + o.z * 0.05 + position.y * 3.0;
        transformed.x += sin(w) * f; transformed.z += cos(w * 0.8 + position.x * 5.0) * f; }`,
    );
    // Both faces of a leaf take the light of the side of the crown they are on.
    s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;");
  };
  m.customProgramCacheKey = () => "nubes-hojas";
  return m;
}

/** A trunk or bough through points, all its corners on the plain picture. */
export function palo(ps: readonly V[], r0: number, r1: number, color: number, lados = 6): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(ps.map((p) => new THREE.Vector3(...p)));
  const n = ps.length + 1;
  const g0 = new THREE.TubeGeometry(c, n, 1, lados, false);
  const p = g0.attributes.position as THREE.BufferAttribute;
  const [q, o] = [new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, o);
    const r = r0 + (r1 - r0) * (i / n) ** 0.6;
    for (let j = 0; j <= lados; j++) {
      const k = i * (lados + 1) + j;
      q.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o);
      p.setXYZ(k, q.x, q.y, q.z);
    }
  }
  const g = g0.toNonIndexed();
  const k = g.attributes.position!.count;
  g.setAttribute("uv", new THREE.Float32BufferAttribute(Array.from({ length: k * 2 }, (_, i) => (i % 2 ? 0.5 : LISO_U)), 2));
  const q3 = new THREE.Color(color);
  g.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: k }, () => [q3.r, q3.g, q3.b]).flat(), 3));
  return g;
}

/** Cards of leaves: each at `en`, `w` wide, turned towards `n`, with the light of `luz` (the crown's middle is darker). */
export function carta(en: V, n: V, w: number, h: number, cuadro: number, color: THREE.Color, giro: number): { p: number[]; n: number[]; u: number[]; c: number[] } {
  const N = new THREE.Vector3(...n).normalize();
  const a = new THREE.Vector3(0, 1, 0).cross(N);
  if (a.lengthSq() < 0.01) a.set(1, 0, 0);
  a.normalize().applyAxisAngle(N, giro);
  const b = new THREE.Vector3().crossVectors(N, a);
  const e = ([x, y]: readonly [number, number]): number[] => [en[0] + a.x * x * w + b.x * y * h, en[1] + a.y * x * w + b.y * y * h, en[2] + a.z * x * w + b.z * y * h];
  const q = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const;
  return {
    p: q.flatMap(e),
    n: q.flatMap(() => [n[0], n[1], n[2]]),
    u: q.flatMap(([x, y]) => [(cuadro + 0.5 + x * 0.98) / CUADROS, 0.5 + y * 0.98]),
    c: q.flatMap(() => [color.r, color.g, color.b]),
  };
}
export function cartas(cs: readonly ReturnType<typeof carta>[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(cs.flatMap((c) => c.p), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(cs.flatMap((c) => c.n), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(cs.flatMap((c) => c.u), 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cs.flatMap((c) => c.c), 3));
  return g;
}

/** A crown: clumps of leaves (x, y, z, radius, how flat), dark inside and below, light on top. */
export function copa(bultos: readonly (readonly [number, number, number, number, number])[], porBulto: number, talla: number, cuadro: number, oscuro: number, claro: number, semilla: number): ReturnType<typeof carta>[] {
  const [a, b, q] = [new THREE.Color(oscuro), new THREE.Color(claro), new THREE.Color()];
  return bultos.flatMap(([x, y, z, r, llano], i) =>
    Array.from({ length: porBulto }, (_, k) => {
      const s = semilla + i * 31 + k;
      const alto = 1 - (1.55 * (k + 0.5)) / porBulto;
      const g = k * 2.39996 + i;
      const w = Math.sqrt(1 - alto * alto);
      const d: V = [Math.cos(g) * w, alto, Math.sin(g) * w];
      q.copy(a).lerp(b, Math.max(0, Math.min(1, 0.5 + 0.5 * alto + 0.25 * (azar(s, 1) - 0.5))));
      return carta([x + d[0] * r * 0.72, y + d[1] * r * llano * 0.72, z + d[2] * r * 0.72], [d[0] * 0.8, d[1] + 0.55, d[2] * 0.8], r * talla * (0.85 + 0.4 * azar(s, 2)), r * talla * (0.85 + 0.4 * azar(s, 3)), cuadro, q, azar(s, 4) * TAU);
    }),
  );
}

/** A frond: it leaves its stem at `y0`, `r0` from its axis, rises `sube` and bends down to its tip, `largo` away and `cae` lower than it would. Folded along its rib. */
export function fronda(a: number, r0: number, y0: number, largo: number, sube: number, cae: number, ancho: number, color: THREE.Color, tramos: number): ReturnType<typeof carta> {
  const o: ReturnType<typeof carta> = { p: [], n: [], u: [], c: [] };
  const [ca, sa] = [Math.cos(a), Math.sin(a)];
  const fila = (s: number): readonly [V, V, V] => {
    const d = r0 + largo * s * (1 - 0.14 * s);
    const y = y0 + sube * s - cae * s * s;
    const w = ancho * 0.5;
    const e = (k: number): V => [ca * d - sa * k * w, y - Math.abs(k) * w * 0.34, sa * d + ca * k * w];
    return [e(-1), e(0), e(1)];
  };
  const q = new THREE.Color();
  for (let i = 0; i < tramos; i++) {
    const [s0, s1] = [i / tramos, (i + 1) / tramos];
    const [A, B] = [fila(s0), fila(s1)];
    // (Far off, in two lengths, it is flat.)
    for (const [k, l] of tramos > 2 ? [[0, 1], [1, 2]] : [[0, 2]])
      for (const [f, c] of [[0, k!], [0, l!], [1, l!], [0, k!], [1, l!], [1, k!]] as const) {
        const s = f ? s1 : s0;
        o.p.push(...(f ? B : A)[c]!);
        o.n.push(ca * 0.55 * s, 1 - 0.5 * s, sa * 0.55 * s);
        o.u.push((CUADRO.fronda + 0.5 + (c - 1) * 0.49) / CUADROS, 0.01 + s * 0.98);
        q.copy(color).multiplyScalar(0.62 + 0.5 * s);
        o.c.push(q.r, q.g, q.b);
      }
  }
  return o;
}
/** A crown of fronds: the upper ones stand, the lower ones hang. */
export function roseta(n: number, y: number, largo: number, ancho: number, tramos: number, semilla: number, r0 = 0.02): ReturnType<typeof carta>[] {
  const [a, b] = [new THREE.Color(0x3f7d28), new THREE.Color(0xa3d150)];
  return Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n;
    const l = largo * (0.78 + 0.3 * azar(i, semilla)) * (1 - 0.3 * (1 - k) ** 2);
    return fronda(i * 2.39996, r0, y + 0.02 * (1 - k), l, l * (1.25 - 0.95 * k), l * (0.95 + 0.25 * k), ancho, a.clone().lerp(b, 1 - k * 0.75 + 0.2 * (azar(i, semilla + 1) - 0.5)), tramos);
  });
}
/** A turned stem: [height, radius, colour] up it. */
export function torneado(ps: readonly (readonly [number, number, number])[], lados: number, x = 0, z = 0, k = 1): THREE.BufferGeometry {
  const g0 = new THREE.LatheGeometry(ps.map(([y, r]) => new THREE.Vector2(r * k, y * k)), lados);
  const n = ps.length;
  const q = new THREE.Color();
  const col = Array.from({ length: g0.attributes.position!.count }, (_, i) => q.set(ps[i % n]![2]).toArray()).flat();
  g0.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const g = g0.toNonIndexed();
  g.setAttribute("uv", new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position!.count * 2 }, (_, i) => (i % 2 ? 0.5 : LISO_U)), 2));
  return g.translate(x, 0, z);
}

/** The kinds of plant, 1 m high (each is drawn as high as it is), as the plate «Santuario de las nubes» draws them. */
export type Crece = Exclude<Porte, "roca" | "cristal" | "loto">;
export const FORMAS: Readonly<Record<Crece, (lejos?: boolean) => THREE.BufferGeometry>> = {
  // The tree fern: a thick stem in a coat of roots and creepers, and a parasol of fronds.
  helecho: (lejos) => {
    const corteza = 0x7d6142;
    if (lejos) return mergeGeometries([palo([[0, -0.03, 0], [0.01, 0.35, 0], [0, 0.8, 0]], 0.066, 0.034, corteza, 4), cartas(roseta(11, 0.8, 0.52, 0.27, 2, 3))])!;
    const ps = [palo([[0, -0.03, 0], [0.012, 0.25, 0.006], [-0.006, 0.55, 0], [0, 0.81, 0]], 0.062, 0.034, corteza, 8)];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.4 * azar(i, 41);
      const g = (azar(i, 42) - 0.5) * 2.4;
      const fin = 0.3 + 0.48 * azar(i, 43);
      const r = (y: number): number => 0.064 - 0.032 * (y / 0.8) ** 0.6;
      ps.push(palo([[Math.cos(a) * 0.1, -0.03, Math.sin(a) * 0.1], ...[0.08, 0.5, 1].map((s): V => [Math.cos(a + g * s) * r(fin * s), fin * s, Math.sin(a + g * s) * r(fin * s)])], 0.012, 0.007, i % 3 ? 0x957650 : 0x6c8a38, 3));
    }
    const verde = new THREE.Color(0x56802e);
    const lianas = Array.from({ length: 5 }, (_, i) => {
      const a = i * 1.257 + azar(i, 6);
      return carta([Math.cos(a) * 0.06, 0.66, Math.sin(a) * 0.06], [Math.cos(a), 0, Math.sin(a)], 0.12, 0.24, CUADRO.liana, verde, 0);
    });
    return mergeGeometries([...ps, cartas([...roseta(18, 0.8, 0.5, 0.21, 3, 3), ...lianas])])!;
  },
  // The scale tree: a mast of scarred bark that forks in two, and again, and again, only at the very top.
  escama: (lejos) => {
    const corteza = 0x6a6a4c;
    const ps = [palo([[0, -0.03, 0], [0.004, 0.3, 0.003], [0, 0.72, 0]], 0.024, 0.014, corteza, lejos ? 4 : 8)];
    const b: [number, number, number, number, number][] = [];
    const abre = (p: V, a: number, l: number, n: number): void => {
      for (const k of [-1, 1]) {
        const g = a + k * (0.75 + 0.3 * azar(n, l * 90 + k));
        const q: V = [p[0] + Math.cos(g) * l * 0.62, p[1] + l * (n ? 0.72 : 0.5), p[2] + Math.sin(g) * l * 0.62];
        if (!lejos || n > 1) ps.push(palo([p, [(p[0] + q[0]) / 2 + Math.cos(g) * l * 0.05, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + Math.sin(g) * l * 0.05], q], 0.003 + 0.004 * n, 0.002 + 0.0035 * n, corteza, lejos ? 3 : 4));
        if (n) abre(q, g, l * 0.72, n - 1);
        else b.push([q[0], q[1] + 0.01, q[2], 0.062, 0.8]);
      }
    };
    abre([0, 0.71, 0], 0.4, 0.115, 2);
    return mergeGeometries([...ps, cartas(copa(b, lejos ? 3 : 8, lejos ? 2 : 1.25, CUADRO.hoja, 0x2b5222, 0x93b84a, 31))])!;
  },
  // The giants of the marsh: bare pillars that open at the very top in a few tufts.
  torre: (lejos) => {
    const b: [number, number, number, number, number][] = [[0, 0.93, 0, 0.08, 0.8], [0.07, 0.86, 0.03, 0.07, 0.75], [-0.05, 0.87, 0.06, 0.07, 0.75], [-0.03, 0.84, -0.07, 0.07, 0.75]];
    const tallo = 0x6b7046;
    return mergeGeometries([
      palo([[0, -0.03, 0], [0.006, 0.3, 0], [0, 0.78, 0]], 0.03, 0.019, tallo, lejos ? 4 : 7),
      ...(lejos ? [] : b.slice(1)).map(([x, y, z]) => palo([[0, 0.7, 0], [x * 0.7, 0.78, z * 0.7], [x, y, z]], 0.012, 0.008, tallo, 4)),
      cartas(copa(b, lejos ? 4 : 11, lejos ? 2 : 1.15, CUADRO.hoja, 0x2f5a20, 0x9fbe4c, 7)),
    ])!;
  },
  // The giant horsetail: one jointed pillar, a whorl of needled branches at each joint, shorter towards the top.
  calamites: (lejos) => {
    const n = lejos ? 5 : 11;
    const nudo = (i: number): number => 0.3 + 0.66 * (i / (n - 1)) ** 0.9;
    const [o, c] = [0x3a4a26, 0x6f8a3e];
    const r = (y: number): number => 0.019 * (1 - 0.72 * y);
    const perfil: [number, number, number][] = [[-0.03, 0.022, o]];
    if (!lejos) for (const y of [0.06, 0.12, 0.18, 0.24, ...Array.from({ length: n }, (_, i) => nudo(i))]) perfil.push([y, r(y) * 1.16, 0x2c3a1c], [y + 0.006, r(y) * 0.95, c]);
    perfil.push([0.97, r(0.97), c], [1, 0, 0xb9a64e]);
    const [a, b] = [new THREE.Color(0x3c6f2a), new THREE.Color(0x9cc453)];
    const ramas = Array.from({ length: n }, (_, i) => {
      const y = nudo(i);
      const l = 0.17 * (1 - 0.8 * ((y - 0.3) / 0.66) ** 1.4);
      const k = lejos ? 5 : 7;
      return Array.from({ length: k }, (_, j) => fronda(((j + 0.5 * (i % 2)) / k) * TAU, r(y), y, l, l * 0.55, l * 0.5, lejos ? 0.1 : 0.055, a.clone().lerp(b, y * 0.8 + 0.2 * azar(i * 9 + j, 61)), lejos ? 1 : 2));
    }).flat();
    return mergeGeometries([torneado(perfil, lejos ? 4 : 7), cartas(ramas)])!;
  },
  // The horsetails: a stand of jointed green pillars, each to its point.
  cola: (lejos) => {
    const [o, c] = [0x24481f, 0x5f8f35];
    const perfil = (r: number): (readonly [number, number, number])[] =>
      lejos ? [[-0.03, r, o], [0.8, r, c], [1, 0, 0xa3b84e]] : [[-0.03, r, o], ...[0.2, 0.42, 0.62, 0.8].flatMap((y): (readonly [number, number, number])[] => [[y, r * 1.1, 0x1b3517], [y + 0.025, r * 0.94, c]]), [0.91, r * 0.62, c], [1, 0, 0xb9a64e]];
    return mergeGeometries(
      Array.from({ length: lejos ? 5 : 7 }, (_, i) => {
        const a = i * 2.39996;
        const d = i ? 0.055 + 0.062 * Math.sqrt(i) : 0;
        return torneado(perfil(0.03 + 0.008 * azar(i, 51)), lejos ? 3 : 5, Math.cos(a) * d, Math.sin(a) * d, i ? 0.45 + 0.5 * azar(i, 52) : 1);
      }),
    )!;
  },
  // The meadow's cones on their stalks, broad leaves at the foot.
  pina: (lejos) => {
    const [t, c0, c1] = [0x86a03a, 0x8a4e22, 0xd08a4a];
    const perfil = (r: number): (readonly [number, number, number])[] => [[-0.03, 0.014, t], [0.66, 0.011, t], ...(lejos ? ([[0.78, r, c0]] as const) : Array.from({ length: 7 }, (_, i): readonly [number, number, number] => [0.66 + i * 0.045, r * (0.55 + 0.45 * Math.sin(((i + 1) / 8) * Math.PI)) * (i % 2 ? 1.08 : 0.9), i % 2 ? c1 : c0])), [1, 0, c1]];
    const hoja = new THREE.Color(0x8fb544);
    return mergeGeometries([
      ...Array.from({ length: lejos ? 4 : 5 }, (_, i) => torneado(perfil(0.062), lejos ? 3 : 5, i ? Math.cos(i * 1.7) * (0.12 + 0.1 * azar(i, 61)) : 0, i ? Math.sin(i * 1.7) * (0.12 + 0.1 * azar(i, 62)) : 0, i ? 0.55 + 0.35 * azar(i, 63) : 1)),
      cartas(Array.from({ length: lejos ? 2 : 6 }, (_, i) => fronda(i * 2.4, 0.02, 0, 0.36, 0.36, 0.34, 0.16, hoja, lejos ? 2 : 3))),
    ])!;
  },
  // Young fronds still rolled up.
  brote: (lejos) => {
    const verde = 0xa5c244;
    return mergeGeometries([
      ...[[0, 0, 1], [0.16, 0.07, 0.7], [-0.1, 0.14, 0.5]].slice(0, lejos ? 2 : 3).map(([x, z, k], j) => {
        const g = j * 2.1;
        const ps: V[] = [[0, -0.03, 0], [-0.03, 0.3, 0], [-0.03, 0.62, 0]];
        for (let i = 0; i <= (lejos ? 4 : 11); i++) {
          const a = Math.PI - (i / (lejos ? 4 : 11)) * 9.2;
          const r = 0.15 * (1 - (i / (lejos ? 4 : 11)) * 0.78);
          ps.push([0.12 + Math.cos(a) * r, 0.83 + Math.sin(a) * r, 0.012 * i]);
        }
        return palo(ps, 0.034, 0.02, verde, lejos ? 3 : 5).scale(k!, k!, k!).rotateY(g).translate(x!, 0, z!);
      }),
      cartas(Array.from({ length: lejos ? 2 : 6 }, (_, i) => fronda(i * 2.4 + 1, 0.02, 0, 0.42, 0.5, 0.42, 0.18, new THREE.Color(0x86b03c), lejos ? 2 : 3))),
    ])!;
  },
  // The violet one of every plate: blossom over its leaves.
  flor: (lejos) => {
    const b: [number, number, number, number, number][] = [[0, 0.8, 0, 0.22, 0.7], [0.23, 0.68, 0.03, 0.18, 0.66], [-0.16, 0.7, 0.17, 0.19, 0.66], [-0.1, 0.66, -0.21, 0.18, 0.66], [0.1, 0.72, 0.22, 0.15, 0.66]];
    return mergeGeometries([
      palo([[0, -0.03, 0], [0.03, 0.2, 0], [-0.01, 0.42, 0.02]], 0.03, 0.019, 0x6a5148),
      ...(lejos ? [] : b).map(([x, y, z]) => palo([[0, 0.36, 0.01], [x * 0.6, y - 0.16, z * 0.6], [x, y, z]], 0.014, 0.005, 0x6a5148, 3)),
      cartas(lejos ? copa(b, 5, 1.7, CUADRO.flor, 0x8a4fb4, 0xf0bdf2, 11) : [...copa(b, 13, 1, CUADRO.flor, 0x8a4fb4, 0xf0bdf2, 11), ...copa(b, 4, 0.8, CUADRO.hoja, 0x3a5f2a, 0x86a84c, 17)]),
    ])!;
  },
  // The undergrowth: a fern of arching fronds.
  mata: (lejos) => {
    const [o, c] = [new THREE.Color(0x4b8a2c), new THREE.Color(0xa9d452)];
    const n = lejos ? 6 : 14;
    return cartas(
      Array.from({ length: n }, (_, i) => {
        const k = (i + 0.5) / n;
        const l = 0.75 + 0.35 * azar(i, 23);
        return fronda(i * 2.39996, 0.03, 0, l * (0.55 + 0.5 * k), 1.75 - 0.75 * k, 0.9 - 0.15 * k, lejos ? 0.5 : 0.38, o.clone().lerp(c, 1 - k * 0.7), lejos ? 2 : 4);
      }),
    );
  },
};

export function roca(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const v = new THREE.Vector3();
  const [a, b] = [new THREE.Color(0x67626a), new THREE.Color(0xa9a4a2)];
  const q = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 - 0.3 * Math.abs(Math.sin(v.x * 3.1 + v.z * 2.3)) - 0.16 * Math.abs(Math.sin(v.y * 5 + v.x * 4));
    p.setXYZ(i, v.x * k * 0.62, v.y * k * 0.52 + 0.22, v.z * k * 0.5);
    q.copy(a).lerp(b, 0.5 + 0.5 * v.y);
    if (v.y > 0.72) q.lerp(new THREE.Color(0x6f9440), 0.6);
    col.push(q.r, q.g, q.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
function cristal(): THREE.BufferGeometry {
  return mergeGeometries(
    Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * TAU;
      const h = i ? 0.45 + 0.4 * azar(i, 2) : 1;
      const g = mergeGeometries([new THREE.CylinderGeometry(0.09, 0.12, h * 0.75, 6).toNonIndexed(), new THREE.ConeGeometry(0.09, h * 0.25, 6).toNonIndexed().translate(0, h * 0.5, 0)])!;
      g.translate(0, h * 0.36, 0);
      if (i) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55)));
      g.deleteAttribute("uv");
      const [c0, c1, q] = [new THREE.Color(0x6a3cc8), new THREE.Color(0xd8b8ff), new THREE.Color()];
      const p = g.attributes.position as THREE.BufferAttribute;
      g.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, k) => q.copy(c0).lerp(c1, Math.min(1, p.getY(k) / h)).toArray()).flat(), 3));
      g.computeVertexNormals();
      return g;
    }),
  )!;
}
export function loto(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const tri = (a: V, b: V, c: V, k: number): void => {
    pos.push(...a, ...b, ...c);
    const q = new THREE.Color(k);
    for (let i = 0; i < 3; i++) col.push(q.r, q.g, q.b);
  };
  for (const [cx, cz, r, h] of [[0, 0, 0.62, 0], [1, 0.35, 0.4, 0.01], [-0.4, 0.95, 0.48, 0.015]] as const)
    for (let i = 0; i < 11; i++) tri([cx, h, cz], [cx + Math.cos(((i + 1) / 12) * TAU) * r, h, cz + Math.sin(((i + 1) / 12) * TAU) * r], [cx + Math.cos((i / 12) * TAU) * r, h, cz + Math.sin((i / 12) * TAU) * r], i % 2 ? 0x6f9a34 : 0x86b040);
  for (const [n, r, y, c] of [[8, 0.24, 0.1, 0xe88ad0], [6, 0.15, 0.2, 0xffd4f0]] as const)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      tri([0.08, 0.02, 0.05], [0.08 + Math.cos(a - 0.35) * r * 0.6, y * 0.7, 0.05 + Math.sin(a - 0.35) * r * 0.6], [0.08 + Math.cos(a) * r, y + 0.05, 0.05 + Math.sin(a) * r], c);
      tri([0.08, 0.02, 0.05], [0.08 + Math.cos(a) * r, y + 0.05, 0.05 + Math.sin(a) * r], [0.08 + Math.cos(a + 0.35) * r * 0.6, y * 0.7, 0.05 + Math.sin(a + 0.35) * r * 0.6], c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** The kinds of plant of a place: each one's mesh, near and (if it has one) far, and what it is made of. */
export interface Formas {
  readonly g: ReadonlyMap<string, THREE.BufferGeometry>;
  readonly lejos: ReadonlyMap<string, THREE.BufferGeometry>;
  readonly hoja: THREE.Material;
  readonly roca: THREE.Material;
  readonly vivo: THREE.Material;
  /** What is low: not drawn from far. */
  readonly bajas: ReadonlySet<string>;
}
let hechas: Formas | undefined;
const formas = (): Formas =>
  (hechas ??= {
    g: new Map<Porte, THREE.BufferGeometry>([...(Object.keys(FORMAS) as Crece[]).map((k) => [k, FORMAS[k]()] as const), ["roca", roca()], ["cristal", cristal()], ["loto", loto()]]),
    lejos: new Map<Porte, THREE.BufferGeometry>((Object.keys(FORMAS) as Crece[]).map((k) => [k, FORMAS[k](true)])),
    hoja: materialHojas(),
    roca: materialSuelo({ fuerza: 0.8 }),
    vivo: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a1a44 }),
    bajas: new Set<Porte>(["cola", "pina", "brote", "mata"]),
  });

/** Where a plant has changed to its light mesh, m, and over how many metres it does (fundido.ts); times the setting «Detalle del mundo». */
const [LEJOS_M, BANDA_M] = [160, 45];
/** What is low changes this much nearer. */
const BAJA = 0.6;
const ZONA = 250;
/** What is low is not drawn from this far: a dot by then. */
const BAJAS_M = 450;
/** What is planted, drawn: one call to each kind and zone, so that what is behind her is not drawn and what is far is light. */
export function flora(ps: readonly Plantada[], F: Formas = formas()): { readonly root: THREE.Group; update(c: THREE.Vector3): void } {
  const root = new THREE.Group();
  root.name = "flora";
  const grupos = new Map<string, Plantada[]>();
  for (const p of ps) {
    const k = `${p.porte},${Math.floor(p.x / ZONA)},${Math.floor(p.z / ZONA)}`;
    const l = grupos.get(k);
    if (l) l.push(p);
    else grupos.set(k, [p]);
  }
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const c = new THREE.Color();
  const k = detalle().plantas;
  const materiales = [false, true].map((baja) => {
    const [hasta, banda] = [LEJOS_M * k * (baja ? BAJA : 1), BANDA_M * k * (baja ? BAJA : 1)];
    const seVe = baja ? BAJAS_M * k : Infinity;
    const de = (papel: "cerca" | "lejos"): THREE.Material => conFundido(F.hoja, { papel, hasta: hasta.toFixed(1), banda, ...(baja ? { seVe: seVe.toFixed(1) } : {}) });
    return { hasta, banda, seVe, cerca: de("cerca"), lejos: de("lejos") };
  });
  const dobles: { readonly cerca: THREE.InstancedMesh; readonly lejos: THREE.InstancedMesh; readonly m: (typeof materiales)[number] }[] = [];
  for (const [zona, l] of grupos) {
    const porte = zona.split(",")[0]!;
    const hoja = porte !== "roca" && porte !== "cristal" && porte !== "loto";
    const m = new THREE.InstancedMesh(F.g.get(porte)!, hoja ? F.hoja : porte === "roca" ? F.roca : F.vivo, l.length);
    l.forEach((p, i) => {
      const v = azar(p.x, p.z);
      e.set(hoja ? 0 : 0.3 * (v - 0.5), p.k * 40, hoja ? 0 : 0.3 * (azar(p.z, p.x) - 0.5));
      if (porte === "loto") e.x = e.z = 0;
      const ancho = p.t * (porte === "helecho" ? 1 + 0.35 * v : 0.9 + 0.25 * v);
      m.setMatrixAt(i, m4.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromEuler(e), new THREE.Vector3(ancho, p.t, ancho)));
      m.setColorAt(i, hoja ? c.setRGB(0.82 + 0.36 * v, 0.86 + 0.2 * azar(p.z, 2), 0.78 + 0.3 * azar(p.x, 3)) : c.setScalar(0.85 + 0.3 * v));
    });
    m.computeBoundingSphere();
    m.name = porte;
    root.add(m);
    const ligera = F.lejos.get(porte);
    if (!ligera) continue;
    const suyos = materiales[F.bajas.has(porte) ? 1 : 0]!;
    m.material = suyos.cerca;
    const d = new THREE.InstancedMesh(ligera, suyos.lejos, l.length);
    [d.instanceMatrix, d.instanceColor, d.boundingSphere, d.name] = [m.instanceMatrix, m.instanceColor, m.boundingSphere, porte];
    d.visible = false;
    root.add(d);
    dobles.push({ cerca: m, lejos: d, m: suyos });
  }
  return {
    root,
    update(p) {
      // (Each plant changes at its own distance, in its material; here, only which zones have some of each.)
      for (const { cerca, lejos, m } of dobles) {
        const b = cerca.boundingSphere!;
        const d = p.distanceTo(b.center);
        cerca.visible = d - b.radius < m.hasta;
        lejos.visible = d + b.radius > m.hasta - m.banda && d - b.radius < m.seVe;
      }
    },
  };
}

// ── The grass round whoever walks ───────────────────────────────────────────────────────────────────────────────────
const CELDA = 8;
/** Squares from her to the edge of it; times the setting. Each blade grows out of the ground before its square is at that edge. */
const CELDAS = 6;
const POR_CELDA = 46;
/** The grass's sheet: short, long and seeding grass, three flowers, reeds and a fern. */
const texHierba = (): THREE.CanvasTexture =>
  pintada(1024, 128, (g) => {
    const brizna = (x: number, h: number, dobla: number, w: number, c: string): void => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(x - w, 128);
      g.quadraticCurveTo(x - w * 0.4, 128 - h * 0.6, x + dobla, 128 - h);
      g.quadraticCurveTo(x + w * 0.9, 128 - h * 0.55, x + w, 128);
      g.fill();
    };
    const verde = (k: number, amarillo = 0): string => `rgb(${Math.floor(70 + 70 * k + 90 * amarillo)},${Math.floor(120 + 75 * k + 20 * amarillo)},${Math.floor(38 + 30 * k)})`;
    for (let i = 0; i < 26; i++) brizna(14 + azar(i, 1) * 100, 40 + 50 * azar(i, 2), (azar(i, 3) - 0.5) * 44, 3.4, verde(azar(i, 4)));
    for (let i = 0; i < 24; i++) brizna(128 + 18 + azar(i, 5) * 92, 70 + 54 * azar(i, 6), (azar(i, 7) - 0.3) * 52, 3, verde(azar(i, 8), 0.3));
    for (let i = 0; i < 18; i++) {
      const x = 256 + 20 + azar(i, 9) * 88;
      const h = 74 + 44 * azar(i, 10);
      const d = (azar(i, 11) - 0.3) * 40;
      brizna(x, h, d, 2.4, verde(azar(i, 12), 0.7));
      g.fillStyle = "#d8c98a";
      for (let k = 0; k < 5; k++) g.fillRect(x + d * (0.75 + k * 0.05), 128 - h * (0.78 + k * 0.045), 4, 4);
    }
    const flor = (x0: number, pet: string, ojo: string, petalos: number, r: number): void => {
      for (let i = 0; i < 9; i++) brizna(x0 + 24 + azar(i, 13) * 80, 34 + 30 * azar(i, 14), (azar(i, 15) - 0.5) * 30, 3, verde(azar(i, 16)));
      for (let i = 0; i < 5; i++) {
        const [x, y] = [x0 + 22 + i * 20 + 8 * azar(i, 17), 20 + 46 * azar(i + x0, 18)];
        brizna(x, 128 - y, 0, 1.6, verde(0.4));
        g.fillStyle = pet;
        for (let p = 0; p < petalos; p++) {
          const a = (p / petalos) * TAU + i;
          g.beginPath();
          g.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.62, r * 0.32, a, 0, TAU);
          g.fill();
        }
        g.fillStyle = ojo;
        g.beginPath();
        g.arc(x, y, r * 0.26, 0, TAU);
        g.fill();
      }
    };
    // (Spikes of violet blossom.)
    for (let i = 0; i < 9; i++) brizna(384 + 20 + azar(i, 13) * 88, 34 + 30 * azar(i, 14), (azar(i, 15) - 0.5) * 30, 3, verde(azar(i, 16)));
    for (let i = 0; i < 6; i++) {
      const [x, h] = [384 + 16 + i * 19, 78 + 44 * azar(i, 17)];
      brizna(x, h, 0, 1.8, verde(0.3));
      for (let k = 0; k < 26; k++) {
        const s = k / 25;
        g.fillStyle = ["#b46fd6", "#d79aee", "#9a55c4"][k % 3]!;
        g.beginPath();
        g.arc(x + (k % 2 ? 1 : -1) * 7 * (1 - s), 128 - h * (0.42 + 0.58 * s), 4.6 - 2.4 * s, 0, TAU);
        g.fill();
      }
    }
    flor(512, "#ffd84a", "#d98a1e", 6, 12);
    flor(640, "#fbf7ff", "#f0c94a", 7, 11);
    for (let i = 0; i < 9; i++) {
      const [x, h] = [768 + 14 + i * 12, 60 + 62 * azar(i, 19)];
      g.fillStyle = verde(0.05 + 0.3 * azar(i, 21));
      g.fillRect(x - 3.5, 128 - h + 8, 7, h);
      g.beginPath();
      g.ellipse(x, 128 - h + 8, 3.5, 9, 0, 0, TAU);
      g.fill();
      g.fillStyle = "#1f3b18";
      for (let y = 14; y < h; y += 15) g.fillRect(x - 4, 128 - y, 8, 2.5);
    }
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (0.1 + (i / 8) * 0.8);
      for (let k = 2; k < 15; k++) {
        const [x, y] = [960 + Math.cos(a) * k * 4.4, 126 + Math.sin(a) * k * 8 + k * k * 0.16];
        g.fillStyle = verde(0.2 + k * 0.03);
        g.beginPath();
        g.ellipse(x, y, 7 - k * 0.3, 2.4, a + 1.2, 0, TAU);
        g.ellipse(x, y, 7 - k * 0.3, 2.4, a - 1.2, 0, TAU);
        g.fill();
      }
    }
  });
export const HIERBAS = { corta: 0, larga: 1, espiga: 2, violeta: 3, amarilla: 4, blanca: 5, carrizo: 6, helecho: 7 } as const;

/** What of the grass's sheet grows at a point, and how high, m (0, nothing): `s`, the seed of that blade. */
export type CreceHierba = (x: number, y: number, z: number, s: number, malla: Pick<Malla, "suelo">) => { readonly cual: number; readonly t: number };
const NADA = { cual: 0, t: 0 } as const;
const creceNubes: CreceHierba = (x, y, z, s, malla) => {
  let t = 0;
  let cual: number = HIERBAS.corta;
  const m = mezcla(x, z);
  const w = agua(x, z, y);
  const e = orilla(x, z);
  const flor = manchaDeFlor(x, z);
  const r = azar(s, 3);
  const llano = Math.abs((malla.suelo(x + 1.5, z) ?? y) - y) < 1.1;
  t = 0.45 + 0.4 * azar(s, 4);
  if (w !== undefined) {
    t = e < 1.02 && w - y < 1 && w - y > 0.05 && azar(Math.floor(x / 9), Math.floor(z / 9)) > 0.5 && r < 0.4 ? 1.5 + 0.8 * azar(s, 4) : 0;
    cual = HIERBAS.carrizo;
  } else if (!llano) t = 0;
  else if (m.bosque > 0.5) {
    if (r < 0.34) [cual, t] = [HIERBAS.helecho, 0.8 + 0.5 * azar(s, 4)];
    else if (r > 0.94) cual = HIERBAS.violeta;
    else if (r > 0.7) t = 0;
  } else if (r < flor.k * 0.75) [cual, t] = [[HIERBAS.violeta, HIERBAS.violeta, HIERBAS.amarilla, HIERBAS.blanca][flor.cual]!, 0.7 + 0.35 * azar(s, 4)];
  else if (m.pradera > 0.5) [cual, t] = [r > 0.8 ? HIERBAS.espiga : HIERBAS.larga, 0.75 + 0.5 * azar(s, 4)];
  else if (r > 0.93) cual = HIERBAS.blanca;
  // (The edge of the clearing, uneven.)
  if (Math.hypot(x - CALVERO.x, z - CALVERO.z) < CALVERO.r * (0.85 + 0.15 * azar(s, 8))) [cual, t] = r < flor.k * 0.3 ? [cual, t * 0.7] : [HIERBAS.corta, r > 0.8 ? 0 : 0.24 + 0.14 * azar(s, 4)];
  if (m.farallones > 0.6) t *= r > 0.5 ? 0 : 0.8;
  return { cual, t };
};

export class Hierba {
  readonly mesh: THREE.InstancedMesh;
  private readonly cual: THREE.InstancedBufferAttribute;
  private readonly en = new Map<string, number>();
  /** Squares from hers to the last, all round; and how far off a blade is not seen, m. */
  private readonly m = Math.round(CELDAS * detalle().plantas);
  readonly alcance = this.m * CELDA - 1;
  private readonly libres: number[] = Array.from({ length: (2 * this.m + 1) ** 2 }, (_, i) => i);
  private ci = Infinity;
  private cj = Infinity;
  constructor(private readonly malla: Pick<Malla, "suelo">, private readonly crece: CreceHierba = creceNubes) {
    // Two cards crossed, 1 m wide and high.
    const g = new THREE.BufferGeometry();
    const [p, u, n]: number[][] = [[], [], []];
    for (const a of [0.3, 0.3 + Math.PI / 2])
      for (const [x, y] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 0], [0.5, 1], [-0.5, 1]] as const) {
        p!.push(Math.cos(a) * x, y, Math.sin(a) * x);
        u!.push(x + 0.5, y);
        n!.push(0, 1, 0);
      }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p!, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(u!, 2));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(n!, 3));
    const total = this.libres.length * POR_CELDA;
    this.cual = new THREE.InstancedBufferAttribute(new Float32Array(total), 1);
    g.setAttribute("cual", this.cual);
    const m = new THREE.MeshLambertMaterial({ map: texHierba(), alphaTest: 0.35, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.t = RELOJ;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float t; attribute float cual; varying float vPie;")
        .replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv = vec2((cual + 0.01 + uv.x * 0.98) / 8.0, uv.y); vPie = uv.y;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\n{ vec4 o = instanceMatrix[3]; float w = t * 2.1 + o.x * 0.16 + o.z * 0.09; transformed.xz += uv.y * uv.y * vec2(0.14 * sin(w) + 0.1, 0.09 * cos(w * 0.7)); }");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vPie;")
        .replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb *= 0.62 + 0.5 * vPie;")
        .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;");
    };
    this.mesh = new THREE.InstancedMesh(g, conFundido(m, { papel: "unica", seVe: this.alcance.toFixed(1) }), total);
    this.mesh.name = "hierba";
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.array.fill(0);
  }

  /** Grows round (x, z), seen from `alto` m over the ground (undefined: there is none): only the squares she comes to are planted anew. */
  update(x: number, z: number, alto: number | undefined): void {
    const cerca = alto !== undefined && Math.abs(alto) < this.alcance;
    this.mesh.visible = cerca;
    const [i, j] = [Math.floor(x / CELDA), Math.floor(z / CELDA)];
    if (!cerca || (i === this.ci && j === this.cj)) return;
    [this.ci, this.cj] = [i, j];
    const m = this.m;
    this.mesh.instanceMatrix.clearUpdateRanges();
    this.cual.clearUpdateRanges();
    for (const [k, n] of this.en) {
      const [a, b] = k.split(",").map(Number) as [number, number];
      if (Math.abs(a - i) > m || Math.abs(b - j) > m) {
        this.en.delete(k);
        this.libres.push(n);
      }
    }
    for (let a = i - m; a <= i + m; a++)
      for (let b = j - m; b <= j + m; b++) {
        const k = `${a},${b}`;
        if (this.en.has(k)) continue;
        const n = this.libres.pop()!;
        this.en.set(k, n);
        this.planta(a, b, n * POR_CELDA);
        // (Only what is new goes up to the graphics card.)
        this.mesh.instanceMatrix.addUpdateRange(n * POR_CELDA * 16, POR_CELDA * 16);
        this.cual.addUpdateRange(n * POR_CELDA, POR_CELDA);
      }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.cual.needsUpdate = true;
  }

  private planta(a: number, b: number, desde: number): void {
    const m4 = new THREE.Matrix4();
    const eje = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion();
    for (let i = 0; i < POR_CELDA; i++) {
      const s = a * 313 + b * 71 + i * 7.3;
      const x = (a + azar(s, 1)) * CELDA;
      const z = (b + azar(s, 2)) * CELDA;
      const y = this.malla.suelo(x, z);
      const { cual, t } = y === undefined ? NADA : this.crece(x, y, z, s, this.malla);
      const k = desde + i;
      this.cual.setX(k, cual);
      this.mesh.setMatrixAt(k, t > 0 ? m4.compose(new THREE.Vector3(x, y! - 0.04, z), q.setFromAxisAngle(eje, azar(s, 5) * TAU), new THREE.Vector3(t * 1.25, t, t * 1.25)) : m4.makeScale(0, 0, 0));
    }
  }
}
