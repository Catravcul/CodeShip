import { PLANO_ESCUELA } from "../data/escuela-plano";
import { EdificioArbol, sitioEn, type SitioCentro } from "./edificio-arbol";

/**
 * EL CENTRO DE FORMACIÓN INTELECTUAL, la escuela y segundo edificio-árbol de la sabana, según la lámina ORIGINAL de Berón
 * (2026-12-19, «el siguiente es una escuela también para la sabana, se debe crear al detalle»): 76 × 54 m de planta sobre
 * tres árboles vivos, con recepción, química, física y mecánica, invernadero de biología, biblioteca, terrazas y
 * observatorio. Las alturas, las de los dibujos de la lámina 01 (unos 48 m de alto; Berón 2026-12-21: «sigue el diseño tal
 * cual»), no las de su tabla: la recepción queda a 6,4 m y en su claro no hay acacias.
 *
 * Modelado por código (tools/blender/centro_intelectual.py → public/modelos/centro-intelectual.glb.gz), que escribe también
 * el plano por donde se anda (data/escuela-plano.ts). Puro.
 */
export const LAMINAS_ESCUELA = "Berón 2026-12-19: su lámina «Centro de Formación Intelectual» sin número (la original) y la 01; las demás, 02 a 22, para las salas";

export const MEDIDAS_ESCUELA = { anchoM: 76, fondoM: 54, altoM: 48 } as const;

export const EDIFICIO_ESCUELA = new EdificioArbol(PLANO_ESCUELA, {
  en: { x: 60, z: -140, yaw: -1.05 },
  llano: { r: 48, funde: 70 },
  patio: { bx: -1.5, by: -23, r: 7 },
});
export const pisoEscuela = (x: number, z: number, y: number): number | "pared" | undefined => EDIFICIO_ESCUELA.piso(x, z, y);

const sitio = (id: string, en: (typeof PLANO_ESCUELA.pisos)[number]["id"], d: number, grados: number, nombre: string, desc: string): SitioCentro =>
  sitioEn(EDIFICIO_ESCUELA, `escuela:${id}`, en, d, (grados * Math.PI) / 180, nombre, desc);

/** The Mapa's places in it. */
export const SITIOS_ESCUELA: readonly SitioCentro[] = [
  { id: "escuela:entrada", nombre: "El centro de formación intelectual", desc: "La escuela de la sabana: tres árboles vivos con laboratorios, biblioteca y observatorio en un claro de la sabana. La rampa sube alrededor del árbol central", ...EDIFICIO_ESCUELA.aEscena(-1.5, -46), y: 0, mira: EDIFICIO_ESCUELA.aEscena(0, 0) },
  { ...sitio("recepcion", "recepcion", 13, -77, "La recepción", "El mostrador con el átomo de luz, las mesas de orientación y la sala de espera, alrededor del árbol central"), mira: EDIFICIO_ESCUELA.aEscena(-1, -8) }, // beside the desk, looking at it under its arch
  sitio("quimica", "quimica", 6.6, 10, "El pabellón de química", "Matraces de luz, bancos de laboratorio y reactivos bajo la carpa"),
  sitio("fisica", "fisica", 6.6, 175, "El pabellón de física y mecánica", "La bobina de Tesla, el péndulo, el banco óptico, los engranajes y la esfera armilar"),
  sitio("aula", "aula", 2, 135, "El aula al aire libre", "Donde se encuentran las rampas: una mesa bajo su vela"),
  sitio("biologia", "biologia", 6, -8, "El invernadero de biología", "Cultivos, estanque de nenúfares y microscopios bajo la cúpula de cristal"),
  sitio("biblioteca", "biblioteca", 5.6, -115, "La biblioteca", "Estanterías, mesas de lectura, aula de matemáticas y archivo de luz"),
  sitio("estudio", "estudio", 1.8, 100, "La terraza de estudio", "Mesas al aire libre sobre el paseo"),
  sitio("lucernario", "lucernario", 9.2, -90, "La terraza de la biblioteca", "El anillo que rodea la cúpula de la biblioteca"),
  sitio("investigacion", "investigacion", 3, 200, "La terraza de investigación", "Mesas y mapas junto a la copa del árbol central"),
  sitio("velas", "velas", 2.4, 180, "La terraza de las velas", "Un rincón bajo las velas, con la llanura delante"),
  sitio("observatorio", "observatorio", 6.6, 120, "El observatorio", "El gran telescopio bajo la cúpula abierta, a 37 m del suelo"),
];
