import { cuadrupedo, type CuadrupedoSpec } from "./vertebrado";
import { aveS3 } from "./santuario3-aves";
import { dato, real, supuesto, type Fuente, type Medida, type Morfologia } from "./tipos";

/**
 * LOS ANIMALES EXPLOTADOS QUE SON MAESTROS DEL SANTUARIO 1 (D81; Berón 2026-12-11 08:10: «se supone que necesitamos los
 * reemplazos a los insectomaestros en cada sanctuary, en el 1 la gallina es solo uno de ellos… Investiga los animales
 * explotados para carne, piel y experimentos y se toma uno de cada para hacer de maestro de sanctuary1 con sus hechizos
 * y capacidad para adquirir forma humana»; docs/design/maestros-s1.md). Su cuerpo real, por huesos, del tamaño de un
 * animal real (L): su tamaño gigante y su forma humana los pone `sanctuary-one/data/maestros.ts`. La gallina y el cerdo
 * ya estaban (`cerdo.ts`); el zorro ártico es el de la tundra (`santuario1-mas.ts`).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
const PROP = supuesto("nuestro, de fotos y esqueletos de museo: largos relativos de cráneo, columna y extremidades");
const BLOQUES = supuesto("Cold Sanctuary, Assets/Scripts/Avatar/CubeCreature.cs: la columna en bloques, cada uno de varias vértebras");
const COMUN = { boca: 0x3a2a2a, lengua: 0xb86070, brillo: 0xffffff, ojo: 0x1a120c } as const;
const CUADRUPEDO_GESTOS = ["andar", "correr", "comer", "alerta", "calma"] as const;

/**
 * Las medidas de este archivo están escritas en METROS (de fotos y esqueletos, para leerlas mejor); la librería las quiere
 * en largos del animal (L): `enLargos` las divide por L (y en las aves, por el largo de sus bloques, para que su cuerpo
 * mida 0,8 L como la gallina). No toca ángulos, colores, frecuencias ni textos.
 */
const NO_ESCALAR = new Set(["largo", "envergadura", "paso", "aleteo", "amp", "paleta", "cuelloAlza", "colaReposo", "ojoEn", "reposo", "rango", "gestos", "marcha", "come", "medidas", "abanico", "id", "padre", "color", "espejo", "rol", "nombre", "latin", "donde", "punta", "formaCola", "plantigrado", "saltadora", "palmeados", "pamprodactilo"]);
function escalar<T>(v: T, k: number): T {
  if (typeof v === "number") return (v * k) as T;
  if (Array.isArray(v)) return v.map((x) => escalar(x, k)) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([key, x]) => [key, NO_ESCALAR.has(key) ? x : escalar(x, k)])) as T;
  return v;
}
const enLargos = <T extends { largo: { valor: number } }>(b: T): T => escalar(b, 1 / b.largo.valor);
type AveIn = Parameters<typeof aveS3>[0];
const aveEnLargos = (a: AveIn): AveIn => {
  const bloques = a.craneo.l + a.pico.l + a.cuello.reduce((s, c) => s + c.l, 0) + a.toracica.l + a.lumbar.l + a.pelvis.l + a.cola.l;
  return escalar(a, 0.8 / bloques);
};

type Base = Omit<CuadrupedoSpec, "movimiento" | "medidas"> & {
  readonly paso: number;
  readonly marcha: readonly [string, Fuente];
  readonly come: readonly [string, Fuente];
  readonly medidas: readonly Medida[];
};
/** Un mamífero del 1 con sus medidas, su marcha y lo que come, y las dos medidas comunes (bloques y proporciones). */
const mamifero = (b: Base): Morfologia => {
  const { paso, marcha, come, medidas, ...sp } = enLargos(b);
  return {
    ...cuadrupedo({
      ...sp,
      movimiento: { gestos: [...CUADRUPEDO_GESTOS], pasoHz: dato(paso, supuesto("nuestro: al paso")), marcha: dato(marcha[0], marcha[1]), come: dato(come[0], come[1]) },
      medidas: [...medidas, med("columna en bloques; cara de cubos", BLOQUES), med("proporciones del cuerpo", PROP)],
    }),
    santuario: 1,
  };
};
const UNGULADO = real(`${W("Ungulate")}: andan de puntillas sobre las pezuñas; los bóvidos, sobre dos dedos (III y IV)`);
const pezunas = { alto: 0.05, ancho: 0.09 };

