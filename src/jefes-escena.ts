import * as THREE from "three";
import { POSES, type CubeFigure, personFigure } from "./adapters/three/interior/figure";
import { JefeFinalVista } from "./adapters/three/jefe-final";
import type { JefeFinal, PoseJefe } from "@modules/jefes/data/jefes";
import { DESCANSADO, pasoLiberacion, type EstadoJefe } from "@modules/jefes/domain/liberacion";
import { puestoDe, type Puesto } from "@modules/maestros/domain/maestro";
import type { AlAlcance, Sitio } from "./escena-propia";
import type { SerEnEscena } from "./grimorio-jugadora";

/**
 * LOS DOS JEFES FINALES DE UN SANTUARIO EN SU ESCENA (modules/jefes; docs/design/jefes-finales.md): en paz están de pie en
 * su sitio, en forma humana, y se vuelven hacia quien se acerca. Cuándo se liberan lo dice su regla (Berón 2026-12-27,
 * modules/jefes/domain/liberacion.ts): solo al bajar su energía de la mitad, como hechizo pasivo. Si un animal
 * la amenaza cerca de ellos, entran en combate y la guardan (los animales la dejan), pero en su forma humana: están
 * descansados, y todos sus hechizos los hacen así. Hasta que haya en la escena un combate que los
 * libere, el botón naranja enseña su forma liberada, de muestra (no es la regla). Cada uno se carga solo cuando ella anda
 * cerca.
 */
/** How tall the figures of personFigure stand, before their own height (m). */
export const ALTURA_FIGURA_M = 1.78;
const VER_M = 120;
const VER_S = 0.4;
/** From how far their spirits are drawn, m. */
const LUZ_M = 45;
/** From how near their freed form is fetched, to be ready when it is needed, m. */
const PREPARA_M = 70;
/** Within this of one of them, he or she guards her, m. */
export const GUARDA_M = 90;
/** How long the freed form stays when she asks to see it, s. */
export const PEDIDA_S = 20;
/** How long one of them goes on guarding her after the last threat, s (else the animals would come and go). */
export const GUARDA_S = 8;
export const ALCANCE_M = 5;

export interface OpcionesJefes {
  readonly jefes: readonly JefeFinal[];
  /** Where each one would stand (by its index) and the way they face when alone. */
  sitio(i: number): { readonly x: number; readonly z: number; readonly yaw: number };
  libre(x: number, z: number): boolean;
  suelo(x: number, z: number): number;
  say(t: string, s?: number): void;
  /** The freed form of one that is no person but a beast with its own bones (no `figuras.liberada`), standing in its place. */
  bestia?(j: JefeFinal): BestiaJefe | undefined;
}

/** A freed form with its own bones: done (`listo`) once its sculpted body is on them, if it came (`vestido`). */
export interface BestiaJefe {
  readonly root: THREE.Object3D;
  readonly listo: Promise<void>;
  readonly vestido: boolean;
  frame(dt: number): void;
}

/** Where she is; `y` in a scene with floors one over another (the 3's kingdom), so that only those on hers count. */
interface Ella {
  readonly x: number;
  readonly z: number;
  readonly y?: number;
}

interface Jefe {
  readonly j: JefeFinal;
  readonly p: Puesto;
  readonly y: number;
  vista?: JefeFinalVista;
  humana?: CubeFigure;
  liberada?: CubeFigure;
  bestia?: BestiaJefe;
  lista?: boolean;
  cerca: boolean;
  /** Seconds left of the freed form she asked to see. */
  pedida: number;
  /** Its energy and whether its rule has freed it. */
  estado: EstadoJefe;
  /** Seconds left of its guard over her. */
  guarda: number;
}

/** How far one of them is from her, m. */
const lejos = (q: Jefe, ella: Ella): number => Math.hypot(q.p.x - ella.x, q.p.z - ella.z, ella.y === undefined ? 0 : q.y - ella.y);

