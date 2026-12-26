import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ANILLOS } from "@modules/macrocosmos/data/partida";

/**
 * THE WAR'S FIELD (docs/design/macrocosmos.md §7): one ground made of the sanctuaries that meet on it, each the biome of
 * its side (Berón's template: «el campo de batalla junta sus biomas solo»), what grows or stands on it, and round it the
 * natural catastrophe that closes every sanctuary: the savanna's storm, the pole's blizzard.
 */
interface Bioma {
  readonly suelo: readonly [number, number, number];
  readonly claro: number;
  readonly muro: number;
  readonly niebla: number;
}
const BIOMAS: Readonly<Record<string, Bioma>> = {
  sabana: { suelo: [0xc2a15b, 0xa98a48, 0x93994a], claro: 0xb08c5c, muro: 0x57506a, niebla: 0xd9c39a },
  "polo-dragon": { suelo: [0xc9d8e2, 0xafcbdb, 0x82b4cd], claro: 0xa3bccb, muro: 0xdfeaf2, niebla: 0xdbe8f0 },
};
const bioma = (id: string): Bioma => BIOMAS[id] ?? BIOMAS.sabana!;

/** A repeatable 0–1 for a pair of whole numbers. */
const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function ruido(x: number, z: number): number {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const u = (x - i) ** 2 * (3 - 2 * (x - i));
  const v = (z - j) ** 2 * (3 - 2 * (z - j));
  return (h01(i, j) * (1 - u) + h01(i + 1, j) * u) * (1 - v) + (h01(i, j + 1) * (1 - u) + h01(i + 1, j + 1) * u) * v;
}

export interface BaseCampo { readonly x: number; readonly z: number; readonly santuario: string }

const pintada = (g: THREE.BufferGeometry, c: number): THREE.BufferGeometry => {
  const s = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(s.attributes)) if (k !== "position") s.deleteAttribute(k);
  const col = new THREE.Color(c);
  const n = s.attributes.position!.count;
  s.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [col.r, col.g, col.b][i % 3]!), 3));
  return s;
};
const junta = (ps: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const g = mergeGeometries(ps)!;
  g.computeVertexNormals();
  return g;
};
/** What stands on each biome: [shape, how many per 100 × 100 m, smallest and largest scale]. */
const COSAS: Readonly<Record<string, readonly (readonly [() => THREE.BufferGeometry, number, number, number])[]>> = {
  sabana: [
    // An umbrella acacia.
    [() => junta([
      pintada(new THREE.CylinderGeometry(0.25, 0.5, 5, 5).translate(0, 2.5, 0), 0x5f4630),
      pintada(new THREE.CylinderGeometry(0.15, 0.25, 3.4, 4).rotateZ(0.8).translate(-1.2, 5.4, 0), 0x5f4630),
      pintada(new THREE.CylinderGeometry(0.15, 0.25, 3.4, 4).rotateZ(-0.8).translate(1.2, 5.4, 0.3), 0x5f4630),
      pintada(new THREE.IcosahedronGeometry(3.6, 1).scale(1, 0.24, 1).translate(0, 6.9, 0), 0x7b8f35),
      pintada(new THREE.IcosahedronGeometry(2.4, 1).scale(1, 0.26, 1).translate(1.8, 6.3, 1), 0x68802f),
    ]), 0.9, 0.7, 1.3],
    // A tuft of dry grass.
    [() => junta(Array.from({ length: 5 }, (_, i) => pintada(new THREE.ConeGeometry(0.16, 1.5, 3).rotateX(0.35 * Math.cos(i * 1.3)).rotateZ(0.35 * Math.sin(i * 1.3)).translate(Math.sin(i * 1.3) * 0.35, 0.6, Math.cos(i * 1.3) * 0.35), i % 2 ? 0xd6b45e : 0xb4964a))), 26, 0.7, 1.5],
    [() => pintada(new THREE.IcosahedronGeometry(1, 0).scale(1.3, 0.8, 1), 0x8f7a62), 1.6, 0.5, 1.5],
  ],
  "polo-dragon": [
    // A hummock of pressed ice.
    [() => junta([
      pintada(new THREE.IcosahedronGeometry(1.6, 0).scale(1.2, 0.9, 1), 0xd8edf7),
      pintada(new THREE.BoxGeometry(1.8, 2.4, 0.6).rotateZ(0.5).rotateY(0.6).translate(1, 0.9, 0.4), 0xa8d6ea),
      pintada(new THREE.BoxGeometry(1.4, 2, 0.5).rotateZ(-0.6).rotateY(1.7).translate(-0.9, 0.7, 0.2), 0xf4fafd),
    ]), 2.4, 0.5, 1.4],
    // A pool of melt water.
    [() => pintada(new THREE.CylinderGeometry(2.6, 2.6, 0.1, 9), 0x4aa3c9), 1.8, 0.5, 1.6],
  ],
};

export class CampoGuerra {
  readonly root = new THREE.Group();
  readonly niebla: THREE.Color;
  private readonly muro: THREE.Mesh;

