import { FUENTE, dato, type Dato } from "./fuentes";
import { PROTUBERANCIA, RADIO_SOL_KM } from "./capas";
import { crearOfan, medidas, type Ofan, type Vec3 } from "../domain/ofan";
import type { Edificio } from "../domain/edificio";
import type { TemaId } from "../domain/hilos";
import type { LimitesVuelo, PosVuelo } from "../domain/vuelo";

/**
 * LA ESCENA DEL SANTUARIO 8 (D167; docs/design/santuario8-sol.md §6): un trozo de fotosfera con su horizonte curvo, sus
 * gránulos, dos manchas, los edificios de plasma y los grupos de ofanim que charlan. Metros de la escena; x, z en planta
 * y la altura sobre la fotosfera. La escala es una licencia (la estrella entera no cabe): se dice aquí.
 */

/** Km reales por metro de la escena, en planta: un gránulo (~1 000 km) se dibuja de 40 m. */
export const KM_POR_M: Dato = dato(25, "licencia", FUENTE.granulos, "un gránulo real de ~1 000 km se dibuja de 40 m");

/** Tamaño de un gránulo y cuánto vive (reales) y cómo se dibuja (la vida, acelerada ×20 para que se vea). */
export const GRANULO = {
  anchoKm: dato(1000, "real", FUENTE.granulos),
  vidaS: dato(20 * 60, "real", FUENTE.granulos, "unos 20 minutos"),
  velocidadKmS: dato(7, "real", FUENTE.granulos, "más de 7 km/s dentro"),
  anchoM: 1000 / 25,
  /** Vida dibujada: 60 s (licencia, ×20 más rápido). */
  vidaDibujoS: 60,
} as const;

/** El radio del trozo de fotosfera donde se vuela, m (22 500 km reales). */
export const PARCHE_R = 900;

/**
 * El radio con que se curva el horizonte, m. A escala sería R☉ / 25 km = ~27 800 m (casi plano); se curva ~8 veces más
 * para que se vea que es una esfera (licencia).
 */
export const RADIO_CURVA: Dato = dato(3600, "licencia", FUENTE.codeship, `a escala serían ${Math.round(RADIO_SOL_KM.valor / 25)} m`);

/** Cuánto baja la fotosfera dibujada a `d` m del centro del trozo (la curva). */
export const caida = (d: number): number => RADIO_CURVA.valor - Math.sqrt(Math.max(0, RADIO_CURVA.valor ** 2 - d * d));

export interface Mancha {
  readonly id: string;
  readonly nombre: string;
  readonly x: number;
  readonly z: number;
  /** Radios de la umbra (el centro oscuro) y de la penumbra (las fibras de alrededor), m. */
  readonly umbra: number;
  readonly penumbra: number;
}

/** Las manchas: de 1 600 a 160 900 km (NASA), con la umbra a ~3 700 K (MSFC). */
export const MANCHA_REAL = {
  tamanoKm: dato([1600, 160_900] as const, "real", FUENTE.nasaFacts),
  umbraK: dato(3700, "real", FUENTE.granulos),
  vida: dato("de días a semanas", "real", FUENTE.granulos),
} as const;

export const MANCHAS: readonly Mancha[] = [
  { id: "mancha-grande", nombre: "La mancha grande", x: -320, z: 260, umbra: 150, penumbra: 290 },
  { id: "mancha-chica", nombre: "La mancha chica", x: 430, z: -400, umbra: 55, penumbra: 115 },
];

/**
 * EL PUNTO DE DESCENSO (para la misión al núcleo, T126): en el centro de la umbra de la mancha grande, la parte más fría
 * y oscura de la superficie (ficción: por ahí se baja). Libre de edificios.
 */
export const PUNTO_DESCENSO: PosVuelo & { readonly id: string; readonly nombre: string } = { id: "descenso", nombre: "El punto de descenso", x: -320, h: 6, z: 260 };

/** El plasma de un edificio: el de una protuberancia quieta (Labrosse 2010) con su campo (Mackay 2010). */
const plasma = (campoG: number) => ({ densidadM3: 1e16, temperaturaK: 8000, campoG });

