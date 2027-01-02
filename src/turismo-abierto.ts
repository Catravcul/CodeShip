import * as THREE from "three";
import { Solidos } from "@modules/nubes-abierto/domain/solidos";
import { ANDEN, type ParadaTurismo, type SitioTurismo } from "@modules/transporte/data/santuarios";
import { PISTA, PLANTA, SALA } from "@modules/transporte/data/terminal";
import type { P3 } from "@modules/transporte/domain/horario";
import type { Floor, Solid } from "@modules/aerial-sanctuary/domain/walk";
import { enTerminal, planTurismo, type PlanTurismo } from "@modules/transporte/application/plan";
import { Turistas, ladoParada } from "@modules/transporte/application/turistas";
import { anden, terminalEn, type TonosTerminal } from "./adapters/three/terminal-vuelo";
import { TransporteAbierto } from "./adapters/three/transporte-abierto";
import { TuristasVista } from "./adapters/three/turistas-vista";
import { SALIR_AGUA_M, type Sitio, type Terreno } from "./escena-propia";

/**
 * LA TERMINAL, LOS VEHÍCULOS Y LOS TURISTAS DE UN MUNDO ABIERTO (docs/design/turismo-abierto.md; Berón 2027-01-02: «los turistas se
 * deben aplicar a todos los santuarios… se pueden usar edificios provisionales»): una escena da su sitio (transporte/data/santuarios.ts)
 * y su suelo, añade `root`, llama a `frame` y anda sobre `sobre(su terreno)`.
 */
/** How far from her feet up she climbs on foot, and under the water, m. */
const SUBE_M = { anda: 0.45, bucea: 1 } as const;
/** What is lower than this over the water is a raft's rim, no floor: one swims by it, up to the deck, m. */
const BORDA_M = 0.4;
/** Lower than this, in boxes, it is its floor. */
const ESCALON_M = 0.7;
export const CAT_TURISMO = "Turismo";

interface Quien {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly nada: boolean;
  readonly volando: boolean;
  readonly bucea?: boolean;
}
export class TurismoAbierto {
  readonly root = new THREE.Group();
  readonly plan: PlanTurismo;
  readonly transporte: TransporteAbierto;
  readonly turistas: TuristasVista;
  private readonly solidos: Solidos;
  private readonly radio: number;
  private t = 0;

