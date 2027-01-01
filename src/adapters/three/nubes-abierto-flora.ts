import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Planta, Porte } from "@modules/nubes-abierto/domain/plantado";
import { agua, mezcla, orilla, type Malla } from "@modules/nubes-abierto/domain/terreno";
import { RELOJ, azar, materialSuelo, pintada } from "./nubes-abierto-luz";
import { manchaDeFlor } from "./nubes-abierto-terreno";

/**
 * LO QUE CRECE EN LAS NUBES (docs/design/nubes-abierto.md; los hábitats de la lámina de Terreno v01): árboles de copa ancha con
 * lianas, redondos y en flor, matas, rocas, cristales violetas, lotos y, alrededor de quien camina, la hierba con sus
 * flores. Cada porte, una malla instanciada: tronco y hojas juntos, las hojas recortadas de una textura pintada aquí.
 */
const TAU = Math.PI * 2;
type V = readonly [number, number, number];

/** The leaves' sheet, four pictures of 256: leaves, blossoms, hanging vines and plain bark (its colour comes from the corners). */
let hojas: THREE.CanvasTexture | undefined;
const texHojas = (): THREE.CanvasTexture =>
  (hojas ??= pintada(1024, 256, (g) => {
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
    g.fillRect(768, 0, 256, 256);
  }));
const CUADRO = { hoja: 0, flor: 1, liana: 2, liso: 3 } as const;

