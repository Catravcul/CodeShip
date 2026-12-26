import type { Reality } from "@core/reality";
import type { Procedure } from "@modules/sanctuary-one/data/retos";
import { foucault } from "../domain/planta-nuclear";

/**
 * THE NUCLEAR PLANT OF SANCTUARY 2 (D125, T97; Berón 2026-12-12: «la planta nuclear debe crearse lo más real posible, a
 * escala»; docs/design/planta-nuclear.md). Behind the ship's second gate (data/compuertas.ts), in caverns dug in the
 * rock with 60 m or more of it between them and the ship's floors and the sea floor (Forsmark's SFR). Its base is Cold
 * Sanctuary's (docs/areas/sitio-nuclear.md §4, §20, §25; atomic-plant.md): the CENTRAL (the access with its radiological
 * control, the control room, the microreactor's shaft, power conversion, substation, emergency diesels, dry storage of
 * spent fuel) and the PLANTA ATÓMICA (the 1 MW TRIGA in its pool, its console and bridge; the cyclotron with its FDG
 * hot cell; the physics room with the Foucault pendulum). Every size real, with its source; where none was found, ours
 * and said so. The scene: src/planta-nuclear.ts.
 */

const CS = "Cold Sanctuary";
export const FUENTES_PN = {
  cs25: `${CS}, docs/areas/sitio-nuclear.md §25 (dos filas de salas de 46 × 30 m con 8 m de paso; columnas de roca de 4 × 4 m en (±8,3; 0); la viga de transferencia sobre la piscina del TRIGA; acceso, sala de control, pozo del microrreactor, conversión de potencia, calefacción, subestación, diésel, contenedores, almacén y panel de la roca; centro de emergencias; 2 × 46 × 30 m × 45 W/m² = 124 kW)`,
  cs4: `${CS}, sitio-nuclear.md §4 (el microrreactor en una caverna con 60 m de roca, como el SFR de Forsmark; el pozo, sellado y vigilado; el sumidero)`,
  atomica: `${CS}, docs/areas/atomic-plant.md (TRIGA: taquilla de dosímetros, consola, puente, conejo neumático, celda caliente, purificación, bomba e intercambiador, pórtico de contaminación; el ciclotrón y el FDG; la sala de física)`,
  jornada: `${CS}, docs/sistemas/jornada-y-rotacion.md («Casa de inicio: Irosene y Lizmibet en s2n1»; Planta Atómica 5 h, Central Nuclear 4 h) y tareas-por-area.md («Marino (s2): la planta nuclear»)`,
  evinci: "Westinghouse, eVinci Microreactor (https://www.westinghousenuclear.com/energy-systems/evinci-microreactor): hasta 5 MWe y 15 MWt, refrigerado por tubos de calor, combustible TRISO, 8 años o más sin recargar, se lleva entero por carretera en contenedores y vuelve entero a la fábrica; conversión de potencia con un ciclo Brayton de aire; en desarrollo (diseño ante la NRC, prueba prevista en el NRIC DOME del INL)",
  triga: "General Atomics, TRIGA (https://www.ga.com/triga): unos 66 reactores en 24 países, de 0,1 kW a 16 MW; combustible de uranio e hidruro de circonio (U-ZrH) con coeficiente de temperatura inmediato y negativo; elementos de Ø 3,6–3,75 cm con 38 cm de combustible y ~72 cm de largo",
  nrc: "NRC, Research and Test Reactors (https://www.nrc.gov/reactors/non-power.html) y NUREG-1537 (guía de las licencias de los reactores no de potencia)",
  psu: "Penn State, Breazeale Reactor (https://www.rsec.psu.edu/): TRIGA de 1 MW, piscina de 24 pies (7,3 m) de hondo y ~71 000 galones (~270 m³); citado por Cold Sanctuary, atomic-plant.md §5",
  ut: "UT-Austin NETL, TRIGA Mark II de 1,1 MW: depósito de 8,2 m, 4 barras (regulación, dos shim, transitoria), pulsos hasta 2,2 % Δk/k; citado por Cold Sanctuary, atomic-plant.md §5",
  cherenkov: "https://en.wikipedia.org/wiki/Cherenkov_radiation (el brillo azul de los reactores de piscina: electrones más rápidos que la luz en el agua, n = 1,33)",
  pettrace: `WBIC Cambridge, «PETtrace» (wbic.cam.ac.uk/pettrace): 1,8 T, 27,2 MHz, 35 kV, protones de 16,5 MeV; ${CS}, atomic-plant.md §7 (¹⁸O(p,n)¹⁸F, T½ 109,77 min, síntesis de FDG de ~25 min con ~60 %, una PET de adulto ≈ 370 MBq)`,
  foucault: "https://en.wikipedia.org/wiki/Foucault_pendulum (el del Panteón, 1851: 67 m y 28 kg; el plano gira 360° × sen(latitud) por día sidéreo, al revés que el reloj en el hemisferio sur)",
  portal: "OIEA, Occupational Radiation Protection, GSG-7 (2018): control de la contaminación de las personas a la salida de la zona controlada; los monitores de cuerpo entero de dos pasos (p. ej. Mirion Argos-5: ~1 × 1,3 × 2,3 m) se comprueban cada día con una fuente",
  hepa: "ASME AG-1 (filtros HEPA de uso nuclear, 99,97 % a 0,3 µm), ASME N510 (prueba de fugas in situ con aerosol, ≥ 99,95 %) y NRC Regulatory Guide 1.52 (los filtros de las ventilaciones de seguridad); el cambio con bolsa, sin abrir la caja (bag-in/bag-out)",
  cask: "NRC, Dry Cask Storage (https://www.nrc.gov/waste/spent-fuel-storage/dry-cask-storage.html: contenedores de acero y hormigón, refrigerados por el aire, sin agua); Holtec HI-STORM 100: ~3,4 m de Ø y ~6 m de alto",
  diesel: "nuestro: un grupo electrógeno de ~2 MW por tren, del tamaño de un Caterpillar 3516 (~6 × 2 × 2,5 m); dos trenes, como piden las centrales",
  revestimiento: "Gjøvik Olympic Cavern Hall (61 m de luz: hormigón proyectado con fibra y bulones largos); el SFR de Forsmark, a 60 m bajo el Báltico (https://en.wikipedia.org/wiki/Forsmark_Nuclear_Power_Plant)",
  latitud: "Bongiovanni, Stewart y Jamieson 2021, Geoscience Data Journal 9: 108–123 (Factorian Deep, 60°28,46′S)",
} as const;

