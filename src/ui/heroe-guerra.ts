import { FORMACION, HEROE, formacionDe, humanoHeroe } from "@modules/macrocosmos/data/heroes";
import type { Receta } from "@modules/personajes/domain/receta";
import { actividadDe, edificioDe } from "@modules/macrocosmos/data/santuarios-guerra";
import { siguienteNivel } from "@modules/macrocosmos/domain/heroe";
import { manosDe, type BandoGuerra, type Partida, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";

/**
 * THE HERO ON THE WAR'S SCREENS (docs/design/macrocosmos.md §7.3): whom one may choose (guerras.ts), and in the match their
 * button, what their level lacks and each building's training (guerra-hud.ts).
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

/** One of the sanctuaries' humans, as an option. */
export const opcionHeroe = (id: string): OpcionHeroe | undefined => {
  const h = humanoHeroe(id);
  return h && { id, nombre: h.nombre, cara: `${import.meta.env.BASE_URL}portada/cara-${id}.webp` };
};

/** What the hero is at when not on the field: the seconds left inside a building, or resting. */
export const haciendo = (u: UnidadGuerra): string => (u.heroe!.dentro ? `${Math.ceil(u.heroe!.dentro.falta)} s` : u.descansa > 0 ? "💤" : "") + (u.heroe!.cola.length ? ` +${u.heroe!.cola.length}` : "");

/** The hero's button: their face, their level; what they are at and how far the next level is go apart (`haciendo`, `avanceHeroe`), so the button is not replaced each second. */
export function htmlHeroe(o: OpcionHeroe, u: UnidadGuerra): string {
  const dice = `${o.nombre}, nivel ${u.nivel}`;
  return `<button data-a="heroe" aria-label="${esc(dice)}">${o.cara ? `<img src="${esc(o.cara)}" alt="" />` : `<span>${esc(o.nombre.slice(0, 1))}</span>`}<b>${u.nivel}</b><small data-p="haciendo"></small></button>`;
}

/** How far along to the next level, 0 to 1: drawn round their button without replacing it (working, it grows all the time). */
export const avanceHeroe = (u: UnidadGuerra): string => (siguienteNivel(u.heroe!.experiencia)?.k ?? 1).toFixed(2);

/** What the hero has lived and lacks, in a line. */
export function lineaHeroe(u: UnidadGuerra): string {
  const h = u.heroe!;
  const sig = siguienteNivel(h.experiencia);
  return sig ? `Experiencia ${Math.floor(h.experiencia)} de ${(HEROE.niveles as readonly number[])[u.nivel]} · formación ${h.formadas.length} de ${FORMACION.length}` : "Nivel máximo";
}

function porqueNo(m: string, grado: number): string {
  return { edificio: "Aquí no puede formarse", hecha: "Ya la hizo", grado: `Pide el edificio principal de grado ${grado}`, ocupado: "Ya está pedida" }[m] ?? m;
}

/** The training that comes after, in order, and the way out of it all. */
function htmlCola(p: Partida, b: BandoGuerra, h: NonNullable<UnidadGuerra["heroe"]>): string {
  const cola = h.cola.map((c, i) => `${i + 1}. ${esc(actividadDe(c.actividad, b.santuario)!.nombre)} (${esc(edificioDe(p.edificios.find((e) => e.id === c.edificio)?.tipo ?? "", b.santuario)?.nombre ?? "ya no está")})`);
  return `${cola.length ? `<p class="gu-texto gu-cola">En cola: ${cola.join(" · ")}</p>` : ""}${h.dentro || cola.length ? `<div class="gu-fila"><button data-a="sacar">Dejar de formarse</button></div>` : ""}`;
}

/** To send them to lend a hand here, where there is something to put up or mend. */
export function htmlAyuda(p: Partida, b: BandoGuerra, o: OpcionHeroe, id: number): string {
  const e = p.blanco(id)?.e;
  const u = p.heroeDe(b);
  if (!e || !u?.heroe || !p.pideManos(e)) return "";
  if (u.orden.tipo === "obrar" && u.orden.edificio === id) return `<p class="gu-texto">✓ ${esc(o.nombre)} está echando una mano aquí</p>`;
  const deja = u.heroe.dentro || u.heroe.cola.length || u.orden.tipo === "formarse";
  return `<button class="gu-carta" data-a="ayudar"${u.descansa > 0 ? " disabled" : ""}><b>Que ayude ${esc(o.nombre)} <em>×${String(1 + manosDe(u) / 2).replace(".", ",")} de velocidad</em></b><small>Gana experiencia trabajando${deja ? " · deja su formación" : ""}</small>${u.descansa > 0 ? "<i>⊘ Descansa en casa</i>" : ""}</button>`;
}

/** What the hero may train at in this building, a card each; what they have done, in one line. */
export function htmlFormacion(p: Partida, b: BandoGuerra, o: OpcionHeroe, id: number, tipo: string): string {
  const h = p.heroeDe(b)?.heroe;
  const todas = formacionDe(tipo).map((a) => actividadDe(a.id, b.santuario)!);
  if (!h || !todas.length) return "";
  const hechas = todas.filter((a) => h.formadas.includes(a.id));
  const ocupada = !!h.dentro || h.cola.length > 0 || p.heroeDe(b)!.orden.tipo === "formarse" || p.heroeDe(b)!.descansa > 0;
  const cartas = todas.filter((a) => !hechas.includes(a) && h.dentro?.actividad !== a.id).map((a) => {
    const r = p.puedeFormarse(b, id, a.id);
    return `<button class="gu-carta" data-forma="${a.id}"${r.ok ? "" : " disabled"}><b>${esc(a.nombre)} <em>+${a.da} de experiencia</em></b><small>${esc(a.hace)} · ${a.s} s dentro${ocupada && r.ok ? " · irá a la cola" : ""}</small>${r.ok ? "" : `<i>⊘ ${esc(porqueNo(r.motivo, a.grado ?? 1))}</i>`}</button>`;
  });
  return `<h3 class="gu-titulo">Formación de ${esc(o.nombre)} <em>${hechas.length} de ${todas.length}</em></h3>${hechas.length ? `<p class="gu-texto gu-hechas">✓ ${hechas.map((a) => esc(a.nombre)).join(" · ")}</p>` : ""}${htmlCola(p, b, h)}${cartas.join("")}`;
}

/** The bar of what the hero does inside this building now, if it is here. */
export function formandose(p: Partida, b: BandoGuerra, id: number): { readonly texto: string; readonly k: number } | undefined {
  const d = p.heroeDe(b)?.heroe?.dentro;
  return d?.edificio === id ? { texto: `${esc(actividadDe(d.actividad, b.santuario)!.nombre)}: faltan ${Math.ceil(d.falta)} s`, k: 1 - d.falta / d.total } : undefined;
}