// ── Vaca (Bos taurus) ──────────────────────────────────────────────────────────────────────────────────────────────
export const VACA = mamifero({
  id: "vaca", nombre: "Vaca", latin: "Bos taurus", donde: "pradera",
  largo: dato(2.4, real(`${W("Cattle")}: una vaca adulta mide 1,8–2,5 m de cabeza y cuerpo y pesa 500–800 kg (Holstein)`)),
  cabeza: { craneo: { l: 0.22, w: 0.2, h: 0.2 }, hocico: { l: 0.2, w: 0.16, h: 0.14 }, mandibula: { l: 0.36, w: 0.13, h: 0.06 }, ojo: 0.03, ojoEn: [0.98, 0.32, 0.4], orejas: { tam: [0.05, 0.12, 0.02] } },
  cuello: { l: 0.32, w: 0.28, h: 0.36 }, cuelloAlza: 0.2,
  toracica: { l: 0.62, w: 0.52, h: 0.62 }, lumbar: { l: 0.48, w: 0.5, h: 0.56 }, pelvis: { l: 0.32, w: 0.5, h: 0.5 },
  cola: [{ l: 0.3, w: 0.06, h: 0.06 }, { l: 0.3, w: 0.04, h: 0.04 }, { l: 0.25, w: 0.03, h: 0.03 }], colaReposo: 1.35,
  delanteras: [0.3, 0.3, 0.34, 0.24], traseras: [0.4, 0.42, 0.42], grosorPata: 0.09, plantigrado: false, pezunas,
  adornos: [
    { id: "cuerno", padre: "craneo", en: [0.1, 0.09, 0.05], tam: [0.12, 0.04, 0.04], color: "cuernos", espejo: true },
    { id: "mancha-lomo", padre: "columna-0", en: [0.1, 0.18, 0.05], tam: [0.36, 0.3, 0.4], color: "manchas", espejo: true },
    { id: "mancha-cadera", padre: "columna-1", en: [-0.2, 0.12, -0.1], tam: [0.14, 0.32, 0.3], color: "manchas" },
    { id: "ubre", padre: "pelvis", en: [0, -0.3, 0.05], tam: [0.24, 0.16, 0.24], color: "nariz" },
    { id: "borla", padre: "cola-2", en: [0, 0, -0.16], tam: [0.07, 0.07, 0.14], color: "manchas" },
  ],
  paleta: { pelo: 0xf4f2ec, cabeza: 0xf4f2ec, pies: 0xf0ece4, hocico: 0xe8b0a8, nariz: 0xe8a0a0, mandibula: 0xf0ece4, parpado: 0xe8e4dc, pezunas: 0x3a3430, manchas: 0x1a1816, cuernos: 0xe8dcc0, ...COMUN },
  paso: 1.2,
  marcha: ["anda despacio sobre sus pezuñas hendidas; trota y galopa poco", UNGULADO],
  come: ["pasta hierba y la rumia: la regurgita y la mastica de nuevo hasta 8 horas al día en sus cuatro compartimentos del estómago", real(`${W("Cattle")}; ${W("Rumen")}`)],
  medidas: [
    med("pelaje blanco con manchas negras de la Holstein, la raza lechera más extendida", real(W("Holstein_Friesian_cattle"))),
    med("la ubre con cuatro pezones; los cuernos cortos (muchas granjas los queman al ternero)", real(`${W("Cattle")}; ${W("Disbudding")}`)),
    med("viven unos 20 años; en las granjas lecheras las matan a los 4–6 años y en las de carne a los 1,5–2", real(`${W("Cattle")}; ${W("Dairy_cattle")}`)),
  ],
});

// ── Oveja (Ovis aries) ─────────────────────────────────────────────────────────────────────────────────────────────
export const OVEJA = mamifero({
  id: "oveja", nombre: "Oveja", latin: "Ovis aries", donde: "pradera",
  largo: dato(1.3, real(`${W("Sheep")}: 1,2–1,8 m de cabeza y cuerpo; 45–100 kg`)),
  cabeza: { craneo: { l: 0.13, w: 0.12, h: 0.13 }, hocico: { l: 0.1, w: 0.08, h: 0.08 }, mandibula: { l: 0.2, w: 0.07, h: 0.035 }, ojo: 0.022, ojoEn: [0.98, 0.3, 0.45], orejas: { tam: [0.03, 0.09, 0.012] } },
  cuello: { l: 0.16, w: 0.16, h: 0.2 }, cuelloAlza: 0.35,
  toracica: { l: 0.36, w: 0.4, h: 0.42 }, lumbar: { l: 0.28, w: 0.4, h: 0.4 }, pelvis: { l: 0.18, w: 0.38, h: 0.38 },
  cola: [{ l: 0.08, w: 0.08, h: 0.06 }], colaReposo: 1.3,
  delanteras: [0.16, 0.16, 0.2, 0.14], traseras: [0.2, 0.24, 0.24], grosorPata: 0.04, plantigrado: false, pezunas: { alto: 0.03, ancho: 0.05 },
  adornos: [
    { id: "vellon", padre: "columna-0", en: [0, 0.04, 0], tam: [0.48, 0.5, 0.44], color: "lana" },
    { id: "vellon-2", padre: "columna-1", en: [0, 0.02, -0.14], tam: [0.48, 0.48, 0.36], color: "lana" },
    { id: "copete", padre: "craneo", en: [0, 0.07, 0.02], tam: [0.12, 0.05, 0.1], color: "lana" },
  ],
  paleta: { pelo: 0xe8e2d4, cabeza: 0x3a302a, pies: 0x3a302a, hocico: 0x3a302a, nariz: 0x2a2220, mandibula: 0x3a302a, parpado: 0x3a302a, pezunas: 0x2a2420, lana: 0xf2ecdc, ...COMUN },
  paso: 1.6,
  marcha: ["anda en fila con su rebaño y salta de lado (el brinco de los corderos al jugar)", real(W("Sheep_behaviour"))],
  come: ["pasta hierba corta y la rumia", real(W("Sheep"))],
  medidas: [
    med("la lana crece sin parar en las razas seleccionadas (la merina); el vellón se esquila una vez al año", real(`${W("Merino")}; ${W("Sheep_shearing")}`)),
    med("cara y patas negras de la Suffolk, una raza de carne", real(W("Suffolk_sheep"))),
    med("reconoce al menos 50 caras de otras ovejas y las recuerda dos años", real("Kendrick et al. 2001, «Sheep don't forget a face», Nature 414: 165")),
  ],
});