/** Leaves: cut out of their sheet, lit as the round crown they make, swaying at the tips. */
function materialHojas(): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: texHojas(), alphaTest: 0.42, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.t = RELOJ;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float t;").replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      { float f = (1.0 - step(0.75, uv.x)) * 0.012; vec4 o = instanceMatrix[3]; float w = t * 1.3 + o.x * 0.07 + o.z * 0.05 + position.y * 3.0;
        transformed.x += sin(w) * f; transformed.z += cos(w * 0.8 + position.x * 5.0) * f; }`,
    );
    // Both faces of a leaf take the light of the side of the crown they are on.
    s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;");
  };
  m.customProgramCacheKey = () => "nubes-hojas";
  return m;
}

/** A trunk or bough through points, all its corners on the plain picture. */
function palo(ps: readonly V[], r0: number, r1: number, color: number, lados = 6): THREE.BufferGeometry {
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
  g.setAttribute("uv", new THREE.Float32BufferAttribute(Array.from({ length: k * 2 }, (_, i) => (i % 2 ? 0.5 : 0.875)), 2));
  const q3 = new THREE.Color(color);
  g.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: k }, () => [q3.r, q3.g, q3.b]).flat(), 3));
  return g;
}

/** Cards of leaves: each at `en`, `w` wide, turned towards `n`, with the light of `luz` (the crown's middle is darker). */
function carta(en: V, n: V, w: number, h: number, cuadro: number, color: THREE.Color, giro: number): { p: number[]; n: number[]; u: number[]; c: number[] } {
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
    u: q.flatMap(([x, y]) => [(cuadro + 0.5 + x * 0.98) / 4, 0.5 + y * 0.98]),
    c: q.flatMap(() => [color.r, color.g, color.b]),
  };
}
function cartas(cs: readonly ReturnType<typeof carta>[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(cs.flatMap((c) => c.p), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(cs.flatMap((c) => c.n), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(cs.flatMap((c) => c.u), 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cs.flatMap((c) => c.c), 3));
  return g;
}

/** A crown: clumps of leaves (x, y, z, radius, how flat), dark inside and below, light on top. */
function copa(bultos: readonly (readonly [number, number, number, number, number])[], porBulto: number, talla: number, cuadro: number, oscuro: number, claro: number, semilla: number): ReturnType<typeof carta>[] {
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

/** The kinds of tree, 1 m high (each is drawn as high as it is). */
const FORMAS: Readonly<Record<"copa" | "redonda" | "flor" | "mata", (lejos?: boolean) => THREE.BufferGeometry>> = {
  // The giant of the plates: a buttressed trunk, boughs that open and a wide crown in flat storeys, vines hanging from it.
  copa: (lejos) => {
    const corteza = 0x6b5238;
    const ps = [palo([[0, -0.03, 0], [0.008, 0.2, 0.006], [-0.006, 0.44, 0], [0, 0.66, 0]], 0.042, 0.02, corteza, 8)];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.3;
      ps.push(palo([[Math.cos(a) * 0.075, -0.03, Math.sin(a) * 0.075], [Math.cos(a) * 0.03, 0.05, Math.sin(a) * 0.03], [0, 0.17, 0]], 0.016, 0.012, corteza, 4));
    }
    const b: [number, number, number, number, number][] = [[0, 0.93, 0, 0.17, 0.5]];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.5 * azar(i, 3);
      const r = i % 2 ? 0.34 : 0.22;
      const y = (i % 2 ? 0.76 : 0.87) + 0.05 * (azar(i, 4) - 0.5);
      ps.push(palo([[0, 0.5 + 0.02 * i * 0.5, 0], [Math.cos(a) * r * 0.45, y - 0.14, Math.sin(a) * r * 0.45], [Math.cos(a) * r, y - 0.02, Math.sin(a) * r]], 0.013, 0.005, corteza, 3));
      b.push([Math.cos(a) * r, y, Math.sin(a) * r, 0.16 + 0.04 * azar(i, 5), 0.48]);
    }
    const verde = new THREE.Color(0x4d7a2c);
    const lianas = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * TAU + azar(i, 6);
      const r = 0.2 + 0.2 * azar(i, 7);
      return carta([Math.cos(a) * r, 0.62, Math.sin(a) * r], [Math.cos(a), 0, Math.sin(a)], 0.13, 0.24, CUADRO.liana, verde, 0);
    });
    if (lejos) return mergeGeometries([palo([[0, -0.03, 0], [0, 0.3, 0.004], [0, 0.72, 0]], 0.045, 0.02, corteza, 4), cartas(copa(b, 5, 1.7, CUADRO.hoja, 0x1f4a1c, 0x9cc24a, 1))])!;
    return mergeGeometries([...ps, cartas([...copa(b, 15, 0.95, CUADRO.hoja, 0x1f4a1c, 0x9cc24a, 1), ...lianas])])!;
  },
  redonda: (lejos) => {
    const b: [number, number, number, number, number][] = [[0, 0.78, 0, 0.24, 0.85], [0.19, 0.64, 0.05, 0.18, 0.8], [-0.14, 0.66, 0.14, 0.19, 0.8], [-0.06, 0.6, -0.2, 0.18, 0.8]];
    return mergeGeometries([
      palo([[0, -0.03, 0], [0.02, 0.25, 0.01], [0, 0.6, 0]], 0.032, 0.014, 0x5f4a34),
      ...(lejos ? [] : b.slice(1)).map(([x, y, z]) => palo([[0.01, 0.3, 0], [x * 0.6, y - 0.12, z * 0.6], [x, y, z]], 0.014, 0.006, 0x5f4a34, 3)),
      cartas(copa(b, lejos ? 5 : 15, lejos ? 1.8 : 1, CUADRO.hoja, 0x27521f, 0x93ba48, 7)),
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
  mata: (lejos) =>
    cartas(lejos ? copa([[0, 0.42, 0, 0.62, 0.7]], 6, 1.5, CUADRO.hoja, 0x2c5522, 0x9dbd4f, 23) : [...copa([[0, 0.45, 0, 0.5, 0.8], [0.45, 0.34, 0.12, 0.38, 0.8], [-0.3, 0.34, 0.34, 0.4, 0.8]], 9, 1, CUADRO.hoja, 0x2c5522, 0x9dbd4f, 23), ...copa([[0, 0.5, 0, 0.5, 0.8], [0.45, 0.4, 0.12, 0.36, 0.8]], 3, 0.6, CUADRO.flor, 0xb678d8, 0xf2c8f4, 29)]),
};

function roca(): THREE.BufferGeometry {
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
function loto(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const tri = (a: V, b: V, c: V, k: number): void => {
    pos.push(...a, ...b, ...c);
    const q = new THREE.Color(k);
    for (let i = 0; i < 3; i++) col.push(q.r, q.g, q.b);
  };
  for (const [cx, cz, r, h] of [[0, 0, 0.5, 0], [0.8, 0.3, 0.36, 0.01], [-0.3, 0.8, 0.42, 0.015]] as const)
    for (let i = 0; i < 11; i++) tri([cx, h, cz], [cx + Math.cos(((i + 1) / 12) * TAU) * r, h, cz + Math.sin(((i + 1) / 12) * TAU) * r], [cx + Math.cos((i / 12) * TAU) * r, h, cz + Math.sin((i / 12) * TAU) * r], i % 2 ? 0x3f8a3a : 0x4f9c44);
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

let hechas: { readonly g: Map<Porte, THREE.BufferGeometry>; readonly lejos: Map<Porte, THREE.BufferGeometry>; readonly hoja: THREE.Material; readonly roca: THREE.Material; readonly vivo: THREE.Material } | undefined;
const formas = (): NonNullable<typeof hechas> =>
  (hechas ??= {
    g: new Map<Porte, THREE.BufferGeometry>([["copa", FORMAS.copa()], ["redonda", FORMAS.redonda()], ["flor", FORMAS.flor()], ["mata", FORMAS.mata()], ["roca", roca()], ["cristal", cristal()], ["loto", loto()]]),
    lejos: new Map<Porte, THREE.BufferGeometry>((Object.keys(FORMAS) as (keyof typeof FORMAS)[]).map((k) => [k, FORMAS[k](true)])),
    hoja: materialHojas(),
    roca: materialSuelo({ fuerza: 0.8 }),
    vivo: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a1a44 }),
  });

/** From how far off its edge a zone is drawn light, m. */
const LEJOS_M = 130;
const ZONA = 250;
/** What is planted, drawn: one call to each kind and zone, so that what is behind her is not drawn and what is far is light. */
export function flora(ps: readonly Planta[]): { readonly root: THREE.Group; update(c: THREE.Vector3): void } {
  const root = new THREE.Group();
  root.name = "flora";
  const F = formas();
  const grupos = new Map<string, Planta[]>();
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
  const dobles: { readonly cerca: THREE.InstancedMesh; readonly lejos: THREE.InstancedMesh }[] = [];
  for (const [k, l] of grupos) {
    const porte = k.split(",")[0] as Porte;
    const hoja = porte !== "roca" && porte !== "cristal" && porte !== "loto";
    const m = new THREE.InstancedMesh(F.g.get(porte)!, hoja ? F.hoja : porte === "roca" ? F.roca : F.vivo, l.length);
    l.forEach((p, i) => {
      const v = azar(p.x, p.z);
      e.set(hoja ? 0 : 0.3 * (v - 0.5), p.k * 40, hoja ? 0 : 0.3 * (azar(p.z, p.x) - 0.5));
      if (porte === "loto") e.x = e.z = 0;
      const ancho = p.t * (porte === "copa" ? 1.05 + 0.35 * v : 0.9 + 0.25 * v);
      m.setMatrixAt(i, m4.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromEuler(e), new THREE.Vector3(ancho, p.t, ancho)));
      m.setColorAt(i, hoja ? c.setRGB(0.82 + 0.36 * v, 0.86 + 0.2 * azar(p.z, 2), 0.78 + 0.3 * azar(p.x, 3)) : c.setScalar(0.85 + 0.3 * v));
    });
    m.computeBoundingSphere();
    m.name = porte;
    root.add(m);
    const ligera = F.lejos.get(porte);
    if (!ligera) continue;
    const d = new THREE.InstancedMesh(ligera, F.hoja, l.length);
    [d.instanceMatrix, d.instanceColor, d.boundingSphere, d.name] = [m.instanceMatrix, m.instanceColor, m.boundingSphere, porte];
    d.visible = false;
    root.add(d);
    dobles.push({ cerca: m, lejos: d });
  }
  return {
    root,
    update(p) {
      for (const { cerca, lejos } of dobles) {
        const b = cerca.boundingSphere!;
        // (A little further out than in: at the line it does not flicker.)
        const f = p.distanceTo(b.center) - b.radius > LEJOS_M + (cerca.visible ? 15 : -15);
        cerca.visible = !f;
        lejos.visible = f;
      }
    },
  };
}

// ── The grass round whoever walks ───────────────────────────────────────────────────────────────────────────────────
const CELDA = 8;
const LADO = 9;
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
    flor(384, "#b57be0", "#ffe27a", 6, 15);
    flor(512, "#ffd84a", "#d98a1e", 6, 12);
    flor(640, "#fbf7ff", "#f0c94a", 7, 11);
    for (let i = 0; i < 12; i++) {
      const x = 768 + 14 + i * 9;
      brizna(x, 88 + 36 * azar(i, 19), (azar(i, 20) - 0.5) * 16, 2.6, verde(0.3 + 0.4 * azar(i, 21)));
      if (i % 3 === 1) {
        g.fillStyle = "#9a6ad0";
        g.fillRect(x - 3, 6 + 20 * azar(i, 22), 6, 36);
      }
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
const HIERBAS = { corta: 0, larga: 1, espiga: 2, violeta: 3, amarilla: 4, blanca: 5, carrizo: 6, helecho: 7 } as const;

export class Hierba {
  readonly mesh: THREE.InstancedMesh;
  private readonly cual: THREE.InstancedBufferAttribute;
  private readonly en = new Map<string, number>();
  private readonly libres: number[] = Array.from({ length: LADO * LADO }, (_, i) => i);
  private ci = Infinity;
  private cj = Infinity;
  constructor(private readonly malla: Malla) {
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
    const total = LADO * LADO * POR_CELDA;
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
    this.mesh = new THREE.InstancedMesh(g, m, total);
    this.mesh.name = "hierba";
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.array.fill(0);
  }

  /** Grows round (x, z): only the squares she comes to are planted anew. */
  update(x: number, z: number, cerca: boolean): void {
    this.mesh.visible = cerca;
    const [i, j] = [Math.floor(x / CELDA), Math.floor(z / CELDA)];
    if (!cerca || (i === this.ci && j === this.cj)) return;
    [this.ci, this.cj] = [i, j];
    const m = (LADO - 1) / 2;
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
      let t = 0;
      let cual: number = HIERBAS.corta;
      if (y !== undefined) {
        const m = mezcla(x, z);
        const w = agua(x, z, y);
        const e = orilla(x, z);
        const flor = manchaDeFlor(x, z);
        const r = azar(s, 3);
        const llano = Math.abs((this.malla.suelo(x + 1.5, z) ?? y) - y) < 1.1;
        t = 0.45 + 0.4 * azar(s, 4);
        if (w !== undefined) {
          t = e < 1.02 && w - y < 1 && w - y > 0.05 && azar(Math.floor(x / 9), Math.floor(z / 9)) > 0.35 ? 1.7 + 0.8 * azar(s, 4) : 0;
          cual = HIERBAS.carrizo;
        } else if (!llano) t = 0;
        else if (m.bosque > 0.5) {
          if (r < 0.34) [cual, t] = [HIERBAS.helecho, 0.8 + 0.5 * azar(s, 4)];
          else if (r > 0.94) cual = HIERBAS.violeta;
          else if (r > 0.7) t = 0;
        } else if (r < flor.k * 0.75) [cual, t] = [[HIERBAS.violeta, HIERBAS.violeta, HIERBAS.amarilla, HIERBAS.blanca][flor.cual]!, 0.7 + 0.35 * azar(s, 4)];
        else if (m.pradera > 0.5) [cual, t] = [r > 0.8 ? HIERBAS.espiga : HIERBAS.larga, 0.75 + 0.5 * azar(s, 4)];
        else if (r > 0.93) cual = HIERBAS.blanca;
        if (m.farallones > 0.6) t *= r > 0.5 ? 0 : 0.8;
      }
      const k = desde + i;
      this.cual.setX(k, cual);
      this.mesh.setMatrixAt(k, t > 0 ? m4.compose(new THREE.Vector3(x, y! - 0.04, z), q.setFromAxisAngle(eje, azar(s, 5) * TAU), new THREE.Vector3(t * 1.25, t, t * 1.25)) : m4.makeScale(0, 0, 0));
    }
  }
}
