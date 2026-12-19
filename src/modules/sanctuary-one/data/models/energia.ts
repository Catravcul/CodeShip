import { C, COL, bar, pz, rep, type ModelDef, type Part } from "./kit";

/**
 * THE ENERGY WORKSHOPS (Berón 2026-12-16: «la revisión de realismo/detalle sobre todos los pisos»; reglas §2.14,
 * docs/design/edificios-y-pisos.md E20): what the molinos-árbol's floors and the energy park's tree in the hall repair,
 * at their true size. The molino's nacelle (32 × 14 m) and its 153 m blades do not fit a floor: its workshop takes their
 * parts, as the service halls of offshore turbines do (the main bearing, the gearbox of the semi-direct drive, a blade
 * bearing, the hub, the yaw and pitch drives, under a bridge crane); its building site, the trunk's acrylic panels and
 * the blades' repair kit and access platform. The park's workshop, the solar panels' (a flash tester, pallets of modules,
 * inverters and battery modules). Sizes from the IEA 15 MW reference turbine (the largest documented part by part) and
 * the datasheets named; what no source gives, from common models of each kind, and the model says so. Front towards −z.
 */
const { steel, darkSteel, white, red, rubber, iron, acc, screen, copper, wood, glass } = COL;
const BLUE = 0x2f5fa0;
const GREEN = 0x3f7a4a;
const CAST = 0x6d7178;
const PV = 0x1b2a4a;

const DONGFANG = "offshoreWIND.biz, 2025-09-03, Dongfang 26 MW: rotor de 310 m, palas de 153 m, tren de potencia semidirecto (eje, multiplicadora y generador en una unidad) (https://www.offshorewind.biz/2025/09/03/dongfang-installs-worlds-largest-single-capacity-offshore-wind-turbine-for-testing)";
const IEA15 = "Gaertner et al. 2020, «Definition of the IEA 15-Megawatt Offshore Reference Wind Turbine», NREL/TP-5000-75698: buje de 7,94 m de diámetro, raíz de pala de 5,2 m, rodamientos de pala de doble hilera y 12 motores de orientación (https://www.nrel.gov/docs/fy20osti/75698.pdf)";
const TALLER = "talleres de servicio de las turbinas marinas (Siemens Gamesa, Vestas): las piezas grandes de la góndola se cambian enteras y se revisan en tierra bajo un puente grúa";
const PVSRC = "panel de 550 W de 2 278 × 1 134 mm (LONGi Hi-MO 5, hoja técnica: https://static.longi.com/Hi_MO_5_m_LR_5_72_HPH_535_555_M_G2_STR_30mm_V12_6e70fd7a03.pdf); simulador solar de clase AAA según IEC 60904-9 (https://webstore.iec.ch/publication/61217)";
const M = (id: string, label: string, color: number, parts: readonly Part[], src: string, cat: "maquina" | "mueble" = "maquina"): ModelDef => pz(id, cat, "energia", label, color, parts, "real", src);

/** A flat ring (its axis vertical) of outer diameter `d`, `w` wide and `h` high, its bottom at `y0`: 16 boxes round it. */
const anillo = (d: number, w: number, h: number, y0: number, color: number): Part[] => {
  const r = (d - w) / 2;
  const seg = (Math.PI * d) / 16 + 0.05;
  return rep(16, (i) => {
    const a = (2 * Math.PI * i) / 16;
    const along = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a));
    return [C(r * Math.sin(a), y0 + h / 2, r * Math.cos(a), along ? seg : w, h, along ? w : seg, color)];
  });
};
/** A standing ring (its axis along x) of outer diameter `d`, `l` long, its centre at height `cy`: 16 boxes round it. */
const aro = (d: number, w: number, l: number, cy: number, color: number): Part[] => {
  const r = (d - w) / 2;
  const seg = (Math.PI * d) / 16 + 0.05;
  return rep(16, (i) => {
    const a = (2 * Math.PI * i) / 16;
    const up = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a));
    return [C(0, cy + r * Math.cos(a), r * Math.sin(a), l, up ? w : seg, up ? seg : w, color)];
  });
};