// ── Cabra (Capra hircus) ───────────────────────────────────────────────────────────────────────────────────────────
export const CABRA = mamifero({
  id: "cabra", nombre: "Cabra", latin: "Capra hircus", donde: "riscos y pradera",
  largo: dato(1.2, real(`${W("Goat")}: 1–1,5 m; 25–80 kg`)),
  cabeza: { craneo: { l: 0.13, w: 0.11, h: 0.12 }, hocico: { l: 0.11, w: 0.07, h: 0.07 }, mandibula: { l: 0.2, w: 0.06, h: 0.03 }, ojo: 0.022, ojoEn: [0.98, 0.32, 0.45], orejas: { tam: [0.03, 0.1, 0.012] } },
  cuello: { l: 0.18, w: 0.12, h: 0.15 }, cuelloAlza: 0.5,
  toracica: { l: 0.32, w: 0.28, h: 0.34 }, lumbar: { l: 0.26, w: 0.26, h: 0.3 }, pelvis: { l: 0.16, w: 0.26, h: 0.28 },
  cola: [{ l: 0.08, w: 0.04, h: 0.03 }], colaReposo: -0.6,
  delanteras: [0.16, 0.17, 0.2, 0.14], traseras: [0.22, 0.24, 0.24], grosorPata: 0.035, plantigrado: false, pezunas: { alto: 0.028, ancho: 0.045 },
  adornos: [
    { id: "cuerno", padre: "craneo", en: [0.035, 0.09, -0.01], tam: [0.025, 0.16, 0.03], color: "cuernos", espejo: true },
    { id: "perilla", padre: "mandibula", en: [0, -0.05, 0.12], tam: [0.03, 0.09, 0.03], color: "pelo" },
  ],
  paleta: { pelo: 0x8a5a34, cabeza: 0x8a5a34, pies: 0x4a3220, hocico: 0x6a4428, nariz: 0x2a2220, mandibula: 0x6a4428, parpado: 0x6a4428, pezunas: 0x2a2420, cuernos: 0x6a6050, ...COMUN },
  paso: 1.8,
  marcha: ["trepa por riscos casi verticales y sube a los árboles (las del argán, en Marruecos), con pezuñas de almohadilla blanda", real(`${W("Goat")}; ${W("Argania")}`)],
  come: ["ramonea: hojas, brotes y cortezas antes que hierba", real(W("Goat"))],
  medidas: [
    med("la pupila horizontal y rectangular", real(`${W("Goat")}; Banks et al. 2015, Science Advances 1: e1500391`)),
    med("cuernos hacia atrás y la perilla", real(W("Goat"))),
  ],
});

