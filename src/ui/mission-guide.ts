import { distanceText, guideArrow, type PlanPoint, type StepState } from "@modules/missions/domain/guia";
import { windowState, onCloseRequest } from "./hud-windows";
import "./mission-guide.css";

/**
 * The mission guide (docs/design/guia-de-misiones.md): the missions window and the arrow first made for the microcosm
 * of Plato's Academy, shared by every sanctuary (Berón 2026-11-28: «las misiones deben aprovechar el sistema y modal
 * del microcosmos… como la flecha te guía además el mapa es más colorido»). The window: a coloured plan with each
 * step's place numbered (the current one pulsing) and where she is, then the steps in pictures with «Ir». The arrow:
 * at the top of the screen, pointing to the current step's place with its distance. The beam over the place is
 * adapters/three/guide-beacon.ts.
 */
export interface GuideStep {
  readonly icon: string;
  readonly text: string;
  /** Small words after the text (its challenge, its hour…). */
  readonly detail?: string;
  /** Its place on the plan (same units as the plan). */
  readonly at?: PlanPoint;
  readonly state: StepState;
  /** Why it cannot be done now (a lock and these words instead of «Ir»). */
  readonly locked?: string;
  /** The button's word («Ir» by default; «Volver» for a done step; "" for none). */
  readonly go?: string;
}

export interface GuidePlan {
  /** The plan's frame (missions/domain/guia.ts planBox). */
  readonly box: { readonly x: number; readonly z: number; readonly w: number; readonly h: number };
  /** Its ground colour. */
  readonly ground: string;
  /** Its drawing: SVG elements in plan units (x right, z down). */
  readonly svg: string;
}

export interface GuideContent {
  readonly title: string;
  readonly plan: GuidePlan;
  readonly steps: readonly GuideStep[];
  /** Where she is on the plan. */
  readonly me?: PlanPoint;
  /** More buttons under the list (the microcosm's portal). */
  readonly extra?: readonly { readonly label: string; readonly run: () => void; readonly dark?: boolean }[];
  /**
   * T70 (Berón 2026-12-11: «dos modales, una que muestra las misiones y otra que muestra la jornada (tareas)», with a
   * toggle): the views of this window, as a row of tabs under its title; tapping one runs it (it opens its content here).
   */
  readonly vistas?: readonly { readonly label: string; readonly on: boolean; run(): void }[];
  /** «Ir» on step `i`. */
  onGo(i: number): void;
}

const X = (v: number) => (Math.round(v * 10) / 10).toString();
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** A rectangle of the plan as SVG (helper for the plans the sanctuaries draw). */
export function planRect(r: { x0: number; x1: number; z0: number; z1: number }, fill: string, extra = ""): string {
  return `<rect x="${X(r.x0)}" y="${X(r.z0)}" width="${X(r.x1 - r.x0)}" height="${X(r.z1 - r.z0)}" fill="${fill}" ${extra}/>`;
}
/** A label on the plan, sized to it (`u`: plan units per 1/300 of its width). */
export function planLabel(x: number, z: number, text: string, u: number, fill = "#2a2018"): string {
  return `<text x="${X(x)}" y="${X(z)}" font-size="${X(6 * u)}" text-anchor="middle" fill="${fill}">${esc(text)}</text>`;
}
/** Plan units for one «point» of the microcosm's plan (its 300-wide plan): labels and marks scale with it. */
export const planUnit = (box: GuidePlan["box"]) => Math.max(box.w, box.h) / 300;

export class GuideWindow {
  readonly el = document.createElement("div");
  private content?: GuideContent;
  constructor(root: HTMLElement, private readonly opts: { readonly window?: "misiones"; readonly bodyClass?: string } = {}) {
    this.el.className = "guide-window hidden";
    this.el.setAttribute("role", "dialog");
    root.appendChild(this.el);
    this.el.addEventListener("click", (ev) => {
      const t = ev.target as HTMLElement;
      if (t.closest("[data-close]") || t === this.el) return this.close();
      const go = t.closest<HTMLElement>("[data-go]");
      if (go && this.content) {
        const c = this.content;
        this.close();
        return c.onGo(Number(go.dataset.go));
      }
      const vista = t.closest<HTMLElement>("[data-vista]");
      if (vista && this.content) return this.content.vistas?.[Number(vista.dataset.vista)]?.run();
      const ex = t.closest<HTMLElement>("[data-extra]");
      if (ex && this.content) {
        const run = this.content.extra?.[Number(ex.dataset.extra)]?.run;
        this.close();
        run?.();
      }
    });
    if (opts.window) onCloseRequest(opts.window, () => this.close());
  }

  get visible(): boolean {
    return !this.el.classList.contains("hidden");
  }

