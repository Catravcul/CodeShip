import * as THREE from "three";
import type { Accion } from "@modules/duelo-amistoso/domain/duelo";
import { DueloGrupo, type GrupoDuelo } from "@modules/duelo-amistoso/domain/grupo";
import { YAW_AGUA, encuadreAgua, type P3 } from "@modules/duelo-amistoso/domain/encuadre";
import type { EfectoDuelo } from "@modules/magia/domain/efectos";
import type { Rumbo } from "@modules/magia/domain/impulso";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import type { Accion as AccionMorf } from "@modules/fauna/data/morfologia/conductas";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { DueloView, COMO_TEXTO } from "./ui/duelo-view";
import { GamePad, type PadGrimorio } from "./ui/game-pad";
import { gearMoves } from "./ui/gear-pad";

/**
 * THE STAGE OF A FRIENDLY DUEL WITH ANIMALS (docs/design/duelo-amistoso.md), the same for every one of them: the
 * powerful ones of sanctuary 1 (src/s1-poderosos.ts) and any animal of any escenario (src/duelos-fauna.ts). Whoever
 * opens it says who plays, where each stands and what happens when it ends; here, their figures with their gestures, her
 * answers on the pad, the attacks coming in and the camera: side on to one, from behind her shoulder to a group or to
 * one much bigger than her, and under the water behind her shoulder when they swim (duelo-amistoso/domain/encuadre.ts).
 */
export interface AvatarDuelo {
  pose(name: string): void;
  update(dt: number, k?: number): void;
  swim(phase: number, moving: boolean): void;
  fly?(t: number, rumbo: Rumbo, rapido?: boolean): void;
}

/** One who plays: its figure, where it stands, and where it comes from (it runs in before the clock starts). */
export interface ActorDuelo {
  readonly m: Morfologia;
  /** Its figure's scale over its real size. */
  readonly escala: number;
  /** As drawn, m. */
  readonly largo: number;
  readonly alto: number;
  readonly at: P3;
  readonly desde?: P3;
}

export interface PlanDuelo {
  readonly grupo: GrupoDuelo;
  readonly actores: readonly ActorDuelo[];
  readonly gestos: { readonly espera: AccionMorf; readonly premio: AccionMorf; readonly vinculado: AccionMorf; readonly llega?: AccionMorf };
  /** Their length, m (the reach of their lunge, the camera). */
  readonly largo: number;
  /** Her feet. */
  readonly her: P3;
  /** Swimming: the water's surface and bottom where she is. */
  readonly agua?: { readonly top: number; readonly bottom: number };
  /** She is in the air. */
  readonly aire?: boolean;
  /** The ground under the camera (it stays over it). */
  suelo?(x: number, z: number): number | undefined;
  readonly saludo: string;
  /** It is over (won or not): what to say. Called once. */
  acaba(r: NonNullable<DueloGrupo["resultado"]>): string;
  /** It is closed, over or left. */
  cierra?(): void;
}

export interface DepsDuelo {
  readonly say: (t: string, s?: number) => void;
  readonly zoom: (dir: -1 | 0 | 1) => void;
  /** Back to the scene's own pad. */
  readonly backToPad: () => void;
  /** T31: her grimorio on the duel's pad; each spell's duel effect goes to `aplicar`. */
  readonly grimorio?: (aplicar: (ef: EfectoDuelo, h: { readonly nombre: string }) => void) => PadGrimorio;
  /**
   * The sanctuary's global controls on the duel's pad too (Berón 2026-12-16: «los controles son globales (marchas,
   * mapa, tareas, grimorio, etc.)… sin excepciones»): «+» its list, «−» its Mapa, home its settings, and L and R its
   * gears (`marcha`, the same as on its own pad; `muestraMarchas` writes the gear now on them).
   */
  readonly globales: {
    readonly plus: { readonly label: string; open(): void };
    areas(): void;
    home(): void;
    marcha(dir: 1 | -1): void;
    muestraMarchas(): void;
  };
}

