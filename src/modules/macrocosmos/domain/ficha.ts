import { TITAN, vecesTitan } from "../data/neutrales";
import type { Nivel, Rol } from "../data/ejercito";
import { DEFENSA_CATASTROFE, FORMA } from "../data/catastrofe";
import { DUELO_FAUNA } from "../data/duelos-fauna";
import { PARTIDA } from "../data/partida";
import { ICONO_ROL, ROL } from "../data/roles";
import { energiaLlena } from "./duelos-fauna";
import { ataque, inclinacion } from "./ejercito";
import { radioNatal } from "./natales";
import type { NivelNeutral } from "../data/neutrales";
import type { Animal } from "./fauna-campo";
import { callada, furiaDe, pasoDe, sienteDe, type Hechizado } from "./hechizos";
import type { Partida, UnidadGuerra } from "./partida";
import { aguantePropio, defensaCon, fuerzaCon, golpePropio, pasoPropio } from "./roles";

/**
 * LA FICHA DE UNA UNIDAD (Berón 2026-12-30 17:05: «en Warcraft al seleccionar a una unidad amiga o enemiga se mostraba su
 * marco y stats»; docs/design/macrocosmos.md §7.12): what its frame shows of anyone on the field, one's own, a rival or an
 * animal, read from the rules that move the match, so that a number changed there changes here. It only looks: reading it
 * neither teaches a role nor spends anything.
 */
export type Animo = "paz" | "pelea" | "cansada";

export interface Estado {
  readonly icono: string;
  readonly texto: string;
}

export interface Ficha {
  readonly nivel: NivelNeutral;
  readonly energia: number;
  readonly lleno: number;
  /** What a blow of its spends on its target. */
  readonly golpe: number;
  /** From how far it strikes, and how far round where it falls the blow is felt (m; 0: only its target). */
  readonly alcanceM: number;
  readonly areaM: number;
  /** The share of each blow it feels (1: all of it). */
  readonly siente: number;
  /** Metres per second (0: held where it stands). */
  readonly pasoMs: number;
  readonly estados: readonly Estado[];
  readonly animo: Animo;
}

/** Under this share of its energy, it looks tired. */
const CANSADA = 0.3;
/** So long after its last blow, given or felt, it is still at it (s). */
const PELEA_S = 3;

/** What spells have left on it. */
function hechizada(u: Hechizado, t: number): readonly Estado[] {
  const e: Estado[] = [];
  if (u.liberado) e.push({ icono: "👹", texto: "Forma liberada" });
  if (u.frenada && t < u.frenada.hasta) e.push(u.frenada.paso ? { icono: "🐌", texto: "Frenada" } : { icono: "🌿", texto: "Sujeta" });
  if (callada(u, t)) e.push({ icono: "🤐", texto: "Aturdida: no golpea ni lanza" });
  if (u.abrigo && t < u.abrigo.hasta) e.push({ icono: "🫧", texto: "Protegida" });
  if (u.furia && t < u.furia.hasta) e.push({ icono: "🔥", texto: "En furia" });
  if (u.animada?.some((a) => t < a.hasta)) e.push({ icono: "🎵", texto: "Animada" });
  return e;
}

/** Whose help it feels, by their role. */
const AYUDA: Readonly<Partial<Record<Rol, string>>> = { medico: "La cura un médico", estratega: "La dirige un estratega" };

const animoCon = (parte: number, pelea: boolean): Animo => (parte < CANSADA ? "cansada" : pelea ? "pelea" : "paz");

