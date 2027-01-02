import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ALTO_ISLA, ISLA_TIERRA, NODOS_TIERRA, POZAS_ISLA, PLAZA, type NodoTierra } from "@modules/earth-medium/data/earth-medium";
import { TRONCOS_ISLA } from "@modules/earth-medium/data/troncos";
import { alturaIsla } from "@modules/earth-medium/domain/terreno";
import { ruido, suave } from "@modules/oasis/domain/caverna";
import MEDIDAS from "@modules/earth-medium/data/medidas.json";
import { IslaVista, mallas, salasEn, visteIsla, type SalasVista } from "./nubes-abierto-islas";
import { terminalTierra } from "./earth-medium-terminal";
import { azar, materialSuelo } from "./nubes-abierto-luz";

/**
 * LAS ONCE ISLAS DE EARTH MEDIO (docs/design/earth-medium.md «Las islas»): suelo de tierra gruesa sostenido por árboles enormes,
 * con la fauna pasando por debajo, y encima su edificio, los modelos de las láminas (tools/blender/rts_tierra.py). Mientras
 * llega cada uno, un volumen de aquí: torres de pétalos blancos con nervios de madera. La Terminal, que aún no tiene lámina, es
 * la de `earth-medium-terminal.ts`.
 */
const TAU = Math.PI * 2;
function colorea(g: THREE.BufferGeometry, de: (x: number, y: number, z: number, o: THREE.Color) => void): THREE.BufferGeometry {
  const s = g.index ? g.toNonIndexed() : g;
  s.deleteAttribute("uv");
  const p = s.attributes.position!;
  const col = new Float32Array(p.count * 3);
  const o = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    de(p.getX(i), p.getY(i), p.getZ(i), o);
    col.set([o.r, o.g, o.b], i * 3);
  }
  s.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return s;
}
const HIERBA = new THREE.Color(0x6f9440);
const SECA = new THREE.Color(0x9fb255);
const SENDA = new THREE.Color(0xcbb58f);
const TIERRA = new THREE.Color(0x86653f);
const OSCURA = new THREE.Color(0x4d3a28);
const CORTEZA = new THREE.Color(0x7c5f45);

/** Its ground: level as far as the building and the plaza reach, a low bank round it, and its thickness of earth, uneven below. */
function suelo(semilla: number): THREE.BufferGeometry {
  const [L, R, A] = [64, 12, 6];
  const pos: number[] = [];
  const idx: number[] = [];
  const pon = (e: number, y: (x: number, z: number, a: number) => number): void => {
    for (let i = 0; i < L; i++) {
      const a = (i / L) * TAU;
      const b = (0.95 + 0.04 * Math.sin(3 * a + semilla) + 0.02 * Math.sin(7 * a + semilla * 2.3)) * e;
      const [x, z] = [Math.cos(a) * ISLA_TIERRA.rx * b, Math.sin(a) * ISLA_TIERRA.rz * b];
      pos.push(x, y(x, z, a), z);
    }
  };
  for (let k = 0; k <= R; k++) pon(k / R, () => 0.9 * suave(0.88, 0.95, k / R) - 1.3 * suave(0.95, 1, k / R));
  for (let k = 1; k <= A; k++) pon((1 - k / A) ** 0.45, (x, z) => -1 - ISLA_TIERRA.grueso * (k / A) ** 0.5 * (0.7 + 0.5 * ruido(x / 14 + semilla, z / 14)));
  for (let k = 0; k < R + A; k++)
    for (let i = 0; i < L; i++) {
      const [p, q] = [k * L + i, k * L + ((i + 1) % L)];
      idx.push(p, q, p + L, q, q + L, p + L);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return colorea(g, (x, y, z, o) => {
    if (y < -0.6) return void o.copy(TIERRA).lerp(OSCURA, suave(-1, -9, y) * 0.9);
    o.copy(HIERBA).lerp(SECA, ruido(x / 13, z / 13 + semilla));
    o.lerp(SENDA, 0.85 * suave(PLAZA.r + 2, PLAZA.r - 2, Math.hypot(x - PLAZA.x, z - PLAZA.z)));
  });
}
/** The trees that hold it: from their roots, spread on the ground, to their boughs under the earth. */
function arboles(semilla: number): THREE.BufferGeometry {
  const ps: THREE.BufferGeometry[] = [];
  const palo = (p: readonly THREE.Vector3[], r0: number, r1: number, lados: number): void => void ps.push(new THREE.CylinderGeometry(r1, r0, 1, lados, 1, true).translate(0, 0.5, 0).applyMatrix4(new THREE.Matrix4().compose(p[0]!, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p[1]!.clone().sub(p[0]!).normalize()), new THREE.Vector3(1, p[0]!.distanceTo(p[1]!), 1))));
  TRONCOS_ISLA.forEach(([x, z, r], i) => {
    const v = (dx: number, y: number, dz: number): THREE.Vector3 => new THREE.Vector3(x + dx, y, z + dz);
    palo([v(0, -ALTO_ISLA - 2, 0), v(0, -ALTO_ISLA + 7, 0)], r * 1.75, r * 1.05, 11);
    palo([v(0, -ALTO_ISLA + 7, 0), v(0, -18, 0)], r * 1.05, r * 0.85, 11);
    palo([v(0, -18, 0), v(0, -4, 0)], r * 0.85, r * 1.9, 11);
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566 + azar(i, k + semilla);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      palo([v(c * r * 0.5, -22 + 3 * azar(i, k), s * r * 0.5), v(c * r * 3.4, -7, s * r * 3.4)], r * 0.36, r * 0.16, 6);
      palo([v(c * r * 0.9, -ALTO_ISLA + 4, s * r * 0.9), v(c * r * 2.5, -ALTO_ISLA - 1, s * r * 2.5)], r * 0.34, r * 0.14, 5);
    }
  });
  return colorea(mergeGeometries(ps)!, (x, y, z, o) => void o.copy(CORTEZA).multiplyScalar(0.72 + 0.45 * ruido((x + z) / 1.7, y / 9)).lerp(HIERBA, 0.25 * suave(-30, -44, y)));
}

