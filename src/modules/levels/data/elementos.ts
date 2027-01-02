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
  readonly niveles: readonly LevelId[];
}

export const ELEMENTOS: readonly Elemento[] = [
  { id: "tierra", nombre: "Tierra", niveles: ["terrestre"] },
  { id: "agua", nombre: "Agua", niveles: ["marino"] },
  { id: "aire", nombre: "Aire", niveles: ["aereo"] },
  { id: "fuego", nombre: "Fuego", niveles: ["subterraneo"] },
  { id: "nucleo", nombre: "Núcleo", niveles: ["nucleo"] },
  { id: "espacio", nombre: "Espacio", niveles: ["espacio"] },
  { id: "sol", nombre: "Sol", niveles: ["sol"] },
];

/** The element a sanctuary belongs to. */
export const elementoDe = (nivel: string): Elemento | undefined => ELEMENTOS.find((e) => (e.niveles as readonly string[]).includes(nivel));
