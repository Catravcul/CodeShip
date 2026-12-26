import "./action-pad.css";
import { padLayoutCss } from "./pad-layout";

/** Every button of a Nintendo Switch pair of Joy-Cons, by where it sits. */
export type PadKey = "A" | "B" | "X" | "Y" | "R" | "ZR" | "+" | "home" | "up" | "down" | "left" | "right" | "L" | "ZL" | "-" | "capture";

export interface ActionPadButton {
  readonly letter: PadKey;
  readonly label: string;
  /** A toggle stays lit while on (Correr). */
  readonly toggle?: boolean;
  /** Held: called with on = true when pressed and false when let go (the zoom). */
  readonly hold?: boolean;
  /** Keyboard key. */
  readonly key?: string;
  /** Orange, the alert colour (the interaction on Y: «Reto: <cosa>»). */
  readonly alert?: boolean;
  /** Its full name, read aloud and in the tooltip, when the face shows a short one («Reto» → «Reto: Lavadora»). */
  readonly aria?: string;
  /** A drawing (SVG) in place of the key's mark. */
  readonly icon?: string;
}

/** A button's face: its mark and its label, smaller when the label is a long word («Supervivencia»), so it fits. */
const face = (k: PadKey, b: ActionPadButton | undefined) => `${b?.icon ? `<i class="ap-ico">${b.icon}</i>` : `<b>${FACE[k]}</b>`}${b ? `<span${b.label.length > 11 ? ' class="xl"' : b.label.length > 8 ? ' class="l"' : ""}>${b.label}</span>` : ""}`;

/** The accessible name of a button (its key in brackets). */
const ariaOf = (b: ActionPadButton) => `${b.aria ?? b.label}${b.key ? ` (${b.key})` : ""}`;

/**
 * A tap on the pad acts on pointerdown; the browser's click for that same tap comes after the finger (or the mouse
 * button) lifts, at the same spot, hit-tested again. When the press changed what lies there (Y shows a machine's card
 * and the pad hides under it), that click would press the card's button under the finger, or land on the scene and
 * walk her to the machine drawn there: a hatch's «Subir» would run by itself, a click on Y beside the LM's forward
 * hatch walked her off the commander's station (PX-11, once the buttons orbit the sticks). The click of a tap that
 * began on the pad never reaches anything but the pad, with a finger or a mouse.
 */
export function swallowGhostClick(pad: HTMLElement, down: PointerEvent): void {
  const off = () => {
    window.removeEventListener("click", eat, true);
    window.removeEventListener("pointerdown", next, true);
  };
  const eat = (e: MouseEvent) => {
    // The press's own job may click a card's button itself (one challenge opens straight away): that one goes through.
    if (!e.isTrusted) return;
    off();
    if (pad.contains(e.target as Node)) return;
    // Only the click of this same touch, where the finger was: never a new tap somewhere else.
    if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 24) return;
    e.preventDefault();
    e.stopPropagation();
  };
  // A new touch means this one's click is not coming (it was cancelled or went nowhere): stop waiting.
  const next = (e: PointerEvent) => {
    if (e.pointerId !== down.pointerId || e.timeStamp - down.timeStamp > 40) off();
  };
  window.addEventListener("click", eat, true);
  window.addEventListener("pointerdown", next, true);
  // A long press makes no click; the next real tap must not be eaten.
  window.setTimeout(off, 800);
}

/** What each key shows on its face (the Joy-Con's own marks). */
const FACE: Readonly<Record<PadKey, string>> = { A: "A", B: "B", X: "X", Y: "Y", R: "R", ZR: "ZR", "+": "+", home: "⌂", up: "▲", down: "▼", left: "◀", right: "▶", L: "L", ZL: "ZL", "-": "−", capture: "●" };
/**
 * Which ring each key sits on (Berón 2026-12-07 17:53: «debería poder cambiar marchas mientras me muevo… el cambio de
 * marchas debería pasar a los botones de la derecha y podemos mover ajuste/misiones a la izquierda»). Around «Moverse»:
 * the D-pad inside; outside «+» (the level's list: Misiones, Tareas), home (Ajustes), «−» (Mapa) and capture (Vista):
 * everything that opens a window, on the left. Around «Mirar»: A, X, Y, B inside; outside the four shoulders ZL, L, R,
 * ZR: the gears on L and R («Marcha −» / «Marcha +», like a car's paddles), so the right thumb shifts while the left one
 * keeps moving her.
 */
export const LEFT: readonly PadKey[] = ["up", "down", "left", "right", "+", "home", "-", "capture"];
export const RIGHT: readonly PadKey[] = ["X", "A", "B", "Y", "R", "ZR", "L", "ZL"];

/** The switch between the sticks (T23; T55: «Mover» / «Hechizos»): its face and what it does. */
export interface PadToggle {
  readonly label: string;
  readonly aria: string;
  readonly icon: string;
  readonly key: string;
  readonly on: boolean;
  /** The magic energy left, 0–1 (a ring round the switch). */
  readonly energy?: number;
  /** T56 (D54): the energy in words, read aloud with the switch («Energía mágica 62 %»). */
  readonly energyLabel?: string;
  press(): void;
}