/** A real number with its label and source. */
export interface DatoPN {
  readonly value: number;
  readonly reality: Reality;
  readonly source: string;
}
const d = (value: number, reality: Reality, source: string): DatoPN => ({ value, reality, source });

/** The plant's numbers (D125). */
export const PLANTA_NUCLEAR = {
  /** The Central's microreactor: Westinghouse eVinci. */
  microrreactorMWe: d(5, "en-desarrollo", FUENTES_PN.evinci),
  microrreactorMWt: d(15, "en-desarrollo", FUENTES_PN.evinci),
  anosSinRecargar: d(8, "en-desarrollo", FUENTES_PN.evinci),
  /** The TRIGA: 1 MW thermal, for research, isotopes and teaching (no electricity: its heat goes to the sea). */
  trigaMW: d(1, "real", `${FUENTES_PN.psu}; ${FUENTES_PN.triga}`),
  /** Its pool: Penn State's, 7,3 m deep and ~270 m³ (its plan, 8,6 × 4,3 m, ours from that volume). */
  piscina: { hondo: 7.3, largo: 8.6, ancho: 4.3, reality: "real" as Reality, source: `${FUENTES_PN.psu}; la planta de la piscina, nuestra (del volumen)` },
  /** The core: ~100 fuel elements in a hexagonal grid inside its graphite reflector. */
  nucleo: { elementos: 91, diametroElementoM: 0.0375, largoElementoM: 0.72, pasoM: 0.044, reflectorR: 0.55, reality: "real" as Reality, source: FUENTES_PN.triga },
  /** The pendulum: up a shaft in the rock (Cold Sanctuary §25), as long as the Panthéon's. */
  pendulo: { largoM: 67, masaKg: 28, reality: "real" as Reality, source: FUENTES_PN.foucault },
  /** Where the plant is: under the Factorian Deep. */
  latitud: d(-60.474, "real", FUENTES_PN.latitud),
  /** Rock between the plant and the ship's floors and the sea floor, m (≥ 60, Forsmark's SFR). */
  rocaM: d(60, "real", FUENTES_PN.cs4),
} as const;

