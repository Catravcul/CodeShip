import "./loading-screen.css";

import { PICTURES } from "./loading-pictures";
import { marcoDe, portadaGuardian } from "./loading-guardians";
import type { LevelId } from "@modules/levels/data/levels";

/**
 * While a sanctuary loads (Berón 2026-11-24: «sanctuary1 está tardando en cargar… una imagen mientras carga… un modelo
 * representativo del santuario… la palabra con 3 puntitos donde el último parpadea»; 2026-11-25: «como regla todos
 * los sanctuarys deben ser equivalentes», reglas.md §5.3): the sanctuary's drawing (ui/loading-pictures.ts, one per
 * level) and «Cargando» with its dots, the last one blinking. boot.ts shows it when a level is chosen; each game
 * calls `doneLoading` on its first frame.
 */
let current: HTMLElement | undefined;

/** Shows the loading screen of a sanctuary (until `doneLoading`). */
export function showLoading(id: LevelId, host: HTMLElement = document.body): void {
  const p = PICTURES[id];
  if (!p || current) return;
  const el = document.createElement("div");
  el.className = "cs-loading";
  el.setAttribute("role", "status");
  // A7 (Berón 2026-12-14, 12-15): the picture at its size, centred; the guardian drawn in the margin round it.
  const w = Math.max(320, window.innerWidth);
  const h = Math.max(320, window.innerHeight);
  const f = marcoDe(w, h);
  const art = p.svg.replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
  el.innerHTML = `<div class="cs-loading-art" style="left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px">${art}</div>${portadaGuardian(id, w, h)}<div class="cs-loading-caption" style="top:${f.y + f.h + 14}px"><div class="cs-loading-title">${p.title}</div><div class="cs-loading-text">Cargando<span>.</span><span>.</span><span class="cs-loading-last">.</span></div></div>`;
  host.appendChild(el);
  current = el;
}

/** The sanctuary is up: the loading screen fades out. */
export function doneLoading(): void {
  const el = current;
  if (!el) return;
  current = undefined;
  el.classList.add("cs-loading-out");
  setTimeout(() => el.remove(), 600);
}
