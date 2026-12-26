import * as THREE from "three";
import type { Body } from "@modules/aerial-sanctuary/domain/walk";
import type { Wildlife, AnimalNow } from "@modules/sanctuary-one/application/wildlife";
import { AQUARIUM_AREA, type S1Layout } from "@modules/sanctuary-one/data/layout";
import { model } from "@modules/sanctuary-one/data/catalog";
import { PODEROSOS, poderosoDe as retoDe, type Poderoso } from "@modules/sanctuary-one/data/poderosos";
import { SPECIES_MODEL } from "@modules/sanctuary-one/data/site";
import { VINCULO_JUEGO, aEl, cuidar, dueloDe, GUSTA, progresoPoderosos, puedeJugar, puertaTexto, trasDuelo, type Puerta } from "@modules/sanctuary-one/application/poderosos";
import type { Accion } from "@modules/duelo-amistoso/domain/duelo";
import { DueloGrupo } from "@modules/duelo-amistoso/domain/grupo";
import { YAW_AGUA, enElAgua, encuadreAgua } from "@modules/duelo-amistoso/domain/encuadre";
import type { EfectoDuelo } from "@modules/magia/domain/efectos";
import type { PadGrimorio } from "./ui/game-pad";
import { morfologia } from "@modules/fauna/data/morfologia";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import type { Accion as AccionMorf } from "@modules/fauna/data/morfologia/conductas";
import type { GuideStep } from "./ui/mission-guide";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { DueloView, COMO_TEXTO } from "./ui/duelo-view";
import { GamePad } from "./ui/game-pad";
import { gearMoves } from "./ui/gear-pad";
import { ICON } from "./ui/icons";

/**
 * THE POWERFUL ONES OF SANCTUARY 1 AT PLAY (T22; docs/design/duelo-amistoso.md §Santuario 1): the lone wolf, the polar bear,
 * the walrus, the humpback whale, the arctic wolf pack and the orca pod, surpassed in the friendly duel from the
 * least to the most powerful (application/poderosos.ts). Near one (an adult or a young one, not a calf), the orange
 * button says what it will do: play (relaxed, or with enough bond), be cared for with its real food (the bond rises), or
 * why not (the one before it first, the water, wild). A group plays all together (duelo-amistoso/domain/grupo.ts): the
 * members of its family near it, in an arc before her. Each is drawn with its skeleton (fauna/data/morfologia, its
 * gestures of conductas-poses.ts: the bear's swipe and charge, the walrus's tusks and weight, the whale's flippers, tail
 * and breach, the wolves' bites and rush, the orcas' tail and wave), face to face with her on the ice or swimming, the
 * camera side on; their herd copies are hidden meanwhile. In the water (T34, D10: «Domenica debe verse en los duelos en el
 * agua») they swim as she does, their backs just out, and the camera goes under the surface behind her shoulder, a little
 * below her, so she is seen whole against the bright surface (duelo-amistoso/domain/encuadre.ts); she treads water between
 * her answers.
 */
type It = S1Layout["instances"][number];
type Animal = { readonly herd: { hide(i: number): void }; readonly index: number; readonly it: It };
type Avatar = { pose(name: string): void; update(dt: number, k?: number): void; swim(phase: number, moving: boolean): void };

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
export const PODEROSO_ICON: Readonly<Record<string, string>> = { "lobo-solitario": "🐺", "oso-polar": "🐻‍❄️", morsa: "🦭", ballena: "🐳", lobos: "🐺", orcas: "🐋" };

/** One of them in the duel: its figure, where it stands, what it does (its gesture) and since when. */
interface Jugador {
  readonly a: Animal;
  readonly fig: FiguraMorfologica;
  readonly at: { x: number; y: number; z: number };
  hace: AccionMorf;
  hT: number;
  /** Hold `hace` this long before going back to waiting. */
  hold: number;
  lunge: number;
}

interface Duelo {
  readonly p: Poderoso;
  readonly d: DueloGrupo;
  readonly js: Jugador[];
  /** Their length (m). */
  readonly L: number;
  readonly her: { x: number; y: number; z: number };
  /** The middle of them (the camera looks between her and it). */
  readonly mid: { x: number; y: number; z: number };
  /** Swimming: the water's surface and bottom where she is (T34). */
  readonly agua?: { readonly top: number; readonly bottom: number };
  /** Her answer's pose holds this long (s); in the water she then treads water again. */
  poseT: number;
  t: number;
  /** Whom her kindness goes to (undefined: the one who needs it most). */
  foco: number | undefined;
  readonly marca: THREE.Mesh;
  dodge: number;
  dodgeT: number;
  done: boolean;
  /** Only the first win counts for the sanctuary. */
  readonly yaSuperado: boolean;
}