/**
 * The Switch controls (Berón 2026-11-19: «los mandos deben recrear los de una Nintendo Switch y tener
 * transparencia»; then «deberían haber 4 botones a la derecha y 4 a la izquierda… primero crear los botones que tiene
 * la Switch y luego iremos asignándoles funcionalidad»; reglas.md §5.7). Every Joy-Con button is here, each on a ring
 * round its stick (Berón 2026-11-25: «vamos a moverlos para que orbiten los joysticks»; action-pad.css), as `LEFT` and
 * `RIGHT` place them, at the angles of ui/pad-layout.ts (D12: every row with the same gap between neighbours). A
 * button with no job yet shows only its mark, faded. Between the sticks, at the bottom, the switch between moving and
 * the spells (`toggle`, T55: ui/game-pad.ts); other layers of the pad (the spells mode, ui/spell-pad.ts) are `adopt`ed
 * and stay when the level changes its buttons.
 */
/**
 * A scene's own window button, over the grimorio's switch (Berón 2026-12-17 16:18: «hay espacio sobre el botón de
 * grimorio para agregar otro botón»): the polo's «Fauna».
 */
export interface PadExtra {
  readonly label: string;
  readonly icon: string;
  readonly aria: string;
  readonly key: string;
  press(): void;
}

export class ActionPad {
  readonly el: HTMLElement;
  private readonly on = new Set<string>();
  private readonly idle = new Set<string>();
  private readonly spec = new Map<PadKey, ActionPadButton>();
  private buttons: readonly ActionPadButton[] = [];
  private toggleSpec: PadToggle | undefined;
  private readonly toggleEl: HTMLButtonElement;
  private extraSpec: PadExtra | undefined;
  private readonly extraEl: HTMLButtonElement;
  /** The pad's own layers, kept when `configure` redraws the buttons (the switch, the spells mode). */
  private readonly keep: HTMLElement[] = [];

