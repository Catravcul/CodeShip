import type { TipoVehiculo } from "@modules/macrocosmos/data/turismo";
import { PLANTA } from "./terminal";
import type { P3 } from "../domain/horario";

/**
 * DÓNDE VA LA TERMINAL DE CADA MUNDO ABIERTO, Y POR DÓNDE PASAN SUS LÍNEAS (docs/design/turismo-abierto.md; Berón 2027-01-02: «los
 * turistas se deben aplicar a todos los santuarios siendo que son piezas clave de la estrategia, se pueden usar edificios
 * provisionales»). Todo es nuestro y provisional: los sitios, las paradas y los recorridos. Lo de Berón: el edificio 11 va en
 * lugar propio, el transporte público es de las Residencias, la ambulancia del Hospital y los bomberos de Gestión Hídrica;
 * donde un santuario aún no tiene ese edificio en mundo abierto, sale de la parada más parecida. Earth medio tiene la suya
 * (earth-medium/application/transporte.ts).
 */
export type Base = "tierra" | "agua" | "nube" | "roca";
export interface ParadaTurismo {
  readonly id: string;
  readonly nombre: string;
  readonly x: number;
  readonly z: number;
  /** The height of its deck, m; without it, just over the ground there. */
  readonly y?: number;
}
export interface SitioTurismo {
  readonly id: string;
  readonly terminal: {
    readonly x: number;
    readonly z: number;
    /** As the stops'. */
    readonly y?: number;
    /** Where its front looks (radians from +z, towards +x). */
    readonly yaw: number;
    /** How many times its plan (data/terminal.ts). */
    readonly k: number;
    readonly base: Base;
  };
  /** Over everything built on their ways, m. */
  readonly crucero: number;
  readonly paradas: readonly ParadaTurismo[];
  /** Where each one goes from the terminal, and back: stops, or `agua`. */
  readonly rondas: Readonly<Record<TipoVehiculo, readonly string[]>>;
  /** Where the fire engine fills its tank, floating: its height is the vehicle's. */
  readonly agua?: P3 & { readonly nombre: string };
  /** From where the craft comes (and where it goes). */
  readonly entra: P3;
  /** Its way among things, where it cannot go straight: how fast all go, over the usual. */
  readonly prisa?: number;
  /** Under the water: submarines. */
  readonly sumergido?: boolean;
}
/** The decks of the stops: their radius, and how high over the ground, m. */
export const ANDEN = { r: 8, alto: 0.25 } as const;
/** How high a floating deck is over the water, and how deep a vehicle sits in it, m. */
export const FLOTA = { alto: 0.55, cala: 0.5 } as const;
const AGUA_POLO = FLOTA.alto;

/** The dragon's pole and the polar one share the strait. */
const POLO = {
  terminal: { x: 62, z: 160, y: AGUA_POLO, yaw: -1.36, k: 0.7, base: "agua" },
  entra: { x: -900, y: 420, z: 1300 },
} as const;

