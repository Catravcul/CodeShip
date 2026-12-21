import { PLANO_MATRIZ } from "../data/matriz-plano";
import { EdificioArbol, sitioEn, type SitioCentro } from "./edificio-arbol";

/**
 * LA MATRIZ FUNDACIONAL, «SAB-003 — Núcleo del Santuario», el tercer edificio-árbol de la sabana, según las 20 láminas de
 * Berón (2026-12-21, «sigue con el siguiente edificio»): manda la 00 (geometría general) y sus cotas, no sus píxeles
 * (dibuja el doble de ancho). 260 × 200 m de planta y 180 m de alto sobre tres árboles vivos: A en el medio y B y C 30 m
 * detrás, a 85 m a cada lado. Siete bandas (N1 a N7, de 46 a 180 m): N1 producción vital y cocina, N2 residencia, N3
 * ingeniería y talleres, N4 coordinación y la sala circular central (Ø 48 m) con el tronco luminoso, N5 formación, N6
 * investigación y salud, N7 energía: los tres captadores solares y el embudo que recoge el agua del aire, que cae por el
 * tronco de A al manantial de su pie.
 *
 * Nuestro: por dónde se sube (las láminas no lo dibujan): una escalera de caracol alrededor de cada tronco, de cubierta en
 * cubierta, y la de A desde el suelo; los puentes cubiertos a 46 y 96 m; qué banda va en qué árbol; el sitio en la sabana.
 *
 * Modelado por código (tools/blender/matriz_fundacional.py → public/modelos/matriz-fundacional.glb.gz), que escribe
 * también el plano por donde se anda (data/matriz-plano.ts). Puro.
 */
export const LAMINAS_MATRIZ = "Berón 2026-12-21: «SAB-003 Matriz Fundacional», plantillas 00 (manda) a 20";

export const MEDIDAS_MATRIZ = { anchoM: 260, fondoM: 200, altoM: 180 } as const;

export const EDIFICIO_MATRIZ = new EdificioArbol(PLANO_MATRIZ, {
  en: { x: 300, z: 30, yaw: 0 },
  llano: { r: 142, funde: 175 },
  patio: { bx: -18, by: 6, r: 9 },
});
export const pisoMatriz = (x: number, z: number, y: number): number | "pared" | undefined => EDIFICIO_MATRIZ.piso(x, z, y);

const sitio = (id: string, en: (typeof PLANO_MATRIZ.pisos)[number]["id"], d: number, grados: number, nombre: string, desc: string): SitioCentro =>
  sitioEn(EDIFICIO_MATRIZ, `matriz:${id}`, en, d, (grados * Math.PI) / 180, nombre, desc);

/** The Mapa's places in it. */
export const SITIOS_MATRIZ: readonly SitioCentro[] = [
  { id: "matriz:entrada", nombre: "La Matriz Fundacional", desc: "El núcleo del santuario: tres árboles de 180 m con sus salas de cristal, puentes cubiertos y captadores. La escalera sube alrededor del árbol central, junto a la cascada", ...EDIFICIO_MATRIZ.aEscena(-34, 10), y: 0, mira: EDIFICIO_MATRIZ.aEscena(-15, 2) },
  sitio("cocina", "A-n1", 22, -60, "La cocina comunitaria (N1)", "Producción vital: la sala de arcos alrededor del árbol central, a 46 m"),
  sitio("residencia", "B-n2", 14, 112, "La residencia (N2)", "La sala de arcos del árbol oeste, a 62 m"),
  sitio("talleres", "C-n3", 16, 90, "Los talleres (N3)", "Ingeniería y fabricación, en la sala de arcos del árbol este, a 78 m"),
  sitio("salon", "A-n4", 19, -90, "La sala circular central (N4)", "La cúpula de 48 m con el tronco luminoso, donde se coordina el santuario"),
  sitio("formacion", "B-n4", 13, 90, "La cúpula de formación (N5)", "Aulas bajo la cúpula del árbol oeste, a 96 m"),
  sitio("investigacion", "A-n6", 31, -90, "Investigación y salud (N6)", "Las dos cúpulas de laboratorio sobre la sala central, a 138 m"),
  sitio("energia", "A-n7", 17.5, -60, "Energía y captación (N7)", "La terraza bajo los captadores solares y el embudo de agua, a 160 m"),
];
