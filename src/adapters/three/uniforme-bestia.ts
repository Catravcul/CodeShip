import * as THREE from "three";
import { CUBE_FIGURE, type JointId } from "@modules/body/domain/skeleton";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import type { Figura } from "./figura";
import { cargarPartes } from "./persona-modelo";
import { cargarFiguras, urlUniforme, type Base } from "./uniforme-modelo";

/**
 * A WORK UNIFORM ON A BEAST (Berón 2026-12-27: «¿sería posible crear versiones de los uniformes para las versiones
 * liberadas? ¿o sería muy pesado?»; useful too for the masters that are animals of a humanoid shape). No new files: the
 * same uniform a person wears (uniforme-modelo.ts) is re-bound to the beast's own bones, and each stretch of it takes
 * the length and the thickness of the beast's body there. What the beast needs is a PATTERN: which of its bones stands
 * for each of the person's joints, and where its body is along that bone (`tramoDe` measures it on the bone's own
 * pieces, so nothing is stored). The beast keeps its whole body under the garment; its head, hands and feet stay bare
 * (no caps, gloves or boots: a skull with antlers and claws are not a person's).
 */
export interface TramoBestia {
  readonly hueso: THREE.Object3D;
  /** Where along the bone's own y its body starts and ends, from the person's top of that stretch to its bottom. */
  readonly arriba: number;
  readonly abajo: number;
  /** Its body there, in the bone's frame: its middle and its half size across (x) and in depth (z). */
  readonly cx: number;
  readonly ancho: number;
  readonly cz: number;
  readonly fondo: number;
}
export type PatronBestia = Readonly<Partial<Record<JointId, TramoBestia>>>;

/** How much of the body's points count as its thickness (the rest are spikes, plates and rags: they come through). */
const CUERPO = 0.8;
/** How much wider than the body the garment goes. */
const HOLGURA = 1.12;

const cuantil = (v: number[], q: number): number => {
  if (!v.length) return 0;
  v.sort((a, b) => a - b);
  return v[Math.min(v.length - 1, Math.floor(q * v.length))]!;
};

/**
 * A stretch of a beast's body: the pieces hung straight from `hueso` (its meshes, not its child bones), between
 * `arriba` and `abajo` of the bone's y. `centrado`, its middle is the bone's (a trunk).
 */
export function tramoDe(hueso: THREE.Object3D, arriba: number, abajo: number, centrado = false): TramoBestia {
  const xs: number[] = [], zs: number[] = [];
  const p = new THREE.Vector3();
  const y0 = Math.min(arriba, abajo), y1 = Math.max(arriba, abajo);
  for (const c of hueso.children) {
    const m = c as THREE.Mesh;
    if (!m.isMesh) continue;
    m.updateMatrix();
    const pos = m.geometry.getAttribute("position");
    const paso = Math.max(1, Math.floor(pos.count / 1500));
    for (let i = 0; i < pos.count; i += paso) {
      p.fromBufferAttribute(pos, i).applyMatrix4(m.matrix);
      if (p.y < y0 || p.y > y1) continue;
      xs.push(p.x);
      zs.push(p.z);
    }
  }
  const cx = centrado ? 0 : cuantil([...xs], 0.5);
  const cz = cuantil([...zs], 0.5);
  return { hueso, arriba, abajo, cx, cz, ancho: Math.max(cuantil(xs.map((x) => Math.abs(x - cx)), CUERPO), 0.01), fondo: Math.max(cuantil(zs.map((z) => Math.abs(z - cz)), CUERPO), 0.01) };
}

/** Each joint's place at rest in the person (feet on y = 0): the uniforms were bound there. */
const REPOSO: Readonly<Record<JointId, THREE.Vector3>> = (() => {
  const out = {} as Record<JointId, THREE.Vector3>;
  for (const j of CUBE_FIGURE.joints) {
    const p = new THREE.Vector3(j.pivot.x, j.pivot.y, j.pivot.z);
    out[j.id] = j.parent ? p.add(out[j.parent]) : p;
  }
  return out;
})();

