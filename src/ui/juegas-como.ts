import { DOMENICA } from "@modules/personajes/application/jugadora";
import { GLIFO } from "./iconos-menu";
import { eligePersonajeLibre, personajeLibre, personajesGuardados } from "./personajes-store";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * WHO ONE PLAYS AS IN THE FREE MODE (docs/design/creador-personajes.md §3), in the card of a sanctuary (start-screen.ts):
 * Doménica, those the player made, and the way to make another.
 */
export function juegasComoHtml(): string {
  const elegido = personajeLibre();
  const boton = (id: string, nombre: string, cara: string | undefined) =>
    `<button data-prota="${esc(id)}" aria-pressed="${id === (elegido?.id ?? "")}" aria-label="Jugar como ${esc(nombre)}" title="${esc(nombre)}">${cara ? `<img src="${esc(cara)}" alt="" />` : GLIFO.persona}</button>`;
  return `<b>Juegas como ${esc(elegido?.nombre ?? DOMENICA)}</b><div role="group" aria-label="Con quién juegas">${boton("", DOMENICA, `${import.meta.env.BASE_URL}portada/cara-domenica.webp`)}${personajesGuardados()
    .map((p) => boton(p.id, p.nombre, p.cara))
    .join("")}<button data-crear-personaje aria-label="Crear un personaje" title="Crear un personaje">${GLIFO.mas}</button></div>`;
}

/** What was touched, if it was one of these: someone (already chosen) or the way to the creator. */
export function juegasComoClic(t: HTMLElement): "elegido" | "crear" | undefined {
  if (t.closest("[data-crear-personaje]")) return "crear";
  const b = t.closest<HTMLElement>("[data-prota]");
  if (!b) return undefined;
  eligePersonajeLibre(b.dataset.prota || undefined);
  return "elegido";
}