export const ENERGIA_MODELS: readonly ModelDef[] = [
  M("taller-puente-grua", "Puente grúa birraíl de 20 t sobre sus cuatro columnas (12 × 9 m, 9 m de alto), con su polipasto y su botonera", acc, [
    ...[-1, 1].flatMap((sx) => [-1, 1].flatMap((sz) => [C(sx * 5.8, 0.1, sz * 4.3, 0.9, 0.2, 0.9, iron), C(sx * 5.8, 4.6, sz * 4.3, 0.45, 9.0, 0.45, darkSteel)])),
    ...[-1, 1].map((sz) => C(0, 9.3, sz * 4.3, 12.2, 0.5, 0.5, darkSteel)),
    C(-1, 9.8, 0, 0.7, 0.5, 9.0, acc),
    C(1, 9.8, 0, 0.7, 0.5, 9.0, acc),
    C(0, 9.4, 0, 1.4, 0.6, 1.2, BLUE),
    C(0, 7.5, 0, 0.06, 3.2, 0.06, steel),
    C(0, 5.8, 0, 0.4, 0.35, 0.3, red),
    C(5.8, 1.4, -4.7, 0.3, 0.5, 0.12, screen),
  ], `${TALLER}; puente grúa de 20 t y 12 m de luz (medidas de modelos comunes, como los de Demag y ABUS)`),
  M("mol-rodamiento-principal", "Rodamiento principal del eje (3,4 m, de rodillos a rótula) en su soporte de revisión, con el extractor", steel, [
    C(0, 0.15, 0, 3.6, 0.3, 3.6, iron),
    ...anillo(3.4, 0.45, 0.6, 0.3, steel),
    ...anillo(2.4, 0.35, 0.5, 0.35, darkSteel),
    C(0, 0.95, 0, 0.5, 0.1, 2.0, copper),
    C(2.1, 0.6, 0, 0.5, 0.9, 0.6, red),
    C(2.1, 1.2, 0, 0.15, 0.3, 0.15, screen),
  ], `${IEA15}; ${TALLER}; el rodamiento principal de una turbina de 12–15 MW mide 3–3,5 m (catálogos de rodamientos principales de SKF y Schaeffler)`),
  M("mol-multiplicadora", "Multiplicadora de dos etapas planetarias del tren semidirecto (4 m × 3 m, 120 t) en su banco de pruebas, con el motor que la hace girar", CAST, [
    C(0, 0.2, 0, 6.6, 0.4, 3.0, iron),
    ...aro(4.0, 0.7, 2.8, 2.5, CAST),
    C(0, 2.5, 0, 2.6, 2.8, 2.8, CAST),
    C(1.7, 2.5, 0, 0.6, 1.2, 1.2, darkSteel),
    C(-2.4, 1.3, 0, 1.6, 1.8, 1.6, BLUE),
    C(-1.6, 2.0, 0, 0.6, 0.4, 0.4, steel),
    C(0, 0.6, 1.0, 0.6, 0.4, 0.4, acc),
    C(2.8, 1.0, -1.2, 0.5, 1.6, 0.4, screen),
  ], `${DONGFANG}; ${TALLER}; multiplicadoras de media velocidad de 14–15 MW (ZF, Winergy): unos 4 m de diámetro y 3 m de largo (medidas de modelos comunes)`),
  M("mol-rodamiento-pala", "Rodamiento de pala (5,2 m, de doble hilera) tumbado en su palé, con la corona dentada del motor de paso", steel, [
    ...rep(3, (i) => [C(0, 0.1, (i - 1) * 2.0, 5.6, 0.2, 0.5, wood)]),
    ...anillo(5.2, 0.35, 0.45, 0.2, steel),
    ...anillo(4.6, 0.3, 0.35, 0.25, darkSteel),
    C(0, 0.7, 2.4, 0.9, 0.08, 0.06, acc),
    C(2.6, 0.5, 0, 0.12, 0.5, 0.6, red),
  ], `${IEA15}: la raíz de la pala, y su rodamiento, de 5,2 m; ${TALLER}`),
  M("mol-buje", "Buje de fundición (7,9 m) en su soporte, con las tres bridas de las palas y los rodamientos montados, abierto por delante para entrar", CAST, [
    ...rep(4, (i) => [C(((i % 2) * 2 - 1) * 2.4, 0.4, (Math.floor(i / 2) * 2 - 1) * 2.4, 1.2, 0.8, 1.2, acc)]),
    C(0, 1.0, 0, 6.0, 0.4, 6.0, darkSteel),
    C(0, 4.3, 0, 5.2, 6.2, 5.2, CAST),
    C(0, 4.3, 0, 6.2, 4.6, 4.6, CAST),
    C(0, 4.3, 0, 4.6, 4.6, 6.2, CAST),
    ...anillo(5.2, 0.4, 0.4, 7.4, steel),
    C(3.3, 4.3, 0, 0.5, 4.6, 4.6, steel),
    C(-3.3, 4.3, 0, 0.5, 4.6, 4.6, steel),
    C(0, 4.3, -3.15, 1.6, 2.0, 0.1, darkSteel),
    C(2.8, 1.6, -2.8, 0.15, 1.2, 0.15, acc),
  ], `${IEA15}; ${TALLER}`),
  M("mol-motorreductores", "Estantería de motorreductores de orientación y de paso (motor eléctrico, reductora planetaria y piñón), revisados y listos para subir", BLUE, [
    C(0, 0.1, 0, 3.0, 0.2, 1.2, iron),
    ...[-1, 1].flatMap((sx) => [C(sx * 1.45, 1.1, -0.55, 0.08, 2.0, 0.08, darkSteel), C(sx * 1.45, 1.1, 0.55, 0.08, 2.0, 0.08, darkSteel)]),
    C(0, 1.05, 0, 3.0, 0.08, 1.2, darkSteel),
    C(0, 2.1, 0, 3.0, 0.08, 1.2, darkSteel),
    ...rep(4, (i) => [C(-1.05 + i * 0.7, 0.55, 0, 0.45, 0.7, 0.45, BLUE), C(-1.05 + i * 0.7, 0.25, 0, 0.3, 0.1, 0.3, steel)]),
    ...rep(3, (i) => [C(-0.9 + i * 0.9, 1.45, 0, 0.5, 0.7, 0.5, GREEN), C(-0.9 + i * 0.9, 1.85, 0, 0.25, 0.1, 0.25, steel)]),
  ], `${IEA15}; motorreductores de orientación y de paso de turbinas grandes (Bonfiglioli, Liebherr: unos 0,5 m de diámetro y 1,5–2 m de largo; aquí, de pie, la parte que sale de la góndola)`, "mueble"),
  M("mol-placas-acrilico", "Caballete con placas de acrílico de recambio del tronco de agua (3 × 2 m, 20 cm de grueso) y su ventosa de izado", glass, [
    C(0, 0.1, 0, 3.4, 0.2, 1.8, iron),
    bar(0, 0.2, -0.7, 0, 2.8, -0.1, 0.12, darkSteel),
    bar(0, 0.2, 0.7, 0, 2.8, 0.1, 0.12, darkSteel),
    ...[-1, 1].map((s) => C(0, 1.25, s * 0.45, 3.0, 2.0, 0.2, glass)),
    C(0, 2.9, 0, 3.2, 0.12, 0.3, darkSteel),
    C(1.4, 2.4, -0.62, 0.4, 0.4, 0.08, red),
    C(-1.4, 0.3, 0.75, 0.3, 0.2, 0.3, rubber),
  ], "Cold Sanctuary: el tronco del edificio-árbol es de acrílico (TreeSpec.cs); paneles de acrílico de acuario de 20 cm, como los de los grandes acuarios (Reynolds Polymer); caballete de transporte de vidrio y ventosa de izado (modelos comunes)", "mueble"),
  M("mol-plataforma-pala", "Plataforma de acceso a las palas (como las de colgar del buje), plegada en su remolque, con su cesta y sus cabrestantes", acc, [
    C(0, 0.35, 0, 7.6, 0.3, 2.2, darkSteel),
    ...[-1, 1].flatMap((sz) => [-2.6, 2.6].map((x) => C(x, 0.35, sz * 1.15, 0.7, 0.7, 0.25, rubber))),
    C(0.6, 1.2, 0, 5.4, 1.4, 2.0, acc),
    C(0.6, 2.1, 0, 5.4, 0.1, 2.0, darkSteel),
    C(-2.7, 1.3, 0, 1.4, 1.6, 1.6, steel),
    C(-2.7, 2.2, 0, 0.8, 0.3, 0.8, red),
    C(3.9, 0.5, 0, 0.6, 0.15, 0.3, iron),
  ], "Plataformas de acceso a las palas de turbinas marinas (BladeRunner, Rope Robotics; medidas de modelos comunes): se cuelgan del buje y bajan por la pala para repararla"),
  M("mol-reparacion-pala", "Carro de reparación de las palas: rollos de fibra de vidrio, bidones de resina epoxi, mantas calefactoras y la lijadora", red, [
    C(0, 0.35, 0, 2.0, 0.1, 1.0, darkSteel),
    ...[-0.85, 0.85].flatMap((x) => [-0.4, 0.4].map((z) => C(x, 0.12, z, 0.15, 0.24, 0.15, rubber))),
    ...rep(4, (i) => [C(-0.6 + i * 0.4, 0.62, -0.2, 0.32, 0.44, 0.5, white)]),
    ...[0.35, 0.75].map((x) => C(x, 0.75, 0.25, 0.35, 0.7, 0.35, BLUE)),
    C(-0.5, 0.48, 0.3, 0.8, 0.16, 0.35, red),
    C(0.95, 1.1, 0, 0.06, 1.4, 0.6, darkSteel),
  ], "Reparación del borde de ataque de las palas con fibra de vidrio y resina epoxi curada con mantas calefactoras (DNV-RP-0171, «Composite components», y las guías de reparación de palas de los fabricantes); carro de modelos comunes", "mueble"),
  // The solar park's workshop.
  M("pv-simulador-solar", "Simulador solar de destello (clase AAA) con su túnel oscuro: mide la curva de cada panel antes de montarlo", darkSteel, [
    C(0, 0.45, 0, 2.6, 0.9, 1.5, darkSteel),
    C(0, 0.95, 0, 2.4, 0.1, 1.3, PV),
    ...[-1, 1].map((s) => C(s * 1.25, 1.6, 0, 0.1, 1.3, 1.5, rubber)),
    C(0, 2.3, 0, 2.6, 0.15, 1.5, rubber),
    C(0, 2.2, 0, 0.6, 0.08, 0.6, white),
    C(1.8, 0.6, -0.4, 0.8, 1.2, 0.6, iron),
    C(1.8, 1.4, -0.4, 0.6, 0.4, 0.05, screen),
  ], PVSRC),
  M("pv-palet-modulos", "Palé de 30 paneles solares de 550 W (2,28 × 1,13 m) de canto, flejado, con su etiqueta", PV, [
    C(0, 0.07, 0, 2.3, 0.14, 1.2, wood),
    C(0, 1.3, 0, 2.28, 2.28, 1.13, PV),
    C(0, 1.3, -0.57, 2.3, 2.3, 0.02, steel),
    C(0, 1.3, 0.57, 2.3, 2.3, 0.02, steel),
    ...[-0.7, 0.7].map((x) => C(x, 1.3, 0, 0.04, 2.32, 1.17, white)),
    C(0.6, 1.8, -0.59, 0.4, 0.3, 0.02, white),
  ], PVSRC, "mueble"),
  M("pv-inversores", "Bastidor de inversores de repuesto (string, 100 kW) para el parque solar, con su banco de pruebas", steel, [
    C(0, 0.1, 0, 2.6, 0.2, 0.8, iron),
    ...[-1.2, 1.2].map((x) => C(x, 1.2, 0, 0.12, 2.2, 0.8, darkSteel)),
    ...rep(3, (i) => [C(-0.8 + i * 0.8, 1.6, 0, 0.7, 0.75, 0.3, white), C(-0.8 + i * 0.8, 1.7, -0.16, 0.25, 0.12, 0.02, screen)]),
    C(0, 0.6, 0, 2.2, 0.6, 0.6, red),
    C(0, 2.35, 0, 2.6, 0.1, 0.8, darkSteel),
  ], "Inversores de cadena de 100 kW (Huawei SUN2000-100KTL: 1 035 × 700 × 365 mm, hoja técnica: https://solar.huawei.com/en/download?p=%2F-%2Fmedia%2FSolarV4%2Fsolar-version2%2Fchina%2Fproduct%2Finverter%2Fsun2000-100ktl-m1-datasheet.pdf); bastidor de modelos comunes"),
  M("pv-baterias", "Bastidor de módulos de baterías LFP de repuesto (5 kWh cada uno) con su sistema de gestión y su extintor", white, [
    C(0, 0.1, 0, 1.2, 0.2, 0.7, iron),
    ...[-0.58, 0.58].map((x) => C(x, 1.0, 0, 0.06, 1.8, 0.7, darkSteel)),
    ...rep(6, (i) => [C(0, 0.35 + i * 0.27, 0, 1.05, 0.22, 0.6, white)]),
    C(0, 1.95, -0.2, 1.05, 0.1, 0.2, screen),
    C(0.75, 0.4, -0.2, 0.18, 0.5, 0.18, red),
    C(0, 1.98, 0.15, 1.1, 0.06, 0.3, GREEN),
  ], "Baterías de litio-ferrofosfato en módulos de 5 kWh en bastidor (BYD Battery-Box Premium, hoja técnica: https://www.bydbatterybox.com/uploads/downloads/BYD_Battery-Box_Premium_HVS_HVM_Datasheet_V2.0_EN.pdf)", "mueble"),
];