/**
 * Her answers on the pad (reglas.md §5.1), as in sanctuary 3's duel. 2026-12-16 (Berón: «los controles son globales…
 * sin excepciones»): L and R are the gears here too, so Broma and Alabar went to ZL and ZR, and «Premio» and «A quién»
 * (in a group) to the duel's screen, under its bars (ui/duelo-view.ts; keys G and Z).
 */
const DUELO_PAD: readonly { letter: "A" | "B" | "X" | "Y" | "ZL" | "ZR" | "left" | "right"; label: string; aria: string; key: string; a: Accion }[] = [
  { letter: "B", label: "Bloquear", aria: "Bloquear el golpe (lo de todo su peso no se bloquea)", key: "KeyB", a: "bloquear" },
  { letter: "left", label: "Esquivar", aria: "Esquivar hacia la izquierda", key: "ArrowLeft", a: "esquivar-izquierda" },
  { letter: "right", label: "Esquivar", aria: "Esquivar hacia la derecha", key: "ArrowRight", a: "esquivar-derecha" },
  { letter: "A", label: "Recibir", aria: "Recibir el ataque a propósito, para que atine y no se frustre", key: "Space", a: "recibir" },
  { letter: "Y", label: "Caricia", aria: "Una caricia", key: "KeyE", a: "caricia" },
  { letter: "X", label: "Jugar", aria: "Jugar: moverle la mano para que la cace", key: "KeyC", a: "juego" },
  { letter: "ZL", label: "Broma", aria: "Una broma", key: "KeyQ", a: "broma" },
  { letter: "ZR", label: "Alabar", aria: "Alabarle y engrandecerle", key: "KeyR", a: "alabar" },
];
const HER_ANSWER: Readonly<Record<string, string>> = { bloquear: "brace", recibir: "reach", caricia: "reach-one", juego: "stand-hands", broma: "arms-up", alabar: "arms-up", premio: "reach-one" };
/** Her height as drawn (Doménica, 1,60 m, the figure at 0,92). */
const HER_HEIGHT_M = 1.47;
/** From this length, one alone is seen from behind her shoulder: side on, she would be a dot beside it. */
const ENORME_M = 6;
/** Until this length the two of them are seen from closer. */
const MENUDO_M = 1.2;
/** In the water, up to this long it is also looked at from the side: with the one for whales it was a dot. */
const MENUDO_AGUA_M = 2;
/** Where the duel's panel ends, of the half screen over its middle. */
const PANEL = 0.4;
/** How much nearer than its middle a giant's head is, of its length. */
const CABEZA = 0.4;
/** How long it takes to come to her, s: by how far it is. */
const llegaS = (d: number): number => Math.min(2, 0.5 + d / 25);

/** How far they stand from her, m: on the ice 2–3 m; the big ones, as far as their size asks; the small ones, close. */
export const distanciaDuelo = (L: number, k: number): number => (L < MENUDO_M ? 1.3 + 0.9 * L : Math.max(2.4, 0.5 * L + 1.4)) + (k > 1 ? 0.25 * L * Math.min(3, k - 1) : 0);
/** Each one's angle in the arc before her, rad from its middle: each a step apart (its width and a half), the first in the middle. */
export function arcoDuelo(k: number, L: number, D: number): readonly number[] {
  const arc = k > 1 ? Math.min(Math.PI * 0.9, (k - 1) * Math.max(0.35, (0.55 * L) / D)) : 0;
  const c = (k - 1) / 2;
  const orden = Array.from({ length: k }, (_, q) => q).sort((x, y) => Math.abs(x - c) - Math.abs(y - c) || x - y);
  return orden.map((q) => (k > 1 ? -arc / 2 + (arc * q) / (k - 1) : 0));
}

interface Jugador extends ActorDuelo {
  readonly fig: FiguraMorfologica;
  hace: AccionMorf;
  hT: number;
  /** Hold `hace` this long before going back to waiting. */
  hold: number;
  lunge: number;
}

