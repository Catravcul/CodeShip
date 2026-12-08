import * as THREE from "three";
import type { S1Layout } from "@modules/sanctuary-one/data/layout";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { SEA, WATER_Y } from "@modules/sanctuary-one/data/site";
import { arbolDeTurno, edad, enGlobo, rutaGlobo, tramoPulpo, type Punto, type PulpoMiembro, type TareaPulpo } from "@modules/sanctuary-one/domain/pulpo-miembro";
import { LECCIONES, type Leccion } from "@modules/sanctuary-one/data/pulpo-lecciones";
import { ML_NEWBORN } from "@modules/sanctuary-one/domain/pulpo";
import { esqueletoPulpo, mezclar, posePulpo, proporciones, PULPO, type Brazos } from "@modules/fauna/data/morfologia/pulpo";
import { FiguraMorfologica } from "./morfologia";
import { NACE } from "./s1-pulpo-huevo";

/**
 * The giant octopuses living in the sanctuary (domain/pulpo-miembro.ts, Berón 2026-11-29): each born out of the globe,
 * living in the sea under it, learning, then going about its own jornada: its den under the globe, the watch round the
 * sea between the caps, the feeding of the sea's predators, and the tree-buildings it checks and mends, out of the
 * water on their trunks.
 *
 * The same model as the egg and the newborn in the globe (T12): the morphology library's octopus with the proportions
 * of its age (fauna/data/morfologia/pulpo.ts `proporciones`): born a paralarva with short arms, its arms grow fast and
 * its mantle a little (nothing shrinks). It takes over from the globe's newborn where that one ends (NACE), mantle down,
 * swimming by jet; it swims mantle first, its arms behind, and once there it hovers with its arms open like an umbrella,
 * their tips turned up (never hanging), sleeps curled, holds on to the trunks. Its skin shows what it does: its colours
 * while it learns to speak, mottled on watch, its ink while it draws or warns.
 */
const SKIN = new THREE.Color(PULPO.paleta["piel"]!);
const MOTTLE = new THREE.Color(0x6b5a3a);
const ALARM = new THREE.Color(0xd04a2a);
const INK = new THREE.Color(0x1a1622);
/** How fast it turns and changes pose (1/s). */
const EASE = 1.6;

interface Vivo {
  readonly fig: FiguraMorfologica;
  readonly skin: THREE.MeshStandardMaterial;
  readonly ink: THREE.Mesh;
  /** Its mouth (the figure's root), world m. */
  at: THREE.Vector3;
  yaw: number;
  /** 0 upright (mantle up) … π/2 swimming level, mantle first … π mantle down. */
  pitch: number;
  /** 0 swimming by jet … 1 its pose at rest. */
  rest: number;
  /** The age (days) its proportions were last made for. */
  dias: number;
  /** Its way into or out of the globe, through the nozzle (domain/pulpo-miembro.ts `rutaGlobo`), and whether it is in it. */
  ruta: Punto[];
  dentro: boolean;
}

/** The globe for its comings and goings (T27): the axis, the nozzle's top and the body's reach. */
const PASO_GLOBO = { x: GLOBE.x, z: GLOBE.z, neckTop: GLOBE.neckTop, r: GLOBE.across / 2 + 20 };

/** Its mantle length (m) at an age (days). */
export const mantoM = (dias: number): number => GLOBE.embryo * ML_NEWBORN * proporciones(dias).ml;

export class PulpoVivos {
  private readonly vivos = new Map<number, Vivo>();
  /** Called when one leaves the globe (its number): then an egg falls from the sky (T27, D5; domain/anaconda.ts). */
  alSalir?: (n: number) => void;
  /** How near one must come to teach it (m): about its arms' reach as a juvenile, two thirds of the globe. */
  readonly span = GLOBE.across * 0.66;

  constructor(
    private readonly root: THREE.Object3D,
    private readonly L: S1Layout,
  ) {}

