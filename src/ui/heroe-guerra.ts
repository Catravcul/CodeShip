import { FORMACION, HEROE, formacionDe, humanoHeroe } from "@modules/macrocosmos/data/heroes";
import type { Receta } from "@modules/personajes/domain/receta";
import { actividadDe, edificioDe, guardianesDe, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { PROFESIONES, nombreMaestro } from "@modules/macrocosmos/data/ejercito";
import { siguienteNivel } from "@modules/macrocosmos/domain/heroe";
import { claseDe, manosDe, vivencia, type BandoGuerra, type Partida, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";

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

/** Who that one of the side is: its hero, as chosen; one of its Wendigos, as the man or the woman they are in peace; a guardian or an insignia, by its name; anyone else, by their trade. */
export function quienCrece(heroe: OpcionHeroe | undefined, b: BandoGuerra, u: UnidadGuerra): OpcionHeroe {
  if (u.heroe) return heroe ?? { id: u.heroe.id, nombre: "Tu héroe" };
  const s = santuarioGuerra(b.santuario);
  const i = u.jefe ?? 0;
  if (u.secundario) return { id: u.secundario.id, nombre: s?.jefes?.[i]?.nombre ?? "El Wendigo", cara: `${import.meta.env.BASE_URL}portada/cara-${u.secundario.id}.webp` };
  const c = claseDe(u);
  const suyo = s && (c === 4 ? guardianesDe(s)[i] : c === 3 ? s.insignias[i] : undefined);
  return { id: "", nombre: suyo?.nombre ?? (c === 2 ? nombreMaestro(u.profesion) : PROFESIONES.find((o) => o.id === u.profesion)!.nombre) };
}

/** Several of a trade: «Guerreros», «Maestros hechiceros», «Especialistas en simbiosis». */
const plural = (nombre: string): string => {
  const [quien, ...resto] = nombre.split(/(?= en )/);
  return quien!.split(" ").map((p) => p + (/[aeiouáéó]$/.test(p) ? "s" : "es")).join(" ") + resto.join("");
};

/** Who trains together, asked at once: one alone, or all those of a trade. */
export interface Alumnos {
  readonly clave: string;
  readonly opcion: OpcionHeroe;
  readonly us: readonly UnidadGuerra[];
}
/** Whether it is one with a name of their own (the hero, a Wendigo, a guardian, an insignia), who trains alone. */
export const conNombre = (u: UnidadGuerra): boolean => !!u.heroe || claseDe(u) >= 3;
export const claveAlumno = (u: UnidadGuerra): string => (conNombre(u) ? `u${u.id}` : `${claseDe(u)}-${u.profesion}`);

/** Everyone of the side who may train: its heroes first, then those of more power, then the masters and the rest by their trade. */
export function alumnosDe(p: Partida, b: BandoGuerra, heroe: OpcionHeroe | undefined): readonly Alumnos[] {
  const grupos = new Map<string, UnidadGuerra[]>();
  const orden = (u: UnidadGuerra) => (u.heroe ? 0 : 6 - claseDe(u));
  for (const u of p.unidades.filter((x) => x.bando === b.id).sort((x, y) => orden(x) - orden(y) || (x.jefe ?? 0) - (y.jefe ?? 0) || x.id - y.id)) {
    const k = claveAlumno(u);
    grupos.set(k, [...(grupos.get(k) ?? []), u]);
  }
  return [...grupos].map(([clave, us]) => {
    const o = quienCrece(heroe, b, us[0]!);
    return { clave, us, opcion: us.length > 1 ? { ...o, nombre: plural(o.nombre) } : o };
  });
}

/** Whoever of them would go now: of several, only those with nothing else to do, or training already. */
export const quienesVan = (p: Partida, b: BandoGuerra, us: readonly UnidadGuerra[], edificio: number, actividad: string): readonly UnidadGuerra[] =>
  us.filter((u) => (us.length === 1 || (u.orden.tipo === "quieto" && u.rival === undefined) || u.orden.tipo === "formarse") && p.puedeFormarse(b, edificio, actividad, u).ok);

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
export const avanceHeroe = (u: UnidadGuerra): string => (siguienteNivel(vivencia(u)!.experiencia, vivencia(u)!.tope)?.k ?? 1).toFixed(2);

/** What the hero has lived and lacks, in a line. */
export function lineaHeroe(u: UnidadGuerra): string {
  const h = vivencia(u)!;
  const sig = siguienteNivel(h.experiencia, h.tope);
  return sig ? `Experiencia ${Math.floor(h.experiencia)} de ${(HEROE.niveles as readonly number[])[u.nivel]} · formación ${h.formadas.length} de ${FORMACION.length}` : `Nivel ${h.tope}: su máximo`;
}

function porqueNo(m: string, grado: number): string {
  return { edificio: "Aquí no puede formarse", hecha: "Ya la hizo", grado: `Pide el edificio principal de grado ${grado}`, ocupado: "Ya está pedida", tope: "Ya está en su nivel máximo", libres: "Ahora están ocupados en otra cosa" }[m] ?? m;
}

/** The training that comes after, in order, and the way out of it all. */
function htmlCola(p: Partida, b: BandoGuerra, us: readonly UnidadGuerra[]): string {
  const hs = us.map((u) => vivencia(u)!);
  const cola = us.length > 1 ? [] : hs[0]!.cola.map((c, i) => `${i + 1}. ${esc(actividadDe(c.actividad, b.tierra)!.nombre)} (${esc(edificioDe(p.edificios.find((e) => e.id === c.edificio)?.tipo ?? "", b.tierra)?.nombre ?? "ya no está")})`);
  const dentro = hs.filter((h) => h.dentro || h.cola.length).length;
  const varios = us.length > 1 && dentro ? `<p class="gu-texto gu-cola">${dentro} de ${us.length} ${dentro > 1 ? "se están formando" : "se está formando"}</p>` : "";
  return `${cola.length ? `<p class="gu-texto gu-cola">En cola: ${cola.join(" · ")}</p>` : varios}${dentro ? `<div class="gu-fila"><button data-a="sacar">${us.length > 1 ? "Que dejen" : "Dejar"} de formarse</button></div>` : ""}`;
}

/** To send them to lend a hand here, where there is something to put up or mend. */
export function htmlAyuda(p: Partida, u: UnidadGuerra, o: OpcionHeroe, id: number): string {
  const e = p.blanco(id)?.e;
  const h = vivencia(u);
  if (!e || !h || !p.pideManos(e)) return "";
  if (u.orden.tipo === "obrar" && u.orden.edificio === id) return `<p class="gu-texto">✓ ${esc(o.nombre)} está echando una mano aquí</p>`;
  const deja = h.dentro || h.cola.length || u.orden.tipo === "formarse";
  return `<button class="gu-carta" data-a="ayudar" data-u="${u.id}"${u.descansa > 0 ? " disabled" : ""}><b>Que ayude ${esc(enFrase(o.nombre))} <em>×${String(1 + manosDe(u) / 2).replace(".", ",")} de velocidad</em></b><small>Gana experiencia trabajando${deja ? " · deja su formación" : ""}</small>${u.descansa > 0 ? "<i>⊘ Descansa en casa</i>" : ""}</button>`;
}

/** Whose training a building's sheet shows, to choose: one alone, with their level; those of a trade, with how many they are. */
function htmlQuienes(todos: readonly Alumnos[], elegido: Alumnos): string {
  if (todos.length < 2) return "";
  return `<div class="gu-oficios" role="group" aria-label="Quién se forma">${todos.map((a) => `<button data-alumno="${a.clave}" aria-pressed="${a === elegido}">${esc(a.opcion.nombre)} <b>${a.us.length > 1 ? `×${a.us.length}` : a.us[0]!.nivel}</b></button>`).join("")}</div>`;
}

/** What those chosen (`clave`; none, or gone: the hero) may train at in this building, a card each; what they have done, in one line. */
export function htmlFormacion(p: Partida, b: BandoGuerra, todos: readonly Alumnos[], clave: string | undefined, id: number, tipo: string): string {
  const a = todos.find((x) => x.clave === clave) ?? todos[0];
  const todas = formacionDe(tipo).map((x) => actividadDe(x.id, b.tierra)!);
  if (!a || !todas.length) return "";
  const { us, opcion: o } = a;
  const hs = us.map((u) => vivencia(u)!);
  const uno = us.length === 1;
  const hechas = todas.filter((x) => hs.every((h) => h.formadas.includes(x.id)));
  const ocupada = uno && (!!hs[0]!.dentro || hs[0]!.cola.length > 0 || us[0]!.orden.tipo === "formarse" || us[0]!.descansa > 0);
  const cartas = todas.filter((x) => !hechas.includes(x) && !hs.every((h) => h.dentro?.actividad === x.id)).map((x) => {
    const van = quienesVan(p, b, us, id, x.id).length;
    // Nobody goes: why not the first of those who lack it; able, they are busy.
    const r = van ? undefined : us.filter((u) => !vivencia(u)!.formadas.includes(x.id)).map((u) => p.puedeFormarse(b, id, x.id, u))[0];
    const no = van ? "" : porqueNo(r && !r.ok ? r.motivo : "libres", x.grado ?? 1);
    return `<button class="gu-carta" data-forma="${x.id}"${van ? "" : " disabled"}><b>${esc(x.nombre)} <em>+${coma(x.da * hs[0]!.ritmo)} de experiencia</em></b><small>${esc(x.hace)} · ${x.s} s dentro${uno ? (ocupada && van ? " · irá a la cola" : "") : van ? ` · ${van === 1 ? "va 1" : `van ${van}`} de ${us.length}` : ""}</small>${no ? `<i>⊘ ${esc(no)}</i>` : ""}</button>`;
  });
  const niveles = uno ? "" : `<p class="gu-texto">${[...new Set(us.map((u) => u.nivel))].sort().map((n) => `${us.filter((u) => u.nivel === n).length} en el nivel ${n}`).join(" · ")}. Suben hasta el ${hs[0]!.tope}</p>`;
  return `<h3 class="gu-titulo">Formación ${esc(uno && conNombre(us[0]!) ? deQuien(o.nombre) : `de ${uno ? "tu" : "tus"} ${o.nombre.toLowerCase()}`)} <em>${hechas.length} de ${todas.length}</em></h3>${htmlQuienes(todos, a)}${niveles}${hechas.length ? `<p class="gu-texto gu-hechas">✓ ${hechas.map((x) => esc(x.nombre)).join(" · ")}</p>` : ""}${htmlCola(p, b, us)}${cartas.join("")}`;
}

/** The bars of those who train inside this building now, if any: those of a trade at the same thing, in one. */
export function formandose(p: Partida, b: BandoGuerra, heroe: OpcionHeroe | undefined, id: number): readonly { readonly texto: string; readonly k: number }[] {
  return alumnosDe(p, b, heroe).flatMap(({ us, opcion }) => {
    const dentro = us.map((u) => vivencia(u)!.dentro).filter((d) => d?.edificio === id).map((d) => d!);
    return [...new Set(dentro.map((d) => d.actividad))].map((que) => {
      const suyos = dentro.filter((d) => d.actividad === que);
      const d = suyos.reduce((x, y) => (y.falta > x.falta ? y : x));
      return { texto: `${esc(opcion.nombre)}${us.length > 1 ? ` (${suyos.length})` : ""} · ${esc(actividadDe(que, b.tierra)!.nombre)}: faltan ${Math.ceil(d.falta)} s`, k: 1 - d.falta / d.total };
    });
  });
}

/** «2 guerreros suben al nivel 2» for those without a name, all who did at once. */
export const subenJuntos = (us: readonly UnidadGuerra[], nivel: number): string => {
  const { profesion } = us[0]!;
  const n = claseDe(us[0]!) === 2 ? nombreMaestro(profesion) : PROFESIONES.find((o) => o.id === profesion)!.nombre;
  return us.length > 1 ? `${us.length} ${plural(n).toLowerCase()} suben al nivel ${nivel}` : `Un ${n.toLowerCase()} sube al nivel ${nivel}`;
};