/** Standing, breathing slowly: the trunk sways a little and the arms with it. */
function respirar(f: CubeFigure, pose: "stand" | PoseJefe, t: number, dt: number): void {
  const p = POSES[pose]!;
  const k = Math.sin(t * 1.4);
  f.poseAngles({ ...p, torso: p.torso + 0.018 * k, headX: p.headX - 0.014 * k, shoulderZ: [p.shoulderZ[0] + 0.02 * k, p.shoulderZ[1] - 0.02 * k] });
  f.update(dt);
}

/** Someone's figure at a height, m, feet on y = 0. */
function figura(nombre: string, alto: number): { g: THREE.Group; f: CubeFigure } {
  const f = personFigure(nombre);
  const g = new THREE.Group();
  g.scale.setScalar(alto / ALTURA_FIGURA_M);
  g.add(f.root);
  return { g, f };
}

/**
 * The orange button by a final boss within her reach: to see its freed form for a while, or to end it. A showing, not
 * the rule (modules/jefes/domain/liberacion.ts): until a scene has a fight that frees them, it is how that form is seen.
 */
export function botonMuestra(j: JefeFinal, vista: JefeFinalVista, q: { pedida: number }, say: (tx: string, s?: number) => void): AlAlcance | undefined {
  if (q.pedida > 0) return { label: `${j.nombre}: volver a la calma`, word: "Calmar", run: () => void (q.pedida = 0) };
  if (vista.mezcla > 0) return undefined;
  return {
    label: `${j.nombre}: ver su forma liberada (de muestra)`,
    word: "Liberar",
    run: () => {
      q.pedida = PEDIDA_S;
      say(`${j.nombre} te enseña su forma liberada. Por sí ${j.sexo === "mujer" ? "sola" : "solo"} se libera en combate, al bajarle la energía de la mitad`, 7);
    },
  };
}

export class JefesEscena {
  readonly root = new THREE.Group();
  readonly todos: readonly Jefe[];
  private espera = 0;
  private t = 0;

  constructor(private readonly o: OpcionesJefes) {
    this.root.name = "jefes";
    this.todos = o.jefes.flatMap((j, i): Jefe[] => {
      if (!j.figuras) return [];
      const s = o.sitio(i);
      const p = o.libre(s.x, s.z) ? s : puestoDe(s, 3, (x, z) => o.libre(x, z));
      return p ? [{ j, p: { x: p.x, z: p.z, yaw: s.yaw }, y: o.suelo(p.x, p.z), cerca: false, pedida: 0, estado: DESCANSADO, guarda: 0 }] : [];
    });
  }

  private hacer(q: Jefe): void {
    const { j } = q;
    const h = figura(j.figuras!.humana, j.alto.humana);
    q.humana = h.f;
    const vista = new JefeFinalVista(j, {
      humana: h.g,
      liberada: async () => {
        const quien = j.figuras!.liberada;
        if (!quien) {
          // A beast on its own bones (the Wendigo woman's): the scene that has her makes it.
          const b = this.o.bestia?.(j);
          if (!b) throw new Error(`${j.id}: sin su forma liberada`);
          await b.listo;
          if (!b.vestido) throw new Error(`${j.id}: sin su forma liberada`);
          b.frame(0);
          q.bestia = b;
          return b.root;
        }
        const l = figura(quien, j.alto.liberada);
        await l.f.modeloListo;
        // Without its model there is no freed form to show: he or she stays human.
        if (!l.f.conModelo) throw new Error(`${j.id}: sin su forma liberada`);
        q.liberada = l.f;
        return l.g;
      },
    });
    vista.root.position.set(q.p.x, q.y, q.p.z);
    vista.root.rotation.y = q.p.yaw;
    this.root.add(vista.root);
    q.vista = vista;
    void h.f.modeloListo.then(() => {
      vista.vestir();
      q.lista = true;
    });
  }