export const TURISMO = {
  sabana: {
    id: "sabana",
    terminal: { x: -200, z: -2150, yaw: -1.57, k: 0.8, base: "tierra" },
    crucero: 230,
    paradas: [
      { id: "SAB-002", nombre: "Formación intelectual", x: -440, z: -2385 },
      { id: "SAB-003", nombre: "Matriz Fundacional", x: -2460, z: -2250 },
      { id: "SAB-004", nombre: "Residencias", x: -2490, z: -90 },
    ],
    rondas: { bus: ["SAB-002", "SAB-003", "SAB-004"], ambulancia: ["SAB-004"], bomberos: ["agua"] },
    agua: { nombre: "El lago central", x: -700, y: 16 - 0.6 - FLOTA.cala, z: 380 },
    entra: { x: 1400, y: 560, z: -3600 },
    prisa: 1.9,
  },
  "polo-dragon": {
    id: "polo-dragon",
    ...POLO,
    // (Over the Solar Commander too.)
    crucero: 215,
    paradas: [
      { id: "servicios", nombre: "Árbol de Servicios", x: 104, z: 50, y: AGUA_POLO },
      { id: "ciencias", nombre: "Árbol de Ciencias", x: -50, z: -152, y: AGUA_POLO },
      { id: "produccion", nombre: "Árbol de Producción", x: -182, z: -136, y: AGUA_POLO },
      { id: "entrenamiento", nombre: "Árbol de Entrenamiento", x: 222, z: 50, y: AGUA_POLO },
    ],
    rondas: { bus: ["servicios", "entrenamiento", "ciencias", "produccion"], ambulancia: ["servicios"], bomberos: ["agua"] },
    agua: { nombre: "El estrecho", x: 210, y: -FLOTA.cala, z: 240 },
  },
  "terreno-polar": {
    id: "terreno-polar",
    ...POLO,
    crucero: 330,
    paradas: [
      { id: "convivencia", nombre: "Centro de Convivencia Polar", x: 140, z: 98, y: AGUA_POLO },
      { id: "ciencias", nombre: "Centro de Ciencias Polar", x: -50, z: -122, y: AGUA_POLO },
      { id: "cultivo", nombre: "Centro de Cultivo Polar", x: -150, z: -130, y: AGUA_POLO },
    ],
    rondas: { bus: ["convivencia", "ciencias", "cultivo"], ambulancia: ["convivencia"], bomberos: ["agua"] },
    agua: { nombre: "El estrecho", x: 210, y: -FLOTA.cala, z: 240 },
  },
  nubes: {
    id: "nubes",
    terminal: { x: 420, z: -960, y: 276, yaw: -0.41, k: 0.9, base: "roca" },
    crucero: 430,
    // (In each island's own metres, on level ground with the sky over it: `PARADAS_NUBES`.)
    paradas: [],
    rondas: { bus: ["residencias", "alimentacion", "convivencia"], ambulancia: ["hospital"], bomberos: ["hidrica", "agua"] },
    agua: { nombre: "La laguna", x: 200, y: -FLOTA.cala, z: 440 },
    entra: { x: 900, y: 760, z: -2900 },
    prisa: 1.5,
  },
  oasis: {
    id: "oasis",
    terminal: { x: -230, z: 335, yaw: 2.2, k: 0.62, base: "tierra" },
    crucero: 150,
    paradas: [
      { id: "residencias", nombre: "Residencias", x: 212, z: 232 },
      { id: "maestro", nombre: "Edificio Maestro", x: 322, z: 0 },
      { id: "ciencias", nombre: "Centro de ciencias", x: 255, z: -130 },
      { id: "terrazas", nombre: "Las terrazas calientes", x: -130, z: -130 },
    ],
    rondas: { bus: ["residencias", "maestro", "ciencias", "terrazas"], ambulancia: ["residencias"], bomberos: ["agua"] },
    agua: { nombre: "El lago", x: 20, y: -FLOTA.cala, z: 130 },
    // (No way in but the water: up from the lake's bottom, by its siphon.)
    entra: { x: 40, y: -15, z: 40 },
  },
  fondo: {
    id: "fondo",
    terminal: { x: -140, z: 92, yaw: 2.35, k: 0.6, base: "tierra" },
    crucero: 62,
    paradas: [
      { id: "compuerta", nombre: "La compuerta del fondo", x: 42, z: -22 },
      { id: "chimeneas", nombre: "Las chimeneas hidrotermales", x: 96, z: -6 },
      { id: "xenofioforos", nombre: "El campo de xenofióforos", x: -70, z: 6 },
    ],
    rondas: { bus: ["compuerta", "chimeneas", "xenofioforos"], ambulancia: ["compuerta"], bomberos: ["chimeneas"] },
    entra: { x: 60, y: 420, z: 30 },
    prisa: 0.6,
    sumergido: true,
  },
  reino: {
    id: "reino",
    terminal: { x: 2790, z: 620, y: 424, yaw: -2.4, k: 0.8, base: "nube" },
    crucero: 600,
    paradas: [
      { id: "ciencias", nombre: "La cima de Ciencias", x: 2542, z: 402, y: 423.25 },
      { id: "servicios", nombre: "Árbol de Servicios", x: 2469, z: 866, y: 467.25 },
      { id: "entrenamiento", nombre: "Árbol de Entrenamiento", x: 2186, z: 1216, y: 467.25 },
      { id: "produccion", nombre: "Árbol de Producción", x: 927, z: 1194, y: 445.25 },
    ],
    rondas: { bus: ["ciencias", "servicios", "entrenamiento"], ambulancia: ["servicios"], bomberos: ["produccion"] },
    entra: { x: 4600, y: 900, z: 900 },
    prisa: 1.5,
  },
  isla: {
    id: "isla",
    terminal: { x: 1400, z: -480, y: -0.05, yaw: 0, k: 0.8, base: "agua" },
    crucero: 560,
    paradas: [
      { id: "estacion", nombre: "La estación de la estepa", x: 1310, z: -260 },
      { id: "despegue", nombre: "La explanada de la cara sur", x: 1640, z: 180 },
      { id: "alturas", nombre: "El collado de las alturas", x: 1490, z: 180 },
    ],
    rondas: { bus: ["estacion", "despegue", "alturas"], ambulancia: ["estacion"], bomberos: ["agua"] },
    agua: { nombre: "El mar", x: 1250, y: -0.6 - FLOTA.cala, z: -560 },
    entra: { x: 1400, y: 500, z: -2600 },
    prisa: 1.5,
  },
} as const satisfies Readonly<Record<string, SitioTurismo>>;
export type IdTurismo = keyof typeof TURISMO;

