import { ave, cetaceo, cuadrupedo, pinnipedo } from "./vertebrado";
import { dato, real, supuesto, type Fuente, type Medida, type Morfologia, type Movimiento } from "./tipos";

/**
 * LOS ANIMALES DEL SANTUARIO 1 (docs/design/santuario1.md), por huesos: los del mar (ballena jorobada, orca, delfín
 * mular, foca de Weddell), el oso polar y el petrel níveo. Su largo es el de su modelo del catálogo
 * (`sanctuary-one/data/models/base.ts`, con las mismas fuentes). El resto, en `PENDIENTES` (index.ts).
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
const AGUA = ["nadar", "comer", "alerta", "calma"] as const;
const COLA_CETACEO: [string, Fuente] = ["ondula la cola de arriba abajo, no de lado como los peces; la onda crece hacia la aleta caudal", real(W("Cetacea"))];

const ballena = cetaceo({
  id: "ballena", nombre: "Ballena jorobada", latin: "Megaptera novaeangliae", donde: "mar y globo",
  largo: dato(15, real(`${W("Humpback_whale")}: el adulto mide en general 14–15 m; ${NOAA("humpback-whale")}`)),
  cabeza: { craneo: { l: 0.26, w: 0.16, h: 0.12 }, mandibula: { l: 0.27, w: 0.17, h: 0.06 }, ojo: 0.012, ojoEn: [1, -0.25, 0.2], espiraculos: 2 },
  cuello: { l: 0.03, w: 0.15, h: 0.13 }, toracica: { l: 0.22, w: 0.2, h: 0.2 }, lumbar: { l: 0.18, w: 0.17, h: 0.17 },
  caudal: [{ l: 0.1, w: 0.11, h: 0.12 }, { l: 0.08, w: 0.05, h: 0.09 }, { l: 0.05, w: 0.03, h: 0.06 }],
  aletaCaudal: { envergadura: 0.3, cuerda: 0.07 }, aletaDorsal: { alto: 0.02, largo: 0.05, donde: 0.7 },
  aletaPectoral: { huesos: [0.06, 0.08, 0.19], cuerda: 0.05 },
  adornos: [
    { id: "garganta", padre: "mandibula", en: [0, -0.035, 0.13], tam: [0.16, 0.02, 0.24], color: "pliegues" },
    ...[0, 1, 2, 3].map((i) => ({ id: `pliegue-${i}`, padre: "mandibula", en: [(i - 1.5) * 0.035, -0.047, 0.13] as const, tam: [0.006, 0.004, 0.24] as const, color: "lomo" })),
    ...[0, 1, 2, 3, 4].map((i) => ({ id: `tuberculo-${i}`, padre: "craneo", en: [(i % 2 ? 1 : -1) * 0.03, 0.062, 0.06 + i * 0.035] as const, tam: [0.012, 0.008, 0.012] as const, color: "tuberculo" })),
    { id: "barbas", padre: "craneo", en: [0, -0.068, 0.13], tam: [0.1, 0.03, 0.2], color: "barbas" },
  ],
  paleta: { lomo: 0x2a3038, vientre: 0xd8dce0, cabeza: 0x2a3038, mandibula: 0x2a3038, aleta: 0xc8ccd0, boca: 0x8a4a50, lengua: 0xc07080, ojo: 0x101010, parpado: 0x2a3038, nariz: 0x15181c, pliegues: 0xb8bcc0, barbas: 0x3a3530, tuberculo: 0x3a4048 },
  movimiento: mov(AGUA, [0.25, supuesto("nuestro: un golpe de cola cada 4 s nadando sin prisa")], COLA_CETACEO, ["abre la boca casi en ángulo recto y traga agua y kril: la garganta plisada se hincha; luego la filtra por las barbas", real(`${W("Humpback_whale")}: «gulp feeders», 14–35 pliegues ventrales`)]),
  medidas: [
    med("aletas pectorales de un tercio del largo, con húmero, radio y cúbito y los dedos largos", real(`${W("Humpback_whale")}: «flippers, each around one-third of its body length»`)),
    med("aleta dorsal corta, de casi nada a algo larga y curva; aleta caudal de borde dentado", real(W("Humpback_whale"))),
    med("tubérculos en la cabeza, de 5–10 cm; 14–35 pliegues en la garganta; dos espiráculos (misticeto)", real(W("Humpback_whale"))),
    med("pelvis vestigial suelta en la musculatura, sin patas traseras", real(W("Cetacea"))),
    med("cabeza 0,26 L; columna en bloques: cervical corta (7 vértebras), torácica, lumbar y tres caudales", BLOQUES),
    med("cara: ojo junto a la comisura, párpado y mandíbula", CARA),
    med("proporciones del cuerpo", PROP),
  ],
});

const orca = cetaceo({
  id: "orca", nombre: "Orca", latin: "Orcinus orca", donde: "mar",
  largo: dato(8, real(`${W("Orca")}: los machos, de 6 a 8 m; ${NOAA("killer-whale")}`)),
  cabeza: { craneo: { l: 0.15, w: 0.17, h: 0.15 }, mandibula: { l: 0.15, w: 0.15, h: 0.05 }, ojo: 0.012, ojoEn: [1, -0.05, 0.45], espiraculos: 1 },
  cuello: { l: 0.03, w: 0.18, h: 0.18 }, toracica: { l: 0.24, w: 0.22, h: 0.22 }, lumbar: { l: 0.22, w: 0.18, h: 0.19 },
  caudal: [{ l: 0.1, w: 0.12, h: 0.14 }, { l: 0.08, w: 0.05, h: 0.09 }, { l: 0.05, w: 0.03, h: 0.06 }],
  aletaCaudal: { envergadura: 0.26, cuerda: 0.06 }, aletaDorsal: { alto: 0.225, largo: 0.08, donde: 0.12 },
  aletaPectoral: { huesos: [0.025, 0.035, 0.07], cuerda: 0.07 },
  adornos: [
    { id: "parche-ojo", padre: "craneo", en: [0.087, 0.03, 0.06], tam: [0.006, 0.035, 0.07], color: "parche", espejo: true },
    { id: "montura", padre: "columna-1", en: [0, 0.095, -0.12], tam: [0.15, 0.006, 0.08], color: "montura" },
    { id: "dientes", padre: "mandibula", en: [0.06, 0.028, 0.09], tam: [0.01, 0.012, 0.1], color: "dientes", espejo: true },
  ],
  paleta: { lomo: 0x15161a, vientre: 0xf2f2f0, cabeza: 0x15161a, mandibula: 0xf2f2f0, aleta: 0x15161a, parche: 0xf2f2f0, montura: 0x8a8c90, ojo: 0x050505, parpado: 0x15161a, nariz: 0x050505, boca: 0xa05060, lengua: 0xc07080, dientes: 0xf4f0e8 },
  movimiento: mov(AGUA, [1, supuesto("nuestro")], COLA_CETACEO, ["muerde y desgarra con sus dientes cónicos; caza en grupo", real(W("Orca"))]),
  medidas: [
    med("aleta dorsal del macho de unos 1,8 m, más del doble que la de la hembra", real(`${W("Orca")}: «those of males about 1.8 m high»`)),
    med("aletas pectorales grandes y redondeadas, como palas", real(W("Orca"))),
    med("mancha blanca oval tras el ojo, montura gris tras la dorsal, vientre y mandíbula blancos", real(W("Orca"))),
    med("un espiráculo (odontoceto); dientes cónicos", real(W("Toothed_whale"))),
    med("columna en bloques; pelvis vestigial", BLOQUES),
    med("cara: ojo, párpado y mandíbula", CARA),
    med("proporciones del cuerpo", PROP),
  ],
});

const delfin = cetaceo({
  id: "delfin", nombre: "Delfín mular", latin: "Tursiops truncatus", donde: "mar y globo",
  largo: dato(2.8, real(`${NOAA("common-bottlenose-dolphin")}: 1,8–3,8 m`)),
  cabeza: { craneo: { l: 0.1, w: 0.12, h: 0.12 }, mandibula: { l: 0.17, w: 0.09, h: 0.035 }, ojo: 0.014, ojoEn: [1, -0.15, 0.35], espiraculos: 1 },
  cuello: { l: 0.03, w: 0.13, h: 0.13 }, toracica: { l: 0.24, w: 0.16, h: 0.18 }, lumbar: { l: 0.24, w: 0.13, h: 0.15 },
  caudal: [{ l: 0.12, w: 0.08, h: 0.1 }, { l: 0.08, w: 0.04, h: 0.07 }],
  aletaCaudal: { envergadura: 0.22, cuerda: 0.06 }, aletaDorsal: { alto: 0.09, largo: 0.1, donde: 0.05 },
  aletaPectoral: { huesos: [0.03, 0.04, 0.07], cuerda: 0.05 },
  adornos: [
    { id: "rostro", padre: "craneo", en: [0, -0.035, 0.12], tam: [0.05, 0.035, 0.07], color: "cabeza" },
    { id: "melon", padre: "craneo", en: [0, 0.03, 0.08], tam: [0.1, 0.06, 0.05], color: "cabeza" },
    { id: "dientes", padre: "mandibula", en: [0.03, 0.02, 0.11], tam: [0.006, 0.008, 0.09], color: "dientes", espejo: true },
  ],
  paleta: { lomo: 0x6f7f8e, vientre: 0xd8dde2, cabeza: 0x6f7f8e, mandibula: 0xc8ced4, aleta: 0x5f6f7e, ojo: 0x050505, parpado: 0x6f7f8e, nariz: 0x2a3038, boca: 0xa05060, lengua: 0xc07080, dientes: 0xf4f0e8 },
  movimiento: mov(AGUA, [1.5, supuesto("nuestro")], COLA_CETACEO, ["atrapa peces con los dientes y los traga enteros", real(W("Common_bottlenose_dolphin"))]),
  medidas: [
    med("hocico (rostro) corto y bien marcado bajo el melón", real(W("Common_bottlenose_dolphin"))),
    med("gris por arriba, claro por abajo; aleta dorsal falcada", real(W("Common_bottlenose_dolphin"))),
    med("un espiráculo; dientes cónicos", real(W("Toothed_whale"))),
    med("columna en bloques; pelvis vestigial", BLOQUES),
    med("cara: ojo, párpado y mandíbula", CARA),
    med("proporciones del cuerpo y de las aletas", PROP),
  ],
});

const foca = pinnipedo({
  id: "foca", nombre: "Foca de Weddell", latin: "Leptonychotes weddellii", donde: "mar, globo y hielo",
  largo: dato(3, real(`${W("Weddell_seal")}: miden unos 2,5–3,5 m y pesan 400–600 kg`)),
  cabeza: { craneo: { l: 0.08, w: 0.11, h: 0.09 }, hocico: { l: 0.04, w: 0.07, h: 0.06 }, mandibula: { l: 0.1, w: 0.08, h: 0.03 }, ojo: 0.02, ojoEn: [0.95, 0.15, 0.6] },
  cuello: { l: 0.1, w: 0.14, h: 0.13 }, toracica: { l: 0.3, w: 0.24, h: 0.22 }, lumbar: { l: 0.26, w: 0.22, h: 0.2 }, pelvis: { l: 0.08, w: 0.14, h: 0.13 }, cola: 0.03,
  delanteras: [0.06, 0.05, 0.05, 0.08], traseras: [0.04, 0.07, 0.12], grosorAleta: 0.03,
  adornos: [0, 1, 2].map((i) => ({ id: `bigote-${i}`, padre: "hocico", en: [0.045, 0.005 - i * 0.008, 0.03] as const, tam: [0.05, 0.002, 0.003] as const, color: "bigotes", espejo: true })),
  paleta: { lomo: 0x3a4250, vientre: 0x8a94a0, cabeza: 0x3a4250, mandibula: 0x6a7480, hocico: 0x4a5260, nariz: 0x15181c, aleta: 0x2a3038, ojo: 0x050505, parpado: 0x3a4250, boca: 0x8a4a50, lengua: 0xc07080, bigotes: 0xd8d8d0 },
  movimiento: mov(["andar", "nadar", "comer", "alerta", "calma"], [0.8, supuesto("nuestro")], ["en el hielo avanza ondulando el cuerpo y empujando con las aletas delanteras (no puede poner las traseras bajo el cuerpo); en el agua nada con las traseras de lado a lado", real(W("Earless_seal"))], ["atrapa peces y calamares con los dientes", real(W("Weddell_seal"))]),
  medidas: [
    med("aletas delanteras cortas para su largo", real(`${W("Weddell_seal")}: «short fore flippers relative to their body length»`)),
    med("cara de gato con bigotes muy sensibles (más de 500 terminaciones nerviosas); sin orejas externas", real(`${W("Weddell_seal")}; ${W("Earless_seal")}`)),
    med("gris azulado oscuro por arriba, más claro por abajo", real(W("Weddell_seal"))),
    med("aletas traseras hacia atrás: fémur corto dentro del cuerpo, tibia y peroné y el pie en abanico", real(W("Pinniped"))),
    med("columna en bloques", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

const oso = cuadrupedo({
  id: "oso-polar", nombre: "Oso polar", latin: "Ursus maritimus", donde: "hielo y tierra",
  largo: dato(2.5, real("Polar Bears International, «Polar bear facts»: machos de 2,4–3 m de largo, https://polarbearsinternational.org/polar-bears-changing-arctic/polar-bear-facts/")),
  cabeza: { craneo: { l: 0.12, w: 0.12, h: 0.11 }, hocico: { l: 0.08, w: 0.08, h: 0.07 }, mandibula: { l: 0.16, w: 0.07, h: 0.035 }, ojo: 0.02, ojoEn: [0.9, 0.15, 0.85], orejas: { tam: [0.035, 0.03, 0.015] } },
  cuello: { l: 0.16, w: 0.13, h: 0.14 }, cuelloAlza: 0.25,
  toracica: { l: 0.3, w: 0.24, h: 0.28 }, lumbar: { l: 0.22, w: 0.23, h: 0.27 }, pelvis: { l: 0.12, w: 0.22, h: 0.25 },
  cola: [{ l: 0.05, w: 0.04, h: 0.04 }],
  delanteras: [0.12, 0.15, 0.15, 0.1], traseras: [0.19, 0.17, 0.12], grosorPata: 0.07, plantigrado: true,
  adornos: [0, 1, 2, 3].map((i) => ({ id: `garra-${i}`, padre: "mano-{l}", en: [(i - 1.5) * 0.022, -0.1, 0.01] as const, tam: [0.008, 0.008, 0.03] as const, color: "garras", espejo: true })),
  paleta: { pelo: 0xf2efe6, cabeza: 0xf0ece0, pies: 0xe8e2d4, hocico: 0xf0ece0, nariz: 0x111111, mandibula: 0xe8e2d4, ojo: 0x111111, parpado: 0xe8e2d4, boca: 0x3a2a2a, lengua: 0x8a4a5a, garras: 0x2a2420 },
  movimiento: mov(["andar", "nadar", "comer", "alerta", "calma"], [0.9, supuesto("nuestro: andando a unos 5,5 km/h")], ["paso lateral (trasera, delantera del mismo lado, y luego el otro), plantígrado; nada con las patas delanteras", real(W("Polar_bear"))], ["agacha la cabeza y desgarra con los dientes; come sobre todo focas", real(W("Polar_bear"))]),
  medidas: [
    med("cabeza más alargada y cuello más largo que los otros osos", real(W("Polar_bear"))),
    med("plantígrado: la planta entera en el suelo; patas anchas, de hasta 30 cm", real(W("Polar_bear"))),
    med("orejas pequeñas y redondas; cola corta", real(W("Polar_bear"))),
    med("pelo blanco amarillento sobre piel negra (la nariz y los labios negros)", real(W("Polar_bear"))),
    med("escápula, húmero, radio y cúbito, mano; fémur, tibia y peroné, pie", real(W("Bear"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

const petrel = ave({
  id: "petrel-niveo", nombre: "Petrel níveo", latin: "Pagodroma nivea", donde: "aire, hielo y mar",
  largo: dato(0.35, real(`${W("Snow_petrel")}: 30–40 cm, envergadura de 75–95 cm`)),
  cabeza: { craneo: { l: 0.12, w: 0.12, h: 0.12 }, mandibula: { l: 0.19, w: 0.035, h: 0.02 }, ojo: 0.03, ojoEn: [0.95, 0.15, 0.6] },
  pico: { l: 0.08, w: 0.045, h: 0.035 },
  cuello: [{ l: 0.06, w: 0.09, h: 0.09 }, { l: 0.05, w: 0.09, h: 0.09 }],
  toracica: { l: 0.3, w: 0.2, h: 0.2 }, lumbar: { l: 0.12, w: 0.17, h: 0.17 }, pelvis: { l: 0.08, w: 0.14, h: 0.14 }, cola: { l: 0.06, w: 0.1, h: 0.04 }, timoneras: [0.16, 0.14],
  ala: [0.3, 0.35, 0.5], cuerda: [0.25, 0.3, 0.25], patas: [0.08, 0.12, 0.09], grosorPata: 0.018,
  paleta: { plumas: 0xfafafa, vientre: 0xffffff, remeras: 0xf0f0f0, patas: 0x2a3040, pico: 0x111111, cabeza: 0xfafafa, mandibula: 0x111111, ojo: 0x050505, parpado: 0xfafafa, boca: 0x8a4a50, lengua: 0xc07080 },
  movimiento: mov(["andar", "volar", "comer", "alerta", "calma"], [2, supuesto("nuestro")], ["anda torpe sobre el hielo; vuela aleteando y planeando", supuesto("nuestro, como otros petreles")], ["atrapa kril y peces de la superficie con el pico", real(W("Snow_petrel"))], [5, supuesto("nuestro")], 0.6),
  medidas: [
    med("envergadura de 75–95 cm: las alas, 2,4 veces el largo del cuerpo", real(W("Snow_petrel"))),
    med("todo blanco, con el ojo y el pico negros", real(W("Snow_petrel"))),
    med("ala con húmero, radio y cúbito y mano; las primarias en la mano y las secundarias en el antebrazo", real(W("Flight_feather"))),
    med("pies palmeados (procelariforme)", real(W("Procellariiformes"))),
    med("proporciones del cuerpo", PROP),
  ],
});

export const ANIMALES_S1: readonly Morfologia[] = [ballena, orca, delfin, foca, oso, petrel];
