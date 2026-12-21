import { PLANO_MATRIZ } from "../data/matriz-plano";
import { EdificioArbol, sitioEn, type SitioCentro } from "./edificio-arbol";

/**
 * LA MATRIZ FUNDACIONAL, «SAB-003 — Núcleo del Santuario», el tercer edificio-árbol de la sabana. Rehecha (2026-12-21)
 * desde su CONCEPTO ORIGINAL (docs/design/referencias/matriz-fundacional/original.jpg), que el dossier V2.0 de Berón pone
 * por encima de las láminas numeradas: «Decisiones explícitas y modelo aprobado > concepto original > documentos maestros
 * vigentes > láminas ilustrativas». Y Berón (2026-12-21): «las medidas son orientativas, lo importante es que en la captura
 * se vean iguales», así que todo está ajustado a la imagen con su cámara calibrada (superponiendo el render): B y C a
 * 101 m a cada lado y 30 m detrás; el anillo de los puentes a 60 m; el salón a 83 m (cubierta Ø 72 m, cristal Ø 60 m y
 * 39 m de alto); las cápsulas Ø 38–42 m a 85 y 121 m; los invernaderos Ø 54 m a 86 m; los captadores de B y C Ø 64 m a
 * 144 m; la copa de A hasta ~190 m. De la imagen también: los troncos de tallos entrelazados en reloj de arena con sus
 * raíces en campana, el cáliz de ramas bajo el salón, el invernadero y la cápsula colgante de cada árbol lateral, la
 * mariposa de A, la cascada por el
 * frente de A y el manantial escalonado.
 *
 * Nuestro: por dónde se sube (la imagen no lo dibuja): el caracol alrededor de la cintura de A desde el suelo hasta el
 * anillo, la puerta entre sus tallos y el caracol por su hueco hasta el salón; los caracoles de las cápsulas altas y los
 * de B y C (del rellano del puente a la cápsula colgante, y por su poste a la plataforma); qué hay en cada sala; el sitio.
 *
 * Modelado por código (tools/blender/matriz_fundacional.py → public/modelos/matriz-fundacional.glb.gz), que escribe
 * también el plano por donde se anda (data/matriz-plano.ts). Puro.
 */
export const LAMINAS_MATRIZ = "Berón 2026-12-21: «SAB-003 Matriz Fundacional», dossier V2.0: manda el concepto original; las plantillas 00 a 20, ilustrativas";

export const MEDIDAS_MATRIZ = { anchoM: 260, fondoM: 200, altoM: 180 } as const;

export const EDIFICIO_MATRIZ = new EdificioArbol(PLANO_MATRIZ, {
  en: { x: 300, z: 30, yaw: 0 },
  llano: { r: 170, funde: 175 }, // out to its lake (the cheetahs' home is beyond)
  patio: { bx: 28, by: -10, r: 9 },
});
export const pisoMatriz = (x: number, z: number, y: number): number | "pared" | undefined => EDIFICIO_MATRIZ.piso(x, z, y);

const sitio = (id: string, en: (typeof PLANO_MATRIZ.pisos)[number]["id"], d: number, grados: number, nombre: string, desc: string): SitioCentro =>
  sitioEn(EDIFICIO_MATRIZ, `matriz:${id}`, en, d, (grados * Math.PI) / 180, nombre, desc);

/** The Mapa's places in it. */
export const SITIOS_MATRIZ: readonly SitioCentro[] = [
  { id: "matriz:entrada", nombre: "La Matriz Fundacional", desc: "El núcleo del santuario: tres árboles vivos de hasta 180 m con el salón de cristal, sus cápsulas y los puentes. Se entra por el hueco entre los tallos del árbol central y la escalera sube por dentro de su tronco hueco", ...EDIFICIO_MATRIZ.aEscena(36, -23), y: 0, mira: EDIFICIO_MATRIZ.aEscena(17, -10) },
  sitio("anillo", "A-n1", 16, 230, "El anillo de los puentes", "A 60 m, dentro del jarrón del árbol central: los puentes salen entre sus tallos a los árboles de los lados"),
  sitio("salon", "A-n4", 12, -90, "El salón central (N4)", "La cúpula de 66 m con el árbol de luz, donde se reúne y coordina el santuario, a 83 m"),
  sitio("talleres", "A-oeste", 3, 0, "Los talleres", "Ingeniería, reparación y biofabricación en la cápsula oeste del salón"),
  sitio("salud", "A-este", 3, 180, "Salud e investigación", "La cápsula este del salón: análisis, regeneración y recuperación"),
  sitio("biblioteca", "A-biblioteca", 5, -90, "La biblioteca (N5)", "Formación: la cápsula alta del oeste, llena de libros, a 120 m"),
  sitio("energia", "A-control", 5, -90, "Control de la energía (N7)", "La cápsula alta del este, bajo el captador mariposa: conversión, almacenamiento y control"),
  sitio("cocina", "B-n2", 4, 100, "La cocina y el comedor", "La cápsula colgante del árbol oeste, a 71 m"),
  sitio("residencia", "C-n2", 4, 280, "La residencia", "La cápsula colgante del árbol este, a 71 m: descanso de visitantes y migrantes"),
  sitio("invernadero-oeste", "B-n3", 21, 90, "El invernadero oeste", "Producción vital: la cúpula de cultivo del árbol oeste, a 86 m"),
  sitio("invernadero-este", "C-n3", 21, 90, "El invernadero este", "La cúpula de cultivo del árbol este, a 86 m"),
];