/** The stops of the kingdom of the clouds' islands, in each one's own metres, read off its model: level ground with the open sky over it. */
export const PARADAS_NUBES: Readonly<Record<string, { readonly x: number; readonly y: number; readonly z: number }>> = {
  residencias: { x: -40, y: 0.9, z: 38 },
  alimentacion: { x: -16, y: -0.05, z: 34 },
  convivencia: { x: -12, y: -0.05, z: 42 },
  hidrica: { x: -16, y: -0.05, z: 30 },
  hospital: { x: 50, y: -0.05, z: 24 },
};
/** Whether something `r` m wide would be on the terminal or on a stop's deck: nothing is planted there. */
export function ocupado(s: SitioTurismo, x: number, z: number, r = 0): boolean {
  const { terminal: T } = s;
  const [c, e] = [Math.cos(T.yaw) * T.k, Math.sin(T.yaw) * T.k];
  const [tx, tz] = [T.x + PLANTA.x * c + PLANTA.z * e, T.z - PLANTA.x * e + PLANTA.z * c];
  return Math.hypot(x - tx, z - tz) < (PLANTA.r + 8) * T.k + r || s.paradas.some((p) => Math.hypot(x - p.x, z - p.z) < ANDEN.r + 2 + r);
}
/** Where no animal that attacks people is to roam: round the terminal and the stops, farther than it attacks from. */
const LEJOS_M = 40;
export const orillasTurismo = (s: SitioTurismo): readonly { readonly x: number; readonly z: number; readonly r: number }[] => [
  { x: s.terminal.x, z: s.terminal.z, r: PLANTA.r * s.terminal.k + LEJOS_M },
  ...s.paradas.map((p) => ({ x: p.x, z: p.z, r: ANDEN.r + LEJOS_M })),
];
/** Those stops, in the world: `nodos`, its islands, and how each is turned. */
export function paradasNubes(nodos: readonly { readonly id: string; readonly nombre: string; readonly x: number; readonly y: number; readonly z: number }[], giro: (n: { readonly x: number; readonly z: number }) => number): readonly ParadaTurismo[] {
  return Object.entries(PARADAS_NUBES).map(([id, q]) => {
    const n = nodos.find((w) => w.id === id)!;
    const [c, s] = [Math.cos(giro(n)), Math.sin(giro(n))];
    return { id, nombre: n.nombre, x: n.x + q.x * c + q.z * s, y: n.y + q.y + ANDEN.alto, z: n.z - q.x * s + q.z * c };
  });
}
/** The open worlds without them, and why. */
export const SIN_TURISMO: Readonly<Record<string, string>> = {
  nave: "el interior de la nave del abismo: sus turistas llegan por el fondo, que está al otro lado de la compuerta",
  planta: "una instalación por dentro, tras la compuerta de la nave",
  espacio: "la órbita: aún sin edificios donde recibirlos",
  fotosfera: "el Sol: aún sin edificios donde recibirlos",
  ring: "la Casa Santuario, un edificio por dentro",
  selva: "fuera del menú: es mapa de guerra, y allí sí los tiene",
};
