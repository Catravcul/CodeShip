import type { FloorPlan, Placed } from "./kit";

/**
 * THE RECEPTION OF SANCTUARY 6'S ORDERS IN THE KINGDOM (D140, T107; docs/design/recepcion-s6.md): the floors of the launch
 * pad's columns (the 39A's two free ones, and the Starship tower's four). Each copies what the real place has: a payload
 * processing facility (NASA's SSPF, SpaceX's PPF), a cargo store (the ISS's bags and cold stowage), a launch and catch
 * control room, a sample curation lab (NASA JSC, OSIRIS-REx) and a ship workshop (Starbase). Plan 26 × 20 m as the
 * Producción floors; the layout is ours (models/recepcion.ts and the guard room's and the lab's models of the 1).
 */
const SIZE = { x: 26, z: 20 } as const;
const PI = Math.PI;
const P = (model: string, x: number, z: number, rot?: number, name?: string): Placed => ({ model, x, z, ...(rot ? { rot } : {}), ...(name ? { name } : {}) });
const floor = P("prod-suelo", 0, 0);
const SRC = "nuestro (D140, T107), del equipo real de cada sala: docs/design/recepcion-s6.md";

/** The payload processing facility: the cargo Dragon on its stand, the clean room, the mass table, the hypergol cart. */
function integracion(): FloorPlan {
  const items = [floor, P("rec-dragon-carga", 0, -3), P("rec-sala-limpia", -8.5, -6.8), P("rec-mesa-masas", 8, -7), P("rec-carga-hipergolica", 6.5, -1.5, PI / 2)];
  items.push(P("rec-carro-carga", -8.5, 0.5, PI / 2), P("rec-grua-portico", 8.5, 3.5), P("rec-puesto-inventario", -10, 5, PI / 2), P("rec-estanteria-ctb", -6, 8.4, PI, "Bolsas listas para la Dragon"), P("aseos-1", 10.9, -9.1));
  return { id: "integracion-cargas", size: SIZE, items, source: `${SRC}; NASA KSC, Space Station Processing Facility` };
}

/** The store: racks of cargo bags, pallets of M-bags, the freezers, the forklift and the inventory desk. */
function almacen(): FloorPlan {
  const items = [floor, ...[-9.5, -6, -2.5, 1].map((x) => P("rec-estanteria-ctb", x, -8.6)), P("rec-congeladores", 9.5, -8.6)];
  items.push(P("rec-carretilla", 1, -2.5), ...[[-9, -3.5], [-6.5, -3.5], [-9, -1], [-6.5, -1]].map(([x, z]) => P("rec-palet-mbag", x!, z!)));
  items.push(P("rec-puesto-inventario", 9, 1.5), P("rec-estanteria-ctb", 11.5, -3.5, -PI / 2, "Bolsas que vuelven del 6"), P("rec-palet-mbag", 5, 2), P("rec-congeladores", -9, 6, PI / 2, "Congeladores de lo que baja"), P("aseos-1", 10.9, 9.1, PI));
  return { id: "almacen-recepcion", size: SIZE, items, source: `${SRC}; NASA, Cargo Transfer Bags e IMS de la ISS` };
}

/** The tower's control room: the video wall, two rows of consoles, the radio and the two flight-dynamics desks. */
function control(): FloorPlan {
  const items = [floor, ...[-4.5, 0, 4.5].map((x) => P("guardia-muro-video", x, -9.2))];
  items.push(...[-6, -2, 2, 6].map((x) => P("guardia-consola", x, -4.5)), ...[-4, 0, 4].map((x) => P("guardia-consola", x, 0.5)));
  items.push(P("puesto-ordenador", -10.5, 2, PI / 2, "Dinámica de vuelo: la trayectoria de vuelta"), P("puesto-ordenador", 10.5, 2, -PI / 2, "Meteorología: el viento a 40 km"), P("guardia-radio", -10, -8.5, 0, "Radio con la nave que vuelve"), P("aseos-1", -10.9, 9.1, PI));
  return { id: "control-captura", size: SIZE, items, source: `${SRC}; SpaceX, sala de control de Starbase` };
}

/** The sample lab: the nitrogen gloveboxes, the microscopes, the cryogenic and cold storage, the cabinet. */
function muestras(): FloorPlan {
  const items = [floor, ...[-7, -3, 1].map((x) => P("rec-guantera-n2", x, -8.6)), P("lab-microscopio", 6, -8.8), P("lab-microscopio", 9.5, -8.8)];
  items.push(P("lab-criogenico", -11.5, -3, PI / 2), P("lab-criogenico", -11.5, -1, PI / 2), P("lab-camara-fria", 11.5, -3, -PI / 2), P("rec-mesa-masas", 0, -2.5));
  items.push(P("cie-vitrina", -6, 3, 0, "Vitrina de las muestras del 6"), P("lab-campana", 6, 2), P("rec-sala-limpia", -8, 7.5), P("aseos-1", 10.9, 9.1, PI));
  return { id: "muestras-s6", size: SIZE, items, source: `${SRC}; NASA JSC, curación de las muestras de Bennu (OSIRIS-REx)` };
}

/** The workshop of the ships that come back: Raptors on their stands, scissor lifts, heat-shield tiles, the gantry. */
function taller(): FloorPlan {
  const items = [floor, ...[-9, -5.5, -2].map((x) => P("rec-raptor-soporte", x, -7.5)), P("rec-plataforma-tijera", 3, -6.5), P("rec-plataforma-tijera", 6, -6.5)];
  items.push(...[-7, -4, -1].map((z) => P("rec-losetas", 10.5, z, PI / 2)), P("rec-carro-carga", -8.5, 1.5, PI / 2), P("rec-grua-portico", 1, 2.5));
  items.push(P("mec-banco", -11.5, 6, PI / 2), P("mec-estanteria", 7, 6.5, PI), P("aseos-1", -10.9, 9.1, PI));
  return { id: "taller-naves-s6", size: SIZE, items, source: `${SRC}; SpaceX Starbase` };
}

export const RECEPCION_FLOORS: readonly FloorPlan[] = [integracion(), almacen(), control(), muestras(), taller()];