// ── Conejo (Oryctolagus cuniculus) ─────────────────────────────────────────────────────────────────────────────────
const garras = (padre: string, l: number, g: number) => [{ id: `una-${padre}`, padre: `${padre}-{l}`, en: [0, -l, g] as const, tam: [g * 1.6, g * 0.6, g * 1.4] as const, color: "garras", espejo: true }];
export const CONEJO = mamifero({
  id: "conejo", nombre: "Conejo", latin: "Oryctolagus cuniculus", donde: "pradera y madrigueras",
  largo: dato(0.4, real(`${W("European_rabbit")}: 34–50 cm; 1,2–2,5 kg`)),
  cabeza: { craneo: { l: 0.08, w: 0.07, h: 0.07 }, hocico: { l: 0.03, w: 0.045, h: 0.04 }, mandibula: { l: 0.06, w: 0.03, h: 0.016 }, ojo: 0.022, ojoEn: [0.96, 0.3, 0.55], orejas: { tam: [0.025, 0.085, 0.01] } },
  cuello: { l: 0.04, w: 0.06, h: 0.07 }, cuelloAlza: 0.6,
  toracica: { l: 0.15, w: 0.12, h: 0.13 }, lumbar: { l: 0.15, w: 0.12, h: 0.13 }, pelvis: { l: 0.07, w: 0.13, h: 0.13 },
  cola: [{ l: 0.05, w: 0.05, h: 0.05 }],
  delanteras: [0.045, 0.05, 0.06, 0.03], traseras: [0.09, 0.1, 0.13], grosorPata: 0.02, plantigrado: false, saltadora: true,
  adornos: [
    { id: "oreja-dentro", padre: "oreja-{l}", en: [0, 0.042, 0.005], tam: [0.015, 0.06, 0.002], color: "dentro", espejo: true },
    { id: "incisivos", padre: "hocico", en: [0, -0.02, 0.03], tam: [0.01, 0.009, 0.004], color: "dientes" },
    { id: "bigote", padre: "hocico", en: [0.026, -0.004, 0.022], tam: [0.026, 0.0015, 0.0015], color: "bigotes", espejo: true },
    ...garras("mano", 0.03, 0.006), ...garras("pie", 0.13, 0.007),
  ],
  paleta: { pelo: 0xf6f4f0, cabeza: 0xf6f4f0, pies: 0xf0ece4, hocico: 0xf2eee8, nariz: 0xd89a9a, mandibula: 0xf2eee8, parpado: 0xf0e0e0, dentro: 0xf0c8c8, dientes: 0xfaf6ea, bigotes: 0xbbbbbb, garras: 0x9a8a7a, ...COMUN, ojo: 0xb02030 },
  paso: 2.5,
  marcha: ["salta con las traseras juntas; feliz, da brincos girando en el aire («binky»)", real(`${W("Rabbit")}; ${W("European_rabbit")}`)],
  come: ["hierba y hojas; se come sus cecotrofos para digerirlas dos veces", real(`${W("Rabbit")}; ${W("Cecotrope")}`)],
  medidas: [
    med("el conejo blanco de ojos rojos (albino, Nueva Zelanda) es el de los laboratorios, la carne y la piel", real(`${W("New_Zealand_rabbit")}; ${W("Draize_test")}`)),
    med("viven 8–12 años en una casa; en las granjas de carne los matan a las 10–12 semanas", real(W("Rabbit"))),
  ],
});

// ── Visón americano (Neogale vison) ────────────────────────────────────────────────────────────────────────────────
export const VISON = mamifero({
  id: "vison", nombre: "Visón", latin: "Neogale vison", donde: "orillas de ríos y lagos",
  largo: dato(0.45, real(`${W("American_mink")}: 34–45 cm de cabeza y cuerpo, cola de 15–23 cm; 0,5–1,5 kg`)),
  cabeza: { craneo: { l: 0.06, w: 0.05, h: 0.04 }, hocico: { l: 0.025, w: 0.03, h: 0.025 }, mandibula: { l: 0.06, w: 0.025, h: 0.012 }, ojo: 0.01, ojoEn: [0.96, 0.3, 0.6], orejas: { tam: [0.016, 0.014, 0.006] } },
  cuello: { l: 0.06, w: 0.045, h: 0.045 }, cuelloAlza: 0.15,
  toracica: { l: 0.13, w: 0.06, h: 0.065 }, lumbar: { l: 0.14, w: 0.06, h: 0.065 }, pelvis: { l: 0.07, w: 0.06, h: 0.06 },
  cola: [{ l: 0.07, w: 0.035, h: 0.035 }, { l: 0.07, w: 0.03, h: 0.03 }, { l: 0.05, w: 0.025, h: 0.025 }], colaReposo: 0.25,
  delanteras: [0.03, 0.03, 0.035, 0.02], traseras: [0.04, 0.04, 0.035], grosorPata: 0.014, plantigrado: true,
  adornos: [{ id: "barbilla", padre: "mandibula", en: [0, -0.007, 0.04], tam: [0.02, 0.004, 0.018], color: "blanco" }],
  paleta: { pelo: 0x2e1c12, cabeza: 0x2e1c12, pies: 0x22140c, hocico: 0x2e1c12, nariz: 0x1a1210, mandibula: 0x2e1c12, parpado: 0x2e1c12, blanco: 0xf0ece4, ...COMUN },
  paso: 2.4,
  marcha: ["corre a saltos arqueando el lomo; nada y bucea bien (semiacuático), con los pies algo palmeados", real(W("American_mink"))],
  come: ["caza peces, cangrejos de río, ranas y pequeños mamíferos en la orilla", real(W("American_mink"))],
  medidas: [
    med("el animal más criado por su piel: en las granjas, en jaulas de alambre sin agua donde nadar", real(`${W("Fur_farming")}; Mason et al. 2001, «Frustrated mink», Nature 410: 35`)),
    med("pelaje pardo oscuro casi negro con una mancha blanca en la barbilla", real(W("American_mink"))),
  ],
});