export class PoderososPlay {
  superados = new Set<string>();
  vinculos = new Map<string, number>();
  private duelo?: Duelo;
  private readonly view: DueloView;
  private camYaw = 0;
  private camPitch = -0.12;
  /** The duel's clock runs this many times faster (live checks). */
  rapido = 1;

  constructor(
    private readonly root: HTMLElement,
    private readonly scene: THREE.Object3D,
    private readonly animals: readonly Animal[],
    private readonly wild: Pick<Wildlife, "get">,
    private readonly avatar: Avatar,
    private readonly rig: THREE.Object3D,
    private readonly deps: {
      readonly say: (t: string, s?: number) => void;
      /** The water's surface and bottom here, if she is in water. */
      readonly agua: (x: number, y: number, z: number) => { readonly top: number; readonly bottom: number } | undefined;
      readonly zoom: (dir: -1 | 0 | 1) => void;
      /** Back to the sanctuary's own pad. */
      readonly backToPad: () => void;
      /** Something worth saving happened. */
      readonly mark: () => void;
      /** How much farther than its size asks she can offer it food, m (one whose mother charges: from a distance). */
      readonly cuidaDesde?: (especie: string) => number;
      /** It teaches her its spell (the grimorio, T23): its name, if she did not know it. */
      readonly aprender: (quien: string) => string | undefined;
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
    },
  ) {
    this.view = new DueloView(root);
  }

  get active(): boolean {
    return !!this.duelo;
  }

  get progreso() {
    return progresoPoderosos(this.superados);
  }

  vinculo(id: string): number {
    return this.vinculos.get(id) ?? 0;
  }

  /** The powerful adult nearest to her, within reach of play (bigger ones, farther). */
  cerca(b: Body): { p: Poderoso; a: Animal; now: AnimalNow; d: number } | undefined {
    let best: { p: Poderoso; a: Animal; now: AnimalNow; d: number } | undefined;
    for (const a of this.animals) {
      const p = poderosoDe(a.it);
      if (!p) continue;
      const now = this.wild.get(a.it);
      if (!now || !juega(now)) continue;
      const L = largo(a.it, now.scale);
      const d = Math.hypot(now.x - b.x, now.z - b.z);
      if (d > L * 0.5 + 6 + (this.vinculo(p.id) < VINCULO_JUEGO && !this.superados.has(p.id) ? (this.deps.cuidaDesde?.(p.especie) ?? 0) : 0) || Math.abs(now.y - b.y) > 4 + L * 0.3) continue;
      if (!best || d < best.d) best = { p, a, now, d };
    }
    return best;
  }

  /** Whether it plays now, and why not. */
  puerta(p: Poderoso, b: Body, now?: AnimalNow): Puerta {
    return puedeJugar(p, { superados: this.superados, vinculo: this.vinculo(p.id), nadando: b.motion === "agua", haciendo: { doing: now?.intent?.doing, verb: now?.intent?.verb || now?.act?.verb } });
  }

  /**
   * The orange button near one of them (none during the initiation, which comes first). `fuerte`: it comes before the
   * animal's own challenges (to play or to be cared for); the rest (why not, played again) only when nothing else is at hand.
   */
  offer(b: Body, iniciada: boolean): { label: string; icon: string; run: () => void; fuerte?: boolean } | undefined {
    if (this.duelo || !iniciada) return undefined;
    const c = this.cerca(b);
    if (!c) return undefined;
    const g = this.puerta(c.p, b, c.now);
    const N = c.p.el;
    if (g.kind === "listo" || g.kind === "superado") {
      const n = this.familia(c.p, c.a).length;
      const quien = c.p.grupo ? `${N} (${n})` : N;
      return { label: g.kind === "superado" ? `Jugar otra vez con ${quien} (ya superado)` : `Duelo amistoso con ${quien}`, icon: ICON.reto, run: () => this.start(c.p, c.a, b), fuerte: g.kind === "listo" };
    }
    if (g.kind === "a-lo-suyo")
      return {
        label: `Cuidar ${aEl(N)}: darle ${c.p.premio.que}`,
        icon: ICON.food,
        fuerte: true,
        run: () => {
          const v = cuidar(this.vinculo(c.p.id));
          this.vinculos.set(c.p.id, v);
          this.deps.mark();
          this.deps.say(`Le das ${c.p.premio.que} ${aEl(N)}: vínculo ${Math.round(v * 100)} %${v >= 0.6 ? `. Ya juega contigo aunque vaya a lo suyo` : ""}`, 5);
        },
      };
    return { label: `${cap(N)}: ${short(g)}`, icon: ICON.info, run: () => this.deps.say(puertaTexto(c.p, g), 6) };
  }