  open(c: GuideContent): void {
    this.content = c;
    const { box, ground, svg } = c.plan;
    const u = planUnit(box);
    const marks = c.steps
      .map((s, i) => (s.at ? `<g class="mm-step ${s.state}"><circle cx="${X(s.at.x)}" cy="${X(s.at.z)}" r="${X(7 * u)}" stroke-width="${X(1.2 * u)}"/><text x="${X(s.at.x)}" y="${X(s.at.z + 2.6 * u)}" font-size="${X(8 * u)}" text-anchor="middle">${i + 1}</text></g>` : ""))
      .join("");
    const me = c.me ? `<circle class="mm-me" cx="${X(c.me.x)}" cy="${X(c.me.z)}" r="${X(4.5 * u)}" stroke-width="${X(1.5 * u)}"/>` : "";
    const rows = c.steps
      .map((s, i) => {
        // T70: `go: ""` is a step with nothing to go to (free time, a class that comes to her).
        const btn = s.go === "" && !s.locked ? "" : s.locked ? `<span class="mm-lock" title="${esc(s.locked)}">🔒 ${esc(s.locked)}</span>` : `<button data-go="${i}" aria-label="${esc(`${s.go ?? (s.state === "done" ? "Volver" : "Ir")}: ${s.text}`)}">${esc(s.go ?? (s.state === "done" ? "Volver" : "Ir"))}</button>`;
        return `<li class="${s.state}"><span class="mm-pic" aria-hidden="true">${s.icon}</span><span class="mm-text"><b>${i + 1}.</b> ${esc(s.text)}${s.detail ? ` <em>· ${esc(s.detail)}</em>` : ""}</span>${btn}</li>`;
      })
      .join("");
    const extra = (c.extra ?? []).map((e, i) => `<button class="mm-extra${e.dark ? " dark" : ""}" data-extra="${i}">${esc(e.label)}</button>`).join("");
    const vistas = c.vistas?.length ? `<div class="mm-vistas" role="tablist">${c.vistas.map((v, i) => `<button role="tab" data-vista="${i}" aria-selected="${v.on}" class="${v.on ? "on" : ""}">${esc(v.label)}</button>`).join("")}</div>` : "";
    this.el.innerHTML = `<div class="mm-box"><div class="mm-head"><b>${esc(c.title)}</b><button data-close aria-label="Cerrar">✕</button></div>${vistas}<svg viewBox="${X(box.x)} ${X(box.z)} ${X(box.w)} ${X(box.h)}" class="mm-map" style="background:${ground}">${svg}${marks}${me}</svg><ol class="mm-list">${rows}</ol>${extra}</div>`;
    this.el.classList.remove("hidden");
    if (this.opts.bodyClass) document.body.classList.add(this.opts.bodyClass);
    if (this.opts.window) windowState(this.opts.window, true);
  }

  close(): void {
    if (!this.visible) return;
    this.el.classList.add("hidden");
    if (this.opts.bodyClass) document.body.classList.remove(this.opts.bodyClass);
    if (this.opts.window) windowState(this.opts.window, false);
  }

  dispose(): void {
    this.close();
    this.el.remove();
  }
}

/** The arrow at the top of the screen: to the current step's place, with its picture and distance. */
export class GuideArrow {
  readonly el = document.createElement("div");
  private readonly head: HTMLElement;
  private readonly text: HTMLElement;
  constructor(parent: HTMLElement) {
    this.el.className = "guide-arrow";
    this.el.setAttribute("aria-live", "off");
    this.el.innerHTML = `<span class="guide-arrow-head" aria-hidden="true">➤</span><span class="guide-arrow-text"></span>`;
    this.head = this.el.firstElementChild as HTMLElement;
    this.text = this.el.lastElementChild as HTMLElement;
    this.el.style.display = "none";
    parent.appendChild(this.el);
  }
  /** Point from `from` to `to` (world units; `scale` world units per real metre) seen by a camera of yaw `camYaw`; undefined hides it. */
  point(from: PlanPoint, to: PlanPoint | undefined, camYaw: number, icon = "", scale = 1): void {
    if (!to) {
      if (this.el.style.display !== "none") this.el.style.display = "none";
      return;
    }
    const a = guideArrow(from, to, camYaw, scale);
    if (this.el.style.display) this.el.style.display = "";
    this.head.style.transform = `rotate(${a.deg}deg)`;
    const t = `${icon} ${distanceText(a.metres)}`.trim();
    if (this.text.textContent !== t) this.text.textContent = t;
  }
  get shown(): boolean {
    return this.el.style.display !== "none";
  }
  dispose(): void {
    this.el.remove();
  }
}
