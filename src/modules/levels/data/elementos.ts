import type { LevelId } from "./levels";

/**
 * LOS ELEMENTOS DE LOS SANTUARIOS (D-C6, Berón 2026-12-25, docs/canon/decisiones.md): «Tierra → Agua → Aire → Fuego →
 * Núcleo, luego Espacio y Sol (números provisionales); puede haber más de un santuario por elemento». Son el carrusel de
 * la página de santuarios (ui/start-screen.ts, Berón 2026-12-26: «un carrousel horizontal con cada elemento y en el mapa
 * mundi solo se mostrarían los que pertenecen a ese elemento»). Fuego es el 4, el subterráneo (canon/universo.md: «los
 * de Fuego, oasis subterráneos y otros ambientes geotérmicos»). Cada elemento lista sus santuarios (`niveles`): hoy uno
 * por elemento; uno nuevo del mismo elemento se añade a su lista.
 */
export interface Elemento {
  readonly id: "tierra" | "agua" | "aire" | "fuego" | "nucleo" | "espacio" | "sol";
  readonly nombre: string;
  /** Its glyph on the carousel's chip. */
  readonly icono: string;
  readonly niveles: readonly LevelId[];
}

export const ELEMENTOS: readonly Elemento[] = [
  { id: "tierra", nombre: "Tierra", icono: "⛰", niveles: ["terrestre"] },
  { id: "agua", nombre: "Agua", icono: "≈", niveles: ["marino"] },
  { id: "aire", nombre: "Aire", icono: "☁", niveles: ["aereo"] },
  { id: "fuego", nombre: "Fuego", icono: "🔥", niveles: ["subterraneo"] },
  { id: "nucleo", nombre: "Núcleo", icono: "◉", niveles: ["nucleo"] },
  { id: "espacio", nombre: "Espacio", icono: "✦", niveles: ["espacio"] },
  { id: "sol", nombre: "Sol", icono: "☀", niveles: ["sol"] },
];

/** The element a sanctuary belongs to. */
export const elementoDe = (nivel: string): Elemento | undefined => ELEMENTOS.find((e) => (e.niveles as readonly string[]).includes(nivel));