/** The joints whose garments a beast does not wear: its own head, hands and feet show. */
const DESNUDO = /^(Head|Hand|Foot)/;
/** The stretch a bare joint's share of a kept point follows (a cuff's hem, a collar): the one it hangs from. */
const sosten = (j: JointId): JointId => j.replace(/^Hand/, "Forearm").replace(/^Foot/, "Shin").replace(/^Head$/, "Neck") as JointId;

/** The person's stretch a joint moves, on the mannequin the uniform was made on: its heights, middle and half sizes. */
function tramoPersona(j: JointId, f: Figura): { arriba: number; abajo: number; cx: number; ancho: number; cz: number; fondo: number } {
  const lado = j.endsWith("Right") ? -1 : 1;
  const media = (v: (i: number) => number, arriba: number, abajo: number): number => {
    let s = 0, n = 0;
    f.y.forEach((y, i) => {
      if (y >= abajo && y <= arriba) {
        s += v(i);
        n++;
      }
    });
    return n ? s / n : v(0);
  };
  const tronco = (arriba: number, abajo: number) => ({
    arriba, abajo, cx: 0,
    ancho: media((i) => f.w[i]!, arriba, abajo),
    cz: media((i) => (f.f[i]! - f.b[i]!) / 2, arriba, abajo),
    fondo: media((i) => (f.f[i]! + f.b[i]!) / 2, arriba, abajo),
  });
  const pierna = (arriba: number, abajo: number) => ({
    arriba, abajo, cx: lado * media((i) => f.px[i]!, arriba, abajo),
    ancho: media((i) => f.pw[i]!, arriba, abajo),
    cz: media((i) => (f.pf[i]! - f.pb[i]!) / 2, arriba, abajo),
    fondo: media((i) => (f.pf[i]! + f.pb[i]!) / 2, arriba, abajo),
  });
  const brazo = (arriba: number, abajo: number) => ({
    arriba, abajo, cx: lado * media((i) => f.ax[i]!, arriba, abajo),
    ancho: media((i) => f.aw[i]!, arriba, abajo),
    cz: media((i) => f.az[i]!, arriba, abajo),
    fondo: media((i) => f.ad[i]!, arriba, abajo),
  });
  const R = REPOSO;
  if (j === "Hips") return tronco(R.Hips.y, f.entrepierna);
  if (j.startsWith("Thigh")) return pierna(R.ThighLeft.y, R.ShinLeft.y);
  if (j.startsWith("Shin")) return pierna(R.ShinLeft.y, R.FootLeft.y);
  if (j.startsWith("Shoulder")) return brazo(R.ShoulderLeft.y, R.ForearmLeft.y);
  if (j.startsWith("Forearm")) return brazo(R.ForearmLeft.y, R.HandLeft.y);
  return tronco(R.Neck.y, R.Hips.y);                                     // (the back, the chest, the shoulder blades and the collar)
}

/** What takes a point of the person's stretch to the beast's, in the beast's bone's frame. */
export function aHueso(h: Omit<TramoBestia, "hueso">, b: TramoBestia): THREE.Matrix4 {
  const sx = (b.ancho / h.ancho) * HOLGURA;
  const sy = (b.abajo - b.arriba) / (h.abajo - h.arriba);
  const sz = (b.fondo / h.fondo) * HOLGURA;
  return new THREE.Matrix4().set(sx, 0, 0, b.cx - h.cx * sx, 0, sy, 0, b.arriba - h.arriba * sy, 0, 0, sz, b.cz - h.cz * sz, 0, 0, 0, 1);
}