// ── Ratón (Mus musculus) ───────────────────────────────────────────────────────────────────────────────────────────
const roedor = (id: string, nombre: string, latin: string, L: number, fuente: string, color: { pelo: number; cola: number; ojo?: number }, cola: number, mas: { paso: number; come: readonly [string, Fuente]; marcha: readonly [string, Fuente]; medidas: readonly Medida[] }): Morfologia =>
  mamifero({
    id, nombre, latin, donde: "laboratorios y casas",
    largo: dato(L, real(fuente)),
    cabeza: { craneo: { l: L * 0.2, w: L * 0.15, h: L * 0.13 }, hocico: { l: L * 0.1, w: L * 0.08, h: L * 0.07 }, mandibula: { l: L * 0.22, w: L * 0.06, h: L * 0.03 }, ojo: L * 0.05, ojoEn: [0.96, 0.32, 0.55], orejas: { tam: [L * 0.1, L * 0.11, L * 0.01] } },
    cuello: { l: L * 0.08, w: L * 0.14, h: L * 0.14 }, cuelloAlza: 0.2,
    toracica: { l: L * 0.3, w: L * 0.22, h: L * 0.2 }, lumbar: { l: L * 0.3, w: L * 0.24, h: L * 0.21 }, pelvis: { l: L * 0.15, w: L * 0.22, h: L * 0.2 },
    cola: [0, 1, 2, 3].map((i) => ({ l: (L * cola) / 4, w: L * (0.05 - i * 0.01), h: L * (0.05 - i * 0.01) })), colaReposo: 0.15,
    delanteras: [L * 0.08, L * 0.08, L * 0.08, L * 0.05], traseras: [L * 0.11, L * 0.12, L * 0.12], grosorPata: L * 0.035, plantigrado: true,
    adornos: [
      { id: "incisivos", padre: "hocico", en: [0, -L * 0.04, L * 0.09], tam: [L * 0.03, L * 0.03, L * 0.01], color: "dientes" },
      { id: "bigote", padre: "hocico", en: [L * 0.06, 0, L * 0.06], tam: [L * 0.14, L * 0.004, L * 0.004], color: "bigotes", espejo: true },
    ],
    paleta: { pelo: color.pelo, cabeza: color.pelo, pies: 0xf0b8b8, hocico: color.pelo, nariz: 0xf0a0a8, mandibula: color.pelo, parpado: color.pelo, dientes: 0xf0d070, bigotes: 0xdddddd, cola: color.cola, ...COMUN, ojo: color.ojo ?? 0xb02030 },
    paso: mas.paso, marcha: mas.marcha, come: mas.come, medidas: mas.medidas,
  });