interface Duelo {
  readonly p: PlanDuelo;
  readonly d: DueloGrupo;
  readonly js: Jugador[];
  /** The middle of them (the camera looks between her and it). */
  readonly mid: { x: number; y: number; z: number };
  /** Her answer's pose holds this long (s); in the water she then treads water again. */
  poseT: number;
  t: number;
  /** They are still coming to her for this long, s (of `llega0`). */
  llega: number;
  readonly llega0: number;
  /** Whom her kindness goes to (undefined: the one who needs it most). */
  foco: number | undefined;
  readonly marca: THREE.Mesh;
  dodge: number;
  dodgeT: number;
  done: boolean;
  /** The camera has looked for a side with nothing in the way. */
  visto: boolean;
  readonly scene: THREE.Object3D;
  /** Where the scenery is, if not in `scene`. */
  readonly paisaje?: THREE.Object3D;
  readonly rig: THREE.Object3D;
  readonly avatar: AvatarDuelo;
}

export class DueloEscena {
  private duelo?: Duelo;
  private readonly view: DueloView;
  private camYaw = 0;
  private camPitch = -0.12;
  /** The duel's clock runs this many times faster (live checks). */
  rapido = 1;

  constructor(
    private readonly root: HTMLElement,
    private readonly deps: DepsDuelo,
  ) {
    this.view = new DueloView(root);
  }

  get active(): boolean {
    return !!this.duelo;
  }

