import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { CuartoCristal, PuertaCristal } from "@modules/compartimentos/domain/pisos-cristal";

const caja = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): THREE.BufferGeometry => {
  const g = new THREE.BoxGeometry(Math.max(0.01, x1 - x0), Math.max(0.01, y1 - y0), Math.max(0.01, z1 - z0));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
};

/** How far the frame's posts stand from each other along a wall, m (nuestro: paneles de ~4 m). */
const PANEL_M = 4;
/** Each door's two leaves slide open when she comes this near, m (nuestro). */
const ABRE_M = 9;

/**
 * LOS PISOS DE CRISTAL DIBUJADOS (Berón 2026-12-18; compartimentos/domain/pisos-cristal.ts): el vidrio de cada piso
 * (sus paredes con sus huecos y su techo), un marco de madera oscura (los cantos, los montantes cada ~4 m y el canto del
 * techo) y, en cada puerta, su marco y dos hojas de cristal que se abren corriéndose a los lados cuando ella se acerca
 * (y cuando sale una alfombra). Todo el vidrio en una malla y el marco en otra; las hojas, una malla cada una.
 */
export class PisosCristalVista {
  readonly root = new THREE.Group();
  private readonly hojas: { readonly p: PuertaCristal; readonly izq: THREE.Mesh; readonly der: THREE.Mesh; abierta: number }[] = [];

  constructor(cuartos: readonly CuartoCristal[]) {
    this.root.name = "pisos-cristal";
    const vidrio: THREE.BufferGeometry[] = [];
    const marco: THREE.BufferGeometry[] = [];
    for (const c of cuartos) {
      for (const s of [...c.paredes, c.techo]) vidrio.push(caja(s.x0, s.x1, s.y0, s.y1, s.z0, s.z1));
      const { x0, x1, z0, z1 } = c.caja;
      const yb = c.y0 - 0.6;
      // The four corner posts and the roof's edge.
      for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]] as const) marco.push(caja(x - 0.18, x + 0.18, yb, c.y1, z - 0.18, z + 0.18));
      marco.push(caja(x0, x1, c.y1 - 0.25, c.y1 + 0.05, z0 - 0.12, z0 + 0.12), caja(x0, x1, c.y1 - 0.25, c.y1 + 0.05, z1 - 0.12, z1 + 0.12));
      marco.push(caja(x0 - 0.12, x0 + 0.12, c.y1 - 0.25, c.y1 + 0.05, z0, z1), caja(x1 - 0.12, x1 + 0.12, c.y1 - 0.25, c.y1 + 0.05, z0, z1));
      // The mullions: on each wall piece, every ~4 m, and over the roof's glass, a grid of the same.
      for (const s of c.paredes) {
        const lx = s.x1 - s.x0;
        const lz = s.z1 - s.z0;
        const largo = Math.max(lx, lz);
        const n = Math.max(1, Math.round(largo / PANEL_M));
        for (let i = 1; i < n; i++) {
          const f = i / n;
          if (lx >= lz) marco.push(caja(s.x0 + lx * f - 0.07, s.x0 + lx * f + 0.07, s.y0, s.y1, s.z0 - 0.05, s.z1 + 0.05));
          else marco.push(caja(s.x0 - 0.05, s.x1 + 0.05, s.y0, s.y1, s.z0 + lz * f - 0.07, s.z0 + lz * f + 0.07));
        }
      }
      for (let x = x0 + PANEL_M * 2; x < x1 - 1; x += PANEL_M * 2) marco.push(caja(x - 0.08, x + 0.08, c.y1 - 0.05, c.y1 + 0.06, z0, z1));
      for (const p of c.puertas) {
        // The door's frame: its two jambs and its lintel.
        const [a0, a1] = [p.desde, p.hasta];
        const jamba = (u: number) => (p.pared === "x" ? caja(p.en - 0.2, p.en + 0.2, p.y0, p.y1 + 0.3, u - 0.15, u + 0.15) : caja(u - 0.15, u + 0.15, p.y0, p.y1 + 0.3, p.en - 0.2, p.en + 0.2));
        marco.push(jamba(a0), jamba(a1), p.pared === "x" ? caja(p.en - 0.2, p.en + 0.2, p.y1, p.y1 + 0.3, a0, a1) : caja(a0, a1, p.y1, p.y1 + 0.3, p.en - 0.2, p.en + 0.2));
        // Its two sliding leaves (each half the opening; they slide behind the wall to each side).
        const mitad = (a1 - a0) / 2;
        const hoja = () => new THREE.Mesh(p.pared === "x" ? new THREE.BoxGeometry(0.06, p.y1 - p.y0 - 0.1, mitad) : new THREE.BoxGeometry(mitad, p.y1 - p.y0 - 0.1, 0.06), MAT_HOJA);
        const izq = hoja();
        const der = hoja();
        for (const h of [izq, der]) {
          h.name = `hoja-${p.estacion}`;
          this.root.add(h);
        }
        this.hojas.push({ p, izq, der, abierta: 0 });
        this.ponerHojas(this.hojas[this.hojas.length - 1]!);
      }
    }
    const v = new THREE.Mesh(mergeGeometries(vidrio), MAT_VIDRIO);
    v.name = "vidrio-pisos";
    v.renderOrder = 3;
    const m = new THREE.Mesh(mergeGeometries(marco), new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.7, metalness: 0.05 }));
    m.name = "marco-pisos";
    this.root.add(v, m);
  }

  private ponerHojas(h: (typeof this.hojas)[number]): void {
    const { p } = h;
    const mitad = (p.hasta - p.desde) / 2;
    const y = (p.y0 + p.y1) / 2 + 0.05;
    const corre = h.abierta * mitad * 0.95;
    const u0 = p.desde + mitad / 2 - corre;
    const u1 = p.hasta - mitad / 2 + corre;
    if (p.pared === "x") {
      h.izq.position.set(p.en, y, u0);
      h.der.position.set(p.en, y, u1);
    } else {
      h.izq.position.set(u0, y, p.en);
      h.der.position.set(u1, y, p.en);
    }
  }

  /** Each frame: the doors near her (or near a carpet going through) slide open, the others shut. */
  update(dt: number, cerca: readonly { readonly x: number; readonly y: number; readonly z: number }[]): void {
    for (const h of this.hojas) {
      const { p } = h;
      const cx = p.pared === "x" ? p.en : (p.desde + p.hasta) / 2;
      const cz = p.pared === "x" ? (p.desde + p.hasta) / 2 : p.en;
      const abre = cerca.some((q) => Math.hypot(q.x - cx, q.z - cz) < ABRE_M && q.y > p.y0 - 3 && q.y < p.y1 + 2) ? 1 : 0;
      const antes = h.abierta;
      h.abierta += Math.sign(abre - h.abierta) * Math.min(Math.abs(abre - h.abierta), dt * 1.2);
      if (h.abierta !== antes) this.ponerHojas(h);
    }
  }
}

/** Laminated façade glass: clear with a faint blue-green edge tint (nuestro). */
const MAT_VIDRIO = new THREE.MeshStandardMaterial({ color: 0xd6f1ff, roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
const MAT_HOJA = new THREE.MeshStandardMaterial({ color: 0xcfeeff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
