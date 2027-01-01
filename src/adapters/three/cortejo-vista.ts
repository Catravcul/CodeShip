import * as THREE from "three";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import type { GestoId, Morfologia } from "@modules/fauna/data/morfologia/tipos";
import type { Bola } from "@modules/fauna/domain/guardia";
import { cabezaDe, cortejoDe, cortejoEn, largoEnCortejo, type Cortejo } from "@modules/insignias/application/cortejos";
import { companerasDe, insigniasDe, type InsigniaDef } from "@modules/insignias/data/insignias";
import { RADIO_CORTEJO, type Cabeza } from "@modules/insignias/domain/cortejo";
import { bakeFigure } from "./figura-lejana";
import { FiguraMorfologica } from "./morfologia";

/**
 * THE GUARDIAN'S ESCORT, DRAWN (modules/insignias/application/cortejos.ts: where each goes): the five or six insignias
 * besides the principal, each one mesh and one draw call: its figure merged in a few poses of its gesture, one blended
 * into the next (a jointed figure is some forty draw calls, too many for a phone five times over).
 */
/** Poses of the gesture, how long they span (s), played there and back so that it never jumps. */
const POSES = 10;
const TRAMO_S = 1.6;
/** In the air, who has wings beats them and the rest are carried, still (magia/domain/impulso.ts: flying is not swimming). */
const GESTOS = { aire: ["volar", "calma"], agua: ["volar", "nadar", "andar", "calma"] } as const satisfies Record<string, readonly GestoId[]>;
const EN_AGUA: ReadonlySet<string> = new Set(["nave", "fondo"]);

export const gestoDeCortejo = (m: Morfologia, enAgua = false): GestoId => GESTOS[enAgua ? "agua" : "aire"].find((g) => m.movimiento.gestos.includes(g)) ?? "calma";

/** At most this many triangles each; over it, the smallest pieces go first (the octopus has hundreds of suckers). */
export const TRIANGULOS_CORTEJO = 8000;
function aligerar(f: FiguraMorfologica): void {
  f.root.updateMatrixWorld(true);
  const caja = new THREE.Box3();
  const v = new THREE.Vector3();
  const piezas = f.mallas
    .map((malla) => {
      const p = malla.geometry.index ?? malla.geometry.getAttribute("position");
      return { malla, n: p.count / 3, tam: caja.setFromObject(malla).getSize(v).length() };
    })
    .sort((a, b) => a.tam - b.tam);
  let n = piezas.reduce((s, q) => s + q.n, 0);
  for (const q of piezas) {
    if (n <= TRIANGULOS_CORTEJO) return;
    q.malla.removeFromParent();
    n -= q.n;
  }
}

/** Its figure in its poses, one unit long, its middle at the origin, no wider than its ball. */
export function geometriaCortejo(especie: string, enAgua = false): THREE.BufferGeometry {
  const m = figuraDeEspecie(especie)!;
  const f = new FiguraMorfologica(m, { escala: 1 / m.largo.valor });
  aligerar(f);
  const gesto = gestoDeCortejo(m, enAgua);
  const poses: THREE.BufferGeometry[] = [];
  for (let i = 0; i < POSES; i++) {
    f.animar(gesto, (i * TRAMO_S) / (POSES - 1));
    // (With an insect's see-through wings, solid here.)
    poses.push(bakeFigure(f.root, f.root, true)!);
  }
  const g = poses[0]!;
  g.computeBoundingBox();
  const c = g.boundingBox!.getCenter(new THREE.Vector3());
  const iguales = poses.filter((p) => p.getAttribute("position").count === g.getAttribute("position").count);
  let r = 0;
  const v = new THREE.Vector3();
  for (const p of iguales) {
    const q = p.translate(-c.x, -c.y, -c.z).getAttribute("position");
    for (let i = 0; i < q.count; i++) r = Math.max(r, v.fromBufferAttribute(q, i).length());
  }
  const k = Math.min(1, RADIO_CORTEJO / r);
  for (const p of iguales) p.scale(k, k, k);
  g.morphAttributes.position = iguales.map((p) => p.getAttribute("position").clone());
  g.morphTargetsRelative = false;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), RADIO_CORTEJO);
  for (const p of poses) if (p !== g) p.dispose();
  return g;
}