  /** Its family that plays with it: the members of its kind near it (not the calves), the nearest first, up to its group's size. */
  familia(p: Poderoso, a: Animal): Animal[] {
    const n0 = this.wild.get(a.it)!;
    if (!p.grupo) return [a];
    const L = largo(a.it, n0.scale);
    return this.animals
      .filter((q) => q.it.model === a.it.model && poderosoDe(q.it) === p)
      .map((q) => ({ q, now: this.wild.get(q.it) }))
      .filter((x) => x.now && juega(x.now) && Math.hypot(x.now.x - n0.x, x.now.z - n0.z) < 40 + 4 * L && Math.abs(x.now.y - n0.y) < 10)
      .sort((x, y) => Math.hypot(x.now!.x - n0.x, x.now!.z - n0.z) - Math.hypot(y.now!.x - n0.x, y.now!.z - n0.z))
      .slice(0, p.grupo.n)
      .map((x) => x.q);
  }

  /** Face to face: on the ice 2–3 m apart; in the water, as far as its size asks; a group in an arc before her. */
  start(p: Poderoso, a: Animal, b: Body): void {
    const now = this.wild.get(a.it)!;
    const m = morfologia(p.morf)!;
    const fam = this.familia(p, a);
    const L = largo(a.it, now.scale);
    let dx = now.x - b.x;
    let dz = now.z - b.z;
    const n = Math.hypot(dx, dz) || 1;
    dx /= n;
    dz /= n;
    const k = fam.length;
    const D = Math.max(2.4, 0.5 * L + 1.4) + (k > 1 ? 0.25 * L * Math.min(3, k - 1) : 0);
    const her = { x: b.x, y: b.y, z: b.z };
    const agua = this.deps.agua(b.x, b.y, b.z);
    // An arc before her: each a step apart (its width and a half), the first in the middle.
    const arc = k > 1 ? Math.min(Math.PI * 0.9, (k - 1) * Math.max(0.35, (0.55 * L) / D)) : 0;
    const js: Jugador[] = fam.map((q, i) => {
      const qn = this.wild.get(q.it)!;
      const sc = largo(q.it, qn.scale);
      const ang = Math.atan2(dx, dz) + (k > 1 ? -arc / 2 + (arc * order(i, k)) / (k - 1) : 0);
      // In the water, swimming as she does: its back just out (T34; it used to float two thirds out, over her head).
      const at = { x: b.x + Math.sin(ang) * D, y: agua ? enElAgua(agua.top, model(q.it.model).size.y * qn.scale) : b.y, z: b.z + Math.cos(ang) * D };
      const fig = new FiguraMorfologica(m, { escala: sc / m.largo.valor });
      fig.root.position.set(at.x, at.y, at.z);
      fig.root.rotation.set(0, Math.atan2(b.x - at.x, b.z - at.z), 0);
      this.scene.add(fig.root);
      return { a: q, fig, at, hace: p.gestos.espera, hT: i * 0.37, hold: 0, lunge: 0 };
    });
    const mid = { x: js.reduce((s2, j) => s2 + j.at.x, 0) / k, y: her.y, z: js.reduce((s2, j) => s2 + j.at.z, 0) / k };
    const marca = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 6, 20), new THREE.MeshBasicMaterial({ color: 0xff8fd0 }));
    marca.rotation.x = Math.PI / 2;
    marca.visible = false;
    this.scene.add(marca);
    this.duelo = { p, d: new DueloGrupo(dueloDe(p, k)), js, L, her, mid, ...(agua ? { agua } : {}), poseT: 0, t: 0, foco: undefined, marca, dodge: 0, dodgeT: 0, done: false, yaSuperado: this.superados.has(p.id) };
    // Side on to one; to a group, from behind her shoulder (side on, its arc would be seen end on); in the water, under
    // it behind her shoulder (encuadre.ts).
    this.camYaw = Math.atan2(dx, dz) + (agua ? YAW_AGUA : k > 1 ? Math.PI * 0.8 : Math.PI / 2);
    this.camPitch = agua ? 0 : k > 1 ? -0.4 : -0.12;
    this.view.open();
    this.view.onSalir = () => this.end("Duelo dejado: se puede volver a jugar cuando quieras");
    this.view.onFin = () => this.end();
    this.view.onPremio = () => void this.act("premio");
    this.view.onFoco = k > 1 ? () => this.cambiaFoco() : undefined;
    const g = this.deps.globales;
    GamePad.use(this.root, "duelo-amistoso", {
      zoom: (dir) => this.deps.zoom(dir),
      // The global controls (Berón 2026-12-16): the sanctuary's Tareas, Mapa and settings on top of the duel («Ir» leaves
      // it first: sanctuary-one.ts `dejarDuelo`), the Vista turns the duel's camera to the other side.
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
    const quien = k > 1 ? `${cap(p.el)} (${k}) entra entera en el juego: atacan a la vez` : `${cap(p.el)} juega con toda su fuerza`;
    this.deps.say(`${quien}: bloquea, esquiva o recibe; entre ataques, cariño${k > 1 ? " («A quién», bajo las barras)" : ""}. Le gusta ${GUSTA[p.gusta.respuesta]}; su premio: ${p.premio.que}`, 6);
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
    if (!m || m.done) return undefined;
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
    if (!m || m.done) return undefined;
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

  /** Her answer's pose; in the water it holds a moment, then she treads water again. */
  private herPose(m: Duelo, name: string): void {
    this.avatar.pose(name);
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
    if (como === "recibido") this.deps.say(`${cap(m.d.miembros[k]?.criatura.nombre ?? m.p.el)} atina y se alegra`, 1.5);
  }

  private over(m: Duelo): void {
    if (m.done) return;
    m.done = true;
    const r = m.d.resultado!;
    const v0 = this.vinculo(m.p.id);
    this.vinculos.set(m.p.id, trasDuelo(r, v0));
    let text = "";
    if (r === "vinculada") {
      this.superados.add(m.p.id);
      const pr = this.progreso;
      const sig = pr.siguiente ? ` El siguiente: ${pr.siguiente.el}.` : "";
      const g = m.js.length > 1;
      const h = this.deps.aprender(m.p.id);
      const todos = g ? `todos (${m.js.length}) quedan satisfechos, serenos y vinculados` : "queda satisfecho, sereno y vinculado";
      text = m.yaSuperado
        ? `${cap(m.p.el)}: ${todos.split(",")[0]}, y ${g ? "descansan" : "descansa"} a tu lado`
        : `${cap(m.p.el)}: ${todos}; ${g ? "les" : "le"} has ayudado a crecer.${h ? ` Te ${g ? "enseñan" : "enseña"} su hechizo «${h}» (grimorio).` : ""} ${pr.texto}.${pr.abierto ? ` ¡Has superado ${aEl(m.p.el)}, lo más poderoso del santuario: se abre el santuario 2!` : sig}`;
      for (const j of m.js) this.doing(j, m.p.gestos.vinculado, 1e9);
    } else if (r === "cansada") text = `${cap(m.p.el)} descargó su tensión pero sin vincularse: la próxima vez, más caricias, juegos, alabanzas y premios (${m.p.premio.que})`;
    else if (r === "agotada") text = `${cap(m.p.el)} te ha agotado con su fuerza: descansa y vuelve a jugar`;
    else text = `${cap(m.p.el)}: ${m.js.length > 1 ? "uno se frustró y se van todos" : "se frustró y se va"}: déjales atinar alguna vez (A, recibir) y alábales`;
    this.deps.mark();
    this.view.acabar(r, text);
  }

  end(text?: string): void {
    const m = this.duelo;
    if (!m) return;
    for (const j of m.js) {
      this.scene.remove(j.fig.root);
      j.fig.dispose();
    }
    this.scene.remove(m.marca);
    this.duelo = undefined;
    this.view.close();
    this.avatar.pose("stand");
    this.deps.backToPad();
    if (text) this.deps.say(text, 4);
  }

  /** These animals' herd copies are hidden: they are drawn as the duel's figures. */
  hides(it: It): boolean {
    return !!this.duelo?.js.some((j) => j.a.it === it);
  }

  /** Each frame of the duel: its clock, the attacks they wind up and her dodge, face to face. */
  frame(dt: number): boolean {
    const m = this.duelo;
    if (!m) return false;
    if (!m.done) {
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
    const hx = m.mid.x - m.her.x;
    const hz = m.mid.z - m.her.z;
    const hn = Math.hypot(hx, hz) || 1;
    const side = m.dodge * Math.sin((Math.PI * m.dodgeT) / 0.7) * 0.8;
    this.rig.position.set(m.her.x - (hz / hn) * side, m.her.y, m.her.z + (hx / hn) * side);
    this.rig.rotation.set(0, Math.atan2(hx, hz), 0);
    const ats = m.d.ataques;
    m.js.forEach((j, k) => {
      const q = m.d.miembros[k]!;
      // Back to waiting once its attack is over (its lunge) or its treat eaten; a bonded one rests.
      if (q.resultado === "vinculada" && j.hace !== m.p.gestos.vinculado) this.doing(j, m.p.gestos.vinculado, 1e9);
      else if (!q.resultado && !q.ataque && j.lunge <= 0 && j.hace !== m.p.gestos.espera && (j.hold >= 1e8 || (j.hold -= dt) <= 0)) this.doing(j, m.p.gestos.espera, 0);
      j.hT += dt;
      j.lunge = Math.max(0, j.lunge - dt);
      const dx = j.at.x - m.her.x;
      const dz = j.at.z - m.her.z;
      const n = Math.hypot(dx, dz) || 1;
      // It lunges at her as the attack lands, and steps back (the big ones farther).
      const at = ats.find((x) => x.k === k);
      const wind = at ? Math.max(0, 1 - at.queda / 0.35) : 0;
      // …but its snout stops short of her (a whale's quarter length went 2 m into her and hid her: T34).
      const gap = n - 0.5 * largo(j.a.it, this.wild.get(j.a.it)?.scale ?? 1) - 0.3;
      const reach = Math.max(wind, Math.sin((Math.PI * j.lunge) / 0.5)) * Math.min(Math.max(1.1, m.L * 0.25), Math.max(0.4, gap));
      j.fig.root.position.set(j.at.x - (dx / n) * reach, j.at.y, j.at.z - (dz / n) * reach);
      j.fig.aplicar(poseAccion(j.fig.m, j.hace, j.hT));
    });
    // Whom her kindness goes to: a pink ring over it.
    const f = m.js.length > 1 && !m.done ? (m.foco ?? m.d.foco) : undefined;
    m.marca.visible = f !== undefined;
    if (f !== undefined) {
      const j = m.js[f]!;
      m.marca.position.set(j.fig.root.position.x, j.at.y + model(j.a.it.model).size.y * 1.2 + 0.6, j.fig.root.position.z);
      m.marca.scale.setScalar(Math.max(1, m.L / 3));
    }
    m.t += dt;
    if (m.agua && (m.poseT -= dt) <= 0) this.avatar.swim(m.t * 2.5, false);
    this.avatar.update(dt, m.agua ? 8 : 3);
    const nombre = m.js.length > 1 ? `${m.p.el} · vinculados ${m.d.vinculados}/${m.js.length}${f !== undefined ? ` · tu cariño: ${m.d.miembros[f]!.criatura.nombre}` : ""}` : m.p.el;
    const foco = m.js.length > 1 ? (f !== undefined ? m.d.miembros[f]!.criatura.nombre : "el que más lo necesite") : undefined;
    if (!m.done) this.view.pintar(nombre, m.d.estado, m.d.tension0, m.d.umbral, m.d.ataque, m.d.ultimo, foco);
    return true;
  }

  /** The camera side on to the two of them (the camera stick turns round them); in the water, under it behind her shoulder. */
  camera(cam: THREE.PerspectiveCamera, lookYaw: number, lookPitch: number): boolean {
    const m = this.duelo;
    if (!m) return false;
    this.camYaw += lookYaw;
    this.camPitch = Math.max(-1.2, Math.min(0.6, this.camPitch + lookPitch));
    if (m.agua) {
      const ellos = m.js.map((j) => {
        const s = model(j.a.it.model).size;
        const sc = this.wild.get(j.a.it)?.scale ?? 1;
        return { at: j.at, largo: Math.max(s.z, s.y) * sc, alto: s.y * sc };
      });
      const e = encuadreAgua({ ella: m.her, alto: HER_HEIGHT_M, ellos, agua: m.agua, yaw: this.camYaw, pitch: this.camPitch, fov: cam.fov, aspecto: cam.aspect });
      cam.position.set(e.pos.x, e.pos.y, e.pos.z);
      cam.lookAt(e.mira.x, e.mira.y, e.mira.z);
      this.rig.visible = true;
      return true;
    }
    const c = { x: (m.her.x + m.mid.x) / 2, y: m.her.y + 1, z: (m.her.z + m.mid.z) / 2 };
    const spread = Math.max(...m.js.map((j) => Math.hypot(j.at.x - m.mid.x, j.at.z - m.mid.z)));
    const d = 3.2 + 1.2 * (Math.hypot(m.mid.x - m.her.x, m.mid.z - m.her.z) + m.L * 0.5 + spread);
    cam.position.set(c.x + Math.sin(this.camYaw) * d * Math.cos(this.camPitch), c.y + 0.5 - Math.sin(this.camPitch) * d, c.z + Math.cos(this.camYaw) * d * Math.cos(this.camPitch));
    cam.lookAt(c.x, c.y, c.z);
    this.rig.visible = true;
    return true;
  }

  /** The four in the missions window, in order, with «Ir». */
  steps(b: Body): { title: string; steps: GuideStep[]; where: ({ x: number; y: number; z: number } | undefined)[] } {
    const pr = this.progreso;
    const where = PODEROSOS.map((p) => {
      const a = this.animals.find((q) => poderosoDe(q.it) === p && q.it.area !== AQUARIUM_AREA && juega(this.wild.get(q.it)));
      const now = a && this.wild.get(a.it);
      return now ? { x: now.x, y: now.y, z: now.z } : undefined;
    });
    return {
      title: pr.texto,
      where,
      steps: PODEROSOS.map((p, i) => {
        const g = this.puerta(p, b);
        const done = this.superados.has(p.id);
        return {
          icon: PODEROSO_ICON[p.id]!,
          text: `${i + 1}. ${p.nombre}`,
          detail: `poder ${String(p.poder).replace(".", ",")}${p.grupo ? ` (${p.grupo.n} juntos)` : ""} · ${p.medio === "agua" ? "nadando" : p.medio === "hielo" ? "en el hielo" : p.medio === "tierra" ? "en la tundra" : "en la costa"} · le gusta ${GUSTA[p.gusta.respuesta]} · premio: ${p.premio.que} · vínculo ${Math.round(this.vinculo(p.id) * 100)} %`,
          at: where[i] ? { x: where[i]!.x, z: where[i]!.z } : undefined,
          state: done ? "done" : p === pr.siguiente ? "now" : "next",
          locked: g.kind === "antes" ? puertaTexto(p, g) : undefined,
          go: done ? "Volver" : "Ir",
        };
      }),
    };
  }

  /** Test hook: the duel now. */
  get estado() {
    const m = this.duelo;
    return m ? { id: m.p.id, n: m.js.length, vinculados: m.d.vinculados, estado: m.d.estado, ataque: m.d.ataque && { ...m.d.ataque.def, queda: m.d.ataque.queda, k: m.d.ataque.k }, ataques: m.d.ataques.length, resultado: m.d.resultado, ultimo: m.d.ultimo?.como, hace: m.js.map((j) => j.hace), foco: m.foco ?? m.d.foco } : undefined;
  }
}

const MODEL_TO_ID = new Map(Object.entries(SPECIES_MODEL).map(([sp, mo]) => [mo, sp]));
/** Its challenge, if it is one of the powerful ones: by its species and its nest (the lone wolf, in its own). */
const poderosoDe = (it: It): Poderoso | undefined => {
  const sp = MODEL_TO_ID.get(it.model);
  return sp ? retoDe(sp, it.wander) : undefined;
};
/** Who plays: an adult or a young one (not a calf), alive. */
const juega = (now: AnimalNow | undefined): boolean => !!now && now.scale > 0 && (!now.stage || now.stage === "adulto" || now.stage === "anciano" || now.stage === "joven");
/** The arc's order: the first in the middle, then one to each side. */
const order = (i: number, k: number): number => {
  const c = (k - 1) / 2;
  return Array.from({ length: k }, (_, q) => q).sort((x, y) => Math.abs(x - c) - Math.abs(y - c) || x - y)[i]!;
};
/** Its length as drawn (the herd's: the model's longest, by its scale). */
const largo = (it: It, scale: number): number => {
  const s = model(it.model).size;
  return Math.max(s.z, s.y) * scale;
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
function short(g: Puerta): string {
  switch (g.kind) {
    case "antes":
      return `antes, ${g.falta.el}`;
    case "medio":
      return g.texto.split(": ")[1] ?? g.texto;
    case "salvaje":
      return "salvaje ahora";
    default:
      return "";
  }
}
