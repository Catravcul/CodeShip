import { C, COL, bar, pz, rep, type ModelDef, type Part } from "./kit";

/**
 * THE ROCKET FACTORY OF THE LAUNCH PAD (Berón 2026-12-16: «¿la fábrica de cohetes es realista?»; docs/design/
 * santuario3-lanzamiento.md §La fábrica de cohetes): the hangar where a Falcon 9 is put together lying down before it
 * is rolled out to the 39A, as SpaceX's horizontal integration facilities (HIF) by its pads: the first and second
 * stages on their cradles, Crew Dragon on its fixture, mated horizontally, the bridge crane, the rolling work
 * platforms; and the mission control's screen. Sizes from SpaceX's and the HIF's published figures; what no source
 * gives (cradles, platforms, the crane) from common models of each kind, and the model says so. Length along x, front
 * towards −z.
 */
const { steel, darkSteel, white, red, rubber, iron, acc, screen, copper } = COL;
const BLACK = 0x1c1d20;
const SOOT = 0x3b3a38;
const BLUE = 0x2f5fa0;

const F9 = "SpaceX, Falcon 9 (https://www.spacex.com/vehicles/falcon-9/): 70 m de alto y 3,7 m de diámetro; 9 Merlin en la primera etapa y 1 Merlin de vacío en la segunda; hoja técnica del Falcon 9 Full Thrust: primera etapa de 41,2 m, segunda de 13,8 m, cuatro patas de fibra de carbono y aletas de rejilla de titanio (https://handwiki.org/wiki/Engineering:Falcon_9)";
const HIF = "Horizontal integration facility (https://en.wikipedia.org/wiki/Horizontal_integration_facility): en el hangar junto a la 39A caben 5 primeras etapas lado a lado; el de la SLC-40 mide 69 × 23 × 15 m; allí se montan las etapas tumbadas y se une la carga; AIAA, Falcon, «Production and Launch Operations»: las etapas se procesan en horizontal y el cohete se carga en el transportador-erector (https://www.aiaa.org/vehicle-guide/vehicles/falcon/production-and-launch-operations)";
const DRAGON = "SpaceX, Dragon (https://www.spacex.com/vehicles/dragon/): 8,1 m de alto con el maletero y 4 m de diámetro; la Crew Dragon se une al Falcon 9 tumbada, en el hangar de la 39A";
const ELECTRON = "Rocket Lab, Electron (https://www.rocketlabusa.com/launch/electron/): 18 m de alto y 1,2 m de diámetro, de fibra de carbono; 9 Rutherford en la primera etapa y uno de vacío en la segunda; cofia de 2,5 m; etapa de patada Curie";
const ELECTRON_HANGAR = "Rocket Lab, Launch Complex 1 (https://www.rocketlabusa.com/launch/launch-sites/): el Electron se integra tumbado en el hangar, con la carga ya encapsulada en su cofia en la sala limpia, y sale a la rampa en su erector";
const M = (id: string, label: string, color: number, parts: readonly Part[], src: string, cat: "maquina" | "mueble" = "maquina"): ModelDef => pz(id, cat, "cohetes", label, color, parts, "real", src);

/** A horizontal cylinder along x as three crossed boxes (its round section), from x0 to x1, centre height cy. */
const tubo = (x0: number, x1: number, cy: number, d: number, color: number): Part[] => {
  const cx = (x0 + x1) / 2, l = x1 - x0;
  return [C(cx, cy, 0, l, d * 0.55, d, color), C(cx, cy, 0, l, d, d * 0.55, color), C(cx, cy, 0, l, d * 0.85, d * 0.85, color)];
};
/** A stage cradle (the transport and integration saddle): its yellow frame, its saddle up to `top` and four wheels. */
const cuna = (x: number, top: number, w: number): Part[] => [
  C(x, 0.25, 0, 1.4, 0.3, w, acc),
  C(x, (0.4 + top) / 2, 0, 1.0, top - 0.4, w * 0.62, acc),
  C(x, top - 0.05, 0, 1.1, 0.1, w * 0.5, rubber),
  ...[-1, 1].flatMap((sz) => [-1, 1].map((sx) => C(x + sx * 0.45, 0.05, (sz * w) / 2 - sz * 0.2, 0.3, 0.1, 0.3, rubber))),
];

