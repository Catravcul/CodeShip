import * as THREE from "three";
import { POSES, type CubeFigure, personFigure } from "./adapters/three/interior/figure";
import { JefeFinalVista } from "./adapters/three/jefe-final";
import type { JefeFinal, PoseJefe } from "@modules/jefes/data/jefes";
import { puestoDe, type Puesto } from "@modules/maestros/domain/maestro";
import type { AlAlcance, Sitio } from "./escena-propia";
import type { SerEnEscena } from "./grimorio-jugadora";

/**
 * LOS DOS JEFES FINALES DE UN SANTUARIO EN SU ESCENA (modules/jefes; docs/design/jefes-finales.md): en paz están de pie en
 * su sitio, en forma humana, y se vuelven hacia quien se acerca. Se liberan cuando un animal la amenaza cerca de ellos
 * (entonces la guardan: los animales la dejan) o si ella se lo pide con el botón naranja. Cada uno se carga solo cuando
 * ella anda cerca, y su forma liberada, solo cuando hace falta.
 */
const ALTURA_FIGURA_M = 1.78;
const VER_M = 120;
const VER_S = 0.4;
/** From how far their spirits are drawn, m. */
const LUZ_M = 45;
/** From how near their freed form is fetched, to be ready when it is needed, m. */
const PREPARA_M = 70;
/** Within this of one of them, he or she guards her, m. */
export const GUARDA_M = 90;
/** How long the freed form stays when she asks for it, s. */
export const PEDIDA_S = 20;
const ALCANCE_M = 5;

export interface OpcionesJefes {
  readonly jefes: readonly JefeFinal[];
  /** Where each one would stand (by its index) and the way they face when alone. */
  sitio(i: number): { readonly x: number; readonly z: number; readonly yaw: number };
  libre(x: number, z: number): boolean;
  suelo(x: number, z: number): number;
  say(t: string, s?: number): void;
}

interface Jefe {
  readonly j: JefeFinal;
  readonly p: Puesto;
  readonly y: number;
  vista?: JefeFinalVista;
  humana?: CubeFigure;
  liberada?: CubeFigure;
  lista?: boolean;
  cerca: boolean;
  /** Seconds left of the freed form she asked for. */
  pedida: number;
}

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
      return p ? [{ j, p: { x: p.x, z: p.z, yaw: s.yaw }, y: o.suelo(p.x, p.z), cerca: false, pedida: 0 }] : [];
    });
  }

  private hacer(q: Jefe): void {
    const { j } = q;
    const h = figura(j.figuras!.humana, j.alto.humana);
    q.humana = h.f;
    const vista = new JefeFinalVista(j, {
      humana: h.g,
      liberada: async () => {
        const l = figura(j.figuras!.liberada, j.alto.liberada);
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
  frame(dt: number, ella: { readonly x: number; readonly z: number }, amenaza: boolean): void {
    this.t += dt;
    this.espera -= dt;
    const mira = this.espera <= 0;
    if (mira) this.espera = VER_S;
    for (const q of this.todos) {
      const d = Math.hypot(q.p.x - ella.x, q.p.z - ella.z);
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
      if (q.lista && d < PREPARA_M) v.pedir();
      // (what she asked for counts from when it can be seen)
      if (v.liberable) q.pedida = Math.max(0, q.pedida - dt);
      v.frame(dt, !!q.lista && (q.pedida > 0 || (amenaza && d < GUARDA_M)), Math.min(1, Math.max(0, (LUZ_M - d) / 10)));
    }
  }

  /** Whether one of them, freed, guards her where she is: then the animals leave her be. */
  guarda(ella: { readonly x: number; readonly z: number }): boolean {
    return this.todos.some((q) => q.cerca && q.vista?.forma === "liberada" && Math.hypot(q.p.x - ella.x, q.p.z - ella.z) < GUARDA_M);
  }

  /** What the orange button offers by one of them. */
  aqui(ella: { readonly x: number; readonly z: number }): AlAlcance | undefined {
    const q = this.todos.find((w) => w.vista?.liberable && w.cerca && Math.hypot(w.p.x - ella.x, w.p.z - ella.z) < ALCANCE_M);
    if (!q?.vista) return undefined;
    if (q.pedida > 0) return { label: `${q.j.nombre}: volver a la calma`, word: "Calmar", run: () => void (q.pedida = 0) };
    if (q.vista.mezcla > 0) return undefined;
    return {
      label: `${q.j.nombre}: pedirle su forma liberada`,
      word: "Liberar",
      run: () => {
        q.pedida = PEDIDA_S;
        this.o.say(`${q.j.nombre}, libera su forma. En la calma vuelve a la humana`, 6);
      },
    };
  }

  seres(): SerEnEscena[] {
    return this.todos.flatMap((q) => (q.vista && q.cerca ? [{ nombre: q.j.nombre, clase: "persona" as const, x: q.p.x, y: q.y, z: q.p.z, objeto: q.vista.root, largoM: q.vista.alto }] : []));
  }

  /** In the Mapa's «Personajes». */
  sitios(): Sitio[] {
    return this.todos.map(({ j, p }) => ({
      id: `jefe:${j.id}`,
      label: j.nombre,
      desc: `Nivel 5. En paz, en su forma humana (${metros(j.alto.humana)}), con los espíritus de los animales de su santuario; si un animal te amenaza a su lado, o se lo pides, se libera (${metros(j.alto.liberada)}) y te guarda`,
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
