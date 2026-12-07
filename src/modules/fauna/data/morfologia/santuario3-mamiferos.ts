import { cuadrupedo, type CuadrupedoSpec } from "./vertebrado";
import { dato, type GestoId, type Morfologia, type Movimiento, type Fuente } from "./tipos";
import { ADW, BLOQUES, BOVIDO, PATA_UNGULADO, PROP, W, adornoPar, ampliar, bigotes, cuernos, garras, med, par, pezunas, pupilas, real, supuesto, type CuernoSpec, type Nuevo } from "./santuario3-comun";

/**
 * LOS MAMÍFEROS DE FUERA DEL SANTUARIO 3 (T19b; aerial-sanctuary/data/bioma-real.ts): íbice del Himalaya, markhor y
 * bharal (cada uno con sus cuernos; macho y hembra), marmota de cola larga (se yergue a vigilar), pika orejuda, ardilla
 * voladora lanuda (patagio), zorro rojo y leopardo de las nieves (la cola casi tan larga como el cuerpo). Sobre el
 * cuadrúpedo de `vertebrado.ts` con las piezas de `santuario3-comun.ts`. L es el largo de cabeza y cuerpo, sin la cola;
 * el largo es el de su figura en la montaña (`size.z` de bioma-real.ts; el de los machos, por su `male`).
 */
const KHUNJERAB = "Khunjerab (bioma-real.ts)";
const mov = (gestos: readonly GestoId[], paso: [number, Fuente], marcha: [string, Fuente], come: [string, Fuente], extra: Partial<Movimiento> = {}): Movimiento => ({
  gestos,
  pasoHz: dato(paso[0], paso[1]),
  marcha: dato(marcha[0], marcha[1]),
  come: dato(come[0], come[1]),
  ...extra,
});
const RUMIA: [string, Fuente] = ["arranca la hierba con los incisivos de abajo contra la almohadilla de arriba y rumia", real(W("Ruminant"))];
const CABRA = ["andar", "correr", "trepar", "comer", "alerta", "calma"] as const;
const OREJAS = (tam: readonly [number, number, number]) => ({ tam });
/** Las cabras: la cola corta caída, las patas de ungulado con sus pezuñas. */
const COLA_CORTA = { "cola-0": { reposo: [-0.5, 0, 0] as const } };

interface Cabra {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  readonly donde: string;
  readonly largo: [number, Fuente];
  readonly color: number;
  readonly paleta: Readonly<Record<string, number>>;
  readonly cuerno: CuernoSpec;
  readonly adornos: (sp: CuadrupedoSpec) => Nuevo[];
  readonly medidas: readonly ReturnType<typeof med>[];
  readonly come: [string, Fuente];
}

/** El cuerpo de una cabra salvaje (íbice, markhor, bharal): de 0,62 L a la cruz; cuello alzado; cola corta. */
function cabra(c: Cabra): Morfologia {
  const sp: CuadrupedoSpec = {
    id: c.id, nombre: c.nombre, latin: c.latin, donde: c.donde, largo: dato(c.largo[0], c.largo[1]),
    cabeza: { craneo: { l: 0.13, w: 0.1, h: 0.1 }, hocico: { l: 0.075, w: 0.065, h: 0.065 }, mandibula: { l: 0.18, w: 0.06, h: 0.03 }, ojo: 0.024, ojoEn: [0.97, 0.18, 0.5], orejas: OREJAS([0.028, 0.065, 0.012]) },
    cuello: { l: 0.2, w: 0.09, h: 0.12 }, cuelloAlza: 0.7,
    toracica: { l: 0.32, w: 0.2, h: 0.26 }, lumbar: { l: 0.2, w: 0.18, h: 0.22 }, pelvis: { l: 0.14, w: 0.18, h: 0.2 },
    cola: [{ l: 0.08, w: 0.045, h: 0.03 }],
    delanteras: [0.12, 0.14, 0.16, 0.16], traseras: [0.15, 0.2, 0.2], grosorPata: 0.04, plantigrado: false,
    paleta: { pelo: c.color, pies: 0x4a3c30, cabeza: c.color, hocico: c.color, nariz: 0x1a1612, mandibula: c.color, ojo: 0x8a6a20, pupila: 0x0a0806, parpado: c.color, boca: 0x5a3030, lengua: 0xa05a60, cuerno: 0x5a4c3c, pezuna: 0x2a2420, ...c.paleta },
    movimiento: mov(CABRA, [1.4, supuesto("nuestro: paso de una cabra montés al pastar")], ["paso lateral sobre las pezuñas; trepa por los cantiles y salta de repisa en repisa; galopa al huir", real(`${W("Wild_goat")}; ${PATA_UNGULADO.texto}`)], c.come, { carrera: "galope" }),
    medidas: [...c.medidas, med("anda sobre dos pezuñas por pata: unguligrado, la caña (metacarpo) casi vertical", PATA_UNGULADO), med("cuernos de hueso con estuche de queratina; los del macho, mucho mayores", BOVIDO), med("ojo de pupila horizontal, rectangular, de las cabras", real(W("Goat"))), med("columna en bloques; cara de cubos", BLOQUES), med("proporciones del cuerpo y de las patas", PROP)],
  };
  const base = cuadrupedo(sp);
  // La pupila horizontal de las cabras, sobre el iris ámbar.
  const pupila = adornoPar("pupila", "ojo-{l}", [0.024 * 0.27, 0, 0.024 * 0.05], [0.024 * 0.05, 0.024 * 0.22, 0.024 * 0.6], "pupila");
  return { ...ampliar(base, { cambiar: COLA_CORTA, huesos: [...cuernos(c.cuerno), ...pezunas({ mano: 0.16, pie: 0.2, g: 0.04 }), ...pupila, ...c.adornos(sp)] }), santuario: 3 };
}