/** The pendulum at this latitude (domain/planta-nuclear.ts). */
export const FOUCAULT_PN = foucault(PLANTA_NUCLEAR.pendulo.largoM, PLANTA_NUCLEAR.latitud.value);

/** A space of the plant (a cavern, the gallery, the lock), on the plan, m: x east, z north; floor at y 0. */
export interface SalaPN {
  readonly id: string;
  readonly nombre: string;
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
  /**
   * Its walls' height; the vault rises `boveda` over them. H5 (Berón 2026-12-15: «quizás se debe agregar altura para que
   * se vea más amplio»): 1,5 veces la de §25 (cavernas 18 + 7 m, galería y acceso 9 + 3 m), para volar dentro (nuestro).
   */
  readonly alto: number;
  readonly boveda: number;
  readonly que: string;
  readonly reality: Reality;
  readonly source: string;
}

/**
 * The plan (CS §25, ours in its details): the lock from the ship (west), the access hall, the gallery of 8 m with two
 * rows of 46 × 30 m caverns at its sides, 8 m of rock between the caverns of a row.
 */
export const SALAS_PN: readonly SalaPN[] = [
  { id: "esclusa", nombre: "Esclusa de la compuerta", x0: -12, x1: 0, z0: -4, z1: 4, alto: 8, boveda: 0, que: "La compuerta de la nave: se vacía el agua de la nave y se abre la de la planta, en seco", reality: "ficcion", source: "nuestro (D124): una esclusa de agua como la de la compuerta de arriba" },
  { id: "acceso", nombre: "Acceso y control radiológico", x0: 0, x1: 24, z0: -10, z1: 10, alto: 9, boveda: 3, que: "La taquilla de dosímetros, la frontera de la zona controlada y los dos portales de contaminación de la salida", reality: "real", source: `${FUENTES_PN.cs25}; ${FUENTES_PN.portal}` },
  { id: "galeria", nombre: "Galería de las cavernas", x0: 24, x1: 124, z0: -4, z1: 4, alto: 9, boveda: 3, que: "El paso de 8 m entre las dos filas de cavernas", reality: "real", source: FUENTES_PN.cs25 },
  { id: "central", nombre: "Central Nuclear", x0: 24, x1: 70, z0: 4, z1: 34, alto: 18, boveda: 7, que: "La sala de control, el pozo del microrreactor eVinci (5 MWe), la conversión de potencia y la calefacción", reality: "real", source: `${FUENTES_PN.cs25}; ${FUENTES_PN.evinci}` },
  { id: "servicios", nombre: "Central: electricidad y emergencias", x0: 78, x1: 124, z0: 4, z1: 34, alto: 18, boveda: 7, que: "La subestación, los diésel de emergencia, el almacén en seco del combustible gastado, la ventilación filtrada y el centro de emergencias", reality: "real", source: `${FUENTES_PN.cs25}; ${FUENTES_PN.cask}` },
  { id: "atomica", nombre: "Planta Atómica: el reactor TRIGA", x0: 24, x1: 70, z0: -34, z1: -4, alto: 18, boveda: 7, que: "El TRIGA de 1 MW en su piscina de 7,3 m, el puente, la consola, el conejo neumático, la purificación y el primario", reality: "real", source: `${FUENTES_PN.atomica}; ${FUENTES_PN.triga}; ${FUENTES_PN.psu}` },
  { id: "ciclotron", nombre: "Planta Atómica: ciclotrón y sala de física", x0: 78, x1: 124, z0: -34, z1: -4, alto: 18, boveda: 7, que: "El ciclotrón autoblindado con su celda caliente de FDG; la sala de física con el péndulo de Foucault, que sube 67 m por un pozo en la roca", reality: "real", source: `${FUENTES_PN.pettrace}; ${FUENTES_PN.foucault}` },
];