export const RATON = roedor("raton", "Ratón", "Mus musculus", 0.09, `${W("House_mouse")}: 7,5–10 cm de cabeza y cuerpo, cola de 5–10 cm; 10–25 g`, { pelo: 0xf4f2ee, cola: 0xf0c0c0 }, 0.95, {
  paso: 6,
  marcha: ["corre a pasitos rápidos, trepa y salta; explora pegado a las paredes (tigmotaxis)", real(W("House_mouse"))],
  come: ["semillas y granos, y lo que encuentre", real(W("House_mouse"))],
  medidas: [
    med("el ratón blanco de laboratorio (la línea albina BALB/c) es la mitad de los animales usados en experimentos en la UE", real(`${W("Laboratory_mouse")}; Comisión Europea, estadísticas de animales usados con fines científicos 2022, https://www.understandinganimalresearch.org.uk/news/eu-wide-animal-research-statistics-2022`)),
    med("los machos cantan a las hembras en ultrasonidos, con sílabas y frases", real("Holy y Guo 2005, «Ultrasonic songs of male mice», PLoS Biology 3: e386")),
  ],
});
export const RATA = roedor("rata", "Rata", "Rattus norvegicus", 0.24, `${W("Brown_rat")}: 20–28 cm de cabeza y cuerpo, cola algo más corta; 250–500 g`, { pelo: 0xf4f2ee, cola: 0xf0c0c0 }, 0.85, {
  paso: 4,
  marcha: ["corre, trepa y nada; se yergue sobre las traseras para oler el aire", real(W("Brown_rat"))],
  come: ["omnívora: granos, frutas, insectos y lo que encuentre", real(W("Brown_rat"))],
  medidas: [
    med("la rata blanca (Wistar, Sprague-Dawley) es la segunda especie más usada en experimentos", real(`${W("Laboratory_rat")}; ${W("Wistar_rat")}`)),
    med("ríe con chillidos de 50 kHz cuando le hacen cosquillas y busca la mano que se las hace", real("Panksepp y Burgdorf 2003, «Laughing rats and the evolutionary antecedents of human joy?», Physiology & Behavior 79: 533")),
    med("libera a una compañera encerrada aunque tenga chocolate al lado, y lo comparte", real("Ben-Ami Bartal, Decety y Mason 2011, «Empathy and pro-social behavior in rats», Science 334: 1427")),
  ],
});
export const COBAYA = mamifero({
  id: "cobaya", nombre: "Cobaya", latin: "Cavia porcellus", donde: "laboratorios y casas",
  largo: dato(0.25, real(`${W("Guinea_pig")}: 20–25 cm; 0,7–1,2 kg`)),
  cabeza: { craneo: { l: 0.06, w: 0.06, h: 0.055 }, hocico: { l: 0.02, w: 0.04, h: 0.035 }, mandibula: { l: 0.05, w: 0.025, h: 0.012 }, ojo: 0.014, ojoEn: [0.98, 0.3, 0.5], orejas: { tam: [0.02, 0.016, 0.006] } },
  cuello: { l: 0.02, w: 0.07, h: 0.07 }, cuelloAlza: 0.1,
  toracica: { l: 0.08, w: 0.1, h: 0.09 }, lumbar: { l: 0.08, w: 0.11, h: 0.1 }, pelvis: { l: 0.05, w: 0.1, h: 0.09 },
  cola: [{ l: 0.005, w: 0.01, h: 0.01 }],
  delanteras: [0.02, 0.02, 0.02, 0.012], traseras: [0.025, 0.025, 0.025], grosorPata: 0.012, plantigrado: true,
  adornos: [{ id: "mancha", padre: "columna-0", en: [0.03, 0.02, 0], tam: [0.06, 0.08, 0.08], color: "manchas" }, { id: "mancha-cara", padre: "craneo", en: [0.02, 0.005, 0.03], tam: [0.03, 0.05, 0.05], color: "manchas" }],
  paleta: { pelo: 0xf2ece0, cabeza: 0xf2ece0, pies: 0xe8c0b0, hocico: 0xf2ece0, nariz: 0xd89a9a, mandibula: 0xf2ece0, parpado: 0xf2ece0, manchas: 0xc06a2a, ...COMUN },
  paso: 3,
  marcha: ["corre a pasitos y, contenta, salta en el sitio («popcorning»)", real(W("Guinea_pig"))],
  come: ["hierba y heno; como nosotros, necesita vitamina C de la comida porque no la fabrica", real(`${W("Guinea_pig")}; ${W("Vitamin_C")}`)],
  medidas: [
    med("tan usada en experimentos que «conejillo de Indias» quiere decir «sujeto de pruebas»; la vitamina C y la tuberculosis se estudiaron en ellas", real(W("Guinea_pig"))),
    med("se comunican con silbidos, ronroneos y chirridos", real(W("Guinea_pig"))),
  ],
});

// ── Perro beagle (Canis lupus familiaris) ──────────────────────────────────────────────────────────────────────────
export const BEAGLE = mamifero({
  id: "beagle", nombre: "Beagle", latin: "Canis lupus familiaris", donde: "laboratorios y casas",
  largo: dato(0.7, real(`${W("Beagle")}: 33–41 cm a la cruz; 9–11 kg`)),
  cabeza: { craneo: { l: 0.1, w: 0.09, h: 0.09 }, hocico: { l: 0.08, w: 0.06, h: 0.06 }, mandibula: { l: 0.15, w: 0.05, h: 0.025 }, ojo: 0.022, ojoEn: [0.96, 0.34, 0.55], orejas: { tam: [0.05, 0.12, 0.012] } },
  cuello: { l: 0.08, w: 0.08, h: 0.09 }, cuelloAlza: 0.5,
  toracica: { l: 0.2, w: 0.16, h: 0.2 }, lumbar: { l: 0.18, w: 0.15, h: 0.17 }, pelvis: { l: 0.1, w: 0.15, h: 0.15 },
  cola: [{ l: 0.1, w: 0.03, h: 0.03 }, { l: 0.1, w: 0.025, h: 0.025 }, { l: 0.06, w: 0.02, h: 0.02 }], colaReposo: -0.8,
  delanteras: [0.09, 0.1, 0.11, 0.05], traseras: [0.13, 0.13, 0.1], grosorPata: 0.03, plantigrado: false,
  adornos: [
    { id: "manto", padre: "columna-0", en: [0, 0.08, -0.04], tam: [0.17, 0.06, 0.24], color: "manto" },
    { id: "frente", padre: "craneo", en: [0, 0.03, 0.06], tam: [0.03, 0.06, 0.08], color: "blanco" },
    { id: "punta-cola", padre: "cola-2", en: [0, 0, -0.06], tam: [0.025, 0.025, 0.04], color: "blanco" },
  ],
  paleta: { pelo: 0xb87a3a, cabeza: 0xb87a3a, pies: 0xf2eee6, hocico: 0xf2eee6, nariz: 0x1a1210, mandibula: 0xf2eee6, parpado: 0xb87a3a, manto: 0x1e1a16, blanco: 0xf2eee6, ...COMUN },
  paso: 2.2,
  marcha: ["trota con la nariz pegada al suelo siguiendo un rastro, la cola alta", real(W("Beagle"))],
  come: ["omnívoro (carne, cereales, verduras)", real(W("Dog"))],
  medidas: [
    med("la raza de perro más usada en experimentos (toxicología): dócil, de tamaño mediano y que no muerde", real(`${W("Beagle")}; ${W("Animal_testing")}`)),
    med("tricolor: manto negro, cabeza y flancos canela, pecho, patas y punta de la cola blancos; orejas largas y caídas", real(W("Beagle"))),
    med("uno de los mejores olfatos de los perros: lo usan en los aeropuertos para buscar comida en las maletas", real(W("Beagle"))),
  ],
});

