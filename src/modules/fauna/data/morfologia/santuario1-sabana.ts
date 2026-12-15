import { cuadrupedo, tramo, type Pieza } from "./vertebrado";
import type { Adorno } from "./insecto";
import { dato, real, supuesto, type Fuente, type GestoId, type Medida, type Morfologia, type Movimiento } from "./tipos";

/**
 * K7: LA FAUNA DE LA SABANA DEL SERENGETI, LA SEGUNDA ÁREA DEL SANTUARIO 1 (nuestro, propuesto a Berón;
 * docs/design/santuario1-sabana.md; sanctuary-one/data/sabana-serengeti.ts). Once especies reales del Serengeti, por
 * huesos y con su cara, sobre el cuadrúpedo de `vertebrado.ts`: el ñu y la cebra de la gran migración, la gacela de
 * Thomson, el elefante de sabana, la jirafa masái, el búfalo cafre, el hipopótamo, el león, la hiena manchada, el
 * guepardo y el cocodrilo del Nilo (cuerpo bajo de reptil, cola larga). L es el largo de cabeza y cuerpo, sin la cola.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
const PROP = supuesto("nuestro, de fotos y esqueletos de museo: largos relativos de cráneo, columna y extremidades");
const BLOQUES = supuesto("Cold Sanctuary, CubeCreature.cs: la columna en bloques, cada uno de varias vértebras; la cara de cubos (CubeFace.cs)");
const UNGULADO = real(`${W("Ungulate")}: andan de puntillas sobre las pezuñas (unguligrados)`);
const COMUN = { boca: 0x3a2a2a, lengua: 0xb86070, brillo: 0xffffff };
const mov = (gestos: readonly GestoId[], paso: [number, Fuente], marcha: [string, Fuente], come: [string, Fuente], extra: Partial<Movimiento> = {}): Movimiento => ({
  gestos,
  pasoHz: dato(paso[0], paso[1]),
  marcha: dato(marcha[0], marcha[1]),
  come: dato(come[0], come[1]),
  ...extra,
});
const PACE = ["andar", "correr", "comer", "alerta", "calma"] as const;
const CAZA = ["andar", "correr", "comer", "alerta", "calma"] as const;
const AGUA = ["andar", "nadar", "comer", "alerta", "calma"] as const;
/** Rayas o manchas sobre un bloque: `n` cajas finas a lo largo de su z (L), a cada lado si `espejo`. */
const bandas = (id: string, padre: string, n: number, z0: number, z1: number, w: number, h: number, color: string, y = 0): Adorno[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${id}-${i}`, padre, en: [0, y, z0 + ((z1 - z0) * (i + 0.5)) / n] as const, tam: [w, h, Math.abs(z1 - z0) / (2.2 * n)] as const, color }));
const manchas = (id: string, padre: string, n: number, w: number, h: number, l: number, color: string, tam = 0.03): Adorno[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${id}-${i}`, padre, en: [w / 2 + 0.002, ((i * 37) % 7) / 7 * h * 0.7 - h * 0.35, ((i * 53) % 11) / 11 * l - l / 2] as const, tam: [0.004, tam, tam * 1.2] as const, color, espejo: true }));

