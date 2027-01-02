import type { Level } from "@modules/levels/domain/level";
import type { Escenario } from "@modules/levels/data/escenarios";
import { elementoDe, type Elemento } from "@modules/levels/data/elementos";
import { GLIFO, GLIFO_ELEMENTO } from "./iconos-menu";
import { PORTADAS } from "./loading-pictures";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const COLOR: Readonly<Record<Elemento["id"], string>> = { tierra: "#f6c04a", agua: "#5db8f2", aire: "#bfe0ee", fuego: "#f0632f", nucleo: "#c9b6f2", espacio: "#eaf0ff", sol: "#ffc83d" };
/** The emblems of their own (the others wear their element's). */
const EMBLEMA: Readonly<Record<string, { readonly glifo: string; readonly color: string }>> = {
  "polo-dragon": { glifo: GLIFO.copo, color: "#7fd0ff" },
  selva: { glifo: GLIFO.hoja, color: "#7fd86f" },
  "earth-medium": { glifo: GLIFO.arbol, color: "#c9a86a" },
  fondo: { glifo: GLIFO.ola, color: "#5db8f2" },
  planta: { glifo: GLIFO.nucleo, color: "#5db8f2" },
  isla: { glifo: GLIFO.arbol, color: "#8fdc9a" },
  oasis: { glifo: GLIFO.agua, color: "#b98cff" },
  ring: { glifo: GLIFO.edificio, color: "#ffc83d" },
};
/** Berón's pictures (public/portada/); a place without one shows its loading cover (loading-pictures.ts). */
const FOTO: Readonly<Record<string, string>> = { sabana: "modo-simulacion", "polo-dragon": "mini-hielo", reino: "mini-aire", fondo: "mini-agua" };

const emblema = (id: string, nivel: string) => {
  const e = elementoDe(nivel)?.id ?? "tierra";
  return EMBLEMA[id] ?? { glifo: GLIFO_ELEMENTO[e], color: COLOR[e] };
};
const svgUrl = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg.trim().replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))}`;

const imagenes = new Map<string, { img: HTMLImageElement; lista: boolean }>();
/** A point's emblem to draw on the map: its colour and, once decoded (`alCargar`), its picture. */
export function marcaDe(id: string, nivel: string, alCargar: () => void): { readonly color: string; readonly img: HTMLImageElement | undefined } {
  const { glifo, color } = emblema(id, nivel);
  let m = imagenes.get(id);
  if (!m) {
    const nueva = { img: new Image(52, 52), lista: false };
    m = nueva;
    imagenes.set(id, nueva);
    nueva.img.onload = () => {
      nueva.lista = true;
      alCargar();
    };
    nueva.img.src = svgUrl(glifo.replace("<svg ", '<svg width="52" height="52" ').replaceAll("currentColor", color));
  }
  return { color, img: m.lista ? m.img : undefined };
}

function foto(id: string, nivel: Level["id"]): string {
  if (FOTO[id]) return `${import.meta.env.BASE_URL}portada/${FOTO[id]}.webp`;
  const areas = PORTADAS[nivel as keyof typeof PORTADAS] ?? [];
  const svg = (areas.find((a) => a.area === id) ?? areas[0])?.svg;
  return svg ? svgUrl(svg) : "";
}

export interface DatosFicha {
  readonly id: string;
  readonly level: Level;
  readonly escenario: Escenario | undefined;
  readonly nombre: string;
  /** Why it cannot be entered. */
  readonly candado: string | undefined;
  /** A line over the buttons (the kept game it continues). */
  readonly nota: string | undefined;
}

export interface AccionFicha {
  readonly id: "ir" | "nueva" | "cancelar";
  readonly texto: string;
  /** Its accessible name («Entrar: La Sabana»). */
  readonly etiqueta: string;
  readonly apagada?: boolean;
}

/**
 * LA FICHA DE UN SANTUARIO en el mapamundi (start-screen.ts; Berón 2026-12-26,
 * docs/design/referencias/menus/mapa-del-mundo.jpg): su imagen, su emblema y su nombre, dónde está, de qué santuario es
 * y su clima, una frase, y «Entrar» y «Cancelar». Lo demás que se sabía de él (el sitio exacto, el peligro, la forma, lo
 * que tiene de la ley y la fuente), plegado en «Más datos».
 */
export function fichaHtml(d: DatosFicha): string {
  const { level: l, escenario: e } = d;
  const { glifo, color } = emblema(d.id, l.id);
  const src = foto(d.id, l.id);
  const dato = (icono: string, texto: string) => `<li>${icono}<span>${esc(texto)}</span></li>`;
  return `${src ? `<img class="ss-foto" src="${esc(src)}" alt="" />` : ""}<div class="ss-texto">
    <h2><i style="color:${color}" aria-hidden="true">${glifo}</i>${esc(d.nombre)}</h2>
    <ul class="ss-datos">${dato(GLIFO.lugar, e?.lugar ?? l.geo.donde)}${dato(GLIFO.montes, l.name)}${e ? dato(GLIFO.sol, `Clima: ${e.clima}`) : ""}</ul>
    <p class="ss-desc">${esc(e?.lema ?? e?.desc ?? l.desc)}</p>
    <details class="ss-mas"><summary>Más datos</summary><p>${esc(e?.desc ?? l.desc)}</p><p>${esc(e?.donde ?? l.geo.donde)}</p><p>Peligro ${esc(l.danger)}. Forma: ${esc(l.topology)}.</p><div class="ss-ley"></div>${l.reality === "ficcion" ? "<p>Mundo de ficción; lo que se construye en él es real donde las reglas lo piden.</p>" : ""}<small>${esc(l.source)}</small></details></div>
    ${d.candado ? `<p class="ss-candado"><b aria-hidden="true">⊘</b> ${esc(d.candado)}</p>` : ""}${d.nota ? `<p class="ss-nota">${esc(d.nota)}</p>` : ""}`;
}

export const accionesHtml = (acciones: readonly AccionFicha[]): string =>
  `<div class="ss-acciones">${acciones.map((a) => `<button class="ss-b ss-${a.id}" data-mf="${a.id}" aria-label="${esc(a.etiqueta)}"${a.apagada ? " disabled" : ""}>${esc(a.texto)}</button>`).join("")}</div>`;
