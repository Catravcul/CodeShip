import { CARACOLES_CENTRO, CELDA_CENTRO_M, PISOS_CENTRO, PUENTES_CENTRO, SUELO_CENTRO, TRONCOS_CENTRO } from "../data/centro-plano";
import { EdificioArbol, sitioEn, type SitioCentro } from "./edificio-arbol";

/**
 * EL CENTRO DE ENTRENAMIENTO FÍSICO, el primer edificio-árbol de la sabana, según la lámina ORIGINAL de Berón (2026-12-18:
 * «el diseño que realmente buscamos recrear es el original […] las estructuras son muy altas, de hecho si lo ves tiene una
 * estructura central descubierta y la que ahora esta de central asoma detrás»): 72 × 65 m de planta y 48 m de alto, sobre
 * árboles vivos con soportes añadidos, con plantas en tejados y bordes.
 *
 * La regla de los edificios-árbol: «la idea es que estas edificaciones sean muy altas para que no molesten a la flora y
 * fauna del lugar». La acacia más alta mide 20 m; aquí se pisa de los 24 m para arriba, y debajo sigue la sabana.
 *
 * Modelado por código (tools/blender/centro_arbol.py → public/modelos/centro-entrenamiento.glb.gz), que escribe también el
 * plano por donde se anda (data/centro-plano.ts), leído de la malla: lo que se ve es lo que se pisa. Puro.
 *
 * El plano, en metros de Blender: bx al este, by al norte (la subida, al sur), el origen bajo la plataforma central.
 */
export const LAMINAS_CENTRO = "Berón 2026-12-18: su lámina «Centro de Entrenamiento Físico» sin número (la original); las numeradas, 01 a 15, para las piezas";

export const MEDIDAS_CENTRO = { anchoM: 72, fondoM: 65, altoM: 48, plataformaM: 25 } as const;

/** Where it stands on the plain, its way up towards where she starts. */
export const CENTRO_EN = { x: -20, z: 30, yaw: -2.18 } as const;
/** The plain is level under it (its posts and its stair's foot) and swells again by `funde`. */
export const LLANO_CENTRO = { r: 50, funde: 72 } as const;
/** The trodden yard at the stair's foot, the only ground it takes from the grass: its middle (plan) and radius. */
export const PATIO_CENTRO = { bx: 0, by: -30, r: 11 } as const;

export const EDIFICIO_CENTRO = new EdificioArbol(
  { celda: CELDA_CENTRO_M, pisos: PISOS_CENTRO, puentes: PUENTES_CENTRO, caracoles: CARACOLES_CENTRO, suelo: SUELO_CENTRO, troncos: TRONCOS_CENTRO },
  { en: CENTRO_EN, llano: LLANO_CENTRO, patio: PATIO_CENTRO },
);
export const aPlano = (x: number, z: number): { bx: number; by: number } => EDIFICIO_CENTRO.aPlano(x, z);
export const aEscena = (bx: number, by: number): { x: number; z: number } => EDIFICIO_CENTRO.aEscena(bx, by);
export const ocupaCentro = (x: number, z: number, copa: number): boolean => EDIFICIO_CENTRO.ocupa(x, z, copa);
export const pisoCentro = (x: number, z: number, y: number): number | "pared" | undefined => EDIFICIO_CENTRO.piso(x, z, y);

const sitio = (id: string, en: (typeof PISOS_CENTRO)[number]["id"], d: number, a: number, nombre: string, desc: string): SitioCentro => sitioEn(EDIFICIO_CENTRO, `centro:${id}`, en, d, a, nombre, desc);
const SUR = -Math.PI / 2;
/** The Mapa's places in it (the sheet's numbered list). */
export const SITIOS_CENTRO: readonly SitioCentro[] = [
  { id: "centro:entrada", nombre: "El centro de entrenamiento", desc: "El primer edificio-árbol de la sabana: plataformas a 25 m del suelo sobre árboles vivos, por encima de las acacias. La escalera de caracol sube por el árbol del sur", ...aEscena(0, -52), y: 0, mira: aEscena(0, 0) },
  sitio("plataforma", "plataforma", 9, SUR, "La plataforma central", "El gran círculo descubierto del loto, con la torre detrás y un puente a cada sala"),
  sitio("torre", "torre", 5.6, SUR, "La torre: los vestuarios", "Taquillas, duchas y baños de contraste; la escalera del tronco sube a las otras dos plantas"),
  sitio("meditacion", "meditacion", 4.6, 0, "La sala de meditación", "Segunda planta de la torre: cojines en corro y el altar"),
  sitio("descanso", "descanso", 4.6, 0, "El área de descanso", "Tercera planta de la torre, bajo el gran tejado de plantas: tumbonas y fuente, y los dos puentes altos a las torres"),
  sitio("yoga", "yoga", 5.6, Math.atan2(-16.2, 26), "La sala de yoga", "Esterillas y cojines en corro, y el altar con la figura que medita"),
  sitio("yogaAlto", "yogaAlto", 4, Math.PI / 2, "La torre del oeste", "La planta alta de yoga, con su corro de cojines y el puente alto a la torre"),
  sitio("gimnasio", "gimnasio", 5.8, Math.atan2(12.8, 26.2), "El gimnasio de fuerza", "Barras de dominadas, anillas, pesas de piedra, sacos y bancos inclinados; encima, el disco de práctica al aire libre"),
  sitio("marciales", "marciales", 5, 2.47, "La sala de artes marciales", "El tatami con sus bancos, muñecos de madera, postes de golpeo y sacos; encima, otro disco de práctica"),
  sitio("observacion", "mirador", 3.2, Math.PI * 1.15, "La torre de observación", "Su planta alta, para ver la llanura entera"),
  sitio("este", "tatami", 3, Math.PI, "Las terrazas del este", "El tatami al aire libre y, detrás, el mirador cubierto"),
  sitio("jardin", "jardin", 2.4, 3.97, "El jardín colgante", "Jardineras y fuente camino de la torre de observación"),
];
