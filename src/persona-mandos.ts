import type { Object3D } from "three";
import type { CubeFigure } from "./adapters/three/interior/figure";
import { ANIMACIONES, GRUPOS_ANIMACION, ROPAS, animacion, type AnimacionCatalogo } from "./adapters/three/personas-animaciones";
import { botonCatalogo, centrar } from "./ui/catalogo-marco";

/**
 * WHAT SOMEONE ON THE GAME'S SKELETON DOES AND WEARS IN A CATALOGUE (the people's, and the Wendigos' in the guardians'):
 * every animation of the game by groups and every uniform (adapters/three/personas-animaciones.ts), with their rows of
 * buttons, their clock and their part of the page's address.
 */
export class MandosPersona {
  anim: AnimacionCatalogo;
  ropa: (typeof ROPAS)[number];
  /** The clock held at this second (the live checks), or running. */
  pausa: number | null;
  private grupo: string;
  private t0 = performance.now();
  private fig: CubeFigure | undefined;

  constructor(q: URLSearchParams, inicial: string, private readonly repinta: () => void) {
    this.anim = animacion(q.get("anim") ?? "") ?? animacion(inicial)!;
    this.grupo = this.anim.grupo;
    this.ropa = ROPAS.find((r) => r.id === q.get("ropa")) ?? ROPAS[0]!;
    this.pausa = q.has("t") ? Number(q.get("t")) : null;
  }

  get t(): number {
    return this.pausa ?? (performance.now() - this.t0) / 1000;
  }

  /** What it is doing now, in the chained behaviours. */
  get ahora(): string {
    return this.anim.ahora?.(this.t) ?? "";
  }

  /** Whether it stays in its place. */
  get quieta(): boolean {
    return !this.anim.lugar;
  }

  /** Its part of the address. */
  get enlace(): string {
    return `&anim=${encodeURIComponent(this.anim.id)}${this.ropa.id === "propia" ? "" : `&ropa=${this.ropa.id}`}`;
  }

  /** Whose these are now: dressed and moving. */
  lleva(fig: CubeFigure | undefined): void {
    this.fig = fig;
    fig?.wear(this.ropa.outfit);
    this.empieza();
  }

  /** By their ids (the live checks). */
  pide(anim?: string, ropa?: string): void {
    this.anim = animacion(anim ?? "") ?? this.anim;
    this.grupo = this.anim.grupo;
    this.ropa = ROPAS.find((r) => r.id === ropa) ?? this.ropa;
  }

  private empieza(): void {
    this.t0 = performance.now();
    if (!this.fig) return;
    this.fig.pose("stand");
    this.anim.empezar?.(this.fig);
  }

  /** Each frame; `sitio`, what carries it over the floor. */
  frame(dt: number, sitio: Object3D): void {
    if (!this.fig) return;
    const t = this.t;
    this.anim.paso?.(this.fig, t);
    this.fig.update(dt, this.anim.k ?? 3);
    const l = this.anim.lugar?.(t) ?? { x: 0, y: 0, z: 0, rumbo: 0 };
    sitio.position.set(l.x, l.y, l.z);
    sitio.rotation.y = l.rumbo;
  }

  /** The groups and the animations of the picked one, in rows that slide. */
  pintaAnimaciones(el: HTMLElement): void {
    el.innerHTML = "<h3>Animaciones</h3>";
    const grupos = Object.assign(document.createElement("div"), { className: "cm-fila" });
    for (const g of GRUPOS_ANIMACION)
      grupos.appendChild(
        botonCatalogo(`${g} (${ANIMACIONES.filter((a) => a.grupo === g).length})`, g === this.grupo, () => {
          this.grupo = g;
          this.repinta();
        }),
      );
    const fila = Object.assign(document.createElement("div"), { className: "cm-fila" });
    for (const a of ANIMACIONES.filter((x) => x.grupo === this.grupo))
      fila.appendChild(
        botonCatalogo(a.nombre, a.id === this.anim.id, () => {
          this.anim = a;
          this.empieza();
          this.repinta();
        }),
      );
    el.append(grupos, fila);
    centrar(grupos);
    centrar(fila);
  }

  /** Its own clothes and every uniform; `elegida`, once one is picked. */
  pintaRopas(el: HTMLElement, elegida: () => void): void {
    const chips = Object.assign(document.createElement("div"), { className: "cm-chips" });
    for (const r of ROPAS)
      chips.appendChild(
        botonCatalogo(r.nombre, r.id === this.ropa.id, () => {
          this.ropa = r;
          this.fig?.wear(r.outfit);
          elegida();
        }),
      );
    el.append(Object.assign(document.createElement("h3"), { textContent: "Su ropa o un uniforme de trabajo (fichas PER-001)" }), chips);
  }
}
