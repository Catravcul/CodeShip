import type { FloorPlan, Placed } from "./kit";

/**
 * THE FLOORS OF THE ENERGY AND OF THE HALL'S TREES (Berón 2026-12-16: «la revisión de realismo/detalle sobre todos los
 * pisos; el catálogo debe quedar limpio y detallado»; reglas §2.14, docs/design/edificios-y-pisos.md E20): the floors the
 * guard of the floors in detail (pisos-al-detalle.test.ts) found furnished with another use's kit or with no plan.
 *
 * - The molinos-árbol's workshop and building site (40 × 40, the molino's floor): the nacelle's parts under a bridge
 *   crane, as the service halls of offshore turbines; the trunk's acrylic panels and the blades' repair (models/energia.ts).
 * - The hall's launch tree and energy park tree (level 2, the 32 × 32 floor of data/facts.ts TREE.floorSize): the
 *   Electron's integration hangar (Rocket Lab's Launch Complex 1), its mission control, the work submarine's bay, the
 *   park's energy control and its solar panels' workshop.
 *
 * Every one laid out by hand (`aMano`): every thing within 6 m of another (reglas §2.10), the trunk's door clear. Ours.
 */
const PI = Math.PI;
const P = (model: string, x: number, z: number, rot?: number, name?: string): Placed => ({ model, x, z, ...(rot ? { rot } : {}), ...(name ? { name } : {}) });
const floor = P("prod-suelo", 0, 0);
const MOLINO = { x: 40, z: 40 } as const;
/** The hall's trees' floor (data/facts.ts TREE.floorSize: 32 m). */
export const ARBOL_NAVE = { x: 32, z: 32 } as const;
const SRC = "nuestro (2026-12-16), del equipo real de cada taller (models/energia.ts, models/cohetes.ts)";

/** The molino's workshop: the gearbox under the bridge crane, the hub, the main and blade bearings, the drives. */
function tallerMolino(): FloorPlan {
  const items = [floor, P("taller-puente-grua", -8, -6), P("mol-multiplicadora", -8, -6), P("mol-buje", 9, -11), P("mol-rodamiento-pala", 9, 2), P("mol-rodamiento-principal", -14, 7)];
  items.push(P("mol-motorreductores", 18.5, -14, -PI / 2), P("mol-motorreductores", 18.5, -4, -PI / 2, "Motorreductores de paso"), P("mec-banco", -18.5, -15, PI / 2), P("mec-estanteria", -6, -18.5, 0, "Tensores hidráulicos de los pernos de las palas"), P("mec-estanteria", -18.5, 0, PI / 2, "Juntas, retenes y grasa de los rodamientos"));
  items.push(P("mec-grua-motor", -4, 8), P("rec-carro-carga", 4, 11, PI / 2, "Carro de las piezas que bajan de la góndola"), P("puesto-ordenador", 13, 12, PI, "Historial de cada pieza de la góndola"), P("mec-compresor", 18.5, 6, -PI / 2), P("mec-lavapiezas", 18.5, 10, -PI / 2), P("mec-estanteria", -10, 17.5, PI, "Rodillos y jaulas de recambio"), P("aseos-1", -16.5, 18.2, PI));
  return { id: "taller-molino", size: MOLINO, aMano: true, items, source: `${SRC}; talleres de servicio de las turbinas marinas; IEA 15 MW (NREL/TP-5000-75698)` };
}

/** The molino's building site: the crane and the loader, the trunk's acrylic panels, the blades' platform and repair. */
function obraMolino(): FloorPlan {
  const items = [floor, P("cons-grua", -12, -17), P("cons-carretilla", -5, -17.5, PI / 2), P("cons-minicargadora", 7, -16), P("cons-miniexcavadora", 15, -15), P("mol-placas-acrilico", -16, -7), P("mol-placas-acrilico", -16, 0, 0, "Placas de acrílico del tronco 2")];
  items.push(P("mol-plataforma-pala", 8, -5), P("mol-reparacion-pala", -5, 3), P("mol-reparacion-pala", 16, 4, 0, "Carro de reparación de las palas 2"), P("cons-vigas", -7, -8), P("cons-tuberias", 2, -9));
  items.push(P("cons-panel", -17.5, 10, PI / 2), P("cons-banco", 6, 7), P("mol-reparacion-pala", 0, 10, 0, "Carro de reparación de las palas 3"), P("cons-andamio", 9, 13), P("cons-cable", 15, 12), P("cons-repuestos", 4, 18, PI, "Repuestos de la obra"), P("mec-soldadura", -8, 12), P("aseos-1", -16.5, 18.2, PI));
  return { id: "obra-molino", size: MOLINO, aMano: true, items, source: `${SRC}; Cold Sanctuary, Construction.cs (la obra) y TreeSpec.cs (el tronco de acrílico)` };
}