  /** Where its day takes it now (world point: its mouth). */
  donde(p: PulpoMiembro, hour: number, dias = 0): { x: number; y: number; z: number; que: TareaPulpo } {
    const t = tramoPulpo(p, LECCIONES, hour);
    const ml = mantoM(dias);
    // In the water it hovers with its mantle just under the surface.
    const hover = WATER_Y - 1.45 * ml;
    const near = { x: GLOBE.x + this.span * 0.45, z: GLOBE.z + this.span * 0.1 };
    switch (t.que) {
      case "dormir":
        // In the globe (T27, D5), beside the egg in its belly, curled up.
        return { x: GLOBE.x + GLOBE.across * 0.2, y: GLOBE.bellyY, z: GLOBE.z, que: t.que };
      case "aprender":
      case "comer":
        return { ...near, y: hover, que: t.que };
      case "guardia": {
        // Round the sea between the caps, one turn an hour.
        const a = (hour % 1) * Math.PI * 2 + p.n;
        return { x: SEA.x + Math.cos(a) * SEA.r * 1.2, y: hover, z: SEA.z + Math.sin(a) * SEA.r * 1.2, que: t.que };
      }
      case "alimentar":
        return { x: SEA.x - SEA.r * 0.8, y: hover, z: SEA.z + SEA.r * 0.6, que: t.que };
      case "revisar": {
        // On the trunk of the tree whose turn it is, out of the water, halfway up.
        const ts = this.L.towers;
        const tw = ts[arbolDeTurno(hour, ts.length)]!;
        const dx = SEA.x - tw.x;
        const dz = SEA.z - tw.z;
        const d = Math.hypot(dx, dz) || 1;
        return { x: tw.x + (dx / d) * 22, y: tw.rootHeight * 0.45, z: tw.z + (dz / d) * 22, que: t.que };
      }
    }
  }

  /** The figure of a member (for the hooks and the tests). */
  figura(n: number): FiguraMorfologica | undefined {
    return this.vivos.get(n)?.fig;
  }

  /** Each frame: the members alive, the hour, and whether one is being taught (by its number). */
  update(dt: number, t: number, members: readonly PulpoMiembro[], hour: number, now: number, teaching?: { n: number; leccion: Leccion }): void {
    for (const [n, v] of this.vivos)
      if (!members.some((m) => m.n === n)) {
        v.fig.dispose();
        this.vivos.delete(n);
      }
    const k = 1 - Math.exp(-EASE * dt);
    for (const m of members) {
      const dias = edad(m, now);
      let v = this.vivos.get(m.n);
      if (!v) {
        v = this.build();
        // Born: it takes over from the globe's newborn, under the nozzle, mantle down, by jet.
        v.at.set(NACE.x, NACE.y, NACE.z);
        this.vivos.set(m.n, v);
        this.root.add(v.fig.root);
      }
      // Its proportions grow with its age (remade when they change visibly).
      if (!(Math.abs(dias - v.dias) <= 0.05)) {
        v.fig.remodelar(esqueletoPulpo(proporciones(dias)));
        v.dias = dias;
      }
      const want = this.donde(m, hour, dias);
      const dentro = enGlobo(v.at, PASO_GLOBO);
      // Into or out of the globe only through its nozzle (T27).
      if (!v.ruta.length && enGlobo(want, PASO_GLOBO) !== dentro) v.ruta = rutaGlobo(v.at, want, PASO_GLOBO, Math.max(-30, WATER_Y - mantoM(dias))).slice(0, -1);
      const goal = v.ruta[0] ?? want;
      const to = new THREE.Vector3(goal.x, goal.y, goal.z);
      const d = to.clone().sub(v.at);
      const dist = d.length();
      if (v.ruta.length && dist < 3) v.ruta.shift();
      // It swims fast (it is huge): up to 25 m/s; far behind (a jump of hours), it is simply there.
      const moving = dist > 2 && dist <= 900;
      if (dist > 900) {
        v.at.set(want.x, want.y, want.z);
        v.ruta = [];
      } else if (dist > 0.5) v.at.addScaledVector(d.clone().normalize(), Math.min(dist, 25 * dt));
      const ahora = enGlobo(v.at, PASO_GLOBO);
      if (v.dentro && !ahora) this.alSalir?.(m.n);
      v.dentro = ahora;
      // Mantle first along its way; upright (or as its task wants) once there.
      if (moving) {
        const wantYaw = Math.atan2(d.x, d.z);
        let dy = wantYaw - v.yaw;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        v.yaw += dy * k;
        v.pitch += (Math.acos(Math.max(-1, Math.min(1, d.y / dist))) - v.pitch) * k;
      } else v.pitch += (0 - v.pitch) * k;
      v.rest += ((moving ? 0 : 1) - v.rest) * k;
      const fig = v.fig;
      fig.root.position.copy(v.at);
      fig.root.rotation.set(v.pitch, v.yaw, 0);
      // Through the nozzle it squeezes (only its beak is hard): narrower while it passes.
      const ml = mantoM(dias);
      const ancho = proporciones(dias).cabeza * ml * 1.2;
      const enBoca = Math.hypot(v.at.x - GLOBE.x, v.at.z - GLOBE.z) < GLOBE.neckWide && v.at.y > -ml && v.at.y < GLOBE.neckTop + ml * 0.5;
      const aprieta = enBoca ? Math.min(1, GLOBE.neckWide / ancho) : 1;
      fig.root.scale.set(ml * aprieta, ml, ml * aprieta);
      const lesson = teaching?.n === m.n ? teaching.leccion : undefined;
      this.animate(v, t, want.que, lesson);
    }
  }

