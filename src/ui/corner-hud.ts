import { needsKey, needsReadout, type NeedsSource } from "@modules/crew/application/needs-readout";
import "./corner-hud.css";

/**
 * The HUD corner (docs/design/hud.md; Berón 2026-11-28: «solo como palabras sin fondo sobre una esquina de la pantalla
 * y con letra pequeña… como fue la primera ui para pilotar la nave»): the where-line of every place («hora · lugar ·
 * sala», the `.cab-where` each scene already writes) and under it the player's needs (hambre, compañía, fuerza física),
 * small words with no background in the top-left corner, in the style of the first flight HUD (2026-11-11,
 * src/ui/style.css `.hud`).
 *
 * `cornerHud(whereEl)` wraps a scene's where-line in the corner and adds the needs under it; the needs come from the
 * game's player, set once with `CornerHud.crew` (sanctuary 1 and 3: Doménica; 6: the habitat's crew member). The
 * where-line keeps its element and its text (the tours read it).
 */
const corners = new Set<{ where: HTMLElement; needs: HTMLElement; key: string }>();
let source: (() => NeedsSource | undefined) | undefined;
let timer: number | undefined;

export const CornerHud = {
  /** Whose needs the corners show (undefined: none). */
  set crew(f: (() => NeedsSource | undefined) | undefined) {
    source = f;
    for (const c of corners) c.key = "";
    refresh();
  },
};

/** Wrap `whereEl` in the corner (same parent, so whatever hides the scene's HUD hides it) and add the needs under it. */
export function cornerHud(whereEl: HTMLElement): HTMLElement {
  const parent = whereEl.parentElement;
  if (whereEl.parentElement?.classList.contains("hud-corner")) return whereEl.parentElement;
  const corner = document.createElement("div");
  corner.className = "hud-corner";
  const needs = document.createElement("div");
  needs.className = "hud-needs";
  needs.setAttribute("aria-label", "Necesidades");
  parent?.insertBefore(corner, whereEl);
  corner.append(whereEl, needs);
  corners.add({ where: whereEl, needs, key: "" });
  refresh();
  timer ??= window.setInterval(refresh, 500);
  return corner;
}

function refresh(): void {
  const c = source?.();
  for (const k of corners) {
    if (!k.where.isConnected) {
      corners.delete(k);
      continue;
    }
    // Hidden with its where-line (the windows that hide it: Tareas, Áreas, ajustes).
    const off = !c || getComputedStyle(k.where).display === "none";
    k.needs.hidden = off;
    if (off || !c) continue;
    const key = needsKey(c);
    if (key === k.key) continue;
    k.key = key;
    k.needs.innerHTML = rows(c);
  }
  if (!corners.size && timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
}

const rows = (c: NeedsSource, cls = "hn-row") =>
  needsReadout(c)
    .map((n) => `<div class="${cls}${n.low ? " low warn" : ""}" data-need="${n.id}">${n.label} <b>${n.pct} %</b>${n.low ? ` · ${n.note}` : ""}</div>`)
    .join("");
let flightKey = "";
let flightHtml = "";
/** The needs as rows of the flight HUD (ui/hud.ts, the first HUD's own style): empty when no player is set. */
export function needsRowsHtml(): string {
  const c = source?.();
  if (!c) return "";
  const key = needsKey(c);
  if (key !== flightKey) {
    flightKey = key;
    flightHtml = `<div class="row hn-flight">${rows(c, "hn-row")}</div>`;
  }
  return flightHtml;
}