/** The doorways between spaces: at x (or z) from–to, in the wall `muro` of `sala` ("n", "s", "e", "o"). */
export const PUERTAS_PN: readonly { readonly sala: string; readonly muro: "n" | "s" | "e" | "o"; readonly desde: number; readonly hasta: number; readonly alto: number }[] = [
  { sala: "esclusa", muro: "e", desde: -3, hasta: 3, alto: 6 },
  { sala: "acceso", muro: "e", desde: -4, hasta: 4, alto: 6 },
  { sala: "central", muro: "s", desde: 43, hasta: 51, alto: 6 },
  { sala: "servicios", muro: "s", desde: 97, hasta: 105, alto: 6 },
  { sala: "atomica", muro: "n", desde: 43, hasta: 51, alto: 6 },
  { sala: "ciclotron", muro: "n", desde: 97, hasta: 105, alto: 6 },
];

/** The rock columns (CS §25: 4 × 4 m at (±8,3; 0) of each cavern) but the TRIGA's east one: a transfer beam there. */
export function columnasPN(): readonly { readonly sala: string; readonly x: number; readonly z: number }[] {
  const out: { sala: string; x: number; z: number }[] = [];
  for (const s of SALAS_PN.filter((q) => q.x1 - q.x0 === 46)) {
    const cx = (s.x0 + s.x1) / 2;
    const cz = (s.z0 + s.z1) / 2;
    for (const k of [-1, 1]) if (!(s.id === "atomica" && k === 1)) out.push({ sala: s.id, x: cx + k * 8.3, z: cz });
  }
  return out;
}
export const COLUMNA_LADO = 4;
/** CS §25: the transfer beam over the TRIGA's pool, wall to wall, under the roof, in the line of the missing column. */
export const VIGA_TRANSFERENCIA = { x: 47 + 8.3, ala: 2.4, reality: "real" as Reality, source: FUENTES_PN.cs25 } as const;

/** A piece of equipment: where it is (its middle), its footprint (w along x, d along z) and height, m. */
export interface EquipoPN {
  readonly id: string;
  readonly sala: string;
  readonly nombre: string;
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  /** What it is, with its numbers. */
  readonly que: string;
  readonly reality: Reality;
  readonly source: string;
  /** Its challenge (RETOS_PN), at its orange button. */
  readonly reto?: string;
  /** Walk through it (a portal), or not solid at all (a hole one looks down into is solid). */
  readonly pasa?: boolean;
}

const P = PLANTA_NUCLEAR.piscina;
/** The TRIGA's pool, its middle. */
export const PISCINA_PN = { x: 55, z: -21 } as const;
/** The microreactor's shaft: its middle, radius and depth to the reactor's cavern below, m. */
export const POZO_EVINCI = { x: 62, z: 28, r: 4, hondo: 22, reality: "real" as Reality, source: `${FUENTES_PN.cs4}; ${FUENTES_PN.evinci}; el hondo, nuestro` } as const;
/** The pendulum's ring, under its shaft. */
export const PENDULO_PN = { x: 117, z: -24, r: 3 } as const;

