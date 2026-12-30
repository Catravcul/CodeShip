import { GLIFO } from "./iconos-menu";
import { ICON } from "./icons";
import { portadaClick, portadaRowsHtml } from "./settings-magnate";
import { onFullscreenChange } from "./pantalla-completa";
import "./marco.css";

/**
 * EL MARCO DE LOS MENÚS (Berón 2026-12-26, docs/design/referencias/menus/ y docs/design/portada.md): lo que comparten
 * El Mundo, Simulación, Historia, Guerras y los tres catálogos. Arriba, la marca, las seis páginas (en escritorio), la
 * vuelta y el engranaje con los ajustes de la portada; abajo, en el móvil, las seis páginas en una barra.
 */
export const MARCA = "CastLove";

export type PaginaMenu = "portada" | "simulacion" | "historia" | "guerras" | "personaje" | "catalogos";

const PAGINAS: readonly { readonly id: PaginaMenu; readonly nombre: string; readonly corto: string; readonly hash: string; readonly glifo: string }[] = [
  { id: "portada", nombre: "El Mundo", corto: "Mundo", hash: "", glifo: GLIFO.brujula },
  { id: "simulacion", nombre: "Simulación", corto: "Simulación", hash: "#santuarios", glifo: GLIFO.globo },
  { id: "historia", nombre: "Historia", corto: "Historia", hash: "#historia", glifo: GLIFO.libro },
  { id: "guerras", nombre: "Guerras", corto: "Guerras", hash: "#guerras", glifo: GLIFO.espadas },
  { id: "personaje", nombre: "Personaje", corto: "Personaje", hash: "#personaje", glifo: GLIFO.persona },
  { id: "catalogos", nombre: "Catálogos", corto: "Catálogos", hash: "?morfologia", glifo: GLIFO.cubo },
];

const enlace = (p: (typeof PAGINAS)[number], activa: PaginaMenu, dentro: string) =>
  `<a href="${location.pathname}${p.hash}" data-nav="${p.id}"${p.id === activa ? ' class="on" aria-current="page"' : ""}>${dentro}</a>`;

/** The top bar; with `rotulo`, that name in place of the pages (the world map's, in Berón's design). */
export function cabeceraHtml(activa: PaginaMenu, rotulo?: string): string {
  const volver = activa === "portada" ? "" : `<a class="mc-redondo" data-volver href="${location.pathname}" aria-label="Volver a El Mundo" title="Volver a El Mundo">${GLIFO.volver}</a>`;
  return `<header class="mc-cabeza"><a class="mc-marca" data-nav="portada" href="${location.pathname}" aria-label="${MARCA}: El Mundo">${GLIFO.marca}<b>${MARCA}</b></a>
    ${rotulo ? `<span class="mc-rotulo">${rotulo}</span>` : `<nav class="mc-nav" aria-label="Páginas">${PAGINAS.map((p) => enlace(p, activa, p.nombre)).join("<i aria-hidden=\"true\"></i>")}</nav>`}
    <div class="mc-mandos">${volver}<button class="mc-redondo" data-ajustes aria-label="Ajustes" aria-expanded="false" title="Ajustes">${ICON.gear}</button></div></header>
    <div class="mc-ajustes hidden" role="region" aria-label="Ajustes"></div>`;
}

/** The bottom bar of the phone. */
export const barraHtml = (activa: PaginaMenu): string =>
  `<nav class="mc-barra" aria-label="Páginas">${PAGINAS.map((p) => enlace(p, activa, `${p.glifo}<span>${p.corto}</span>`)).join("")}</nav>`;

/**
 * Wires a page that has `cabeceraHtml` and `barraHtml`: the gear's settings, and the links. With `ir` they change the page
 * in place; without it (the catalogues, pages of their own) they are plain links. Returns what closes the settings: a page
 * hidden by the browser's back must not come back with them open.
 */
export function conectarMarco(el: HTMLElement, ir?: (p: Exclude<PaginaMenu, "catalogos">) => void): () => void {
  const hoja = el.querySelector<HTMLElement>(".mc-ajustes")!;
  const engranaje = el.querySelector<HTMLElement>("[data-ajustes]")!;
  const abrir = (on: boolean): void => {
    hoja.classList.toggle("hidden", !on);
    engranaje.innerHTML = on ? ICON.close : ICON.gear;
    engranaje.setAttribute("aria-expanded", String(on));
    engranaje.setAttribute("aria-label", on ? "Cerrar los ajustes" : "Ajustes");
    engranaje.title = on ? "Cerrar los ajustes" : "Ajustes";
    if (on) hoja.innerHTML = portadaRowsHtml();
  };
  el.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t.closest("[data-ajustes]")) return abrir(hoja.classList.contains("hidden"));
    if (hoja.contains(t))
      return void portadaClick(t).then((attr) => {
        if (!attr) return;
        hoja.innerHTML = portadaRowsHtml();
        hoja.querySelector<HTMLElement>(`[data-${attr}]`)?.focus({ preventScroll: true });
      });
    const a = t.closest<HTMLAnchorElement>("a[data-nav], a[data-volver]");
    // A new tab or window (Ctrl, ⌘, the middle button) is the link's own business.
    if (!a || !ir || e.ctrlKey || e.metaKey || e.shiftKey || a.dataset.nav === "catalogos") return;
    e.preventDefault();
    abrir(false);
    ir((a.dataset.nav as Exclude<PaginaMenu, "catalogos"> | undefined) ?? "portada");
  });
  // Full screen comes and goes asynchronously (and by the system's gesture): redraw its row when it does.
  onFullscreenChange(() => {
    if (!hoja.classList.contains("hidden")) hoja.innerHTML = portadaRowsHtml();
  });
  return () => abrir(false);
}
