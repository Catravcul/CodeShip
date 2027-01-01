import { HEROE, NEVAEH, formacionDe, humanoHeroe } from "@modules/macrocosmos/data/heroes";
import { EXTERNO } from "@modules/macrocosmos/data/externos";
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
  return { id: "", nombre: suyo?.nombre ?? (c === 2 ? "Maestro" : (u.nombre ?? "Residente")) };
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

/** Whoever of them would go now: of several, only those with nothing else to do, or training already, and as many as can be paid for. */
export const quienesVan = (p: Partida, b: BandoGuerra, us: readonly UnidadGuerra[], edificio: number, actividad: string): readonly UnidadGuerra[] => {
  const quedan = { ...b.recursos };
  const gasta = (c: Precio) => GASTABLES.every((k) => quedan[k] >= (c[k] ?? 0)) && (GASTABLES.forEach((k) => (quedan[k] -= c[k] ?? 0)), true);
  return us.filter((u) => (us.length === 1 || (u.orden.tipo === "quieto" && u.rival === undefined) || u.orden.tipo === "formarse") && p.puedeFormarse(b, edificio, actividad, u).ok && gasta(p.precioFormarse(u, actividad, edificio)));
};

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

function porqueNo(m: string, grado: number): string {
  if ((GASTABLES as readonly string[]).includes(m)) return `Falta ${{ energia: "energía", biomasa: "biomasa", materiaTecnica: "materia técnica", alimentos: "comida" }[m]}`;
  return { escondida: "Nevaeh ya no está a la vista", edificio: "Aquí no puede formarse", hecha: "Ya la hizo en este nivel", grado: `Pide el edificio principal de grado ${grado}`, ocupado: "Ya está pedida", tope: "Ya está en su nivel máximo", libres: "Ocupados en otra cosa" }[m] ?? m;
}

/** Who that one of the side is, in a sentence: by their name, or one of their trade. */
const unoDe = (todos: readonly Alumnos[], u: UnidadGuerra): string => {
  const a = todos.find((x) => x.us.includes(u));
  return a && a.us.length === 1 ? enFrase(a.opcion.nombre) : claseDe(u) === 2 ? "un maestro" : (u.nombre ?? "un residente");
};
/** Whoever gives a training under way. */
const maestroDe = (p: Partida, b: BandoGuerra, todos: readonly Alumnos[], m: number | string): string => {
  if (typeof m === "string") return m === NEVAEH.id ? NEVAEH.nombre : EXTERNO.nombre;
  const u = p.unidades.find((x) => x.id === m && x.bando === b.id);
  return u ? unoDe(todos, u) : "";
};

/** Who would teach in that building the one of them of least level who can still learn: one of the side's own of more level, or whom to hire, with what it does to the price. */
function quienEnsena(p: Partida, b: BandoGuerra, todos: readonly Alumnos[], us: readonly UnidadGuerra[], id: number): string {
  const [u] = us.filter((x) => x.nivel < TOPE).sort((x, y) => x.nivel - y.nivel);
  const i = u && p.instructorDe(b, id, u.nivel, u);
  if (!i || i.nevaeh) return "";
  const texto = i.suyo
    ? `Da la clase ${esc(unoDe(todos, i.suyo))}, de nivel ${i.suyo.nivel}`
    : `Nadie libre aquí tiene más nivel: se contrata a <b>${esc(i.externo.nombre)}</b> (nivel infinito), ya incluido en el precio`;
  return `<p class="gu-texto">🎓 ${texto}</p>`;
}

/** What they are at and the training that comes after, in order, and the way out of it all: always there, so what is under it does not move. */
function htmlCola(p: Partida, b: BandoGuerra, todos: readonly Alumnos[], us: readonly UnidadGuerra[]): string {
  const hs = us.map((u) => vivencia(u)!);
  const nombre = (id: string) => esc(actividadDe(id, b.tierra)!.nombre);
  const yendo = us.filter((u, i) => hs[i]!.dentro || hs[i]!.cola.length || u.orden.tipo === "formarse");
  const cola = us.length > 1 ? [] : hs[0]!.cola.map((c, i) => `${i + 1}. ${nombre(c.actividad)} (${esc(c.edificio === p.nevaeh.id ? NEVAEH.nombre : edificioDe(p.edificios.find((e) => e.id === c.edificio)?.tipo ?? "", b.tierra)?.nombre ?? "ya no está")})`);
  const { orden } = us[0]!;
  const ahora = us.length > 1 ? `${yendo.length} de ${us.length} ${yendo.length > 1 ? "se están formando" : "se está formando"}` : hs[0]!.dentro ? `Dentro: ${nombre(hs[0]!.dentro.actividad)}, con ${esc(maestroDe(p, b, todos, hs[0]!.dentro.maestro))}` : orden.tipo === "formarse" ? `De camino: ${nombre(orden.actividad)}` : "";
  const texto = yendo.length ? [ahora, cola.length ? `En cola: ${cola.join(" · ")}` : ""].filter(Boolean).join(" · ") : "Ahora no se forma nadie: elige una formación";
  return `<div class="gu-cola"><p>${texto}</p><button data-a="sacar"${yendo.length ? "" : " disabled"}>Dejarlo</button></div>`;
}