/** Falcon 9's first stage centre height on its cradles (the saddle at 1,2 m), m. */
const Y1 = 1.2 + 3.7 / 2;

/** Shifted along x. */
const mover = (parts: readonly Part[], dx: number): Part[] => parts.map((q) => [q[0] + dx, ...q.slice(1)] as unknown as Part);
/** The second stage (13,8 m, its MVac nozzle at −x, the payload adapter at +x), centred. */
const ETAPA2: readonly Part[] = [
  ...tubo(-3.4, 6.5, Y1, 3.7, white),
  C(6.7, Y1, 0, 0.4, 3.0, 3.0, steel),
  C(-3.7, Y1, 0, 0.6, 1.4, 1.4, darkSteel),
  C(-4.8, Y1, 0, 1.6, 1.4, 1.4, SOOT),
  C(-6.2, Y1, 0, 1.2, 2.4, 2.4, SOOT),
  C(-6.85, Y1, 0, 0.1, 2.6, 2.6, copper),
  C(1.5, Y1 + 0.6, -1.86, 1.2, 0.7, 0.04, red),
  ...cuna(-1.5, 1.2, 4.4),
  ...cuna(4.5, 1.2, 4.4),
  ...cuna(-5.6, Y1 - 1.2, 3.0),
];
/** Crew Dragon lying on its fixture (8,1 m: the trunk at −x, the nose at +x), centred. */
const DRAGON_TUMBADA: readonly Part[] = [
  // The trunk (−x, its solar cells on the half that faces up) and the capsule tapering to its nose cone (+x).
  ...tubo(-4.05, -0.35, 3.2, 3.7, white),
  C(-2.2, 3.2 + 1.86, 0, 3.4, 0.04, 2.0, 0x1b2a4a),
  C(-2.2, 3.2, -1.86, 3.4, 2.0, 0.04, 0x1b2a4a),
  ...tubo(-0.35, 1.65, 3.2, 4.0, white),
  ...tubo(1.65, 2.95, 3.2, 3.2, white),
  ...tubo(2.95, 3.6, 3.2, 2.0, white),
  C(3.85, 3.2, 0, 0.5, 1.2, 1.2, BLACK),
  ...[-1, 1].flatMap((s) => [C(1.0, 3.2 + s * 1.95, 0, 0.8, 0.2, 0.7, BLACK), C(1.0, 3.2, s * 1.95, 0.8, 0.7, 0.2, BLACK)]),
  C(0.6, 3.2, -2.02, 0.9, 0.9, 0.04, darkSteel),
  ...cuna(-2.6, 1.2, 4.6),
  ...cuna(1.0, 1.2, 4.6),
];
/** The 30 t bridge crane on its four columns (12 × 10 m, 13 m high), its hoist at x = 1,5. */
const PUENTE_GRUA: readonly Part[] = [
  ...[-1, 1].flatMap((sx) => [-1, 1].flatMap((sz) => [C(sx * 6, 0.1, sz * 5, 1.0, 0.2, 1.0, iron), C(sx * 6, 6.2, sz * 5, 0.5, 12.0, 0.5, darkSteel)])),
  ...[-1, 1].map((sz) => C(0, 12.4, sz * 5, 12.6, 0.4, 0.6, darkSteel)),
  C(1.5, 12.9, 0, 0.9, 0.6, 10.6, acc),
  C(1.5, 12.3, 0, 1.2, 0.6, 1.4, BLUE),
  C(1.5, 10.0, 0, 0.06, 4.0, 0.06, steel),
  C(1.5, 7.9, 0, 0.35, 0.3, 0.25, red),
  bar(1.5, 7.75, -2.4, 1.5, 7.75, 2.4, 0.25, acc),
  C(1.5, 7.2, -2.3, 0.04, 0.9, 0.04, steel),
  C(1.5, 7.2, 2.3, 0.04, 0.9, 0.04, steel),
  C(-6, 1.3, -5.4, 0.4, 0.6, 0.15, screen),
];

