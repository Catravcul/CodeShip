import { C, COL, bar, pz, rep, type ModelDef, type Part } from "./kit";

/**
 * THE FACTORY OF THE KINGDOM (T123, D160; docs/design/recepcion-s6.md §La fábrica): the equipment of the floors where
 * what sanctuary 6 orders (parts, components and whole ships) is made, beside the launch pad. Each one copies a real
 * kind of machine of a rocket or spacecraft factory: SpaceX's Starfactory (steel coils, rings welded by robots, domes),
 * NASA's Michoud (the friction-stir weld tools), Rocket Lab's Long Beach (3D-printed Rutherford engines, carbon
 * composite stages cured in an autoclave) and Airbus's satellite halls in Toulouse (ISO 8 clean room, thermal vacuum
 * chamber, shaker). Sizes from the real things or common models of each kind; the layout is ours. Front towards −z.
 */
const { steel, darkSteel, white, glass, red, rubber, iron, acc, screen, copper } = COL;
const CARBON = 0x1e1f22;
const BLUE = 0x2f5fa0;
const GREEN = 0x2a7a3a;
const FENI = 0x8d8a83;

const STARFACTORY = "NASASpaceflight (2026-03), «From Steel Rolls to Starship at the Starfactory»: bobinas de acero, cortadoras y soldadoras robóticas, anillos de 9 m apilados en secciones y en la Mega Bay: https://www.nasaspaceflight.com/2026/03/steel-rolls-to-starship/";
const MICHOUD = "NASA (2014), Michoud: la soldadora vertical por fricción (VWC, tres pisos, 150 t) une los paneles de aluminio 2219 en barriles de 6,7 m del SLS; la Vertical Assembly Center mide 52 × 24 m: https://www.nasa.gov/content/worlds-largest-spacecraft-welding-tool-for-space-launch-system";
const RUTHERFORD = "3D Printing Industry (2025): las piezas grandes del Rutherford (cámara, inyectores, bombas, válvulas) se imprimen en metal con máquinas de EOS, Nikon SLM y Renishaw; el motor pesa 35 kg y da 24 kN: https://3dprintingindustry.com/news/rocket-labs-3d-printed-engine-hits-1000-units-251599/";
const ELECTRON = "CompositesWorld, el Electron de fibra de carbono: 17 m de alto y 1,2 m de diámetro, tanques de carbono compatibles con el oxígeno líquido: https://compositesworld.com/articles/rocket-lab-all-composite-electron-launch-vehicle";
const TVAC = "ESA (2024-10), la cámara de vacío térmico de Airbus en Toulouse: nitrógeno líquido a −192 °C por su forro negro y lámparas para el calor, un mes de prueba: https://www.esa.int/ESA_Multimedia/Images/2024/10/MetOp-SG-B1_enters_the_thermal-vacuum_chamber";
const SHAKER = "ESA (2023-02), Biomass en el agitador de Airbus en Toulouse: la vibración y el ruido del lanzamiento antes de volar: https://www.esa.int/ESA_Multimedia/Images/2023/02/Shaking_Biomass";
const VIM = "Horno de inducción al vacío (VIM): funde y alea metal bajo vacío para superaleaciones y aceros limpios (Wikipedia, «Vacuum induction melting»): https://en.wikipedia.org/wiki/Vacuum_induction_melting";
const M = (id: string, label: string, color: number, parts: readonly Part[], src: string, cat: "maquina" | "mueble" = "maquina"): ModelDef => pz(id, cat, "fabrica", label, color, parts, "real", src);

/** A ring of `n` blocks round (cx, cz), radius `r`, from y0 up `h`, wall `t` (boxes standing in for a round wall). */
const aro = (cx: number, y0: number, cz: number, r: number, h: number, t: number, n: number, color: number): Part[] =>
  rep(n, (i) => {
    const a = (2 * Math.PI * i) / n;
    const s = Math.max(t, (2 * Math.PI * r) / n);
    return [C(cx + r * Math.cos(a), y0 + h / 2, cz + r * Math.sin(a), s, h, s, color)];
  });
