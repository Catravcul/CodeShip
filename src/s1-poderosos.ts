import type * as THREE from "three";
import type { Body } from "@modules/aerial-sanctuary/domain/walk";
import type { Wildlife, AnimalNow } from "@modules/sanctuary-one/application/wildlife";
import { AQUARIUM_AREA, type S1Layout } from "@modules/sanctuary-one/data/layout";
import { model } from "@modules/sanctuary-one/data/catalog";
import { PODEROSOS, poderosoDe as retoDe, type Poderoso } from "@modules/sanctuary-one/data/poderosos";
import { SPECIES_MODEL } from "@modules/sanctuary-one/data/site";
import { VINCULO_JUEGO, aEl, cuidar, dueloDe, GUSTA, progresoPoderosos, puedeJugar, puertaTexto, trasDuelo, type Puerta } from "@modules/sanctuary-one/application/poderosos";
import type { Accion } from "@modules/duelo-amistoso/domain/duelo";
import { enElAgua } from "@modules/duelo-amistoso/domain/encuadre";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GuideStep } from "./ui/mission-guide";
import { DueloEscena, arcoDuelo, distanciaDuelo, type AvatarDuelo, type DepsDuelo } from "./duelo-escena";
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

export const PODEROSO_ICON: Readonly<Record<string, string>> = { "lobo-solitario": "🐺", "oso-polar": "🐻‍❄️", morsa: "🦭", ballena: "🐳", lobos: "🐺", orcas: "🐋" };

export class PoderososPlay {
  superados = new Set<string>();
  vinculos = new Map<string, number>();
  private readonly escena: DueloEscena;
  /** Who plays now: their herd copies are hidden. */
  private juegan: readonly Animal[] = [];

  constructor(
    root: HTMLElement,
    private readonly scene: THREE.Object3D,
    private readonly animals: readonly Animal[],
    private readonly wild: Pick<Wildlife, "get">,
    private readonly avatar: AvatarDuelo,
    private readonly rig: THREE.Object3D,
    private readonly deps: DepsDuelo & {
      /** The water's surface and bottom here, if she is in water. */
      readonly agua: (x: number, y: number, z: number) => { readonly top: number; readonly bottom: number } | undefined;
      /** Something worth saving happened. */
      readonly mark: () => void;
      /** How much farther than its size asks she can offer it food, m (one whose mother charges: from a distance). */
      readonly cuidaDesde?: (especie: string) => number;
      /** It teaches her its spell (the grimorio, T23): its name, if she did not know it. */
      readonly aprender: (quien: string) => string | undefined;
    },
  ) {
    this.escena = new DueloEscena(root, deps);
  }

  get active(): boolean {
    return this.escena.active;
  }

  /** The duel's clock runs this many times faster (live checks). */
  get rapido(): number {
    return this.escena.rapido;
  }
  set rapido(v: number) {
    this.escena.rapido = v;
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
    if (this.active || !iniciada) return undefined;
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
    const D = distanciaDuelo(L, k);
    const agua = this.deps.agua(b.x, b.y, b.z);
    const arco = arcoDuelo(k, L, D);
    const actores = fam.map((q, i) => {
      const sc = this.wild.get(q.it)!.scale;
      const ang = Math.atan2(dx, dz) + arco[i]!;
      const alto = model(q.it.model).size.y * sc;
      // In the water, swimming as she does: its back just out (T34; it used to float two thirds out, over her head).
      return { m, escala: largo(q.it, sc) / m.largo.valor, largo: largo(q.it, sc), alto, at: { x: b.x + Math.sin(ang) * D, y: agua ? enElAgua(agua.top, alto) : b.y, z: b.z + Math.cos(ang) * D } };
    });
    const quien = k > 1 ? `${cap(p.el)} (${k}) entra entera en el juego: atacan a la vez` : `${cap(p.el)} juega con toda su fuerza`;
    const yaSuperado = this.superados.has(p.id);
    this.juegan = fam;
    this.escena.start(
      {
        grupo: dueloDe(p, k),
        actores,
        gestos: p.gestos,
        largo: L,
        her: { x: b.x, y: b.y, z: b.z },
        ...(agua ? { agua } : {}),
        saludo: `${quien}: bloquea, esquiva o recibe; entre ataques, cariño${k > 1 ? " («A quién», bajo las barras)" : ""}. Le gusta ${GUSTA[p.gusta.respuesta]}; su premio: ${p.premio.que}`,
        acaba: (r) => this.acaba(p, k, yaSuperado, r),
        cierra: () => void (this.juegan = []),
      },
      { scene: this.scene, rig: this.rig, avatar: this.avatar },
    );
  }

  /** The Vista on the duel's pad: the camera to the other side of the two of them. */
  otroLado(): void {
    this.escena.otroLado();
  }
  cambiaFoco(): void {
    this.escena.cambiaFoco();
  }
  act(a: Accion, objetivo?: number): string | undefined {
    return this.escena.act(a, objetivo);
  }
  hechizo(...q: Parameters<DueloEscena["hechizo"]>): string | undefined {
    return this.escena.hechizo(...q);
  }

  /** It is over: the bond, and if it is surpassed for the first time, what it opens. */
  private acaba(p: Poderoso, n: number, yaSuperado: boolean, r: Parameters<typeof trasDuelo>[0]): string {
    this.vinculos.set(p.id, trasDuelo(r, this.vinculo(p.id)));
    let text = "";
    if (r === "vinculada") {
      this.superados.add(p.id);
      const pr = this.progreso;
      const sig = pr.siguiente ? ` El siguiente: ${pr.siguiente.el}.` : "";
      const g = n > 1;
      const h = this.deps.aprender(p.id);
      const todos = g ? `todos (${n}) quedan satisfechos, serenos y vinculados` : "queda satisfecho, sereno y vinculado";
      text = yaSuperado
        ? `${cap(p.el)}: ${todos.split(",")[0]}, y ${g ? "descansan" : "descansa"} a tu lado`
        : `${cap(p.el)}: ${todos}; ${g ? "les" : "le"} has ayudado a crecer.${h ? ` Te ${g ? "enseñan" : "enseña"} su hechizo «${h}» (grimorio).` : ""} ${pr.texto}.${pr.abierto ? ` ¡Has superado ${aEl(p.el)}, lo más poderoso del santuario: se abre el santuario 2!` : sig}`;
    } else if (r === "cansada") text = `${cap(p.el)} descargó su tensión pero sin vincularse: la próxima vez, más caricias, juegos, alabanzas y premios (${p.premio.que})`;
    else if (r === "agotada") text = `${cap(p.el)} te ha agotado con su fuerza: descansa y vuelve a jugar`;
    else text = `${cap(p.el)}: ${n > 1 ? "uno se frustró y se van todos" : "se frustró y se va"}: déjales atinar alguna vez (A, recibir) y alábales`;
    this.deps.mark();
    return text;
  }

  end(text?: string): void {
    this.escena.end(text);
  }

  /** These animals' herd copies are hidden: they are drawn as the duel's figures. */
  hides(it: It): boolean {
    return this.juegan.some((a) => a.it === it);
  }

  /** Each frame of the duel. */
  frame(dt: number): boolean {
    return this.escena.frame(dt);
  }
  camera(cam: THREE.PerspectiveCamera, lookYaw: number, lookPitch: number): boolean {
    return this.escena.camera(cam, lookYaw, lookPitch);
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
    return this.escena.estado;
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
