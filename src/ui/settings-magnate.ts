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

/** A kept game's settings (JSON) with the start screen's grimorio magnate as it is now. */
export function withMagnate(ajustes: string): string {
  try {
    const o = JSON.parse(ajustes) as unknown;
    if (!o || typeof o !== "object" || Array.isArray(o)) return ajustes;
    return JSON.stringify({ ...(o as Record<string, unknown>), grimorioMagnate: magnateOn() });
  } catch {
    return ajustes;
  }
}

/** The switch's row on the start screen (a button with role switch, 44 px). */
export function magnateRowHtml(): string {
  const on = magnateOn();
  return `<button class="ss-magnate" data-magnate role="switch" aria-checked="${on}" aria-label="Grimorio magnate: ${on ? "sí" : "no"}"><span><b>Grimorio magnate</b><small>${MAGNATE_CORTO}</small></span><em class="${on ? "" : "off"}">${on ? "Sí" : "No"}</em></button>`;
}