export const EQUIPOS_PN: readonly EquipoPN[] = [
  // ── Acceso ──
  { id: "taquilla", sala: "acceso", nombre: "Taquilla de dosímetros", x: 6, z: -9.2, w: 4, d: 0.6, h: 2, que: "Cada uno coge el suyo al entrar y lee su dosis al salir: el límite, 20 mSv al año (ICRP 103)", reality: "real", source: FUENTES_PN.atomica },
  { id: "portal-1", sala: "acceso", nombre: "Portal de contaminación (salida)", x: 15, z: -2.2, w: 1.1, d: 1.3, h: 2.3, que: "Monitor de cuerpo entero de dos pasos: de frente y de espaldas, unos segundos cada uno; si suena, a lavarse y volver a medir. Irradiar no es contaminar", reality: "real", source: FUENTES_PN.portal, reto: "pn-portal", pasa: true },
  { id: "portal-2", sala: "acceso", nombre: "Portal de contaminación (salida)", x: 15, z: 2.2, w: 1.1, d: 1.3, h: 2.3, que: "El segundo portal de la salida", reality: "real", source: FUENTES_PN.portal, pasa: true },
  { id: "ducha", sala: "acceso", nombre: "Ducha de descontaminación", x: 21.5, z: 8.6, w: 2.4, d: 2, h: 2.4, que: "Si un portal suena: lavarse con agua templada y jabón, sin frotar fuerte, y volver a medir", reality: "real", source: FUENTES_PN.portal },
  // ── Central ──
  { id: "sala-control", sala: "central", nombre: "Sala de control", x: 33, z: 28.5, w: 14, d: 9, h: 3.5, que: "Los paneles del microrreactor (potencia, temperaturas de los tubos de calor, el Brayton, la red), tres puestos de operador y la mesa del jefe de turno; dos personas de guardia", reality: "real", source: `${FUENTES_PN.cs25}; ${FUENTES_PN.nrc}` },
  { id: "pozo-evinci", sala: "central", nombre: "Pozo del microrreactor eVinci", x: POZO_EVINCI.x, z: POZO_EVINCI.z, w: 2 * (POZO_EVINCI.r + 0.6), d: 2 * (POZO_EVINCI.r + 0.6), h: 1.1, que: "Abajo, en su caverna con 60 m de roca, el eVinci de Westinghouse: 5 MWe (15 MWt) con tubos de calor y combustible TRISO, 8 años sin recargar; vuelve entero a la fábrica", reality: "en-desarrollo", source: POZO_EVINCI.source },
  { id: "conversion", sala: "central", nombre: "Conversión de potencia (ciclo Brayton de aire)", x: 63, z: 11, w: 10, d: 4, h: 3.2, que: "El calor del reactor calienta aire en un intercambiador; el aire mueve una turbina y su generador de 5 MWe, y sale por el recuperador", reality: "en-desarrollo", source: FUENTES_PN.evinci },
  { id: "calefaccion", sala: "central", nombre: "Calefacción de la nave (intercambiador)", x: 29, z: 10, w: 6, d: 6, h: 3, que: "El calor que sobra del ciclo, a los lazos de agua de la nave", reality: "real", source: FUENTES_PN.cs25 },
  // ── Servicios ──
  { id: "subestacion", sala: "servicios", nombre: "Subestación", x: 85, z: 28.5, w: 10, d: 5, h: 3.4, que: "Dos transformadores de 6,3 MVA y las cabinas de media tensión: la corriente de la planta a la nave", reality: "real", source: `${FUENTES_PN.cs25}; la potencia de los transformadores, nuestra` },
  { id: "diesel", sala: "servicios", nombre: "Diésel de emergencia", x: 116, z: 29, w: 8, d: 6.5, h: 2.6, que: "Dos grupos electrógenos de ~2 MW, uno por tren: arrancan solos si se va la corriente y dan la de seguridad", reality: "real", source: FUENTES_PN.diesel },
  { id: "almacen-seco", sala: "servicios", nombre: "Almacén en seco del combustible gastado", x: 101.5, z: 29.5, w: 11, d: 5.5, h: 6, que: "Contenedores de acero y hormigón refrigerados por el aire, sin agua: el combustible gastado del TRIGA (el eVinci vuelve entero a su fábrica)", reality: "real", source: FUENTES_PN.cask },
  { id: "ventilacion", sala: "servicios", nombre: "Ventilación filtrada (filtros HEPA)", x: 84, z: 9.5, w: 6, d: 2.2, h: 2.6, que: "El aire de las salas pasa por prefiltros y filtros HEPA (99,97 % a 0,3 µm) antes de subir por la chimenea; dos trenes", reality: "real", source: FUENTES_PN.hepa, reto: "pn-filtro" },
  { id: "toma-pasiva", sala: "servicios", nombre: "Toma pasiva de agua", x: 116, z: 17, w: 3, d: 2, h: 1.4, que: "Las válvulas que abren solas el agua de mar a las salas de los reactores si todo falla (CS §25: 72 h y más)", reality: "real", source: FUENTES_PN.cs25 },
  { id: "panel-roca", sala: "servicios", nombre: "Centro de emergencias y panel de la roca", x: 118, z: 9, w: 8, d: 3, h: 1.4, que: "Los puestos de emergencia y el panel de la roca: extensómetros, el agua que entra y el sumidero", reality: "real", source: `${FUENTES_PN.cs25}; ${FUENTES_PN.cs4}` },
  // ── Planta Atómica ──
  { id: "piscina-triga", sala: "atomica", nombre: "Piscina del reactor TRIGA", x: PISCINA_PN.x, z: PISCINA_PN.z, w: P.largo + 0.8, d: P.ancho + 0.8, h: 1, que: `El núcleo a ${P.hondo.toLocaleString("es-ES")} m bajo el agua: unos 90 elementos de uranio e hidruro de circonio; el agua modera, enfría y blinda; a potencia, el brillo azul de Cherenkov`, reality: "real", source: `${FUENTES_PN.psu}; ${FUENTES_PN.triga}; ${FUENTES_PN.cherenkov}` },
  { id: "puente-triga", sala: "atomica", nombre: "Puente del reactor", x: PISCINA_PN.x, z: PISCINA_PN.z, w: 2.2, d: P.ancho + 3, h: 1.1, que: "Sobre la piscina, con los cuatro mecanismos de las barras (transitoria, dos shim y regulación); desde él se mira el núcleo", reality: "real", source: FUENTES_PN.ut, pasa: true },
  { id: "consola-triga", sala: "atomica", nombre: "Consola del TRIGA", x: 45, z: -13, w: 4.5, d: 1.4, h: 1.3, que: "El arranque, la potencia, el automático y el SCRAM: los canales de arranque, el periodo y la potencia lineal y logarítmica", reality: "real", source: `${FUENTES_PN.atomica}; ${FUENTES_PN.ut}`, reto: "pn-arranque" },
  { id: "conejo", sala: "atomica", nombre: "Conejo neumático", x: 62.5, z: -15, w: 1.2, d: 0.8, h: 1.6, que: "Manda una cápsula al núcleo y la trae: activación neutrónica (A = Nσφ(1 − e^(−λt)))", reality: "real", source: FUENTES_PN.atomica },
  { id: "purificacion", sala: "atomica", nombre: "Purificación del agua", x: 64, z: -27, w: 3, d: 1.5, h: 2, que: "Resinas de intercambio iónico: se cambian si la conductividad pasa de 2 µS/cm", reality: "real", source: FUENTES_PN.atomica },
  { id: "primario", sala: "atomica", nombre: "Bomba del primario e intercambiador", x: 64, z: -31, w: 4, d: 2, h: 1.8, que: "Dos circuitos que nunca se mezclan; el frío, el agua de mar", reality: "real", source: FUENTES_PN.atomica },
  { id: "mesa-geiger", sala: "atomica", nombre: "Cámara de niebla y contador Geiger", x: 30, z: -9, w: 3, d: 1, h: 0.9, que: "Ver las trazas del fondo natural y medir que baja con 1/r²", reality: "real", source: FUENTES_PN.atomica },
  // ── Ciclotrón y física ──
  { id: "ciclotron", sala: "ciclotron", nombre: "Ciclotrón autoblindado (tipo PETtrace)", x: 84, z: -26, w: 2.6, d: 2.2, h: 2.3, que: "Iones H⁻ en un campo de 1,8 T a 27,2 MHz, hasta 16,5 MeV; la lámina de carbono les quita los electrones y salen al blanco de agua enriquecida: ¹⁸O(p,n)¹⁸F", reality: "real", source: `${FUENTES_PN.pettrace}; el tamaño, aproximado` },
  { id: "ciclotron-consola", sala: "ciclotron", nombre: "Consola del ciclotrón", x: 84, z: -14, w: 3, d: 1.2, h: 1.2, que: "El haz, el blanco y el envío del flúor-18 por la línea blindada a la celda caliente", reality: "real", source: FUENTES_PN.pettrace, reto: "pn-fdg" },
  { id: "celda-caliente", sala: "ciclotron", nombre: "Celda caliente de síntesis de FDG", x: 88.5, z: -30.5, w: 2, d: 1.4, h: 2.4, que: "Blindada con plomo y vidrio plomado: el módulo automático hace el FDG en ~25 min con ~60 %; una PET de adulto, ≈ 370 MBq", reality: "real", source: FUENTES_PN.pettrace },
  { id: "pendulo", sala: "ciclotron", nombre: "Péndulo de Foucault", x: PENDULO_PN.x, z: PENDULO_PN.z, w: 2 * PENDULO_PN.r + 0.6, d: 2 * PENDULO_PN.r + 0.6, h: 0.4, que: `${PLANTA_NUCLEAR.pendulo.largoM} m de cable y ${PLANTA_NUCLEAR.pendulo.masaKg} kg, como el del Panteón: va y viene cada ${FOUCAULT_PN.periodoS.toFixed(1).replace(".", ",")} s, y a 60°28′S su plano gira ${FOUCAULT_PN.gradosPorHora.toFixed(1).replace(".", ",")}° por hora al revés que el reloj: la Tierra gira debajo`, reality: "real", source: FUENTES_PN.foucault },
  { id: "banco-curie", sala: "ciclotron", nombre: "Banco de Curie (electrómetro y cuarzo)", x: 101, z: -9, w: 3, d: 1, h: 0.9, que: "Medir la radiactividad como Marie Curie en 1898: la corriente de las sales de uranio, con el cuarzo piezoeléctrico", reality: "real", source: FUENTES_PN.atomica },
];

