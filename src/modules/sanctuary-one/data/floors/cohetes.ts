import type { FloorPlan, Placed } from "./kit";

/**
 * THE LAUNCH PAD'S ROCKET FACTORY AND ITS MISSION CONTROL (Berón 2026-12-16: «¿la fábrica de cohetes es realista?»;
 * docs/design/santuario3-lanzamiento.md §La fábrica de cohetes): the two floors of the 39A's columns that had no plan of
 * their own (the factory was furnished with the 1's building-site kit, the control was bare). The factory is SpaceX's
 * horizontal integration hangar by its pads: the Falcon 9's first stage (41,2 m) and second stage on their cradles,
 * Crew Dragon mated to the second on its fixture under the bridge crane (one model: the plan's spreading never parts them), rolling work platforms and the tools; the
 * transporter-erector (as long as the rocket) waits outside on the ramp. Its plan is 48 × 48 m, the only square where
 * the 41,2 m stage fits with its 2,5 m edge (models/cohetes.ts). The control: twelve desks in three rows and the
 * 16 × 5 m screen, as its floor says. The layout is ours.
 */
const PI = Math.PI;
const P = (model: string, x: number, z: number, rot?: number, name?: string): Placed => ({ model, x, z, ...(rot ? { rot } : {}), ...(name ? { name } : {}) });
const SRC = "nuestro (2026-12-16), del hangar de integración horizontal de SpaceX junto a la 39A (models/cohetes.ts)";

/** The rocket factory: the stages on their cradles, Dragon mated under the crane, the work platforms, the tools. */
function fabricaCohetes(): FloorPlan {
  // The first stage on the open side (away from the trunk and its door), the mated second stage and Dragon under the
  // crane in the middle, the platforms beside them, the tools and the integration desk by the trunk.
  const items = [P("prod-suelo", 0, 0), P("cr-falcon9-etapa1", 0, 15), P("cr-plataforma-trabajo", -12, 10.2), P("cr-plataforma-trabajo", 4, 10.2)];
  items.push(P("rec-plataforma-tijera", -19, 10, 0, "Plataforma de tijera hasta los Merlin"), P("rec-carretilla", 17, 10), P("mec-compresor", 11, -11));
  items.push(P("cr-union-etapa2-dragon", -4, -3), P("cr-plataforma-trabajo", 13, -3), P("rec-carro-carga", 20.5, 3, 0, "Carro de las piezas de la etapa"), P("rec-plataforma-tijera", -19, -3, 0, "Plataforma de tijera hasta la tobera de la segunda etapa"));
  items.push(P("fab-control-produccion", -17, -18, 0, "Puesto de la integración: la lista de la unión y de la salida a la rampa"), P("rec-carro-carga", -8, -18, PI / 2), P("mec-banco", 2, -18), P("mec-estanteria", 12, -19.5, PI), P("mec-estanteria", 20.5, -12, -PI / 2), P("mec-estanteria", -20.5, -9, PI / 2), P("aseos-1", 21, -21));
  return { id: "fab-cohetes", size: { x: 48, z: 48 }, aMano: true, items, source: `${SRC}; Horizontal integration facility (Wikipedia); AIAA, Falcon` };
}

/** The mission control of the launch pad: the 16 × 5 m screen and twelve desks in three rows. */
function controlMision(): FloorPlan {
  const items = [P("prod-suelo", 0, 0), P("cr-pantalla-control", 0, -15)];
  for (const z of [-8, -3, 2]) items.push(...[-10.5, -3.5, 3.5, 10.5].map((x) => P("guardia-consola", x, z)));
  items.push(P("guardia-radio", -16, -15, 0, "Radio con el cohete y la torre"), P("rec-estanteria-ctb", 16, -15, 0, "Manuales y procedimientos del lanzamiento"));
  items.push(P("guardia-tablero", -17, -3, PI / 2, "La cuenta atrás y el «listo» de cada puesto"), P("puesto-ordenador", 17, -3, -PI / 2, "Telemetría del cohete"));
  items.push(P("guardia-respaldo", 0, 9.5, 0, "Director de lanzamiento"), P("puesto-ordenador", -14, 8, 0, "Seguridad del alcance: la zona de caída"), P("puesto-ordenador", 14, 8, 0, "Meteorología: el viento en altura"));
  items.push(P("puesto-ordenador", -16, 16, PI, "Enlace con la Dragon y la estación"), P("mus-sofa", -5, 16, PI, "Descanso del equipo"), P("rec-estanteria-ctb", 6, 16.5, PI, "Repuestos de los puestos"), P("aseos-1", 16, 16, PI));
  return { id: "control-mision-39a", size: { x: 40, z: 40 }, aMano: true, items, source: `${SRC}; su piso: doce puestos en tres filas y la pantalla de 16 × 5 m; los puestos de seguridad del alcance, meteorología y telemetría, los de toda sala de lanzamiento` };
}

export const COHETES_FLOORS: readonly FloorPlan[] = [fabricaCohetes(), controlMision()];
