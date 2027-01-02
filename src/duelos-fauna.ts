import * as THREE from "three";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import type { Accion as AccionMorf } from "@modules/fauna/data/morfologia/conductas";
import { aQuienReta, cap, dondeJuega, dueloDeFauna, losQueEntran, retoDeFauna, type Retable, type RetoFauna } from "@modules/duelo-amistoso/application/fauna";
import { enElAgua, type P3 } from "@modules/duelo-amistoso/domain/encuadre";
import { trasDuelo } from "@modules/duelo-amistoso/domain/grupo";
import { FLOTA_M } from "@modules/sabana/domain/buceo";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { DueloEscena, arcoDuelo, distanciaDuelo, type ActorDuelo, type AvatarDuelo, type DepsDuelo } from "./duelo-escena";
import type { AlAlcance, EscenaPropia } from "./escena-propia";
import { ICON } from "./ui/icons";

/**
 * ANY ANIMAL OF ANY ESCENARIO, CHALLENGED (reglas.md §6.7; Berón 2027-01-02: «toda la fauna se debe poder retar»;
 * docs/design/duelo-amistoso.md §Toda la fauna). The scene gives its animals as they are now (`FaunaRetable`) and where
 * she is (`LugarDuelo`); here, the orange button near one of them, the duel on the common stage (src/duelo-escena.ts)
 * with what its kind does (duelo-amistoso/application/fauna.ts), and her bond with it: from it on, it neither flees from
 * her nor attacks her. A pack comes in whole; the young do not play.
 */
export interface FaunaRetable {
  /** Each animal drawn now. */
  retables(): readonly Retable[];
  /** Every kind there is here. */
  especiesRetables(): readonly string[];
  /** From how far a kind warns or flees, m. */
  avisa(especie: string): number;
  /** Her bond with a kind: with enough of it they let her be. */
  vinculo: (especie: string) => number;
  /** Nobody warns, charges or flees now. */
  quieto: boolean;
  /** Those someone else draws now. */
  ocultos: ReadonlySet<string>;
  /** It goes on from here. */
  deja?(id: string, x: number, z: number): void;
}

/** How a scene says its fauna can be challenged (`EscenaPropia.retar`), or why it has none to challenge. */
export type Retar = { readonly fauna: FaunaRetable; /** Not now: in a room, on a carpet. */ ahora?(): boolean } | { readonly porQue: string };

/** Animals drawn all together from their list (the ship's and the trench's swimmers, the island's): who draws them leaves out `ocultos`. */
export class FaunaEnLista implements FaunaRetable {
  vinculo: (especie: string) => number = () => 0;
  quieto = false;
  ocultos: ReadonlySet<string> = new Set();
  constructor(
    readonly retables: () => readonly Retable[],
    readonly especiesRetables: () => readonly string[],
  ) {}
  avisa(): number {
    return 0;
  }
}
/** «una medusa Atolla» → its name and whether it is «una». */
export const deNombre = (n: string): { readonly nombre: string; readonly una: boolean } => ({ nombre: n.replace(/^una? /, ""), una: n.startsWith("una ") });

/** Where she is, and how she is put in the duel. */
export interface LugarDuelo {
  readonly scene: THREE.Object3D;
  /** Where the trees and rocks are, when it is not `scene`: what may stand before the camera. */
  readonly paisaje?: THREE.Object3D;
  readonly rig: THREE.Object3D;
  readonly avatar: AvatarDuelo;
  ella(): { readonly x: number; readonly y: number; readonly z: number; readonly nada: boolean; readonly bucea: boolean; readonly volando: boolean };
  suelo(x: number, z: number): number | undefined;
  agua(x: number, z: number): number | undefined;
  /** She is taken there (out of the air, if `nada` is given: standing or swimming). */
  pon(p: { readonly x: number; readonly y: number; readonly z: number; readonly nada?: boolean }): void;
  /** The duel has her (`en`: where; `hacia`: the way to them, as `atan2(dx, dz)`), or lets go of her. */
  toma(en: "tierra" | "agua" | "aire" | undefined, hacia?: number): void;
}

/** So small that it would not be seen in the duel: drawn at least this long, m (reglas.md §6.3: at least ×2, no top). */
const MINIMO_M = 0.45;
/** As deep as she stands, m; deeper, she swims. */
const HONDO_M = 1.1;
const BUSCA_S = 0.2;

