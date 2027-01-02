import type { FloorPlan, Placed } from "./kit";

/**
 * THE FACTORY OF THE KINGDOM (T123, D160; docs/design/recepcion-s6.md §La fábrica): the four floors on the Starship
 * tower's columns where what sanctuary 6 orders is made before it is integrated and launched: the foundry and the steel
 * structures (Starfactory, Michoud), the engines (Rocket Lab's printed Rutherford), the carbon composites (Electron) and
 * integration and testing (Airbus Toulouse). The equipment is real and at its size (models/fabrica.ts); the layout is
 * ours. Plan 38 × 36 m spread to the floor's 40 × 40 (the foundry); the other three laid out by hand on the 40 × 40.
 */
const SIZE = { x: 38, z: 36 } as const;
/** The floor's 40 × 40 (kit.ts FLOOR_SIZE): the floors laid out by hand (reglas §2.10), each thing within 6 m of another. */
const BIG = { x: 40, z: 40 } as const;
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

/** The engines: metal printers, the powder, the five-axis mills, the X-ray CT, Rutherford and Raptor engines. */
function motores(): FloorPlan {
  const items = [floor, ...[-15, -10, -5].map((x) => P("fab-impresora-metal", x, -16)), P("fab-armario-polvo", 5, -18), P("fab-armario-polvo", 3, -10, 0, "Tamizado del polvo que sobra"), P("fab-fresadora", 11, -15), P("fab-fresadora", 17.5, -7, -PI / 2)];
  items.push(P("fab-tomografo", -15, -5), ...[-7, -4, -1, 2].map((x) => P("fab-rutherford", x, -5)), P("rec-raptor-soporte", 8, -4), P("rec-raptor-soporte", 12, -4));
  items.push(P("mec-banco", -18.5, 5, PI / 2), P("rec-mesa-masas", -8, 5), P("fab-control-produccion", 3, 6, 0, "Puesto de la línea de motores"), P("rec-carro-carga", 14, 6, PI / 2), P("fab-impresora-metal", -13, 12, 0, "Impresora de metal 4: bombas y turbinas"));
  items.push(P("mec-estanteria", -5, 17.5, PI), P("fab-rutherford", 7, 13, 0, "Rutherford que espera su prueba"), P("fab-rutherford", 10, 13, 0, "Rutherford que espera su prueba"), P("mec-estanteria", 18.5, 10, -PI / 2), P("aseos-1", -16.5, 18.2, PI));
  return { id: "fab-motores", size: BIG, aMano: true, items, source: `${SRC}; Rocket Lab, Long Beach (Rutherford); SpaceX (Raptor)` };
}

/** The composites: the prepreg freezers, the clean layup room, the fibre placement robot, the autoclave, the C-scan, an Electron stage. */
function compuestos(): FloorPlan {
  const items = [floor, P("fab-congelador-prepreg", -16, -16), P("rec-sala-limpia", -9, -15, 0, "Sala limpia del encintado a mano"), P("fab-encintadora", 6, -14), P("fab-congelador-prepreg", 17, -4, -PI / 2, "Cámara congeladora 2 del preimpregnado")];
  items.push(P("fab-autoclave", 2, 1), P("fab-ultrasonidos", -14, 1), P("fab-electron-etapa", 4, 13), P("rec-carro-carga", -15, 12, PI / 2), P("mec-estanteria", 18.5, -14, -PI / 2), P("fab-control-produccion", 16.5, 8, -PI / 2, "Puesto de los compuestos"));
  items.push(P("rec-carro-carga", -6, 7.5, PI / 2, "Carro de los moldes"), P("tex-mesa-corte", -9, -7, 0, "Mesa de corte de las telas de carbono"), P("mec-estanteria", -18.5, -6, PI / 2, "Moldes y bolsas de vacío"), P("aseos-1", -16.5, 18.2, PI));
  return { id: "fab-compuestos", size: BIG, aMano: true, items, source: `${SRC}; Rocket Lab, el Electron de fibra de carbono` };
}

/** Integration and testing: the ISO 8 clean rooms, the satellites on their dollies, the mass table, the shaker, the thermal vacuum chamber, production control. */
function ait(): FloorPlan {
  const items = [floor, P("rec-sala-limpia", -14, -15), P("fab-satelite-carro", -14, -15.8), P("rec-sala-limpia", -7, -15), P("fab-satelite-carro", -7, -15.8), P("rec-mesa-masas", 6, -16)];
  items.push(P("fab-mesa-vibracion", 14, -15), P("fab-camara-tvac", 9, 3), P("fab-control-produccion", -13, 2, 0, "Control de producción de la fábrica: los pedidos del 6"), P("rec-grua-portico", -3, 4));
  items.push(P("rec-estanteria-ctb", 18.5, -6, -PI / 2, "Útiles de las pruebas"), P("rec-estanteria-ctb", -18.5, -5, PI / 2, "Repuestos de las salas limpias"), P("fab-satelite-carro", 0, -7, 0, "Nave que espera la vibración"), P("fab-satelite-carro", -8.5, -5.5, 0, "Nave que espera su sala limpia"), P("rec-carro-carga", 9, -7, PI / 2, "Carro de la nave hacia la cámara"), P("fab-satelite-carro", 17.5, 9, 0, "Nave que sale del vacío térmico"));
  items.push(P("rec-carro-carga", -15, 12, PI / 2), P("rec-estanteria-ctb", -5, 17, PI, "Bolsas listas para la integración de cargas"), P("rec-puesto-inventario", 6, 15, PI), P("aseos-1", -16.5, 18.2, PI));
  return { id: "fab-ait", size: BIG, aMano: true, items, source: `${SRC}; Airbus, salas de integración y pruebas de Toulouse` };
}

export const FABRICA_FLOORS: readonly FloorPlan[] = [estructuras(), motores(), compuestos(), ait()];
