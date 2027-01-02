import { ASIENTOS_RESIDENCIAS, CAMAS_RESIDENCIAS, ESCALA_RESIDENCIAS as K, PLANO_RESIDENCIAS } from "../data/residencias-plano";
import { EdificioArbol, sitioEn, type SitioCentro } from "./edificio-arbol";

/**
 * LAS RESIDENCIAS COMUNITARIAS, «SAB-004», el cuarto edificio-árbol de la sabana. Primero el dossier V2.0 de Berón y sus
 * láminas S02–S20 (2026-12-21); desde el 2026-12-22 manda su lámina N2 (el exterior de noche sobre blanco, siete vistas:
 * «lo primordial es máxima similitud modelo/diseño», las medidas y las reglas son secundarias). Como la dibuja N2: tres
 * árboles vivos en fila, A01 (0, 0) de 52 m a la derecha, A03 (−40, −3) de 21 m en medio y A02 (−68, 1) de 43 m a la
 * izquierda, de pie sobre una campana de raíces; ocho cubiertas de 10,5 a 35,5 m unidas por pasarelas curvas; 18
 * viviendas en cúpula de cristal (las mismas 64 plazas, en cúpulas más grandes), los dos invernaderos, la cúpula de
 * crianza, las dos hojas solares y la cascada azul que cae de la cubierta del invernadero a su estanque.
 *
 * Fuera y dentro son mundos aparte (Berón 2026-12-21): por fuera cada cúpula enseña la sala pintada por dentro de su
 * cristal (la ficción del interior); la sala de verdad se carga al entrar (salas-interiores.ts).
 *
 * Nuestro: por dónde se sube (N2 no dibuja escalera): del suelo a A01-N1 una escalera de caracol escondida dentro de la
 * campana de raíces de A01, alrededor de su núcleo, con el pie hacia el patio por un hueco entre las raíces; más arriba,
 * caracoles alrededor de los troncos; qué vivienda va en qué cubierta; los muebles; el sitio en la sabana. Fuera:
 * BIO-001, el Comandante del Agua.
 *
 * Se alza 1,4 veces más grande de lo que miden sus láminas (Berón 2026-12-27: «se incrementaría la escala de todo el grupo
 * excepto muebles»): muebles, barandillas y escalones, a su tamaño. Las alturas de arriba son las de la lámina.
 *
 * Modelado por código (tools/blender/residencias_comunitarias.py → public/modelos/residencias.glb.gz), que escribe también el
 * plano por donde se anda, sus camas y sus sillas (data/residencias-plano.ts). Puro.
 */
export const LAMINAS_RESIDENCIAS = "Berón 2026-12-21/22: «SAB-004 Residencias Comunitarias», dossier V2.0, láminas S02 a S20 y su exterior de noche N2 (manda N2)";

export const MEDIDAS_RESIDENCIAS = { anchoM: 110 * K, fondoM: 57 * K, altoM: 52 * K, viviendas: 18, plazas: 64 } as const;

export const EDIFICIO_RESIDENCIAS = new EdificioArbol(PLANO_RESIDENCIAS, {
  en: { x: -130, z: 175, yaw: 2.49 },
  llano: { r: 92 * K, funde: 118 * K },
  patio: { bx: -4 * K, by: -11 * K, r: 9 },
});
export const pisoResidencias = (x: number, z: number, y: number): number | "pared" | undefined => EDIFICIO_RESIDENCIAS.piso(x, z, y);

const sitio = (id: string, en: (typeof PLANO_RESIDENCIAS.pisos)[number]["id"], d: number, grados: number, nombre: string, desc: string): SitioCentro =>
  sitioEn(EDIFICIO_RESIDENCIAS, `residencias:${id}`, en, d * K, (grados * Math.PI) / 180, nombre, desc);

/** The Mapa's places in it. */
export const SITIOS_RESIDENCIAS: readonly SitioCentro[] = [
  { id: "residencias:entrada", nombre: "Las Residencias Comunitarias", desc: "Tres árboles vivos con 18 viviendas en cúpula de cristal, el comedor comunitario, invernaderos, pasarelas y una cascada azul. La escalera sube por dentro de las raíces del árbol mayor", ...EDIFICIO_RESIDENCIAS.aEscena(-4, -20), y: 0, mira: EDIFICIO_RESIDENCIAS.aEscena(0, 0) },
  sitio("comedor", "A01-N1", 8, 250, "El comedor comunitario", "Mesas redondas alrededor del árbol mayor, en la cubierta más baja, a 14,7 m"),
  sitio("talleres", "A01-N2", 8, 0, "Talleres e invernadero", "Mesas de trabajo, el gran invernadero y el cáliz de donde cae la cascada, a 26,6 m"),
  sitio("reunion", "A01-N3", 7.5, 210, "La sala de reunión", "Sofás alrededor del tronco, entre viviendas, a 39,9 m"),
  sitio("biblioteca", "A01-N4", 8, 180, "La biblioteca de barrio", "Estanterías y mesas de estudio en la cubierta más alta, a 49,7 m"),
  sitio("despensa", "A02-N1", 7, 180, "La cocina auxiliar y despensa", "En el árbol oeste, junto a su invernadero, a 21 m"),
  sitio("huerto", "A02-N2", 5.5, 250, "El huerto del árbol oeste", "Bancales junto a la pasarela al árbol mayor, a 30 m"),
  sitio("mirador", "A02-N3", 6.5, 285, "Los miradores", "Bancos sobre la sabana, a 42 m"),
  sitio("salud", "A03-N1", 4.5, 90, "Salud y espacios infantiles", "El árbol pequeño de en medio, a 16 m"),
  sitio("crianza", "crianza", 3, 90, "La cúpula de crianza", "Juego, lectura y familia en el árbol mayor, a 39,9 m"),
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

/** The homes' beds, by home (V01…V18), each with its sleeping spots. */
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