interface Torre { readonly x: number; readonly z: number; readonly r: number; readonly h: number }
/** What stands on each island until its model comes: its towers. */
const TORRES: Readonly<Record<string, readonly Torre[]>> = {
  maestro: [{ x: 0, z: -12, r: 15, h: 92 }, { x: -25, z: -6, r: 10, h: 56 }, { x: 25, z: -6, r: 10, h: 62 }, { x: -13, z: -33, r: 9, h: 44 }, { x: 14, z: -33, r: 9, h: 48 }],
  residencias: [{ x: -24, z: -8, r: 12, h: 46 }, { x: 4, z: -18, r: 13, h: 60 }, { x: 30, z: -6, r: 11, h: 42 }],
};
const COMUN: readonly Torre[] = [{ x: 0, z: -12, r: 17, h: 52 }, { x: -29, z: -4, r: 11, h: 28 }, { x: 29, z: -4, r: 11, h: 32 }];
const [BLANCO, NERVIO, VIDRIO] = [new THREE.Color(0xf1ece0), new THREE.Color(0xa27546), new THREE.Color(0x8fc4cf)];
/** A tower of petals: they swell from its foot and close at its point, white between ribs of wood, a band of windows at each floor. */
function torre({ x, z, r, h }: Torre): THREE.BufferGeometry {
  const [P, K, S] = [7, 12, Math.round(h / 1.6)];
  const perfil = (s: number): number => r * (0.82 + 0.5 * Math.sin(Math.min(1, s * 1.5) * Math.PI) * (1 - s)) * (1 - s ** 2.6) + 0.15;
  const g = new THREE.CylinderGeometry(1, 1, 1, P * K, S, true);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const s = p.getY(i) + 0.5;
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const lomo = Math.abs(Math.cos((a * P) / 2));
    const q = perfil(s) * (0.84 + 0.16 * lomo ** 0.6);
    p.setXYZ(i, Math.cos(a) * q, s * h * (0.93 + 0.07 * lomo) - 0.4, Math.sin(a) * q);
  }
  g.computeVertexNormals();
  const c = colorea(g, (px, y, pz, o) => {
    const lomo = Math.abs(Math.cos((Math.atan2(pz, px) * P) / 2));
    const piso = (y / 6.4) % 1;
    o.copy(BLANCO).lerp(VIDRIO, lomo > 0.72 && y > 3 && y < h * 0.8 && piso > 0.35 ? 0.75 : 0).lerp(NERVIO, suave(0.3, 0.1, lomo));
  });
  return c.translate(x, 0, z);
}