const raya = (color: string): Nuevo[] => [{ id: "raya-dorsal", padre: "columna-0", rol: "adorno", en: [0, 0.131, -0.1], tam: [0.03, 0.006, 0.5], color }];

// Íbice del Himalaya (Capra sibirica): cuernos de cimitarra hacia atrás, con crestas transversales delante; barba.
const IBICE_PAG = W("Siberian_ibex");
const ibiceCuerno = (macho: boolean): CuernoSpec =>
  macho
    ? { en: [0.028, 0.05, 0.07], base: [-0.45, 0, -0.1], tramos: 9, largo: 0.71, grosor: [0.05, 0.014], curva: [-0.29, 0, -0.015], nudos: true }
    : { en: [0.025, 0.05, 0.07], base: [-0.4, 0, -0.08], tramos: 4, largo: 0.21, grosor: [0.022, 0.008], curva: [-0.22, 0, 0] };
const ibice = (macho: boolean): Morfologia =>
  cabra({
    id: macho ? "ibice" : "ibice-hembra", nombre: macho ? "Íbice del Himalaya (macho)" : "Íbice del Himalaya (hembra)", latin: "Capra sibirica", donde: "farallón, fuera",
    largo: macho ? [1.625, real(`bioma-real.ts: 1,3 m × 1,25 del macho; ${IBICE_PAG}: los machos, 88–110 cm a la cruz y 60–130 kg`)] : [1.3, real(`bioma-real.ts; ${IBICE_PAG}: las hembras, 67–92 cm a la cruz y 34–56 kg`)],
    color: macho ? 0x6e5a44 : 0x8a7356,
    paleta: { raya: 0x3a2e22, barba: 0x2e2418, silla: 0xd8d0c0, vientre: 0xc8b8a0 },
    cuerno: ibiceCuerno(macho),
    adornos: () => [
      ...raya("raya"),
      ...(macho ? [{ id: "barba", padre: "mandibula", rol: "adorno" as const, en: [0, -0.04, 0.05] as const, tam: [0.03, 0.08, 0.05] as const, color: "barba" }, { id: "silla", padre: "columna-1", rol: "adorno" as const, en: [0, 0.111, -0.1] as const, tam: [0.16, 0.004, 0.14] as const, color: "silla" }] : []),
    ],
    come: ["pace pasto y juncias en verano; ramitas de sauce y enebro en invierno", real(IBICE_PAG)],
    medidas: [
      med(macho ? "cuernos del macho de unos 115 cm (hasta 148), con crestas transversales en la cara delantera: 0,71 L en nueve tramos que se curvan hacia atrás en cimitarra" : "cuernos de la hembra de unos 27 cm: 0,21 L en cuatro tramos", real(`${IBICE_PAG}: «Males… about 115 cm», «large transverse ridges along the front surface»; las hembras, 27 cm de media`)),
      med("forma de cimitarra hacia atrás (la curva exacta varía entre individuos)", supuesto(`de fotos; ${IBICE_PAG}: «the exact shape of the horns varies considerably»`)),
      med(macho ? "barba marcada; en invierno, manchas claras como una silla en el lomo" : "barba pequeña o ninguna", real(`${IBICE_PAG}: «the male's beard is more pronounced», «saddle-like patches on the back in the winter»`)),
      med("de pardo oscuro a canela, con una raya dorsal más oscura", real(IBICE_PAG)),
      med(`cruz a 0,64 L (con L de 1,62 m, 1,04 m)`, real(`${IBICE_PAG}; ${KHUNJERAB}`)),
    ],
  });

