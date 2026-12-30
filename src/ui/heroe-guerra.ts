import { FORMACION, HEROE, formacionDe, humanoHeroe } from "@modules/macrocosmos/data/heroes";
import type { Receta } from "@modules/personajes/domain/receta";
import { actividadDe, edificioDe, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { siguienteNivel } from "@modules/macrocosmos/domain/heroe";
import { manosDe, vivencia, type BandoGuerra, type Partida, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";

/**
 * THE HERO ON THE WAR'S SCREENS (docs/design/macrocosmos.md §7.3): whom one may choose (guerras.ts), and in the match their
 * button, what their level lacks and each building's training (guerra-hud.ts). The Wendigos, secondary heroes, the same.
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
const deQuien = (n: string): string => `de ${enFrase(n)}`.replace(/^de el /, "del ");

/** One of the sanctuaries' humans, as an option. */
export const opcionHeroe = (id: string): OpcionHeroe | undefined => {
  const h = humanoHeroe(id);
  return h && { id, nombre: h.nombre, cara: `${import.meta.env.BASE_URL}portada/cara-${id}.webp` };
};

/** Who that one of the side is: its hero, as chosen, or one of its Wendigos, as the man or the woman they are in peace. */
export function quienCrece(heroe: OpcionHeroe | undefined, b: BandoGuerra, u: UnidadGuerra): OpcionHeroe {
  if (!u.secundario) return heroe ?? { id: u.heroe?.id ?? "", nombre: "Tu héroe" };
  const j = santuarioGuerra(b.santuario)?.jefes?.[u.jefe ?? 0];
  return { id: u.secundario.id, nombre: j?.nombre ?? "El Wendigo", cara: `${import.meta.env.BASE_URL}portada/cara-${u.secundario.id}.webp` };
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
export const avanceHeroe = (u: UnidadGuerra): string => (siguienteNivel(vivencia(u)!.experiencia, vivencia(u)!.tope)?.k ?? 1).toFixed(2);

/** What the hero has lived and lacks, in a line. */
export function lineaHeroe(u: UnidadGuerra): string {
  const h = vivencia(u)!;
  const sig = siguienteNivel(h.experiencia, h.tope);
  return sig ? `Experiencia ${Math.floor(h.experiencia)} de ${(HEROE.niveles as readonly number[])[u.nivel]} · formación ${h.formadas.length} de ${FORMACION.length}` : `Nivel ${h.tope}: su máximo`;
}

function porqueNo(m: string, grado: number): string {
  return { edificio: "Aquí no puede formarse", hecha: "Ya la hizo", grado: `Pide el edificio principal de grado ${grado}`, ocupado: "Ya está pedida" }[m] ?? m;
}

/** The training that comes after, in order, and the way out of it all. */
function htmlCola(p: Partida, b: BandoGuerra, h: NonNullable<ReturnType<typeof vivencia>>): string {
  const cola = h.cola.map((c, i) => `${i + 1}. ${esc(actividadDe(c.actividad, b.tierra)!.nombre)} (${esc(edificioDe(p.edificios.find((e) => e.id === c.edificio)?.tipo ?? "", b.tierra)?.nombre ?? "ya no está")})`);
  return `${cola.length ? `<p class="gu-texto gu-cola">En cola: ${cola.join(" · ")}</p>` : ""}${h.dentro || cola.length ? `<div class="gu-fila"><button data-a="sacar">Dejar de formarse</button></div>` : ""}`;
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

/** Whose training a building's sheet shows: the hero's, or one of the Wendigos', to choose. */
export function htmlQuienes(quienes: readonly (readonly [UnidadGuerra, OpcionHeroe])[], elegido: UnidadGuerra): string {
  if (quienes.length < 2) return "";
  return `<div class="gu-oficios" role="group" aria-label="Quién se forma">${quienes.map(([u, o]) => `<button data-alumno="${u.id}" aria-pressed="${u === elegido}">${esc(o.nombre)} <b>${u.nivel}</b></button>`).join("")}</div>`;
}

/** What the hero, or that Wendigo, may train at in this building, a card each; what they have done, in one line. `quienes`: the choice of whom (`htmlQuienes`). */
export function htmlFormacion(p: Partida, b: BandoGuerra, u: UnidadGuerra, o: OpcionHeroe, id: number, tipo: string, quienes = ""): string {
  const h = vivencia(u);
  const todas = formacionDe(tipo).map((a) => actividadDe(a.id, b.tierra)!);
  if (!h || !todas.length) return "";
  const hechas = todas.filter((a) => h.formadas.includes(a.id));
  const ocupada = !!h.dentro || h.cola.length > 0 || u.orden.tipo === "formarse" || u.descansa > 0;
  const cartas = todas.filter((a) => !hechas.includes(a) && h.dentro?.actividad !== a.id).map((a) => {
    const r = p.puedeFormarse(b, id, a.id, u);
    return `<button class="gu-carta" data-forma="${a.id}"${r.ok ? "" : " disabled"}><b>${esc(a.nombre)} <em>+${a.da} de experiencia</em></b><small>${esc(a.hace)} · ${a.s} s dentro${ocupada && r.ok ? " · irá a la cola" : ""}</small>${r.ok ? "" : `<i>⊘ ${esc(porqueNo(r.motivo, a.grado ?? 1))}</i>`}</button>`;
  });
  return `<h3 class="gu-titulo">Formación ${esc(deQuien(o.nombre))} <em>${hechas.length} de ${todas.length}</em></h3>${quienes}${hechas.length ? `<p class="gu-texto gu-hechas">✓ ${hechas.map((a) => esc(a.nombre)).join(" · ")}</p>` : ""}${htmlCola(p, b, h)}${cartas.join("")}`;
}

/** The bars of those who train inside this building now, if any. */
export function formandose(p: Partida, b: BandoGuerra, heroe: OpcionHeroe | undefined, id: number): readonly { readonly texto: string; readonly k: number }[] {
  return p.crecientes(b).flatMap((u) => {
    const d = vivencia(u)!.dentro;
    return d?.edificio === id ? [{ texto: `${esc(quienCrece(heroe, b, u).nombre)} · ${esc(actividadDe(d.actividad, b.tierra)!.nombre)}: faltan ${Math.ceil(d.falta)} s`, k: 1 - d.falta / d.total }] : [];
  });
}
