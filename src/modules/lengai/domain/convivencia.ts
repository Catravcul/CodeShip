import { ESCALA_CONVIVENCIA as K, PLANO_CONVIVENCIA } from "../data/convivencia-plano";
import { EdificioArbol, sitioEn, type SitioCentro } from "./edificio-arbol";

/**
 * EL CENTRO DE CONVIVENCIA, «SAB-005», el quinto edificio-árbol de la sabana, según el dossier V1.1 de Berón y sus láminas
 * (2026-12-21, docs/design/referencias/convivencia/): manda la imagen base aprobada (original.jpg) y que la captura se vea como
 * la lámina; las medidas son orientativas. Tres árboles colosales separados (oeste, centro al fondo, este), el árbol de agua
 * BIO-001 que sube de su lago por anillos alineados en las cubiertas, el anfiteatro cubierto con su membrana violeta y arcos
 * dorados como protagonista, cubiertas a varias alturas unidas por pasarelas y puentes, cúpulas de cristal, faroles,
 * pendones morados, enredaderas y flores.
 *
 * Exterior e interior son mundos aparte (Berón 2026-12-21): aquí solo el exterior, con salas ficticias tras el cristal; las 14
 * salas reales (S04–S07) son otra escena (tools/blender/convivencia_salas.py).
 *
 * Nuestro: por dónde se sube (ocho tramos rectos de escalera: del patio a la plaza, de la plaza a la cubierta N3 del árbol
 * central y de ahí al pabellón de N4; y los que llevan a las demás cubiertas, desde 2026-12-27); el sitio en la sabana.
 *
 * Se alza al doble de lo que miden sus láminas (Berón 2026-12-27: «se incrementaría la escala de todo el grupo excepto muebles,
 * de ese modo tenemos más espacio para todos los muebles y el exterior conserva su forma»); muebles, barandillas y escalones, a
 * su tamaño.
 *
 * Modelado por código (tools/blender/centro_convivencia.py → public/modelos/convivencia.glb.gz), que escribe también el plano
 * por donde se anda (data/convivencia-plano.ts). Puro.
 */
export const LAMINAS_CONVIVENCIA = "Berón 2026-12-21: «SAB-005 Centro de Convivencia», dossier V1.1, imagen base aprobada, vistas de día y láminas S01–S07, S10–S16";

export const EDIFICIO_CONVIVENCIA = new EdificioArbol(PLANO_CONVIVENCIA, {
  en: { x: -150, z: -300, yaw: 0.6 },
  llano: { r: 62 * K, funde: 85 * K },
  patio: { bx: -7 * K, by: -32.5 * K, r: 8 }, // (at the foot of its great flight)
});
export const pisoConvivencia = (x: number, z: number, y: number): number | "pared" | undefined => EDIFICIO_CONVIVENCIA.piso(x, z, y);

const sitio = (id: string, en: (typeof PLANO_CONVIVENCIA.pisos)[number]["id"], d: number, grados: number, nombre: string, desc: string): SitioCentro =>
  sitioEn(EDIFICIO_CONVIVENCIA, `convivencia:${id}`, en, d * K, (grados * Math.PI) / 180, nombre, desc);

/** The Mapa's places in it. */
export const SITIOS_CONVIVENCIA: readonly SitioCentro[] = [
  { id: "convivencia:entrada", nombre: "El Centro de Convivencia", desc: "Tres árboles colosales, el árbol de agua sobre su lago y el anfiteatro cubierto. La escalera sube desde el patio a la plaza", ...EDIFICIO_CONVIVENCIA.aEscena(-7, -36), y: 0, mira: EDIFICIO_CONVIVENCIA.aEscena(-7, 0) },
  sitio("plaza", "plaza", 3, 200, "La plaza", "El nivel principal, entre el árbol de agua y el anfiteatro, a 33 m"),
  sitio("agua", "agua", 7, 120, "El anillo del árbol de agua", "El tronco de agua sube del lago por el hueco de la cubierta"),
  sitio("oeste", "oeste", 5, 60, "La cubierta del árbol oeste", "Flores y faroles bajo la copa del árbol oeste"),
  sitio("salas", "centro", 6, 250, "Las salas del árbol central", "Talleres, juegos y lectura tras el cristal, a 33 m"),
  sitio("n3", "centro-3", 8, 300, "La cubierta alta", "Sobre las salas, a 43 m"),
  sitio("pabellon", "centro-4", 5, 330, "El pabellón de arcos", "En lo alto del árbol central, a 52 m"),
];
