import * as THREE from "three";
import { anclasCara, caraEn, exageraCara, mezclaCara, type AnclasCara, type CaraViva, type Emocion, type P3 } from "@modules/fauna/domain/expresion";
import type { Escultura } from "@modules/fauna/domain/escultura";
import type { FiguraMorfologica } from "./morfologia";

/**
 * O14 (Berón 2026-12-16 21:07: «darle más expresión a las caras de los guardianes y emblemas para poder reconocer lo
 * que sienten… quizás con un tipo de sonrisa»): THE ONE FACE OF EVERY GUARDIAN AND EMBLEM, driven by the shared
 * expression (fauna/domain/expresion.ts). On its own bones (`anclasCara`): on each side of its jaw the line of its mouth,
 * whose corner turns up when it smiles (the dolphin's smile) and parts at play (the relaxed open mouth); over each eye
 * a lid that blinks, a cheek that rises (smiling eyes) and the «∩» of a smiling eye. Its lines lie on its skin (cast
 * onto the sculpture, or its blocks, once). Drawn bigger on a giant (`exageraCara`), and glowing where it is dark (the
 * trench: `brillo`). Nuestro.
 */
export interface OpcionesCara {
  /** Its length (m): how much to exaggerate. */
  readonly largoM: number;
  /** Its sculpture (its eyes' size and place, and the skin its lines lie on). */
  readonly escultura?: Escultura;
  readonly mallas?: readonly THREE.Object3D[];
  /** Its lids' colour (default: its sculpture's skin or its head's block). */
  readonly piel?: number;
  /** Its lines' colour, and their glow where nothing is lit (the trench). */
  readonly linea?: number;
  readonly brillo?: number;
  /** No drawn «∩» over its eyes: its model already has its own lids and brows. */
  readonly sinArco?: boolean;
  /** A seed so two of them do not blink together. */
  readonly semilla?: number;
}

const ESF = new THREE.SphereGeometry(1, 14, 10);
const N = 14;

interface Linea {
  readonly mesh: THREE.Mesh;
}

/** A tube through `base` that bends into each of `metas` (morph targets, relative), at radius `r`. */
function tuboMorf(base: readonly THREE.Vector3[], metas: readonly (readonly THREE.Vector3[])[], r: number, mat: THREE.Material): THREE.Mesh {
  const tubo = (ps: readonly THREE.Vector3[]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...ps]), 3 * N, r, 6, false);
  const geo = tubo(base);
  const p0 = geo.getAttribute("position") as THREE.BufferAttribute;
  geo.morphAttributes.position = metas.map((m) => {
    const g = tubo(m);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    const d = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count * 3; i++) d[i] = p.array[i]! - p0.array[i]!;
    g.dispose();
    return new THREE.BufferAttribute(d, 3);
  });
  geo.morphTargetsRelative = true;
  return new THREE.Mesh(geo, mat);
}

export class CaraExpresiva {
  readonly root = new THREE.Group();
  private readonly lineas: Linea[] = [];
  private readonly labios: THREE.Mesh[] = [];
  private readonly arcos: THREE.Mesh[] = [];
  private readonly parpados: { arriba: THREE.Mesh; abajo: THREE.Mesh; r: P3; c: THREE.Vector3 }[] = [];
  private readonly semilla: number;
  private readonly sinArco: boolean;
  private actual: CaraViva;
  /** Its face now (for the live checks). */
  get cara(): CaraViva {
    return this.actual;
  }

