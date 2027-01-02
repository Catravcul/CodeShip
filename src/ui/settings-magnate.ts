import { MAGNATE_CORTO } from "@modules/magia/data/hechizos";
import { ANIMALS_PER_PERSON, DEFAULT_SETTINGS, INSECTS_PER_PERSON } from "@modules/settings/domain/settings";
import { DETALLES_MUNDO, type DetalleMundo } from "@modules/settings/domain/detalle";
import { fullscreenRowHtml, toggleFullscreen } from "./pantalla-completa";

/**
 * THE GRIMORIO MAGNATE ON THE START SCREEN (T45; Berón 2026-12-09, D35: «actívame el grimorio magnate… lo puedes crear
 * como un ajuste de la página portada»): its switch, kept in the general settings' key (`codeship.ajustes`,
 * `GameSettings.grimorioMagnate`) without loading the game's settings store. A kept game's settings never change it
 * (`withMagnate`, used by boot.ts before a game reads them).
 */
const KEY = "codeship.ajustes";

function read(): Record<string, unknown> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Is the grimorio magnate on? */
export function magnateOn(): boolean {
  return read().grimorioMagnate === true;
}

/** Switch it on or off (kept in this browser). */
export function setMagnate(on: boolean): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), grimorioMagnate: on }));
  } catch {
    /* private mode: nothing kept */
  }
}

/** H4: the start screen's «Fondo iluminado» (the S2 seabed lit for checking it); same key as the magnate. */
export const FONDO_ILUMINADO_TEXT = "Santuario 2: el fondo marino se ve con luz plena, sin la oscuridad real de la fosa, para revisarlo";

export function fondoOn(): boolean {
  return read().fondoIluminado === true;
}

export function setFondo(on: boolean): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), fondoIluminado: on }));
  } catch {
    /* private mode: nothing kept */
  }
}

/** Berón 2026-12-17: «misiones-libres en modo "on"»: the story missions in any order (every luminous point at once). */
export const MISIONES_LIBRES_TEXT = "Las misiones de historia (la iniciación del santuario 1, el microcosmos, el ring) sin orden: todos sus puntos luminosos a la vez, para probar o resolver cualquiera";

export function libresOn(): boolean {
  return read().misionesLibres === true;
}

/** Berón 2026-12-27: «agrega una setting para realizar la separación o no»; on unless he turned it off. */
export const INTERIORES_UNIDOS_TEXT = "Sí: los interiores de los edificios se dibujan siempre, también desde fuera. No: más ligero; en la Sabana cada interior es una escena aparte, tras su puerta, y en el polo del dragón y el Terreno Polar solo se dibuja el del edificio en el que estás";

/** Berón 2027-01-02: «colocar las sombras como una setting general»; on unless he turned them off. */
export const SOMBRAS_TEXT = "Mundo abierto: las sombras pintadas de los árboles, las nubes, el relieve y las islas. Alivia sobre todo la Sabana. Se aplica al volver a cargar el juego";
export function sombrasOn(): boolean {
  return read().sombras !== false;
}
/** And what does lighten the open world: how much is drawn at once (settings/domain/detalle.ts). */
export const DETALLE_TEXT = "Mundo abierto: cuántas personas se dibujan enteras a la vez (lo que más pesa) y hasta dónde tienen detalle las plantas. Si va lento, Ligero. Se aplica al volver a cargar el juego";
export const DETALLE_NOMBRE: Readonly<Record<DetalleMundo, string>> = { ligero: "Ligero", normal: "Normal", alto: "Alto" };

export function unidosOn(): boolean {
  return read().interioresUnidos !== false;
}

export function setLibres(on: boolean): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), misionesLibres: on }));
  } catch {
    /* private mode: nothing kept */
  }
}

/**
 * The start screen's settings that a kept game does not change (they are the start screen's: D35 and Berón
 * 2026-12-17, «revisa si hay otra que se deba agregar»): the switches, the open world's detail, and how many animals and giant insects
 * live per person (asked before a sanctuary is built, so a small phone can ask for fewer).
 */
export const PORTADA_KEYS = ["grimorioMagnate", "fondoIluminado", "misionesLibres", "interioresUnidos", "sombras", "detalleMundo", "animalsPerPerson", "insectsPerPerson"] as const;

/** A kept game's settings (JSON) with the start screen's (PORTADA_KEYS) as they are now. */
export function withMagnate(ajustes: string): string {
  try {
    const o = JSON.parse(ajustes) as unknown;
    if (!o || typeof o !== "object" || Array.isArray(o)) return ajustes;
    const now = read();
    const keep: Record<string, unknown> = {
      grimorioMagnate: magnateOn(),
      fondoIluminado: fondoOn(),
      misionesLibres: libresOn(),
      interioresUnidos: unidosOn(),
      sombras: sombrasOn(),
    };
    for (const k of ["detalleMundo", "animalsPerPerson", "insectsPerPerson"] as const) if (typeof now[k] === "string") keep[k] = now[k];
    return JSON.stringify({ ...(o as Record<string, unknown>), ...keep });
  } catch {
    return ajustes;
  }
}

