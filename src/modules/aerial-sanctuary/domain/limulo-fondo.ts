import type { Reality } from "@core/reality";
import { EMBLEMA_HADAL } from "../data/fondo-hadal";
import { adultoLimulo } from "./limulo";

/**
 * D9 (T128): LAS CONDUCTAS DEL CANGREJO HERRADURA ADULTO DEL FONDO (el emblema del 2, ×776: 466 m). Como los demás
 * animales, con su etograma: ara el sedimento buscando almejas y gusanos, para a triturarlos con las patas, se entierra
 * y descansa medio enterrado, sale; y, como no cabe dar la vuelta andando (466 m en una cuenca de 280 m de ancho), nada
 * boca arriba por encima de las paredes, se posa boca arriba donde empezó y se endereza haciendo palanca con el telson. Puro: su estado en el segundo `t` de la escena.
 */
export type ActoLimuloFondo = "arar" | "comer" | "enterrarse" | "enterrado" | "desenterrarse" | "nadar" | "enderezarse";

export interface ActoEtograma {
  readonly id: ActoLimuloFondo;
  readonly nombre: string;
  /** Cuánto dura en la escena (s; nuestro). */
  readonly s: number;
  /** El gesto de su figura (fauna/data/morfologia). */
  readonly gesto: "andar" | "comer" | "calma";
  readonly que: string;
  readonly fuente: { readonly reality: Reality; readonly source: string };
}

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const HC = W("Atlantic_horseshoe_crab");
const SHUSTER = "Shuster, Barlow y Brockmann (eds.) 2003, The American Horseshoe Crab, Harvard University Press";

/** Los actos, en el orden en que los hace (un ciclo). */
export const ETOGRAMA_LIMULO_FONDO: readonly ActoEtograma[] = [
  { id: "arar", nombre: "Ara el sedimento", s: 16, gesto: "andar", que: "Anda despacio por el fondo empujando el sedimento con el borde del caparazón, buscando almejas y gusanos enterrados", fuente: { reality: "real", source: `${HC}; Botton 1984, Marine Biology 81: 199–207 (come sobre todo almejas pequeñas y gusanos que saca del sedimento); ${SHUSTER}` } },
  { id: "comer", nombre: "Tritura con las patas", s: 10, gesto: "comer", que: "Para, coge la presa con las pinzas y la tritura entre las espinas de la base de las patas (gnatobases) antes de llevarla a la boca", fuente: { reality: "real", source: HC } },
  { id: "arar", nombre: "Ara el sedimento", s: 14, gesto: "andar", que: "Sigue arando el fondo, la cabeza hacia la compuerta por la que salió de la nave", fuente: { reality: "real", source: `${HC}; Botton 1984, Marine Biology 81: 199–207` } },
  { id: "comer", nombre: "Tritura con las patas", s: 8, gesto: "comer", que: "Otra presa: la tritura con las gnatobases de las patas", fuente: { reality: "real", source: HC } },
  { id: "enterrarse", nombre: "Se entierra", s: 8, gesto: "calma", que: "Empuja con las patas de atrás y hunde el borde del caparazón en el sedimento hasta quedar medio enterrado", fuente: { reality: "real", source: `Vosatka 1970, Chesapeake Science 11: 130–132 (cómo nada, se da la vuelta y se entierra); ${HC}` } },
  { id: "enterrado", nombre: "Descansa medio enterrado", s: 60, gesto: "calma", que: "Quieto, medio enterrado en el sedimento: sus ritmos de actividad (de marea y de día) los marca su reloj interno, sin mareas ni sol en la fosa", fuente: { reality: "real", source: `${HC}; Chabot, Kent y Watson 2004, Biological Bulletin 207: 72–75 (ritmos de marea y circadianos de su locomoción)` } },
  { id: "desenterrarse", nombre: "Sale del sedimento", s: 6, gesto: "calma", que: "Levanta el caparazón y sale del sedimento", fuente: { reality: "real", source: "Vosatka 1970, Chesapeake Science 11: 130–132" } },
  { id: "nadar", nombre: "Nada boca arriba", s: 100, gesto: "andar", que: "Sube del fondo, se pone boca arriba y nada batiendo las patas y las branquias en libro; da la vuelta por encima de las paredes y se posa de nuevo donde empezó a arar, boca arriba", fuente: { reality: "licencia", source: `de verdad nadan boca arriba sobre todo los jóvenes (${HC}; Vosatka 1970); aquí el adulto, para dar la vuelta en una cuenca más estrecha que él (nuestro)` } },
  { id: "enderezarse", nombre: "Se endereza con el telson", s: 12, gesto: "calma", que: "Posado boca arriba, clava la cola (el telson) en el sedimento y hace palanca con ella hasta darse la vuelta y quedar del derecho", fuente: { reality: "real", source: `${HC} (usa el telson para enderezarse si queda boca arriba); Botton y Loveland 1989, Marine Biology 101: 143–151 (los que no logran enderezarse con el telson mueren varados)` } },
];

/** Un ciclo entero (s). */
export const CICLO_LIMULO_S = ETOGRAMA_LIMULO_FONDO.reduce((s, a) => s + a.s, 0);