export class DuelosFauna {
  readonly vinculos = new Map<string, number>();
  readonly escena: DueloEscena;
  private oferta: AlAlcance | undefined;
  private buscaT = 0;
  /** Those it draws now. */
  private juegan: ReadonlySet<string> = new Set();
  private base: (especie: string) => number;

  constructor(
    root: HTMLElement,
    private readonly retar: Extract<Retar, { fauna: FaunaRetable }>,
    private readonly lugar: LugarDuelo,
    private readonly deps: DepsDuelo,
    /** Kinds with their own way of being challenged here (the powerful ones of the pole). */
    private readonly salvo: ReadonlySet<string> = new Set(),
  ) {
    this.escena = new DueloEscena(root, deps);
    this.base = retar.fauna.vinculo;
    retar.fauna.vinculo = (e) => Math.max(this.base(e), this.vinculos.get(e) ?? 0);
  }

  get active(): boolean {
    return this.escena.active;
  }

  /** «Ir» during a duel: it ends first, cleanly. */
  dejar(): void {
    this.escena.end("Duelo dejado: se puede volver a jugar cuando quieras");
  }

  /** Whether the animal and she can meet from where she is now, and if not, what she has to do. */
  private no(a: Retable): string | undefined {
    const q = this.lugar.ella();
    return dondeJuega(this.el(a), a.medio, { nada: a.medio === "aire" && q.volando ? false : q.nada || (q.volando && this.hondo(a)) });
  }
  private el(a: Retable): string {
    return retoDeFauna(a)?.el ?? a.nombre;
  }
  private hondo(p: { readonly x: number; readonly z: number }): boolean {
    const w = this.lugar.agua(p.x, p.z);
    const s = this.lugar.suelo(p.x, p.z);
    return w !== undefined && s !== undefined && w - s > HONDO_M;
  }

  /** The orange button near an animal. */
  aqui(dt: number): AlAlcance | undefined {
    if (this.active || this.retar.ahora?.() === false) return (this.oferta = undefined);
    if ((this.buscaT -= dt) > 0) return this.oferta;
    this.buscaT = BUSCA_S;
    const { fauna } = this.retar;
    const todos = fauna.retables().filter((a) => !this.salvo.has(a.especie));
    const ella = this.lugar.ella();
    const aviso = (e: string): number => ((this.vinculos.get(e) ?? 0) >= 0.6 ? 0 : fauna.avisa(e));
    const listo = aQuienReta(ella, todos.filter((a) => !this.no(a)), aviso);
    const a = listo ?? aQuienReta(ella, todos);
    if (!a) return (this.oferta = undefined);
    const el = this.el(a);
    const no = listo ? undefined : this.no(a);
    return (this.oferta = no
      ? { label: no, word: "Duelo", icon: ICON.info, run: () => this.deps.say(no, 5) }
      : { label: `Duelo amistoso con ${el}`, word: "Duelo", icon: ICON.reto, run: () => this.reta(a.id) });
  }