  constructor(root: HTMLElement, buttons: readonly ActionPadButton[], private press: (letter: PadKey, on: boolean) => void) {
    this.el = document.createElement("div");
    this.el.className = "switch-pad";
    root.appendChild(this.el);
    document.body.classList.add("has-switch-pad");
    // Where each button sits (D12: every row with the top row's gap), worked out once in ui/pad-layout.ts.
    if (!document.getElementById("pad-layout")) {
      const style = document.createElement("style");
      style.id = "pad-layout";
      style.textContent = padLayoutCss();
      document.head.appendChild(style);
    }
    this.toggleEl = document.createElement("button");
    this.toggleEl.className = "ap-toggle hidden";
    this.keep.push(this.toggleEl);
    this.toggleEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      swallowGhostClick(this.el, e);
      this.toggleSpec?.press();
    });
    this.extraEl = document.createElement("button");
    this.extraEl.className = "ap-extra hidden";
    this.keep.push(this.extraEl);
    this.extraEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      swallowGhostClick(this.el, e);
      this.extraSpec?.press();
    });
    this.configure(buttons, press);
    window.addEventListener("keydown", (e) => {
      if (e.repeat || this.el.classList.contains("hidden") || (e.target as HTMLElement).closest("input, textarea")) return;
      if (this.extraSpec && e.code === this.extraSpec.key) return this.extraSpec.press();
      if (this.toggleSpec && e.code === this.toggleSpec.key && !this.toggleEl.classList.contains("hidden")) return this.toggleSpec.press();
      const b = this.live().find((q) => q.key && e.code === q.key);
      if (b) this.tap(b.letter, true);
    });
    window.addEventListener("keyup", (e) => {
      const b = this.live().find((q) => q.hold && q.key && e.code === q.key);
      if (b) this.tap(b.letter, false);
    });
  }

  /** The buttons that answer now. */
  private live(): readonly ActionPadButton[] {
    return this.buttons;
  }

  /** What a key does now. */
  private eff(k: PadKey): ActionPadButton | undefined {
    return this.spec.get(k);
  }

  /** A layer of the pad of its own (the spells mode): inside it, kept when the buttons are redrawn. */
  adopt(el: HTMLElement): void {
    this.keep.push(el);
    this.el.appendChild(el);
  }

  /** Give the buttons their jobs (each level its own: ui/game-pad.ts); a button with none is faded. */
  configure(buttons: readonly ActionPadButton[], press: (letter: PadKey, on: boolean) => void): void {
    this.press = press;
    this.buttons = buttons;
    this.spec.clear();
    this.on.clear();
    this.idle.clear();
    for (const b of buttons) this.spec.set(b.letter, b);
    const btn = (k: PadKey) => `<button class="ap-btn ap-${k.replace("+", "plus").replace("-", "minus").toLowerCase()}" data-letter="${k}" aria-pressed="false"></button>`;
    this.el.innerHTML = `<div class="sp-side sp-left"><div class="sp-cluster">${LEFT.slice(0, 4).map(btn).join("")}</div>${LEFT.slice(4).map(btn).join("")}</div><div class="sp-side sp-right"><div class="sp-cluster">${RIGHT.slice(0, 4).map(btn).join("")}</div>${RIGHT.slice(4).map(btn).join("")}</div>`;
    for (const el of this.keep) this.el.appendChild(el);
    for (const el of this.el.querySelectorAll<HTMLButtonElement>(".ap-btn")) {
      const k = el.dataset.letter as PadKey;
      this.paint(k);
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        swallowGhostClick(this.el, e);
        this.tap(k, true);
      });
      for (const ev of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(ev, () => this.eff(k)?.hold && this.tap(k, false));
    }
  }

  private btnEl(k: PadKey): HTMLButtonElement | null {
    return this.el.querySelector<HTMLButtonElement>(`.ap-btn[data-letter="${CSS.escape(k)}"]`);
  }

  /** Draw one button as it is now: its job, lit, greyed or faded. */
  private paint(k: PadKey): void {
    const el = this.btnEl(k);
    if (!el) return;
    const b = this.eff(k);
    el.classList.toggle("free", !b);
    el.classList.toggle("alert", !!b?.alert);
    el.classList.toggle("on", this.on.has(k));
    el.classList.toggle("idle", this.idle.has(k));
    // A held button that keeps its hold (Subir re-set while held) stays held; anything else lets go.
    if (!b?.hold) el.classList.remove("held");
    if (!el.classList.contains("held")) el.setAttribute("aria-pressed", String(this.on.has(k)));
    el.setAttribute("aria-label", b ? ariaOf(b) : `Botón ${FACE[k]} (sin asignar)`);
    el.innerHTML = face(k, b);
  }

  /** Give one button a job (or take it away) without touching the others (their toggles stay lit). */
  setButton(letter: PadKey, b: ActionPadButton | undefined): void {
    if (b) this.spec.set(letter, b);
    else this.spec.delete(letter);
    this.buttons = [...this.buttons.filter((q) => q.letter !== letter), ...(b ? [b] : [])];
    this.paint(letter);
  }

  /** The grimorio's switch between the sticks, or none. */
  toggle(t: PadToggle | undefined): void {
    this.toggleSpec = t;
    const el = this.toggleEl;
    el.classList.toggle("hidden", !t);
    if (!t) return;
    el.classList.toggle("on", t.on);
    el.setAttribute("aria-pressed", String(t.on));
    el.setAttribute("aria-label", `${t.aria}${t.energyLabel ? `; ${t.energyLabel}` : ""} (${t.key.replace(/^Key/, "")})`);
    el.style.setProperty("--en", String(t.energy ?? 1));
    el.classList.toggle("baja", (t.energy ?? 1) < 0.3);
    const html = `<i class="ap-ico">${t.icon}</i><span>${t.label}</span>`;
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  /** The scene's own window button over the switch, or none. */
  extra(x: PadExtra | undefined): void {
    this.extraSpec = x;
    this.extraEl.classList.toggle("hidden", !x);
    if (!x) return;
    this.extraEl.setAttribute("aria-label", `${x.aria} (${x.key.replace(/^Key/, "")})`);
    const html = `<i class="ap-ico">${x.icon}</i><span>${x.label}</span>`;
    if (this.extraEl.innerHTML !== html) this.extraEl.innerHTML = html;
  }

  /** Shown or hidden (a level without the pad now: a console's screen, the flight's controls). */
  show(on: boolean): void {
    this.el.classList.toggle("hidden", !on);
    document.body.classList.toggle("has-switch-pad", on);
  }

  private tap(k: PadKey, down: boolean): void {
    const b = this.eff(k);
    const el = this.btnEl(k)!;
    if (!b) {
      el.classList.add("hit");
      window.setTimeout(() => el.classList.remove("hit"), 160);
      return;
    }
    if (b.toggle) {
      if (!down) return;
      const now = !this.on.has(k);
      this.set(k, now);
      this.press(k, now);
    } else if (b.hold) {
      // Held, it takes the pad's active style (orange, like a toggle on: Berón ronda 5, «Subir» and «Bajar» flying).
      el.classList.toggle("hit", down);
      el.classList.toggle("held", down);
      el.setAttribute("aria-pressed", String(down));
      this.press(k, down);
    } else if (down) {
      el.classList.add("hit");
      window.setTimeout(() => el.classList.remove("hit"), 160);
      this.press(k, true);
    }
  }

  /** Light a toggle on or off (e.g. Correr goes off when she stops). */
  set(letter: PadKey, on: boolean): void {
    if (on) this.on.add(letter);
    else this.on.delete(letter);
    this.paint(letter);
  }

  /** Grey a button out when it can do nothing now (Trepar with nothing ahead). */
  enable(letter: PadKey, on: boolean): void {
    if (on) this.idle.delete(letter);
    else this.idle.add(letter);
    this.btnEl(letter)?.classList.toggle("idle", !on);
  }

  isOn(letter: PadKey): boolean {
    return this.on.has(letter);
  }
}
