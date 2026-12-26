import type { FloorPlan, Placed } from "./kit";

/**
 * THE RECEPTION OF SANCTUARY 6'S ORDERS IN THE KINGDOM (D140, T107; docs/design/recepcion-s6.md): the floors of the launch
 * pad's columns (the 39A's two free ones, and the Starship tower's four). Each copies what the real place has: a payload
 * processing facility (NASA's SSPF, SpaceX's PPF), a cargo store (the ISS's bags and cold stowage), a launch and catch
 * control room, a sample curation lab (NASA JSC, OSIRIS-REx) and a ship workshop (Starbase). Plan 40 × 40 m, laid out by
 * hand (`aMano`: every thing within 6 m of another, reglas §2.10); the layout is ours (models/recepcion.ts and the guard room's and the lab's models of the 1).
 */
const SIZE = { x: 40, z: 40 } as const;
const PI = Math.PI;
const P = (model: string, x: number, z: number, rot?: number, name?: string): Placed => ({ model, x, z, ...(rot ? { rot } : {}), ...(name ? { name } : {}) });
const floor = P("prod-suelo", 0, 0);
const SRC = "nuestro (D140, T107), del equipo real de cada sala: docs/design/recepcion-s6.md";

/** The payload processing facility: the cargo Dragon on its stand, the clean rooms, the mass table, the hypergol cart. */
function integracion(): FloorPlan {
  const items = [floor, P("rec-dragon-carga", 0, -4.5), P("rec-palet-mbag", 0, 7, 0, "Carga lista para meter en la Dragon"), P("rec-sala-limpia", -14, -15), P("rec-sala-limpia", -14, -6, 0, "Sala limpia 2: la carga abierta y revisada"), P("rec-mesa-masas", 9, -15), P("rec-carga-hipergolica", 9, -6, PI / 2), P("rec-carro-carga", 9, 1.5, PI / 2, "Carro con el contenedor que va a la plataforma")];
  items.push(P("puesto-ordenador", -6.5, -17.5, 0, "Puesto de la carga que llega"), P("rec-palet-mbag", 16.5, -15), P("rec-palet-mbag", 16.5, -12.5), P("rec-carro-carga", -6.5, -10, PI / 2, "Carro de la carga que entra"), P("puesto-ordenador", 17, -5, -PI / 2, "Lista de la carga: cada bolsa, su peso y su sitio en la Dragon"), P("rec-carro-carga", -8, 9, PI / 2), P("rec-estanteria-ctb", -9, 1.5, PI / 2, "Bolsas que se revisan"), P("rec-grua-portico", 9, 9));
  items.push(P("rec-puesto-inventario", -17, 6, PI / 2), P("rec-estanteria-ctb", -9, 16.5, PI, "Bolsas listas para la Dragon"), P("rec-estanteria-ctb", 5.5, 16.5, PI, "Bolsas que vuelven"), P("rec-palet-mbag", 11, 16), P("mec-estanteria", 18, 5, -PI / 2, "Útiles de la integración"), P("aseos-1", -17, 17.2, PI));
  return { id: "integracion-cargas", size: SIZE, aMano: true, items, source: `${SRC}; NASA KSC, Space Station Processing Facility` };
}

/** The store: racks of cargo bags, pallets of M-bags, the freezers, the forklift and the inventory desk. */
function almacen(): FloorPlan {
  const items = [floor, ...[-16, -11, -6, 6, 11].map((x) => P("rec-estanteria-ctb", x, -17)), P("rec-congeladores", 16, -17)];
  items.push(...[-16, -14.5, -8, -6.5].map((x) => P("rec-palet-mbag", x, -7)), P("rec-carretilla", 0, -6), P("rec-puesto-inventario", 9, -7));
  items.push(P("rec-estanteria-ctb", -14, 3, 0, "Bolsas que vuelven del 6"), P("rec-estanteria-ctb", -6, 3), P("rec-estanteria-ctb", 6, 3), P("rec-congeladores", 15, 3, 0, "Congeladores de lo que baja"), P("rec-palet-mbag", 17.5, -7));
  items.push(P("rec-palet-mbag", -9, 12), P("rec-palet-mbag", -7.5, 12), P("rec-palet-mbag", 8, 12), P("rec-palet-mbag", 9.5, 12), P("rec-estanteria-ctb", 15, 12), P("rec-palet-mbag", 3.5, 16.5), P("rec-palet-mbag", 0.5, 9, 0, "Palé que espera su sitio"), P("rec-congeladores", -16, 11, PI / 2), P("aseos-1", -16.5, 17.2, PI));
  return { id: "almacen-recepcion", size: SIZE, aMano: true, items, source: `${SRC}; NASA, Cargo Transfer Bags e IMS de la ISS` };
}

