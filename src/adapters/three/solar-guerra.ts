import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FLORES, FRESAS, REACTOR, TENTACULOS, VIENTRE_MAYOR, VIENTRES_MENORES } from "@modules/polo/domain/comandante-solar";
import { materialKrill } from "./krill-solar";
import { PARTE, cubierta, falda, flor, fresa, krill, tentaculos } from "./solar-formas";
import { ARCOIRIS } from "./solar-luz";

/**
 * EL COMANDANTE SOLAR EN LA GUERRA (docs/design/comandante-solar.md): el mismo colosal del Polo, con las mismas medidas,
 * en una sola malla ligera pintada en sus vértices, como todo lo que la guerra dibuja (guerra-modelos.ts); y sus mini,
 * que dan vueltas a los edificios de su bando.
 */
type RGB = readonly [number, number, number];
const mezcla = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const BLANCO: RGB = [1, 0.98, 1];
/** The rainbow at `t` (0 … 1), as the bell's shader paints it. */
function arcoiris(t: number): RGB {
  const q = Math.min(1, Math.max(0, t)) * (ARCOIRIS.length - 1);
  const i = Math.min(ARCOIRIS.length - 2, Math.floor(q));
  return mezcla(ARCOIRIS[i]!, ARCOIRIS[i + 1]!, q - i);
}

/** Painted corner by corner (`color`: of its uv, what it is and where it stands), with nothing but its place and its colour. */
function pinta(g0: THREE.BufferGeometry, color: (u: number, v: number, parte: number, y: number) => RGB): THREE.BufferGeometry {
  const g = g0.index ? g0.toNonIndexed() : g0;
  if (g !== g0) g0.dispose();
  const p = g.attributes.position!;
  const { uv, aParte } = g.attributes;
  const c = new Float32Array(p.count * 3);
  // (the colours are the screen's own; the war's material works in linear light)
  const k = new THREE.Color();
  for (let i = 0; i < p.count; i++) k.setRGB(...color(uv?.getX(i) ?? 0, uv?.getY(i) ?? 0, aParte?.getX(i) ?? 0, p.getY(i)), THREE.SRGBColorSpace).toArray(c, i * 3);
  for (const n of Object.keys(g.attributes)) if (n !== "position") g.deleteAttribute(n);
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}
const liso = (c: RGB) => (): RGB => c;
const puesta = (g: THREE.BufferGeometry, x: number, y: number, z: number, k: number, yaw = 0, inclina = 0): THREE.BufferGeometry =>
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(inclina, yaw, 0, "YXZ")), new THREE.Vector3(k, k, k)));