export const equipoPN = (id: string): EquipoPN | undefined => EQUIPOS_PN.find((e) => e.id === id);

/** Where she arrives, inside the lock (the ship's gate behind her), and the orange button back to the ship. */
export const LLEGADA_PN = { x: -7, z: 0, yaw: -Math.PI / 2, volverM: 4 } as const;

/**
 * THE MACHINES' CHALLENGES (D125: «retos de las máquinas con el botón naranja, como la planta de autosustento»), each the
 * real procedure, with its source.
 */
export const RETOS_PN: Readonly<Record<string, Procedure>> = {
  "pn-arranque": {
    id: "pn-arranque",
    title: "Arranque del TRIGA: subir las barras en orden",
    scenario: "Hay irradiaciones para el hospital: el reactor debe llegar a crítico y subir a 1 MW",
    steps: [
      "Coger el dosímetro y leer el registro del turno anterior",
      "Comprobar la piscina: nivel, temperatura y conductividad del agua",
      "Comprobar la fuente de neutrones y que los canales de arranque cuentan",
      "Rearmar la consola con las cuatro barras dentro y probar el SCRAM",
      "Anunciar el arranque por la megafonía",
      "Sacar la barra transitoria hasta el tope",
      "Sacar la barra shim 1 por pasos, mirando el contaje y el periodo",
      "Sacar la barra shim 2 por pasos, igual",
      "Sacar la barra de regulación hasta que el periodo sea estable y positivo: crítico",
      "Subir a 1 MW y pasar la regulación a automático",
    ],
    wrong: ["Sacar las cuatro barras a la vez", "Arrancar sin la fuente de neutrones", "Sacar primero la barra de regulación", "Subir a potencia sin comprobar el periodo"],
    kind: "trabajar",
    reward: "salud",
    reality: "real",
    source: `${FUENTES_PN.atomica} (cinética puntual, barras y disparos); ${FUENTES_PN.ut}; ${FUENTES_PN.nrc}`,
    palabra: "Arranque",
  },
  "pn-portal": {
    id: "pn-portal",
    title: "Comprobación diaria del portal de contaminación",
    scenario: "Antes del primer turno: el portal de la salida debe medir bien",
    steps: [
      "Medir el fondo del portal sin nadie dentro",
      "Poner la fuente de comprobación en su soporte",
      "Comprobar que salta la alarma con la fuente",
      "Retirar la fuente y guardarla en su contenedor",
      "Pasar por el portal: de frente, con las manos en los sensores",
      "Darse la vuelta y medir de espaldas",
      "Apuntar la comprobación en el registro",
    ],
    wrong: ["Saltarse la medida porque no se ha tocado nada", "Dejar la fuente puesta", "Medir solo de frente"],
    kind: "trabajar",
    reward: "salud",
    reality: "real",
    source: FUENTES_PN.portal,
    palabra: "Contaminación",
  },
  "pn-filtro": {
    id: "pn-filtro",
    title: "Cambio del filtro HEPA de la ventilación",
    scenario: "La presión diferencial del filtro ha pasado de su límite: está cargado",
    steps: [
      "Leer la presión diferencial del filtro en su manómetro",
      "Pasar la ventilación al tren de reserva",
      "Ponerse guantes, mascarilla y el dosímetro",
      "Abrir la puerta de la caja con la bolsa puesta",
      "Sacar el filtro viejo dentro de la bolsa y sellarla",
      "Meter el filtro nuevo por una bolsa nueva y cerrar la caja",
      "Prueba de fugas con aerosol aguas arriba y abajo: 99,95 % o más",
      "Volver al tren principal y apuntarlo",
    ],
    wrong: ["Abrir la caja sin bolsa", "Saltarse la prueba de fugas", "Cambiar el filtro con el tren en marcha"],
    kind: "trabajar",
    reward: "salud",
    reality: "real",
    source: FUENTES_PN.hepa,
    palabra: "Filtro",
  },
  "pn-fdg": {
    id: "pn-fdg",
    title: "Ciclotrón: flúor-18 y síntesis de FDG",
    scenario: "El hospital pide FDG para una PET: caduca en horas, por eso se hace aquí",
    steps: [
      "Coger el dosímetro y comprobar que la sala del ciclotrón está vacía",
      "Llenar el blanco de agua enriquecida en oxígeno-18",
      "Arrancar el haz: 16,5 MeV sobre el blanco",
      "Irradiar unas dos horas: ¹⁸O(p,n)¹⁸F",
      "Parar el haz y mandar el flúor-18 por la línea blindada a la celda caliente",
      "Lanzar la síntesis automática de FDG (~25 min)",
      "Control de calidad y dosis de 370 MBq al hospital",
    ],
    wrong: ["Entrar en la sala con el haz en marcha", "Irradiar seis horas: más no suma", "Abrir la celda caliente durante la síntesis"],
    kind: "trabajar",
    reward: "salud",
    reality: "real",
    source: FUENTES_PN.pettrace,
    palabra: "Ciclotrón",
  },
};

/** The plant's staff: Cold Sanctuary's residents of sanctuary 2 (domain/planta-nuclear.ts `enLaPlanta`). */
export const PERSONAL_PN = { quienes: ["irosene", "lizmibet"] as const, reality: "licencia" as Reality, source: FUENTES_PN.jornada } as const;