/** A horizontal cylinder along x as stacked boxes (its round section in three widths). */
const cilindroX = (cx: number, cy: number, cz: number, d: number, l: number, color: number): Part[] => [
  C(cx, cy, cz, l, d * 0.55, d, color),
  C(cx, cy, cz, l, d, d * 0.55, color),
  C(cx, cy, cz, l, d * 0.85, d * 0.85, color),
];
const wheels = (tx: number, tz: number, d: number): Part[] => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => C((sx * tx) / 2, d / 2, (sz * tz) / 2, 0.2, d, d, rubber)));

export const FABRICA_MODELS: readonly ModelDef[] = [
  // ── Fundición y estructuras (the Starfactory's steel; Michoud's welds) ──
  M("fab-horno-vim", "Horno de inducción al vacío: funde el hierro-níquel que manda el 6 con el cromo y sale acero inoxidable", darkSteel, [
    C(0, 0.25, 0, 3.4, 0.5, 3.4, iron),
    ...aro(0, 0.5, 0, 1.3, 3.2, 0.5, 12, darkSteel),
    C(0, 3.85, 0, 3.0, 0.3, 3.0, steel),
    C(0, 4.2, 0, 1.2, 0.4, 1.2, copper),
    C(-2.4, 1.2, 0, 1.0, 2.4, 1.6, BLUE),
    C(-2.4, 1.8, -0.81, 0.7, 0.5, 0.02, screen),
    C(2.3, 0.6, 0, 1.0, 1.2, 1.0, steel),
    bar(1.7, 1.8, 0, 2.3, 1.8, 0, 0.25, rubber),
    C(0, 1.6, -1.45, 0.9, 0.9, 0.2, red),
  ], VIM),
  M("fab-laminadora", "Laminadora en frío: deja el acero en chapa de 4 mm y la enrolla en bobinas", BLUE, [
    ...[-1, 1].map((sx) => C(sx * 1.6, 1.5, 0, 0.6, 3.0, 2.2, BLUE)),
    ...[1.0, 1.7, 2.4].map((y) => C(0, y, 0, 2.6, 0.45, 0.45, steel)),
    C(0, 3.15, 0, 3.8, 0.3, 2.4, darkSteel),
    C(0, 0.6, -2.0, 2.4, 0.05, 1.8, steel),
    C(0, 0.3, -2.0, 2.4, 0.6, 0.2, iron),
    C(2.6, 0.7, 0, 0.8, 1.4, 1.2, acc),
    C(2.6, 1.2, -0.61, 0.5, 0.4, 0.02, screen),
  ], `${STARFACTORY}; laminadora en frío (medidas de modelos comunes)`),
  M("fab-bobina", "Bobina de acero inoxidable (chapa de 1,8 m de ancho) en su cuna, lista para cortar", steel, [
    C(0, 0.2, 0, 2.2, 0.4, 1.6, acc),
    ...[-0.6, 0.6].map((z) => C(0, 0.55, z, 1.9, 0.3, 0.3, iron)),
    ...cilindroX(0, 1.3, 0, 1.6, 1.83, steel),
    C(0, 1.3, 0, 1.9, 0.5, 0.5, darkSteel),
    C(0.6, 2.1, 0, 0.3, 0.02, 0.6, red),
  ], STARFACTORY, "mueble"),
  M("fab-anillo-starship", "Anillo de acero de la Starship (9 m, 1,8 m de alto) en su mesa giratoria, con la soldadora robótica de la junta", steel, [
    C(0, 0.2, 0, 9.6, 0.4, 9.6, darkSteel),
    ...aro(0, 0.4, 0, 4.5, 1.83, 0.3, 24, steel),
    C(5.6, 0.3, 0, 1.2, 0.6, 1.2, acc),
    C(5.6, 2.0, 0, 0.5, 2.8, 0.5, acc),
    bar(5.6, 3.3, 0, 4.7, 3.3, 0, 0.3, acc),
    C(4.7, 2.75, 0, 0.25, 1.1, 0.25, copper),
    C(6.4, 0.6, 0, 0.6, 1.2, 0.8, screen),
  ], STARFACTORY),
  M("fab-cupula", "Cúpula de un tanque de la Starship en su soporte, con sus gajos soldados", steel, [
    ...[-3, 3].flatMap((x) => [-3, 3].map((z) => C(x, 0.5, z, 0.4, 1.0, 0.4, acc))),
    C(0, 1.1, 0, 9.0, 0.2, 9.0, steel),
    C(0, 1.55, 0, 7.6, 0.7, 7.6, steel),
    C(0, 2.1, 0, 5.8, 0.5, 5.8, steel),
    C(0, 2.5, 0, 3.6, 0.35, 3.6, steel),
    C(0, 2.75, 0, 1.2, 0.2, 1.2, darkSteel),
    ...[0, 1, 2, 3].map((i) => C(0, 1.56, 0, i % 2 ? 0.06 : 7.62, 0.72, i % 2 ? 7.62 : 0.06, darkSteel)),
  ], STARFACTORY, "mueble"),
  M("fab-soldadora-fsw", "Soldadora por fricción vertical: une los paneles de aluminio de un barril de 3,7 m (como la de Michoud, más pequeña)", acc, [
    C(0, 0.15, 0, 6.5, 0.3, 6.5, iron),
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => C(sx * 2.9, 4.0, sz * 2.9, 0.5, 7.7, 0.5, acc))),
    ...[-1, 1].map((sz) => C(0, 7.9, sz * 2.9, 6.3, 0.5, 0.5, acc)),
    C(0, 7.9, 0, 0.6, 0.6, 6.3, acc),
    ...aro(0, 0.3, 0, 1.85, 5.0, 0.08, 16, 0xc9ced6),
    C(0, 6.4, -1.85, 0.5, 2.6, 0.5, darkSteel),
    C(0, 5.0, -1.9, 0.3, 0.3, 0.3, copper),
    C(3.6, 0.9, 0, 0.8, 1.8, 1.2, screen),
  ], MICHOUD),
  // ── Motores (Rutherford printed in metal; Raptor) ──
  M("fab-impresora-metal", "Impresora 3D de metal por láser (fusión de lecho de polvo, cámara de 40 cm en argón) para cámaras, inyectores y bombas", white, [
    C(0, 1.1, 0, 2.6, 2.2, 1.6, white),
    C(0, 1.2, -0.81, 0.8, 0.6, 0.02, glass),
    C(1.6, 1.1, 0, 0.6, 2.2, 1.6, darkSteel),
    C(1.6, 1.5, -0.81, 0.4, 0.3, 0.02, screen),
    C(-1.6, 0.9, 0, 0.6, 1.8, 1.4, BLUE),
    C(0, 2.35, 0, 1.2, 0.3, 0.8, steel),
    C(-1.6, 2.0, 0.4, 0.25, 0.4, 0.25, GREEN),
    C(0, 0.05, 0, 4.0, 0.1, 1.7, iron),
  ], RUTHERFORD),
  M("fab-fresadora", "Fresadora de cinco ejes: mecaniza las piezas impresas hasta su medida", 0x3a6fb0, [
    C(0, 0.5, 0, 3.4, 1.0, 2.6, darkSteel),
    C(0, 1.6, 0, 3.4, 1.2, 2.6, 0x3a6fb0),
    C(0, 1.6, -1.31, 1.6, 0.9, 0.02, glass),
    C(0, 2.5, 0.4, 1.0, 0.6, 1.0, steel),
    C(0, 1.2, 0, 0.9, 0.2, 0.9, iron),
    C(2.0, 1.2, -0.5, 0.5, 1.6, 0.5, iron),
    C(2.0, 1.8, -0.76, 0.4, 0.4, 0.02, screen),
  ], "Centro de mecanizado de cinco ejes (medidas de modelos comunes): las piezas impresas se acaban a máquina"),
  M("fab-rutherford", "Motor Rutherford impreso (35 kg, 24 kN) en su soporte, con sus bombas eléctricas a la vista", copper, [
    C(0, 0.4, 0, 1.0, 0.8, 1.0, acc),
    ...[-0.35, 0.35].map((x) => C(x, 0.95, 0, 0.08, 0.3, 0.7, iron)),
    C(0, 1.15, 0, 0.5, 0.2, 0.5, darkSteel),
    C(0, 1.35, 0, 0.36, 0.3, 0.36, copper),
    C(0, 1.6, 0, 0.26, 0.2, 0.26, copper),
    C(0.25, 1.35, 0, 0.18, 0.28, 0.18, steel),
    C(-0.25, 1.35, 0, 0.18, 0.28, 0.18, steel),
    C(0, 1.75, 0, 0.12, 0.1, 0.12, red),
  ], RUTHERFORD, "mueble"),
  M("fab-tomografo", "Tomógrafo de rayos X industrial: mira por dentro cada pieza impresa antes de montarla", 0xd8d4c8, [
    C(0, 1.1, 0, 2.4, 2.2, 1.8, 0xd8d4c8),
    C(0, 1.1, -0.91, 1.2, 1.2, 0.02, glass),
    C(0, 2.3, 0, 0.5, 0.2, 0.5, acc),
    C(1.6, 0.6, 0, 0.8, 1.2, 0.8, darkSteel),
    C(1.6, 1.4, -0.2, 0.7, 0.45, 0.05, screen),
    C(0, 0.05, 0, 3.0, 0.1, 2.0, iron),
    C(-0.9, 2.25, 0, 0.3, 0.1, 0.3, red),
  ], "Tomografía industrial de rayos X para piezas de fabricación aditiva (NASA MSFC-STD-3716, inspección de piezas impresas de motores)"),
  M("fab-armario-polvo", "Armario del polvo metálico (titanio y superaleación de níquel) con sus botellas de argón", steel, [
    C(0, 0.95, 0, 1.6, 1.9, 0.7, steel),
    ...[-0.4, 0.4].map((x) => C(x, 1.0, -0.36, 0.7, 1.7, 0.02, darkSteel)),
    C(0, 1.55, -0.38, 0.3, 0.1, 0.02, acc),
    ...[-0.4, 0, 0.4].map((x) => C(x + 1.4, 0.8, 0, 0.25, 1.6, 0.25, GREEN)),
    C(1.4, 0.05, 0, 1.3, 0.1, 0.5, iron),
  ], `${RUTHERFORD}; Carpenter Technology suministra el polvo`, "mueble"),
  // ── Compuestos (Electron's carbon) ──
  M("fab-autoclave", "Autoclave de 4 m × 12 m: cura bajo presión y calor las piezas de fibra de carbono", darkSteel, [
    ...[-4.5, -1.5, 1.5, 4.5].map((x) => C(x, 0.6, 0, 0.6, 1.2, 3.4, acc)),
    ...cilindroX(0, 3.2, 0, 4.0, 12, darkSteel),
    ...cilindroX(-6.2, 3.2, 0, 3.6, 0.4, steel),
    C(6.2, 3.2, 0, 0.3, 2.6, 2.6, red),
    C(4.0, 5.6, 0, 1.0, 1.0, 1.0, steel),
    C(-7.0, 1.0, -2.4, 0.8, 2.0, 1.0, screen),
  ], `${ELECTRON}; autoclave de compuestos aeroespaciales (medidas de modelos comunes)`),
  M("fab-encintadora", "Encintadora automática de fibra (AFP): un brazo robótico pone las cintas de carbono sobre el molde de un tanque del Electron", CARBON, [
    ...[-3, 3].map((x) => C(x, 0.7, 0, 0.6, 1.4, 1.0, acc)),
    ...cilindroX(0, 1.9, 0, 1.2, 6.2, CARBON),
    C(0, 1.9, 0, 6.8, 0.2, 0.2, steel),
    C(0, 0.3, -2.4, 7.0, 0.6, 0.6, iron),
    C(1.0, 1.0, -2.4, 0.8, 0.8, 0.8, acc),
    bar(1.0, 1.4, -2.4, 1.0, 2.6, -1.0, 0.35, acc),
    C(1.0, 2.6, -0.8, 0.4, 0.4, 0.4, copper),
  ], `${ELECTRON}; encintado automático de fibra (AFP)`),
  M("fab-electron-etapa", "Primera etapa del Electron de fibra de carbono (1,2 m) en su cuna, con sus nueve Rutherford", CARBON, [
    ...[-4, 0, 4].map((x) => C(x, 0.4, 0, 0.4, 0.8, 1.4, acc)),
    ...cilindroX(0, 1.4, 0, 1.2, 11.0, CARBON),
    C(5.6, 1.4, 0, 0.3, 1.1, 1.1, copper),
    C(-3.0, 1.4, 0, 1.0, 1.25, 1.25, white),
    C(0, 2.03, 0, 0.6, 0.02, 0.3, red),
  ], ELECTRON, "mueble"),
  M("fab-congelador-prepreg", "Cámara congeladora del preimpregnado (−18 °C): los rollos de carbono con resina esperan sin curarse", white, [
    C(0, 1.3, 0, 3.0, 2.6, 2.4, white),
    C(-0.5, 1.1, -1.21, 1.0, 2.0, 0.02, steel),
    C(0.3, 1.1, -1.23, 0.06, 0.5, 0.04, darkSteel),
    C(1.0, 1.9, -1.21, 0.4, 0.25, 0.02, screen),
    C(0, 2.75, 0.6, 1.2, 0.3, 0.8, steel),
    C(0, 0.05, 0, 3.2, 0.1, 2.6, iron),
    C(1.0, 1.0, -1.22, 0.5, 0.1, 0.02, BLUE),
  ], "Almacén del preimpregnado congelado a −18 °C (las fichas de los fabricantes de prepreg epoxi dan su vida a esa temperatura)", "mueble"),
  M("fab-ultrasonidos", "Escáner de ultrasonidos con chorro de agua (C-scan): busca huecos dentro del carbono curado", 0x3a6fb0, [
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => C(sx * 2.2, 1.4, sz * 1.4, 0.25, 2.8, 0.25, 0x3a6fb0))),
    ...[-1, 1].map((sz) => C(0, 2.9, sz * 1.4, 4.7, 0.25, 0.25, 0x3a6fb0)),
    C(0, 2.9, 0, 0.4, 0.3, 3.0, steel),
    C(0, 2.2, 0, 0.12, 1.2, 0.12, darkSteel),
    C(0, 0.4, 0, 3.6, 0.8, 2.0, 0x4fb3d9),
    C(2.8, 0.9, -1.0, 0.7, 1.8, 0.6, screen),
  ], "Inspección no destructiva por ultrasonidos (C-scan) de piezas de compuesto aeroespacial"),
  // ── Integración y pruebas (Airbus Toulouse) ──
  M("fab-camara-tvac", "Cámara de vacío térmico (4 m × 6 m) con su forro negro de nitrógeno líquido y la puerta abierta", steel, [
    ...[-2, 2].map((x) => C(x, 0.5, 0, 0.5, 1.0, 3.4, acc)),
    ...cilindroX(0, 2.6, 0, 4.2, 6, steel),
    C(-3.05, 2.6, 0, 0.1, 3.4, 3.4, CARBON),
    C(-3.4, 1.8, -2.3, 0.4, 3.6, 0.6, darkSteel),
    C(0, 4.85, 0, 1.6, 0.3, 1.0, darkSteel),
    C(3.8, 1.6, 1.6, 1.2, 3.2, 1.2, white),
    C(3.8, 1.0, 0.2, 0.8, 2.0, 0.6, screen),
  ], TVAC),
  M("fab-mesa-vibracion", "Agitador electrodinámico con su mesa deslizante: la vibración del lanzamiento antes de volar", 0x3a6fb0, [
    C(0, 0.45, 0, 1.8, 0.9, 1.8, 0x3a6fb0),
    C(0, 1.0, 0, 1.2, 0.2, 1.2, steel),
    C(2.2, 0.5, 0, 2.6, 0.2, 1.6, iron),
    C(2.2, 0.65, 0, 2.2, 0.1, 1.4, steel),
    C(-2.0, 1.0, 0, 0.8, 2.0, 1.0, darkSteel),
    C(-2.0, 1.5, -0.51, 0.6, 0.6, 0.02, screen),
    C(0, 1.2, 0, 0.9, 0.2, 0.9, acc),
  ], SHAKER),
  M("fab-satelite-carro", "Nave pequeña a medio integrar en su carro, con la grúa de banderola y sus paneles plegados", white, [
    C(0, 0.35, 0, 1.6, 0.2, 2.0, acc),
    ...wheels(1.4, 1.7, 0.3),
    C(0, 1.05, 0, 1.0, 1.2, 1.0, 0xd8b04a),
    C(0, 1.05, -0.51, 0.6, 0.6, 0.02, CARBON),
    ...[-1, 1].map((sx) => C(sx * 0.56, 1.05, 0, 0.08, 1.1, 0.9, BLUE)),
    C(0, 1.75, 0, 0.5, 0.2, 0.5, white),
    C(0, 1.95, 0, 0.12, 0.2, 0.12, steel),
  ], "Integración de una nave pequeña en su carro (MGSE) en la sala limpia: como las de Airbus en Toulouse"),
  M("fab-control-produccion", "Puesto del control de producción: cada pedido del 6, su orden de fabricación y en qué taller va", 0x4a4f57, [
    C(0, 0.37, 0, 2.4, 0.74, 0.8, darkSteel),
    C(0, 0.76, 0, 2.4, 0.04, 0.85, 0x6b4f33),
    ...[-0.7, 0, 0.7].map((x) => C(x, 1.1, 0.25, 0.6, 0.4, 0.04, screen)),
    ...[-0.7, 0, 0.7].map((x) => C(x, 0.85, 0.25, 0.08, 0.14, 0.08, iron)),
    C(0, 0.45, -0.75, 0.5, 0.9, 0.5, 0x333340),
    C(1.4, 1.2, 0.3, 0.3, 2.4, 0.3, acc),
    C(1.4, 2.5, 0.3, 0.6, 0.3, 0.6, red),
  ], `${STARFACTORY}; NASA, órdenes de trabajo y su seguimiento en la integración de cargas`, "mueble"),
  M("fab-lingotes-feni", "Palé de lingotes de hierro-níquel de asteroide (los manda el 6) y su etiqueta", FENI, [
    C(0, 0.07, 0, 1.2, 0.14, 1.0, 0xb3855a),
    ...rep(3, (j) => rep(2, (i) => [C(-0.28 + i * 0.56, 0.24 + j * 0.2, 0, 0.5, 0.2, 0.9, j % 2 ? 0x9a968c : FENI)])),
    C(0, 0.86, -0.46, 0.4, 0.2, 0.02, white),
    C(0, 0.76, 0, 1.15, 0.04, 0.05, red),
  ], "Los asteroides de tipo M son de hierro-níquel metálico como los meteoritos de hierro (kamacita y taenita); celestial/domain/resources.ts «Iron-nickel»", "mueble"),
];
