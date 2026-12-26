import { ave, type AveSpec, type Cabeza } from "./vertebrado";
import { dato } from "./tipos";
import type { Bloque } from "./insecto";
import type { Fuente, GestoId, Morfologia, Movimiento, V3 } from "./tipos";
import { ALA, AVE_SUSTITUIDO, BLOQUES, PATA_AVE, PROP, W, adornoPar, ampliar, dedosAve, med, primarias, pupilas, real, rectrices, supuesto, type FormaCola, type Nuevo, type PuntaAla } from "./santuario3-comun";

/**
 * LAS AVES DE FUERA DEL SANTUARIO 3 (T19b; aerial-sanctuary/data/bioma-real.ts): quebrantahuesos, buitre del Himalaya,
 * águila real, cernícalo vulgar, chova piquigualda, treparriscos, perdiz nival del Himalaya, paloma nival, vencejo real y
 * ánsar indio. Sobre el ave de `vertebrado.ts`, con las diez primarias, las doce rectrices y los dedos por huesos
 * (`santuario3-comun.ts`), la cara de cada una (cera, anillo del ojo, ceja, barba, antifaz) y sus gestos: planear,
 * cernirse, correr, trepar (`gestos-mas.ts`). L es el largo total, del pico a la punta de la cola; las alas se miden por
 * la envergadura real (la prueba las compara al planear).
 */
export interface AveS3 {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  readonly donde: string;
  readonly largo: [number, Fuente];
  /** Envergadura real (m) y su fuente: la prueba mide las alas abiertas. */
  readonly envergadura: [number, Fuente];
  readonly craneo: Bloque;
  readonly pico: Bloque;
  readonly ojo: number;
  readonly ojoEn?: V3;
  readonly cuello: readonly [Bloque, Bloque];
  readonly toracica: Bloque;
  readonly lumbar: Bloque;
  readonly pelvis: Bloque;
  readonly cola: Bloque;
  /** Húmero, antebrazo y mano (L), cuerda de cada tramo, y la primaria más larga (L) con la punta del ala. */
  readonly ala: readonly [number, number, number];
  readonly cuerda: readonly [number, number, number];
  readonly primaria: number;
  readonly punta: PuntaAla;
  /** El abanico de las primarias abiertas (rad, de P1 a P10): estrecho en las alas en hoz y de halcón. */
  readonly abanico?: readonly [number, number];
  readonly rectriz: number;
  readonly formaCola: FormaCola;
  readonly patas: readonly [number, number, number];
  readonly grosorPata: number;
  readonly dedos: { largo: number; garra: number; palmeados?: boolean; pamprodactilo?: boolean };
  readonly paleta: Readonly<Record<string, number>>;
  readonly gestos: readonly GestoId[];
  readonly paso: [number, Fuente];
  readonly aleteo: [number, Fuente];
  readonly amp?: number;
  readonly planeo?: Movimiento["planeo"];
  readonly marcha: [string, Fuente];
  readonly come: [string, Fuente];
  readonly medidas: readonly ReturnType<typeof med>[];
  /** Lo propio de su cara y su plumaje (adornos), y cambios a huesos del constructor. */
  readonly mas?: readonly Nuevo[];
  readonly cambiar?: Parameters<typeof ampliar>[1]["cambiar"];
  readonly manchas?: { color: string; desde: number };
  readonly banda?: { color: string; en: number };
  readonly pupila?: boolean;
}

/** La base de la paleta de todas: el ojo oscuro con su brillo, la boca y la lengua, las garras. */
const BASE = { ojo: 0x0a0806, pupila: 0x050505, boca: 0x8a4a50, lengua: 0xc07080, garras: 0x1a1612 };