// Markhor (Capra falconeri; el del Astor, en Gilgit): cuernos en sacacorchos que se abren hacia arriba; barba y melena.
const MARKHOR_PAG = W("Markhor");
const markhor = (macho: boolean): Morfologia =>
  cabra({
    id: macho ? "markhor" : "markhor-hembra", nombre: macho ? "Markhor (macho)" : "Markhor (hembra)", latin: "Capra falconeri", donde: "garganta, fuera",
    largo: macho ? [1.73, real(`bioma-real.ts: 1,3 m × 1,33 del macho; ${MARKHOR_PAG}: 132–186 cm de largo, 65–115 cm a la cruz`)] : [1.3, real(`bioma-real.ts; ${MARKHOR_PAG}`)],
    color: macho ? 0x8a7a64 : 0xa07a58,
    paleta: { barba: 0x3a3028, melena: 0xd8d0c0, patas: 0x1e1a16, blanco: 0xe8e4dc },
    cuerno: macho
      ? { en: [0.02, 0.05, 0.06], base: [-0.35, 0, -0.5], tramos: 10, largo: 0.8, grosor: [0.05, 0.012], curva: [-0.3, 0.55, 0], plano: 1.5 }
      : { en: [0.02, 0.05, 0.06], base: [-0.35, 0, -0.2], tramos: 4, largo: 0.19, grosor: [0.02, 0.008], curva: [-0.1, 0.3, 0] },
    adornos: () => [
      { id: "barba", padre: "mandibula", rol: "adorno", en: [0, -0.04, 0.06], tam: [0.035, macho ? 0.12 : 0.05, 0.05], color: "barba" },
      ...(macho
        ? [
            { id: "melena", padre: "cuello", rol: "adorno" as const, en: [0, -0.08, 0.1] as const, tam: [0.08, 0.1, 0.2] as const, color: "melena" },
            { id: "pechera", padre: "columna-0", rol: "adorno" as const, en: [0, -0.1, 0.17] as const, tam: [0.14, 0.18, 0.04] as const, color: "melena" },
            ...adornoPar("flecos", "radio-cubito-{l}", [0, -0.08, -0.02], [0.045, 0.12, 0.03], "melena"),
          ]
        : []),
      ...adornoPar("calcetin", "mano-{l}", [0, -0.08, 0.005], [0.045, 0.12, 0.045], "patas"),
    ],
    come: ["ramonea arbustos y hojas, y pasta; trepa a los árboles bajos", real(ADW("Capra falconeri"))],
    medidas: [
      med(macho ? "cuernos del macho de hasta 160 cm, en sacacorchos que se juntan en la cabeza y se abren hacia las puntas: 0,8 L en diez tramos que se tuercen (0,42 rad cada uno, más de media vuelta) y se abren" : "cuernos de la hembra de hasta 25 cm: 0,19 L", real(`${MARKHOR_PAG}: «up to 160 cm», «corkscrew-like horns, which close together at the head, but spread upwards toward the tips»`)),
      med("el del Astor (Gilgit): cuernos anchos y planos que se abren y suben casi rectos con poco más de media vuelta", real(`${MARKHOR_PAG}: Astor markhor, «large, flat horns, branching widely and then going up nearly straight with only a half turn»`)),
      med(macho ? "pelo largo en la barbilla, la garganta, el pecho y las cañas" : "barba corta y negra, sin melena; más rojiza", real(`${MARKHOR_PAG}: «males having longer hair on the chin, throat, chest, and shanks»; «Females… a short, black beard, and are maneless»`)),
      med("pardo claro a negro, canoso; las patas de abajo, negras y blancas", real(MARKHOR_PAG)),
    ],
  });

// Bharal u oveja azul (Pseudois nayaur): cuernos del macho hacia los lados y luego atrás; pecho y frente de las patas
// negros, una franja negra entre el lomo gris y el vientre blanco.
const BHARAL_PAG = W("Bharal");
const bharal = (macho: boolean): Morfologia =>
  cabra({
    id: macho ? "bharal" : "bharal-hembra", nombre: macho ? "Bharal (macho)" : "Bharal (hembra)", latin: "Pseudois nayaur", donde: "pradera, fuera",
    largo: macho ? [1.5, real(`bioma-real.ts: 1,25 m × 1,2 del macho; ${BHARAL_PAG}: 115–165 cm de cabeza y cuerpo, 69–91 cm a la cruz`)] : [1.25, real(`bioma-real.ts; ${BHARAL_PAG}`)],
    color: 0x8d8e94,
    paleta: { negro: 0x1e1e22, blanco: 0xeeeeea, franja: 0x3a3a40, nariz: 0x1e1e22 },
    cuerno: macho
      ? { en: [0.03, 0.05, 0.06], base: [-0.15, 0, -1.2], tramos: 7, largo: 0.53, grosor: [0.05, 0.014], curva: [-0.34, 0, 0.1] }
      : { en: [0.028, 0.05, 0.06], base: [-0.35, 0, -0.45], tramos: 3, largo: 0.16, grosor: [0.022, 0.009], curva: [-0.12, 0, 0] },
    adornos: () => [
      { id: "pecho", padre: "columna-0", rol: "adorno", en: [0, -0.06, 0.161], tam: [0.17, 0.16, 0.006], color: "negro" },
      ...adornoPar("franja-0", "columna-0", [0.101, -0.04, 0], [0.004, 0.035, 0.3], "franja"),
      ...adornoPar("franja-1", "columna-1", [0.091, -0.035, -0.1], [0.004, 0.03, 0.19], "franja"),
      { id: "vientre", padre: "columna-0", rol: "adorno", en: [0, -0.131, -0.02], tam: [0.17, 0.004, 0.28], color: "blanco" },
      ...adornoPar("frente-brazo", "radio-cubito-{l}", [0, -0.08, 0.021], [0.04, 0.15, 0.004], "negro"),
      ...adornoPar("frente-mano", "mano-{l}", [0, -0.08, 0.021], [0.04, 0.15, 0.004], "negro"),
      ...adornoPar("trasera-pie", "pie-{l}", [0, -0.1, -0.021], [0.04, 0.18, 0.004], "blanco"),
    ],
    come: ["pasta en las praderas junto a los cantiles", real(BHARAL_PAG)],
    medidas: [
      med(macho ? "cuernos del macho de hasta 80 cm, que se separan hacia los lados y luego se curvan atrás: 0,53 L en siete tramos" : "cuernos de la hembra más cortos y rectos, de hasta 20 cm: 0,16 L", real(`${BHARAL_PAG}: «Males have larger horns, which diverge from each other moving upwards… may grow to a length of 80 cm»; hembras, hasta 20 cm`)),
      med("gris pizarra; el vientre y la parte de atrás de las patas, blancos; el pecho y el frente de las patas, negros; una franja oscura entre el lomo y el vientre", real(`${BHARAL_PAG}: «The underparts and backs of the legs are white, while the chest and front of the legs are black»`)),
      med("orejas pequeñas y el puente de la nariz oscuro; cola de 10–20 cm", real(BHARAL_PAG)),
    ],
  });

