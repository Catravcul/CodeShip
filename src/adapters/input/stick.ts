/**
 * A round on-screen stick. Hold and drag the knob: `value` is the offset, −1..1 per axis
 * (x right, y down). Works with touch and mouse.
 */
export class VirtualStick {
  readonly el: HTMLElement;
  private readonly knob: HTMLElement;
  private id: number | null = null;
  value = { x: 0, y: 0 };

  constructor(root: HTMLElement, className: string, label: string) {
    this.el = document.createElement("div");
    this.el.className = `vstick ${className}`;
    this.el.innerHTML = `<div class="knob"></div><span>${label}</span>`;
    root.appendChild(this.el);
    this.knob = this.el.querySelector(".knob")!;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.id !== null) return;
      e.preventDefault();
      e.stopPropagation();
      this.id = e.pointerId;
      this.el.setPointerCapture?.(e.pointerId);
      this.track(e);
    });
    this.el.addEventListener("pointermove", (e) => e.pointerId === this.id && this.track(e));
    const end = (e: PointerEvent) => {
      if (e.pointerId !== this.id) return;
      this.id = null;
      this.value = { x: 0, y: 0 };
      this.knob.style.transform = "";
    };
    this.el.addEventListener("pointerup", end);
    this.el.addEventListener("pointercancel", end);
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