export interface IslasTierra {
  readonly root: THREE.Group;
  readonly islas: readonly IslaVista[];
  en(x: number, z: number): IslaVista | undefined;
  /** Told as an island puts its model on (she may be standing there). */
  alVestir?: (w: IslaVista) => void;
  /** When every model has come (or failed: `fallos`). */
  readonly listo: Promise<void>;
  readonly fallos: string[];
}
/** The banners' cloth of each building on the plates. */
const TELA: Readonly<Record<string, number>> = { maestro: 0x2f6a46, residencias: 0x2f6a46 };
const TELA_COMUN = 0x1f5a3c;
/** The rooms of a building, in a garden of the island's own ground on its trees. */
export const salasTierra = (id: string, radio: number): Promise<SalasVista> => {
  const i = NODOS_TIERRA.findIndex((n) => n.id === id);
  return salasEn(id, "tierra", radio, {
    jardin: () => mergeGeometries([suelo(i * 1.9 + 1), arboles(i)])!,
    material: () => materialSuelo({ caras: THREE.DoubleSide, fuerza: 0.55 }),
    tierra: { rx: ISLA_TIERRA.rx * 0.88, rz: ISLA_TIERRA.rz * 0.88 },
    tela: TELA[id] ?? TELA_COMUN,
  });
};
export const nodoIsla = (n: NodoTierra): NodoTierra & { readonly y: number } => ({ ...n, y: alturaIsla(n) });
export function islasTierra(): IslasTierra {
  const root = new THREE.Group();
  root.name = "islas";
  const mat = materialSuelo({ caras: THREE.DoubleSide, fuerza: 0.55 });
  const liso = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x38342e });
  const islas = NODOS_TIERRA.map((n, i) => {
    const [tierra, troncos] = [suelo(i * 1.9 + 1), arboles(i)];
    const casa = n.id === "terminal" ? terminalTierra() : mergeGeometries((TORRES[n.id] ?? COMUN).map(torre))!;
    const w = new IslaVista(nodoIsla(n), [tierra, troncos, casa]);
    w.r = ISLA_TIERRA.rx + 4;
    w.tierra = { rx: ISLA_TIERRA.rx * 0.88, rz: ISLA_TIERRA.rz * 0.88 };
    // (No lake: there is water enough below.)
    w.lago = { x: 0, z: 0, rx: 0.01, rz: 0.01, y: -99 };
    w.root.add(new THREE.Mesh(mergeGeometries([tierra, troncos])!, mat), new THREE.Mesh(casa, liso));
    root.add(w.root);
    return w;
  });
  const pintura = {
    liso: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true }),
    vidrio: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.24, depthWrite: false }),
  };
  const fallos: string[] = [];
  const vista: { -readonly [K in keyof IslasTierra]: IslasTierra[K] } = { root, islas, fallos, listo: Promise.resolve(), en: (x, z) => islas.find((w) => Math.hypot(x - w.nodo.x, z - w.nodo.z) < w.r + 1) };
  vista.listo = (async () => {
    // One after another: a phone unpacks each in a breath.
    for (const w of islas) {
      const m = (MEDIDAS as unknown as Readonly<Record<string, { readonly radioM: readonly [number, number]}>>)[w.nodo.id];
      if (!m) continue;
      try {
        const nombre = `tierra-${w.nodo.id}`;
        visteIsla(w, await mallas(nombre, "tierra"), nombre, { ...pintura, mini: pintura.liso }, TELA[w.nodo.id] ?? TELA_COMUN, m.radioM, POZAS_ISLA[w.nodo.id] ?? w.lago);
        vista.alVestir?.(w);
      } catch (e) {
        fallos.push(w.nodo.nombre);
        console.warn(`earth medio: ${w.nodo.nombre}`, e);
      }
    }
  })();
  return vista;
}
