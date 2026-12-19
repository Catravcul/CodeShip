import { C, COL, bar, pz, rep, type ModelDef, type Part } from "./kit";

/**
 * THE RECEPTION OF SANCTUARY 6 IN THE KINGDOM OF THE CLOUDS (D140, T107; docs/design/recepcion-s6.md): the equipment of
 * the floors where what the 6 orders from Earth is received, checked, stored and packed into its ship, and where what the
 * 6 sends down is unloaded. Each one copies a real kind of equipment of a payload processing facility (NASA's Space
 * Station Processing Facility at Kennedy, SpaceX's PPF), of the ISS's cargo (cargo transfer bags, M-bags, cold stowage),
 * of a sample curation lab (NASA JSC, OSIRIS-REx's Bennu gloveboxes) and of Starbase (Raptor stands, heat-shield tiles,
 * scissor lifts). Sizes from the real vehicles or common models of each kind; the layout is ours. Front towards −z.
 */
const { steel, darkSteel, white, glass, red, rubber, iron, acc, screen, fabric, copper } = COL;
const SSPF = "NASA KSC, Space Station Processing Facility (procesado de cargas de la ISS: Dragon, Cygnus): https://en.wikipedia.org/wiki/Space_Station_Processing_Facility";
const DRAGON = "Dragon 2 de carga: 4 m de diámetro, cápsula de 4,5 m (8,1 m con el maletero), 3 307 kg de subida y 2 507 kg de bajada: https://en.wikipedia.org/wiki/Dragon_2";
const CTB = "NASA, Cargo Transfer Bag (CTB): la bolsa estándar de carga de la ISS, sencilla de 50 × 42,5 × 24,8 cm, y la M-01 (bolsa grande de seis CTB); el IMS (código de barras) las lleva en su inventario";
const CURACION = "NASA JSC Astromaterials Curation, OSIRIS-REx: las muestras de Bennu se abren en guanteras de acero inoxidable con nitrógeno seco: https://ntrs.nasa.gov/api/citations/20230005897/downloads/Curation-OREX-paper-rev1-4-noTC.pdf";
const STARBASE = "SpaceX Starbase: motores Raptor en sus soportes de transporte, losetas hexagonales del escudo térmico cambiadas desde plataformas elevadoras: https://en.wikipedia.org/wiki/SpaceX_Starship";
const M = (id: string, label: string, color: number, parts: readonly Part[], src: string, cat: "maquina" | "mueble" = "maquina"): ModelDef => pz(id, cat, "recepcion", label, color, parts, "real", src);
const TILE = 0x1c1c20;
const CTB_C = 0xe8e2d0;
const NTO = 0xc04a2a;
const MMH = 0x2f6fb0;

/** Four wheels under a frame (axles along x): track `tx`, wheelbase `tz`, diameter `d`. */
const wheels = (tx: number, tz: number, d: number): Part[] => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => C((sx * tx) / 2, d / 2, (sz * tz) / 2, 0.18, d, d, rubber)));

/** A capsule's body as stacked rings from y0: its heat shield, three sections narrowing, its nose cap. */
const capsula = (y0: number): Part[] => [
  C(0, y0 + 0.07, 0, 4, 0.14, 4, TILE),
  C(0, y0 + 0.74, 0, 3.9, 1.2, 3.9, white),
  C(0, y0 + 1.94, 0, 3.4, 1.2, 3.4, white),
  C(0, y0 + 3.04, 0, 2.7, 1.0, 2.7, white),
  C(0, y0 + 3.89, 0, 1.9, 0.7, 1.9, white),
  C(0, y0 + 4.39, 0, 1.4, 0.3, 1.4, darkSteel),
  // the side hatch where the cargo goes in (open), and two Draco thruster pods
  C(0, y0 + 1.9, -1.73, 1.0, 1.0, 0.06, darkSteel),
  C(1.72, y0 + 2.0, 0, 0.06, 0.5, 0.8, screen),
  C(-1.72, y0 + 2.0, 0, 0.06, 0.5, 0.8, screen),
];

