import { dayPart } from "./roster";

/**
 * THE NUCLEAR PLANT'S PHYSICS AND DAY, PURE (D125, T97; docs/design/planta-nuclear.md): the Foucault pendulum, the
 * Cherenkov glow of the TRIGA's pool, its control rods (Cold Sanctuary's ResearchReactor: docs/areas/atomic-plant.md),
 * the energy of sanctuary 2 and who works in the plant at each hour (Cold Sanctuary's WorkRoster: Planta Atómica 5 h,
 * Central Nuclear 4 h). The data with their sources: data/planta-nuclear.ts.
 */

const G = 9.80665;
/** The Earth's turn in a sidereal day, °/h (360° / 23,934 h). */
const GIRO_TIERRA = 360 / 23.9345;

/** A Foucault pendulum of `largoM` at latitude `latDeg` (negative: south): its period and how fast its plane turns. */
export function foucault(largoM: number, latDeg: number): { readonly periodoS: number; readonly gradosPorHora: number; readonly horasVuelta: number; readonly sentido: "horario" | "antihorario" } {
  const gradosPorHora = GIRO_TIERRA * Math.abs(Math.sin((latDeg * Math.PI) / 180));
  return {
    periodoS: 2 * Math.PI * Math.sqrt(largoM / G),
    gradosPorHora,
    horasVuelta: gradosPorHora > 0 ? 360 / gradosPorHora : Infinity,
    // Seen from above: clockwise in the north, anticlockwise in the south.
    sentido: latDeg >= 0 ? "horario" : "antihorario",
  };
}

/** The electron's rest energy, MeV. */
const ME = 0.51099895;
/** The least kinetic energy of an electron that gives Cherenkov light in a medium of index `n` (v > c/n), MeV. */
export function cherenkovUmbralMeV(n: number): number {
  return ME * (1 / Math.sqrt(1 - 1 / (n * n)) - 1);
}

/** How bright the pool glows, 0–1, at `fraccion` of full power (ours: its square root, so a low power still shows). */
export function cherenkovBrillo(fraccion: number): number {
  return Math.sqrt(Math.max(0, Math.min(1, fraccion)));
}

export type BarraId = "transitoria" | "shim-1" | "shim-2" | "regulacion";
/** The TRIGA's four rods and their worth, Δk/k (Cold Sanctuary's ResearchReactor, orders of magnitude of a TRIGA). */
export const BARRAS_TRIGA: readonly { readonly id: BarraId; readonly nombre: string; readonly valor: number }[] = [
  { id: "transitoria", nombre: "Barra transitoria (de seguridad)", valor: 0.017 },
  { id: "shim-1", nombre: "Barra shim 1", valor: 0.02 },
  { id: "shim-2", nombre: "Barra shim 2", valor: 0.02 },
  { id: "regulacion", nombre: "Barra de regulación", valor: 0.008 },
];
/** The core's excess reactivity, Δk/k (~3 $), and the delayed neutrons' share β. */
export const EXCESO_TRIGA = 0.022;
export const BETA = 0.0073;
/** The start-up source, W·Δk (Cold Sanctuary: ~0,02 W with all the rods in). */
const FUENTE = 1e-3;

export type Barras = Readonly<Record<BarraId, number>>;

/** A rod's integral worth curve (an S): the share of its worth out when it is `x` (0–1) out. */
export function curvaS(x: number): number {
  const k = Math.max(0, Math.min(1, x));
  return (1 - Math.cos(Math.PI * k)) / 2;
}

/** The core's reactivity with its rods at `b` (0 in, 1 out), Δk/k. */
export function reactividad(b: Barras): number {
  return EXCESO_TRIGA - BARRAS_TRIGA.reduce((a, r) => a + r.valor * (1 - curvaS(b[r.id])), 0);
}

/** What the core is with reactivity `rho`: subcritical (its power, W, held up by the source), critical, or prompt (a scram). */
export function estadoTriga(rho: number): { readonly estado: "subcritico" | "critico" | "inmediato"; readonly potenciaW?: number } {
  if (rho < 0) return { estado: "subcritico", potenciaW: FUENTE / -rho };
  return { estado: rho >= BETA ? "inmediato" : "critico" };
}

/**
 * The rods through a start-up (the challenge's steps): all in; the transient rod out (it is the safety one); the two
 * shims out by halves, watching the counts; the regulating rod until critical. One rod at a time, never two.
 */
