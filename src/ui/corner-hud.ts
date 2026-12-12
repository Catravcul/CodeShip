import { needsKey, needsReadout, type NeedsSource } from "@modules/crew/application/needs-readout";
import { textoEnergia } from "./spell-pad-model";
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
 *
 * T66 (D70, D71; Berón 2026-12-11: «los mensajes se deben mostrar igual que el status que veo en la esquina izquierda
 * superior, son letras sin fondo… la última es fuerza física, entonces como siguiente línea se podría agregar el
 * indicador de magia disponible y como siguiente línea se mostrarían mensajes»): under the needs, the **magic energy**
 * (`CornerHud.magia`, where there is a grimorio) and under it the **messages**: each scene's notice element
 * (`.cab-toast`, `.toast`) is moved into the corner and drawn as words with no background; the mission notices
 * (`.ml-toast`, ui/mission-log.ts) join the corner that is in sight.
 */
interface Corner {
  where: HTMLElement;
  needs: HTMLElement;
  magia: HTMLElement;
  msgs: HTMLElement;
  key: string;
  magiaKey: string;
}
const corners = new Set<Corner>();
let source: (() => NeedsSource | undefined) | undefined;
/** T66 (D71): her magic energy, read whole (magia/domain/grimorio.ts `lectura`). */
let magiaSource: (() => { readonly fraccion: number; readonly ritmo: number; readonly llenaEnS: number } | undefined) | undefined;
let timer: number | undefined;
/** The notices that go into the corner, wherever the scene put them. */
const NOTICES = ":scope > .cab-toast, :scope > .toast";

export const CornerHud = {
  /** Whose needs the corners show (undefined: none). */
  set crew(f: (() => NeedsSource | undefined) | undefined) {
    source = f;
    for (const c of corners) c.key = "";
    refresh();
  },
  /** T66 (D71): the magic energy's line (undefined: none, as in the ships without a grimorio). */
  set magia(f: (() => { readonly fraccion: number; readonly ritmo: number; readonly llenaEnS: number } | undefined) | undefined) {
    magiaSource = f;
    for (const c of corners) c.magiaKey = "";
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
  const magia = document.createElement("div");
  magia.className = "hud-magia";
  magia.setAttribute("role", "meter");
  magia.setAttribute("aria-valuemin", "0");
  magia.setAttribute("aria-valuemax", "100");
  magia.hidden = true;
  const msgs = document.createElement("div");
  msgs.className = "hud-msgs";
  parent?.insertBefore(corner, whereEl);
  corner.append(whereEl, needs, magia, msgs);
  // T66 (D70): the scene's notices, as words in the corner (their element and text stay: the tours read them).
  if (parent) for (const t of parent.querySelectorAll<HTMLElement>(NOTICES)) msgs.appendChild(t);
  corners.add({ where: whereEl, needs, magia, msgs, key: "", magiaKey: "" });
  // T66: what hangs under the corner (the mission's arrow, mission-guide.css) keeps below its lines as they grow.
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => cornerBottom(corner)).observe(corner);
  refresh();
  timer ??= window.setInterval(refresh, 500);
  return corner;
}

/** Is the corner's where-line drawn? Hidden itself, or inside a hidden room's interface (its `.room-ui.hidden`). */
const inSight = (el: HTMLElement): boolean => getComputedStyle(el).display !== "none" && (typeof el.checkVisibility !== "function" || el.checkVisibility());

function refresh(): void {
  const c = source?.();
  let anyInSight = false;
  for (const k of corners) {
    if (!k.where.isConnected) {
      corners.delete(k);
      continue;
    }
    // Hidden with its where-line (the windows that hide it: Tareas, Áreas, ajustes).
    // (Its own display alone missed a room left behind: the mission notice stayed in the LM cabin's hidden corner while
    // she was outside, and «Misión cumplida» never showed: PX-03, 2026-12-11.)
    const hidden = !inSight(k.where);
    if (!hidden) anyInSight = true;
    const off = !c || hidden;
    k.needs.hidden = off;
    paintMagia(k, hidden);
    if (!hidden) adoptMissionNotice(k);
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
  // No corner in sight (the flight view, the start): the mission notice goes back to its own place, on top of all.
  if (!anyInSight) returnMissionNotice();
}

/** T66: the corner's bottom (px from the top), as `--hud-corner-bottom` on the page, for what sits under it. */
function cornerBottom(corner: HTMLElement): void {
  const r = corner.getBoundingClientRect();
  const b = r.height > 0 ? Math.round(r.bottom) : 0;
  document.documentElement.style.setProperty("--hud-corner-bottom", `${b}px`);
}

/** T66 (D71): «Magia 62 % · llena en 23 s · ×1: comer la acelera», orange under 30 %. */
function paintMagia(k: Corner, hidden: boolean): void {
  const r = hidden ? undefined : magiaSource?.();
  k.magia.hidden = !r;
  if (!r) return;
  const t = textoEnergia(r);
  const low = r.fraccion < 0.3;
  const key = `${t.pct}|${t.cuando}|${t.ritmo}|${low}`;
  if (key === k.magiaKey) return;
  k.magiaKey = key;
  k.magia.classList.toggle("low", low);
  k.magia.innerHTML = `Magia <b>${t.pct}</b> · ${t.cuando} · ${t.ritmo}`;
  k.magia.setAttribute("aria-valuenow", String(Math.round(Math.min(1, Math.max(0, r.fraccion)) * 100)));
  k.magia.setAttribute("aria-label", `Energía mágica: ${t.pct}, ${t.cuando}; se recarga sola, al ritmo de tu cuerpo (${t.ritmo})`);
}

/** Where the mission notice lives when no corner is in sight (ui/mission-log.ts puts it there). */
let missionNoticeHome: HTMLElement | null = null;
/** T66 (D70): the mission notices (one element for the whole game) go to the corner in sight. */
function adoptMissionNotice(k: Corner): void {
  const ml = document.querySelector<HTMLElement>(".ml-toast");
  if (ml && ml.parentElement !== k.msgs) {
    if (!ml.closest(".hud-corner")) missionNoticeHome = ml.parentElement;
    k.msgs.appendChild(ml);
  }
  // T74: and every standing notice of the scene (`.hud-aviso`: the maestros, the pupa's stage), wherever it was put.
  for (const a of document.querySelectorAll<HTMLElement>(".hud-aviso")) if (a.parentElement !== k.msgs) k.msgs.appendChild(a);
}

function returnMissionNotice(): void {
  const ml = document.querySelector<HTMLElement>(".ml-toast");
  if (ml && missionNoticeHome && ml.closest(".hud-corner")) missionNoticeHome.appendChild(ml);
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