// ── Ñu azul (el de barba blanca del oeste, el de la migración) ─────────────────────────────────────────────────────
const NU_W = W("Blue_wildebeest");
const nu = cuadrupedo({
  id: "nu", nombre: "Ñu azul", latin: "Connochaetes taurinus mearnsi", donde: "las llanuras del Serengeti (la gran migración)",
  largo: dato(2, real(`${NU_W}: 170–240 cm de cabeza y cuerpo, 115–145 cm a la cruz; la subespecie del Serengeti, C. t. mearnsi`)),
  cabeza: { craneo: { l: 0.12, w: 0.1, h: 0.1 }, hocico: { l: 0.11, w: 0.09, h: 0.08 }, mandibula: { l: 0.2, w: 0.07, h: 0.03 }, ojo: 0.016, ojoEn: [0.92, 0.2, 0.55], orejas: { tam: [0.02, 0.05, 0.01] } },
  cuello: { l: 0.16, w: 0.1, h: 0.16 }, cuelloAlza: 0.35,
  toracica: { l: 0.3, w: 0.18, h: 0.27 }, lumbar: { l: 0.22, w: 0.15, h: 0.21 }, pelvis: { l: 0.1, w: 0.15, h: 0.18 },
  cola: [{ l: 0.12, w: 0.03, h: 0.03 }, { l: 0.12, w: 0.05, h: 0.03 }],
  delanteras: [0.13, 0.14, 0.16, 0.13], traseras: [0.15, 0.18, 0.17], grosorPata: 0.032, plantigrado: false,
  pezunas: { alto: 0.025, ancho: 0.05 },
  piezas: [
    // Los cuernos de los dos sexos: salen a los lados y se curvan hacia arriba y dentro.
    tramo("cuerno", "craneo", [0.045, 0.05, 0.02], [0, 0, -1.4], 0.08, 0.025, "cuerno"),
    tramo("cuerno-1", "cuerno-{l}", [0, 0.08, 0], [0, 0, 1.3], 0.07, 0.018, "cuerno"),
  ],
  adornos: [
    { id: "barba", padre: "cuello", en: [0, -0.09, 0.1], tam: [0.03, 0.08, 0.14], color: "barba" },
    { id: "crin", padre: "cuello", en: [0, 0.09, 0.06], tam: [0.025, 0.05, 0.16], color: "crin" },
    { id: "joroba", padre: "columna-0", en: [0, 0.14, 0.08], tam: [0.12, 0.05, 0.16], color: "pelo" },
    ...bandas("raya", "columna-0", 5, -0.12, 0.14, 0.185, 0.2, "rayas", 0.02),
  ],
  paleta: { pelo: 0x6a6a6e, cabeza: 0x3a3634, pies: 0x4a4446, hocico: 0x2a2624, nariz: 0x1a1614, mandibula: 0x3a3634, ojo: 0x120c08, parpado: 0x3a3634, barba: 0xe8e4dc, crin: 0x2a2624, rayas: 0x4a4a50, cuerno: 0x2a2624, pezunas: 0x1a1614, ...COMUN },
  movimiento: mov(PACE, [1.3, supuesto("nuestro: andando en fila")], ["anda en fila por los mismos caminos y galopa en estampida; corre a 80 km/h", real(`${NU_W}: «can reach speeds of 80 km/h»`)], ["pace la hierba corta y tierna de las llanuras con los labios anchos y rumia", real(NU_W)], { carrera: "galope" }),
  medidas: [
    med("cuernos en machos y hembras, hacia los lados y curvados arriba, de hasta 83 cm", real(NU_W)),
    med("gris pizarra con rayas oscuras en el cuello y los costados; la barba blanca de los del Serengeti", real(NU_W)),
    med("hombros altos y grupa caída; crin negra", real(NU_W)),
    med("ungulado de dos pezuñas por pata", UNGULADO),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Cebra de llanura (la de Grant, Equus quagga boehmi) ─────────────────────────────────────────────────────────────
const CEB_W = W("Plains_zebra");
const cebra = cuadrupedo({
  id: "cebra", nombre: "Cebra de llanura", latin: "Equus quagga boehmi", donde: "las llanuras del Serengeti (la gran migración)",
  largo: dato(2.3, real(`${CEB_W}: 217–246 cm de cabeza y cuerpo, 127–140 cm a la cruz; la de Grant, E. q. boehmi, la del Serengeti`)),
  cabeza: { craneo: { l: 0.11, w: 0.09, h: 0.1 }, hocico: { l: 0.12, w: 0.07, h: 0.07 }, mandibula: { l: 0.2, w: 0.06, h: 0.03 }, ojo: 0.015, ojoEn: [0.9, 0.25, 0.55], orejas: { tam: [0.025, 0.07, 0.012] } },
  cuello: { l: 0.2, w: 0.08, h: 0.14 }, cuelloAlza: 0.55,
  toracica: { l: 0.3, w: 0.17, h: 0.24 }, lumbar: { l: 0.22, w: 0.16, h: 0.21 }, pelvis: { l: 0.12, w: 0.17, h: 0.2 },
  cola: [{ l: 0.14, w: 0.03, h: 0.03 }, { l: 0.1, w: 0.04, h: 0.03 }],
  delanteras: [0.12, 0.13, 0.15, 0.12], traseras: [0.15, 0.17, 0.16], grosorPata: 0.032, plantigrado: false,
  pezunas: { alto: 0.03, ancho: 0.05 },
  adornos: [
    { id: "crin", padre: "cuello", en: [0, 0.08, 0.1], tam: [0.015, 0.05, 0.2], color: "rayas" },
    ...bandas("raya-pecho", "columna-0", 7, -0.15, 0.15, 0.175, 0.245, "rayas"),
    ...bandas("raya-lomo", "columna-1", 5, 0, -0.22, 0.165, 0.215, "rayas"),
    ...bandas("raya-grupa", "pelvis", 3, 0, -0.12, 0.175, 0.205, "rayas"),
    ...bandas("raya-cuello", "cuello", 4, 0.02, 0.19, 0.085, 0.145, "rayas"),
  ],
  paleta: { pelo: 0xf2f0ea, cabeza: 0xe8e6e0, pies: 0xe0ded8, hocico: 0x2a2624, nariz: 0x1a1614, mandibula: 0xe8e6e0, ojo: 0x120c08, parpado: 0x2a2624, rayas: 0x1a1816, pezunas: 0x1a1614, ...COMUN },
  movimiento: mov(PACE, [1.4, supuesto("nuestro")], ["un solo dedo por pata (un casco): al paso, al trote y al galope, hasta 56–65 km/h", real(`${CEB_W}; ${W("Equus_(genus)")}`)], ["corta las hierbas altas y bastas con los incisivos de arriba y abajo (no rumia): abre paso a los ñus, que comen la tierna de debajo", real(CEB_W)], { carrera: "galope" }),
  medidas: [
    med("rayas negras y blancas, anchas y verticales en el cuerpo, horizontales en las patas; cada cebra, las suyas", real(CEB_W)),
    med("crin corta y erguida, rayada", real(CEB_W)),
    med("un casco por pata (perisodáctilo)", real(W("Equus_(genus)"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Gacela de Thomson ────────────────────────────────────────────────────────────────────────────────────────────────
const GAC_W = W("Thomson's_gazelle");
const gacela = cuadrupedo({
  id: "gacela-thomson", nombre: "Gacela de Thomson", latin: "Eudorcas thomsonii", donde: "las llanuras de hierba corta del Serengeti",
  largo: dato(0.95, real(`${GAC_W}: 80–120 cm de cabeza y cuerpo, 55–82 cm a la cruz, 15–35 kg`)),
  cabeza: { craneo: { l: 0.13, w: 0.1, h: 0.1 }, hocico: { l: 0.08, w: 0.06, h: 0.06 }, mandibula: { l: 0.18, w: 0.05, h: 0.03 }, ojo: 0.03, ojoEn: [0.88, 0.25, 0.55], orejas: { tam: [0.03, 0.09, 0.012] } },
  cuello: { l: 0.2, w: 0.08, h: 0.1 }, cuelloAlza: 0.65,
  toracica: { l: 0.3, w: 0.15, h: 0.22 }, lumbar: { l: 0.22, w: 0.13, h: 0.19 }, pelvis: { l: 0.12, w: 0.14, h: 0.18 },
  cola: [{ l: 0.1, w: 0.03, h: 0.03 }],
  delanteras: [0.13, 0.16, 0.2, 0.17], traseras: [0.17, 0.22, 0.22], grosorPata: 0.025, plantigrado: false,
  pezunas: { alto: 0.025, ancho: 0.04 },
  piezas: [
    // Los cuernos anillados, casi rectos y curvados atrás con las puntas adelante (más en los machos).
    tramo("cuerno", "craneo", [0.025, 0.05, 0.02], [-0.5, 0, -0.1], 0.14, 0.02, "cuerno"),
    tramo("cuerno-1", "cuerno-{l}", [0, 0.14, 0], [0.5, 0, 0], 0.1, 0.014, "cuerno"),
  ],
  adornos: [
    { id: "banda", padre: "columna-0", en: [0.076, -0.04, -0.02], tam: [0.004, 0.045, 0.28], color: "banda", espejo: true },
    { id: "banda-1", padre: "columna-1", en: [0.066, -0.03, -0.1], tam: [0.004, 0.04, 0.2], color: "banda", espejo: true },
    { id: "vientre", padre: "columna-0", en: [0, -0.11, -0.02], tam: [0.13, 0.02, 0.26], color: "blanco" },
    { id: "nalgas", padre: "pelvis", en: [0, 0, -0.12], tam: [0.12, 0.15, 0.01], color: "blanco" },
    { id: "lagrimal", padre: "craneo", en: [0.05, 0.01, 0.06], tam: [0.004, 0.015, 0.06], color: "banda", espejo: true },
  ],
  paleta: { pelo: 0xc08a50, cabeza: 0xc08a50, pies: 0xb07a44, hocico: 0x9a6a3a, nariz: 0x1a1614, mandibula: 0xc08a50, ojo: 0x120c08, parpado: 0x3a2a1a, banda: 0x1a1412, blanco: 0xf2eee6, cuerno: 0x2a2420, pezunas: 0x1a1614, ...COMUN },
  movimiento: mov(PACE, [1.8, supuesto("nuestro")], ["trota y huye a saltos rectos y rígidos («stotting») y a 80–90 km/h en zigzag", real(GAC_W)], ["pace la hierba corta y nueva que dejan los ñus y las cebras", real(GAC_W)], { carrera: "galope" }),
  medidas: [
    med("una banda negra a cada costado, entre el pardo del lomo y el blanco del vientre", real(GAC_W)),
    med("cuernos anillados de 25–43 cm en los machos; cortos o ausentes en las hembras", real(GAC_W)),
    med("cara con una línea oscura del ojo al hocico y otra clara encima", real(GAC_W)),
    med("ungulado de dos pezuñas", UNGULADO),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Elefante africano de sabana ─────────────────────────────────────────────────────────────────────────────────────
const ELE_W = W("African_bush_elephant");
const ELT = 0.34;
const trompa = (n: number, l: number, g0: number, color: string): Pieza[] =>
  Array.from({ length: n }, (_, i): Pieza => ({ id: `trompa-${i}`, padre: i ? `trompa-${i - 1}` : "hocico", rol: "adorno", en: i ? [0, l, 0] : [0, -0.02, 0.04], reposo: i ? [i === n - 1 ? -0.4 : -0.06, 0, 0] : [2.8, 0, 0], centro: [0, l / 2, 0], tam: [g0 - i * g0 * 0.12, l, g0 - i * g0 * 0.12], color }));
const elefante = cuadrupedo({
  id: "elefante-africano", nombre: "Elefante africano de sabana", latin: "Loxodonta africana", donde: "la sabana y los bosques de acacias del Serengeti",
  largo: dato(6.5, real(`${ELE_W}: los machos, 6–7,5 m de cabeza y cuerpo, 3,2 m a la cruz de media y ~6 t`)),
  cabeza: { craneo: { l: 0.13, w: 0.16, h: 0.2 }, hocico: { l: 0.04, w: 0.08, h: 0.07 }, mandibula: { l: 0.08, w: 0.08, h: 0.04 }, ojo: 0.01, ojoEn: [0.92, 0.15, 0.6], orejas: { tam: [0.02, 0.2, 0.17] } },
  cuello: { l: 0.05, w: 0.18, h: 0.22 }, cuelloAlza: 0.1,
  toracica: { l: 0.3, w: 0.26, h: ELT }, lumbar: { l: 0.24, w: 0.25, h: 0.3 }, pelvis: { l: 0.1, w: 0.24, h: 0.28 },
  cola: [{ l: 0.1, w: 0.02, h: 0.02 }, { l: 0.05, w: 0.03, h: 0.02 }],
  delanteras: [0.15, 0.2, 0.17, 0.05], traseras: [0.22, 0.2, 0.06], grosorPata: 0.08, plantigrado: false, colaReposo: -1,
  piezas: [
    ...trompa(6, 0.06, 0.05, "pelo"),
    { id: "colmillo-0", padre: "craneo", rol: "colmillo", en: [0.035, -0.08, 0.06], reposo: [2.2, 0, 0.1], centro: [0, 0.06, 0], tam: [0.022, 0.12, 0.022], color: "colmillos", espejo: true },
    { id: "colmillo-1", padre: "colmillo-0-{l}", rol: "colmillo", en: [0, 0.12, 0], reposo: [-0.6, 0, -0.2], centro: [0, 0.04, 0], tam: [0.017, 0.08, 0.017], color: "colmillos", espejo: true },
  ],
  adornos: [{ id: "arrugas", padre: "columna-0", en: [0, 0, 0.14], tam: [0.265, ELT + 0.004, 0.01], color: "arrugas" }],
  paleta: { pelo: 0x8a8078, cabeza: 0x8a8078, pies: 0x6a625c, hocico: 0x8a8078, nariz: 0x4a4440, mandibula: 0x7a7068, ojo: 0x1a1008, parpado: 0x6a625c, arrugas: 0x7a7068, colmillos: 0xeee4cc, ...COMUN },
  movimiento: mov(["andar", "comer", "alerta", "calma", "nadar"], [0.6, supuesto("nuestro: el paso lento de un elefante")], ["anda en paso lateral sobre sus patas como columnas, sobre una almohadilla de grasa en los pies; nada bien", real(`${ELE_W}; Hutchinson et al. 2006, J. Exp. Biol. 209: 3812`)], ["arranca hierba, ramas, corteza y frutos con la trompa; come 150 kg al día", real(ELE_W)]),
  medidas: [
    med("orejas enormes, con la forma de África, que abanica para enfriarse", real(ELE_W)),
    med("colmillos en machos y hembras, de hasta 3 m (los incisivos de arriba)", real(ELE_W)),
    med("la trompa, nariz y labio de arriba con ~40 000 músculos; dos «dedos» en la punta", real(ELE_W)),
    med("piel gris arrugada; las patas, columnas", real(ELE_W)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Jirafa masái ─────────────────────────────────────────────────────────────────────────────────────────────────────
const JIR_W = W("Masai_giraffe");
const jirafa = cuadrupedo({
  id: "jirafa", nombre: "Jirafa masái", latin: "Giraffa tippelskirchi", donde: "los bosques de acacias del Serengeti",
  largo: dato(4.3, real(`${W("Giraffe")}: 3,8–4,7 m de cabeza y cuerpo, 4,3–5,7 m de alto los machos; la del Serengeti, la masái (${JIR_W})`)),
  cabeza: { craneo: { l: 0.08, w: 0.05, h: 0.06 }, hocico: { l: 0.06, w: 0.04, h: 0.04 }, mandibula: { l: 0.13, w: 0.035, h: 0.02 }, ojo: 0.013, ojoEn: [0.9, 0.3, 0.6], orejas: { tam: [0.012, 0.035, 0.01] } },
  cuello: { l: 0.45, w: 0.06, h: 0.09 }, cuelloAlza: 1.0,
  toracica: { l: 0.3, w: 0.13, h: 0.22 }, lumbar: { l: 0.18, w: 0.12, h: 0.17 }, pelvis: { l: 0.1, w: 0.12, h: 0.15 },
  cola: [{ l: 0.12, w: 0.02, h: 0.02 }, { l: 0.08, w: 0.03, h: 0.02 }],
  delanteras: [0.12, 0.2, 0.26, 0.2], traseras: [0.2, 0.27, 0.24], grosorPata: 0.025, plantigrado: false,
  pezunas: { alto: 0.025, ancho: 0.045 },
  piezas: [tramo("osicono", "craneo", [0.015, 0.03, -0.01], [-0.2, 0, -0.15], 0.04, 0.012, "osicono")],
  adornos: [
    ...manchas("mancha-pecho", "columna-0", 9, 0.13, 0.22, 0.3, "manchas", 0.045),
    ...manchas("mancha-lomo", "columna-1", 6, 0.12, 0.17, 0.18, "manchas", 0.04),
    ...manchas("mancha-cuello", "cuello", 8, 0.06, 0.09, 0.45, "manchas", 0.035),
    { id: "crin", padre: "cuello", en: [0, 0.05, 0.22], tam: [0.012, 0.02, 0.44], color: "crin" },
  ],
  paleta: { pelo: 0xe6c890, cabeza: 0xe0c088, pies: 0xe8dcc8, hocico: 0xd0b080, nariz: 0x2a2018, mandibula: 0xe0c088, ojo: 0x120c08, parpado: 0x4a3420, manchas: 0x6a3a1a, crin: 0x6a3a1a, osicono: 0x3a2618, pezunas: 0x2a2018, ...COMUN },
  movimiento: mov(PACE, [0.9, supuesto("nuestro")], ["anda en paso lateral (las dos patas de un lado a la vez) y galopa a 60 km/h meciendo el cuello", real(W("Giraffe"))], ["ramonea hojas de acacia en lo alto con su lengua de 45 cm, negra azulada, entre las espinas", real(W("Giraffe"))], { carrera: "galope" }),
  medidas: [
    med("manchas irregulares de bordes dentados, como hojas de parra: la masái", real(JIR_W)),
    med("cuello de siete vértebras, como el nuestro, cada una de hasta 28 cm", real(W("Giraffe"))),
    med("osiconos: dos cuernos de hueso cubiertos de piel y pelo", real(W("Giraffe"))),
    med("ungulado de dos pezuñas", UNGULADO),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Búfalo cafre ─────────────────────────────────────────────────────────────────────────────────────────────────────
const BUF_W = W("African_buffalo");
const bufalo = cuadrupedo({
  id: "bufalo-cafre", nombre: "Búfalo cafre", latin: "Syncerus caffer", donde: "la sabana y las orillas de los ríos del Serengeti",
  largo: dato(2.8, real(`${BUF_W}: 1,7–3,4 m de cabeza y cuerpo, 1–1,7 m a la cruz, 500–1 000 kg`)),
  cabeza: { craneo: { l: 0.1, w: 0.11, h: 0.1 }, hocico: { l: 0.07, w: 0.09, h: 0.08 }, mandibula: { l: 0.15, w: 0.08, h: 0.035 }, ojo: 0.012, ojoEn: [0.95, 0.15, 0.5], orejas: { tam: [0.05, 0.03, 0.01] } },
  cuello: { l: 0.1, w: 0.14, h: 0.18 }, cuelloAlza: 0,
  toracica: { l: 0.32, w: 0.22, h: 0.27 }, lumbar: { l: 0.24, w: 0.2, h: 0.23 }, pelvis: { l: 0.1, w: 0.2, h: 0.21 },
  cola: [{ l: 0.14, w: 0.025, h: 0.025 }, { l: 0.08, w: 0.04, h: 0.03 }],
  delanteras: [0.1, 0.12, 0.12, 0.09], traseras: [0.13, 0.14, 0.13], grosorPata: 0.04, plantigrado: false,
  pezunas: { alto: 0.022, ancho: 0.06 },
  piezas: [
    // La «bosa»: la base de los cuernos, un escudo sobre la frente; bajan a los lados y suben en gancho.
    { id: "bosa", padre: "craneo", rol: "cuerno", en: [0, 0.055, 0.02], tam: [0.14, 0.03, 0.07], color: "cuerno" },
    tramo("cuerno", "craneo", [0.06, 0.05, 0.02], [0, 0, -2.0], 0.1, 0.04, "cuerno"),
    tramo("cuerno-1", "cuerno-{l}", [0, 0.1, 0], [0, 0, 1.2], 0.08, 0.025, "cuerno"),
  ],
  paleta: { pelo: 0x2a2420, cabeza: 0x2a2420, pies: 0x2a2420, hocico: 0x3a3430, nariz: 0x141210, mandibula: 0x2a2420, ojo: 0x0a0806, parpado: 0x2a2420, cuerno: 0x3a3430, pezunas: 0x141210, ...COMUN },
  movimiento: mov(PACE, [1.1, supuesto("nuestro")], ["paso lateral; en manadas de cientos que se defienden juntas", real(BUF_W)], ["pace hierba alta y basta; bebe a diario y no se aleja del agua", real(BUF_W)], { carrera: "galope", estilo: { alerta: "cornear" } }),
  medidas: [
    med("los cuernos de los machos se juntan en la frente en un escudo, la bosa", real(BUF_W)),
    med("negro o pardo oscuro, casi sin pelo de viejo", real(BUF_W)),
    med("ungulado de dos pezuñas", UNGULADO),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Hipopótamo ───────────────────────────────────────────────────────────────────────────────────────────────────────
const HIP_W = W("Hippopotamus");
const hipopotamo = cuadrupedo({
  id: "hipopotamo", nombre: "Hipopótamo", latin: "Hippopotamus amphibius", donde: "los ríos y las charcas del Serengeti",
  largo: dato(3.5, real(`${HIP_W}: 2,9–5,05 m de cabeza y cuerpo, ~1,5 m a la cruz, los machos ~1 500 kg`)),
  cabeza: { craneo: { l: 0.12, w: 0.16, h: 0.14 }, hocico: { l: 0.1, w: 0.18, h: 0.12 }, mandibula: { l: 0.2, w: 0.16, h: 0.06 }, ojo: 0.014, ojoEn: [0.95, 0.85, 0.2], orejas: { tam: [0.02, 0.025, 0.012] } },
  cuello: { l: 0.06, w: 0.24, h: 0.24 }, cuelloAlza: 0,
  toracica: { l: 0.34, w: 0.32, h: 0.3 }, lumbar: { l: 0.24, w: 0.3, h: 0.28 }, pelvis: { l: 0.1, w: 0.28, h: 0.26 },
  cola: [{ l: 0.08, w: 0.03, h: 0.025 }],
  delanteras: [0.06, 0.07, 0.06, 0.04], traseras: [0.08, 0.07, 0.05], grosorPata: 0.07, plantigrado: false,
  piezas: [{ id: "canino", padre: "mandibula", rol: "colmillo", en: [0.06, 0.02, 0.16], reposo: [-0.3, 0, 0], centro: [0, 0.03, 0], tam: [0.02, 0.06, 0.02], color: "colmillos", espejo: true }],
  paleta: { pelo: 0x6a5a5e, cabeza: 0x6a5a5e, pies: 0x5a4a4e, hocico: 0x9a6a6a, nariz: 0x3a2a2a, mandibula: 0x8a6a6a, ojo: 0x2a1a10, parpado: 0x6a5a5e, colmillos: 0xeee4cc, ...COMUN },
  movimiento: mov(AGUA, [1, supuesto("nuestro")], ["de día en el agua: no nada, anda y salta por el fondo; de noche sale a pastar por sendas fijas", real(HIP_W)], ["sale de noche y pace hierba corta con los labios, hasta 40 kg; vuelve al agua al alba", real(HIP_W)]),
  medidas: [
    med("ojos, orejas y narinas en lo alto de la cabeza: respira y mira con el cuerpo bajo el agua", real(HIP_W)),
    med("caninos de hasta 50 cm que se afilan entre sí; abre la boca casi 180°", real(HIP_W)),
    med("piel sin pelo que suda un líquido rojizo que la protege del sol («sudor de sangre»)", real(HIP_W)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── León ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const LEON_W = W("Lion");
const leon = cuadrupedo({
  id: "leon", nombre: "León", latin: "Panthera leo", donde: "los kopjes y la sabana del Serengeti",
  largo: dato(1.95, real(`${LEON_W}: los machos, 184–208 cm de cabeza y cuerpo, cola de 60–100 cm, ~1,2 m a la cruz`)),
  cabeza: { craneo: { l: 0.13, w: 0.13, h: 0.12 }, hocico: { l: 0.05, w: 0.09, h: 0.07 }, mandibula: { l: 0.13, w: 0.08, h: 0.035 }, ojo: 0.018, ojoEn: [0.88, 0.22, 0.7], orejas: { tam: [0.035, 0.03, 0.012] } },
  cuello: { l: 0.13, w: 0.13, h: 0.14 }, cuelloAlza: 0.3,
  toracica: { l: 0.32, w: 0.19, h: 0.24 }, lumbar: { l: 0.24, w: 0.16, h: 0.2 }, pelvis: { l: 0.12, w: 0.16, h: 0.19 },
  cola: [...[0, 1, 2, 3].map(() => ({ l: 0.11, w: 0.04, h: 0.04 })), { l: 0.05, w: 0.06, h: 0.06 }],
  delanteras: [0.11, 0.14, 0.13, 0.09], traseras: [0.15, 0.17, 0.15], grosorPata: 0.05, plantigrado: false, colaReposo: -0.5,
  adornos: [
    { id: "melena", padre: "cuello", en: [0, 0, 0.08], tam: [0.24, 0.26, 0.16], color: "melena" },
    { id: "melena-pecho", padre: "columna-0", en: [0, -0.06, 0.15], tam: [0.17, 0.18, 0.06], color: "melena" },
  ],
  paleta: { pelo: 0xc89a5a, cabeza: 0xc89a5a, pies: 0xb88a4a, hocico: 0xe0c8a0, nariz: 0x6a3a2a, mandibula: 0xd8b888, ojo: 0x2a1a08, parpado: 0xa07a40, melena: 0x6a4224, ...COMUN },
  movimiento: mov(CAZA, [1.1, supuesto("nuestro")], ["digitígrado: anda sobre los dedos; acecha agachado y corre a ~60 km/h en un sprint corto", real(LEON_W)], ["caza en grupo ñus, cebras y búfalos; sujeta con las garras y muerde la garganta", real(LEON_W)], { carrera: "galope" }),
  medidas: [
    med("la melena de los machos, más oscura con la edad", real(LEON_W)),
    med("la borla negra en la punta de la cola", real(LEON_W)),
    med("pardo leonado; los cachorros, con manchas", real(LEON_W)),
    med("digitígrado, con garras retráctiles", real(W("Digitigrade"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Hiena manchada ───────────────────────────────────────────────────────────────────────────────────────────────────
const HIE_W = W("Spotted_hyena");
const hiena = cuadrupedo({
  id: "hiena-manchada", nombre: "Hiena manchada", latin: "Crocuta crocuta", donde: "la sabana del Serengeti (sus madrigueras comunales)",
  largo: dato(1.3, real(`${HIE_W}: 95–166 cm de cabeza y cuerpo, 70–92 cm a la cruz; las hembras, mayores que los machos`)),
  cabeza: { craneo: { l: 0.14, w: 0.13, h: 0.12 }, hocico: { l: 0.07, w: 0.08, h: 0.07 }, mandibula: { l: 0.16, w: 0.08, h: 0.04 }, ojo: 0.02, ojoEn: [0.88, 0.25, 0.65], orejas: { tam: [0.045, 0.045, 0.012] } },
  cuello: { l: 0.16, w: 0.13, h: 0.15 }, cuelloAlza: 0.25,
  toracica: { l: 0.32, w: 0.19, h: 0.26 }, lumbar: { l: 0.22, w: 0.15, h: 0.2 }, pelvis: { l: 0.1, w: 0.14, h: 0.16 },
  cola: [{ l: 0.12, w: 0.04, h: 0.04 }, { l: 0.08, w: 0.06, h: 0.05 }],
  delanteras: [0.13, 0.16, 0.15, 0.09], traseras: [0.13, 0.13, 0.12], grosorPata: 0.045, plantigrado: false, colaReposo: -0.6,
  adornos: [...manchas("mancha", "columna-0", 10, 0.19, 0.26, 0.32, "manchas", 0.03), ...manchas("mancha-lomo", "columna-1", 6, 0.15, 0.2, 0.22, "manchas", 0.03), { id: "crin", padre: "cuello", en: [0, 0.08, 0.06], tam: [0.02, 0.03, 0.14], color: "manchas" }],
  paleta: { pelo: 0xb09a74, cabeza: 0xb09a74, pies: 0x8a7458, hocico: 0x3a2e26, nariz: 0x1a1412, mandibula: 0xa08a66, ojo: 0x2a1a10, parpado: 0x6a5440, manchas: 0x3a2e26, ...COMUN },
  movimiento: mov(CAZA, [1.3, supuesto("nuestro")], ["las patas de delante más largas que las de atrás: el lomo cae hacia la grupa; trota horas y corre a 60 km/h", real(HIE_W)], ["caza en clan ñus y cebras (la mayor parte de lo que come) y roba presas; tritura los huesos", real(HIE_W)], { carrera: "galope" }),
  medidas: [
    med("manchas oscuras sobre pardo arena; el lomo caído", real(HIE_W)),
    med("las hembras mandan en el clan y son mayores", real(HIE_W)),
    med("mandíbulas que rompen huesos de jirafa", real(HIE_W)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Guepardo ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const GUE_W = W("Cheetah");
const guepardo = cuadrupedo({
  id: "guepardo", nombre: "Guepardo", latin: "Acinonyx jubatus", donde: "las llanuras de hierba corta del Serengeti",
  largo: dato(1.25, real(`${GUE_W}: 1,1–1,5 m de cabeza y cuerpo, cola de 60–80 cm, 67–94 cm a la cruz`)),
  cabeza: { craneo: { l: 0.1, w: 0.1, h: 0.09 }, hocico: { l: 0.035, w: 0.06, h: 0.05 }, mandibula: { l: 0.1, w: 0.055, h: 0.025 }, ojo: 0.022, ojoEn: [0.85, 0.25, 0.75], orejas: { tam: [0.03, 0.028, 0.01] } },
  cuello: { l: 0.14, w: 0.08, h: 0.09 }, cuelloAlza: 0.3,
  toracica: { l: 0.32, w: 0.14, h: 0.22 }, lumbar: { l: 0.25, w: 0.11, h: 0.15 }, pelvis: { l: 0.12, w: 0.12, h: 0.15 },
  cola: [0, 1, 2, 3, 4].map(() => ({ l: 0.11, w: 0.035, h: 0.035 })),
  delanteras: [0.13, 0.17, 0.17, 0.1], traseras: [0.18, 0.2, 0.17], grosorPata: 0.03, plantigrado: false, colaReposo: -0.4,
  adornos: [
    ...manchas("mancha", "columna-0", 12, 0.14, 0.22, 0.32, "manchas", 0.02),
    ...manchas("mancha-lomo", "columna-1", 8, 0.11, 0.15, 0.25, "manchas", 0.02),
    { id: "lagrima", padre: "craneo", en: [0.04, -0.01, 0.06], tam: [0.004, 0.05, 0.012], color: "manchas", espejo: true },
    ...bandas("anillo", "cola-4", 3, 0, -0.11, 0.04, 0.04, "manchas"),
  ],
  paleta: { pelo: 0xd8b070, cabeza: 0xd8b070, pies: 0xd0a868, hocico: 0xe8d8b8, nariz: 0x1a1412, mandibula: 0xe8d8b8, ojo: 0x2a1a08, parpado: 0x2a2018, manchas: 0x1a1412, ...COMUN },
  movimiento: mov(CAZA, [1.4, supuesto("nuestro")], ["el animal de tierra más rápido: 93–104 km/h en carreras de unos 20 s; la columna se dobla y estira en cada zancada", real(GUE_W)], ["caza de día gacelas de Thomson: las persigue, las zancadillea y muerde la garganta", real(GUE_W)], { carrera: "galope" }),
  medidas: [
    med("manchas negras macizas (no rosetas) sobre leonado; las «lágrimas» negras del ojo a la boca", real(GUE_W)),
    med("cola con anillos negros al final y la punta blanca", real(GUE_W)),
    med("garras poco retráctiles, como clavos de una zapatilla", real(GUE_W)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Cocodrilo del Nilo ───────────────────────────────────────────────────────────────────────────────────────────────
const COC_W = W("Nile_crocodile");
const cocodrilo = cuadrupedo({
  id: "cocodrilo-nilo", nombre: "Cocodrilo del Nilo", latin: "Crocodylus niloticus", donde: "los ríos Mara y Grumeti del Serengeti",
  largo: dato(2.2, real(`${COC_W}: los machos adultos, 3,5–5 m de largo total (la mitad, la cola); 225–750 kg`)),
  cabeza: { craneo: { l: 0.12, w: 0.14, h: 0.07 }, hocico: { l: 0.22, w: 0.1, h: 0.05 }, mandibula: { l: 0.33, w: 0.1, h: 0.03 }, ojo: 0.02, ojoEn: [0.9, 0.95, 0.3] },
  cuello: { l: 0.1, w: 0.17, h: 0.09 }, cuelloAlza: 0,
  toracica: { l: 0.3, w: 0.26, h: 0.12 }, lumbar: { l: 0.22, w: 0.24, h: 0.11 }, pelvis: { l: 0.1, w: 0.2, h: 0.1 },
  cola: [0.2, 0.19, 0.18, 0.17, 0.16, 0.14].map((l, i) => ({ l, w: 0.16 - i * 0.022, h: 0.1 - i * 0.01 })),
  delanteras: [0.03, 0.07, 0.07, 0.05], traseras: [0.08, 0.08, 0.07], grosorPata: 0.045, plantigrado: true, colaReposo: -0.1,
  adornos: [
    ...bandas("escudo", "columna-0", 5, -0.14, 0.14, 0.14, 0.02, "escudos", 0.065),
    ...bandas("escudo-l", "columna-1", 4, 0, -0.21, 0.12, 0.02, "escudos", 0.06),
    { id: "dientes", padre: "hocico", en: [0, -0.03, 0], tam: [0.105, 0.012, 0.2], color: "dientes" },
  ],
  paleta: { pelo: 0x5a5a3a, cabeza: 0x5a5a3a, pies: 0x4a4a30, hocico: 0x5a5a3a, nariz: 0x2a2a1a, mandibula: 0xb8b090, ojo: 0x2a2a10, parpado: 0x4a4a30, escudos: 0x3a3a26, dientes: 0xe8e0c8, ...COMUN },
  movimiento: mov(AGUA, [0.8, supuesto("nuestro")], ["nada ondulando la cola, con solo los ojos y las narinas fuera; en tierra anda erguido sobre las patas («high walk») o se arrastra", real(COC_W)], ["acecha en el vado a los ñus y las cebras que cruzan: los agarra del hocico, los ahoga y los despedaza girando sobre sí («giro de la muerte»)", real(COC_W)]),
  medidas: [
    med("escudos óseos (osteodermos) en filas por el lomo", real(COC_W)),
    med("ojos, narinas y oídos en lo alto de la cabeza; una membrana transparente protege el ojo bajo el agua", real(COC_W)),
    med("64–68 dientes; los de abajo se ven con la boca cerrada", real(COC_W)),
    med("patas cortas a los lados; cola larga y aplanada para nadar", real(COC_W)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

/** K7: las once de la sabana, en la librería (sus conductas: conductas-sabana.ts). */
export const FAUNA_SABANA_MORF: readonly Morfologia[] = [nu, cebra, gacela, elefante, jirafa, bufalo, hipopotamo, leon, hiena, guepardo, cocodrilo];