export function aveS3(a: AveS3): Morfologia {
  const K = a.craneo;
  const cabeza: Cabeza = { craneo: K, mandibula: { l: K.l * 0.92 + a.pico.l, w: a.pico.w * 0.85, h: a.pico.h * 0.35 }, ojo: a.ojo, ojoEn: a.ojoEn ?? [0.95, 0.18, 0.55] };
  const sp: AveSpec = {
    id: a.id, nombre: a.nombre, latin: a.latin, donde: a.donde, largo: dato(a.largo[0], a.largo[1]),
    cabeza, pico: a.pico, cuello: a.cuello, toracica: a.toracica, lumbar: a.lumbar, pelvis: a.pelvis, cola: a.cola, timoneras: [a.rectriz, a.cola.w],
    ala: a.ala, cuerda: a.cuerda, patas: a.patas, grosorPata: a.grosorPata,
    paleta: { ...BASE, ...a.paleta },
    movimiento: {
      gestos: a.gestos, pasoHz: dato(a.paso[0], a.paso[1]), aleteoHz: dato(a.aleteo[0], a.aleteo[1]), aleteoAmp: dato(a.amp ?? 0.6, supuesto("nuestro")),
      marcha: dato(a.marcha[0], a.marcha[1]), come: dato(a.come[0], a.come[1]), ...(a.planeo ? { planeo: a.planeo } : {}),
    },
    medidas: [
      med(`envergadura de ${String(a.envergadura[0]).replace(".", ",")} m: ${(a.envergadura[0] / a.largo[0]).toFixed(2).replace(".", ",")} veces su largo`, a.envergadura[1]),
      ...a.medidas,
      med("ala con húmero, antebrazo (radio y cúbito) y mano; diez primarias una a una en la mano, que se abren al volar y se pliegan al posarse; doce rectrices en abanico", ALA),
      med("pata con fémur, tibiotarso y tarsometatarso; los dedos por huesos, con sus uñas", PATA_AVE),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  };
  const m = ave(sp);
  const [, , man] = a.ala;
  return {
    ...ampliar(m, {
      quitar: AVE_SUSTITUIDO,
      cambiar: a.cambiar,
      huesos: [
        ...primarias({ mano: man, cuerda: a.cuerda[2], largo: a.primaria, punta: a.punta, ...(a.abanico ? { abanico: a.abanico } : {}), ...(a.manchas ? { manchas: a.manchas } : {}) }),
        ...rectrices({ cola: a.cola, largo: a.rectriz, forma: a.formaCola, ...(a.banda ? { banda: a.banda } : {}) }),
        ...dedosAve({ tarso: a.patas[2], g: a.grosorPata, ...a.dedos }),
        ...(a.pupila ? pupilas(a.ojo) : []),
        ...(a.mas ?? []),
      ],
    }),
    santuario: 3,
  };
}

const ojoAd = (id: string, ojo: number, K: Bloque, oy: number, oz: number, tam: V3, color: string, dy = 0): Nuevo[] => adornoPar(id, "craneo", [(K.w / 2) * 0.96 + ojo * 0.04, K.h * oy + dy, K.l * oz], tam, color);
const RAPAZ: readonly GestoId[] = ["andar", "volar", "planear", "comer", "alerta", "calma"];
const PICOTEA_CARNE: [string, Fuente] = ["sujeta la presa con las garras y arranca la carne con el pico ganchudo", real(W("Bird_of_prey"))];

// Quebrantahuesos (Gypaetus barbatus): alas largas y estrechas, cola larga en cuña, barba negra, antifaz, ojo con anillo rojo.
const QH = W("Bearded_vulture");
const QH_K = { l: 0.07, w: 0.07, h: 0.07 };
const quebrantahuesos = aveS3({
  id: "quebrantahuesos", nombre: "Quebrantahuesos", latin: "Gypaetus barbatus", donde: "garganta, fuera",
  largo: [1.1, real(`bioma-real.ts; ${QH}: 94–125 cm de largo`)], envergadura: [2.6, real(`${QH}: 2,31–2,83 m`)],
  craneo: QH_K, pico: { l: 0.065, w: 0.03, h: 0.035 }, ojo: 0.016, cuello: [{ l: 0.06, w: 0.07, h: 0.07 }, { l: 0.05, w: 0.065, h: 0.065 }],
  toracica: { l: 0.18, w: 0.14, h: 0.13 }, lumbar: { l: 0.08, w: 0.12, h: 0.11 }, pelvis: { l: 0.06, w: 0.1, h: 0.09 }, cola: { l: 0.04, w: 0.06, h: 0.03 },
  ala: [0.2, 0.24, 0.12], cuerda: [0.17, 0.17, 0.14], primaria: 0.71, punta: "dedos", rectriz: 0.42, formaCola: "cuna",
  patas: [0.08, 0.11, 0.085], grosorPata: 0.018, dedos: { largo: 0.06, garra: 0.02 },
  paleta: { plumas: 0xd8a070, vientre: 0xd89860, remeras: 0x34302c, rectrices: 0x34302c, patas: 0x9a9088, pico: 0x5a5a5a, cabeza: 0xe8dcc8, mandibula: 0x5a5a5a, ojo: 0x9a1818, parpado: 0xe8dcc8, antifaz: 0x141210, anillo: 0xc02020, alas: 0x3a3632 },
  pupila: true,
  gestos: RAPAZ, paso: [1.2, supuesto("nuestro")], aleteo: [2, supuesto("nuestro: aletea poco, casi siempre planea")], amp: 0.45, planeo: { diedro: -0.02, barrido: 0.12 },
  marcha: ["planea horas a lo largo de los valles con las alas largas casi planas; anda poco y despacio", real(QH)],
  come: ["traga huesos enteros o los suelta desde 50–150 m sobre las rocas para romperlos", real(`${QH}: «to a height of 50–150 m… and then dropping them onto rocks below»`)],
  medidas: [
    med("cola larga en cuña, de 42,7–52 cm: 0,42 L, las rectrices centrales las más largas", real(`${QH}: «long, wedge-shaped tail, which measures 42.7–52 cm»`)),
    med("alas largas y estrechas; tarso de 8,8–10 cm (0,085 L)", real(QH)),
    med("frente crema y una banda negra por el ojo; cerdas negras bajo la barbilla, la barba", real(`${QH}: «bristles under the chin, which form a black beard»`)),
    med("el pecho naranja óxido, del barro rico en hierro en que se baña", real(QH)),
    med("anillo rojo alrededor del ojo (dibujado rojo entero, para que se vea en la cabeza clara)", supuesto("de fotos; la página no lo menciona")),
  ],
  mas: [
    ...ojoAd("antifaz", 0.016, QH_K, 0.18, 0.75, [0.004, 0.014, 0.05], "antifaz"),
    ...ojoAd("anillo", 0.016, QH_K, 0.18, 0.55, [0.003, 0.02, 0.02], "anillo"),
    { id: "barba", padre: "mandibula", rol: "adorno", en: [0, -0.012, 0.075], tam: [0.012, 0.03, 0.02], color: "antifaz" },
    ...adornoPar("cobertoras-alas", "humero-{l}", [0.1, 0.006, -0.06], [0.2, 0.006, 0.1], "alas"),
  ],
});

// Buitre del Himalaya (Gyps himalayensis): el mayor del Himalaya; alas anchas con siete «dedos», cuello largo con plumón,
// gorguera clara, cola corta.
const BU = W("Himalayan_vulture");
const BU_K = { l: 0.07, w: 0.065, h: 0.065 };
const buitre = aveS3({
  id: "buitre", nombre: "Buitre del Himalaya", latin: "Gyps himalayensis", donde: "farallón, fuera",
  largo: [1.15, supuesto(`bioma-real.ts (la página no da el largo; 103–110 cm en guías de campo)`)], envergadura: [2.9, real(`${BU}: 2,56–3,1 m`)],
  craneo: BU_K, pico: { l: 0.07, w: 0.04, h: 0.05 }, ojo: 0.014, cuello: [{ l: 0.09, w: 0.06, h: 0.06 }, { l: 0.08, w: 0.05, h: 0.05 }],
  toracica: { l: 0.22, w: 0.17, h: 0.16 }, lumbar: { l: 0.1, w: 0.15, h: 0.14 }, pelvis: { l: 0.07, w: 0.13, h: 0.12 }, cola: { l: 0.04, w: 0.08, h: 0.03 },
  ala: [0.24, 0.28, 0.12], cuerda: [0.27, 0.29, 0.24], primaria: 0.67, punta: "dedos", rectriz: 0.27, formaCola: "cuadrada",
  patas: [0.08, 0.11, 0.09], grosorPata: 0.022, dedos: { largo: 0.07, garra: 0.018 },
  paleta: { plumas: 0xc9b28c, vientre: 0xd4c09c, remeras: 0x3a2a20, rectrices: 0x3a2a20, patas: 0xb0a088, pico: 0xd8c890, cabeza: 0xe8dca8, mandibula: 0xd8c890, parpado: 0xb8c8d8, cuello: 0xe8dca8, gorguera: 0xc8b090, cara: 0xa8c0d8, ojo: 0x3a2a1a },
  gestos: RAPAZ, paso: [1, supuesto("nuestro")], aleteo: [1.5, supuesto("nuestro: aletea poco; sube en las térmicas")], amp: 0.4, planeo: { diedro: 0.06, barrido: 0 },
  marcha: ["sube en espiral en las térmicas sin batir las alas y planea de una a otra; en tierra anda a saltos torpes", real(`${BU}; ${W("Thermal")}`)],
  come: ["solo carroña: mete la cabeza y el cuello en el cadáver", real(`${BU}: solo carroña`)],
  medidas: [
    med("gorguera larga y parda clara con rayas blancas en la base del cuello", real(`${BU}: «long and pale brown ruff with white streaks»`)),
    med("cabeza y cuello con plumón amarillento; la cara, piel azul pálido; el pico amarillento", real(`${BU}: «yellowish in adults», «pale blue» facial skin, bill yellowish`)),
    med("plumas de vuelo pardo oscuro frente a las cobertoras claras; patas con plumas beige", real(BU)),
    med("alas anchas con las primarias de fuera separadas como dedos; cola corta y cuadrada", supuesto("de fotos de Gyps")),
  ],
  cambiar: { "cuello": { color: "cuello" }, "cuello-1": { color: "cuello" } },
  mas: [
    { id: "gorguera", padre: "columna-0", rol: "adorno", en: [0, 0.07, 0.1], tam: [0.17, 0.06, 0.08], color: "gorguera" },
    ...ojoAd("cara", 0.014, BU_K, 0.05, 0.6, [0.003, 0.03, 0.04], "cara"),
  ],
});

// Águila real (Aquila chrysaetos): pico ganchudo con cera amarilla, nuca dorada, patas emplumadas («calzada»), garras.
const AG = W("Golden_eagle");
const AG_K = { l: 0.08, w: 0.08, h: 0.075 };
const aguila = aveS3({
  id: "aguila", nombre: "Águila real", latin: "Aquila chrysaetos", donde: "farallón, fuera",
  largo: [0.9, real(`bioma-real.ts; ${AG}: 66–102 cm`)], envergadura: [2.1, real(`bioma-real.ts; ${AG}: 1,8–2,34 m`)],
  craneo: AG_K, pico: { l: 0.055, w: 0.03, h: 0.042 }, ojo: 0.018, ojoEn: [0.95, 0.12, 0.62], cuello: [{ l: 0.06, w: 0.075, h: 0.075 }, { l: 0.05, w: 0.07, h: 0.07 }],
  toracica: { l: 0.22, w: 0.17, h: 0.16 }, lumbar: { l: 0.1, w: 0.14, h: 0.13 }, pelvis: { l: 0.07, w: 0.12, h: 0.11 }, cola: { l: 0.04, w: 0.08, h: 0.03 },
  ala: [0.22, 0.26, 0.12], cuerda: [0.25, 0.26, 0.22], primaria: 0.62, punta: "dedos", rectriz: 0.33, formaCola: "redonda",
  patas: [0.09, 0.13, 0.12], grosorPata: 0.025, dedos: { largo: 0.07, garra: 0.06 },
  paleta: { plumas: 0x5a3e28, vientre: 0x4e3622, remeras: 0x2e2218, rectrices: 0x3e2c1e, patas: 0xe0b830, pico: 0x2a2624, cabeza: 0x5a3e28, mandibula: 0x2a2624, parpado: 0x5a3e28, ojo: 0x8a5a20, nuca: 0xc8a050, cera: 0xe8c030, ceja: 0x4a3220, calzas: 0xc8a868 },
  pupila: true,
  gestos: RAPAZ, paso: [1.3, supuesto("nuestro")], aleteo: [2.5, supuesto("nuestro")], amp: 0.5, planeo: { diedro: 0.14, barrido: 0.05 },
  marcha: ["planea con las alas en una V abierta (diedro); cae en picado a 240–320 km/h con las alas pegadas", real(`${AG}: «in a slight dihedral», picados de 240–320 km/h`)],
  come: PICOTEA_CARNE,
  medidas: [
    med("cola de 26,5–38 cm (0,33 L); culmen de unos 4,5 cm (0,055 L); tarso de 9,4–12,2 cm (0,12 L)", real(AG)),
    med("garra del hallux de 4,5–6,34 cm (0,06 L)", real(`${AG}: «4.5 to 6.34 cm»`)),
    med("la nuca y la coronilla doradas, de donde le viene el nombre", real(`${AG}: «a paler, typically golden colour on the back of the crown and nape»`)),
    med("«calzada»: el tarso emplumado hasta los dedos, claro", real(`${AG}: «booted eagle»`)),
    med("cera y dedos amarillos; la ceja ósea sobre el ojo que le da la mirada fija", supuesto(`${W("Bird_of_prey")}; de fotos`)),
  ],
  cambiar: { "tibia-v-izq": { color: "calzas" }, "tibia-v-der": { color: "calzas" }, "pie-izq": { color: "calzas" }, "pie-der": { color: "calzas" } },
  mas: [
    { id: "nuca", padre: "craneo", rol: "adorno", en: [0, 0.03, 0.02], tam: [0.082, 0.03, 0.05], color: "nuca" },
    { id: "cera", padre: "pico", rol: "adorno", en: [0, 0.008, 0.006], tam: [0.032, 0.03, 0.014], color: "cera" },
    ...ojoAd("ceja", 0.018, AG_K, 0.12, 0.62, [0.008, 0.006, 0.03], "ceja", 0.012),
  ],
});

// Cernícalo vulgar (Falco tinnunculus), macho: capirote y cola gris azulados, la cola con punta negra y borde blanco;
// dorso castaño con manchas negras; cera, anillo del ojo y patas amarillos. Se cierne contra el viento.
const CE = W("Common_kestrel");
const CE_K = { l: 0.1, w: 0.1, h: 0.1 };
const cernicalo = aveS3({
  id: "cernicalo", nombre: "Cernícalo vulgar", latin: "Falco tinnunculus", donde: "pradera, fuera",
  largo: [0.34, real(`bioma-real.ts; ${CE}: 32–39 cm`)], envergadura: [0.74, real(`bioma-real.ts; ${CE}: 65–82 cm`)],
  craneo: CE_K, pico: { l: 0.04, w: 0.035, h: 0.035 }, ojo: 0.035, cuello: [{ l: 0.05, w: 0.09, h: 0.09 }, { l: 0.04, w: 0.085, h: 0.085 }],
  toracica: { l: 0.2, w: 0.17, h: 0.16 }, lumbar: { l: 0.08, w: 0.14, h: 0.13 }, pelvis: { l: 0.05, w: 0.12, h: 0.11 }, cola: { l: 0.03, w: 0.08, h: 0.03 },
  ala: [0.16, 0.2, 0.1], cuerda: [0.2, 0.2, 0.15], primaria: 0.66, punta: "punta", abanico: [0.6, 1.3], rectriz: 0.42, formaCola: "redonda",
  patas: [0.07, 0.1, 0.11], grosorPata: 0.018, dedos: { largo: 0.07, garra: 0.025 },
  paleta: { plumas: 0xa0603a, vientre: 0xe8d0a8, remeras: 0x2a2420, rectrices: 0x8a96a4, patas: 0xf0c020, pico: 0x2a2a30, cabeza: 0x8a96a4, mandibula: 0x2a2a30, parpado: 0xf0c020, cera: 0xf0c020, punta: 0x141414, borde: 0xf4f4f0, manchas: 0x2a1e16, bigote: 0x3a3a44 },
  gestos: ["andar", "volar", "cernirse", "planear", "comer", "alerta", "calma"], paso: [2, supuesto("nuestro")], aleteo: [4.5, supuesto("nuestro: aleteo rápido al cernirse")], amp: 0.6, planeo: { diedro: 0.04, barrido: 0.25 },
  marcha: ["se cierne a 10–20 m contra el viento con la cabeza quieta mirando al suelo y cae sobre el topillo", real(`${CE}: «characteristically hovers about 10–20 m above the ground»`)],
  come: PICOTEA_CARNE,
  medidas: [
    med("cola larga (0,42 L): en el macho gris azulada, con la punta negra y un borde blanco", real(`${CE}: «distinctive long tail», «a black tip with a narrow white rim»`)),
    med("macho con capirote gris azulado; dorso castaño claro con manchas negras", real(`${CE}: «blue-grey cap and tail», «light chestnut brown with blackish spots»`)),
    med("cera, patas y un anillo alrededor del ojo amarillo vivo; uñas, pico e iris oscuros", real(`${CE}: «bright yellow»`)),
    med("bigotera oscura bajo el ojo, de los halcones", supuesto(`${W("Falcon")}; de fotos`)),
  ],
  banda: { color: "punta", en: 0.88 },
  mas: [
    ...ojoAd("anillo", 0.035, CE_K, 0.18, 0.55, [0.003, 0.042, 0.042], "cera"),
    ...ojoAd("bigote", 0.035, CE_K, -0.12, 0.55, [0.004, 0.04, 0.02], "bigote"),
    { id: "cera", padre: "pico", rol: "adorno", en: [0, 0.006, 0.006], tam: [0.037, 0.03, 0.012], color: "cera" },
    ...[0, 1, 2, 3].map((i) => ({ id: `mancha-dorso-${i}`, padre: "columna-0", rol: "adorno" as const, en: [(i % 2 ? 1 : -1) * 0.04, 0.081, 0.05 - i * 0.04] as const, tam: [0.025, 0.004, 0.02] as const, color: "manchas" })),
  ],
});

// Chova piquigualda (Pyrrhocorax graculus): negra brillante, pico corto amarillo, patas rojas; acrobática en bandada.
const CH = W("Alpine_chough");
const chova = aveS3({
  id: "chova", nombre: "Chova piquigualda", latin: "Pyrrhocorax graculus", donde: "farallón, fuera",
  largo: [0.38, real(`bioma-real.ts; ${CH}: 37–39 cm`)], envergadura: [0.8, real(`bioma-real.ts; ${CH}: 75–85 cm`)],
  craneo: { l: 0.1, w: 0.1, h: 0.1 }, pico: { l: 0.08, w: 0.03, h: 0.032 }, ojo: 0.03, cuello: [{ l: 0.05, w: 0.08, h: 0.08 }, { l: 0.04, w: 0.075, h: 0.075 }],
  toracica: { l: 0.24, w: 0.15, h: 0.15 }, lumbar: { l: 0.08, w: 0.13, h: 0.12 }, pelvis: { l: 0.05, w: 0.11, h: 0.1 }, cola: { l: 0.03, w: 0.07, h: 0.03 },
  ala: [0.16, 0.19, 0.1], cuerda: [0.2, 0.2, 0.16], primaria: 0.66, punta: "dedos", rectriz: 0.33, formaCola: "cuadrada",
  patas: [0.07, 0.11, 0.12], grosorPata: 0.016, dedos: { largo: 0.07, garra: 0.02 },
  paleta: { plumas: 0x121216, vientre: 0x18181c, remeras: 0x101014, rectrices: 0x101014, patas: 0xd02020, pico: 0xf0d020, cabeza: 0x121216, mandibula: 0xf0d020, parpado: 0x121216, ojo: 0x1a1210 },
  gestos: ["andar", "correr", "volar", "planear", "comer", "alerta", "calma"], paso: [2.5, supuesto("nuestro")], aleteo: [4, supuesto("nuestro")], amp: 0.7, planeo: { diedro: 0.05, barrido: 0.1 },
  marcha: ["vuelo rápido y acrobático de aletazos sueltos y hondos, con la cola abierta para maniobrar; anda por los prados", real(`${CH}: «swift and acrobatic with loose, deep wing beats»`)],
  come: ["busca insectos andando por la pradera; bayas en invierno", real(CH)],
  medidas: [
    med("cola de 12–14 cm (0,33 L), proporcionalmente más larga y alas más cortas que la chova piquirroja", real(`${CH}: «a proportionally longer tail and shorter wings»`)),
    med("pico corto amarillo; patas rojas; plumaje negro brillante", real(`${CH}: «a short yellow bill», «red legs», «glossy black plumage»`)),
  ],
  cambiar: { pico: { reposo: [0.08, 0, 0] }, mandibula: { reposo: [0.06, 0, 0] } },
});

// Treparriscos (Tichodroma muraria): pico largo, fino y curvo; alas anchas carmín con manchas blancas; garganta negra
// del macho en verano; trepa por las paredes a saltitos abriendo las alas.
const TR = W("Wallcreeper");
const TR_K = { l: 0.12, w: 0.12, h: 0.12 };
const treparriscos = aveS3({
  id: "treparriscos", nombre: "Treparriscos", latin: "Tichodroma muraria", donde: "garganta, fuera",
  largo: [0.16, real(`bioma-real.ts; ${TR}: 15,5–17 cm`)], envergadura: [0.28, supuesto("bioma-real.ts: 27–32 cm en guías de campo (la página no la da)")],
  craneo: TR_K, pico: { l: 0.17, w: 0.022, h: 0.022 }, ojo: 0.032, cuello: [{ l: 0.05, w: 0.1, h: 0.1 }, { l: 0.04, w: 0.095, h: 0.095 }],
  toracica: { l: 0.2, w: 0.18, h: 0.17 }, lumbar: { l: 0.07, w: 0.15, h: 0.14 }, pelvis: { l: 0.05, w: 0.13, h: 0.12 }, cola: { l: 0.02, w: 0.1, h: 0.03 },
  ala: [0.15, 0.17, 0.09], cuerda: [0.24, 0.24, 0.2], primaria: 0.6, punta: "redonda", rectriz: 0.3, formaCola: "cuadrada",
  patas: [0.06, 0.09, 0.1], grosorPata: 0.016, dedos: { largo: 0.08, garra: 0.035 },
  paleta: { plumas: 0x8a9096, vientre: 0x7a8086, remeras: 0x1e1e22, rectrices: 0x1e1e22, patas: 0x1e1e22, pico: 0x141414, cabeza: 0x8a9096, mandibula: 0x141414, parpado: 0x8a9096, carmin: 0xc8203a, blanco: 0xf4f4f0, garganta: 0x141416 },
  manchas: { color: "blanco", desde: 5 }, banda: { color: "blanco", en: 0.97 },
  gestos: ["andar", "volar", "trepar", "comer", "alerta", "calma"], paso: [3, supuesto("nuestro")], aleteo: [7, supuesto("nuestro: vuelo de mariposa")], amp: 0.8,
  marcha: ["recorre la pared a vuelos cortos y saltitos, a menudo con las alas medio abiertas", real(`${TR}: «short flights and quick hops, often with their wings partially spread»`)],
  come: ["saca insectos y arañas de las grietas con el pico largo", real(TR)],
  medidas: [
    med("gris azulado, con las plumas de vuelo y la cola más oscuras; la cola corta y negra con un borde blanco", real(`${TR}: «primarily blue-grey», «The tail is short, black with a narrow white fringe»`)),
    med("alas extraordinarias carmín con manchas blancas", real(`${TR}: «extraordinary crimson wings with white spots»`)),
    med("el macho en verano, la garganta negra", real(`${TR}: «the males have a black throat»`)),
    med("pico largo, fino y curvo hacia abajo (0,17 L)", supuesto("de fotos; la página no lo describe")),
  ],
  cambiar: { pico: { reposo: [0.14, 0, 0] }, "pico-gancho": { reposo: [0.25, 0, 0] }, mandibula: { reposo: [0.12, 0, 0] } },
  mas: [
    ...adornoPar("carmin-brazo", "humero-{l}", [0.07, 0.007, -0.04], [0.15, 0.006, 0.08], "carmin"),
    ...adornoPar("carmin-antebrazo", "radio-cubito-{l}", [0.085, 0.007, -0.05], [0.17, 0.006, 0.1], "carmin"),
    ...adornoPar("carmin-mano", "mano-{l}", [0.045, 0.007, -0.04], [0.09, 0.006, 0.08], "carmin"),
    { id: "garganta", padre: "cuello", rol: "adorno", en: [0, -0.051, 0.025], tam: [0.08, 0.004, 0.06], color: "garganta" },
  ],
});

// Perdiz nival del Himalaya (Tetraogallus himalayensis): gallinácea robusta; garganta blanca con bigotera castaña,
// piel del ojo y patas amarillas, infracoberteras blancas; sube corriendo la ladera y baja planeando.
const PE = W("Himalayan_snowcock");
const PE_K = { l: 0.09, w: 0.09, h: 0.09 };
const perdiz = aveS3({
  id: "perdiz", nombre: "Perdiz nival del Himalaya", latin: "Tetraogallus himalayensis", donde: "cresta, fuera",
  largo: [0.65, real(`bioma-real.ts; ${PE}: 55–74 cm`)], envergadura: [0.9, supuesto("bioma-real.ts: nuestro (la página no la da)")],
  craneo: PE_K, pico: { l: 0.05, w: 0.045, h: 0.045 }, ojo: 0.025, cuello: [{ l: 0.06, w: 0.09, h: 0.09 }, { l: 0.05, w: 0.085, h: 0.085 }],
  toracica: { l: 0.28, w: 0.24, h: 0.22 }, lumbar: { l: 0.12, w: 0.22, h: 0.2 }, pelvis: { l: 0.08, w: 0.18, h: 0.16 }, cola: { l: 0.04, w: 0.1, h: 0.04 },
  ala: [0.12, 0.13, 0.07], cuerda: [0.2, 0.2, 0.16], primaria: 0.35, punta: "redonda", rectriz: 0.22, formaCola: "redonda",
  patas: [0.1, 0.14, 0.1], grosorPata: 0.025, dedos: { largo: 0.07, garra: 0.015 },
  paleta: { plumas: 0x8f8a80, vientre: 0x9a958a, remeras: 0xe8e4dc, rectrices: 0xa86a3a, patas: 0xe8b830, pico: 0x8a7a60, cabeza: 0x8f8a80, mandibula: 0x8a7a60, parpado: 0xe8b830, blanco: 0xf4f2ec, castano: 0x8a4a22, piel: 0xe8b830 },
  gestos: ["andar", "correr", "volar", "planear", "comer", "alerta", "calma"], paso: [1.6, supuesto("nuestro")], aleteo: [6, supuesto("nuestro: aleteo corto de gallinácea antes de planear")], amp: 0.7, planeo: { diedro: -0.04, barrido: 0 },
  marcha: ["sube la ladera corriendo y se lanza desde la cresta; si la sorprenden desde arriba, baja el valle planeando con las alas abiertas", real(`${PE}: «run uphill and then launch themselves from the crests», «dive down the valleys on open wings»`)],
  come: ["picotea brotes, bayas, semillas y hojas mientras sube andando", real(PE)],
  medidas: [
    med("el dorso gris; la garganta y los lados de la cabeza blancos, con una bigotera castaña", real(`${PE}: «The white throat and sides of the head are bordered by chestnut moustachial stripe»`)),
    med("las infracoberteras de la cola blancas y las rectrices de fuera rojizas", real(`${PE}: «The undertail coverts are white», «rufous outer tail feathers»`)),
    med("patas y piel alrededor del ojo amarillas", real(`${PE}: «The legs and orbital skin are yellow»`)),
    med("alas cortas y redondas de gallinácea; primarias claras", supuesto("nuestro, de fotos de la especie")),
  ],
  mas: [
    { id: "garganta", padre: "cuello", rol: "adorno", en: [0, -0.046, 0.03], tam: [0.08, 0.004, 0.06], color: "blanco" },
    ...ojoAd("mejilla", 0.025, PE_K, -0.1, 0.45, [0.004, 0.04, 0.05], "blanco"),
    ...ojoAd("bigotera", 0.025, PE_K, -0.32, 0.45, [0.005, 0.012, 0.06], "castano"),
    ...ojoAd("piel-ojo", 0.025, PE_K, 0.18, 0.75, [0.003, 0.014, 0.02], "piel"),
    { id: "infracola", padre: "pelvis", rol: "adorno", en: [0, -0.07, -0.06], tam: [0.12, 0.04, 0.06], color: "blanco" },
  ],
});

// Paloma nival (Columba leuconota): cabeza negruzca, collar y vientre blancos, dorso pardo grisáceo con mancha blanca
// en el obispillo, alas grises con tres bandas pardas, cola negra con una banda blanca en medio.
const PA = W("Snow_pigeon");
const paloma = aveS3({
  id: "paloma", nombre: "Paloma nival", latin: "Columba leuconota", donde: "garganta, fuera",
  largo: [0.34, supuesto("bioma-real.ts (la página no da el largo; 31–34 cm en guías de campo)")], envergadura: [0.65, supuesto("bioma-real.ts: nuestro")],
  craneo: { l: 0.09, w: 0.09, h: 0.09 }, pico: { l: 0.05, w: 0.022, h: 0.022 }, ojo: 0.026, cuello: [{ l: 0.05, w: 0.09, h: 0.09 }, { l: 0.04, w: 0.085, h: 0.085 }],
  toracica: { l: 0.25, w: 0.17, h: 0.17 }, lumbar: { l: 0.09, w: 0.14, h: 0.13 }, pelvis: { l: 0.06, w: 0.12, h: 0.11 }, cola: { l: 0.03, w: 0.08, h: 0.03 },
  ala: [0.14, 0.16, 0.09], cuerda: [0.2, 0.2, 0.15], primaria: 0.56, punta: "punta", abanico: [0.5, 1.3], rectriz: 0.34, formaCola: "cuadrada",
  patas: [0.05, 0.08, 0.07], grosorPata: 0.016, dedos: { largo: 0.06, garra: 0.012 },
  paleta: { plumas: 0x8c8478, vientre: 0xf2f2ee, remeras: 0x6a645c, rectrices: 0x1e1e20, patas: 0xd04040, pico: 0x2a2a2a, cabeza: 0x2e2e32, mandibula: 0x2a2a2a, parpado: 0x2e2e32, blanco: 0xf2f2ee, banda: 0x6a4e38, gris: 0xc0c0bc, ojo: 0xd08030 },
  banda: { color: "blanco", en: 0.5 },
  gestos: ["andar", "volar", "planear", "comer", "alerta", "calma"], paso: [2.2, supuesto("nuestro")], aleteo: [6, supuesto("nuestro")], amp: 0.7, planeo: { diedro: 0.08, barrido: 0.1 },
  marcha: ["anda cabeceando y vuela en bandada", supuesto(`${W("Columbidae")}; nuestro`)],
  come: ["picotea bayas, grano, yemas, bulbos, semillas y brotes en bandada", real(PA)],
  medidas: [
    med("cabeza negruzca frente a un collar blanco; el vientre blanco", real(`${PA}: «a blackish head contrasting with a white neck collar»`)),
    med("dorso pardo grisáceo con una mancha blanca abajo; alas gris pálido con tres bandas pardas", real(`${PA}: «pale grey with three brown bands»`)),
    med("cola negra con una banda blanca clara en medio", real(`${PA}: «Their black tails have a clear white band in the middle»`)),
    med("patas rojas; iris anaranjado", supuesto("nuestro, de fotos de la especie")),
  ],
  cambiar: { "cuello": { color: "blanco" }, "cobertoras-izq": { color: "gris" }, "cobertoras-der": { color: "gris" }, "secundarias-izq": { color: "gris" }, "secundarias-der": { color: "gris" } },
  mas: [
    ...[0, 1, 2].flatMap((i) => adornoPar(`banda-ala-${i}`, i < 2 ? "radio-cubito-{l}" : "humero-{l}", [0.07, 0.008, -0.03 - i * 0.04], [0.14, 0.004, 0.02], "banda")),
    { id: "obispillo", padre: "columna-1", rol: "adorno", en: [0, 0.066, -0.05], tam: [0.1, 0.004, 0.06], color: "blanco" },
  ],
});

// Vencejo real (Tachymarptis melba): alas en hoz muy largas, cola corta horquillada, patas cortísimas; pardo con la
// garganta y el vientre blancos separados por una banda parda.
const VE = W("Alpine_swift");
const vencejo = aveS3({
  id: "vencejo", nombre: "Vencejo real", latin: "Tachymarptis melba", donde: "aire, fuera",
  largo: [0.22, real(`bioma-real.ts; ${VE}: 20–22 cm`)], envergadura: [0.57, real(`${VE}: «a wingspan of 57 cm»`)],
  craneo: { l: 0.12, w: 0.13, h: 0.11 }, pico: { l: 0.03, w: 0.05, h: 0.025 }, ojo: 0.035, cuello: [{ l: 0.03, w: 0.12, h: 0.11 }, { l: 0.03, w: 0.115, h: 0.105 }],
  toracica: { l: 0.26, w: 0.17, h: 0.15 }, lumbar: { l: 0.1, w: 0.14, h: 0.13 }, pelvis: { l: 0.06, w: 0.12, h: 0.1 }, cola: { l: 0.04, w: 0.08, h: 0.03 },
  ala: [0.08, 0.12, 0.14], cuerda: [0.14, 0.14, 0.12], primaria: 1.22, punta: "punta", abanico: [0.95, 1.4], rectriz: 0.3, formaCola: "horquilla",
  patas: [0.03, 0.04, 0.035], grosorPata: 0.018, dedos: { largo: 0.03, garra: 0.015, pamprodactilo: true },
  paleta: { plumas: 0x6b5a48, vientre: 0xf0eee8, remeras: 0x4a3e32, rectrices: 0x4a3e32, patas: 0x6b5a48, pico: 0x1a1a1a, cabeza: 0x6b5a48, mandibula: 0x1a1a1a, parpado: 0x6b5a48, blanco: 0xf0eee8, banda: 0x5a4a3a },
  gestos: ["volar", "planear", "comer", "alerta", "calma"], paso: [1, supuesto("nuestro")], aleteo: [6, supuesto("nuestro")], amp: 0.5, planeo: { diedro: 0, barrido: 0.55 },
  marcha: ["vuela casi toda su vida: más de 200 días seguidos en el aire; no se posa en el suelo, solo se agarra a las paredes", real(`${VE}: «could stay aloft in the air for more than 200 days straight», «very short legs which are used for clinging to vertical surfaces»`)],
  come: ["caza insectos al vuelo con la boca muy abierta", real(VE)],
  medidas: [
    med("alas muy largas hacia atrás, como una media luna o un bumerán; cola corta horquillada", real(`${VE}: «very long swept-back wings that resemble a crescent or a boomerang», «a short forked tail»`)),
    med("pardo, con la garganta y el vientre blancos separados por una banda parda", real(`${VE}: «a dark neck band that separates the white throat from the white belly»`)),
    med("las primarias forman casi toda el ala; los cuatro dedos hacia delante (pamprodáctilo)", supuesto(`${W("Swift_(bird)")}; de fotos`)),
  ],
  mas: [
    { id: "garganta", padre: "cuello-1", rol: "adorno", en: [0, -0.054, 0.015], tam: [0.09, 0.004, 0.04], color: "blanco" },
    { id: "banda-pecho", padre: "columna-0", rol: "adorno", en: [0, -0.02, 0.131], tam: [0.15, 0.06, 0.004], color: "banda" },
  ],
});

// Ánsar indio (Anser indicus): gris pálido, cabeza blanca con dos barras negras, una franja blanca por el cuello gris,
// pico y patas anaranjados, dedos palmeados; cruza el Himalaya volando.
const AN = W("Bar-headed_goose");
const AN_K = { l: 0.07, w: 0.06, h: 0.06 };
const ansar = aveS3({
  id: "ansar", nombre: "Ánsar indio", latin: "Anser indicus", donde: "aire y pradera, fuera",
  largo: [0.75, real(`bioma-real.ts; ${AN}: 71–76 cm`)], envergadura: [1.5, supuesto("bioma-real.ts: 140–160 cm en guías de campo (la página no la da)")],
  craneo: AN_K, pico: { l: 0.07, w: 0.04, h: 0.032 }, ojo: 0.016, cuello: [{ l: 0.14, w: 0.06, h: 0.065 }, { l: 0.13, w: 0.055, h: 0.06 }],
  toracica: { l: 0.26, w: 0.2, h: 0.18 }, lumbar: { l: 0.13, w: 0.18, h: 0.16 }, pelvis: { l: 0.06, w: 0.15, h: 0.13 }, cola: { l: 0.03, w: 0.08, h: 0.03 },
  ala: [0.17, 0.19, 0.1], cuerda: [0.2, 0.2, 0.15], primaria: 0.51, punta: "punta", abanico: [0.5, 1.3], rectriz: 0.16, formaCola: "redonda",
  patas: [0.07, 0.1, 0.09], grosorPata: 0.02, dedos: { largo: 0.07, garra: 0.01, palmeados: true },
  paleta: { plumas: 0xb8b6b0, vientre: 0xd8d6cf, remeras: 0x5a5854, rectrices: 0x8a8884, patas: 0xf09030, pico: 0xf0a030, cabeza: 0xf4f2ee, mandibula: 0xf0a030, parpado: 0xf4f2ee, negro: 0x1a1a1a, blanco: 0xf4f2ee, cuello: 0x7a7874, una: 0x1a1a1a },
  gestos: ["andar", "volar", "planear", "comer", "alerta", "calma"], paso: [1.6, supuesto("nuestro")], aleteo: [3.5, supuesto("nuestro")], amp: 0.6, planeo: { diedro: 0.04, barrido: 0.05 },
  marcha: ["anda balanceándose; cruza el Himalaya volando, a menudo por encima de 5 000 m, aleteando más fuerte que los gansos del llano", real(`${AN}: «spent 95% of their time below 5,784 m», «still need to flap harder»`)],
  come: ["pasta hierba corta con el pico", real(AN)],
  medidas: [
    med("gris pálido; la cabeza blanca con barras negras", real(`${AN}: «pale grey», «black bars on its otherwise white head»`)),
    med("un ala algo mayor para su peso que la de otros gansos", real(`${AN}: «slightly larger wing area for their weight»`)),
    med("dos barras en la nuca, una franja blanca a cada lado del cuello gris; pico y patas anaranjados, la uña del pico negra", supuesto("de fotos; la página no lo dice")),
    med("cuello largo: 0,27 L en dos tramos; dedos palmeados", supuesto(`${W("Anatidae")}; nuestro`)),
  ],
  cambiar: { "cuello": { color: "cuello" }, "cuello-1": { color: "cuello" } },
  mas: [
    { id: "barra-0", padre: "craneo", rol: "adorno", en: [0, 0.018, 0.012], tam: [0.064, 0.03, 0.01], color: "negro" },
    { id: "barra-1", padre: "craneo", rol: "adorno", en: [0, 0.008, -0.004], tam: [0.064, 0.035, 0.01], color: "negro" },
    ...adornoPar("franja-cuello-0", "cuello", [0.031, 0, 0.07], [0.004, 0.012, 0.14], "blanco"),
    ...adornoPar("franja-cuello-1", "cuello-1", [0.028, 0, 0.065], [0.004, 0.012, 0.13], "blanco"),
    { id: "una", padre: "pico", rol: "adorno", en: [0, 0.004, 0.068], tam: [0.03, 0.012, 0.01], color: "una" },
  ],
});

export const AVES_S3: readonly Morfologia[] = [quebrantahuesos, buitre, aguila, cernicalo, chova, treparriscos, perdiz, paloma, vencejo, ansar];
/** Envergadura real (m) de cada ave, para la prueba. */
export const ENVERGADURA: Readonly<Record<string, number>> = { quebrantahuesos: 2.6, buitre: 2.9, aguila: 2.1, cernicalo: 0.74, chova: 0.8, treparriscos: 0.28, perdiz: 0.9, paloma: 0.65, vencejo: 0.57, ansar: 1.5 };
