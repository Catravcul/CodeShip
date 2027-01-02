import "./selector-formas.css";
import type { OpcionForma } from "@modules/magia/domain/formas";

/**
 * EL SELECTOR DEL «CAMBIO DE FORMA» (T54; Berón 2026-12-10, D49: «al hacerle clic debería servir como un selector,
 * mostrando las formas posibles»): una hoja sobre la escena con las formas que puede tomar (magia/domain/formas.ts
 * `opcionesDeForma`): la natural primero («vuelves a tu forma» cancela el hechizo), marcada la de ahora; cada una con los
 * colores de quien la tomaría (`muestra`). Tocar una la elige y cierra; × o Escape la cierran sin cambiar nada. Los
 * joysticks siguen debajo (la hoja ocupa la parte de arriba). El mando (T55) puede mostrar las mismas opciones con
 * `GrimorioJugadora.pad().opciones`.
 */
export class SelectorFormas {
  readonly el: HTMLElement;
  private alElegir: ((id: string) => void) | undefined;

  constructor(parent: HTMLElement = document.body) {
    this.el = document.createElement("div");
    this.el.className = "selector-formas hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Cambio de forma: elige una forma");
    parent.appendChild(this.el);
    this.el.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest("button");
      if (!b) return;
      if (b.dataset.cerrar !== undefined) return this.cerrar();
      const id = b.dataset.forma;
      if (!id) return;
      const f = this.alElegir;
      this.cerrar();
      f?.(id);
    });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape" && this.abierto) this.cerrar();
    });
  }

  get abierto(): boolean {
    return !this.el.classList.contains("hidden");
  }

  /** Abre con estas opciones; `muestra(id)` da los dos colores de cada una; `elegir` recibe la elegida. */
  abrir(titulo: string, nota: string, opciones: readonly OpcionForma[], muestra: (id: string) => readonly [number, number], elegir: (id: string) => void): void {
    this.alElegir = elegir;
    const hex = (c: number) => `#${c.toString(16).padStart(6, "0")}`;
    this.el.innerHTML = `<header><b>${titulo}</b><button type="button" class="sf-x" data-cerrar aria-label="Cerrar sin cambiar">×</button></header><p>${nota}</p><div class="sf-grid">${opciones
      .map((o) => {
        const [a, b] = muestra(o.id);
        return `<button type="button" data-forma="${o.id}" class="${o.actual ? "actual" : ""}${o.natural ? " natural" : ""}" aria-pressed="${o.actual}" aria-label="${o.etiqueta}"><i style="background:linear-gradient(135deg, ${hex(a)} 50%, ${hex(b)} 50%)"></i><span>${o.nombre}</span>${o.natural ? "<small>tu forma</small>" : o.actual ? "<small>ahora</small>" : ""}</button>`;
      })
      .join("")}</div>`;
    this.el.classList.remove("hidden");
  }

  cerrar(): void {
    this.el.classList.add("hidden");
    this.alElegir = undefined;
  }
}
