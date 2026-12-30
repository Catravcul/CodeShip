import * as THREE from "three";
import { materialKrill } from "./krill-solar";
import { krill } from "./solar-formas";
import { ARCOIRIS } from "./solar-luz";
import { geometriaMini, materialMini, type FormaMini } from "./solar-minis";

/**
 * LOS MINI DEL COMANDANTE SOLAR EN LA GUERRA (docs/design/comandante-solar.md «En la guerra»): el que cada edificio lleva
 * sobre su corona, de su propia forma (solar-minis.ts), el krill que ronda a los que no tienen uno y los corros de krill
 * de los puntos clave. El colosal es un modelo (tools/blender/rts_polo_solar.py).
 */
type RGB = readonly [number, number, number];
const mezcla = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** The rainbow at `t` (0 … 1), as the bell's shader paints it. */
function arcoiris(t: number): RGB {
  const q = Math.min(1, Math.max(0, t)) * (ARCOIRIS.length - 1);
  const i = Math.min(ARCOIRIS.length - 2, Math.floor(q));
  return mezcla(ARCOIRIS[i]!, ARCOIRIS[i + 1]!, q - i);
}

/** How long a mini is on the field (m): it is seen among people drawn twice their size. */
const MINI_GUERRA_M = 8;
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();

/**
 * The small Commander of its own that each building has («cada edificio tiene su propio mini… con la forma y el tamaño que
 * sea»: Berón's base of 2026-12-30), by its light model: its form, that tells it apart, how high it stays over the crown and
 * how long it is, in that model's metres. It is what gives the building its energy (`rinde`): one that gets none has no mini.
 */
export const MINI_PROPIO: Readonly<Record<string, { readonly forma: FormaMini; readonly y: number; readonly largo: number }>> = {
  "polo-rts-maestro": { forma: "ballena", y: 92, largo: 36 },
  "polo-rts-ciencias": { forma: "krill", y: 88.5, largo: 27 },
  "polo-rts-cultivo": { forma: "diatomeas", y: 95, largo: 26 },
  "polo-rts-entrenamiento": { forma: "orca", y: 117, largo: 44 },
  "polo-rts-residencias": { forma: "oso", y: 91, largo: 28 },
  "polo-rts-convivencia": { forma: "petrel", y: 91, largo: 27 },
};
/** The aurora a mini leaves behind: a band 1 of radius that fades round `ESTELA_RAD`, from pink to green. */
const ESTELA_RAD = 2.9;
function estela(): THREE.BufferGeometry {
  const n = 22;
  const g = new THREE.BufferGeometry();
  const p: number[] = [];
  const c: number[] = [];
  const f: number[] = [];
  const k = new THREE.Color();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -t * ESTELA_RAD;
    const ancho = 0.05 + 0.24 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.7));
    [-1, 0, 1].forEach((s) => {
      p.push(Math.sin(a) * (1 + s * ancho * 0.5), s * ancho * 0.7 + t * 0.2, Math.cos(a) * (1 + s * ancho * 0.5));
      k.setRGB(...arcoiris(1 - (0.15 + 0.6 * t + s * 0.12)), THREE.SRGBColorSpace);
      c.push(k.r, k.g, k.b, (s ? 0 : 0.95) * Math.min(1, t * 5) * (1 - t) ** 0.7);
    });
    if (i < n) for (const s of [0, 1]) f.push(i * 3 + s, i * 3 + s + 1, i * 3 + s + 3, i * 3 + s + 1, i * 3 + s + 4, i * 3 + s + 3);
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 4));
  g.setIndex(f);
  return g;
}

/** One form of them, instanced. */
class Banco {
  readonly mesh: THREE.InstancedMesh;
  private readonly fase: THREE.InstancedBufferAttribute;
  private n = 0;
  constructor(forma: FormaMini, private readonly cap: number, uT: THREE.IUniform<number>) {
    const g = forma === "krill" ? krill(false) : geometriaMini(forma);
    this.fase = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
    g.setAttribute("aFase", this.fase);
    this.mesh = new THREE.InstancedMesh(g, forma === "krill" ? materialKrill(uT) : materialMini(forma, uT), cap);
    this.mesh.name = `minis-solares-${forma}`;
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
  }
  /** One at (x, y, z), its head to `yaw`, `largo` long; whether there was room. */
  pon(fase: number, x: number, y: number, z: number, yaw: number, largo: number): boolean {
    if (this.n >= this.cap) return false;
    this.fase.setX(this.n, (fase * 0.618) % 1);
    this.mesh.setMatrixAt(this.n++, _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, yaw, 0)), _s.setScalar(largo)));
    return true;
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