export function posicionesArranque(): Barras[] {
  const p: Barras[] = [{ transitoria: 0, "shim-1": 0, "shim-2": 0, regulacion: 0 }];
  const sube = (id: BarraId, v: number) => p.push({ ...p.at(-1)!, [id]: v });
  sube("transitoria", 1);
  sube("shim-1", 0.5);
  sube("shim-2", 0.5);
  sube("regulacion", 0.75);
  return p;
}

/** What the ship of sanctuary 2 uses a day (domain/autosustento-s2.ts BalanceS2). */
export interface UsoS2 {
  readonly electrolisisKwh: number;
  readonly osmosisKwh: number;
  readonly racks: number;
}

/**
 * The LED racks' lamps (ours from real figures): 4 tiers of 3 × 1,2 m at the lettuce's 250 µmol/m²·s (Kozai et al. 2019)
 * with LED of 2,7 µmol/J (the best horticultural fixtures listed by the DLC), 16 h a day.
 */
export const LED_RACK = { areaM2: 4 * 3 * 1.2, ppfd: 250, umolPorJ: 2.7, horas: 16 } as const;
/** Cold Sanctuary §25: the plant's two rows of rooms, 2 × 46 × 30 m at 45 W/m². */
export const SALAS_PLANTA_KW = (2 * 46 * 30 * 45) / 1000;

export interface EnergiaS2 {
  readonly daKw: number;
  readonly cargas: readonly { readonly id: string; readonly nombre: string; readonly kw: number }[];
  readonly usaKw: number;
  readonly sobraKw: number;
  /** The share of the reactor's power used. */
  readonly parte: number;
}

/** Sanctuary 2's power: what the microreactor gives (`daKw`, electric) and what the ship uses, as a day's mean, kW. */
export function energiaS2(u: UsoS2, daKw: number): EnergiaS2 {
  const led = (u.racks * LED_RACK.areaM2 * LED_RACK.ppfd) / LED_RACK.umolPorJ / 1000 * (LED_RACK.horas / 24);
  const cargas = [
    { id: "electrolisis", nombre: "Electrolizador (oxígeno)", kw: u.electrolisisKwh / 24 },
    { id: "osmosis", nombre: "Ósmosis del agua de mar", kw: u.osmosisKwh / 24 },
    { id: "led", nombre: `LED del huerto (${u.racks} estantes, 16 h)`, kw: led },
    { id: "salas", nombre: "Salas de la planta nuclear (Cold Sanctuary §25)", kw: SALAS_PLANTA_KW },
  ];
  const usaKw = cargas.reduce((a, c) => a + c.kw, 0);
  return { daKw, cargas, usaKw, sobraKw: daKw - usaKw, parte: daKw > 0 ? usaKw / daKw : Infinity };
}

/** Who is in the plant and at what (an equipment id of data/planta-nuclear.ts EQUIPOS_PN). */
export interface EnPlanta {
  readonly quien: "irosene" | "lizmibet";
  readonly equipo: string;
  readonly tarea: string;
}

/**
 * Their tasks hour by hour in the task blocks (domain/roster.ts: 9–11, 12–14, 15–16), Cold Sanctuary's
 * (tareas-por-area.md): Planta Atómica 5 h (operar, isótopos, ronda, ciclotrón, experimentos de física) for Irosene;
 * Central Nuclear 4 h (turno, vigilancia, pasivos, roca) for Lizmibet. Who does which area, ours.
 */
const TURNOS: Readonly<Record<number, readonly EnPlanta[]>> = {
  9: [{ quien: "irosene", equipo: "consola-triga", tarea: "Operar el reactor" }, { quien: "lizmibet", equipo: "sala-control", tarea: "Turno en la sala de control" }],
  10: [{ quien: "irosene", equipo: "conejo", tarea: "Isótopos: el conejo neumático" }, { quien: "lizmibet", equipo: "sala-control", tarea: "Vigilancia del microrreactor" }],
  12: [{ quien: "irosene", equipo: "purificacion", tarea: "Ronda: resinas, bomba y Geiger" }, { quien: "lizmibet", equipo: "toma-pasiva", tarea: "Pasivos: las válvulas de la toma de agua" }],
  13: [{ quien: "irosene", equipo: "ciclotron-consola", tarea: "Ciclotrón y FDG" }, { quien: "lizmibet", equipo: "panel-roca", tarea: "La roca: sus sensores y el sumidero" }],
  15: [{ quien: "irosene", equipo: "pendulo", tarea: "Experimentos de física" }],
};

export function enLaPlanta(h: number): readonly EnPlanta[] {
  const x = ((h % 24) + 24) % 24;
  if (dayPart(x) !== "tareas") return [];
  return TURNOS[Math.floor(x)] ?? [];
}