/** A garment without the triangles that hang mostly from a joint the beast keeps bare, or from one it has no bone for. */
function sinDesnudo(geo: THREE.BufferGeometry, fuera: readonly boolean[]): THREE.BufferGeometry {
  const si = geo.getAttribute("skinIndex");
  const sw = geo.getAttribute("skinWeight");
  const w = new Float32Array(si.count);
  for (let v = 0; v < si.count; v++) for (let k = 0; k < 4; k++) if (fuera[si.getComponent(v, k)]) w[v]! += sw.getComponent(v, k);
  const idx = geo.getIndex();
  const n = idx ? idx.count : si.count;
  const at = (i: number) => (idx ? idx.getX(i) : i);
  const keep: number[] = [];
  for (let t = 0; t < n; t += 3) {
    const a = at(t), b = at(t + 1), c = at(t + 2);
    if (Math.max(w[a]!, w[b]!, w[c]!) < 0.5) keep.push(a, b, c);
  }
  const out = geo.clone();
  out.setIndex(keep);
  return out;
}

/** A garment without the triangles that hang at all from a joint the pattern has no bone for (they would have nowhere to go). */
function sinHueso(geo: THREE.BufferGeometry, falta: readonly boolean[]): THREE.BufferGeometry {
  if (!falta.some(Boolean)) return geo;
  const si = geo.getAttribute("skinIndex");
  const sw = geo.getAttribute("skinWeight");
  const mal = new Uint8Array(si.count);
  for (let v = 0; v < si.count; v++) for (let k = 0; k < 4; k++) if (sw.getComponent(v, k) > 0 && falta[si.getComponent(v, k)]) mal[v] = 1;
  const idx = geo.getIndex();
  const n = idx ? idx.count : si.count;
  const at = (i: number) => (idx ? idx.getX(i) : i);
  const keep: number[] = [];
  for (let t = 0; t < n; t += 3) if (!mal[at(t)] && !mal[at(t + 1)] && !mal[at(t + 2)]) keep.push(at(t), at(t + 1), at(t + 2));
  const out = geo.clone();
  out.setIndex(keep);
  return out;
}

/**
 * The uniform `id` (made on the base body `base`) for a beast with this pattern: a group to add anywhere under the
 * beast (the garment follows the pattern's bones, wherever it hangs). Undefined if it cannot be fetched.
 */
export async function uniformeSobreBestia(id: UniformeId, base: Base, patron: PatronBestia): Promise<THREE.Object3D | undefined> {
  try {
    const [partes, F] = await Promise.all([cargarPartes(urlUniforme(id, base)), cargarFiguras()]);
    const maniqui = F?.maniquies[base];
    if (!maniqui) return undefined;
    const grupo = new THREE.Group();
    grupo.name = `uniforme-${id}`;
    const resto = new THREE.Object3D();                                  // (a joint the pattern has no bone for: no kept point hangs from it)
    for (const p of partes) {
      if (p.nombre === "piel") continue;                                 // (the beast has its own skin)
      const geo = sinDesnudo(sinHueso(p.geometry, p.huesos.map((h) => !patron[sosten(h)])), p.huesos.map((h) => DESNUDO.test(h)));
      if (!geo.getIndex()?.count) continue;
      const material = Array.isArray(p.material) ? p.material.map((m) => m.clone()) : p.material.clone();
      for (const m of Array.isArray(material) ? material : [material]) (m as THREE.MeshStandardMaterial).fog = false;   // (as the beasts: seen past the fog)
      const malla = new THREE.SkinnedMesh(geo, material);
      malla.name = p.nombre;
      malla.frustumCulled = false;
      const tramos = p.huesos.map((h) => [sosten(h), patron[sosten(h)]] as const);
      const huesos = tramos.map(([, t]) => (t?.hueso ?? resto) as THREE.Bone);
      const inversas = tramos.map(([h, t]) => (t ? aHueso(tramoPersona(h, maniqui), t) : new THREE.Matrix4()));
      malla.bind(new THREE.Skeleton(huesos, inversas), new THREE.Matrix4());
      grupo.add(malla);
    }
    return grupo;
  } catch {
    return undefined;
  }
}