export const COHETES_MODELS: readonly ModelDef[] = [
  M("cr-falcon9-etapa1", "Primera etapa del Falcon 9 tumbada en sus dos cunas: 41,2 m y 3,7 m, los 9 Merlin bajo su escudo, las cuatro patas plegadas y las aletas de rejilla bajo la interetapa negra", white, [
    // The tanks (white), the black interstage at its top (+x), the octaweb and its nine engines at the foot (−x).
    ...tubo(-19.8, 16.6, Y1, 3.7, white),
    ...tubo(16.6, 20.6, Y1, 3.7, BLACK),
    C(-20.0, Y1, 0, 0.4, 3.5, 3.5, SOOT),
    ...rep(9, (i) => {
      const a = (2 * Math.PI * i) / 8;
      const [dy, dz] = i === 8 ? [0, 0] : [1.15 * Math.sin(a), 1.15 * Math.cos(a)];
      return [C(-20.6, Y1 + dy, dz, 0.8, 0.8, 0.8, darkSteel), C(-20.95, Y1 + dy, dz, 0.1, 0.5, 0.5, copper)];
    }),
    // The landing legs folded along it (carbon fibre, black), at the foot.
    C(-15.5, Y1, 1.95, 8.6, 0.5, 0.25, BLACK),
    C(-15.5, Y1, -1.95, 8.6, 0.5, 0.25, BLACK),
    C(-15.5, Y1 + 1.95, 0, 8.6, 0.25, 0.5, BLACK),
    C(-15.5, Y1 - 1.9, 0, 8.6, 0.2, 0.5, BLACK),
    // The four titanium grid fins under the interstage, folded.
    C(16.0, Y1 + 1.98, 0, 0.25, 0.25, 1.2, darkSteel),
    C(16.0, Y1, 1.98, 0.25, 1.2, 0.25, darkSteel),
    C(16.0, Y1, -1.98, 0.25, 1.2, 0.25, darkSteel),
    // The stripe of the raceway and the flag's red.
    C(0, Y1 + 1.87, -0.5, 30, 0.05, 0.25, darkSteel),
    C(6, Y1 + 0.6, -1.86, 1.6, 0.9, 0.04, red),
    ...cuna(-9, 1.2, 4.4),
    ...cuna(11, 1.2, 4.4),
  ], `${F9}; cunas: ${HIF}`),
  M("cr-union-etapa2-dragon", "Segunda etapa del Falcon 9 (13,8 m, con la tobera del Merlin de vacío) unida a la Crew Dragon tumbada (8,1 m con su maletero de células solares), en sus cunas bajo el puente grúa de 30 t con su balancín de izado", white, [
    ...mover(ETAPA2, -4.05),
    ...mover(DRAGON_TUMBADA, 6.9),
    ...mover(PUENTE_GRUA, 1.35),
  ], `${F9}; ${DRAGON}; puente grúa birraíl de 30 t (medidas de modelos comunes; la capacidad, la de las grúas de la sala de cargas del Falcon, AIAA: 27 215 kg), ${HIF}`),
  M("cr-plataforma-trabajo", "Plataforma de trabajo rodante a 3,5 m con su escalera y barandillas, para llegar al costado de una etapa", acc, [
    ...[-1, 1].flatMap((sx) => [-1, 1].flatMap((sz) => [C(sx * 1.9, 0.1, sz * 1.0, 0.25, 0.2, 0.25, rubber), C(sx * 1.9, 1.85, sz * 1.0, 0.12, 3.3, 0.12, steel)])),
    C(0, 3.55, 0, 4.0, 0.1, 2.2, darkSteel),
    ...[-1, 1].map((sz) => C(0, 4.1, sz * 1.08, 4.0, 1.0, 0.05, acc)),
    C(1.98, 4.1, 0, 0.05, 1.0, 2.2, acc),
    ...rep(7, (i) => [C(-2.4 - i * 0.24, 3.3 - i * 0.48, 0, 0.3, 0.05, 1.0, steel)]),
    bar(-2.1, 3.5, 0.55, -3.9, 0.2, 0.55, 0.08, steel),
    bar(-2.1, 3.5, -0.55, -3.9, 0.2, -0.55, 0.08, steel),
    C(-3.9, 0.1, 0, 0.3, 0.2, 1.2, rubber),
  ], "Plataforma de trabajo móvil de acceso a aeronaves y cohetes (EN 1004 / modelos comunes de 3,5 m); en el hangar se trabaja en el costado de las etapas desde plataformas así"),
  // The Electron's hangar in the hall's launch tree (Berón 2026-12-16, E20): its second stage with the kick stage, and its
  // payload under the fairing; the first stage is the composites floor's (models/fabrica.ts fab-electron-etapa).
  M("cr-electron-etapa2", "Segunda etapa del Electron (2,4 m y 1,2 m, con su Rutherford de vacío) y la etapa de patada Curie, en su cuna", BLACK, [
    ...[-1.0, 0.9].map((x) => C(x, 0.4, 0, 0.4, 0.8, 1.5, acc)),
    ...tubo(-1.2, 1.2, 1.4, 1.2, BLACK),
    C(-1.45, 1.4, 0, 0.5, 0.9, 0.9, SOOT),
    C(-1.75, 1.4, 0, 0.1, 1.0, 1.0, copper),
    C(1.45, 1.4, 0, 0.5, 1.1, 1.1, steel),
    C(1.85, 1.4, 0, 0.3, 0.8, 0.8, white),
    C(0.3, 2.02, 0, 0.6, 0.04, 0.3, red),
  ], `${ELECTRON}; ${ELECTRON_HANGAR}`, "mueble"),
  M("cr-electron-cofia", "Carga útil del Electron en su adaptador, con las dos mitades de la cofia (2,5 m) abiertas a su lado en sus carros, en la sala limpia", white, [
    C(0, 0.1, 0, 3.6, 0.2, 2.6, iron),
    C(0, 0.55, 0, 0.9, 0.7, 0.9, steel),
    C(0, 1.25, 0, 0.8, 0.7, 0.8, 0xd9a420),
    C(0, 1.25, -0.42, 0.6, 0.5, 0.04, 0x1b2a4a),
    ...[-1, 1].flatMap((s) => [C(s * 1.35, 0.5, 0, 0.7, 0.8, 1.0, darkSteel), C(s * 1.35, 1.6, 0, 0.6, 2.4, 1.2, BLACK), C(s * 1.35, 2.85, 0, 0.4, 0.2, 0.6, BLACK)]),
    C(0, 0.25, 1.2, 0.3, 0.3, 0.1, red),
  ], `${ELECTRON}: cofia de 2,5 m × 1,2 m; ${ELECTRON_HANGAR}`, "mueble"),
  M("cr-pantalla-control", "Pantalla de 16 × 5 m del control de misión en su bastidor, con la cuenta atrás, la trayectoria y las cámaras del cohete", BLACK, [
    ...[-8, -2.7, 2.7, 8].flatMap((x) => [C(x, 0.1, 0, 0.6, 0.2, 1.4, iron), C(x, 3.6, 0.15, 0.25, 7.0, 0.25, darkSteel)]),
    C(0, 4.5, 0, 16.2, 5.2, 0.2, BLACK),
    ...rep(8, (i) => [C(-6 + (i % 4) * 4, 3.3 + Math.floor(i / 4) * 2.5, -0.11, 3.9, 2.4, 0.02, [0x1d4f6b, 0x2b6e4f, 0x3a5a7a, 0x1a2a3a, 0x2b6e4f, 0x1d4f6b, 0x8a3030, 0x1d4f6b][i])]),
    C(0, 1.4, 0.15, 16.0, 0.2, 0.25, darkSteel),
  ], "Control de misión de la lanzadera: doce puestos y la pantalla de 16 × 5 m (data/lanzacohetes.ts); videowall de paneles LED de modelos comunes, como las salas de lanzamiento de SpaceX en Hawthorne y en el Centro de Control de Lanzamiento de Kennedy"),
];
