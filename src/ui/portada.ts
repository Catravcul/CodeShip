import { portadaClick, portadaRowsHtml } from "./settings-magnate";
import { ICON } from "./icons";
import { onFullscreenChange } from "./pantalla-completa";
import "./portada.css";

/** Where the main cover leads (Berón 2026-12-26: «una portada principal que lleve a los catálogos, simulaciones, historia y guerras»). */
export type DestinoPortada = "simulacion" | "historia" | "guerras";

/** The three catalogues (they were links on the sanctuaries' page until 2026-12-26), each a page of its own. */
export const CATALOGOS = [
  { id: "animales", nombre: "Animales", desc: "Cada especie con sus huesos, sus gestos y sus insecto-humanos", href: "?morfologia", icono: "◉" },
  { id: "personas", nombre: "Personas", desc: "Cada persona con su modelo, sus animaciones, sus comportamientos y sus uniformes", href: "?personas", icono: "♙" },
  { id: "edificios", nombre: "Edificios", desc: "Cada edificio-árbol con sus niveles de detalle, su puerta y sus salas por dentro", href: "?edificios", icono: "⌂" },
] as const;

const MODOS: readonly { id: DestinoPortada; nombre: string; desc: string; icono: string }[] = [
  { id: "simulacion", nombre: "Simulación", desc: "Los santuarios en el mapa del mundo, por elemento", icono: "◎" },
  { id: "historia", nombre: "Historia", desc: "Tus partidas guardadas y los protagonistas", icono: "◈" },
  { id: "guerras", nombre: "Guerras", desc: "Santuarios y ejércitos frente a frente", icono: "⚔" },
];

/**
 * LA PORTADA PRINCIPAL (Berón 2026-12-26: «vamos a cambiar la entrada al juego, tendremos una portada principal que lleve
 * a los catálogos, simulaciones (la portada actual de santuarios), historia y guerras»; plantilla provisional de Berón:
 * tools/civilizacion/, docs/design/portada.md). Es lo primero que sale al cargar: el nombre, «Jugar» (lleva a Historia:
 * seguir una partida o empezar con un protagonista) y seis entradas: Simulación (ui/start-screen.ts), Historia
 * (ui/historia.ts), Guerras (ui/guerras.ts) y los tres catálogos. El engranaje abre los ajustes de la portada
 * (settings-magnate.ts), los mismos que el de la página de santuarios. Sin menú árbol: aún no hay juego.
 */
export class Portada {
  readonly el: HTMLElement;
  private readonly ajustes: HTMLElement;

  constructor(
    root: HTMLElement,
    private readonly ir: (d: DestinoPortada) => void,
  ) {
    this.el = document.createElement("div");
    this.el.className = "pg-pagina portada hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Codeship · portada");
    const modo = (m: (typeof MODOS)[number], i: number) =>
      `<button class="pt-entrada pt-${m.id}" data-ir="${m.id}"><span class="pt-num" aria-hidden="true">0${i + 1}</span><i aria-hidden="true">${m.icono}</i><b>${m.nombre}</b><small>${m.desc}</small></button>`;
    const catalogo = (c: (typeof CATALOGOS)[number], i: number) =>
      `<a class="pt-entrada pt-catalogo" href="${c.href}" data-catalogo="${c.id}"><span class="pt-num" aria-hidden="true">0${i + 4}</span><i aria-hidden="true">${c.icono}</i><b>${c.nombre}</b><small>${c.desc}</small></a>`;
    this.el.innerHTML = `
      <div class="pt-cielo" aria-hidden="true"><span class="pt-sol"></span><span class="pt-globo"></span></div>
      <header class="pg-cabeza"><span class="pg-marca"><b>CODESHIP</b><small>SANTUARIOS</small></span><button class="pg-icono" data-ajustes aria-label="Ajustes" title="Ajustes">${ICON.gear}</button></header>
      <div class="pg-hoja pt-ajustes hidden" role="region" aria-label="Ajustes de la portada"></div>
      <div class="pt-portada">
        <section class="pt-titulo">
          <p class="pg-ceja">TIERRA · AGUA · AIRE · FUEGO · NÚCLEO · ESPACIO · SOL</p>
          <h1>Codeship</h1>
          <p class="pt-lema">Cada santuario recrea el bioma de un elemento, con su gente, sus animales y sus guardianes.</p>
          <button class="pg-primario pt-jugar" data-ir="historia"><span>Jugar</span><small>Seguir una partida o elegir protagonista</small></button>
        </section>
        <nav class="pt-entradas" aria-label="Modos de juego y catálogos">
          <h2 class="pg-ceja">ELIGE TU CAMINO</h2>
          <div class="pt-modos">${MODOS.map(modo).join("")}</div>
          <h2 class="pg-ceja">CATÁLOGOS 3D</h2>
          <div class="pt-catalogos">${CATALOGOS.map(catalogo).join("")}</div>
        </nav>
      </div>`;
    root.appendChild(this.el);
    this.ajustes = this.el.querySelector(".pt-ajustes")!;
    this.el.addEventListener("click", (e) => this.clic(e.target as HTMLElement));
    // Full screen comes and goes asynchronously (and by the system's gesture): redraw its row when it does.
    onFullscreenChange(() => {
      if (!this.ajustes.classList.contains("hidden")) this.ajustes.innerHTML = portadaRowsHtml();
    });
  }

  get visible(): boolean {
    return !this.el.classList.contains("hidden");
  }

  open(): void {
    this.el.classList.remove("hidden");
    document.body.classList.add("in-start");
    this.el.querySelector<HTMLElement>(".pt-jugar")?.focus({ preventScroll: true });
  }

  hide(): void {
    this.el.classList.add("hidden");
  }

  close(): void {
    this.el.remove();
  }

  private clic(t: HTMLElement): void {
    const ir = t.closest<HTMLElement>("[data-ir]");
    if (ir) return this.ir(ir.dataset.ir as DestinoPortada);
    const gear = t.closest<HTMLElement>("[data-ajustes]");
    if (gear) {
      const on = this.ajustes.classList.toggle("hidden") === false;
      gear.innerHTML = on ? "×" : ICON.gear;
      gear.setAttribute("aria-label", on ? "Cerrar los ajustes" : "Ajustes");
      gear.title = gear.getAttribute("aria-label")!;
      if (on) this.ajustes.innerHTML = portadaRowsHtml();
      return;
    }
    if (!this.ajustes.classList.contains("hidden"))
      void portadaClick(t).then((attr) => {
        if (!attr) return;
        this.ajustes.innerHTML = portadaRowsHtml();
        this.ajustes.querySelector<HTMLElement>(`[data-${attr}]`)?.focus({ preventScroll: true });
      });
  }
}
