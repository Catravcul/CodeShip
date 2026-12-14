import type { FloorPlan, Placed } from "./kit";

/**
 * THE FACTORY OF THE KINGDOM (T123, D160; docs/design/recepcion-s6.md §La fábrica): the four floors on the Starship
 * tower's columns where what sanctuary 6 orders is made before it is integrated and launched: the foundry and the steel
 * structures (Starfactory, Michoud), the engines (Rocket Lab's printed Rutherford), the carbon composites (Electron) and
 * integration and testing (Airbus Toulouse). The equipment is real and at its size (models/fabrica.ts); the layout is
 * ours. Plan 38 × 36 m (each spread to the floor's 40 × 40).
 */
const SIZE = { x: 38, z: 36 } as const;
const PI = Math.PI;
const P = (model: string, x: number, z: number, rot?: number, name?: string): Placed => ({ model, x, z, ...(rot ? { rot } : {}), ...(name ? { name } : {}) });
const floor = P("prod-suelo", 0, 0);
const SRC = "nuestro (D160, T123), del equipo real de cada taller: docs/design/recepcion-s6.md §La fábrica";

/** The foundry and the structures: the asteroid metal in, steel coils and sheet, a Starship ring and dome, the friction-stir weld tool. */
function estructuras(): FloorPlan {
  const items = [floor, P("fab-lingotes-feni", -16, -15), P("fab-lingotes-feni", -13.5, -15), P("fab-lingotes-feni", -16, -12.5, 0, "Cromita de los asteroides rocosos"), P("fab-horno-vim", -9, -12), P("fab-laminadora", -1, -13)];
  items.push(P("fab-bobina", 6, -14), P("fab-bobina", 9.5, -14), P("fab-bobina", 13, -14), P("fab-anillo-starship", -9, 4), P("fab-cupula", 6, 3));
  items.push(P("fab-soldadora-fsw", 13, 12, 0, "Soldadora por fricción de barriles de aluminio (Falcon 9)"), P("rec-grua-portico", -1, -3), P("fab-control-produccion", -15, 14, 0, "Control de producción: órdenes de los pedidos del 6"), P("mec-estanteria", 15.5, -6, -PI / 2), P("aseos-1", 17, 16.5, PI));
  return { id: "fab-estructuras", size: SIZE, items, source: `${SRC}; SpaceX Starfactory; NASA Michoud` };
}

/** The engines: metal printers, the powder, the five-axis mill, the X-ray CT, Rutherford and Raptor engines. */
function motores(): FloorPlan {
  const items = [floor, ...[-13, -8, -3].map((x) => P("fab-impresora-metal", x, -14)), P("fab-armario-polvo", 3.5, -15), P("fab-fresadora", 10, -13), P("fab-fresadora", 15, -9, -PI / 2)];
  items.push(P("fab-tomografo", -14, -3), ...[-6, -3, 0, 3].map((x) => P("fab-rutherford", x, -4)), P("rec-raptor-soporte", 8, -2), P("rec-raptor-soporte", 11.5, -2));
  items.push(P("mec-banco", -14, 7, PI / 2), P("mec-estanteria", -6, 14, PI), P("fab-control-produccion", 3, 9, 0, "Puesto de la línea de motores"), P("rec-carro-carga", 12, 9, PI / 2), P("rec-mesa-masas", -2, 3), P("aseos-1", 17, 16.5, PI));
  return { id: "fab-motores", size: SIZE, items, source: `${SRC}; Rocket Lab, Long Beach (Rutherford); SpaceX (Raptor)` };
}

/** The composites: the prepreg freezer, the clean layup room, the fibre placement robot, the autoclave, the C-scan, an Electron stage. */
function compuestos(): FloorPlan {
  const items = [floor, P("fab-congelador-prepreg", -15, -14), P("rec-sala-limpia", -8.5, -13, 0, "Sala limpia del encintado a mano"), P("fab-encintadora", 3, -12), P("fab-autoclave", 2, 0)];
  items.push(P("fab-ultrasonidos", -13, 2), P("fab-electron-etapa", 4, 12), P("rec-carro-carga", -15, 12, PI / 2), P("mec-estanteria", 15.5, -12, -PI / 2), P("fab-control-produccion", 14, 10, -PI / 2, "Puesto de los compuestos"), P("aseos-1", -17, 16.5, PI));
  return { id: "fab-compuestos", size: SIZE, items, source: `${SRC}; Rocket Lab, el Electron de fibra de carbono` };
}

/** Integration and testing: the ISO 8 clean room, the satellite on its dolly, the mass table, the shaker, the thermal vacuum chamber, production control. */
function ait(): FloorPlan {
  const items = [floor, P("rec-sala-limpia", -13, -13), P("fab-satelite-carro", -13, -13.8), P("rec-sala-limpia", -6.5, -13), P("fab-satelite-carro", -6.5, -13.8), P("rec-mesa-masas", 1, -13)];
  items.push(P("fab-mesa-vibracion", 9, -12), P("fab-camara-tvac", 8, 4), P("fab-control-produccion", -12, 2, 0, "Control de producción de la fábrica: los pedidos del 6"), P("rec-grua-portico", -3, 4));
  items.push(P("rec-carro-carga", -14, 12, PI / 2), P("rec-estanteria-ctb", -5, 15, PI, "Bolsas listas para la integración de cargas"), P("rec-puesto-inventario", 3, 14, PI), P("aseos-1", 17, 16.5, PI));
  return { id: "fab-ait", size: SIZE, items, source: `${SRC}; Airbus, salas de integración y pruebas de Toulouse` };
}

export const FABRICA_FLOORS: readonly FloorPlan[] = [estructuras(), motores(), compuestos(), ait()];