/** The Electron's hangar: its first stage under the crane, its second, the payload in its fairing in the clean room. */
function fabricaElectron(): FloorPlan {
  const items = [floor, P("taller-puente-grua", 1, 2), P("fab-electron-etapa", 1, 2), P("cr-electron-etapa2", 11, 2), P("rec-sala-limpia", -10, -10), P("cr-electron-cofia", -10, -10), P("cr-plataforma-trabajo", 8.5, -4.5), P("mec-estanteria", -4, -10, PI / 2, "Útiles de la integración")];
  items.push(P("mec-banco", -14, 0, PI / 2), P("mec-estanteria", 14, -8, -PI / 2), P("fab-control-produccion", 8, -12, 0, "Puesto de la integración: la lista de la unión y de la salida a la rampa"), P("rec-plataforma-tijera", 13.5, 6, 0, "Plataforma de tijera hasta la cofia"));
  items.push(P("rec-carro-carga", -12, 8, PI / 2, "Carro de las etapas"), P("mec-compresor", 5, 12), P("aseos-1", -12.5, 14.2, PI));
  return { id: "fab-electron", size: ARBOL_NAVE, aMano: true, items, source: `${SRC}; Rocket Lab, Launch Complex 1 y el Electron` };
}

/**
 * The launch tree's mission control: the 16 × 5 m screen on the far wall and twelve desks in three rows facing it (the
 * way from the trunk's door to the middle of the floor, plan x = 0, stays clear: the tree's door is fixed).
 */
function controlMisionArbol(): FloorPlan {
  const items = [floor, P("cr-pantalla-control", 0, 13.5)];
  for (const z of [-3.5, 2, 6.5]) items.push(...[-8.5, -3, 3, 8.5].map((x) => P("guardia-consola", x, z, PI)));
  items.push(P("guardia-radio", -12.5, 13.5, 0, "Radio con el cohete"), P("guardia-tablero", 12.5, 13.5, 0, "La cuenta atrás y el «listo» de cada puesto"));
  items.push(P("puesto-ordenador", -13.5, 1, PI / 2, "Seguridad del alcance"), P("puesto-ordenador", 13.5, 1, -PI / 2, "Meteorología"), P("guardia-respaldo", 6, -9, PI, "Director de lanzamiento"), P("puesto-ordenador", -12, -10, PI, "Enlace con la isla de entrenamiento (puesto 10)"));
  items.push(P("rec-estanteria-ctb", 13.5, -8, -PI / 2, "Manuales y procedimientos"), P("mus-sofa", -8, -14.5, 0, "Descanso del equipo"), P("aseos-1", 8, -14.2));
  return { id: "control-mision-arbol", size: ARBOL_NAVE, aMano: true, items, source: `${SRC}; su piso: doce puestos en tres filas y la pantalla de 16 × 5 m, como el control de la 39A (floors/cohetes.ts)` };
}

/** The work submarine's bay of the hall's trees: as the 1's (floors/produccion.ts), on their 32 m floor. */
function garajeArbol(): FloorPlan {
  const items = [floor, P("sub-bahia", -5.5, 2), P("sub-obra", -5.5, 2), P("sub-taller", 5, 14, PI), P("mec-grua-motor", -8, -8, PI / 2, "Grúa de taller"), P("mec-baterias", -14.5, -8, PI / 2, "Carga de baterías del submarino")];
  items.push(P("mec-compresor", -14.5, 0, PI / 2, "Compresor de aire respirable"), P("mec-estanteria", -14, 7, PI / 2, "Repuestos del submarino"), P("mec-banco", 14.5, -6, -PI / 2), P("mec-lavapiezas", 15, 1, -PI / 2), P("perchero-mascaras", 4, -15), P("perchero-mascaras", -4, -15));
  items.push(P("mec-estanteria", 8, -8, 0, "Hélices y propulsores de recambio"), P("mec-aceite", -7, 11), P("mec-prensa", 8, -1), P("mec-baterias", 3, -6, 0, "Cargador de las baterías de recambio"), P("mec-soldadura", 14.5, 8, -PI / 2), P("mec-grua-motor", 7, 6, 0, "Grúa de los propulsores"), P("aseos-1", -12.5, 14.2, PI));
  return { id: "garaje-submarino-arbol", size: ARBOL_NAVE, aMano: true, items, source: "Cold Sanctuary, Submarine.cs SubmarineBay; el equipo, el del garaje del santuario 1 (floors/produccion.ts)" };
}