  /** Face to face. */
  start(p: PlanDuelo, en: { readonly scene: THREE.Object3D; readonly paisaje?: THREE.Object3D; readonly rig: THREE.Object3D; readonly avatar: AvatarDuelo }): void {
    if (this.duelo) this.end();
    const k = p.actores.length;
    let lejos = 0;
    const js = p.actores.map((a, i): Jugador => {
      const fig = new FiguraMorfologica(a.m, { escala: a.escala });
      const de = a.desde ?? a.at;
      if (a.desde) lejos = Math.max(lejos, Math.hypot(a.desde.x - a.at.x, a.desde.z - a.at.z));
      fig.root.position.set(de.x, de.y, de.z);
      fig.root.rotation.set(0, Math.atan2(p.her.x - a.at.x, p.her.z - a.at.z), 0);
      en.scene.add(fig.root);
      return { ...a, fig, hace: a.desde ? (p.gestos.llega ?? p.gestos.espera) : p.gestos.espera, hT: i * 0.37, hold: 0, lunge: 0 };
    });
    const mid = { x: js.reduce((s, j) => s + j.at.x, 0) / k, y: p.her.y, z: js.reduce((s, j) => s + j.at.z, 0) / k };
    const marca = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 6, 20), new THREE.MeshBasicMaterial({ color: 0xff8fd0 }));
    marca.rotation.x = Math.PI / 2;
    marca.visible = false;
    en.scene.add(marca);
    const hombro = k > 1 || p.largo > ENORME_M;
    const llega = lejos > 0.5 ? llegaS(lejos) : 0;
    this.duelo = { p, d: new DueloGrupo(p.grupo), js, mid, poseT: 0, t: 0, llega, llega0: llega, foco: undefined, marca, dodge: 0, dodgeT: 0, done: false, visto: false, ...en };
    // Side on to one; to a group or a giant, from behind her shoulder (side on, an arc would be seen end on); in the
    // water, under it behind her shoulder (encuadre.ts).
    this.camYaw = Math.atan2(mid.x - p.her.x, mid.z - p.her.z) + (p.agua ? YAW_AGUA : hombro ? Math.PI * 0.8 : Math.PI / 2);
    this.camPitch = p.agua ? 0 : k > 1 ? -0.4 : -0.12;
    en.avatar.pose("stand");
    this.view.open();
    this.view.onSalir = () => this.end("Duelo dejado: se puede volver a jugar cuando quieras");
    this.view.onFin = () => this.end();
    this.view.onPremio = () => void this.act("premio");
    this.view.onFoco = k > 1 ? () => this.cambiaFoco() : undefined;
    const g = this.deps.globales;
    GamePad.use(this.root, "duelo-amistoso", {
      zoom: (dir) => this.deps.zoom(dir),
      // The global controls (Berón 2026-12-16): the sanctuary's Tareas, Mapa and settings on top of the duel («Ir» leaves
      // it first), the Vista turns the duel's camera to the other side.
      plus: g.plus,
      areas: () => g.areas(),
      home: () => g.home(),
      view: () => this.otroLado(),
      moves: [
        ...DUELO_PAD.map((q) => ({ letter: q.letter, label: q.label, aria: q.aria, key: q.key, run: (on: boolean) => on && this.act(q.a) })),
        // The sanctuary's gears on L and R (ui/gear-pad.ts), the same as on its own pad.
        ...gearMoves((dir) => g.marcha(dir)),
      ],
      ...(this.deps.grimorio ? { grimorio: this.deps.grimorio((ef, h) => void this.hechizo(ef, h.nombre)) } : {}),
    });
    g.muestraMarchas();
    this.deps.say(p.saludo, 6);
  }

  /** The Vista on the duel's pad: the camera to the other side of the two of them. */
  otroLado(): void {
    if (this.duelo) this.camYaw += Math.PI;
  }

  /** «A quién» (the duel's screen, key Z): her kindness to the next one still playing; after the last, back to the one who needs it most. */
  cambiaFoco(): void {
    const m = this.duelo;
    if (!m || m.done) return;
    const libres = m.d.miembros.map((q, i) => (q.resultado ? -1 : i)).filter((i) => i >= 0);
    const at = m.foco === undefined ? -1 : libres.indexOf(m.foco);
    m.foco = at + 1 < libres.length ? libres[at + 1] : undefined;
    this.deps.say(m.foco === undefined ? "Tu cariño irá al que más lo necesite" : `Tu cariño irá a ${m.d.miembros[m.foco]!.criatura.nombre}`, 2);
  }

  /** Her answer (the pad, the keys, the live checks); `objetivo`, whom her kindness goes to (else her pick, else who needs it). */
  act(a: Accion, objetivo?: number): string | undefined {
    const m = this.duelo;
    if (!m || m.done || m.llega > 0) return undefined;
    const before = m.d.ataques;
    const r = m.d.actuar(a, objetivo ?? m.foco);
    if (r.como === "esquivado" || (a.startsWith("esquivar") && r.como === "golpe")) {
      m.dodge = a === "esquivar-izquierda" ? -1 : 1;
      m.dodgeT = 0.7;
      this.herPose(m, "lunge");
    } else if (HER_ANSWER[a] && r.como !== "ahora-no" && r.como !== "sin-ataque" && r.como !== "sin-premios") this.herPose(m, HER_ANSWER[a]!);
    if (r.como === "premio" && m.d.foco !== undefined) this.doing(m.js[m.d.foco]!, m.p.gestos.premio, 1.6);
    // The ones whose attack she answered lunge in.
    if (r.ataque) for (const x of before) if (!m.d.miembros[x.k]!.ataque) this.hit(m, x.k, r.como);
    if (m.d.resultado) this.over(m);
    return r.como;
  }

  /** T31: a spell of hers in the duel (duelo-amistoso/domain/grupo.ts `hechizo`): to her pick («A quién») or who needs it. */
  hechizo(ef: EfectoDuelo, nombre?: string): string | undefined {
    const m = this.duelo;
    if (!m || m.done || m.llega > 0) return undefined;
    const before = m.d.ataques;
    const r = m.d.hechizo(ef, m.foco, nombre);
    if (ef === "esquiva" && before.length) {
      m.dodge = before[0]!.def.lado === "izquierda" ? 1 : -1;
      m.dodgeT = 0.7;
      this.herPose(m, "lunge");
      for (const x of before) if (!m.d.miembros[x.k]!.ataque) this.hit(m, x.k, "esquivado");
    } else if (r.como === "hechizo") this.herPose(m, "arms-up");
    if (m.d.resultado) this.over(m);
    return r.como;
  }

  /** Her answer's pose; in the water (or the air) it holds a moment, then she treads water again. */
  private herPose(m: Duelo, name: string): void {
    m.avatar.pose(name);
    m.poseT = 1.4;
  }

  private doing(j: Jugador, g: AccionMorf, hold: number): void {
    if (j.hace !== g) j.hT = 0;
    j.hace = g;
    j.hold = hold;
  }

  /** An attack resolved: it lunges in; if it hits, she staggers. */
  private hit(m: Duelo, k: number, como: string): void {
    const j = m.js[k];
    if (j) j.lunge = 0.5;
    if (como === "golpe" || como === "sin-respuesta") this.herPose(m, "sit-dizzy");
    if (como === "recibido") this.deps.say(`${cap(m.d.miembros[k]?.criatura.nombre ?? m.p.grupo.nombre)} atina y se alegra`, 1.5);
  }

  private over(m: Duelo): void {
    if (m.done) return;
    m.done = true;
    const r = m.d.resultado!;
    const text = m.p.acaba(r);
    if (r === "vinculada") for (const j of m.js) this.doing(j, m.p.gestos.vinculado, 1e9);
    this.view.acabar(r, text);
  }

  end(text?: string): void {
    const m = this.duelo;
    if (!m) return;
    for (const j of m.js) {
      j.fig.root.removeFromParent();
      j.fig.dispose();
    }
    m.marca.removeFromParent();
    m.marca.geometry.dispose();
    (m.marca.material as THREE.Material).dispose();
    this.duelo = undefined;
    this.view.close();
    m.avatar.pose("stand");
    m.p.cierra?.();
    this.deps.backToPad();
    if (text) this.deps.say(text, 4);
  }

  /** Each frame of the duel: its clock, the attacks they wind up and her dodge, face to face. */
  frame(dt: number): boolean {
    const m = this.duelo;
    if (!m) return false;
    const { her } = m.p;
    if (m.llega > 0 && (m.llega -= dt) <= 0) {
      m.llega = 0;
      for (const j of m.js) this.doing(j, m.p.gestos.espera, 0);
    }
    if (!m.done && !m.llega) {
      for (const { k, ev } of m.d.tick(dt * this.rapido)) {
        const j = m.js[k];
        if (ev.tipo === "aviso" && j) this.doing(j, (ev.ataque.gesto ?? m.p.gestos.espera) as AccionMorf, 1e9);
        else if (ev.tipo === "resuelto") {
          this.hit(m, k, ev.r.como);
          if (ev.r.como === "sin-respuesta") this.deps.say(`${ev.r.ataque?.nombre}: ${COMO_TEXTO["sin-respuesta"]}`, 1.5);
        }
      }
      if (m.d.resultado) this.over(m);
    }
    m.dodgeT = Math.max(0, m.dodgeT - dt);
    const hx = m.mid.x - her.x;
    const hz = m.mid.z - her.z;
    const hn = Math.hypot(hx, hz) || 1;
    const side = m.dodge * Math.sin((Math.PI * m.dodgeT) / 0.7) * 0.8;
    m.rig.position.set(her.x - (hz / hn) * side, her.y, her.z + (hx / hn) * side);
    m.rig.rotation.set(0, Math.atan2(hx, hz), 0);
    const ats = m.d.ataques;
    const falta = m.llega0 ? m.llega / m.llega0 : 0;
    m.js.forEach((j, k) => {
      const q = m.d.miembros[k]!;
      // Back to waiting once its attack is over (its lunge) or its treat eaten; a bonded one rests.
      if (falta) j.hold = 0;
      else if (q.resultado === "vinculada" && j.hace !== m.p.gestos.vinculado) this.doing(j, m.p.gestos.vinculado, 1e9);
      else if (!q.resultado && !q.ataque && j.lunge <= 0 && j.hace !== m.p.gestos.espera && (j.hold >= 1e8 || (j.hold -= dt) <= 0)) this.doing(j, m.p.gestos.espera, 0);
      j.hT += dt;
      j.lunge = Math.max(0, j.lunge - dt);
      const dx = j.at.x - her.x;
      const dz = j.at.z - her.z;
      const n = Math.hypot(dx, dz) || 1;
      // It lunges at her as the attack lands, and steps back (the big ones farther).
      const at = ats.find((x) => x.k === k);
      const wind = at ? Math.max(0, 1 - at.queda / 0.35) : 0;
      // …but its snout stops short of her (a whale's quarter length went 2 m into her and hid her: T34).
      const gap = n - 0.5 * j.largo - 0.3;
      const reach = Math.max(wind, Math.sin((Math.PI * j.lunge) / 0.5)) * Math.min(Math.max(1.1, m.p.largo * 0.25), Math.max(0.4, gap));
      const de = j.desde ?? j.at;
      j.fig.root.position.set(j.at.x - (dx / n) * reach + (de.x - j.at.x) * falta, j.at.y + (de.y - j.at.y) * falta, j.at.z - (dz / n) * reach + (de.z - j.at.z) * falta);
      // Coming, it looks where it goes; then, at her.
      j.fig.root.rotation.y = falta && j.desde && Math.hypot(de.x - j.at.x, de.z - j.at.z) > 1 ? Math.atan2(j.at.x - de.x, j.at.z - de.z) : Math.atan2(-dx, -dz);
      j.fig.aplicar(poseAccion(j.m, j.hace, j.hT));
    });
    // Whom her kindness goes to: a pink ring over it.
    const f = m.js.length > 1 && !m.done ? (m.foco ?? m.d.foco) : undefined;
    m.marca.visible = f !== undefined;
    if (f !== undefined) {
      const j = m.js[f]!;
      m.marca.position.set(j.fig.root.position.x, j.at.y + j.alto * 1.2 + 0.6, j.fig.root.position.z);
      m.marca.scale.setScalar(Math.max(1, m.p.largo / 3));
    }
    m.t += dt;
    if ((m.p.agua || m.p.aire) && (m.poseT -= dt) <= 0) {
      if (m.p.agua) m.avatar.swim(m.t * 2.5, false);
      else m.avatar.fly?.(m.t, { adelante: 0, lado: 0 });
    }
    m.avatar.update(dt, m.p.agua ? 8 : 3);
    const { nombre } = m.p.grupo;
    const titulo = m.js.length > 1 ? `${nombre} · vinculados ${m.d.vinculados}/${m.js.length}${f !== undefined ? ` · tu cariño: ${m.d.miembros[f]!.criatura.nombre}` : ""}` : nombre;
    const foco = m.js.length > 1 ? (f !== undefined ? m.d.miembros[f]!.criatura.nombre : "el que más lo necesite") : undefined;
    if (!m.done) this.view.pintar(titulo, m.d.estado, m.d.tension0, m.d.umbral, m.d.ataque, m.d.ultimo, foco);
    return true;
  }

  /** The camera (the camera stick turns round them): see the class. */
  camera(cam: THREE.PerspectiveCamera, lookYaw: number, lookPitch: number): boolean {
    const m = this.duelo;
    if (!m) return false;
    this.camYaw += lookYaw;
    this.camPitch = Math.max(-1.2, Math.min(0.6, this.camPitch + lookPitch));
    m.rig.visible = true;
    if (!m.visto) {
      // Something between (a trunk, a mushroom, a rock): from the first side with nothing in the way.
      m.visto = true;
      const yaw = this.camYaw;
      for (const giro of [0, Math.PI, 0.7, -0.7, 1.4, -1.4]) {
        this.camYaw = yaw + giro;
        this.encuadra(m, cam);
        if (this.despejado(m, cam.position)) return true;
      }
      this.camYaw = yaw;
    }
    this.encuadra(m, cam);
    return true;
  }

  /** Whether she and the first of them are seen from there (solid things only). */
  private despejado(m: Duelo, desde: THREE.Vector3): boolean {
    const ellas = new Set<THREE.Object3D>([m.rig, m.marca, ...m.js.map((j) => j.fig.root)]);
    const cosas: THREE.Object3D[] = [];
    const mira = (o: THREE.Object3D): void => {
      if (!o.visible || ellas.has(o)) return;
      const mat = (o as THREE.Mesh).material as THREE.Material | undefined;
      if ((o as THREE.Mesh).isMesh && mat && !Array.isArray(mat) && !(mat.transparent && mat.opacity < 0.35) && !mat.alphaTest && mat.side !== THREE.BackSide) cosas.push(o);
      o.children.forEach(mira);
    };
    mira(m.paisaje ?? m.scene);
    const j = m.js[0]!;
    const rayo = new THREE.Raycaster();
    // An instanced mesh keeps the sphere of its first frame (often empty): the ray would skip every trunk.
    for (const o of cosas) if (o instanceof THREE.InstancedMesh) o.computeBoundingSphere();
    return [new THREE.Vector3(m.p.her.x, m.p.her.y + 1.2, m.p.her.z), new THREE.Vector3(j.at.x, j.at.y + Math.max(0.2, j.alto * 0.6), j.at.z)].every((p) => {
      const dir = p.clone().sub(desde);
      rayo.far = dir.length() - 0.3;
      rayo.set(desde, dir.normalize());
      return !rayo.intersectObjects(cosas, false).length;
    });
  }

  private encuadra(m: Duelo, cam: THREE.PerspectiveCamera): void {
    const { her, agua, largo } = m.p;
    const menudo = largo < (agua ? MENUDO_AGUA_M : MENUDO_M);
    if (agua && !menudo) {
      const e = encuadreAgua({ ella: her, alto: HER_HEIGHT_M, ellos: m.js, agua, yaw: this.camYaw, pitch: this.camPitch, fov: cam.fov, aspecto: cam.aspect });
      cam.position.set(e.pos.x, e.pos.y, e.pos.z);
      cam.lookAt(e.mira.x, e.mira.y, e.mira.z);
      return;
    }
    const D = Math.hypot(m.mid.x - her.x, m.mid.z - her.z);
    const c = { x: (her.x + m.mid.x) / 2, y: her.y + 1, z: (her.z + m.mid.z) / 2 };
    let d = 3.2 + 1.2 * (D + largo * 0.5 + Math.max(...m.js.map((j) => Math.hypot(j.at.x - m.mid.x, j.at.z - m.mid.z))));
    const gigante = m.js.length === 1 && largo > ENORME_M;
    const { alto } = m.js[0]!;
    if (gigante) {
      // A giant: round her, as far as it takes to see it up to its head under the duel's panel.
      c.x = her.x;
      c.z = her.z;
      d = Math.max(4 + 0.12 * largo, alto / 0.42 - D + CABEZA * largo);
    } else if (menudo) {
      d = 1.9 + 1.1 * (D + largo * 0.5);
      // One at her feet, over the pad's buttons; and swimming, both under the panel.
      if (agua) c.y = her.y + 0.6;
      else if (m.js[0]!.at.y < her.y + 0.3) c.y = her.y + 0.3;
    }
    cam.position.set(c.x + Math.sin(this.camYaw) * d * Math.cos(this.camPitch), c.y + 0.5 - Math.sin(this.camPitch) * d, c.z + Math.cos(this.camYaw) * d * Math.cos(this.camPitch));
    const s = agua ? agua.bottom : m.p.suelo?.(cam.position.x, cam.position.z);
    if (s !== undefined && cam.position.y < s + 0.4) cam.position.y = s + 0.4;
    if (agua) cam.position.y = Math.min(cam.position.y, agua.top - 0.3);
    if (gigante) {
      // Towards a point between the two, tilted so that its head is at PANEL of the half screen.
      const u = Math.min(1, 3 / (D || 1));
      const t = { x: her.x + (m.mid.x - her.x) * u, z: her.z + (m.mid.z - her.z) * u };
      const lejos = Math.max(1, Math.hypot(m.mid.x - cam.position.x, m.mid.z - cam.position.z) - CABEZA * largo);
      const sube = Math.max(-0.3, Math.atan2(her.y + alto - cam.position.y, lejos) - Math.atan(PANEL * Math.tan((cam.fov * Math.PI) / 360)));
      cam.lookAt(t.x, cam.position.y + Math.tan(sube) * Math.hypot(t.x - cam.position.x, t.z - cam.position.z), t.z);
    } else cam.lookAt(c.x, c.y, c.z);
  }

  /** Test hook: the duel now. */
  get estado() {
    const m = this.duelo;
    return m ? { id: m.p.grupo.id, n: m.js.length, vinculados: m.d.vinculados, estado: m.d.estado, ataque: m.d.ataque && { ...m.d.ataque.def, queda: m.d.ataque.queda, k: m.d.ataque.k }, ataques: m.d.ataques.length, resultado: m.d.resultado, ultimo: m.d.ultimo?.como, hace: m.js.map((j) => j.hace), foco: m.foco ?? m.d.foco } : undefined;
  }
}

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