  private animate(v: Vivo, t: number, que: TareaPulpo, lesson?: Leccion): void {
    const show = lesson?.muestra;
    // Skin: its colours flicker while it speaks; mottled on watch or in camouflage; alarm red when it warns.
    const c = SKIN.clone();
    if (show === "colores") c.lerp(new THREE.Color().setHSL((t * 0.15) % 1, 0.6, 0.55), 0.5 + 0.3 * Math.sin(t * 3));
    else if (show === "camuflaje" || que === "guardia") c.lerp(MOTTLE, 0.55 + 0.25 * Math.sin(t * 0.7));
    else if (show === "tinta" && lesson?.id === "pul-tinta") c.lerp(ALARM, 0.5 + 0.5 * Math.sin(t * 4));
    else if (que === "dormir") c.lerp(new THREE.Color(0x9ab0b0), 0.4);
    v.skin.color.copy(c);
    v.ink.visible = show === "tinta";
    if (v.ink.visible) v.ink.scale.setScalar(0.9 + 0.3 * Math.sin(t));
    // Its pose at rest by what it does; by jet while it swims (blended, never a jump).
    const brazos: Brazos = que === "dormir" ? "dormir" : que === "revisar" || show === "fuera" ? "trepar" : "flotar";
    const trabaja = show === "brazo" || show === "tinta" || que === "revisar" || que === "alimentar";
    const jet = posePulpo({ brazos: "chorro", t, chorro: 1, respira: 1, onda: 1 });
    const rest = posePulpo({ brazos, t, respira: 1, trabaja, onda: que === "dormir" ? 0.3 : 1 });
    v.fig.aplicar(mezclar(jet, rest, v.rest));
  }

  /** One octopus: the morphology library's, its mantle 1 (scaled to its length), and its ink. */
  private build(): Vivo {
    const fig = new FiguraMorfologica(PULPO);
    fig.root.name = "pulpo-miembro";
    fig.root.rotation.order = "YXZ";
    const skin = fig.materialPropio("piel", { emissive: 0x0d3a4a, emissiveIntensity: 0.35, roughness: 0.5 });
    // A cloud of ink, shown while it draws or warns: behind its mantle.
    const ink = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: INK, transparent: true, opacity: 0.55, depthWrite: false }));
    ink.position.set(0, 1.3, -0.8);
    ink.visible = false;
    fig.root.add(ink);
    return { fig, skin, ink, at: new THREE.Vector3(), yaw: 0, pitch: Math.PI, rest: 0, dias: Number.NaN, ruta: [], dentro: false };
  }
}