  constructor(
    nodo: (id: string) => THREE.Object3D | undefined,
    readonly anclas: AnclasCara,
    o: OpcionesCara & { piel: number; superficie?: readonly THREE.Object3D[] },
  ) {
    this.semilla = o.semilla ?? 0;
    this.sinArco = o.sinArco ?? false;
    this.actual = caraEn("calma", 0, this.semilla);
    const x = exageraCara(o.largoM);
    const linea = new THREE.MeshStandardMaterial({ color: o.linea ?? 0x1a0e10, roughness: 0.6, emissive: o.brillo ?? 0x000000, emissiveIntensity: o.brillo ? 1.1 : 0, fog: !o.brillo });
    const piel = new THREE.MeshStandardMaterial({ color: o.piel, roughness: 0.75 });
    const pegar = this.pegador(o.superficie ?? []);
    // The mouth: on each side, from the tip back to the corner and a little past it, turning up at the end.
    const B = anclas.boca;
    const hb = B ? nodo(B.hueso) : undefined;
    if (B && hb) {
      for (const l of B.lados) {
        const a = new THREE.Vector3(...l.desde);
        const b = new THREE.Vector3(...l.hasta);
        const largo = a.distanceTo(b);
        const fin = b.clone().addScaledVector(b.clone().sub(a).normalize(), 0.15 * largo);
        const sube = Math.min(0.3, 0.11 * x) * largo;
        const abre = 0.05 * largo * x;
        const plano: THREE.Vector3[] = [];
        const sonrie: THREE.Vector3[] = [];
        const abierta: THREE.Vector3[] = [];
        for (let i = 0; i <= N; i++) {
          const s = i / N;
          const p = a.clone().lerp(fin, s);
          plano.push(p.clone());
          // (Level along the snout, curling up at its corner: s⁴.)
          sonrie.push(p.clone().setY(p.y + sube * s * s * s * s));
          abierta.push(p.clone().setY(p.y - abre * (1 - s) * (1 - s)));
        }
        const r = 0.006 * largo * x;
        const out = new THREE.Vector3(...l.fuera);
        const [P, S, A] = [plano, sonrie, abierta].map((ps) => pegar(hb, ps, r, out));
        const arriba = tuboMorf(P!, [S!], r, linea);
        // The lower lip: the same line, which parts from it at play (the relaxed open mouth).
        const abajo = tuboMorf(P!, [S!, A!], r * 0.8, linea);
        for (const m of [arriba, abajo]) {
          m.name = "cara-boca";
          m.castShadow = false;
          hb.add(m);
          this.lineas.push({ mesh: m });
        }
        this.labios.push(abajo);
      }
    }
    // The eyes: the upper lid (the blink), the cheek (smiling eyes) and the «∩» over it.
    for (const e of anclas.ojos) {
      const h = nodo(e.hueso);
      if (!h) continue;
      const pieza = o.escultura?.piezas.find((p) => p.tipo === "esfera" && p.id === e.hueso && p.hueso === e.hueso);
      const c = new THREE.Vector3(...(pieza && pieza.tipo === "esfera" ? pieza.en : ([0, 0, 0] as P3)));
      const r: P3 = pieza && pieza.tipo === "esfera" ? pieza.r : e.r;
      const lid = (): THREE.Mesh => {
        const m = new THREE.Mesh(ESF, piel);
        m.name = "cara-parpado";
        h.add(m);
        return m;
      };
      // The «∩»: across the eye's outer face, arching up when it smiles.
      const fuera = c.x + e.lado * r[0] * 1.05;
      const plano: THREE.Vector3[] = [];
      const arco: THREE.Vector3[] = [];
      for (let i = 0; i <= N; i++) {
        const s = i / N;
        const z = c.z + (s * 2 - 1) * r[2] * 1.4;
        plano.push(new THREE.Vector3(fuera, c.y - 0.3 * r[1], z));
        arco.push(new THREE.Vector3(fuera, c.y - 0.3 * r[1] + 1.3 * r[1] * Math.sin(Math.PI * s), z));
      }
      const ojo = tuboMorf(plano, [arco], 0.14 * Math.min(r[1], r[2]) * Math.min(2, x), linea);
      ojo.name = "cara-ojo";
      h.add(ojo);
      this.arcos.push(ojo);
      this.parpados.push({ arriba: lid(), abajo: lid(), r, c: c.clone().setX(c.x + e.lado * r[0] * 0.55) });
    }
    this.aplicar(this.actual);
  }