  constructor(
    readonly sitio: SitioTurismo,
    suelo: (x: number, z: number) => number,
    o: { readonly tonos?: TonosTerminal; readonly paradas?: readonly ParadaTurismo[]; readonly luz?: number } = {},
  ) {
    this.root.name = "turismo";
    this.plan = planTurismo(sitio, suelo, o.paradas);
    const { terminal: T } = sitio;
    const g = terminalEn(T.k, T.base, o.tonos);
    this.radio = PLANTA.r * T.k * 1.3 + 10;
    this.solidos = new Solidos(g.attributes.position!.array, undefined, this.radio + 10);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: o.luz ?? 0x1c1c1a });
    const terminal = new THREE.Mesh(g, mat);
    terminal.name = "terminal";
    terminal.position.set(T.x, this.plan.y, T.z);
    terminal.rotation.y = T.yaw;
    this.transporte = new TransporteAbierto(this.plan.horario, sitio.sumergido);
    this.turistas = new TuristasVista(new Turistas({ terminal: T, y: this.plan.y, cada: this.plan.horario.cada, nave: this.plan.horario.nave, bus: this.plan.bus, corro: ANDEN.r - 2 }));
    // (Under the sea, no light but its own.)
    if (sitio.sumergido) {
      const sala = enTerminal(T, this.plan.y, { x: SALA.x, y: 9, z: SALA.z });
      const l = new THREE.PointLight(0xcff4ff, 260, 60, 1.6);
      l.position.set(sala.x, sala.y, sala.z);
      this.root.add(l);
    }
    this.root.add(terminal, ...this.plan.paradas.map((p) => anden(p, mat)), this.transporte.root, this.turistas.root);
  }
  frame(dt: number, ojo: { readonly x: number; readonly y: number; readonly z: number }): void {
    this.t += dt;
    this.transporte.frame(this.t, ojo);
    this.turistas.frame(dt, this.t, ojo);
  }
  /** Live checks: to a second of the timetable. */
  ponerReloj(s: number): void {
    this.t = s;
  }

  private dentro(x: number, z: number): { readonly x: number; readonly z: number } | undefined {
    const { terminal: T } = this.sitio;
    const [a, b] = [x - T.x, z - T.z];
    if (Math.abs(a) > this.radio || Math.abs(b) > this.radio) return undefined;
    const [c, s] = [Math.cos(T.yaw), Math.sin(T.yaw)];
    return { x: a * c - b * s, z: a * s + b * c };
  }
  /** What of it holds her there: a height, "pared", or undefined where there is none of it. `agua`: the water's top there; from it she hauls herself out. */
  pisa(x: number, z: number, q: Quien, agua?: number): number | "pared" | undefined {
    const s = this.toca(x, z, q, q.bucea ? SUBE_M.bucea : !q.volando && agua !== undefined ? Math.max(SUBE_M.anda, agua - q.y + SALIR_AGUA_M) : SUBE_M.anda);
    return typeof s === "number" && agua !== undefined && !q.bucea && s < agua + BORDA_M ? undefined : s;
  }
  private toca(x: number, z: number, q: Quien, sube: number): number | "pared" | undefined {
    const l = this.dentro(x, z);
    const s = l && this.solidos.suelo(l.x, l.z, q.y - this.plan.y, sube);
    if (s === "pared") return s;
    if (!q.volando && this.transporte.choca(x, q.y, z, q)) return "pared";
    if (s !== undefined) return this.plan.y + s;
    for (const p of this.plan.paradas) {
      const d = Math.hypot(x - p.x, z - p.z) - ANDEN.r;
      const y = p.y - Math.max(0, d) * 0.4;
      if (d < 2.5 && y <= q.y + sube) return y;
    }
    return undefined;
  }
  /** Who swims or flies with no terrain of their own (the trench's floor), from `de` to `a`, `alto` m over their feet: as far as it lets them. */
  frena(de: P3, a: P3, alto: number): P3 {
    const libre = (p: P3): P3 | undefined => {
      const s = this.pisa(p.x, p.z, { x: p.x, y: p.y - alto, z: p.z, nada: true, volando: true });
      return s === "pared" ? undefined : s === undefined || s + alto <= p.y ? p : { x: p.x, y: s + alto, z: p.z };
    };
    return libre(a) ?? (libre(de) ? (libre({ x: a.x, y: de.y, z: a.z }) ?? libre({ x: de.x, y: a.y, z: de.z }) ?? de) : a);
  }
  /** The same as boxes, for a walk world made of them (aerial-sanctuary/domain/walk.ts), metre by metre: its floors, and its walls and roofs. */
  cajas(area: string): { readonly floors: readonly Floor[]; readonly solids: readonly Solid[] } {
    const floors: Floor[] = [];
    const solids: Solid[] = [];
    const disco = (x: number, z: number, y: number, r: number, id: string): void => {
      for (let j = -Math.floor(r); j < r; j++) {
        const l = Math.sqrt(Math.max(0, r * r - (j + 0.5) ** 2));
        if (l > 0.5) floors.push({ id: `${id}:${j}`, x0: x - l, x1: x + l, z0: z + j, z1: z + j + 1, y, area });
      }
    };
    const { terminal: T } = this.sitio;
    const en = enTerminal(T, this.plan.y, { ...PLANTA, y: 0 });
    disco(en.x, en.z, en.y, PLANTA.r * T.k, "turismo:terminal");
    const pista = enTerminal(T, this.plan.y, PISTA);
    disco(pista.x, pista.z, pista.y, PISTA.r * T.k, "turismo:pista");
    for (const p of this.plan.paradas) disco(p.x, p.z, p.y, ANDEN.r, `turismo:${p.id}`);
    const R = Math.ceil(this.radio);
    for (let j = -R; j < R; j++) for (let i = -R; i < R; i++) {
      const [x, z] = [T.x + i, T.z + j];
      const l = this.dentro(x + 0.5, z + 0.5);
      const t = l ? this.solidos.tramos(l.x, l.z) : [];
      for (let k = 0; k < t.length; k += 2) {
        const [y0, y1] = [this.plan.y + t[k]!, this.plan.y + t[k + 1]!];
        if (t[k + 1]! < ESCALON_M) continue;
        const u = solids.at(-1);
        // (Along a row, what goes on alike is one box.)
        if (t.length === 2 && u && u.x1 === x && u.z0 === z && Math.abs(u.y0 - y0) < 0.4 && Math.abs(u.y1 - y1) < 0.4) solids[solids.length - 1] = { ...u, x1: x + 1 };
        else solids.push({ x0: x, x1: x + 1, z0: z, z1: z + 1, y0, y1 });
      }
    }
    return { floors, solids };
  }
  /** A scene's terrain with this on it, for who walks there. */
  sobre(base: Terreno, quien: () => Quien): Terreno {
    return {
      suelo: (x, z) => {
        const s = this.pisa(x, z, quien(), base.agua?.(x, z));
        if (s === "pared") return undefined;
        const b = base.suelo(x, z);
        return s === undefined ? b : Math.max(s, b ?? -Infinity);
      },
      agua: (x, z) => base.agua?.(x, z),
      get buceo() {
        const b = base.buceo;
        return typeof b === "function" ? (x: number, z: number) => b.call(base, x, z) : b;
      },
      techo: (x, z) => {
        const l = this.dentro(x, z);
        const t = l && this.solidos.techo(l.x, l.z, quien().y - this.plan.y);
        return t === undefined ? base.techo?.(x, z) : Math.min(this.plan.y + t, base.techo?.(x, z) ?? Infinity);
      },
      ...(base.sueloCamara ? { sueloCamara: (x: number, z: number) => base.sueloCamara!(x, z) } : {}),
    } as Terreno;
  }

  /** Its rows of the Mapa. */
  sitios(): Sitio[] {
    const { terminal: T } = this.sitio;
    return [
      { id: "turismo:terminal", label: "Terminal de Vuelo", desc: "Donde bajan los turistas de la nave, pasan el control y suben al transporte público (provisional)", x: T.x, z: T.z, r: PLANTA.r * T.k, cat: CAT_TURISMO },
      ...this.plan.paradas.map((p): Sitio => ({ id: `turismo:${p.id}`, label: `Parada: ${p.nombre}`, desc: "Aquí para el transporte público con los turistas", x: p.x, z: p.z, r: ANDEN.r, cat: CAT_TURISMO })),
    ];
  }
  /** Where she is put to see one of `sitios`, and towards where. */
  ante(id: string): { readonly x: number; readonly y: number; readonly z: number; readonly mira: { readonly x: number; readonly z: number } } | undefined {
    if (!id.startsWith("turismo:")) return undefined;
    const { terminal: T } = this.sitio;
    if (id === "turismo:terminal") return { ...enTerminal(T, this.plan.y, { x: 2, y: 0.1, z: 42 }), mira: enTerminal(T, 0, { x: 0, y: 0, z: -10 }) };
    const p = this.plan.paradas.find((q) => `turismo:${q.id}` === id);
    const i = this.plan.bus.findIndex((e, k) => k > 0 && e.parada.id === p?.id);
    if (!p) return undefined;
    if (i < 0) {
      // (Another vehicle's: from the side it comes by, that is open.)
      const g = Object.values(this.plan.horario.lineas).flat().find((w) => Math.hypot(w.pts.at(-1)!.x - p.x, w.pts.at(-1)!.z - p.z) < 1)?.yaw.at(-1) ?? 0;
      return { x: p.x - Math.sin(g) * (ANDEN.r - 1), y: p.y, z: p.z - Math.cos(g) * (ANDEN.r - 1), mira: p };
    }
    // (Before the bus, towards those who stand by its side.)
    const a = ladoParada(this.plan.bus[i]!.yaw, i - 1);
    const de = this.plan.bus[i]!.yaw + Math.sin(a - this.plan.bus[i]!.yaw) * 0.35;
    const en = (k: number, r: number): { readonly x: number; readonly z: number } => ({ x: p.x + Math.sin(k) * r, z: p.z + Math.cos(k) * r });
    return { ...en(de, ANDEN.r - 0.8), y: p.y, mira: en(a, ANDEN.r - 2) };
  }
}
