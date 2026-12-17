import { MAGNATE_CORTO } from "@modules/magia/data/hechizos";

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
export const MISIONES_LIBRES_TEXT = "Las misiones de historia (la iniciación del glaciar, el microcosmos, el ring) sin orden: todos sus puntos luminosos a la vez, para probar o resolver cualquiera";

export function libresOn(): boolean {
  return read().misionesLibres === true;
}

export function setLibres(on: boolean): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), misionesLibres: on }));
  } catch {
    /* private mode: nothing kept */
  }
}

/** A kept game's settings (JSON) with the start screen's switches (grimorio magnate, fondo iluminado) as they are now. */
export function withMagnate(ajustes: string): string {
  try {
    const o = JSON.parse(ajustes) as unknown;
    if (!o || typeof o !== "object" || Array.isArray(o)) return ajustes;
    return JSON.stringify({ ...(o as Record<string, unknown>), grimorioMagnate: magnateOn(), fondoIluminado: fondoOn(), misionesLibres: libresOn() });
  } catch {
    return ajustes;
  }
}

/** The switch's row on the start screen (a button with role switch, 44 px). */
export function magnateRowHtml(): string {
  const on = magnateOn();
  return `<button class="ss-magnate" data-magnate role="switch" aria-checked="${on}" aria-label="Grimorio magnate: ${on ? "sí" : "no"}"><span><b>Grimorio magnate</b><small>${MAGNATE_CORTO}</small></span><em class="${on ? "" : "off"}">${on ? "Sí" : "No"}</em></button>${fondoRowHtml()}`;
}

function fondoRowHtml(): string {
  const on = fondoOn();
  return `<button class="ss-magnate" data-fondo role="switch" aria-checked="${on}" aria-label="Fondo iluminado: ${on ? "sí" : "no"}"><span><b>Fondo iluminado</b><small>${FONDO_ILUMINADO_TEXT}</small></span><em class="${on ? "" : "off"}">${on ? "Sí" : "No"}</em></button>${libresRowHtml()}`;
}

function libresRowHtml(): string {
  const on = libresOn();
  return `<button class="ss-magnate" data-libres role="switch" aria-checked="${on}" aria-label="Misiones libres: ${on ? "sí" : "no"}"><span><b>Misiones libres</b><small>${MISIONES_LIBRES_TEXT}</small></span><em class="${on ? "" : "off"}">${on ? "Sí" : "No"}</em></button>`;
}
