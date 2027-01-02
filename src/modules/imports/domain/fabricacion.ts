import type { Sourced } from "@core/units";

/**
 * T123 (D160; Berón 2026-12-14: «no entiendo porque dices que no necesitamos la fábrica de compuestos… en mi mente eso
 * significa que se hacen en sanctuary3 para aprovechar las instalaciones de cohetes y hacer envíos y recibos directos»):
 * what the 6 orders is made in the factory of the 3's kingdom, beside the launch pad (docs/design/recepcion-s6.md
 * §La fábrica), before it is integrated and launched. Each order is one kind of job (`Encargo`) and takes its days there
 * on the same clock as the trip (the 6's game hours per transit day). Pure.
 */
export type Encargo = "vivo" | "propulsante" | "suministros" | "pieza" | "nave";

const LATE_LOAD = "NASA, carga tardía de la Dragon: lo vivo y lo perecedero entra en la cápsula ~24 h antes del despegue (CRS): https://www.nasa.gov/humans-in-space/commercial-space/commercial-resupply/";
const TVAC = "ESA (2024-10), MetOp-SG-B1 en la cámara de vacío térmico de Airbus en Toulouse: la prueba dura un mes, día y noche: https://www.esa.int/ESA_Multimedia/Images/2024/10/MetOp-SG-B1_enters_the_thermal-vacuum_chamber";
const RUTHERFORD = "3D Printing Industry (2025), el Rutherford n.º 1 000: todas sus piezas grandes se imprimen en un día; Rocket Lab hace ~200 al año en Long Beach: https://3dprintingindustry.com/news/rocket-labs-3d-printed-engine-hits-1000-units-251599/";
const STARFACTORY = "NASASpaceflight (2026-03), «From Steel Rolls to Starship at the Starfactory»: de la bobina de acero a los anillos, las secciones y el apilado en la Mega Bay, en semanas: https://www.nasaspaceflight.com/2026/03/steel-rolls-to-starship/";

/** Days in the factory and the integration room, by kind of job (nuestro, from the real times cited). */
export const DIAS_FABRICA: Readonly<Record<Encargo, Sourced<number>>> = {
  vivo: { value: 1, source: LATE_LOAD, note: "nuestro: no se fabrica; entra como carga tardía" },
  propulsante: { value: 7, source: `${LATE_LOAD}; nuestro: sale del depósito del reino, se revisa y se carga en sus tanques`, note: "nuestro" },
  suministros: { value: 21, source: `${RUTHERFORD}; nuestro: las piezas de los kits se fabrican (imprimir, mecanizar), se revisan en la sala limpia y se meten en sus bolsas`, note: "nuestro" },
  pieza: { value: 45, source: `${RUTHERFORD}; ${TVAC}; nuestro: hacer la pieza (días) y probarla (vibración y vacío térmico, semanas)`, note: "nuestro" },
  nave: { value: 120, source: `${STARFACTORY}; ${TVAC}; nuestro: estructura, compuestos, motores, integración y un mes de vacío térmico`, note: "nuestro" },
};

const PROPULSANTES = new Set(["xenon", "helio", "mmh", "lmp-103s", "hidracina", "nto"]);

/** The kind of job of an order of station goods: only propellants is «propulsante»; anything else (kits) is made. */
export function encargoDeBienes(goods: Readonly<Record<string, number>>): Encargo {
  const ids = Object.entries(goods).filter(([, n]) => n > 0).map(([id]) => id);
  return ids.length && ids.every((id) => PROPULSANTES.has(id)) ? "propulsante" : "suministros";
}

/** Its time in the factory on the 6's clock, game hours. */
export const horasDeFabrica = (e: Encargo, gameHoursPerDay: number): number => DIAS_FABRICA[e].value * gameHoursPerDay;
