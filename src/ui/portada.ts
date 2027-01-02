import { ELEMENTOS, type Elemento } from "@modules/levels/data/elementos";
import { ESCENARIOS_ABIERTOS } from "@modules/levels/data/escenarios";
import { MARCA, barraHtml, cabeceraHtml, conectarMarco } from "./marco";
import { GLIFO, GLIFO_ELEMENTO } from "./iconos-menu";
import { pictureHtml, traerLasDemas } from "./imagenes-menu";
import "./portada.css";

/** Where the main cover leads (Berón 2026-12-26: «una portada principal que lleve a los catálogos, simulaciones, historia y guerras»). */
export type DestinoPortada = "simulacion" | "historia" | "guerras" | "personaje";

const MODOS = [
  { id: "simulacion", nombre: "Simulación", desc: "Explora, planifica y descubre", glifo: GLIFO.arbol },
  { id: "historia", nombre: "Historia", desc: "Vive la aventura", glifo: GLIFO.copo },
  { id: "guerras", nombre: "Guerras", desc: "Estrategia y poder", glifo: GLIFO.espadas },
  { id: "personaje", nombre: "Tu personaje", desc: "Créalo y juega con él", glifo: GLIFO.persona },
  { id: "catalogos", nombre: "Catálogos 3D", desc: "Conoce nuestro mundo", glifo: GLIFO.cubo },
] as const;

/** What the map has of an element, for the line under the filter. */
function sitiosDe(e: Elemento): string {
  const s = ESCENARIOS_ABIERTOS.filter((x) => (e.niveles as readonly string[]).includes(x.nivel)).map((x) => x.nombre.replace(/\s*\(.*\)$/, ""));
  return s.length ? s.join(" · ") : "Próximamente";
}

/**
 * EL MUNDO, LA PORTADA PRINCIPAL (Berón 2026-12-26: «vamos a cambiar la entrada al juego, tendremos una portada principal
 * que lleve a los catálogos, simulaciones (la portada actual de santuarios), historia y guerras»; su diseño,
 * docs/design/referencias/menus/el-mundo.jpg; docs/design/portada.md). Es lo primero que sale al cargar: los tres
 * protagonistas, «Explorar el mundo» (Simulación, en el elemento elegido abajo), las cinco entradas y los elementos. Sin
 * menú árbol: aún no hay juego.
 */
export class Portada {
  readonly el: HTMLElement;
  private elemento: Elemento["id"] = "tierra";

  private cerrarAjustes: (() => void) | undefined;

  constructor(
    root: HTMLElement,
    private readonly ir: (d: DestinoPortada | "portada", elemento?: Elemento["id"]) => void,
  ) {
    this.el = document.createElement("div");
    this.el.className = "pg-pagina portada hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", `${MARCA} · El Mundo`);
    root.appendChild(this.el);
    this.el.addEventListener("click", (e) => this.clic(e.target as HTMLElement));
  }

  /** Its contents, on its first opening: the other pages, the catalogues and a game that starts at once do not load its pictures. */
  private montar(): void {
    const modo = (m: (typeof MODOS)[number]) => {
      const dentro = `${pictureHtml(`modo-${m.id}`, 'alt="" width="368" height="216"')}<i aria-hidden="true">${m.glifo}</i><span><b>${m.nombre}</b><small>${m.desc}</small></span><em aria-hidden="true">${GLIFO.siguiente}</em>`;
      return m.id === "catalogos" ? `<a class="pt-entrada" href="?morfologia" data-catalogo>${dentro}</a>` : `<button class="pt-entrada" data-ir="${m.id}">${dentro}</button>`;
    };
    this.el.innerHTML = `${cabeceraHtml("portada")}
      <main class="pt-portada">
        <section class="pt-heroe">
          ${pictureHtml("mundo", 'class="pt-arte" alt="Doménica, Kushal y Nevaeh ante los santuarios, con un dragón de cada elemento" width="1672" height="590" fetchpriority="high"', "mundo-movil")}
          <div class="pt-titulo">
            <p class="pt-ceja">Tierra · Agua · Aire · Fuego · Núcleo · Espacio · Sol</p>
            <h1>Un mundo <br />por descubrir</h1>
            <p class="pt-lema">Explora santuarios, conoce sus civilizaciones y encuentra tu camino.</p>
            <button class="mc-oro pt-explorar" data-explorar>${GLIFO.brujula}<span>Explorar el mundo</span></button>
          </div>
        </section>
        <nav class="pt-modos" aria-label="Modos de juego y catálogos">${MODOS.map(modo).join("")}</nav>
        <section class="pt-filtro" aria-label="Filtrar por elemento">
          <h2>Filtrar por elemento:</h2>
          <div class="pt-elementos" role="group">${ELEMENTOS.map((e) => `<button class="pt-elemento" data-elige="${e.id}" aria-pressed="false">${GLIFO_ELEMENTO[e.id]}${e.nombre}</button>`).join("")}</div>
          <p class="pt-sitios" role="status"></p>
        </section>
      </main>${barraHtml("portada")}`;
    this.cerrarAjustes = conectarMarco(this.el, (p) => this.ir(p));
    this.elegir(this.elemento);
  }

  get visible(): boolean {
    return !this.el.classList.contains("hidden");
  }

  open(): void {
    if (!this.cerrarAjustes) this.montar();
    this.el.classList.remove("hidden");
    document.body.classList.add("in-start");
    void traerLasDemas(this.el.querySelector<HTMLImageElement>(".pt-arte")!);
  }

  hide(): void {
    this.cerrarAjustes?.();
    this.el.classList.add("hidden");
  }

  close(): void {
    this.el.remove();
  }

  /** A line under the elements (a page that could not load). */
  avisa(texto: string): void {
    this.el.querySelector(".pt-sitios")!.textContent = texto;
  }

  /** Picks an element: «Explorar el mundo» opens the map on it. */
  private elegir(id: Elemento["id"]): void {
    this.elemento = id;
    for (const b of this.el.querySelectorAll<HTMLElement>("[data-elige]")) b.setAttribute("aria-pressed", String(b.dataset.elige === id));
    this.el.querySelector(".pt-sitios")!.textContent = sitiosDe(ELEMENTOS.find((e) => e.id === id)!);
  }

  private clic(t: HTMLElement): void {
    const ir = t.closest<HTMLElement>("[data-ir]");
    if (ir) return this.ir(ir.dataset.ir as DestinoPortada);
    if (t.closest("[data-explorar]")) return this.ir("simulacion", this.elemento);
    const e = t.closest<HTMLElement>("[data-elige]");
    if (e) this.elegir(e.dataset.elige as Elemento["id"]);
  }
}