/** Whose training a building's sheet shows, to choose: one alone, with their level; those of a trade, with how many they are. */
function htmlQuienes(todos: readonly Alumnos[], elegido: Alumnos): string {
  if (todos.length < 2) return "";
  return `<div class="gu-oficios" role="group" aria-label="Quién se forma">${todos.map((a) => `<button data-alumno="${a.clave}" aria-pressed="${a === elegido}">${esc(a.opcion.nombre)} <b>${a.us.length > 1 ? `×${a.us.length}` : a.us[0]!.nivel}</b></button>`).join("")}</div>`;
}

/** What those chosen (`clave`; none, or gone: the hero) may train at in those places, a card each, under the name of each place. */
export function htmlFormacion(p: Partida, b: BandoGuerra, todos: readonly Alumnos[], clave: string | undefined, sitios: readonly { readonly id: number; readonly tipo: string; readonly nombre?: string }[], precio: (c: Precio) => string): string {
  const a = todos.find((x) => x.clave === clave) ?? todos[0];
  const lista = sitios.map((s) => ({ ...s, dan: formacionDe(s.tipo).map((x) => actividadDe(x.id, b.tierra)!) }));
  const todas = lista.flatMap((s) => s.dan);
  if (!a || !todas.length) return "";
  const { us, opcion: o } = a;
  const hs = us.map((u) => vivencia(u)!);
  const uno = us.length === 1;
  const hecha = (x: { readonly id: string }) => hs.every((h) => h.formadas.includes(x.id));
  const ocupada = uno && (!!hs[0]!.dentro || hs[0]!.cola.length > 0 || us[0]!.orden.tipo === "formarse" || us[0]!.descansa > 0);
  const da = (que: string) => trasFormarse(0, que, hs[0]!.ritmo);
  // What it asks of each: of several of different levels, from the least to the most.
  const precios = (que: string, id: number) => {
    const cs = us.filter((u) => u.nivel < TOPE).map((u) => p.precioFormarse(u, que, id)).sort((x, y) => x.energia! - y.energia!);
    const [menos, mas] = [cs[0], cs.at(-1)];
    return menos && mas ? `${precio(menos)}${mas.energia! > menos.energia! ? ` a ${precio(mas)}` : ""}` : "";
  };
  // Every one of them, done or not, always in its place.
  const carta = (id: number) => (x: (typeof todas)[number]) => {
    const van = quienesVan(p, b, us, id, x.id).length;
    // Nobody goes: why not the first of those who lack it; able, they are busy.
    const r = van ? undefined : us.filter((u) => !vivencia(u)!.formadas.includes(x.id)).map((u) => p.puedeFormarse(b, id, x.id, u))[0];
    const motivo = r && !r.ok ? r.motivo : "libres";
    const no = van ? "" : porqueNo(motivo, x.grado ?? 1);
    // How it stands goes beside its price, on a line that is always there; only what takes long to change, under it.
    const va = hecha(x) ? "✓ Hecha en este nivel" : hs.every((h) => h.dentro?.actividad === x.id) ? "Dentro" : van ? (uno ? (ocupada ? "Irá a la cola" : "") : `${van === 1 ? "Va 1" : `Van ${van}`} de ${us.length}`) : "";
    const corto = !va && no && ((GASTABLES as readonly string[]).includes(motivo) || ["libres", "ocupado", "hecha"].includes(motivo));
    return `<button class="gu-carta${hecha(x) ? " hecha" : ""}" data-forma="${x.id}" data-en="${id}"${van && !hecha(x) ? "" : " disabled"}><b>${esc(x.nombre)} <em>+${coma(da(x.id))} de experiencia</em></b><small>${esc(x.hace)} · ${x.s} s dentro</small><span class="gu-pie">${precios(x.id, id)}${uno ? "" : " cada uno"}${va ? `<i class="gu-va">${va}</i>` : corto ? `<i>⊘ ${esc(no)}</i>` : ""}</span>${no && !corto && !va ? `<i>⊘ ${esc(no)}</i>` : ""}</button>`;
  };
  const niveles = uno ? `<p class="gu-texto">${lineaHeroe(us[0]!)}</p>` : `<p class="gu-texto gu-niveles">${[...new Set(us.map((u) => u.nivel))].sort().map((n) => `${us.filter((u) => u.nivel === n).length} en el nivel ${n}`).join(" · ")}</p>`;
  return `<h3 class="gu-titulo">Formación ${esc(uno && (conNombre(us[0]!) || us[0]!.nombre) ? deQuien(o.nombre) : `de ${uno ? "tu" : "tus"} ${o.nombre.toLowerCase()}`)} <em>${todas.filter(hecha).length} de ${todas.length}</em></h3>${htmlQuienes(todos, a)}${niveles}${htmlCola(p, b, todos, us)}${lista.map((s) => `${s.nombre ? `<h3 class="gu-titulo">${esc(s.nombre)}</h3>` : ""}${quienEnsena(p, b, todos, us, s.id)}${s.dan.map(carta(s.id)).join("")}`).join("")}`;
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