/** The tower's control room: the video wall, two rows of consoles, the radio and the flight-dynamics and weather desks. */
function control(): FloorPlan {
  const items = [floor, ...[-5.5, -1.8, 1.8, 5.5].map((x) => P("guardia-muro-video", x, -16.5))];
  items.push(...[-12, -6, 0, 6, 12].map((x) => P("guardia-consola", x, -8)), ...[-9, -3, 3, 9].map((x) => P("guardia-consola", x, -1)));
  items.push(P("guardia-radio", -15, -16.5, 0, "Radio con la nave que vuelve"), P("guardia-tablero", 15, -16.5, 0, "La cuenta atrás y el «listo» de cada puesto"));
  items.push(P("rec-estanteria-ctb", -18.5, -3, PI / 2, "Procedimientos de la captura"), P("rec-estanteria-ctb", 18.5, -3, -PI / 2, "Repuestos de los puestos"), P("puesto-ordenador", -17, 5, PI / 2, "Dinámica de vuelo: la trayectoria de vuelta"), P("puesto-ordenador", 17, 5, -PI / 2, "Meteorología: el viento a 40 km"), P("guardia-respaldo", 0, 6, 0, "Director de vuelo"), P("puesto-ordenador", 17.5, 11, -PI / 2, "Seguridad: la zona de caída"));
  items.push(P("puesto-ordenador", -10, 12, PI, "Enlace con el 6"), P("mus-sofa", 0, 12, PI, "Descanso del equipo"), P("guardia-tablero", 5.5, 17.5, PI, "Turnos del equipo"), P("rec-estanteria-ctb", 10, 12.5, PI, "Manuales y procedimientos de la captura"), P("aseos-1", -16.5, 17.2, PI));
  return { id: "control-captura", size: SIZE, aMano: true, items, source: `${SRC}; SpaceX, sala de control de Starbase` };
}

/** The sample lab: the nitrogen gloveboxes, the microscopes, the cryogenic and cold storage, the cabinets. */
function muestras(): FloorPlan {
  const items = [floor, ...[-15, -10, 9, 14].map((x) => P("rec-guantera-n2", x, -17)), P("lab-microscopio", -15, -8), P("lab-microscopio", -11, -8), P("lab-campana", 9, -8), P("lab-microscopio", -5, -16.5), P("lab-microscopio", 5, -16.5)];
  items.push(...[-2, 0, 2].map((z) => P("lab-criogenico", -18, z, PI / 2)), P("lab-camara-fria", 17.5, -7, -PI / 2), P("rec-mesa-masas", 0, -8.5), P("lab-microscopio", 5, -1.5), P("rec-sala-limpia", 13, 3));
  items.push(P("cie-mesa-laboratorio", -8, -1, 0, "Mesa del reparto de las muestras"), P("cie-vitrina", -8, 7, 0, "Vitrina de las muestras del 6"), P("cie-mesa-laboratorio", 2, 7), P("rec-estanteria-ctb", -9, 16, PI, "Bolsas de las muestras que llegan"), P("puesto-ordenador", 11, 15, PI, "Catálogo de las muestras"), P("lab-criogenico", 17.5, 9, -PI / 2), P("lab-camara-fria", -18, 10, PI / 2), P("lab-criogenico", 3.5, 17, PI, "Congelador de las muestras que se guardan"), P("aseos-1", -16.5, 17.2, PI));
  return { id: "muestras-s6", size: SIZE, aMano: true, items, source: `${SRC}; NASA JSC, curación de las muestras de Bennu (OSIRIS-REx)` };
}

/** The workshop of the ships that come back: Raptors on their stands, scissor lifts, heat-shield tiles, the gantry. */
function taller(): FloorPlan {
  const items = [floor, ...[-16, -12, -6.5, 6, 10, 14].map((x) => P("rec-raptor-soporte", x, -16)), ...[-12, -5, 5, 12].map((x) => P("rec-plataforma-tijera", x, -6))];
  items.push(...[-8, -4, 0, 4].map((z) => P("rec-losetas", 18, z, PI / 2)), P("rec-carro-carga", -17, 4, 0), P("rec-losetas", 12, 1.5, 0, "Losetas que se cambian hoy"), P("rec-grua-portico", 2, 5));
  items.push(P("mec-banco", -15, 13), P("mec-banco", 2, 12.5, 0, "Banco de los motores"), P("rec-carretilla", -8, 3), P("mec-aceite", -6, 13), P("mec-soldadura", 11, 10), P("mec-estanteria", 8, 17, PI), P("mec-compresor", 17.5, 10, -PI / 2), P("aseos-1", -16.5, 17.2, PI));
  return { id: "taller-naves-s6", size: SIZE, aMano: true, items, source: `${SRC}; SpaceX Starbase` };
}

export const RECEPCION_FLOORS: readonly FloorPlan[] = [integracion(), almacen(), control(), muestras(), taller()];
