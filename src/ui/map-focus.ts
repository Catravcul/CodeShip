import type { MapWindow } from "./map-window";
import { clampZoom, giroCorto, vistaHacia, type MapLimits, type MapVec, type MapView } from "./map-window-model";
import "./map-focus.css";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** One of the dialogs round the focused point: a heading and its lines (plain text, escaped here). */
export interface FocoDialogo {
  readonly titulo: string;
  readonly lineas: readonly string[];
  /** A small line at its foot (a source). */
  readonly pie?: string;
}

/** A button in the middle, under the point: «Ir», «Seguir», «Cancelar». */
export interface FocoAccion {
  readonly id: string;
  readonly texto: string;
  /** Its accessible name («Ir: La Sabana»). */
  readonly etiqueta: string;
  readonly tipo: "ir" | "seguir" | "cancelar";
  /** Why it cannot be done now: the button is off and the reason is shown (shape and colour, reglas.md §5.6). */
  readonly bloqueo?: string;
}

export interface Foco {
  /** The focused point's id. */
  readonly id: string;
  readonly titulo: string;
  /** Its direction from the map's centre, in the map's axes: the map turns until it is in front. */
  readonly dir: MapVec;
  /** How close the map comes. */
  readonly zoom: number;
  /** Up to four, laid round the point (two above, two under). */
  readonly dialogos: readonly FocoDialogo[];
  readonly acciones: readonly FocoAccion[];
}

/**
 * Turns and zooms a map window's view to `to` in about `ms`, eased, redrawing each frame (the shortest way round).
 * Returns a function that stops it.
 */
export function girarVista(win: MapWindow, to: Partial<MapView>, ms = 450, hecho?: () => void): () => void {
  const v = win.view;
  const y0 = v.yaw;
  const e0 = v.elevation;
  const z0 = v.zoom;
  const dy = to.yaw === undefined ? 0 : giroCorto(y0, to.yaw);
  const e1 = to.elevation ?? e0;
  const z1 = to.zoom ?? z0;
  const t0 = performance.now();
  let raf = 0;
  const paso = () => {
    const t = Math.min(1, (performance.now() - t0) / ms);
    const k = t * t * (3 - 2 * t);
    v.yaw = y0 + dy * k;
    v.elevation = e0 + (e1 - e0) * k;
    v.zoom = z0 + (z1 - z0) * k;
    win.draw();
    if (t < 1) raf = requestAnimationFrame(paso);
    else hecho?.();
  };
  raf = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(raf);
}

/**
 * EL FOCO DE UN PUNTO DEL MAPA (Berón 2026-12-26: «cuando se hace clic en uno de ellos se realiza un zoom automático al
 * punto del mapa, se ocultan los demás y se muestran diálogos alrededor con los datos del lugar y en el centro los
 * botones de ir y cancelar, si se cancela se hace zoom out y se vuelven a mostrar los demás puntos… este sistema también
 * debería aplicarse en el mapa de fauna»). Pieza para toda ventana de mapa (map-window.ts): el mapamundi de la
 * página de santuarios, hasta que su lámina lo cambió por una ficha (start-screen.ts), y la ventana «Fauna» de los escenarios (fauna-window.ts).
 *
 * `abrir` guarda la vista, gira el mapa hasta poner el punto en el centro del lienzo y lo acerca; encima del lienzo pone
 * su capa: los diálogos alrededor (dos arriba, dos abajo) y en el centro, bajo el punto, sus botones. Mientras está
 * abierto, la ventana dibuja solo ese punto (`activo`), y la capa tapa el lienzo: los dedos no giran el mapa. «Cancelar»
 * (o Escape) vuelve a la vista de antes, quita la capa y la ventana vuelve a dibujar todos sus puntos.
 */
export class MapFocus {
  private readonly capa: HTMLDivElement;
  private actual: Foco | undefined;
  private antes: MapView | undefined;
  private parar: (() => void) | undefined;
  /** Where a running close animation is going (a new focus or a stop starts from there, not from halfway). */
  private cerrandoA: MapView | undefined;

