import { ave, cetaceo, pinnipedo } from "./vertebrado";
import { dato, real, supuesto, type Fuente, type Medida, type Morfologia, type Movimiento } from "./tipos";

/**
 * K8 (Berón 2026-12-16: «nos quedamos con el que tenga más animales, los que no vayan se guardan»): el área polar del 1
 * es del Ártico (el estrecho de Nares: la lengua del glaciar Petermann y la costa de Ellesmere; docs/design/santuario1.md
 * «El área polar»). Los pares árticos de los que se guardaron (`guardadas-polo.ts`): la foca anillada (por la de
 * Weddell), la gaviota marfil (por el petrel níveo), el arao de Brünnich (por los pingüinos) y la beluga (por el delfín
 * mular, que no es de ningún polo). Su largo, el de su modelo del catálogo (`sanctuary-one/data/models/base.ts`).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const NOAA = (p: string): string => `NOAA Fisheries, https://www.fisheries.noaa.gov/species/${p}`;
const CS = "Cold Sanctuary, Assets/Scripts/Avatar/CubeCreature.cs (plan de cubos con huesos)";
const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
const PROP = supuesto("nuestro, de fotos y esqueletos de museo: largos relativos de cráneo, columna y extremidades");
const BLOQUES = supuesto(`${CS}: la columna en bloques (cervical, torácica, lumbar, caudal), cada uno de varias vértebras`);
const CARA = supuesto("Cold Sanctuary, CubeFace.cs: ojos con brillo, párpados y mandíbula que expresan");
const mov = (gestos: Movimiento["gestos"], paso: [number, Fuente], marcha: [string, Fuente], come: [string, Fuente], aleteo?: [number, Fuente], amp?: number): Movimiento => ({
  gestos,
  pasoHz: dato(paso[0], paso[1]),
  ...(aleteo ? { aleteoHz: dato(aleteo[0], aleteo[1]) } : {}),
  ...(amp ? { aleteoAmp: dato(amp, supuesto("nuestro")) } : {}),
  marcha: dato(marcha[0], marcha[1]),
  come: dato(come[0], come[1]),
});
const COLA_CETACEO: [string, Fuente] = ["ondula la cola de arriba abajo, no de lado como los peces; la onda crece hacia la aleta caudal", real(W("Cetacea"))];

const focaAnillada = pinnipedo({
  id: "foca-anillada", nombre: "Foca anillada", latin: "Pusa hispida", donde: "mar y hielo fijo",
  largo: dato(1.5, real(`${NOAA("ringed-seal")}: miden hasta 1,5 m y pesan 50–70 kg; ${W("Ringed_seal")}`)),
  cabeza: { craneo: { l: 0.1, w: 0.13, h: 0.11 }, hocico: { l: 0.04, w: 0.08, h: 0.06 }, mandibula: { l: 0.11, w: 0.09, h: 0.03 }, ojo: 0.03, ojoEn: [0.95, 0.2, 0.6] },
  cuello: { l: 0.08, w: 0.16, h: 0.15 }, toracica: { l: 0.3, w: 0.27, h: 0.25 }, lumbar: { l: 0.26, w: 0.24, h: 0.22 }, pelvis: { l: 0.08, w: 0.15, h: 0.14 }, cola: 0.03,
  delanteras: [0.06, 0.05, 0.05, 0.09], traseras: [0.04, 0.07, 0.12], grosorAleta: 0.035,
  adornos: [
    ...[0, 1, 2].map((i) => ({ id: `bigote-${i}`, padre: "hocico", en: [0.05, 0.005 - i * 0.008, 0.03] as const, tam: [0.05, 0.002, 0.003] as const, color: "bigotes", espejo: true })),
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `anillo-${i}`, padre: i < 3 ? "columna-0" : "columna-1", en: [(i % 2 ? 1 : -1) * 0.05, 0.12, (i % 3) * 0.08 - 0.06] as const, tam: [0.05, 0.006, 0.05] as const, color: "anillos" })),
    ...[0, 1, 2, 3].map((i) => ({ id: `garra-${i}`, padre: "mano-{l}", en: [(i - 1.5) * 0.012, -0.01, 0.045] as const, tam: [0.005, 0.005, 0.02] as const, color: "garras", espejo: true })),
  ],
  paleta: { lomo: 0x4a4f55, vientre: 0xb8bcc0, cabeza: 0x4a4f55, mandibula: 0x8a9096, hocico: 0x555a60, nariz: 0x15181c, aleta: 0x3a3e44, ojo: 0x050505, parpado: 0x4a4f55, boca: 0x8a4a50, lengua: 0xc07080, bigotes: 0xd8d8d0, anillos: 0xc8ccd0, garras: 0x2a2420 },
  movimiento: mov(["andar", "nadar", "comer", "alerta", "calma"], [0.9, supuesto("nuestro")], ["en el hielo avanza ondulando el cuerpo y tirando con las garras de las aletas delanteras; en el agua nada con las traseras de lado a lado", real(`${W("Earless_seal")}; ${W("Ringed_seal")}`)], ["atrapa peces pequeños (bacalao polar) y crustáceos y los traga enteros", real(NOAA("ringed-seal"))]),
  medidas: [
    med("la foca más pequeña del Ártico: hasta 1,5 m y 50–70 kg", real(NOAA("ringed-seal"))),
    med("gris oscuro por arriba con anillos claros, y vientre plateado; de ahí su nombre", real(`${NOAA("ringed-seal")}; ${W("Ringed_seal")}`)),
    med("garras fuertes en las aletas delanteras, de más de 2,5 cm, con las que abre y mantiene sus respiraderos en el hielo", real(`${NOAA("ringed-seal")}; Smith & Stirling 1975, Can J Zool 53:1297`)),
    med("cabeza pequeña y redonda, hocico corto y ojos grandes; sin orejas externas", real(`${W("Ringed_seal")}; ${W("Earless_seal")}`)),
    med("aletas traseras hacia atrás: fémur corto dentro del cuerpo, tibia y peroné y el pie en abanico", real(W("Pinniped"))),
    med("columna en bloques", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

const beluga = cetaceo({
  id: "beluga", nombre: "Beluga", latin: "Delphinapterus leucas", donde: "mar",
  largo: dato(4.5, real(`${NOAA("beluga-whale")}: los machos, hasta 4,5–5,5 m; las hembras, algo menos; ${W("Beluga_whale")}`)),
  cabeza: { craneo: { l: 0.1, w: 0.13, h: 0.13 }, mandibula: { l: 0.1, w: 0.1, h: 0.035 }, ojo: 0.01, ojoEn: [1, -0.1, 0.4], espiraculos: 1 },
  // Su cuello se dobla: las cervicales no están soldadas (un poco más largo que el de otros cetáceos).
  cuello: { l: 0.06, w: 0.16, h: 0.16 }, toracica: { l: 0.24, w: 0.2, h: 0.21 }, lumbar: { l: 0.22, w: 0.17, h: 0.18 },
  caudal: [{ l: 0.11, w: 0.1, h: 0.12 }, { l: 0.08, w: 0.05, h: 0.08 }],
  // Sin aleta dorsal: solo una cresta baja y larga en el lomo.
  aletaCaudal: { envergadura: 0.24, cuerda: 0.06 }, aletaDorsal: { alto: 0.012, largo: 0.18, donde: 0.4 },
  aletaPectoral: { huesos: [0.025, 0.03, 0.05], cuerda: 0.06 },
  adornos: [
    { id: "melon", padre: "craneo", en: [0, 0.035, 0.07], tam: [0.12, 0.08, 0.06], color: "cabeza" },
    { id: "dientes", padre: "mandibula", en: [0.03, 0.02, 0.07], tam: [0.006, 0.008, 0.06], color: "dientes", espejo: true },
  ],
  paleta: { lomo: 0xf0f0ea, vientre: 0xf6f6f0, cabeza: 0xf0f0ea, mandibula: 0xe8e8e2, aleta: 0xe0e0d8, ojo: 0x050505, parpado: 0xe8e8e2, nariz: 0x9aa0a6, boca: 0xa05060, lengua: 0xc07080, dientes: 0xf4f0e8 },
  movimiento: mov(["nadar", "comer", "alerta", "calma"], [0.9, supuesto("nuestro")], COLA_CETACEO, ["sorbe y atrapa peces (bacalao polar), calamares y gambas, a menudo cerca del fondo", real(`${NOAA("beluga-whale")}; Heide-Jørgensen & Teilmann 1994, Meddr Grønland Biosci 39:195`)]),
  medidas: [
    med("blanca de adulta (las crías nacen grises y aclaran con los años)", real(NOAA("beluga-whale"))),
    med("sin aleta dorsal, con una cresta baja en el lomo: nada bajo el hielo sin rozarlo", real(`${W("Beluga_whale")}; ${NOAA("beluga-whale")}`)),
    med("melón grande y blando que cambia de forma al emitir sonidos; cuello que gira, con las cervicales sin soldar", real(W("Beluga_whale"))),
    med("aletas pectorales anchas y cortas; un espiráculo (odontoceto)", real(`${W("Beluga_whale")}; ${W("Toothed_whale")}`)),
    med("columna en bloques; pelvis vestigial", BLOQUES),
    med("cara: ojo, párpado y mandíbula", CARA),
    med("proporciones del cuerpo", PROP),
  ],
});

const gaviotaMarfil = ave({
  id: "gaviota-marfil", nombre: "Gaviota marfil", latin: "Pagophila eburnea", donde: "aire, hielo y nunatak",
  largo: dato(0.42, real(`${W("Ivory_gull")}: 40–43 cm, envergadura de 108–120 cm y 450–700 g`)),
  cabeza: { craneo: { l: 0.11, w: 0.11, h: 0.11 }, mandibula: { l: 0.16, w: 0.035, h: 0.02 }, ojo: 0.025, ojoEn: [0.95, 0.15, 0.6] },
  pico: { l: 0.09, w: 0.035, h: 0.035 },
  cuello: [{ l: 0.06, w: 0.085, h: 0.085 }, { l: 0.05, w: 0.085, h: 0.085 }],
  toracica: { l: 0.3, w: 0.19, h: 0.19 }, lumbar: { l: 0.12, w: 0.16, h: 0.16 }, pelvis: { l: 0.08, w: 0.13, h: 0.13 }, cola: { l: 0.06, w: 0.1, h: 0.04 }, timoneras: [0.17, 0.15],
  ala: [0.34, 0.4, 0.56], cuerda: [0.24, 0.28, 0.22], patas: [0.07, 0.09, 0.07], grosorPata: 0.018,
  paleta: { plumas: 0xfbfbf6, vientre: 0xffffff, remeras: 0xf4f4ee, patas: 0x15161a, pico: 0x5a6a78, cabeza: 0xfbfbf6, mandibula: 0xd8c040, ojo: 0x050505, parpado: 0xfbfbf6, boca: 0x8a4a50, lengua: 0xc07080 },
  movimiento: mov(["andar", "volar", "comer", "alerta", "calma"], [2, supuesto("nuestro")], ["anda bien sobre el hielo con sus patas cortas; vuela ligera, como un charrán", real(W("Ivory_gull"))], ["atrapa peces pequeños de la superficie y come carroña: los restos de las focas que deja el oso", real(`${W("Ivory_gull")}; Mallory et al. 2008, Ivory Gull (Pagophila eburnea), The Birds of North America`)], [3.5, supuesto("nuestro")], 0.55),
  medidas: [
    med("toda blanca de adulta: la única gaviota blanca entera", real(W("Ivory_gull"))),
    med("patas cortas y negras; pico gris azulado con la punta amarilla; ojo oscuro", real(W("Ivory_gull"))),
    med("envergadura de 108–120 cm: las alas, unas 2,7 veces el largo del cuerpo", real(W("Ivory_gull"))),
    med("ala con húmero, radio y cúbito y mano; las primarias en la mano y las secundarias en el antebrazo", real(W("Flight_feather"))),
    med("proporciones del cuerpo", PROP),
  ],
});

const arao = ave({
  id: "arao", nombre: "Arao de Brünnich", latin: "Uria lomvia", donde: "acantilado, mar y borde del hielo",
  largo: dato(0.44, real(`${W("Thick-billed_murre")}: 40–48 cm, envergadura de 64–75 cm y ~1 kg`)),
  cabeza: { craneo: { l: 0.12, w: 0.12, h: 0.12 }, mandibula: { l: 0.18, w: 0.04, h: 0.025 }, ojo: 0.025, ojoEn: [0.95, 0.15, 0.6] },
  pico: { l: 0.09, w: 0.045, h: 0.05 },
  cuello: [{ l: 0.06, w: 0.1, h: 0.1 }, { l: 0.05, w: 0.1, h: 0.1 }],
  toracica: { l: 0.32, w: 0.22, h: 0.22 }, lumbar: { l: 0.13, w: 0.19, h: 0.19 }, pelvis: { l: 0.08, w: 0.15, h: 0.15 }, cola: { l: 0.04, w: 0.08, h: 0.03 }, timoneras: [0.06, 0.08],
  ala: [0.2, 0.23, 0.32], cuerda: [0.13, 0.15, 0.12], patas: [0.07, 0.08, 0.06], grosorPata: 0.022,
  adornos: [{ id: "linea-pico", padre: "pico", en: [0.024, 0.008, 0] as const, tam: [0.002, 0.006, 0.07] as const, color: "linea", espejo: true }],
  paleta: { plumas: 0x15161a, vientre: 0xf6f6f2, remeras: 0x101114, patas: 0x2a2a2a, pico: 0x111111, cabeza: 0x15161a, mandibula: 0x111111, ojo: 0x050505, parpado: 0x15161a, boca: 0x8a4a50, lengua: 0xc07080, linea: 0xf0f0ea },
  movimiento: mov(["andar", "nadar", "volar", "comer", "alerta", "calma"], [2.5, supuesto("nuestro")], ["de pie erguido sobre los tarsos en la cornisa; vuela con aleteo rápido y directo, y bajo el agua «vuela» con las alas", real(`${W("Thick-billed_murre")}; Gaston & Hipfner 2000, Thick-billed Murre (Uria lomvia), The Birds of North America 497`)], ["bucea hasta 100–200 m persiguiendo peces (bacalao polar) y crustáceos, y los traga enteros", real(`${W("Thick-billed_murre")}; Gaston & Hipfner 2000`)], [8, supuesto("nuestro: aleteo rápido de álcido")], 0.5),
  medidas: [
    med("negro por arriba y blanco por abajo; pico grueso con una línea blanca en la comisura", real(W("Thick-billed_murre"))),
    med("alas cortas (64–75 cm de envergadura para ~1 kg): vuela con mucho gasto y bucea muy bien", real(`${W("Thick-billed_murre")}; Elliott et al. 2013, PNAS 110:9380`)),
    med("se tiene erguido, con las patas atrás, como un pingüino (con el que no tiene parentesco: convergencia)", real(W("Auk"))),
    med("ala con húmero, radio y cúbito y mano; las primarias en la mano y las secundarias en el antebrazo", real(W("Flight_feather"))),
    med("proporciones del cuerpo", PROP),
  ],
});

export const ANIMALES_S1_ARTICO: readonly Morfologia[] = [focaAnillada, beluga, gaviotaMarfil, arao];