// Marmota de cola larga (Marmota caudata): plantígrada, robusta, orejas pequeñas, cola del 37–55 % del cuerpo.
const MARMOTA_PAG = W("Long-tailed_marmot");
const MARM = { hocico: { l: 0.06, w: 0.09, h: 0.08 } };
const marmota = ampliar(
  cuadrupedo({
    id: "marmota", nombre: "Marmota de cola larga", latin: "Marmota caudata", donde: "pradera, fuera",
    largo: dato(0.55, real(`bioma-real.ts; ${MARMOTA_PAG}: 37–80 cm de cabeza y cuerpo`)),
    cabeza: { craneo: { l: 0.14, w: 0.15, h: 0.12 }, hocico: MARM.hocico, mandibula: { l: 0.15, w: 0.08, h: 0.035 }, ojo: 0.03, ojoEn: [0.95, 0.28, 0.5], orejas: OREJAS([0.04, 0.032, 0.016]) },
    cuello: { l: 0.08, w: 0.16, h: 0.15 }, cuelloAlza: 0.25,
    toracica: { l: 0.32, w: 0.3, h: 0.28 }, lumbar: { l: 0.24, w: 0.3, h: 0.27 }, pelvis: { l: 0.14, w: 0.26, h: 0.24 },
    cola: [{ l: 0.15, w: 0.07, h: 0.06 }, { l: 0.15, w: 0.065, h: 0.055 }, { l: 0.14, w: 0.06, h: 0.05 }],
    delanteras: [0.07, 0.09, 0.09, 0.05], traseras: [0.12, 0.1, 0.09], grosorPata: 0.05, plantigrado: true,
    paleta: { pelo: 0xc98a3a, cabeza: 0x8a6038, hocico: 0x7a5434, nariz: 0x1a1210, mandibula: 0x8a6038, pies: 0x5a3e24, ojo: 0x0a0806, parpado: 0x8a6038, boca: 0x4a2a2a, lengua: 0xa05a60, incisivos: 0xe0a040, punta: 0x2a1e16, garras: 0x2a2018, bigotes: 0x2a2420 },
    movimiento: mov(["andar", "correr", "comer", "alerta", "calma"], [2, supuesto("nuestro")], ["anda y trota cerca de su madriguera; corre a brincos a esconderse", real(MARMOTA_PAG)], ["pasta hierbas y flores cerca de la madriguera, sentada a veces con la comida en las manos", real(MARMOTA_PAG)], { carrera: "brinco", erguido: true }),
    medidas: [
      med("cola del 37–55 % del cuerpo: 0,44 L en tres tramos, la punta negruzca", real(`${MARMOTA_PAG}: «The tail is 37–55% of the head-and-body length»`)),
      med("orejas pequeñas y cuello corto", real(`${MARMOTA_PAG}: «the ears are small and the neck is short»`)),
      med("se yergue sobre las patas traseras a vigilar y da la alarma a su grupo", real(`${MARMOTA_PAG}: «a marmot sometimes stands on its back legs and surveys its surroundings»`)),
      med("dorada a naranja leonada, la cara parda y la punta de la cola negruzca (subespecie aurea)", supuesto(`${MARMOTA_PAG}: M. c. aurea; que sea la de Gilgit es supuesto nuestro`)),
      med("plantígrada, con uñas fuertes para cavar; dos incisivos de roedor anaranjados", supuesto(`${W("Marmot")}; nuestro`)),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  {
    cambiar: { "cola-0": { reposo: [-0.35, 0, 0] }, "cola-1": { reposo: [0.12, 0, 0] }, "cola-2": { reposo: [0.12, 0, 0] } },
    huesos: [
      { id: "punta-cola", padre: "cola-2", rol: "adorno", en: [0, 0, -0.11], tam: [0.065, 0.055, 0.06], color: "punta" },
      { id: "incisivos", padre: "hocico", rol: "adorno", en: [0, -0.042, 0.055], tam: [0.03, 0.03, 0.01], color: "incisivos" },
      ...garras({ mano: 0.05, pie: 0.09, g: 0.05, n: 4, largo: 0.03, pies: true }),
      ...bigotes(MARM.hocico),
    ],
  },
);

// Pika orejuda (Ochotona macrotis): las cuatro patas casi iguales, plantas peludas, orejas grandes y redondas, sin cola.
const PIKA_PAG = W("Large-eared_pika");
const PIKA = { hocico: { l: 0.06, w: 0.12, h: 0.1 } };
const pika = ampliar(
  cuadrupedo({
    id: "pika", nombre: "Pika orejuda", latin: "Ochotona macrotis", donde: "pedrera, fuera",
    largo: dato(0.18, real(`bioma-real.ts; ${PIKA_PAG}: 15–20,4 cm`)),
    cabeza: { craneo: { l: 0.2, w: 0.22, h: 0.2 }, hocico: PIKA.hocico, mandibula: { l: 0.2, w: 0.1, h: 0.045 }, ojo: 0.05, ojoEn: [0.93, 0.22, 0.48], orejas: OREJAS([0.11, 0.12, 0.02]) },
    cuello: { l: 0.04, w: 0.2, h: 0.2 }, cuelloAlza: 0.15,
    toracica: { l: 0.34, w: 0.34, h: 0.32 }, lumbar: { l: 0.22, w: 0.33, h: 0.3 }, pelvis: { l: 0.14, w: 0.3, h: 0.28 },
    cola: [{ l: 0.02, w: 0.04, h: 0.03 }],
    delanteras: [0.06, 0.07, 0.07, 0.06], traseras: [0.1, 0.09, 0.08], grosorPata: 0.07, plantigrado: true,
    paleta: { pelo: 0x9c8b72, cabeza: 0x9c8466, hocico: 0xa88060, mejillas: 0xb07a50, nariz: 0x2a2020, mandibula: 0xb8aca0, pies: 0x8a7a66, ojo: 0x0a0806, parpado: 0x9c8466, boca: 0x5a3030, lengua: 0xa05a60, vientre: 0xd8d4cc, incisivos: 0xf0e8d8, bigotes: 0x1e1a16, borde: 0xe8e0d0 },
    movimiento: mov(["andar", "correr", "comer", "alerta", "calma"], [3, supuesto("nuestro")], ["corre a brincos entre las piedras de la pedrera", real(PIKA_PAG)], ["corta hierba y la lleva en la boca a su pila de heno para el invierno", real(PIKA_PAG)], { carrera: "brinco" }),
    medidas: [
      med("las cuatro patas casi del mismo largo; las plantas cubiertas de pelo", real(`${PIKA_PAG}: «The four legs are all about the same length and the feet, including the soles, are covered with fur»`)),
      med("pardo grisáceo con tono ocre; la frente, las mejillas y los hombros rojizos; el vientre blanco grisáceo", real(PIKA_PAG)),
      med("vive entre las grietas de las pedreras, sin madrigueras, de 2 300 a 6 130 m", real(PIKA_PAG)),
      med("orejas grandes y redondas (0,12 L), con el borde claro; sin cola visible", supuesto(`${W("Pika")}; el nombre «orejuda»; medida nuestra`)),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  {
    huesos: [
      ...adornoPar("mejilla", "craneo", [0.1, -0.03, 0.12], [0.03, 0.08, 0.08], "mejillas"),
      { id: "frente", padre: "craneo", rol: "adorno", en: [0, 0.101, 0.12], tam: [0.12, 0.004, 0.08], color: "mejillas" },
      { id: "vientre", padre: "columna-0", rol: "adorno", en: [0, -0.161, 0], tam: [0.28, 0.004, 0.3], color: "vientre" },
      ...adornoPar("borde-oreja", "oreja-{l}", [0, 0.06, 0.011], [0.1, 0.01, 0.004], "borde"),
      { id: "incisivos", padre: "hocico", rol: "adorno", en: [0, -0.052, 0.055], tam: [0.04, 0.03, 0.01], color: "incisivos" },
      ...bigotes(PIKA.hocico, 4),
    ],
  },
);

// Ardilla voladora lanuda (Eupetaurus cinereus): cola tan larga como el cuerpo; el patagio entre las cuatro patas.
const ARDILLA_PAG = W("Western_woolly_flying_squirrel");
const ARD = { hocico: { l: 0.05, w: 0.09, h: 0.08 }, T: { l: 0.3, w: 0.24, h: 0.2 } };
const PATA_LIBRE = { rango: [[-1.2, -0.2, -0.3], [1.2, 0.2, 1.4]] as const };
const PATA_LIBRE_IZQ = { rango: [[-1.2, -0.2, -1.4], [1.2, 0.2, 0.3]] as const };
const ardilla = ampliar(
  cuadrupedo({
    id: "ardilla", nombre: "Ardilla voladora lanuda", latin: "Eupetaurus cinereus", donde: "bosque, fuera",
    largo: dato(0.5, real(`bioma-real.ts; ${ARDILLA_PAG}: 42–60 cm de cabeza y cuerpo`)),
    cabeza: { craneo: { l: 0.14, w: 0.15, h: 0.13 }, hocico: ARD.hocico, mandibula: { l: 0.15, w: 0.08, h: 0.035 }, ojo: 0.045, ojoEn: [0.93, 0.25, 0.5], orejas: OREJAS([0.04, 0.06, 0.012]) },
    cuello: { l: 0.1, w: 0.12, h: 0.12 }, cuelloAlza: 0.3,
    toracica: ARD.T, lumbar: { l: 0.26, w: 0.24, h: 0.19 }, pelvis: { l: 0.14, w: 0.2, h: 0.18 },
    cola: [0, 1, 2, 3, 4].map((i) => ({ l: 0.19, w: 0.13 - i * 0.008, h: 0.11 - i * 0.008 })),
    delanteras: [0.08, 0.12, 0.12, 0.07], traseras: [0.14, 0.14, 0.1], grosorPata: 0.045, plantigrado: true,
    paleta: { pelo: 0x8f8a84, cabeza: 0x8a847e, hocico: 0x9a948c, nariz: 0x2a2420, mandibula: 0xb8b2a8, pies: 0x2a2622, ojo: 0x050505, parpado: 0x8a847e, boca: 0x5a3030, lengua: 0xa05a60, patagio: 0x7a746e, vientre: 0xc8c2b8, bigotes: 0x1a1816, incisivos: 0xe0a040 },
    movimiento: mov(["andar", "correr", "planear", "comer", "alerta", "calma"], [2, supuesto("nuestro")], ["de noche planea de un árbol a otro con el patagio tenso y la cola de timón; en tierra va a brincos", real(`${ARDILLA_PAG}: «planea bien pese a su tamaño» (bioma-real.ts); ${W("Flying_squirrel")}`)], ["come agujas de pino y líquenes, sujetándolos con las manos", real("Zahler y Khan 2003, Journal of Mammalogy 84: 480–486")], { carrera: "brinco" }),
    medidas: [
      med("cola de 43–54,5 cm, casi tan larga como el cuerpo: 0,95 L en cinco tramos lanudos", real(`${ARDILLA_PAG}: «Tail length 43–54.5 cm»`)),
      med("pelo largo y espeso, canoso: parece lana", real(`${ARDILLA_PAG}: «long and thick, with a grizzled pattern that gives the appearance of a woolly pelage»`)),
      med("el patagio, una membrana de piel entre las muñecas y los tobillos, que se tensa al abrir las patas y se recoge en el costado", real(W("Flying_squirrel"))),
      med("ojos grandes de animal nocturno; plantas oscuras", supuesto("nuestro, de fotos de Eupetaurus")),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  {
    cambiar: {
      "cola-0": { reposo: [-0.2, 0, 0] }, "cola-1": { reposo: [0.05, 0, 0] }, "cola-2": { reposo: [0.05, 0, 0] },
      "escapula-der": PATA_LIBRE, "femur-v-der": PATA_LIBRE, "escapula-izq": PATA_LIBRE_IZQ, "femur-v-izq": PATA_LIBRE_IZQ,
      "humero-der": PATA_LIBRE, "humero-izq": PATA_LIBRE_IZQ, "tibia-v-der": PATA_LIBRE, "tibia-v-izq": PATA_LIBRE_IZQ,
    },
    huesos: [
      // El patagio cuelga plegado del costado; al planear gira hasta quedar horizontal entre las patas abiertas.
      ...par((s, l) => [{ id: `patagio-${l}`, padre: "columna-0", rol: "patagio", lado: s, en: [s * ARD.T.w * 0.48, -ARD.T.h * 0.2, ARD.T.l * 0.4], reposo: [0, 0, -s * 1.0], centro: [s * 0.11, 0, -0.3], tam: [0.22, 0.008, 0.56], color: "patagio", rango: s > 0 ? [[0, 0, 0], [0, 0, 1.0]] : [[0, 0, -1.0], [0, 0, 0]] } satisfies Nuevo]),
      { id: "vientre", padre: "columna-0", rol: "adorno", en: [0, -0.101, 0], tam: [0.2, 0.004, 0.28], color: "vientre" },
      { id: "incisivos", padre: "hocico", rol: "adorno", en: [0, -0.042, 0.045], tam: [0.025, 0.025, 0.008], color: "incisivos" },
      ...bigotes(ARD.hocico, 3),
    ],
  },
);

// Zorro rojo (Vulpes vulpes): hocico largo, orejas grandes de dorso negro, patas negras, cola gruesa con la punta blanca,
// pupila vertical; salta en arco sobre los ratones que oye.
const ZORRO_PAG = W("Red_fox");
const ZOR = { hocico: { l: 0.11, w: 0.05, h: 0.05 }, ojo: 0.026 };
const zorro = ampliar(
  cuadrupedo({
    id: "zorro", nombre: "Zorro rojo", latin: "Vulpes vulpes", donde: "estepa, fuera",
    largo: dato(0.68, real(`bioma-real.ts; ${ZORRO_PAG}: 45–90 cm de cuerpo, 35–50 cm a la cruz`)),
    cabeza: { craneo: { l: 0.12, w: 0.11, h: 0.1 }, hocico: ZOR.hocico, mandibula: { l: 0.21, w: 0.045, h: 0.025 }, ojo: ZOR.ojo, ojoEn: [0.92, 0.2, 0.62], orejas: OREJAS([0.06, 0.14, 0.015]) },
    cuello: { l: 0.14, w: 0.09, h: 0.1 }, cuelloAlza: 0.45,
    toracica: { l: 0.3, w: 0.14, h: 0.2 }, lumbar: { l: 0.22, w: 0.13, h: 0.17 }, pelvis: { l: 0.12, w: 0.13, h: 0.16 },
    cola: [0, 1, 2, 3].map((i) => ({ l: 0.155, w: 0.1 + (i === 2 ? 0.01 : 0) - i * 0.005, h: 0.1 - i * 0.008 })),
    delanteras: [0.12, 0.15, 0.16, 0.13], traseras: [0.16, 0.19, 0.18], grosorPata: 0.03, plantigrado: false,
    paleta: { pelo: 0xb8693a, cabeza: 0xb8693a, hocico: 0xb86a3c, nariz: 0x15100c, mandibula: 0xf0ebe4, pies: 0x1e1a18, ojo: 0xc89030, pupila: 0x050505, parpado: 0xa85a30, boca: 0x4a2a2a, lengua: 0xb06070, blanco: 0xf0ebe4, negro: 0x1e1a18, bigotes: 0x1a1612 },
    movimiento: mov(["andar", "correr", "comer", "alerta", "calma"], [2.2, real(`${ZORRO_PAG}: trota a 6–13 km/h con zancadas de 25–35 cm`)], ["trota (paso diagonal) y galopa hasta 50 km/h", real(`${ZORRO_PAG}: «maximum running speed of 50 km/h»`)], ["caza ratones y crías; come bayas e insectos", real(ZORRO_PAG)], { carrera: "galope", saltaAlAcecho: true }),
    medidas: [
      med("cola más larga que medio cuerpo (30–55,5 cm): 0,62 L en cuatro tramos gruesos, la punta blanca", real(`${ZORRO_PAG}: «longer than half the body length», «The tip of the tail is white»`)),
      med("orejas de 7,7–12,5 cm (0,14 L), el dorso negro; patas negras", real(`${ZORRO_PAG}: «The backs of the ears are black or brownish-reddish», «The paws are black»`)),
      med("pupila oval y vertical", real(`${ZORRO_PAG}: «Their pupils are oval and vertically oriented»`)),
      med("salta en arco sobre el ratón que oye, guiándose con la cola en el aire", real(`${ZORRO_PAG}: «sailing high above the quarry, steering in mid-air with its tail»`)),
      med("garganta, pecho y punta del hocico blancos; iris ámbar", supuesto("nuestro, de fotos")),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  {
    cambiar: { "cola-0": { reposo: [-0.55, 0, 0] }, "cola-1": { reposo: [0.12, 0, 0] }, "cola-2": { reposo: [0.1, 0, 0] }, "cola-3": { reposo: [0.05, 0, 0] } },
    huesos: [
      { id: "punta-cola", padre: "cola-3", rol: "adorno", en: [0, 0, -0.13], tam: [0.085, 0.08, 0.06], color: "blanco" },
      ...adornoPar("dorso-oreja", "oreja-{l}", [0, 0.07, -0.009], [0.055, 0.12, 0.004], "negro"),
      { id: "garganta", padre: "cuello", rol: "adorno", en: [0, -0.051, 0.07], tam: [0.07, 0.004, 0.13], color: "blanco" },
      { id: "pecho", padre: "columna-0", rol: "adorno", en: [0, -0.04, 0.151], tam: [0.1, 0.12, 0.004], color: "blanco" },
      ...pupilas(ZOR.ojo, true),
      ...bigotes(ZOR.hocico),
    ],
  },
);

// Leopardo de las nieves (Panthera uncia): bajo (56 cm a la cruz), cola de 80–105 cm gruesa, patas anchas, rosetas.
const LEOPARDO_PAG = W("Snow_leopard");
const LEO = { hocico: { l: 0.05, w: 0.08, h: 0.065 }, ojo: 0.026 };
const roseta = (id: string, padre: string, en: readonly [number, number, number], tam = 0.045): Nuevo[] => adornoPar(id, padre, en, [0.004, tam, tam * 1.2], "rosetas");
const leopardo = ampliar(
  cuadrupedo({
    id: "leopardo", nombre: "Leopardo de las nieves", latin: "Panthera uncia", donde: "farallón, fuera",
    largo: dato(1.15, real(`bioma-real.ts; ${LEOPARDO_PAG}: 75–150 cm de cabeza y cuerpo, 56 cm a la cruz`)),
    cabeza: { craneo: { l: 0.12, w: 0.13, h: 0.11 }, hocico: LEO.hocico, mandibula: { l: 0.13, w: 0.07, h: 0.03 }, ojo: LEO.ojo, ojoEn: [0.85, 0.2, 0.72], orejas: OREJAS([0.04, 0.035, 0.012]) },
    cuello: { l: 0.14, w: 0.12, h: 0.13 }, cuelloAlza: 0.25,
    toracica: { l: 0.32, w: 0.2, h: 0.22 }, lumbar: { l: 0.245, w: 0.18, h: 0.19 }, pelvis: { l: 0.13, w: 0.18, h: 0.19 },
    cola: [0, 1, 2, 3, 4].map((i) => ({ l: 0.165, w: 0.085 - i * 0.002, h: 0.085 - i * 0.002 })),
    delanteras: [0.1, 0.12, 0.12, 0.1], traseras: [0.14, 0.15, 0.14], grosorPata: 0.05, plantigrado: false,
    paleta: { pelo: 0xcfcac0, cabeza: 0xd4cfc4, hocico: 0xe0dcd2, nariz: 0x8a6a64, mandibula: 0xe8e4dc, pies: 0xd8d4ca, ojo: 0x5a6a50, pupila: 0x050505, parpado: 0xc8c2b6, boca: 0x5a3030, lengua: 0xb06070, rosetas: 0x3e3a36, garras: 0x2a2420, vientre: 0xeeeae2, bigotes: 0xf0f0ea },
    movimiento: mov(["andar", "correr", "trepar", "comer", "alerta", "calma"], [1.2, supuesto("nuestro")], ["camina por las crestas sobre los dedos (digitígrado); salta entre rocas y equilibra con la cola", real(`${LEOPARDO_PAG}: «Its long and flexible tail helps the cat to balance in rocky terrain»`)], ["caza íbices y bharales; come tumbado sobre la presa durante días", real(LEOPARDO_PAG)], { carrera: "galope" }),
    medidas: [
      med("cola de 80–105 cm, casi tan larga como el cuerpo, gruesa de grasa: 0,82 L en cinco tramos", real(`${LEOPARDO_PAG}: «Its tail is 80 to 105 cm long»`)),
      med("cruz a 56 cm: bajo y largo (0,49 L)", real(`${LEOPARDO_PAG}: «reaching a shoulder height of 56 cm»`)),
      med("orejas pequeñas y redondas; patas anchas para la nieve", real(`${LEOPARDO_PAG}: «small rounded» ears, «broad» paws`)),
      med("manchas negras en la cabeza y el cuello y rosetas mayores en el lomo, los flancos y la cola", real(`${LEOPARDO_PAG}: «black spots on the head and neck, with larger rosettes on the back, flanks and bushy tail»`)),
      med("se tapa la cara con la cola al dormir", real(`${LEOPARDO_PAG}: «use it like a blanket to protect its face when asleep»`)),
      med("ojos verde grisáceos (más oscuros que en la realidad, para que se vean en la cabeza clara)", supuesto("nuestro, de fotos")),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  {
    cambiar: { "cola-0": { reposo: [-0.5, 0, 0] }, "cola-1": { reposo: [0.08, 0, 0] }, "cola-2": { reposo: [0.12, 0, 0] }, "cola-3": { reposo: [0.18, 0, 0] }, "cola-4": { reposo: [0.25, 0, 0] } },
    huesos: [
      ...roseta("roseta-0", "columna-0", [0.101, 0.05, 0.08]),
      ...roseta("roseta-1", "columna-0", [0.101, -0.02, -0.06]),
      ...roseta("roseta-2", "columna-0", [0.101, 0.06, -0.12], 0.04),
      ...roseta("roseta-3", "columna-1", [0.091, 0.03, -0.06]),
      ...roseta("roseta-4", "columna-1", [0.091, -0.03, -0.17], 0.04),
      ...roseta("roseta-5", "pelvis", [0.091, 0.03, -0.07]),
      ...roseta("mancha-0", "craneo", [0.066, 0.02, 0.03], 0.02),
      ...roseta("mancha-1", "cuello", [0.061, 0.02, 0.07], 0.03),
      ...[1, 2, 3, 4].map((i) => ({ id: `anillo-cola-${i}`, padre: `cola-${i}`, rol: "adorno" as const, en: [0, 0, -0.13] as const, tam: [0.09, 0.09, 0.03] as const, color: "rosetas" })),
      { id: "vientre", padre: "columna-0", rol: "adorno", en: [0, -0.111, 0], tam: [0.18, 0.004, 0.3], color: "vientre" },
      ...garras({ mano: 0.1, pie: 0.14, g: 0.05, n: 4, largo: 0.02 }),
      ...pupilas(LEO.ojo),
      ...bigotes(LEO.hocico, 4),
    ],
  },
);

const s3 = (m: Morfologia): Morfologia => ({ ...m, santuario: 3 });

export const MAMIFEROS_S3: readonly Morfologia[] = [ibice(true), markhor(true), bharal(true), ...[marmota, pika, ardilla, zorro, leopardo].map(s3)];
/** Las hembras de las cabras, de cuernos cortos (la escena las elige por su tamaño: `variante`). */
export const HEMBRAS_S3: readonly Morfologia[] = [ibice(false), markhor(false), bharal(false)];
