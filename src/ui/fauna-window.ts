import type { VistaFauna } from "../escena-propia";
import { onCloseRequest, windowState } from "./hud-windows";
import "./fauna-window.css";

/**
 * LA VENTANA «FAUNA» (Berón 2026-12-17 15:44: «para tener control real de la fauna muévelo a su propia modal y botón en
 * los controles… enlistar los hogares e incluso los miembros y seguir a cada uno… la modal fuera un mapa que muestra ya
 * las posiciones de animales y hogares, al seleccionar un objetivo se muestra encima como un tooltip con el botón para
 * ir»). Un mapa cenital del escenario (su suelo muestreado una vez) con los hogares (cuadrados) y cada animal donde está
 * ahora (círculos, al día mientras está abierta) y ella (triángulo naranja); al lado, la lista de hogares con sus
 * miembros y dónde está el padre. Tocar un hogar o un animal, en el mapa o en la lista, abre su globo con «Ir» (y
 * «Seguir» si es un animal). Del escenario solo usa `VistaFauna` (escena-propia.ts).
 */
const COLOR: Readonly<Record<string, string>> = {
  "oso-polar": "#f4f1e6",
  "foca-anillada": "#8a8f96",
  morsa: "#a0663f",
  beluga: "#ffffff",
  ballena: "#2b3440",
  orca: "#111111",
  arao: "#3a3a3a",
  "gaviota-marfil": "#fffbe8",
  "zorro-artico": "#c9c3b6",
  reno: "#7a5a3a",
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const DONDE = { casa: "en casa", cerca: "fuera, cerca", nomada: "nómada" } as const;
const N = 140;

export class FaunaWindow {
  private readonly el: HTMLDivElement;
  private readonly svg: SVGSVGElement;
  private readonly globo: HTMLDivElement;
  private fondoHecho = false;
  private elegido: string | undefined;
  private timer: number | undefined;

  constructor(
    root: HTMLElement,
    private readonly v: () => VistaFauna,
  ) {
    this.el = document.createElement("div");
    this.el.className = "fauna-win";
    this.el.hidden = true;
    this.el.innerHTML = `<header><h2>Fauna</h2><small></small><button class="fw-cerrar" aria-label="Cerrar">✕</button></header>
      <div class="fw-cuerpo"><div class="fw-mapa"><canvas width="${N}" height="${N}"></canvas><svg></svg><div class="fw-globo" hidden></div></div><div class="fw-lista"></div></div>`;
    root.append(this.el);
    this.svg = this.el.querySelector("svg")!;
    this.globo = this.el.querySelector(".fw-globo")!;
    this.el.querySelector(".fw-cerrar")!.addEventListener("click", () => this.close());
    onCloseRequest("fauna", () => this.close());
    this.el.addEventListener("click", (ev) => {
      const t = (ev.target as HTMLElement).closest<HTMLElement>("[data-id], [data-ir], [data-seguir]");
      if (!t) {
        if ((ev.target as HTMLElement).closest(".fw-mapa")) this.elegir(undefined);
        return;
      }
      if (t.dataset.ir) {
        this.v().ir(t.dataset.ir);
        this.close();
      } else if (t.dataset.seguir) {
        this.v().seguir(t.dataset.seguir);
        this.close();
      } else this.elegir(t.dataset.id);
    });
  }

  get visible(): boolean {
    return !this.el.hidden;
  }

  open(): void {
    const v = this.v();
    this.el.querySelector("header small")!.textContent = v.titulo;
    if (!this.fondoHecho) this.pintarFondo(v);
    this.lista(v);
    this.el.hidden = false;
    windowState("fauna", true);
    this.marcas();
    this.timer = window.setInterval(() => this.marcas(), 400);
  }

  close(): void {
    if (this.el.hidden) return;
    this.el.hidden = true;
    window.clearInterval(this.timer);
    this.elegir(undefined);
    windowState("fauna", false);
  }

  private pintarFondo(v: VistaFauna): void {
    const c = this.el.querySelector("canvas")!.getContext("2d")!;
    const R = v.radio;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = -R + ((i + 0.5) / N) * 2 * R;
        const z = -R + ((j + 0.5) / N) * 2 * R;
        c.fillStyle = Math.hypot(x, z) > R ? "#dfe6ea" : v.fondo(x, z);
        c.fillRect(i, j, 1, 1);
      }
    this.fondoHecho = true;
  }

  private lista(v: VistaFauna): void {
    const an = v.animales();
    this.el.querySelector(".fw-lista")!.innerHTML = v
      .hogares()
      .map(
        (h) => `<section><button class="fw-hogar" data-id="${h.id}"><i style="background:${COLOR[h.especie] ?? "#ccc"}"></i><b>${esc(h.nombreEspecie)}</b><span>${esc(h.nombre)}</span></button>
        <p>${esc(h.padre)}. <em>Cabe hasta ${h.caben}.</em></p>
        <div class="fw-miembros">${an
          .filter((a) => a.especie === h.especie)
          .map((a) => `<button data-id="${a.id}" class="${a.donde}">${esc(a.rol)}${a.donde === "casa" ? "" : ` · ${DONDE[a.donde]}`}</button>`)
          .join("")}</div></section>`,
      )
      .join("");
  }

  /** Map coordinates: x east → right, z south → down, the barrier's circle filling the square. */
  private xy(x: number, z: number): [number, number] {
    const R = this.v().radio;
    return [((x + R) / (2 * R)) * 100, ((z + R) / (2 * R)) * 100];
  }

  /**
   * The markers, moved in place (not rebuilt: a tap that lands while they are redrawn would be lost): a square per home,
   * a circle per animal (dashed if its father is away roaming), her triangle.
   */
  private marcas(): void {
    const v = this.v();
    const NS = "http://www.w3.org/2000/svg";
    if (!this.svg.hasAttribute("viewBox")) this.svg.setAttribute("viewBox", "0 0 100 100");
    const marca = (id: string, tag: "rect" | "circle", clase: string, color: string): SVGElement => {
      let m = this.svg.querySelector<SVGElement>(`[data-id="${CSS.escape(id)}"]`);
      if (!m) {
        m = document.createElementNS(NS, tag);
        m.dataset.id = id;
        m.setAttribute("fill", color);
        if (tag === "rect") {
          m.setAttribute("width", "6");
          m.setAttribute("height", "6");
          this.svg.prepend(m);
        } else {
          m.setAttribute("r", "1.3");
          this.svg.append(m);
        }
      }
      m.setAttribute("class", `${clase}${this.elegido === id ? " on" : ""}`);
      return m;
    };
    for (const q of v.hogares()) {
      const [x, y] = this.xy(q.x, q.z);
      const m = marca(q.id, "rect", "fw-h", COLOR[q.especie] ?? "#ccc");
      m.setAttribute("x", String(x - 3));
      m.setAttribute("y", String(y - 3));
    }
    for (const q of v.animales()) {
      const [x, y] = this.xy(q.x, q.z);
      const m = marca(q.id, "circle", `fw-a ${q.donde}`, COLOR[q.especie] ?? "#ccc");
      m.setAttribute("cx", String(x));
      m.setAttribute("cy", String(y));
    }
    const e = v.ella();
    const [ex, ey] = this.xy(e.x, e.z);
    let ella = this.svg.querySelector<SVGPathElement>(".fw-ella");
    if (!ella) {
      ella = document.createElementNS(NS, "path");
      ella.setAttribute("class", "fw-ella");
    }
    this.svg.append(ella);
    ella.setAttribute("d", `M${ex} ${ey - 2.4} L${ex + 1.8} ${ey + 1.6} L${ex - 1.8} ${ey + 1.6} Z`);
    if (this.elegido) this.ponerGlobo();
  }

  private elegir(id: string | undefined): void {
    this.elegido = id;
    this.el.querySelectorAll(".fw-lista [data-id]").forEach((b) => b.classList.toggle("on", (b as HTMLElement).dataset.id === id));
    if (!id) {
      this.globo.hidden = true;
      return;
    }
    this.marcas();
    this.ponerGlobo(true);
  }

  /** The tooltip over the chosen one: its name, where it is, «Ir» (and «Seguir»). */
  private ponerGlobo(nuevo = false): void {
    const v = this.v();
    const id = this.elegido!;
    const h = v.hogares().find((q) => q.id === id);
    const a = h ? undefined : v.animales().find((q) => q.id === id);
    if (!h && !a) return void (this.globo.hidden = true);
    const [x, y] = this.xy((h ?? a)!.x, (h ?? a)!.z);
    this.globo.style.left = `${Math.min(80, Math.max(20, x))}%`;
    this.globo.style.top = `${y}%`;
    this.globo.classList.toggle("abajo", y < 30);
    if (nuevo || this.globo.hidden)
      this.globo.innerHTML = h
        ? `<b>${esc(h.nombre)}</b><small>${esc(h.desc)}</small><div><button data-ir="${h.id}">Ir</button></div>`
        : `<b>${esc(a!.nombreEspecie)}: ${esc(a!.rol)}</b><small>${DONDE[a!.donde]}</small><div><button data-ir="${a!.id}">Ir</button><button data-seguir="${a!.id}">Seguir</button></div>`;
    this.globo.hidden = false;
  }
}
