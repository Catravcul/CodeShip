import * as THREE from "three";
import { dondeVaEn, type Horario, type QuienVa } from "@modules/transporte/domain/horario";
import { nave, vehiculo, type FormaVehiculo } from "./guerra-vehiculos";

/**
 * LA NAVE Y LOS VEHÍCULOS DE UN MUNDO ABIERTO (docs/design/turismo-abierto.md): las formas de las guerras (`guerra-vehiculos.ts`),
 * provisionales, a la talla de quien anda por aquí. Una malla cada uno: cuatro en total.
 */
/** How many times its model each one is: in the wars, people stand 5.6 m tall. */
const TALLA: Readonly<Record<QuienVa, number>> = { bus: 0.75, ambulancia: 0.75, bomberos: 0.75, nave: 1.5 };
const TELA = 0x2f6a46;
/** Farther than this the fog has them, m. */
const LEJOS_M = 1500;

/** Its cloth, painted on it: one geometry. */
function unida({ cuerpo, tela }: FormaVehiculo): THREE.BufferGeometry {
  const c = new THREE.Color(TELA);
  const n = [cuerpo, tela].reduce((s, g) => s + g.attributes.position!.count, 0);
  const g = new THREE.BufferGeometry();
  for (const k of ["position", "normal", "color"] as const) {
    const a = new Float32Array(n * 3);
    a.set(cuerpo.attributes[k]!.array);
    if (k === "color") for (let i = cuerpo.attributes.position!.count; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    else a.set(tela.attributes[k]!.array, cuerpo.attributes[k]!.array.length);
    g.setAttribute(k, new THREE.BufferAttribute(a, 3));
  }
  cuerpo.dispose();
  tela.dispose();
  return g;
}

interface Uno {
  readonly quien: QuienVa;
  readonly malla: THREE.Mesh;
  /** Half its width and its length, and its height, m. */
  readonly w: number;
  readonly l: number;
  readonly h: number;
}
export class TransporteAbierto {
  readonly root = new THREE.Group();
  private readonly todos: readonly Uno[];
  /** `sumergido`: under the water, as submarines. */
  constructor(private readonly h: Horario, sumergido = false) {
    this.root.name = "transporte";
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, ...(sumergido ? { color: 0x6c7478, emissive: 0x16262c } : { emissive: 0x22221f }) });
    this.todos = (Object.keys(h.lineas) as QuienVa[]).map((quien) => {
      const g = unida(quien === "nave" ? nave(sumergido) : vehiculo(quien, sumergido ? "submarino" : "todo"));
      const s = TALLA[quien];
      g.scale(s, s, s).computeBoundingBox();
      const { max } = g.boundingBox!;
      const malla = new THREE.Mesh(g, mat);
      malla.name = quien;
      this.root.add(malla);
      return { quien, malla, w: max.x, l: max.z, h: max.y };
    });
  }
  /** `t`: the seconds of its timetable; `ojo`: from where it is seen; `salas`: an island whose building's rooms are open, where they would stand in them. */
  frame(t: number, ojo: { readonly x: number; readonly z: number }, salas?: { readonly x: number; readonly z: number; readonly r: number }): void {
    for (const { quien, malla } of this.todos) {
      const p = dondeVaEn(this.h, quien, t);
      malla.visible = !!p && Math.hypot(p.x - ojo.x, p.z - ojo.z) < LEJOS_M && !(salas && Math.hypot(p.x - salas.x, p.z - salas.z) < salas.r);
      if (!p) continue;
      const mece = p.flota ? Math.sin(t * 1.4) * 0.12 : p.vuela ? Math.sin(t * 1.9) * 0.08 : 0;
      malla.position.set(p.x, p.y + mece, p.z);
      malla.rotation.set(0, p.yaw, p.flota ? Math.sin(t * 1.1) * 0.03 : 0);
    }
  }
  /** Whether someone who steps from `de` to there goes into one of them: never so for who is in it already, that she may get out. */
  choca(x: number, y: number, z: number, de: { readonly x: number; readonly z: number }): boolean {
    return this.todos.some(({ malla, w, l, h }) => {
      const { x: mx, y: my, z: mz } = malla.position;
      if (!malla.visible || y > my + h || y + 1.7 < my || Math.hypot(x - mx, z - mz) > w + l) return false;
      const [c, s] = [Math.cos(malla.rotation.y), Math.sin(malla.rotation.y)];
      const dentro = (px: number, pz: number): boolean => Math.abs((px - mx) * c - (pz - mz) * s) < w + 0.3 && Math.abs((px - mx) * s + (pz - mz) * c) < l + 0.3;
      return dentro(x, z) && !dentro(de.x, de.z);
    });
  }
}