/** Its own colours, lit by the scene and, by `brillo` (0–1), of their own, so that it is seen in the dark or against the sky. */
function material(brillo: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.75, side: THREE.DoubleSide, fog: false });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * ${brillo.toFixed(3)};`);
  };
  m.customProgramCacheKey = () => `cortejo-${brillo.toFixed(3)}`;
  return m;
}

interface Una {
  readonly def: InsigniaDef;
  readonly largo: number;
  readonly malla: THREE.Mesh;
}

export class CortejoVista {
  readonly root = new THREE.Group();
  private readonly c: Cortejo;
  private readonly mat: THREE.MeshStandardMaterial;
  private readonly defs: readonly InsigniaDef[];
  private readonly unas: Una[] = [];
  private readonly sitios: THREE.Vector3[];
  private readonly base = new THREE.Matrix4();
  private readonly ejes = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] as const;
  private readonly balanceo = new THREE.Quaternion();
  private readonly giro = new THREE.Quaternion();
  private static readonly Z = new THREE.Vector3(0, 0, 1);

  /** `propio`: round another guardian, the whole six with its own places and top size (the clouds of the open world). */
  constructor(readonly escenario: string, brillo = 0.18, propio?: Pick<Cortejo, "puestos" | "tope">) {
    this.root.name = `cortejo-${escenario}`;
    this.c = { ...cortejoDe(escenario), ...propio };
    this.defs = propio ? insigniasDe(escenario) : companerasDe(escenario);
    this.mat = material(brillo);
    this.sitios = this.defs.map(() => new THREE.Vector3());
  }

  /** Their bodies, one by one (the echo). */
  get cuerpos(): readonly THREE.Mesh[] {
    return this.unas.map((u) => u.malla);
  }

  /** Where the insignia `id` is now, or nothing if it is not of this escort. */
  en(id: string): THREE.Vector3 | undefined {
    const i = this.defs.findIndex((q) => q.id === id);
    return i < 0 ? undefined : this.sitios[i];
  }
  largoDe(id: string): number {
    const q = this.defs.find((d) => d.id === id);
    return q ? largoEnCortejo(q, this.c) : 0;
  }

  /** Each frame, on its guardian's clock; `cabeza` and `cuerpo` where the scene moves it its own way (the kraken). */
  update(t: number, cabeza: Cabeza = cabezaDe(this.c, t), cuerpo?: readonly Bola[]): void {
    // One figure made each frame, not all at once: the scene opens without a stop.
    const falta = this.defs[this.unas.length];
    if (falta) {
      const malla = new THREE.Mesh(geometriaCortejo(falta.especie, EN_AGUA.has(this.escenario)), this.mat);
      const largo = largoEnCortejo(falta, this.c);
      malla.name = falta.id;
      malla.scale.setScalar(largo);
      this.unas.push({ def: falta, largo, malla });
      this.root.add(malla);
    }
    const f = cabeza.frente;
    const u = cabeza.arriba;
    const [x, y, z] = this.ejes;
    z.set(f.x, f.y, f.z);
    y.set(u.x, u.y, u.z);
    x.crossVectors(y, z).normalize();
    this.giro.setFromRotationMatrix(this.base.makeBasis(x, y, z));
    cortejoEn(this.c, cabeza, t, cuerpo, this.defs).forEach((p, i) => {
      this.sitios[i]!.set(p.x, p.y, p.z);
      const una = this.unas[i];
      if (!una) return;
      una.malla.position.copy(this.sitios[i]!);
      una.malla.quaternion.copy(this.giro).multiply(this.balanceo.setFromAxisAngle(CortejoVista.Z, 0.12 * Math.sin(t * 0.5 + i * 1.7)));
      // There and back through its poses, one blended into the next.
      const w = una.malla.morphTargetInfluences!;
      const n = w.length - 1;
      w.fill(0);
      if (n < 1) return;
      const s = ((t / TRAMO_S + i * 0.31) % 2 + 2) % 2;
      const k = (s > 1 ? 2 - s : s) * n;
      const a = Math.min(n - 1, Math.floor(k));
      w[a] = 1 - (k - a);
      w[a + 1] = k - a;
    });
  }

  dispose(): void {
    for (const q of this.unas) q.malla.geometry.dispose();
    this.mat.dispose();
  }
}