// ── Macaco rhesus (Macaca mulatta) ─────────────────────────────────────────────────────────────────────────────────
export const MACACO = mamifero({
  id: "macaco", nombre: "Macaco rhesus", latin: "Macaca mulatta", donde: "bosques y templos de Asia",
  largo: dato(0.53, real(`${W("Rhesus_macaque")}: 47–53 cm de cabeza y cuerpo, cola de 20–23 cm; 5–8 kg`)),
  cabeza: { craneo: { l: 0.09, w: 0.09, h: 0.09 }, hocico: { l: 0.035, w: 0.05, h: 0.045 }, mandibula: { l: 0.08, w: 0.045, h: 0.025 }, ojo: 0.018, ojoEn: [0.55, 0.3, 0.9], orejas: { tam: [0.025, 0.03, 0.008] } },
  cuello: { l: 0.04, w: 0.07, h: 0.07 }, cuelloAlza: 0.6,
  toracica: { l: 0.16, w: 0.15, h: 0.15 }, lumbar: { l: 0.14, w: 0.13, h: 0.13 }, pelvis: { l: 0.08, w: 0.13, h: 0.12 },
  cola: [{ l: 0.08, w: 0.025, h: 0.025 }, { l: 0.08, w: 0.02, h: 0.02 }, { l: 0.06, w: 0.016, h: 0.016 }], colaReposo: 0.9,
  delanteras: [0.06, 0.14, 0.13, 0.06], traseras: [0.14, 0.14, 0.09], grosorPata: 0.03, plantigrado: true,
  adornos: [{ id: "cara", padre: "craneo", en: [0, -0.005, 0.09], tam: [0.065, 0.06, 0.012], color: "cara" }, { id: "nalgas", padre: "pelvis", en: [0, -0.02, -0.08], tam: [0.09, 0.07, 0.015], color: "cara" }],
  paleta: { pelo: 0x9a7a52, cabeza: 0x9a7a52, pies: 0x6a5038, hocico: 0xd89080, nariz: 0x8a4a40, mandibula: 0xd89080, parpado: 0xc88070, cara: 0xe09080, ...COMUN, ojo: 0x5a3a18 },
  paso: 1.8,
  marcha: ["anda a cuatro patas sobre las palmas y las plantas; trepa y salta entre ramas; se sienta erguido", real(W("Rhesus_macaque"))],
  come: ["omnívoro: frutas, semillas, hojas, insectos", real(W("Rhesus_macaque"))],
  medidas: [
    med("el primate más usado en experimentos (el factor Rh de la sangre se llama así por él; las primeras vacunas de la polio)", real(`${W("Rhesus_macaque")}; ${W("Rh_blood_group_system")}`)),
    med("cara y nalgas rosadas sin pelo; pelaje pardo grisáceo, anaranjado en la cadera", real(W("Rhesus_macaque"))),
    med("se pasan horas acicalándose unos a otros: calma y amistad", real("Dunbar 1991, «Functional significance of social grooming in primates», Folia Primatologica 57: 121")),
  ],
});