/** La altura dibujada de un edificio: las protuberancias reales suben 10 000–100 000 km; aquí 90–380 m (licencia). */
export const ALTURA_EDIFICIOS = dato([90, 380] as const, "licencia", PROTUBERANCIA.alturaKm.fuente, "a 25 km/m serían 400–4 000 m");

export const EDIFICIOS: readonly Edificio[] = [
  { id: "cupula-hilos", nombre: "La Cúpula de los Hilos", uso: "Donde los grupos se juntan a pensar a la vez", centro: { x: 140, z: 70 }, forma: "cupula", radio: 105, altura: 170, arcos: 6, rumbo: 0.2, plasma: plasma(12) },
  { id: "nave-memoria", nombre: "La Nave de la Memoria", uso: "El archivo de todo lo que sus ojos han visto", centro: { x: -40, z: -300 }, forma: "nave", radio: 55, altura: 115, arcos: 7, rumbo: 0.4, plasma: plasma(8) },
  { id: "torre-nucleo", nombre: "La Torre del Núcleo", uso: "Mira hacia abajo, hacia el corazón del Sol", centro: { x: 360, z: 320 }, forma: "torre", radio: 75, altura: 380, arcos: 5, rumbo: 1.1, plasma: plasma(25) },
  { id: "arco-acogida", nombre: "El Arco de la Acogida", uso: "La puerta por donde llegan los que vuelven", centro: { x: -470, z: -60 }, forma: "nave", radio: 48, altura: 150, arcos: 1, rumbo: 1.5, plasma: plasma(6) },
  { id: "escuela-quarks", nombre: "La Escuela de los Quarks", uso: "Donde se aprende a mover la materia con la energía nuclear", centro: { x: 560, z: 40 }, forma: "cupula", radio: 80, altura: 130, arcos: 4, plasma: plasma(15) },
  { id: "puentes-paciencia", nombre: "Los Puentes de la Paciencia", uso: "Arcos que se levantan despacio, uno al día", centro: { x: 60, z: 560 }, forma: "nave", radio: 42, altura: 90, arcos: 9, rumbo: 1.2, plasma: plasma(5) },
  { id: "sala-constancia", nombre: "La Sala de la Constancia", uso: "Donde se practica cada día lo mismo hasta que sale solo", centro: { x: -560, z: -470 }, forma: "cupula", radio: 70, altura: 110, arcos: 5, rumbo: 0.6, plasma: plasma(10) },
];

export interface GrupoOfanim {
  readonly id: string;
  readonly nombre: string;
  /** El centro donde flotan y a qué altura, y el radio del corro. */
  readonly centro: PosVuelo;
  readonly radio: number;
  /** De qué hablan sus hilos (cada uno empieza por uno distinto). */
  readonly temas: readonly TemaId[];
  readonly miembros: readonly { readonly id: string; readonly iris: number; readonly oficio: string }[];
}