function write(key: string, v: unknown): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [key]: v }));
  } catch {
    /* private mode: nothing kept */
  }
}

function pick<T extends string>(key: string, all: readonly T[], def: T): T {
  const v = read()[key];
  return all.includes(v as T) ? (v as T) : def;
}

const sw = (attr: string, on: boolean, label: string, help: string) =>
  `<button class="ss-magnate" data-${attr} role="switch" aria-checked="${on}" aria-label="${label}: ${on ? "sí" : "no"}"><span><b>${label}</b><small>${help}</small></span><em class="${on ? "" : "off"}">${on ? "Sí" : "No"}</em></button>`;
const cycle = (attr: string, value: string, label: string, help: string) =>
  `<button class="ss-magnate" data-${attr} aria-label="${label}: ${value}"><span><b>${label}</b><small>${help}</small></span><em>${value}</em></button>`;

/** The start screen's settings (the gear): every row a 52 px button, like the general settings. */
export function portadaRowsHtml(): string {
  return [
    `<h2 class="ss-saves-title">Ajustes</h2><p class="ss-saves-help">Se guardan en este navegador y valen para cualquier partida.</p>`,
    fullscreenRowHtml("ss-magnate"),
    sw("magnate", magnateOn(), "Grimorio magnate", MAGNATE_CORTO),
    sw("fondo", fondoOn(), "Fondo iluminado", FONDO_ILUMINADO_TEXT),
    sw("libres", libresOn(), "Misiones libres", MISIONES_LIBRES_TEXT),
    sw("unidos", unidosOn(), "Interiores unidos", INTERIORES_UNIDOS_TEXT),
    cycle("detalle", DETALLE_NOMBRE[pick("detalleMundo", DETALLES_MUNDO, DEFAULT_SETTINGS.detalleMundo)], "Detalle del mundo", DETALLE_TEXT),
    sw("sombras", sombrasOn(), "Sombras", SOMBRAS_TEXT),
    cycle(
      "animales",
      pick("animalsPerPerson", ANIMALS_PER_PERSON, DEFAULT_SETTINGS.animalsPerPerson),
      "Animales por persona",
      "Todos los santuarios: cuántos animales viven por cada persona (Cold Sanctuary pone 3). Menos animales, menos trabajo para un móvil pequeño",
    ),
    cycle(
      "insectos",
      pick("insectsPerPerson", INSECTS_PER_PERSON, DEFAULT_SETTINGS.insectsPerPerson),
      "Insectos gigantes por persona",
      "Santuario 3: cuántos insectos gigantes viven en la pirámide por cada persona. Menos insectos, menos trabajo para el móvil",
    ),
  ].join("");
}

const next = <T>(all: readonly T[], v: T): T => all[(all.indexOf(v) + 1) % all.length]!;

/**
 * A tap in the start screen's settings: changes the row tapped. Resolves to the attribute of the row changed (to
 * draw them again and give it the focus back), or undefined when the tap was not on a row.
 */
export async function portadaClick(t: HTMLElement): Promise<string | undefined> {
  const b = t.closest<HTMLElement>("button");
  if (!b) return undefined;
  const d = b.dataset;
  if (d.fs !== undefined) {
    await toggleFullscreen();
    return "fs";
  }
  if (d.magnate !== undefined) return (setMagnate(!magnateOn()), "magnate");
  if (d.fondo !== undefined) return (setFondo(!fondoOn()), "fondo");
  if (d.libres !== undefined) return (setLibres(!libresOn()), "libres");
  if (d.unidos !== undefined) return (write("interioresUnidos", !unidosOn()), "unidos");
  if (d.sombras !== undefined) return (write("sombras", !sombrasOn()), "sombras");
  if (d.detalle !== undefined) return (write("detalleMundo", next(DETALLES_MUNDO, pick("detalleMundo", DETALLES_MUNDO, DEFAULT_SETTINGS.detalleMundo))), "detalle");
  if (d.animales !== undefined)
    return (write("animalsPerPerson", next(ANIMALS_PER_PERSON, pick("animalsPerPerson", ANIMALS_PER_PERSON, DEFAULT_SETTINGS.animalsPerPerson))), "animales");
  if (d.insectos !== undefined)
    return (write("insectsPerPerson", next(INSECTS_PER_PERSON, pick("insectsPerPerson", INSECTS_PER_PERSON, DEFAULT_SETTINGS.insectsPerPerson))), "insectos");
  return undefined;
}