/** The minis of the sides whose colossal stands: `propio` or `ronda` for each building it feeds, `corro` for its key places, then `acaba`. */
export class MinisGuerra {
  readonly root = new THREE.Group();
  private readonly uT = { value: 0 };
  private readonly bancos = new Map<FormaMini, Banco>();
  /** The auroras of the buildings' own krill. */
  readonly estelas: THREE.InstancedMesh;
  private ne = 0;

  constructor(private readonly cap = 64) {
    this.estelas = new THREE.InstancedMesh(estela(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), cap);
    this.estelas.name = "auroras-solares";
    this.estelas.frustumCulled = false;
    this.estelas.count = 0;
    this.root.add(this.estelas);
  }

  /** Those of one form (made the first time one is asked for). */
  banco(f: FormaMini): Banco {
    let b = this.bancos.get(f);
    if (!b) {
      this.bancos.set(f, (b = new Banco(f, this.cap, this.uT)));
      this.root.add(b.mesh);
    }
    return b;
  }

  /** Round what stands at (x, z), `r` from its middle and at about `y`; `id` tells each from the others. */
  ronda(t: number, id: number, x: number, z: number, r: number, y: number): void {
    this.uT.value = t;
    const giro = id % 2 ? 1 : -1;
    const a = id * 2.4 + giro * t * 0.5;
    this.banco("krill").pon(id, x + Math.sin(a) * r, y + 1.6 * Math.sin(t * 0.9 + id), z + Math.cos(a) * r, a + (giro * Math.PI) / 2, MINI_GUERRA_M);
  }
  /**
   * A ring of them flying round (x, z), `r` from it and at about `y`, all the same way (`giro`: 1 or −1), each `largoM`
   * long: the Solar's key places (Berón 2026-12-27: «los krill arcoíris que vuelan en círculos sobre el área de construcción»).
   */
  corro(t: number, id: number, x: number, z: number, r: number, y: number, cuantos: number, giro: number, largoM: number): void {
    this.uT.value = t;
    for (let i = 0; i < cuantos; i++) {
      const a = id * 1.3 + (i / cuantos) * Math.PI * 2 + giro * t * 0.32;
      this.banco("krill").pon(id + i, x + Math.sin(a) * r, y + 1.8 * Math.sin(t * 0.8 + id + i * 1.7), z + Math.cos(a) * r, a + (giro * Math.PI) / 2, largoM);
    }
  }
  /** One of that form, `largo` long, that sways with its middle at (x, y, z), seen from its side (the diatoms, from their front). */
  en(t: number, id: number, forma: FormaMini, x: number, y: number, z: number, largo: number): void {
    this.uT.value = t;
    const a = (forma === "diatomeas" ? 0 : Math.PI / 2) + 0.25 * Math.sin(t * 0.3 + id);
    const h = y + largo * 0.018 * Math.sin(t * 0.8 + id);
    if (!this.banco(forma).pon(id, x, h, z, a, largo)) return;
    // The krill, that has no jet of light under it, trails its aurora.
    if (forma !== "krill" || this.ne >= this.cap) return;
    const re = largo * 0.55;
    _q.setFromEuler(_e.set(0, a - Math.PI / 2 + 0.3, 0));
    this.estelas.setMatrixAt(this.ne++, _m.compose(_v.set(x - largo * 0.3, h, z - re), _q, _s.setScalar(re)));
  }
  /** The mini of its own of a building that stands at (x, y, z), its model drawn `escala` its size (`MINI_PROPIO`): over its crown. */
  propio(t: number, id: number, modelo: string, x: number, y: number, z: number, escala: number): void {
    const m = MINI_PROPIO[modelo];
    if (m) this.en(t, id, m.forma, x, y + m.y * escala, z, m.largo * escala);
  }
  acaba(): void {
    this.estelas.count = this.ne;
    this.estelas.visible = this.ne > 0;
    this.estelas.instanceMatrix.needsUpdate = true;
    this.ne = 0;
    for (const b of this.bancos.values()) b.acaba();
  }
  dispose(): void {
    this.estelas.geometry.dispose();
    (this.estelas.material as THREE.Material).dispose();
    this.estelas.dispose();
    for (const b of this.bancos.values()) b.dispose();
  }
}