/** The energy park's control: the balance's video wall, the load-dispatch desks, the bird radar that stops the molinos. */
function controlEnergia(): FloorPlan {
  const items = [floor, ...[-5.5, -1.8, 1.8, 5.5].map((x) => P("guardia-muro-video", x, 13.5)), ...[-9, -3, 3, 9].map((x) => P("guardia-consola", x, 7, PI)), ...[-6.5, -2.5, 6.5].map((x) => P("guardia-consola", x, 2.5, PI))];
  items.push(P("guardia-tablero", -12.5, -13.5, PI, "El reparto de cargas de cada piso"), P("guardia-radio", 12.5, -13.5, PI, "Radio con los molinos y el reactor"), P("puesto-ordenador", -13.5, 4, PI / 2, "Previsión del viento y del sol"));
  items.push(P("guardia-radar", 13.5, 3, -PI / 2, "Radar de aves: para los molinos cuando pasa una bandada"), P("guardia-respaldo", 3, -4, PI, "Jefe de turno del reparto"), P("puesto-ordenador", -13, -5, PI, "Enlace con el reactor"), P("puesto-ordenador", 13.5, -5, -PI / 2, "Estado de las baterías"));
  items.push(P("puesto-ordenador", -5, -6, PI, "El balance de cada piso: quién pide y quién da"), P("mus-sofa", -7, -14, 0, "Descanso del turno"), P("rec-estanteria-ctb", -13.5, 10, PI / 2, "Planos de la red y procedimientos"), P("aseos-1", 7, -14.2));
  return { id: "control-energia", size: ARBOL_NAVE, aMano: true, items, source: `${SRC}; salas de control de las redes eléctricas (el CECOEL de Red Eléctrica: el muro del balance y los puestos del reparto); radares de aves que paran los molinos (como el de los parques marinos de Ørsted)` };
}

/** The solar panels' workshop: the flash tester, pallets of new modules, spare inverters and battery modules. */
function tallerPaneles(): FloorPlan {
  const items = [floor, P("pv-simulador-solar", -8, -12.5), ...[7, 10, 13].map((x) => P("pv-palet-modulos", x, -13.5)), P("pv-inversores", -14.5, -2, PI / 2), P("pv-inversores", -14.5, 4, PI / 2, "Inversores revisados")];
  items.push(...[-4, -2, 0].map((z) => P("pv-baterias", 14.5, z, -PI / 2)), P("mec-banco", -4, -4, 0, "Banco de reparación de los paneles: cajas de conexión y diodos"), P("mec-banco", 6, -4, 0, "Banco de los inversores"));
  items.push(P("rec-carretilla", 0, 4), P("pv-palet-modulos", -7, 4, 0, "Paneles nuevos para el parque"), P("pv-palet-modulos", 10, 5, 0, "Paneles retirados para revisar"), P("mec-estanteria", -13, 10, 0, "Conectores, cables y fusibles"), P("puesto-ordenador", 5, 9, 0, "Curvas medidas de cada panel"), P("aseos-1", -12.5, 14.2, PI));
  return { id: "taller-paneles", size: ARBOL_NAVE, aMano: true, items, source: `${SRC}; laboratorios de ensayo de paneles (IEC 60904-9) y almacenes de repuestos de los parques solares` };
}

export const ENERGIA_FLOORS: readonly FloorPlan[] = [tallerMolino(), obraMolino(), fabricaElectron(), controlMisionArbol(), garajeArbol(), controlEnergia(), tallerPaneles()];