  /** Puts the points of a line on the skin (a hair out): from outside its side, the first surface it meets. */
  private pegador(superficie: readonly THREE.Object3D[]) {
    const ray = new THREE.Raycaster();
    const mallas: THREE.Object3D[] = [];
    for (const s of superficie) s.traverse((m) => (m as THREE.Mesh).isMesh && mallas.push(m));
    const visible = (m: THREE.Object3D): boolean => {
      for (let q: THREE.Object3D | null = m; q; q = q.parent) if (!q.visible) return false;
      return true;
    };
    const vivas = mallas.filter(visible);
    return (hueso: THREE.Object3D, ps: readonly THREE.Vector3[], r: number, out: THREE.Vector3): THREE.Vector3[] => {
      if (!vivas.length) return ps.map((p) => p.clone().addScaledVector(out, r));
      hueso.updateWorldMatrix(true, false);
      const inv = hueso.matrixWorld.clone().invert();
      return ps.map((p) => {
        const w = hueso.localToWorld(p.clone());
        const ext = hueso.localToWorld(p.clone().addScaledVector(out, 0.5)).sub(w);
        const dist = ext.length();
        const dir = ext.clone().normalize();
        // From outside, inwards: the last skin before the point (or the point itself, if it is already out).
        ray.set(w.clone().addScaledVector(dir, dist), dir.clone().negate());
        ray.far = dist;
        const hit = ray.intersectObjects(vivas, false).pop();
        const fuera = hit ? hit.point.clone().addScaledVector(dir, r * 1.3) : w.clone().addScaledVector(dir, r);
        return fuera.applyMatrix4(inv);
      });
    };
  }

  /** Each frame: its emotion at `t` s (towards it within about a second: `dt`). */
  update(t: number, e: Emocion, dt = 1 / 30): void {
    const meta = caraEn(e, t, this.semilla);
    const k = Math.min(1, dt * 1.5);
    const sigue = mezclaCara(this.actual, meta, k);
    // The blink is never blended (it would never shut).
    this.actual = { ...sigue, parpado: meta.parpado };
    this.aplicar(this.actual);
  }

  private aplicar(c: CaraViva): void {
    for (const { mesh } of this.lineas) mesh.morphTargetInfluences![0] = c.comisura;
    for (const m of this.labios) m.morphTargetInfluences![1] = c.boca;
    for (const m of this.arcos) {
      m.morphTargetInfluences![0] = c.ojoSonrisa;
      m.visible = !this.sinArco && c.ojoSonrisa > 0.3;
    }
    for (const p of this.parpados) {
      const [rx, ry, rz] = p.r;
      // Within the eye's own height (nothing sticks out of its head): the upper lid down from its top (the blink), the
      // cheek up from its bottom, its top a dome (the smiling eye's «∩» above it).
      const hA = Math.max(1e-4, 1.05 * ry * c.parpado);
      p.arriba.scale.set(rx * 0.6, hA, rz * 1.15);
      p.arriba.position.set(p.c.x, p.c.y + ry - hA, p.c.z);
      p.arriba.visible = c.parpado > 0.05;
      const hB = Math.max(1e-4, 0.6 * ry * c.ojoSonrisa);
      p.abajo.scale.set(rx * 0.6, hB, rz * 1.15);
      p.abajo.position.set(p.c.x, p.c.y - ry + hB, p.c.z);
      p.abajo.visible = c.ojoSonrisa > 0.05;
    }
  }

  /** It and all it hung on its bones. */
  dispose(): void {
    for (const { mesh } of this.lineas) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
    for (const m of this.arcos) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    for (const p of this.parpados) {
      p.arriba.removeFromParent();
      p.abajo.removeFromParent();
    }
  }
}

/**
 * The face of a figure of the morphology library (all the guardians and emblems but the kraken), from its own bones and,
 * if sculpted, on its sculpture's skin.
 */
export function caraDeFigura(fig: FiguraMorfologica, o: OpcionesCara): CaraExpresiva {
  const anclas = anclasCara(fig.esqueleto);
  const cabeza = fig.esqueleto.find((h) => h.id === "craneo" || h.id === "cabeza");
  const piel = o.piel ?? (o.escultura?.materiales.piel?.color ?? (cabeza ? fig.m.paleta[cabeza.color] : undefined) ?? 0x808080);
  fig.root.updateMatrixWorld(true);
  return new CaraExpresiva((id) => fig.nodo(id), anclas, { ...o, piel, superficie: o.mallas ?? [fig.root] });
}