export const RECEPCION_MODELS: readonly ModelDef[] = [
  M("rec-dragon-carga", "Dragon de carga en su soporte de procesado, con la escotilla lateral abierta para cargar", white, [
    // the processing stand (a ring on four legs), the capsule on it, and the work platform with its stairs on the left
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => C(sx * 1.6, 0.45, sz * 1.6, 0.25, 0.9, 0.25, acc))),
    C(0, 0.95, 0, 4.2, 0.1, 4.2, acc),
    ...capsula(1.0),
    C(0, 2.0, -2.6, 2.4, 0.08, 1.6, acc),
    ...[-1, 1].flatMap((sx) => [C(sx * 1.1, 1.0, -3.3, 0.1, 2.0, 0.1, iron), C(sx * 1.1, 1.0, -1.9, 0.1, 2.0, 0.1, iron)]),
    C(0, 2.55, -3.38, 2.4, 1.0, 0.05, acc),
  ], `${DRAGON}; ${SSPF}`),
  M("rec-sala-limpia", "Sala limpia de paredes blandas (ISO 8) con sus filtros HEPA, para abrir y revisar la carga", 0xdfe8ee, [
    // four posts, the top frame, three fan-filter units, curtains on three sides (open at the front), the bench inside
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => C(sx * 2.4, 1.4, sz * 1.9, 0.08, 2.8, 0.08, steel))),
    C(0, 2.84, 0, 4.9, 0.08, 3.9, steel),
    ...rep(3, (i) => [C(-1.6 + i * 1.6, 3.0, 0, 1.2, 0.25, 0.6, white)]),
    C(-2.4, 1.45, 0, 0.03, 2.7, 3.8, glass),
    C(2.4, 1.45, 0, 0.03, 2.7, 3.8, glass),
    C(0, 1.45, 1.9, 4.8, 2.7, 0.03, glass),
    C(0, 0.45, 0.9, 2.4, 0.9, 0.8, darkSteel),
    C(0, 0.93, 0.9, 2.5, 0.06, 0.9, white),
  ], `${SSPF}; ISO 14644-1 (clase 8)`, "mueble"),
  M("rec-mesa-masas", "Mesa de propiedades de masa: pesa la carga y mide su centro de gravedad antes de meterla en la nave", 0x3a6fb0, [
    C(0, 0.3, 0, 1.6, 0.6, 1.6, iron),
    C(0, 0.65, 0, 1.4, 0.1, 1.4, 0x3a6fb0),
    ...rep(3, (i) => [C(-0.45 + i * 0.45, 0.72, 0, 0.12, 0.04, 1.2, steel)]),
    C(1.2, 0.5, 0, 0.5, 1.0, 0.4, darkSteel),
    C(1.2, 1.15, 0, 0.45, 0.3, 0.06, screen),
    C(0, 0.85, 0, 0.6, 0.3, 0.45, CTB_C),
  ], `${SSPF}: pesaje y centro de gravedad de cada carga (la integración lo pide)`),
  M("rec-carga-hipergolica", "Carro de carga de hipergólicos: MMH (azul) y N₂O₄ (rojo) para los Draco de la Dragon, con sus mangueras", NTO, [
    C(0, 0.35, 0, 1.4, 0.12, 2.4, darkSteel),
    ...wheels(1.2, 1.9, 0.3),
    C(-0.35, 0.95, -0.4, 0.55, 1.1, 0.55, MMH),
    C(0.35, 0.95, -0.4, 0.55, 1.1, 0.55, NTO),
    C(0, 0.7, 0.7, 1.0, 0.6, 0.7, steel),
    C(0, 1.1, 0.7, 0.8, 0.2, 0.5, screen),
    bar(-0.35, 1.5, -0.4, -0.35, 1.5, 0.4, 0.06, rubber),
    bar(0.35, 1.5, -0.4, 0.35, 1.5, 0.4, 0.06, rubber),
  ], "Dragon: los Draco y SuperDraco queman monometilhidracina y tetróxido de nitrógeno; se cargan en tierra con trajes SCAPE: https://en.wikipedia.org/wiki/Draco_(rocket_engine_family)"),
  M("rec-carro-carga", "Carro de transporte de la carga con su contenedor (como los de la SSPF hasta la plataforma)", acc, [
    C(0, 0.4, 0, 2.2, 0.15, 3.6, acc),
    ...wheels(2.0, 2.8, 0.4),
    C(0, 1.1, 0, 1.8, 1.25, 2.6, steel),
    ...rep(3, (i) => [C(0, 1.1, -0.9 + i * 0.9, 1.84, 1.1, 0.06, darkSteel)]),
    C(0, 0.4, -1.85, 1.0, 0.1, 0.3, iron),
    C(0, 1.76, 0, 1.0, 0.08, 0.6, red),
  ], SSPF),
  M("rec-estanteria-ctb", "Estantería de bolsas de carga (CTB) con su código de barras, listas para la Dragon o la Starship", CTB_C, [
    ...[-1.3, 1.3].flatMap((x) => [-0.45, 0.45].map((z) => C(x, 1.1, z, 0.08, 2.2, 0.08, 0x2f5fa0))),
    ...rep(4, (i) => [C(0, 0.1 + i * 0.6, 0, 2.7, 0.05, 1.0, steel)]),
    ...rep(3, (j) => rep(3, (i) => [C(-0.85 + i * 0.85, 0.27 + j * 0.6, 0, 0.5, 0.25, 0.42, j === 1 ? white : CTB_C)])),
    ...rep(3, (i) => [C(-0.85 + i * 0.85, 0.3, -0.22, 0.2, 0.06, 0.02, screen)]),
  ], CTB, "mueble"),
  M("rec-congeladores", "Congeladores de −80 °C para la carga fría (como el Polar y el MELFI de la ISS) y la nevera de +4 °C", white, [
    ...rep(3, (i) => [C(-1.2 + i * 1.2, 0.95, 0, 1.0, 1.9, 0.9, i === 2 ? steel : white)]),
    ...rep(3, (i) => [C(-1.2 + i * 1.2, 1.55, -0.46, 0.3, 0.12, 0.02, screen)]),
    ...rep(3, (i) => [C(-1.2 + i * 1.2 + 0.4, 1.0, -0.47, 0.05, 0.5, 0.04, darkSteel)]),
    C(0, 0.03, 0, 3.6, 0.06, 1.0, iron),
  ], "NASA, Polar y MELFI: congeladores de −80 °C de la ISS; las muestras frías bajan en la Dragon en sus congeladores", "mueble"),
  M("rec-carretilla", "Carretilla elevadora eléctrica (2,5 t)", acc, [
    C(0, 0.35, 0.3, 1.1, 0.5, 2.0, acc),
    ...wheels(1.0, 1.4, 0.45),
    C(0, 0.85, 0.7, 1.0, 0.5, 1.0, darkSteel),
    C(0, 1.05, 0.5, 0.5, 0.1, 0.5, rubber),
    ...[-0.4, 0.4].map((x) => C(x, 1.2, -0.75, 0.1, 2.3, 0.1, iron)),
    ...[-0.3, 0.3].map((x) => C(x, 0.1, -1.3, 0.12, 0.05, 1.1, iron)),
    C(0, 0.3, -0.78, 0.9, 0.5, 0.06, iron),
    ...[-0.45, 0.45].map((x) => C(x, 1.55, 0.6, 0.06, 1.4, 0.06, darkSteel)),
    C(0, 2.25, 0.6, 1.0, 0.06, 1.0, darkSteel),
  ], "Carretilla elevadora eléctrica de 2,5 t (medidas de modelos comunes)"),
  M("rec-palet-mbag", "Palé con bolsas M-01 (seis CTB cada una) y su red", white, [
    C(0, 0.07, 0, 1.2, 0.14, 1.0, 0xb3855a),
    ...rep(3, (i) => [C(-0.4 + i * 0.4, 0.04, 0, 0.1, 0.08, 1.0, 0x8a6440)]),
    C(-0.3, 0.55, 0, 0.55, 0.8, 0.9, CTB_C),
    C(0.3, 0.55, 0, 0.55, 0.8, 0.9, white),
    C(0, 0.97, 0, 1.15, 0.04, 0.95, 0x2e2e33),
  ], CTB, "mueble"),
  M("rec-puesto-inventario", "Puesto del inventario (IMS): el lector de códigos de barras, el portátil y la impresora de etiquetas", 0x9e7a52, [
    C(0, 0.37, 0, 1.6, 0.74, 0.7, 0x9e7a52),
    C(0, 0.76, 0, 1.6, 0.04, 0.75, 0x6b4f33),
    C(-0.3, 0.79, 0, 0.36, 0.02, 0.25, darkSteel),
    C(-0.3, 0.9, 0.12, 0.36, 0.22, 0.02, screen),
    C(0.35, 0.83, 0, 0.25, 0.1, 0.2, white),
    C(0.65, 0.82, -0.1, 0.06, 0.06, 0.16, red),
    C(0, 0.45, 0.6, 0.45, 0.9, 0.45, fabric),
  ], CTB, "mueble"),
  M("rec-grua-portico", "Grúa pórtico de 5 t con su polipasto, para sacar la carga del contenedor", acc, [
    ...[-3, 3].flatMap((x) => [C(x, 0.12, 0, 0.3, 0.24, 2.2, iron), bar(x, 0.2, -0.9, x, 4.6, -0.1, 0.18, acc), bar(x, 0.2, 0.9, x, 4.6, 0.1, 0.18, acc)]),
    C(0, 4.7, 0, 6.4, 0.3, 0.3, acc),
    C(0.8, 4.4, 0, 0.5, 0.4, 0.5, darkSteel),
    C(0.8, 3.2, 0, 0.03, 2.0, 0.03, steel),
    C(0.8, 2.1, 0, 0.2, 0.25, 0.1, red),
  ], "Grúa pórtico móvil de 5 t (medidas de modelos comunes); en la SSPF, puentes grúa en la nave alta"),
  M("rec-guantera-n2", "Guantera de acero con nitrógeno seco para abrir las muestras que manda el 6, con su antecámara y su botella", steel, [
    C(0, 0.45, 0, 1.9, 0.9, 0.8, darkSteel),
    C(0, 1.35, 0, 1.8, 0.9, 0.75, steel),
    C(0, 1.4, -0.39, 1.6, 0.6, 0.02, glass),
    ...rep(3, (i) => [C(-0.55 + i * 0.55, 1.15, -0.41, 0.2, 0.2, 0.04, rubber)]),
    C(1.15, 1.3, 0, 0.4, 0.4, 0.4, steel),
    C(-1.1, 0.75, 0.2, 0.25, 1.5, 0.25, 0x2a7a3a),
    C(0, 1.9, 0, 1.0, 0.2, 0.3, white),
  ], CURACION),
  M("rec-raptor-soporte", "Motor Raptor en su soporte de transporte (para cambiarlo en la Starship que vuelve)", copper, [
    C(0, 0.25, 0, 1.8, 0.5, 1.8, acc),
    ...[-0.7, 0.7].map((x) => C(x, 1.0, 0, 0.12, 1.0, 1.4, iron)),
    C(0, 1.2, 0, 1.3, 0.6, 1.3, darkSteel),
    C(0, 1.75, 0, 1.0, 0.5, 1.0, steel),
    C(0, 2.2, 0, 0.75, 0.4, 0.75, copper),
    C(0, 2.6, 0, 0.55, 0.4, 0.55, copper),
    C(0, 2.95, 0, 0.6, 0.3, 0.6, darkSteel),
    C(0.45, 2.3, 0, 0.2, 0.8, 0.2, steel),
  ], "SpaceX Raptor 3: ~3,1 m de alto y 1,3 m de tobera, en su soporte de transporte (Starbase): https://en.wikipedia.org/wiki/SpaceX_Raptor"),
  M("rec-losetas", "Carro de losetas hexagonales del escudo térmico, de recambio para la Starship que vuelve", TILE, [
    C(0, 0.28, 0, 1.2, 0.08, 0.8, steel),
    ...wheels(1.0, 0.6, 0.25),
    ...rep(2, (j) => rep(3, (i) => [C(-0.4 + i * 0.4, 0.38 + j * 0.12, 0, 0.32, 0.12, 0.62, TILE)])),
    C(0, 0.75, 0.38, 1.2, 0.8, 0.04, steel),
    C(0, 1.1, 0.38, 0.8, 0.06, 0.1, red),
  ], STARBASE),
  M("rec-plataforma-tijera", "Plataforma elevadora de tijera (12 m) para llegar al casco de la Starship", 0x3a6fb0, [
    C(0, 0.35, 0, 1.2, 0.3, 2.4, 0x3a6fb0),
    ...wheels(1.1, 1.9, 0.38),
    ...rep(3, (i) => [bar(0, 0.5 + i * 0.65, i % 2 ? 0.9 : -0.9, 0, 0.5 + (i + 1) * 0.65, i % 2 ? -0.9 : 0.9, 0.12, darkSteel)]),
    C(0, 2.45, 0, 1.2, 0.1, 2.4, acc),
    ...[-0.58, 0.58].map((x) => C(x, 2.95, 0, 0.04, 0.9, 2.4, acc)),
    C(0, 2.95, -1.18, 1.2, 0.9, 0.04, acc),
  ], `${STARBASE}; plataforma de tijera eléctrica (medidas de modelos comunes)`),
];