/** The colossal over its sea, its feet on y = 0, its real size. */
export function comandanteSolar(): THREE.BufferGeometry {
  const l: THREE.BufferGeometry[] = [
    // Its sea (narrower than the bell: its neighbours are near), with the light it gives on it, and the bubbles of the insignias at its top.
    pinta(new THREE.CylinderGeometry(60, 63, 3, 28).translate(0, 1.5, 0), liso([0.1, 0.42, 0.62])),
    pinta(new THREE.CylinderGeometry(50, 50, 0.6, 24).translate(0, 3.2, 0), liso([0.36, 0.76, 0.86])),
    ...[VIENTRE_MAYOR, ...VIENTRES_MENORES].map((v) => pinta(new THREE.SphereGeometry(v.r * 1.25, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(v.x, 3, v.z), liso([0.68, 0.97, 0.95]))),
    // The bell, its colours from its top to its white hem.
    pinta(cubierta(96, 12), (u, v) => (v > 0.96 ? BLANCO : mezcla(arcoiris(v ** 1.5), BLANCO, 0.1 + 0.3 * Math.max(0, Math.cos(u * Math.PI * 2 * 20))))),
    pinta(falda(64, 4), (_u, v) => (v > 0.9 ? BLANCO : mezcla(arcoiris(0.72 + 0.28 * v), BLANCO, 0.3))),
    // The reactor, black, its lattice in gold.
    pinta(new THREE.IcosahedronGeometry(REACTOR.r, 2).translate(0, REACTOR.y, 0), liso([0.07, 0.06, 0.1])),
    pinta(new THREE.TorusGeometry(REACTOR.r * 0.86, 0.8, 4, 18).rotateX(Math.PI / 2).translate(0, REACTOR.y - REACTOR.r * 0.52, 0), liso([1, 0.86, 0.5])),
    pinta(new THREE.TorusGeometry(REACTOR.r * 1.005, 0.8, 4, 20).translate(0, REACTOR.y, 0), liso([1, 0.9, 0.7])),
    pinta(new THREE.TorusGeometry(REACTOR.r * 1.005, 0.8, 4, 20).rotateY(Math.PI / 2).translate(0, REACTOR.y, 0), liso([1, 0.9, 0.7])),
    // Its tentacles, straight down to the sea (seen from so far, a little thicker).
    pinta(tentaculos(TENTACULOS.map((t) => ({ ...t, r: t.r * 1.9, abajo: 0 })), 4, 12), (_u, _v, _p, y) => mezcla(arcoiris(((y * 0.02) % 1 + 1) % 1), BLANCO, 0.5)),
    ...FLORES.map((f) => puesta(pinta(flor(false), (_u, v, p) => (p === PARTE.estambre || p === PARTE.corazon ? [1, 0.84, 0.4] : mezcla([1, 0.88, 0.62], [0.99, 0.9, 0.98], Math.min(1, v * 2)))), f.x, f.y, f.z, f.r, f.yaw, f.inclina)),
    ...FRESAS.map((f) => puesta(pinta(fresa(false), (_u, _v, p) => (p === PARTE.fresa ? [0.93, 0.08, 0.1] : [0.35, 0.68, 0.24])), f.x, f.y, f.z, f.r * 1.15, f.yaw)),
  ];
  const g = mergeGeometries(l)!;
  for (const q of l) q.dispose();
  g.computeVertexNormals();
  return g;
}
/** How long a mini is on the field (m): it is seen among people drawn twice their size. */
const MINI_GUERRA_M = 8;
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();

/** The minis of the sides whose colossal stands: `ronda` for each building seen, then `acaba`. */
export class MinisGuerra {
  readonly mesh: THREE.InstancedMesh;
  private readonly uT = { value: 0 };
  private readonly fase: THREE.InstancedBufferAttribute;
  private n = 0;

  constructor(private readonly cap = 64) {
    const g = krill(false);
    this.fase = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
    g.setAttribute("aFase", this.fase);
    this.mesh = new THREE.InstancedMesh(g, materialKrill(this.uT), cap);
    this.mesh.name = "minis-solares";
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
  }

  /** Round what stands at (x, z), `r` from its middle and at about `y`; `id` tells each from the others. */
  ronda(t: number, id: number, x: number, z: number, r: number, y: number): void {
    if (this.n >= this.cap) return;
    this.uT.value = t;
    const giro = id % 2 ? 1 : -1;
    const a = id * 2.4 + giro * t * 0.5;
    _q.setFromEuler(_e.set(0, a + (giro * Math.PI) / 2, 0));
    this.fase.setX(this.n, (id * 0.618) % 1);
    this.mesh.setMatrixAt(this.n++, _m.compose(_v.set(x + Math.sin(a) * r, y + 1.6 * Math.sin(t * 0.9 + id), z + Math.cos(a) * r), _q, _s.setScalar(MINI_GUERRA_M)));
  }
  /**
   * A ring of them flying round (x, z), `r` from it and at about `y`, all the same way (`giro`: 1 or −1), each `largoM`
   * long: the Solar's key places (Berón 2026-12-27: «los krill arcoíris que vuelan en círculos sobre el área de construcción»).
   */
  corro(t: number, id: number, x: number, z: number, r: number, y: number, cuantos: number, giro: number, largoM: number): void {
    this.uT.value = t;
    for (let i = 0; i < cuantos && this.n < this.cap; i++) {
      const a = id * 1.3 + (i / cuantos) * Math.PI * 2 + giro * t * 0.32;
      _q.setFromEuler(_e.set(0, a + (giro * Math.PI) / 2, 0));
      this.fase.setX(this.n, ((id + i) * 0.618) % 1);
      this.mesh.setMatrixAt(this.n++, _m.compose(_v.set(x + Math.sin(a) * r, y + 1.8 * Math.sin(t * 0.8 + id + i * 1.7), z + Math.cos(a) * r), _q, _s.setScalar(largoM)));
    }
  }
  acaba(): void {
    this.mesh.count = this.n;
    this.mesh.visible = this.n > 0;
    this.mesh.instanceMatrix.needsUpdate = this.fase.needsUpdate = true;
    this.n = 0;
  }
  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}
