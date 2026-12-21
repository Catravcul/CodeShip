import { ASIENTOS_RESIDENCIAS, CAMAS_RESIDENCIAS, PLANO_RESIDENCIAS } from "../data/residencias-plano";
import { EdificioArbol, sitioEn, type SitioCentro } from "./edificio-arbol";

/**
 * LAS RESIDENCIAS COMUNITARIAS, «SAB-004», el cuarto edificio-árbol de la sabana, según el dossier V2.0 de Berón y sus láminas
 * S02–S20 (2026-12-21, «se pueden distribuir entre el maestro y el nuevo edificio de residencias, créalo a detalle siguiendo
 * el plan»). Manda que la captura se vea como la lámina (las cotas son orientativas): tres árboles vivos separados, sin
 * cimentación común, donde los dibuja la planta de S03: A01 (0, 0) de 60 m, A02 (−39,5, −7,2) de 48 m y A03 (35,9, 17,2) de 42 m; nueve cubiertas a 19/27/35/43 m (≥ 15 m libres para la
 * fauna); las 24 viviendas en cúpula de cristal (S04: compacta Ø 6, estándar Ø 9, amplia Ø 12 y especial Ø 15), cada una en
 * su balcón al borde de una cubierta; el comedor comunitario alrededor del tronco luminoso de A01 (S12), los invernaderos
 * (S06), la cúpula de crianza (S05), los puentes curvos (S08), las hojas solares (S09) y el embudo que recoge el agua del aire
 * y cae en cascada al estanque (S10).
 *
 * Nuestro: por dónde se sube: del suelo a A01-N1 y A01-N2, la torre de S08 («rampa espiral integrada»), una columna viva
 * junto a A01 con su escalera y un rellano a cada cubierta (así el comedor queda abierto como en S12); más arriba y en A02
 * y A03, una escalera de caracol alrededor del tronco; qué vivienda va en qué cubierta y a qué lado (S12 da cuántas por cubierta); los muebles de dentro; el sitio en
 * la sabana. Fuera: BIO-001, el Comandante del Agua (el dossier lo deja pendiente de su diseño biológico).
 *
 * Modelado por código (tools/blender/residencias_comunitarias.py → public/modelos/residencias.glb.gz), que escribe también el
 * plano por donde se anda, sus camas y sus sillas (data/residencias-plano.ts). Puro.
 */
export const LAMINAS_RESIDENCIAS = "Berón 2026-12-21: «SAB-004 Residencias Comunitarias», dossier V2.0 (manda su imagen original y sus cotas) y láminas S02 a S20";

export const MEDIDAS_RESIDENCIAS = { anchoM: 110, fondoM: 85, altoM: 60, viviendas: 24, plazas: 64 } as const;

export const EDIFICIO_RESIDENCIAS = new EdificioArbol(PLANO_RESIDENCIAS, {
  en: { x: -130, z: 175, yaw: 2.49 },
  llano: { r: 82, funde: 110 },
  patio: { bx: -4, by: -11, r: 7 },
});
export const pisoResidencias = (x: number, z: number, y: number): number | "pared" | undefined => EDIFICIO_RESIDENCIAS.piso(x, z, y);

const sitio = (id: string, en: (typeof PLANO_RESIDENCIAS.pisos)[number]["id"], d: number, grados: number, nombre: string, desc: string): SitioCentro =>
  sitioEn(EDIFICIO_RESIDENCIAS, `residencias:${id}`, en, d, (grados * Math.PI) / 180, nombre, desc);

/** The Mapa's places in it. */
export const SITIOS_RESIDENCIAS: readonly SitioCentro[] = [
  { id: "residencias:entrada", nombre: "Las Residencias Comunitarias", desc: "Tres árboles vivos con 24 viviendas en cúpula de cristal, el comedor comunitario, invernaderos y puentes. La escalera sube por su torre junto al árbol mayor", ...EDIFICIO_RESIDENCIAS.aEscena(-4, -20), y: 0, mira: EDIFICIO_RESIDENCIAS.aEscena(0, 0) },
  sitio("comedor", "A01-N1", 9.6, 130, "El comedor comunitario", "Mesas redondas alrededor del tronco luminoso, bajo los arcos de cristal, a 19 m"),
  sitio("talleres", "A01-N2", 9.6, 100, "Talleres e invernadero", "Mesas de trabajo y el invernadero del árbol mayor, a 27 m"),
  sitio("reunion", "A01-N3", 10.6, 210, "La sala de reunión", "Sofás alrededor del tronco, entre viviendas, a 35 m"),
  sitio("biblioteca", "A01-N4", 11, 150, "La biblioteca de barrio", "Estanterías y mesas de estudio en la cubierta más alta, a 43 m"),
  sitio("despensa", "A02-N1", 8.4, 25, "La cocina auxiliar y despensa", "Junto al puente, a 19 m"),
  sitio("huerto", "A02-N2", 8.6, 300, "El gran invernadero", "La cúpula de cristal llena de cultivos y frutales del árbol oeste, a 27 m"),
  sitio("mirador", "A02-N3", 9, 130, "Los miradores", "Bancos sobre la sabana, a 35 m"),
  sitio("salud", "A03-N1", 8.2, 60, "Salud y espacios infantiles", "El árbol este, a 19 m"),
  sitio("crianza", "A03-N2", 8.4, 270, "La cúpula de crianza", "Juego, lectura y familia en el árbol este, a 27 m"),
];

/** A place to sleep or sit, from the plan: where, its height, which way and the free spot one steps onto it from. */
export interface Puesto {
  readonly piso: string;
  readonly bx: number;
  readonly by: number;
  readonly z: number;
  /** Plan angle: of the bed's head (lying), or the way the chair faces (sitting). */
  readonly a: number;
  readonly ax: number;
  readonly ay: number;
}

/** The homes' beds, by home (V01…V24), each with its sleeping spots. */
export const CAMAS_POR_VIVIENDA: ReadonlyMap<string, readonly Puesto[]> = (() => {
  const m = new Map<string, Puesto[]>();
  for (const c of CAMAS_RESIDENCIAS) {
    const p: Puesto = { piso: c.piso, bx: c.bx, by: c.by, z: c.z, a: c.cabecera, ax: c.ax, ay: c.ay };
    m.set(c.piso, [...(m.get(c.piso) ?? []), p]);
  }
  return m;
})();
/** The dining hall's chairs. */
export const SILLAS_COMEDOR: readonly Puesto[] = ASIENTOS_RESIDENCIAS.filter((s) => s.piso === "A01-N1").map((s) => ({ piso: s.piso, bx: s.bx, by: s.by, z: s.z, a: s.mira, ax: s.ax, ay: s.ay }));
