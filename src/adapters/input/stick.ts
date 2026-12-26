/**
 * A round on-screen stick. Hold and drag the knob: `value` is the offset, −1..1 per axis
 * (x right, y down). Works with touch and mouse.
 */
export class VirtualStick {
  readonly el: HTMLElement;
  private readonly knob: HTMLElement;
  private id: number | null = null;
  private readonly fuera = new AbortController();
  value = { x: 0, y: 0 };

  constructor(root: HTMLElement, className: string, label: string) {
    this.el = document.createElement("div");
    this.el.className = `vstick ${className}`;
    this.el.innerHTML = `<div class="knob"></div><span>${label}</span>`;
    root.appendChild(this.el);
    this.knob = this.el.querySelector(".knob")!;
    this.el.addEventListener("pointerdown", (e) => {
      // A new finger on the stick takes it over. Berón (iPhone SE, 2026-12-17): the sticks stayed stuck when Safari
      // lost the old finger's «pointerup»; the old guard (`if held, ignore`) then refused every later touch.
      e.preventDefault();
      e.stopPropagation();
      this.id = e.pointerId;
      try {
        this.el.setPointerCapture?.(e.pointerId);
      } catch {
        /* the pointer is already gone: the next move or end sorts it out */
      }
      this.track(e);
    });
    this.el.addEventListener("pointermove", (e) => e.pointerId === this.id && this.track(e));
    const end = (e: PointerEvent) => e.pointerId === this.id && this.release();
    this.el.addEventListener("pointerup", end);
    this.el.addEventListener("pointercancel", end);
    this.el.addEventListener("lostpointercapture", end);
    this.el.addEventListener("contextmenu", (e) => e.preventDefault());
    // Safety nets for the ends Safari drops: a lift anywhere on the screen, the last finger off the glass, the page
    // hidden (app switcher, notification) or the window losing focus all let the stick go.
    const { signal } = this.fuera;
    const pronto = { capture: true, signal };
    window.addEventListener("pointerup", end, pronto);
    window.addEventListener("pointercancel", end, pronto);
    window.addEventListener("touchend", (e) => e.touches.length === 0 && this.release(), pronto);
    window.addEventListener("touchcancel", (e) => e.touches.length === 0 && this.release(), pronto);
    window.addEventListener("blur", () => this.release(), { signal });
    document.addEventListener("visibilitychange", () => document.hidden && this.release(), { signal });
  }

  /** For good: off the screen, and the page no longer holds it (a view that is opened many times, as the wars). */
  dispose(): void {
    this.release();
    this.fuera.abort();
    this.el.remove();
  }

  /** Lets go: no finger holds it, the knob back in the middle. */
  release(): void {
    if (this.id === null && this.value.x === 0 && this.value.y === 0) return;
    this.id = null;
    this.value = { x: 0, y: 0 };
    this.knob.style.transform = "";
  }

  /**
   * A short word over the stick, above its label, in the HUD corner's style (small, no background): a mode's value
   * that the stick's moves depend on (sanctuary 3's flying gear, «x3»). Undefined takes it away.
   */
  tag(text: string | undefined): void {
    let t = this.el.querySelector<HTMLElement>(".vs-tag");
    if (!text) return void t?.remove();
    if (!t) {
      t = document.createElement("b");
      t.className = "vs-tag";
      this.el.appendChild(t);
    }
    if (t.textContent !== text) t.textContent = text;
  }

  /**
   * O16: while she follows someone (the Mapa's «Personajes», tasks/application/seguir.ts): the stick in another colour
   * and a word in its middle (`texto`, and `ayuda` under it: move it to let go). Undefined takes it away.
   */
  sigue(texto: string | undefined, ayuda = ""): void {
    let t = this.el.querySelector<HTMLElement>(".vs-sigue-txt");
    this.el.classList.toggle("vs-sigue", !!texto);
    if (!texto) return void t?.remove();
    if (!t) {
      t = document.createElement("b");
      t.className = "vs-sigue-txt";
      this.el.appendChild(t);
    }
    const html = `${texto}${ayuda ? `<small>${ayuda}</small>` : ""}`;
    if (t.innerHTML !== html) t.innerHTML = html;
  }

  /** True while a finger or the mouse holds it. */
  get held(): boolean {
    return this.id !== null;
  }

  private track(e: PointerEvent): void {
    const r = this.el.getBoundingClientRect();
    const max = r.width / 2;
    let dx = e.clientX - (r.left + max);
    let dy = e.clientY - (r.top + max);
    const len = Math.hypot(dx, dy);
    if (len > max) {
      dx *= max / len;
      dy *= max / len;
    }
    this.value = { x: dx / max, y: dy / max };
    this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
}

/** Response curve: small moves are fine, full deflection is fast. */
export const curve = (v: number) => Math.sign(v) * v * v;