  constructor(
    private readonly win: MapWindow,
    private readonly o: {
      readonly limits: MapLimits;
      /** A button other than «Cancelar» was pressed. */
      accion(id: string, accion: string): void;
      /** The focus closed (cancelled, or closed by its owner). */
      cerrado?(): void;
    },
  ) {
    this.capa = document.createElement("div");
    this.capa.className = "mf-capa";
    this.capa.hidden = true;
    this.capa.setAttribute("role", "group");
    win.el.querySelector(".nav-canvas")!.append(this.capa);
    this.capa.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-mf]");
      if (!b || b.disabled || !this.actual) return;
      e.stopPropagation();
      const accion = b.dataset.mf!;
      if (accion === "cancelar") this.cerrar();
      else this.o.accion(this.actual.id, accion);
    });
    this.capa.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        this.cerrar();
      }
    });
  }

  /** The focused point's id, if any: the window draws only it. */
  get activo(): string | undefined {
    return this.actual?.id;
  }

  abrir(f: Foco): void {
    if (!this.actual) this.antes = this.cerrandoA ? { ...this.cerrandoA } : { ...this.win.view };
    this.actual = f;
    this.parar?.();
    this.cerrandoA = undefined;
    const v = vistaHacia(f.dir, this.o.limits);
    this.parar = girarVista(this.win, { ...v, zoom: clampZoom(f.zoom, this.o.limits) }, 550, () => (this.parar = undefined));
    const dialogo = (d: FocoDialogo) =>
      `<section class="mf-dialogo"><h3>${esc(d.titulo)}</h3>${d.lineas.map((l) => `<p>${esc(l)}</p>`).join("")}${d.pie ? `<small>${esc(d.pie)}</small>` : ""}</section>`;
    const boton = (a: FocoAccion) =>
      `<button class="mf-b mf-${a.tipo}" data-mf="${esc(a.id)}" aria-label="${esc(a.bloqueo ? `${a.etiqueta} (${a.bloqueo})` : a.etiqueta)}"${a.bloqueo ? " disabled" : ""}>${esc(a.texto)}</button>`;
    const bloqueos = f.acciones.filter((a) => a.bloqueo).map((a) => `<i class="mf-bloqueo"><b aria-hidden="true">⊘</b> ${esc(a.bloqueo!)}</i>`);
    // Two above and two under; with fewer, the first ones above (one above and one under when there are two).
    const ds = f.dialogos.slice(0, 4);
    const arriba = ds.slice(0, Math.ceil(ds.length / 2));
    const abajo = ds.slice(arriba.length);
    this.capa.setAttribute("aria-label", f.titulo);
    this.capa.innerHTML = `<div class="mf-fila mf-arriba">${arriba.map(dialogo).join("")}</div><h2 class="mf-nombre">${esc(f.titulo)}</h2><span class="mf-punto" aria-hidden="true"></span><div class="mf-centro"><div class="mf-botones">${f.acciones.map(boton).join("")}</div>${bloqueos.join("")}</div><div class="mf-fila mf-abajo">${abajo.map(dialogo).join("")}</div>`;
    this.capa.hidden = false;
    this.capa.querySelector<HTMLElement>("button:not([disabled])")?.focus({ preventScroll: true });
  }

  /** Keeps a moving point (an animal) in the middle while focused, with no animation. */
  seguir(dir: MapVec): void {
    // Not while it is still turning towards it.
    if (!this.actual || this.parar) return;
    const v = vistaHacia(dir, this.o.limits);
    this.win.view.yaw = v.yaw;
    this.win.view.elevation = v.elevation;
  }

  /** Closes the focus: back to the view before it (animated unless `animar` is false) with every point again. */
  cerrar(animar = true): void {
    if (!this.actual) {
      // Still going back from the last one: without animation, land on that view now.
      if (!animar && this.cerrandoA) {
        this.parar?.();
        this.parar = undefined;
        Object.assign(this.win.view, this.cerrandoA);
        this.cerrandoA = undefined;
        this.win.draw();
      }
      return;
    }
    this.actual = undefined;
    this.capa.hidden = true;
    this.capa.innerHTML = "";
    this.parar?.();
    const antes = this.antes;
    this.antes = undefined;
    if (antes && animar) {
      this.cerrandoA = antes;
      this.parar = girarVista(this.win, antes, 450, () => {
        this.parar = undefined;
        this.cerrandoA = undefined;
      });
    }
    else {
      if (antes) Object.assign(this.win.view, antes);
      this.parar = undefined;
      this.win.draw();
    }
    this.o.cerrado?.();
  }
}