// ── Pato (Anas platyrhynchos domesticus) y pavo (Meleagris gallopavo) ───────────────────────────────────────────────
const AVE_GESTOS = ["andar", "correr", "volar", "comer", "alerta", "calma"] as const;
export const PATO: Morfologia = {
  ...aveS3(aveEnLargos({
    id: "pato", nombre: "Pato", latin: "Anas platyrhynchos domesticus", donde: "estanques y orillas",
    largo: [0.6, real(`${W("Domestic_duck")}: el pato de Pekín, la raza de carne más criada, mide unos 60 cm; ${W("American_Pekin")}`)],
    envergadura: [0.9, real(`${W("Mallard")}: 81–98 cm`)],
    craneo: { l: 0.07, w: 0.06, h: 0.065 }, pico: { l: 0.06, w: 0.04, h: 0.02 }, ojo: 0.014,
    cuello: [{ l: 0.08, w: 0.055, h: 0.055 }, { l: 0.07, w: 0.05, h: 0.05 }],
    toracica: { l: 0.22, w: 0.2, h: 0.16 }, lumbar: { l: 0.12, w: 0.18, h: 0.14 }, pelvis: { l: 0.08, w: 0.15, h: 0.12 }, cola: { l: 0.05, w: 0.1, h: 0.04 },
    ala: [0.08, 0.1, 0.07], cuerda: [0.14, 0.14, 0.1], primaria: 0.2, punta: "punta", rectriz: 0.08, formaCola: "redonda",
    patas: [0.08, 0.1, 0.05], grosorPata: 0.02, dedos: { largo: 0.06, garra: 0.008, palmeados: true },
    paleta: { plumas: 0xf6f4ee, vientre: 0xf6f4ee, remeras: 0xeeeae0, rectrices: 0xeeeae0, patas: 0xf0a030, pico: 0xf0b040, cabeza: 0xf6f4ee, mandibula: 0xf0b040, parpado: 0xf6f4ee },
    gestos: [...AVE_GESTOS], paso: [2.4, supuesto("nuestro: anda balanceándose")], aleteo: [6, supuesto("nuestro")], amp: 0.7,
    marcha: ["anda balanceándose con sus patas palmeadas; nada empujando con ellas; el de Pekín, pesado, apenas vuela", real(W("Domestic_duck"))],
    come: ["filtra el agua con el pico y come semillas, hierbas, insectos y caracoles", real(W("Mallard"))],
    medidas: [
      med("blanco con el pico y las patas naranjas: el pato de Pekín", real(W("American_Pekin"))),
      med("necesita agua para bañarse y limpiarse los ojos; en las granjas no la tiene", real(`${W("Domestic_duck")}; ${W("Foie_gras")}`)),
    ],
  })),
  santuario: 1,
};
export const PAVO: Morfologia = {
  ...aveS3(aveEnLargos({
    id: "pavo", nombre: "Pavo", latin: "Meleagris gallopavo", donde: "bosques y claros",
    largo: [1.0, real(`${W("Domestic_turkey")}: unos 100 cm; el blanco de engorde, hasta 30 kg`)],
    envergadura: [1.5, real(`${W("Wild_turkey")}: 1,25–1,44 m`)],
    craneo: { l: 0.07, w: 0.06, h: 0.07 }, pico: { l: 0.035, w: 0.03, h: 0.03 }, ojo: 0.016,
    cuello: [{ l: 0.14, w: 0.06, h: 0.06 }, { l: 0.12, w: 0.055, h: 0.055 }],
    toracica: { l: 0.4, w: 0.36, h: 0.38 }, lumbar: { l: 0.2, w: 0.3, h: 0.3 }, pelvis: { l: 0.12, w: 0.26, h: 0.24 }, cola: { l: 0.08, w: 0.18, h: 0.06 },
    ala: [0.14, 0.16, 0.1], cuerda: [0.26, 0.26, 0.2], primaria: 0.32, punta: "redonda", rectriz: 0.34, formaCola: "redonda",
    patas: [0.18, 0.24, 0.16], grosorPata: 0.035, dedos: { largo: 0.12, garra: 0.02 },
    paleta: { plumas: 0xf2f0ea, vientre: 0xf2f0ea, remeras: 0xe6e2d8, rectrices: 0xe6e2d8, patas: 0xd89080, pico: 0xe8c8a0, cabeza: 0xd06a7a, mandibula: 0xe8c8a0, parpado: 0xd06a7a, carnoso: 0xd0202a },
    gestos: [...AVE_GESTOS], paso: [1.6, supuesto("nuestro")], aleteo: [5, supuesto("nuestro")], amp: 0.6,
    marcha: ["anda y corre hasta 40 km/h; el salvaje vuela a dormir en los árboles; el blanco de engorde, tan pesado, ni vuela ni se aparea solo", real(`${W("Wild_turkey")}; ${W("Broad_Breasted_White_turkey")}`)],
    come: ["picotea semillas, bellotas, bayas e insectos", real(W("Wild_turkey"))],
    medidas: [
      med("la cabeza desnuda, azul y roja, con el moco carnoso sobre el pico y la carúncula del cuello", real(`${W("Snood_(anatomy)")}; ${W("Domestic_turkey")}`)),
      med("el macho abre la cola en abanico y hace «glu-glu» en el cortejo", real(W("Wild_turkey"))),
    ],
    mas: [
      { id: "moco", padre: "craneo", rol: "adorno", en: [0, 0.03, 0.07], tam: [0.012, 0.05, 0.012], color: "carnoso" },
      { id: "caruncula", padre: "mandibula", rol: "adorno", en: [0, -0.03, 0.01], tam: [0.03, 0.05, 0.03], color: "carnoso" },
    ],
  })),
  santuario: 1,
};

export const EXPLOTADOS: readonly Morfologia[] = [VACA, OVEJA, CABRA, CONEJO, VISON, RATON, RATA, COBAYA, BEAGLE, MACACO, PATO, PAVO];
