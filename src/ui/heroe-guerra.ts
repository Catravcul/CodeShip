import { HEROE, NEVAEH, formacionDe, humanoHeroe } from "@modules/macrocosmos/data/heroes";
import type { Receta } from "@modules/personajes/domain/receta";
import { actividadDe, edificioDe, guardianesDe, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { TOPE, siguienteNivel, trasFormarse } from "@modules/macrocosmos/domain/heroe";
import { GASTABLES, type Precio } from "@modules/macrocosmos/data/ejercito";
import { claseDe, vivencia, type BandoGuerra, type Partida, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";

/**
 * THE HERO ON THE WAR'S SCREENS (docs/design/macrocosmos.md §7.3): whom one may choose (guerras.ts), and in the match their
 * button, what their level lacks and each building's training (guerra-hud.ts). The Wendigos, secondary heroes, the same;
 * and whoever else of the sanctuary trains (Berón 2026-12-30 14:51), one by one or by their trade.
 */
export interface OpcionHeroe {
  /** `HUMANOS_HEROE`'s id, or `propio:<…>` for one the player made. */
  readonly id: string;
  readonly nombre: string;
  /** Their face's picture. */
  readonly cara?: string;
  /** How the player made them (docs/design/creador-personajes.md), if they did. */
  readonly receta?: Receta;
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** A name inside a sentence: «el Wendigo», «del Wendigo», «de Lale». */
const enFrase = (n: string): string => n.replace(/^(El|La) /, (a) => a.toLowerCase());
/** With a decimal comma. */
const coma = (n: number): string => String(n).replace(".", ",");
const deQuien = (n: string): string => `de ${enFrase(n)}`.replace(/^de el /, "del ");

/** One of the sanctuaries' humans, as an option. */
export const opcionHeroe = (id: string): OpcionHeroe | undefined => {
  const h = humanoHeroe(id);
  return h && { id, nombre: h.nombre, cara: `${import.meta.env.BASE_URL}portada/cara-${id}.webp` };
};

/** Who that one of the side is: its hero, as chosen; one of its Wendigos, as the man or the woman they are in peace; a guardian or an insignia, by its name; a resident, by their name, with the face of the character they are, if any. */
export function quienCrece(heroe: OpcionHeroe | undefined, b: BandoGuerra, u: UnidadGuerra): OpcionHeroe {
  if (u.heroe) return heroe ?? { id: u.heroe.id, nombre: "Tu héroe" };
  const s = santuarioGuerra(b.santuario);
  const i = u.jefe ?? 0;
  if (u.secundario) return { id: u.secundario.id, nombre: s?.jefes?.[i]?.nombre ?? "El Wendigo", cara: `${import.meta.env.BASE_URL}portada/cara-${u.secundario.id}.webp` };
  if (u.persona) return { ...opcionHeroe(u.persona)! };
  const c = claseDe(u);
  const suyo = s && (c === 4 ? guardianesDe(s)[i] : c === 3 ? s.insignias[i] : undefined);
  return { id: "", nombre: suyo?.nombre ?? (c === 2 ? (u.origen ? `Maestro ${u.origen}` : "Maestro") : (u.nombre ?? "Residente")) };
}

/** Several of a line without a name of their own. */
const varios = (u: UnidadGuerra): string => (claseDe(u) === 2 ? "Maestros" : "Residentes");

/** Who trains together, asked at once: one alone, or all the residents or the masters (the general level has nothing to do with their role). */
export interface Alumnos {
  readonly clave: string;
  readonly opcion: OpcionHeroe;
  readonly us: readonly UnidadGuerra[];
}
/** Whether it is one with a name of their own (the hero, a Wendigo, a guardian, an insignia), who trains alone. */
export const conNombre = (u: UnidadGuerra): boolean => !!u.heroe || claseDe(u) >= 3;
export const claveAlumno = (u: UnidadGuerra): string => (conNombre(u) ? `u${u.id}` : `c${claseDe(u)}`);

/** Everyone of the side who may train: its heroes first, then those of more power, then the masters and the residents. */
export function alumnosDe(p: Partida, b: BandoGuerra, heroe: OpcionHeroe | undefined): readonly Alumnos[] {
  const grupos = new Map<string, UnidadGuerra[]>();
  const orden = (u: UnidadGuerra) => (u.heroe ? 0 : 6 - claseDe(u));
  for (const u of p.unidades.filter((x) => x.bando === b.id).sort((x, y) => orden(x) - orden(y) || (x.jefe ?? 0) - (y.jefe ?? 0) || x.id - y.id)) {
    const k = claveAlumno(u);
    grupos.set(k, [...(grupos.get(k) ?? []), u]);
  }
  return [...grupos].map(([clave, us]) => {
    const o = quienCrece(heroe, b, us[0]!);
    return { clave, us, opcion: us.length > 1 ? { ...o, nombre: varios(us[0]!) } : o };
  });
}

/**
 * Of those asked at once for their next training in that building, whoever would go now and what it costs in all: only
 * those with nothing else to do, or training already, and as many as can be paid for.
 */
export function vanJuntos(p: Partida, b: BandoGuerra, us: readonly UnidadGuerra[], edificio: number): { readonly van: readonly UnidadGuerra[]; readonly precio: Precio } {
  const quedan = { ...b.recursos };
  const total: { energia: number; alimentos: number } = { energia: 0, alimentos: 0 };
  const van: UnidadGuerra[] = [];
  for (const u of us) {
    // (A building's people, from their own row: their posts go by turns.)
    if (u.plantilla !== undefined || !((u.orden.tipo === "quieto" && u.rival === undefined) || u.orden.tipo === "formarse")) continue;
    const s = p.siguienteFormacion(b, edificio, u);
    if (!s?.permiso.ok) continue;
    // (Whoever of them goes first teaches nobody meanwhile.)
    const c = p.precioFormarse(u, s.actividad.id, edificio, van);
    if (!GASTABLES.every((k) => quedan[k] >= (c[k] ?? 0))) continue;
    for (const k of GASTABLES) quedan[k] -= c[k] ?? 0;
    total.energia += c.energia ?? 0;
    total.alimentos += c.alimentos ?? 0;
    van.push(u);
  }
  return { van, precio: total };
}

/** What the hero is at when not on the field: the seconds left inside a building, or resting. */
export function haciendo(u: UnidadGuerra): string {
  const { dentro, cola } = vivencia(u)!;
  return (dentro ? `${Math.ceil(dentro.falta)} s` : u.descansa > 0 ? "💤" : "") + (cola.length ? ` +${cola.length}` : "");
}

/** The hero's button: their face, their level; what they are at and how far the next level is go apart (`haciendo`, `avanceHeroe`), so the button is not replaced each second. */
export function htmlHeroe(o: OpcionHeroe, u: UnidadGuerra): string {
  const dice = `${o.nombre}, nivel ${u.nivel}`;
  return `<button data-a="heroe" data-u="${u.id}"${u.secundario ? ` class="secundario"` : ""} aria-label="${esc(dice)}">${o.cara ? `<img src="${esc(o.cara)}" alt="" />` : `<span>${esc(o.nombre.slice(0, 1))}</span>`}<b>${u.nivel}</b><small data-p="haciendo-${u.id}"></small></button>`;
}

/** How far along to the next level, 0 to 1: drawn round their button without replacing it (working, it grows all the time). */
export const avanceHeroe = (u: UnidadGuerra): string => (siguienteNivel(vivencia(u)!.experiencia)?.k ?? 1).toFixed(2);

/** What they have lived and lack for the next level, in a line. */
export function lineaHeroe(u: UnidadGuerra): string {
  const h = vivencia(u)!;
  return siguienteNivel(h.experiencia) ? `Nivel ${u.nivel} · experiencia ${Math.floor(h.experiencia)} de ${(HEROE.niveles as readonly number[])[u.nivel]}` : `Nivel ${TOPE}: su máximo`;
}

/** Who that one of the side is, in a sentence: by their name, or one of their trade. */
const unoDe = (todos: readonly Alumnos[], u: UnidadGuerra): string => {
  const a = todos.find((x) => x.us.includes(u));
  return a && a.us.length === 1 ? enFrase(a.opcion.nombre) : claseDe(u) === 2 ? "un maestro" : (u.nombre ?? "un residente");
};

/** Each group of the list, in order: who stands out first. */
const GRUPOS: readonly (readonly [string, (u: UnidadGuerra) => boolean])[] = [
  ["Héroe", (u) => !!u.heroe],
  ["Con nombre propio", (u) => !u.heroe && claseDe(u) >= 3],
  ["Maestros", (u) => !u.heroe && claseDe(u) === 2],
  ["Residentes", (u) => !u.heroe && claseDe(u) === 1],
];

/**
 * The trainings of a building (or Nevaeh's), a row for each one of the side, like the board of roles (Berón 2027-01-01: «cada unidad del
 * santuario sería formada desde allí, mostraría en su fila la siguiente formación disponible y el botón de compra»): who
 * they are and what they have asked for, their next one, its button, and the way out of it all. Bought, the row goes on to
 * the one after; left halfway, it is again the next, in its place. Every row is always as tall and its buttons there.
 */
export function htmlFormacion(p: Partida, b: BandoGuerra, heroe: OpcionHeroe | undefined, sitio: number, precio: (c: Precio) => string): string {
  const todos = alumnosDe(p, b, heroe);
  const us = p.unidades.filter((u) => u.bando === b.id);
  const nombre = (id: string) => esc(actividadDe(id, b.tierra)!.nombre);
  const fila = (u: UnidadGuerra): string => {
    const quien = quienCrece(heroe, b, u).nombre;
    const pide = p.pendientes(u);
    const s = p.siguienteFormacion(b, sitio, u);
    const taller = p.edificios.find((e) => e.id === (u.trabaja ?? u.plantilla));
    const ahora = pide.length
      ? `<i>▶ ${nombre(pide[0]!.actividad)}${pide.length > 1 ? ` +${pide.length - 1}` : ""}</i>`
      : taller ? `👷 ${esc(edificioDe(taller.tipo, b.tierra)!.nombre)}` : u.descansa > 0 ? "💤 descansa" : "libre";
    const aprende = vivencia(u)!;
    const que = s && actividadDe(s.actividad.id, b.tierra)!;
    const falta = s && !s.permiso.ok ? s.permiso.motivo : undefined;
    const i = s && falta !== "tope" ? p.instructorDe(b, sitio, p.previsto(u).nivel, u) : undefined;
    const con = i?.suyo ? ` · con ${esc(unoDe(todos, i.suyo))}` : i?.externo ? ` · con ${esc(i.externo.nombre)}, de fuera` : "";
    const sigue = !que || falta === "tope" || falta === "edificio"
      ? `<b>${falta === "tope" ? `Llega al nivel ${TOPE}` : falta === "edificio" ? "Aquí no puede formarse" : pide.length ? "Todas pedidas" : "Hechas en este nivel"}</b><small>${falta === "tope" ? "Nada más que aprender" : falta === "edificio" ? "No sale de su base" : "Al subir de nivel se repiten"}</small>`
      : `<b>${esc(que.nombre)}</b><small>+${coma(trasFormarse(0, que.id, aprende.ritmo))} exp · ${que.s} s${con}</small>`;
    const compra = !que || falta === "tope" || falta === "edificio" ? "—" : falta === "grado" ? `Grado ${que.grado}` : falta === "escondida" ? "Se fue" : precio(p.precioFormarse(u, que.id, sitio));
    return `<div class="gu-tabla-fila" data-fila="${u.id}"><button class="gu-quien" data-ve="${u.id}">${esc(quien)} <small>nivel ${u.nivel} · ${ahora}</small><u style="--k:${avanceHeroe(u)}"></u></button><div class="gu-sigue">${sigue}</div><button class="gu-compra" data-forma="${u.id}" data-en="${sitio}"${s?.permiso.ok ? "" : " disabled"} aria-label="${esc(`${quien}: ${que && !falta ? `comprar ${que.nombre}` : "nada que comprar ahora"}`)}">${compra}</button><button class="gu-deja" data-deja="${u.id}"${pide.length ? "" : " disabled"} aria-label="${esc(`${quien}: dejar las formaciones`)}">✕</button></div>`;
  };
  return `<div class="gu-tabla gu-clases">${GRUPOS.map(([titulo, es]) => {
    const l = us.filter(es).sort((x, y) => x.id - y.id);
    if (!l.length) return "";
    const { van, precio: total } = l.length > 1 ? vanJuntos(p, b, l, sitio) : { van: [], precio: {} };
    return `<h3 class="gu-titulo">${titulo}${l.length > 1 ? ` <em>${l.length}</em><button class="gu-todos" data-forma="${l.map((u) => u.id).join()}" data-en="${sitio}"${van.length ? "" : " disabled"}>${van.length ? `Formar a ${van.length} ${precio(total)}` : "Nadie libre o sin recursos"}</button>` : ""}</h3>${l.map(fila).join("")}`;
  }).join("")}</div>`;
}

/** The bars of those who train now, inside this building (none said: anywhere), if any: those of a trade at the same thing, in one. */
export function formandose(p: Partida, b: BandoGuerra, heroe: OpcionHeroe | undefined, id?: number): readonly { readonly texto: string; readonly falta: number; readonly k: number }[] {
  return alumnosDe(p, b, heroe).flatMap(({ us, opcion }) => {
    const dentro = us.map((u) => vivencia(u)!.dentro).filter((d) => d && (id === undefined || d.edificio === id)).map((d) => d!);
    return [...new Set(dentro.map((d) => d.actividad))].map((que) => {
      const suyos = dentro.filter((d) => d.actividad === que);
      const d = suyos.reduce((x, y) => (y.falta > x.falta ? y : x));
      return { texto: `${esc(opcion.nombre)}${us.length > 1 ? ` (${suyos.length})` : ""} · ${esc(actividadDe(que, b.tierra)!.nombre)}`, falta: d.falta, k: 1 - d.falta / d.total };
    });
  });
}

/** «2 residentes suben al nivel 2» for those without a name, all who did at once. */
export const subenJuntos = (us: readonly UnidadGuerra[], nivel: number): string => {
  const [u] = us;
  return us.length > 1 ? `${us.length} ${varios(u!).toLowerCase()} suben al nivel ${nivel}` : `${u!.nombre ?? `Un ${claseDe(u!) === 2 ? "maestro" : "residente"}`} sube al nivel ${nivel}`;
};