  /** `amenaza`: whether an animal is threatening her now. */
  frame(dt: number, ella: Ella, amenaza: boolean): void {
    this.t += dt;
    this.espera -= dt;
    const mira = this.espera <= 0;
    if (mira) this.espera = VER_S;
    for (const q of this.todos) {
      const d = lejos(q, ella);
      if (mira) {
        if (d < VER_M && !q.vista) this.hacer(q);
        if (d < VER_M || d > VER_M * 1.25) q.cerca = d < VER_M;
      }
      const v = q.vista;
      if (!v) continue;
      v.root.visible = q.cerca;
      if (!q.cerca) continue;
      const giro = d < 3 * ALCANCE_M ? Math.atan2(ella.x - q.p.x, ella.z - q.p.z) : q.p.yaw;
      const falta = Math.atan2(Math.sin(giro - v.root.rotation.y), Math.cos(giro - v.root.rotation.y));
      v.root.rotation.y += falta * Math.min(1, 2.5 * dt);
      respirar(q.humana!, q.j.poses?.humana ?? "stand", this.t, dt);
      if (q.liberada) respirar(q.liberada, q.j.poses?.liberada ?? "imponente", this.t * 0.7, dt);
      if (q.bestia && v.mezcla > 0) q.bestia.frame(dt);
      if (q.lista && d < PREPARA_M) v.pedir();
      // (what she asked for counts from when it can be seen)
      if (v.liberable) q.pedida = Math.max(0, q.pedida - dt);
      // An animal that threatens her within their reach is a fight for them, and no enemy of their level.
      const enCombate = !!q.lista && amenaza && d < GUARDA_M;
      q.guarda = enCombate ? GUARDA_S : Math.max(0, q.guarda - dt);
      q.estado = pasoLiberacion(q.estado, { enCombate });
      v.frame(dt, !!q.lista && (q.pedida > 0 || q.estado.liberado), Math.min(1, Math.max(0, (LUZ_M - d) / 10)));
    }
  }

  /** Whether one of them guards her where she is, in whichever form: then the animals leave her be. */
  guarda(ella: Ella): boolean {
    return this.todos.some((q) => q.cerca && q.guarda > 0 && lejos(q, ella) < GUARDA_M);
  }

  /** What the orange button offers by one of them. */
  aqui(ella: Ella): AlAlcance | undefined {
    // (The nearest: two of them side by side are both within her reach.)
    const q = this.todos.filter((w) => w.vista?.liberable && w.cerca && lejos(w, ella) < ALCANCE_M).sort((a, b) => lejos(a, ella) - lejos(b, ella))[0];
    return q?.vista && botonMuestra(q.j, q.vista, q, this.o.say);
  }

  /** Whether she is within reach of one of them, even with nothing to offer now (its freed form on its way, or fading). */
  junto(ella: Ella): boolean {
    return this.todos.some((w) => w.vista && w.cerca && lejos(w, ella) < ALCANCE_M);
  }

  seres(): SerEnEscena[] {
    return this.todos.flatMap((q) => (q.vista && q.cerca ? [{ nombre: q.j.nombre, clase: "persona" as const, x: q.p.x, y: q.y, z: q.p.z, objeto: q.vista.root, largoM: q.vista.alto }] : []));
  }

  /** In the Mapa's «Personajes». */
  sitios(): Sitio[] {
    return this.todos.map(({ j, p }) => ({
      id: `jefe:${j.id}`,
      label: j.nombre,
      desc: `Nivel 5. En su forma humana (${metros(j.alto.humana)}), con los espíritus de los animales de su santuario; así hace todos sus hechizos y te guarda si un animal te amenaza a su lado. Se libera (${metros(j.alto.liberada)}) solo en combate, al bajarle la energía de la mitad: recobra la energía y dobla sus poderes`,
      x: p.x,
      z: p.z,
      r: 4,
      cat: "Personajes",
    }));
  }

  /** Where to put her to meet one of them: before them, looking at them. */
  anteEl(id: string): { readonly x: number; readonly z: number; readonly yaw: number } | undefined {
    const q = this.todos.find((w) => `jefe:${w.j.id}` === id);
    if (!q) return undefined;
    for (const d of [4.2, 3.4, 2.6, 5])
      for (const g of [0, 0.4, -0.4, 0.9, -0.9]) {
        const x = q.p.x + Math.sin(q.p.yaw + g) * d;
        const z = q.p.z + Math.cos(q.p.yaw + g) * d;
        if (this.o.libre(x, z)) return { x, z, yaw: Math.atan2(x - q.p.x, z - q.p.z) };
      }
    return undefined;
  }
}

const metros = (m: number): string => `${m.toFixed(2).replace(".", ",")} m`;