  constructor(
    private readonly bases: readonly BaseCampo[],
    readonly radio: number,
  ) {
    this.root.name = "campo-guerra";
    this.niebla = bases.reduce((c, b) => c.add(new THREE.Color(bioma(b.santuario).niebla)), new THREE.Color(0, 0, 0)).multiplyScalar(1 / bases.length);
    this.root.add(this.suelo());
    for (const s of new Set(bases.map((b) => b.santuario))) this.cosas(s);
    this.root.add((this.muro = this.pared()));
  }

  /** Whose biome a point is: the nearest side's, the border between two crooked. */
  private de(x: number, z: number): string {
    const dx = (ruido(x / 26, z / 26) - 0.5) * 60;
    const dz = (ruido(x / 26 + 40, z / 26) - 0.5) * 60;
    let mejor = this.bases[0]!;
    let dm = Infinity;
    for (const b of this.bases) {
      const d = Math.hypot(x + dx - b.x, z + dz - b.z);
      if (d < dm) (dm = d), (mejor = b);
    }
    return mejor.santuario;
  }

  private suelo(): THREE.Mesh {
    const lado = this.radio * 2 + 160;
    const n = Math.min(200, Math.round(lado / 3.2));
    const g = new THREE.PlaneGeometry(lado, lado, n, n).rotateX(-Math.PI / 2);
    const p = g.attributes.position!;
    const col = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    const o = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const b = bioma(this.de(x, z));
      const r = ruido(x / 18, z / 18) * 0.65 + ruido(x / 6, z / 6) * 0.35;
      c.set(b.suelo[0]).lerp(o.set(b.suelo[1]), Math.min(1, r * 1.3)).lerp(o.set(b.suelo[2]), Math.max(0, ruido(x / 34 + 9, z / 34) - 0.5) * 1.5);
      // Trodden earth round each main building.
      const cerca = Math.min(...this.bases.map((q) => Math.hypot(x - q.x, z - q.z)));
      c.lerp(o.set(b.claro), Math.max(0, Math.min(0.75, (ANILLOS.at(-1)![1] + 12 - cerca) / 30)) * (0.6 + r * 0.6));
      c.multiplyScalar(0.94 + h01(i, 3) * 0.12);
      col.set([c.r, c.g, c.b], i * 3);
      // Flat to play on; past the edge the land rises.
      const fuera = Math.hypot(x, z) - this.radio;
      if (fuera > 0) p.setY(i, Math.min(1, fuera / 40) * (4 + 16 * ruido(x / 22, z / 22)));
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.name = "suelo";
    return m;
  }

  private cosas(s: string): void {
    const R = this.radio + 30;
    for (const [k, [forma, por, min, max]] of (COSAS[s] ?? COSAS.sabana!).entries()) {
      const n = Math.min(1600, Math.round(((2 * R) / 100) ** 2 * por));
      const sitios: THREE.Matrix4[] = [];
      const q = new THREE.Quaternion();
      for (let i = 0; i < n; i++) {
        const x = (h01(i, k * 7 + 1) - 0.5) * 2 * R;
        const z = (h01(i, k * 7 + 2) - 0.5) * 2 * R;
        const d = Math.hypot(x, z);
        const base = Math.min(...this.bases.map((b) => Math.hypot(x - b.x, z - b.z)));
        // Tall things leave the bases and the middle of the field clear.
        if (d > R || this.de(x, z) !== s || base < (k === 1 ? 30 : ANILLOS.at(-1)![1] + 16) || (k === 0 && d < 34)) continue;
        const e = min + (max - min) * h01(i, k * 7 + 3);
        sitios.push(new THREE.Matrix4().compose(new THREE.Vector3(x, d > this.radio ? 2 : 0, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), h01(i, 5) * 6.28), new THREE.Vector3(e, e, e)));
      }
      const m = new THREE.InstancedMesh(forma(), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), Math.max(1, sitios.length));
      m.count = sitios.length;
      sitios.forEach((x, i) => m.setMatrixAt(i, x));
      m.frustumCulled = false;
      m.name = `cosas-${s}-${k}`;
      this.root.add(m);
    }
  }

  /** The catastrophe on the edge: a wall of cloud, its biome's colour on each stretch, fading upwards. */
  private pared(): THREE.Mesh {
    const g = new THREE.CylinderGeometry(this.radio + 46, this.radio + 26, 70, 72, 5, true).translate(0, 30, 0);
    const p = g.attributes.position!;
    const col = new Float32Array(p.count * 4);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      c.set(bioma(this.de(x, z)).muro).multiplyScalar(0.8 + 0.4 * ruido(x / 14, z / 14 + p.getY(i) / 9));
      col.set([c.r, c.g, c.b, Math.max(0, 0.85 - (p.getY(i) + 5) / 72) * (0.7 + 0.5 * ruido(x / 20, z / 20))], i * 4);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 4));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }));
    m.name = "catastrofe";
    m.renderOrder = 2;
    return m;
  }

  frame(t: number): void {
    // Turning would carry each stretch to another's land: it breathes instead.
    this.muro.scale.y = 1 + 0.06 * Math.sin(t * 0.5);
    this.muro.rotation.y = 0.03 * Math.sin(t * 0.17);
  }
}
