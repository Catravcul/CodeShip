import { cuadrupedo } from "./vertebrado";
import { dato, real, supuesto, type Morfologia } from "./tipos";
import { BLOQUES, PROP, W, ampliar, cuernos, garras, med } from "./santuario3-comun";

/**
 * EL WENDIGO, GUARDIÁN DEL GLACIAR DEL 1 (Berón 2026-12-17 10:20 y 11:25, R5 y R9; sanctuary-one/data/wendigo.ts, su
 * dibujo grande en adapters/three/wendigo.ts). Ficción: el gigante demacrado del invierno de los relatos algonquinos,
 * con la imagen de Berón: cráneo de ciervo con cornamenta ancha, crin negra, piel gris rojiza pegada a las costillas,
 * brazos larguísimos con garras, patas digitígradas y la cola que pidió. Aquí, su figura de la librería (el retrato de
 * «Personajes», H7): el cuadrúpedo de `vertebrado.ts` encorvado, con los brazos más largos que las piernas, como anda
 * él (casi a cuatro patas). L = 1,6 m (del hocico a la cadera, encorvado); de pie mide 4,6 m.
 */
const WE = W("Wendigo");

const COLA = [0.22, 0.2, 0.18, 0.16, 0.14, 0.12];

const BASE = cuadrupedo({
  id: "wendigo",
  nombre: "Wendigo (héroe del 1; ficción)",
  latin: "Wendigo (ficción, del folclore algonquino)",
  donde: "el casquete de los osos del santuario de hielo y la banquisa del polo (héroe)",
  largo: dato(1.6, supuesto("nuestro: 1,6 m del hocico a la cadera, encorvado; 4,6 m de pie, el largo de la anaconda adulta (sanctuary-one/data/wendigo.ts)")),
  cabeza: { craneo: { l: 0.16, w: 0.12, h: 0.12 }, hocico: { l: 0.14, w: 0.07, h: 0.06 }, mandibula: { l: 0.2, w: 0.07, h: 0.03 }, ojo: 0.022, ojoEn: [0.75, 0.35, 0.5] },
  cuello: { l: 0.22, w: 0.09, h: 0.1 },
  cuelloAlza: 0.35,
  // Demacrado: el pecho estrecho y hondo (las costillas se le ven), la cintura hundida.
  toracica: { l: 0.3, w: 0.2, h: 0.24 },
  lumbar: { l: 0.16, w: 0.12, h: 0.13 },
  pelvis: { l: 0.1, w: 0.17, h: 0.12 },
  cola: COLA.map((l, i) => {
    const w = 0.05 * (1 - i / COLA.length) + 0.015;
    return { l, w, h: w };
  }),
  // Los brazos más largos que las piernas (casi le llegan al suelo de pie).
  delanteras: [0.1, 0.42, 0.38, 0.16],
  traseras: [0.36, 0.36, 0.22],
  grosorPata: 0.045,
  plantigrado: false,
  colaReposo: -0.3,
  paleta: { pelo: 0x181515, lomo: 0x5b4444, vientre: 0x6a4c48, cabeza: 0xe4dccd, hocico: 0xe4dccd, mandibula: 0xd8cfbe, pies: 0x2e2626, nariz: 0x2a2420, ojo: 0x0c1418, parpado: 0x2e2626, boca: 0x3a1414, lengua: 0x5a2020, pupila: 0x0a0a0a, piel: 0x5b4444, costillas: 0x7a3a36, cuerno: 0x3b2e22, garras: 0x101010, tela: 0x46432a },
  movimiento: {
    gestos: ["andar", "correr", "comer", "alerta", "calma"],
    pasoHz: dato(0.15, supuesto("nuestro: un paso cada ~7 s a su talla de guardián; a tamaño de persona, como un humano que acecha")),
    marcha: dato("anda encorvado, casi a cuatro patas, los brazos larguísimos colgando y balanceándose; con el grimorio de la magnate, vuela", supuesto(`${WE} (el gigante demacrado que vaga en la nieve); la imagen de Berón (2026-12-17)`)),
    come: dato("en los relatos, un hambre que nunca se sacia; en el santuario no caza: come con las garras lo que comen todos", supuesto(`${WE}; que coma en el santuario, nuestro`)),
  },
  medidas: [
    med("gigante demacrado del invierno: la piel tensa sobre los huesos, los labios comidos, los ojos hundidos; en algunos relatos, con cornamenta de ciervo", real(`${WE}; Johnston 1990, «Ojibway Heritage» (Basil Johnston), cap. «Windigo»`)),
    med("cráneo de ciervo con cornamenta ancha de muchas puntas, crin negra, piel gris rojiza con las costillas, brazos larguísimos con cuatro garras, patas digitígradas, taparrabos raído", supuesto("la imagen de Berón (2026-12-17)")),
    med("la cola larga y fina con un mechón al final", supuesto("Berón 2026-12-17: «agrégale una cola»")),
    med("héroe: liberado mide 3,5 m con las astas (en escena, el cuerpo esculpido de 4,6 m dibujado a 3,5 m); ya no es gigante", supuesto("lámina de Berón de su forma liberada (2026-12-26): 3,50 m (aprox.); antes 3 m (Berón 2026-12-17 21:03: «dejará de ser un gigante y pasará a ser 3 m de alto y pasa a ser héroe»)")),
    med("las patas digitígradas (anda sobre los dedos, el talón alto), como los ciervos y los lobos", real(W("Digitigrade"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

/** El Wendigo de la librería: el cuadrúpedo encorvado con su cornamenta y sus garras. */
export const WENDIGO_MORF: Morfologia = {
  ...ampliar(BASE, {
    huesos: [
      ...cuernos({ en: [0.04, 0.06, -0.05], base: [-0.6, 0, -0.5], tramos: 4, largo: 0.12, grosor: [0.02, 0.006], curva: [-0.3, 0.15, 0.25], color: "cuerno" }),
      ...garras({ mano: 0.07, pie: 0.07, g: 0.05, n: 4, largo: 0.05, pies: true }),
      { id: "costillas", padre: "columna-0", rol: "adorno", en: [0, -0.02, 0], tam: [0.205, 0.18, 0.22], color: "costillas" },
      { id: "taparrabos", padre: "columna-1", rol: "adorno", en: [0, -0.08, -0.05], tam: [0.14, 0.14, 0.02], color: "tela" },
    ],
  }),
  // (The 1's hero, drawn at 3 m by adapters/three/wendigo.ts, not by the 1's catalogue of models.)
  santuario: 1,
};