const TIEMPO_ARANDO = ETOGRAMA_LIMULO_FONDO.filter((a) => a.id === "arar").reduce((s, a) => s + a.s, 0);
/**
 * Su recorrido (nuestro): dónde empieza a arar (contra la pared exterior, la cola al pie de la del oeste), hacia el
 * este; su paso arando (~5 cm/s reales, supuesto, ×√776 por la semejanza de Froude: ~1,35 m/s); cuánto se hunde
 * andando y enterrado (en largos), lo que sube nadando (m, sobre las paredes que tiene al lado) y el radio de su vuelta.
 */
export const RECORRIDO_LIMULO = {
  largo: adultoLimulo(),
  x0: EMBLEMA_HADAL.x,
  z0: EMBLEMA_HADAL.z,
  rumbo0: Math.PI / 2,
  velocidad: 1.35,
  hundidoAndando: 0.04,
  hundidoMax: 0.11,
  altoNado: 120,
  radioVuelta: 50,
} as const;
const R = RECORRIDO_LIMULO;
const D = R.velocidad * TIEMPO_ARANDO;

export interface EstadoLimuloFondo {
  readonly acto: ActoLimuloFondo;
  /** Cuánto lleva del acto (0–1). */
  readonly u: number;
  readonly x: number;
  readonly z: number;
  /** Hacia dónde mira (rad: 0 = +z, π/2 = +x; el giro y de su figura). */
  readonly rumbo: number;
  /** Lo que tiene hundido en el sedimento (en largos). */
  readonly hundido: number;
  /** Lo que sube sobre el fondo nadando (m). */
  readonly alto: number;
  /** Cuánto se ha dado la vuelta sobre su eje (0 del derecho, π boca arriba). */
  readonly vuelta: number;
  readonly gesto: ActoEtograma["gesto"];
}

const suave = (u: number): number => {
  const v = Math.max(0, Math.min(1, u));
  return v * v * (3 - 2 * v);
};

/** Su estado en el segundo `t` de la escena (en bucle). */
export function limuloEn(t: number): EstadoLimuloFondo {
  let r = ((t % CICLO_LIMULO_S) + CICLO_LIMULO_S) % CICLO_LIMULO_S;
  let arado = 0;
  let i = 0;
  for (; i < ETOGRAMA_LIMULO_FONDO.length - 1; i++) {
    const a = ETOGRAMA_LIMULO_FONDO[i]!;
    if (r < a.s) break;
    r -= a.s;
    if (a.id === "arar") arado += a.s;
  }
  const a = ETOGRAMA_LIMULO_FONDO[i]!;
  const u = Math.min(1, r / a.s);
  if (a.id === "arar") arado += r;
  const base = { acto: a.id, u, gesto: a.gesto, alto: 0, vuelta: 0 };
  const xs = R.x0 + Math.sin(R.rumbo0) * R.velocidad * arado;
  const zs = R.z0 + Math.cos(R.rumbo0) * R.velocidad * arado;
  if (a.id === "enterrarse") return { ...base, x: xs, z: zs, rumbo: R.rumbo0, hundido: R.hundidoAndando + (R.hundidoMax - R.hundidoAndando) * suave(u) };
  if (a.id === "enterrado") return { ...base, x: xs, z: zs, rumbo: R.rumbo0, hundido: R.hundidoMax };
  if (a.id === "desenterrarse") return { ...base, x: xs, z: zs, rumbo: R.rumbo0, hundido: R.hundidoMax - (R.hundidoMax - R.hundidoAndando) * suave(u) };
  // Posado boca arriba donde empezó (D atrás de lo arado), se endereza con el telson.
  if (a.id === "enderezarse") return { ...base, x: R.x0, z: R.z0, rumbo: R.rumbo0, hundido: R.hundidoAndando, vuelta: Math.PI * (1 - suave(u)) };
  if (a.id !== "nadar") return { ...base, x: xs, z: zs, rumbo: R.rumbo0, hundido: R.hundidoAndando };
  // Nadando: sube (el primer quinto), da la vuelta en un lazo que lo devuelve D atrás (los tres quintos de en medio) y
  // baja, boca arriba (se endereza después, «enderezarse»).
  const alto = R.altoNado * Math.min(suave(u / 0.2), suave((1 - u) / 0.2));
  const vuelta = Math.PI * suave((u - 0.04) / 0.14);
  const w = suave((u - 0.2) / 0.6);
  const ang = 2 * Math.PI * w;
  // El lazo, hacia el sur (−z, hacia el centro de la cuenca): avanza hacia donde mira y vuelve D atrás.
  const fx = Math.sin(R.rumbo0);
  const fz = Math.cos(R.rumbo0);
  const along = -D * w + R.radioVuelta * Math.sin(ang);
  const lado = R.radioVuelta * (1 - Math.cos(ang));
  const x = xs + fx * along + fz * lado;
  const z = zs + fz * along - fx * lado;
  // Su rumbo, la tangente del lazo (continua: crece 2π en la vuelta).
  const dAlong = -D + 2 * Math.PI * R.radioVuelta * Math.cos(ang);
  const dLado = 2 * Math.PI * R.radioVuelta * Math.sin(ang);
  const tx = fx * dAlong + fz * dLado;
  const tz = fz * dAlong - fx * dLado;
  const nominal = R.rumbo0 + ang;
  const crudo = Math.atan2(tx, tz);
  const rumbo = nominal + Math.atan2(Math.sin(crudo - nominal), Math.cos(crudo - nominal));
  return { ...base, x, z, rumbo, hundido: R.hundidoAndando, alto, vuelta };
}