export const GRUPOS: readonly GrupoOfanim[] = [
  {
    id: "constructores",
    nombre: "Los constructores",
    centro: { x: 300, h: 60, z: 110 },
    radio: 16,
    temas: ["edificio", "razonamiento", "paciencia", "amistad", "constancia"],
    miembros: [
      { id: "Zohar", iris: 0xffb03a, oficio: "levanta arcos" },
      { id: "Ardén", iris: 0xff6a3a, oficio: "levanta arcos" },
      { id: "Selá", iris: 0x46d0c0, oficio: "calcula campos" },
      { id: "Corel", iris: 0xe8d24a, oficio: "funde quarks" },
    ],
  },
  {
    id: "memoria",
    nombre: "Los guardianes de la memoria",
    centro: { x: -150, h: 45, z: -220 },
    radio: 14,
    temas: ["memoria", "constancia", "compasion", "paciencia", "amistad"],
    miembros: [
      { id: "Nogah", iris: 0x6aa8ff, oficio: "guarda lo visto" },
      { id: "Ilún", iris: 0x9be36a, oficio: "guarda lo visto" },
      { id: "Radía", iris: 0xff7ab0, oficio: "cuenta historias" },
    ],
  },
  {
    id: "escuela",
    nombre: "La clase de quarks",
    centro: { x: 470, h: 40, z: -110 },
    radio: 18,
    temas: ["razonamiento", "valor", "paciencia", "memoria", "edificio"],
    miembros: [
      { id: "Helia", iris: 0xffd27a, oficio: "maestra de quarks" },
      { id: "Fotia", iris: 0x5ae0ff, oficio: "aprende" },
      { id: "Lumen", iris: 0xc98aff, oficio: "aprende" },
      { id: "Ignea", iris: 0xff5a5a, oficio: "aprende" },
      { id: "Talía", iris: 0x7affc4, oficio: "aprende" },
    ],
  },
  {
    id: "acogida",
    nombre: "Los de la acogida",
    centro: { x: -380, h: 35, z: 20 },
    radio: 13,
    temas: ["amistad", "compasion", "autocuidado", "memoria", "valor"],
    miembros: [
      { id: "Amarí", iris: 0xffa0d0, oficio: "recibe a los que llegan" },
      { id: "Orén", iris: 0xfff06a, oficio: "recibe a los que llegan" },
      { id: "Sirel", iris: 0x8ad0ff, oficio: "cuida a los cansados" },
    ],
  },
  {
    id: "mancha",
    nombre: "Los que descansan en la mancha",
    centro: { x: -240, h: 30, z: 320 },
    radio: 12,
    temas: ["autocuidado", "valor", "constancia", "razonamiento", "compasion"],
    miembros: [
      { id: "Eloén", iris: 0xb0ff7a, oficio: "vigila la mancha grande" },
      { id: "Kaelo", iris: 0xff9a5a, oficio: "sueña con el núcleo" },
      { id: "Ninar", iris: 0x7ab8ff, oficio: "vigila la mancha grande" },
    ],
  },
];

/** Doménica era un ser del Sol (D168): su ofan, con el iris lavanda de su pelo. */
export const DOMENICA_ID = "Doménica";
export const DOMENICA_IRIS = 0xb49cff;
export const DOMENICA_OFAN: Ofan = crearOfan(DOMENICA_ID, DOMENICA_IRIS, { talla: 1.7 });
/** Donde empieza: delante del Arco de la Acogida, mirando a la Cúpula. */
export const INICIO: PosVuelo & { readonly rumbo: number } = { x: -330, h: 40, z: -60, rumbo: -Math.PI / 2 - 0.25 };

/** Los límites del vuelo de la escena; su cuerpo, hasta la punta de sus alas de fuego. */
export const LIMITES: LimitesVuelo = { radio: PARCHE_R - 30, alturaMin: 5, alturaMax: 520, cuerpo: Math.max(medidas(DOMENICA_OFAN).ancho, medidas(DOMENICA_OFAN).alto) / 2 };

/** El ofan de cada miembro de un grupo (la talla varía un poco, cada uno la suya: de elefante, 3,2–3,8 m de aro). */
export function ofanDe(g: GrupoOfanim, i: number): Ofan {
  const m = g.miembros[i]!;
  const s = ((i + 1) * 0.618 + g.id.length * 0.13) % 1;
  return crearOfan(m.id, m.iris, { talla: 1.6 + 0.3 * s });
}

/** Dónde flota el miembro `i` de un grupo en el instante `t`: en corro, girando despacio y subiendo y bajando. */
export function posMiembro(g: GrupoOfanim, i: number, t: number): Vec3 {
  const n = g.miembros.length;
  const a = (i / n) * Math.PI * 2 + t * 0.05;
  return { x: g.centro.x + Math.cos(a) * g.radio, y: g.centro.h + Math.sin(t * 0.6 + i * 1.7) * 1.5, z: g.centro.z + Math.sin(a) * g.radio };
}

/**
 * La temperatura de la fotosfera bajo un punto: 5 772 K (real), ~3 700 K en la umbra de una mancha (real) y entre las dos
 * en la penumbra (licencia: interpolada). Lo usa el motor de los ofanim (domain/motor.ts): en la umbra ven menos.
 */
export function temperaturaEn(x: number, z: number): number {
  let t = 5772;
  for (const m of MANCHAS) {
    const r = Math.hypot(x - m.x, z - m.z);
    if (r < m.umbra) return MANCHA_REAL.umbraK.valor;
    if (r < m.penumbra) t = Math.min(t, MANCHA_REAL.umbraK.valor + ((5772 - MANCHA_REAL.umbraK.valor) * (r - m.umbra)) / (m.penumbra - m.umbra));
  }
  return t;
}