export function fichaDe(p: Partida, u: UnidadGuerra): Ficha {
  const t = p.tiempo;
  const b = p.bandos[u.bando]!;
  const bando = p.comoBando(b);
  const [cuerpo, invocacion] = [ataque(bando, u, "cuerpo"), ataque(bando, u, "invocacion")];
  const f = u.forma && FORMA[u.forma];
  const lleno = p.lleno(u);
  const guia = p.apoyo(u, "estratega");
  // Those of the body strike from close; the others, from where their summons reach.
  const cerca = inclinacion(u).cuerpo >= 0.5;
  return {
    nivel: u.nivel,
    energia: u.energia,
    lleno,
    golpe: Math.max(cuerpo.fuerza, invocacion.fuerza) * (f ? f.fuerza * DEFENSA_CATASTROFE.fuerza : 1) * golpePropio(u) * fuerzaCon(guia) * furiaDe(u, t),
    alcanceM: f ? f.alcanceM : cerca ? cuerpo.alcanceM : invocacion.alcanceM,
    areaM: f ? f.radioM : radioNatal(u, "impacto"),
    siente: sienteDe(u, t) * aguantePropio(u) * defensaCon(guia),
    pasoMs: PARTIDA.andaMs * pasoDe(u, t) * (f ? f.paso : 1) * (u.nivel >= 3 ? 1.15 : 1) * pasoPropio(u) * p.factor(b, "paso"),
    estados: [
      ...(u.cansada ? [{ icono: "😮‍💨", texto: "Sin aliento: no pelea, ni lanza, ni trabaja hasta recuperarse" }] : []),
      ...hechizada(u, t),
      ...(u.animal ? [{ icono: "🐾", texto: "Con forma de animal" }] : []),
      ...(Object.keys(AYUDA) as Rol[]).filter((r) => t - ((u.ayudada as Partial<Record<Rol, number>> | undefined)?.[r] ?? -99) < ROL.sigueS && u.profesion !== r).map((r) => ({ icono: ICONO_ROL[r], texto: AYUDA[r]! })),
    ],
    animo: u.cansada ? "cansada" : animoCon(u.energia / lleno, u.calma < PELEA_S || t < u.proximo),
  };
}

export function fichaAnimal(p: Partida, a: Animal): Ficha {
  const t = p.tiempo;
  const d = a.duelo;
  const lleno = energiaLlena(a);
  const energia = d?.descansa ? 0 : p.duelos.energia(a);
  if (a.grande === "titan") {
    const estados = d ? hechizada(d, t) : [];
    return { nivel: a.nivel, energia, lleno, golpe: TITAN.fuerza * vecesTitan(a.nivel) * (d ? furiaDe(d, t) : 1), alcanceM: TITAN.alcanceM, areaM: radioNatal(a, "impacto"), siente: d ? sienteDe(d, t) : 1, pasoMs: TITAN.andaMs, estados, animo: animoCon(energia / lleno, true) };
  }
  return {
    nivel: a.nivel,
    energia,
    lleno,
    golpe: a.cria ? 0 : lleno * DUELO_FAUNA.golpe * (d ? furiaDe(d, t) : 1),
    alcanceM: DUELO_FAUNA.alcanceM + a.campoM / 2,
    areaM: radioNatal(a, "impacto"),
    siente: d ? sienteDe(d, t) : 1,
    pasoMs: DUELO_FAUNA.correMs,
    estados: [...(d ? hechizada(d, t) : []), ...(a.cria ? [{ icono: "🍼", texto: "Cría: no juega" }] : []), ...(a.ataca !== undefined ? [{ icono: "⚔", texto: "Ataca con el titán" }] : a.fuera ? [a.rastro ? { icono: "🏠", texto: "Vuelve a su hábitat" } : { icono: "✨", texto: "Recién creada: va a su puesto" }] : []), ...(d?.descansa ? [{ icono: "💤", texto: `Descansa del duelo: ${Math.ceil(d.descansa)} s` }] : [])],
    animo: animoCon(energia / lleno, !!d && !d.descansa),
  };
}

/** The frame of several at once: their energy together, and which of them shows their face: the first of the highest line, and of those, of the highest level. */
export function juntos(p: Partida, us: readonly UnidadGuerra[]): { readonly cara: UnidadGuerra; readonly energia: number; readonly lleno: number } | undefined {
  if (!us.length) return undefined;
  const orden = (u: UnidadGuerra) => (u.heroe ? 10 : u.clase) * 10 + u.nivel;
  return {
    cara: us.reduce((x, u) => (orden(u) > orden(x) ? u : x)),
    energia: us.reduce((n, u) => n + u.energia, 0),
    lleno: us.reduce((n, u) => n + p.lleno(u), 0),
  };
}