  /** Start the duel with one of them, wherever it is now; false if there is no way. */
  reta(id: string): boolean {
    const { fauna } = this.retar;
    const todos = fauna.retables();
    const a = todos.find((q) => q.id === id);
    const r = a && retoDeFauna(a);
    if (!a || !r || this.active) return false;
    const no = this.no(a);
    if (no) return this.deps.say(no, 5), false;
    const juntos = losQueEntran(a, todos, r.juntos);
    const k = juntos.length;
    const crece = (q: Retable): number => Math.max(1, MINIMO_M / q.largo);
    const L = Math.max(...juntos.map((q) => q.largo * crece(q)));
    const D = distanciaDuelo(L, k);
    const ella = this.lugar.ella();
    const aire = a.medio === "aire" && ella.volando;
    const arco = arcoDuelo(k, L, D);
    const nada = !aire && (ella.nada || (ella.volando && this.hondo(a)));
    // In the air over an animal of the ground, she comes down beside it.
    const baja = ella.volando && !aire;
    const her = baja ? this.junto(a, D, nada) : { x: ella.x, y: ella.y, z: ella.z };
    const sinSitio = (): false => (this.deps.say(`Aquí no hay sitio para jugar con ${r.el}: acércate por otro lado`, 4), false);
    if (!her) return sinSitio();
    const hacia = this.hueco(her, Math.atan2(a.x - her.x, a.z - her.z), arco, D, aire ? undefined : nada);
    if (hacia === undefined) return sinSitio();
    const top = nada ? this.lugar.agua(her.x, her.z) : undefined;
    const agua = top === undefined ? undefined : { top, bottom: this.lugar.suelo(her.x, her.z) ?? top - 20 };
    const actores = juntos.map((q, i): ActorDuelo => {
      const m = morfologia(q.figura ?? q.especie)!;
      const largo = q.largo * crece(q);
      const escala = largo / m.largo.valor;
      const forma = altoDe(m);
      const alto = forma.alto * largo;
      const ang = hacia + arco[i]!;
      const [x, z] = [her.x + Math.sin(ang) * D, her.z + Math.cos(ang) * D];
      // Swimming as she does, its back just out; under the water, before her; the small ones, at her feet (the card of their attack covers her waist); those that fly, at her chest.
      const y = agua
        ? forma.pie * largo + Math.max((this.lugar.suelo(x, z) ?? agua.bottom) + 0.1, ella.bucea || alto < 1 ? Math.min(agua.top - alto, her.y + (L < 2 ? 0.1 : 0.8 - alto / 2)) : enElAgua(agua.top, alto))
        : q.medio === "aire"
          ? her.y + forma.pie * largo + Math.max(0.3, 1.1 - alto / 2)
          : (this.lugar.suelo(x, z) ?? her.y);
      return { m, escala, largo, alto, at: { x, y, z }, desde: desdeCerca(q, { x, y, z }) };
    });
    const { gestos } = morfologia(a.especie)!.movimiento;
    const vuela = a.medio === "aire" && gestos.includes("volar");
    const espera: AccionMorf = vuela ? "volar" : agua && gestos.includes("nadar") ? "nadar" : r.gestos.espera;
    const llega: AccionMorf = vuela ? "volar" : agua && gestos.includes("nadar") ? "nadar" : gestos.includes("correr") ? "correr" : "andar";
    if (baja) this.lugar.pon({ ...her, nada });
    this.lugar.toma(agua ? "agua" : aire ? "aire" : "tierra", hacia);
    this.juegan = new Set(juntos.map((q) => q.id));
    this.escena.start(
      {
        grupo: dueloDeFauna(r, k),
        actores,
        gestos: { ...r.gestos, espera, llega, ...(vuela ? { vinculado: "volar" as const } : {}) },
        largo: L,
        her,
        ...(agua ? { agua } : {}),
        aire,
        suelo: (x, z) => {
          const [s, w] = [this.lugar.suelo(x, z), this.lugar.agua(x, z)];
          return s === undefined ? w : Math.max(s, w ?? s);
        },
        saludo: this.saludo(r, k, crece(a) > 1),
        acaba: (res) => this.acaba(r, k, res),
        cierra: () => {
          juntos.forEach((q, i) => fauna.deja?.(q.id, actores[i]!.at.x, actores[i]!.at.z));
          fauna.quieto = false;
          fauna.ocultos = new Set();
          this.lugar.toma(undefined);
        },
      },
      this.lugar,
    );
    return true;
  }

  private saludo(r: RetoFauna, k: number, crecido: boolean): string {
    const gusta = { caricia: "una caricia", juego: "jugar con tu mano", broma: "una broma", alabar: "que le alabes", premio: "un premio" }[r.gusta];
    return `${cap(r.el)} ${k > 1 ? `y los suyos (${k}) entran en el juego` : "juega contigo"}${crecido ? " (se ve agrandado: es diminuto)" : ""}: bloquea, esquiva o recibe; entre ataques, cariño. Le gusta ${gusta}`;
  }

  private acaba(r: RetoFauna, k: number, res: Parameters<typeof trasDuelo>[0]): string {
    this.vinculos.set(r.especie, trasDuelo(res, this.vinculos.get(r.especie) ?? 0));
    const E = cap(r.el);
    if (res === "vinculada") {
      const de = this.retar.fauna.especiesRetables().filter((e) => !this.salvo.has(e));
      const con = de.filter((e) => (this.vinculos.get(e) ?? 0) >= 0.6).length;
      return `${E}: ${k > 1 ? "todos quedan serenos y vinculados" : "sereno y con vínculo"}; los de su especie ya no huyen de ti ni te atacan. Vínculo con ${con} de ${de.length} especies de aquí`;
    }
    if (res === "cansada") return `${E} descargó su tensión, pero sin vincularse: la próxima vez, más caricias, juegos, alabanzas y premios`;
    if (res === "agotada") return `${E} te ha agotado: descansa y vuelve a jugar`;
    return `${E} se frustró y se va: déjale atinar alguna vez (A, recibir) y alábale`;
  }

