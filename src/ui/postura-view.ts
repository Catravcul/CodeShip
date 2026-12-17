import { EJES, NOMBRE_PUNTO, PUNTOS, type Eje, type Punto } from "@modules/combate/domain/postura";
import "./postura.css";

/**
 * THE POSTURE CHALLENGE'S CONTROLS (Berón 2026-12-17: «quizás se podrían poner flechas en los ejes que tenga disponibles
 * y mantener presionada una flecha movería ese punto en esa dirección arrastrando a los huesos que tenga juntos»). Only
 * the challenge is seen (reglas: while a challenge is open, only its sheet and the scene): at the top what the rival
 * does and the technique with how it is done; at the bottom the six points (also lit on her body, tap one there), the
 * arrows of the axes that point has (hold to move), the fit and «Listo». The scene owns the state; this only shows it.
 */
export interface PosturaUi {
  /** A point picked (from the chips). */
  elegir(p: Punto): void;
  /** An arrow held (dir ±1) or let go (0). */
  flecha(eje: Eje, dir: -1 | 0 | 1): void;
  listo(): void;
  salir(): void;
}

const FLECHAS: readonly { eje: Eje; dir: 1 | -1; txt: string; aria: string }[] = [
  { eje: "x", dir: 1, txt: "←", aria: "A su izquierda" },
  { eje: "y", dir: 1, txt: "↑", aria: "Arriba" },
  { eje: "y", dir: -1, txt: "↓", aria: "Abajo" },
  { eje: "x", dir: -1, txt: "→", aria: "A su derecha" },
  { eje: "z", dir: 1, txt: "⤒<small>Delante</small>", aria: "Hacia delante (al rival)" },
  { eje: "z", dir: -1, txt: "⤓<small>Atrás</small>", aria: "Hacia atrás" },
];

export class PosturaView {
  readonly el = document.createElement("div");
  private readonly top: HTMLElement;
  private readonly chips: HTMLElement;
  private readonly arrows: HTMLElement;
  private readonly bar: HTMLElement;
  private readonly fit: HTMLElement;
  private sel: Punto = "manoI";

  constructor(
    root: HTMLElement,
    private readonly ui: PosturaUi,
  ) {
    this.el.className = "postura";
    this.el.innerHTML = `<div class="postura-top"></div><div class="postura-bottom"><div class="postura-fit"><span class="postura-bar"><i></i></span><b></b></div><div class="postura-chips"></div><div class="postura-arrows"></div><div class="postura-acts"><button data-salir>Salir</button><button data-listo class="ok">Listo</button></div></div>`;
    this.top = this.el.querySelector(".postura-top")!;
    this.chips = this.el.querySelector(".postura-chips")!;
    this.arrows = this.el.querySelector(".postura-arrows")!;
    this.bar = this.el.querySelector(".postura-bar i")!;
    this.fit = this.el.querySelector(".postura-fit b")!;
    this.chips.innerHTML = PUNTOS.map((p) => `<button data-punto="${p}">${NOMBRE_PUNTO[p]}</button>`).join("");
    this.arrows.innerHTML = FLECHAS.map((f) => `<button data-eje="${f.eje}" data-dir="${f.dir}" aria-label="${f.aria}">${f.txt}</button>`).join("");
    this.el.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const p = t.closest<HTMLElement>("[data-punto]")?.dataset.punto as Punto | undefined;
      if (p) return this.ui.elegir(p);
      if (t.closest("[data-listo]")) return this.ui.listo();
      if (t.closest("[data-salir]")) return this.ui.salir();
    });
    const hold = (e: PointerEvent, on: boolean) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-eje]");
      if (!b) return;
      e.preventDefault();
      this.ui.flecha(b.dataset.eje as Eje, on ? (Number(b.dataset.dir) as 1 | -1) : 0);
      b.classList.toggle("on", on);
    };
    this.arrows.addEventListener("pointerdown", (e) => {
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      hold(e, true);
    });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"] as const) this.arrows.addEventListener(ev, (e) => hold(e as PointerEvent, false));
    this.el.hidden = true;
    root.appendChild(this.el);
  }

  get visible(): boolean {
    return !this.el.hidden;
  }

  open(): void {
    this.el.hidden = false;
    document.body.classList.add("in-postura");
  }

  close(): void {
    this.el.hidden = true;
    document.body.classList.remove("in-postura");
  }

  /** The top lines: the round and exchange, what the rival does, the technique and how. */
  cabecera(html: string): void {
    this.top.innerHTML = html;
  }

  /** The point picked and the points still out of the silhouette; the fit 0..1. */
  estado(sel: Punto, fuera: readonly Punto[], nota: number): void {
    this.sel = sel;
    for (const b of this.chips.querySelectorAll<HTMLElement>("[data-punto]")) {
      const p = b.dataset.punto as Punto;
      b.classList.toggle("sel", p === sel);
      b.classList.toggle("fuera", fuera.includes(p));
    }
    for (const b of this.arrows.querySelectorAll<HTMLElement>("[data-eje]")) b.hidden = !EJES[this.sel].includes(b.dataset.eje as Eje);
    this.bar.style.width = `${Math.round(nota * 100)}%`;
    this.fit.textContent = fuera.length ? `Faltan: ${fuera.map((p) => NOMBRE_PUNTO[p].toLowerCase()).join(", ")}` : "¡Encaja! Pulsa «Listo»";
  }

  /** While her move or the rival's plays: no controls. */
  bloquear(on: boolean): void {
    this.el.classList.toggle("anima", on);
  }
}