  /** Whether one can be there: on the ground near `y` (`mas`, how near), in water deep enough, or (`nada` undefined) in the air. */
  private cabe(x: number, z: number, y: number, nada: boolean | undefined, mas = 1.5): boolean {
    const s = this.lugar.suelo(x, z);
    if (nada === undefined) return s === undefined || s < y + 1;
    if (s === undefined) return false;
    const w = this.lugar.agua(x, z);
    return nada ? w !== undefined && w - s > HONDO_M && s < y + 1 : (w === undefined || w - s < HONDO_M) && Math.abs(s - y) < mas;
  }

  /** The way they stand before her: where the animal was, or the nearest to it with room for all; on a slope, higher
   *  or lower the farther they stand. Undefined with no room. */
  private hueco(her: { x: number; y: number; z: number }, a0: number, arco: readonly number[], D: number, nada: boolean | undefined): number | undefined {
    for (let j = 0; j < 32; j++) {
      const i = j % 16;
      const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 8);
      if (arco.every((q) => this.cabe(her.x + Math.sin(a + q) * D, her.z + Math.cos(a + q) * D, her.y, nada, j < 16 ? 1.5 : Math.max(2.5, 0.6 * D)))) return a;
    }
    return undefined;
  }

  /** Beside an animal, on the side she comes from. */
  private junto(a: Retable, D: number, nada: boolean): { x: number; y: number; z: number } | undefined {
    const q = this.lugar.ella();
    const a0 = Math.atan2(q.x - a.x, q.z - a.z);
    for (let i = 0; i < 16; i++) {
      const g = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 8);
      const [x, z] = [a.x + Math.sin(g) * D, a.z + Math.cos(g) * D];
      const s = this.lugar.suelo(x, z);
      // (One up in a tree comes down to her: her ground is the one under it.)
      if (s === undefined || !this.cabe(x, z, this.lugar.suelo(a.x, a.z) ?? s, nada)) continue;
      const w = this.lugar.agua(x, z);
      return { x, y: nada && w !== undefined ? w - FLOTA_M : s, z };
    }
    return undefined;
  }

  /** Each frame, after the scene's own: the duel has her and the camera. */
  frame(dt: number, cam: THREE.PerspectiveCamera, mirada: { readonly yaw: number; readonly pitch: number }): void {
    if (!this.escena.frame(dt)) return;
    // (Every frame: the pole's sanctuary sets its own.)
    this.retar.fauna.quieto = true;
    this.retar.fauna.ocultos = this.juegan;
    this.escena.camera(cam, mirada.yaw, mirada.pitch);
  }
}

/** From where it comes, at most 40 m away. */
function desdeCerca(q: P3, at: P3): P3 {
  const k = Math.min(1, 40 / (Math.hypot(q.x - at.x, q.z - at.z) || 1));
  return { x: at.x + (q.x - at.x) * k, y: at.y + (q.y - at.y) * k, z: at.z + (q.z - at.z) * k };
}

/** A kind's height over its length, and how far under its figure's origin it goes (a fish's is in its middle). */
const ALTOS = new Map<string, { readonly alto: number; readonly pie: number }>();
function altoDe(m: Morfologia): { readonly alto: number; readonly pie: number } {
  let v = ALTOS.get(m.id);
  if (!v) {
    const f = new FiguraMorfologica(m);
    f.root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(f.root);
    f.dispose();
    ALTOS.set(m.id, (v = { alto: (b.max.y - b.min.y) / m.largo.valor, pie: -b.min.y / m.largo.valor }));
  }
  return v;
}

/** She in an escenario of its own: its `Paseo` and its figure. */
export function lugarPropio(e: EscenaPropia): LugarDuelo {
  const P = e.paseo;
  const { g: rig, f: avatar } = P.figura!;
  let antes = { bucea: false };
  return {
    get scene() {
      return e.scene;
    },
    rig,
    avatar,
    ella: () => P,
    suelo: (x, z) => P.terreno.suelo(x, z),
    agua: (x, z) => P.terreno.agua?.(x, z),
    pon: (p) => {
      P.posar();
      P.x = p.x;
      P.y = p.y;
      P.z = p.z;
      P.nada = !!p.nada;
    },
    toma: (en) => {
      if (en) {
        antes = { bucea: P.bucea };
        // (The camera goes under the water: the scene tints it.)
        if (en === "agua") P.bucea = true;
      } else P.bucea = antes.bucea;
      P.subir = P.bajar = false;
      P.ajeno = !!en;
    },
  };
}
