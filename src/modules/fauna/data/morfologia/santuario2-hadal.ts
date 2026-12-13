import { apendice, med, tronco } from "./santuario2";
import { ANDA, BOCA, CABEZA, NADA, blando, crustaceo, ficha, pez, pieza } from "./santuario2-mas";
import { conducta, type Especie } from "./conductas-s2-mas";
import type { Conducta } from "./conductas";
import { LADO, dato, real, type Hueso, type Morfologia } from "./tipos";

/**
 * LA FAUNA HADAL DE LA FOSA DE LAS SANDWICH DEL SUR EN LA LIBRERÍA DE MORFOLOGÍA (D123, T96; reglas.md §1.8, D22: su
 * catálogo propio obligatorio; aerial-sanctuary/data/fondo-hadal.ts). La holoturia Elpidia, los anfípodos Hirondellea
 * dubia y Eurythenes andhakarae y el pez caracol hadal, vistos en esta fosa por la Five Deeps Expedition (Jamieson et
 * al. 2021, Deep-Sea Research II 194: 104987). Cinco conductas cada uno, de cuatro categorías o más, con su fuente.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const JAM = "Jamieson et al. 2021, Deep-Sea Research II 194: 104987 (fosa de las Sandwich del Sur)";
const LADOS = [-1, 1] as const;
const hadal = (m: Morfologia): Morfologia => ({ ...m, donde: "el fondo de la fosa de las Sandwich del Sur (fauna hadal)" });

/** HOLOTURIA ELPIDIA: transparente y rosada, pequeña, con pies ambulacrales grandes y papilas en el lomo; en manadas sobre el sedimento. */
function esqueletoElpidia(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 4, 0.86, (u) => 0.34 - 0.08 * u, (u) => 0.26 - 0.06 * u, "piel", [0, 0.2, 0.45]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, -0.03, 0.05], [0.26, 0.18, 0.1], "piel", { rango: CABEZA }));
  add(pieza("boca", "cabeza", "mandibula", 0, [0, -0.1, 0.08], [0, -0.01, 0.01], [0.1, 0.035, 0.05], "boca", { rango: BOCA }));
  for (let k = 0; k < 10; k++) add(pieza(`tentaculo-oral-${k}`, "boca", "adorno", 0, [Math.sin((k / 10) * 2 * Math.PI) * 0.05, -0.02, 0.02 + Math.cos((k / 10) * 2 * Math.PI) * 0.025], [0, -0.02, 0], [0.02, 0.04, 0.02], "patas"));
  for (const s of LADOS) {
    apendice(add, `papila-0-${LADO(s)}`, segs[1]!, "tentaculo", s, 0, [s * 0.08, 0.12, 0], [Math.PI - 0.5, 0, -s * 0.3], 2, 0.16, 0.03, "piel", -0.1, 0.5);
    for (let k = 0; k < 5; k++) apendice(add, `pie-${k}-${LADO(s)}`, segs[Math.min(3, Math.floor(k / 1.3))]!, "falsa-pata", s, k, [s * 0.15, -0.11, 0.06 - 0.05 * (k % 2)], [0.1, 0, s * 0.3], 2, 0.1, 0.04, "patas", 0.2, 0.3);
  }
  return hs;
}
export const ELPIDIA = hadal(ficha({
  id: "elpidia", nombre: "Holoturia Elpidia", latin: "Elpidia sp.", maestro: false,
  largo: dato(0.06, real(`${W("Elpidia")} (de 2 a 6 cm); ${JAM}`)),
  esqueleto: esqueletoElpidia(),
  paleta: { piel: 0xf4c8cc, patas: 0xeab4bc, boca: 0x9a6a74 },
  gestos: ANDA, pasoHz: 0.4,
  marcha: dato("anda sobre el sedimento con sus pies ambulacrales, en manadas densas en las cuencas del eje de la fosa", real(JAM)),
  come: dato("traga el sedimento y digiere la nieve marina fresca que se junta en el fondo de la fosa", real(`${JAM}; Glud et al. 2013, Nature Geoscience 6: 284–288`)),
  medidas: [
    med("de las holoturias elpídidas, las que más abundan en las fosas: miles por hectárea en algunas cuencas", real(`${JAM}; Jamieson 2015, The Hadal Zone`)),
    med("cuerpo casi transparente y rosado, blando, con papilas largas en el lomo", real(W("Elpidiidae"))),
    med("es un equinodermo, pariente de las estrellas y los erizos de mar", real(W("Sea_cucumber"))),
    med("vive hasta más de 9 000 m en otras fosas (Kuriles-Kamchatka)", real(W("Elpidia"))),
  ],
}));

/** ANFÍPODO HIRONDELLEA: pequeño, blanco, de cuerpo arqueado; nada en enjambre hacia la carroña. */
function esqueletoAnfipodo(): Hueso[] {
  const hs: Hueso[] = [];
  crustaceo((h) => void hs.push(h), { ancho: 0.16, alto: 0.24, abdomen: 6, patas: 7, pata: 0.26, antena: 0.36 });
  return hs;
}
export const HIRONDELLEA = hadal(ficha({
  id: "hirondellea-dubia", nombre: "Anfípodo Hirondellea", latin: "Hirondellea dubia", maestro: false,
  largo: dato(0.03, real(`Dahl 1959 (la especie); el largo, del género (${W("Hirondellea_gigas")}); ${JAM}`)),
  esqueleto: esqueletoAnfipodo(),
  paleta: { caparazon: 0xf2ece2, patas: 0xe6dccc },
  gestos: NADA, pasoHz: 1.4,
  marcha: dato("nada a ras del fondo con sus pleópodos y llega en minutos, en cientos, a lo que cae", real(JAM)),
  come: dato("carroña: peces y calamares muertos que caen de arriba; también madera y restos de plantas que digiere con sus enzimas", real(`${JAM}; Kobayashi et al. 2012, PLoS ONE 7: e42727 (Hirondellea gigas digiere celulosa)`)),
  medidas: [
    med("uno de los cuatro anfípodos carroñeros que acudieron a las cámaras con cebo de la fosa", real(JAM)),
    med("las Hirondellea viven solo en las fosas, por debajo de ~6 000 m", real(`${W("Hirondellea_gigas")}; Jamieson 2015`)),
    med("es la presa principal del pez caracol hadal", real("Gerringer et al. 2017, Deep-Sea Research I 121: 110–120")),
    med("un crustáceo con el cuerpo aplastado de lado, como las pulgas de playa", real(W("Amphipoda"))),
  ],
}));

/** ANFÍPODO GIGANTE EURYTHENES: grande, rojo anaranjado, con los ojos como manchas. */
function esqueletoEurythenes(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = crustaceo(add, { ancho: 0.18, alto: 0.26, abdomen: 6, patas: 7, pata: 0.3, antena: 0.42 });
  for (const s of LADOS) add(pieza(`ojo-${LADO(s)}`, segs[0]!, "ojo", s, [s * 0.08, 0.06, 0.06], [0, 0, 0], [0.02, 0.07, 0.05], "ojo"));
  return hs;
}
export const EURYTHENES = hadal(ficha({
  id: "eurythenes-andhakarae", nombre: "Anfípodo gigante Eurythenes", latin: "Eurythenes andhakarae", maestro: false,
  largo: dato(0.1, real(`d'Udekem d'Acoz y Havermans 2015 (la especie); el largo, del género (${W("Eurythenes")}); ${JAM}`)),
  esqueleto: esqueletoEurythenes(),
  paleta: { caparazon: 0xd8603a, patas: 0xe08a60, ojo: 0xf0e0c0 },
  gestos: NADA, pasoHz: 1.1,
  marcha: dato("nada largas distancias a ras del fondo siguiendo el olor de la carroña contra la corriente", real(`${W("Eurythenes")}; ${JAM}`)),
  come: dato("carroñero, y caza animales pequeños o lentos cuando los encuentra", real(`${W("Eurythenes")} (necrófago y depredador oportunista)`)),
  medidas: [
    med("su color rojo anaranjado: en la oscuridad sin luz roja es como ser negro", real(W("Eurythenes"))),
    med("Eurythenes es de los anfípodos más grandes del mar, hasta ~15 cm", real(W("Eurythenes"))),
    med("andhakarae: «de la oscuridad» en sánscrito", real("d'Udekem d'Acoz y Havermans 2015")),
    med("lo caza el pez caracol hadal", real("Gerringer et al. 2017, Deep-Sea Research I 121: 110–120")),
  ],
}));

/** PEZ CARACOL HADAL (Liparidae): rosado y translúcido, sin escamas, cabeza grande, cola larga que se afila. */
function esqueletoPezCaracol(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  pez(add, { n: 6, tronco: 0.8, ancho: 0.2, alto: 0.24, cabeza: [0.22, 0.24, 0.2], ojo: 0.05, boca: 0.14, cola: [0.015, 0.1, 0.12] });
  return hs;
}
export const PEZ_CARACOL = hadal(ficha({
  id: "pez-caracol-hadal", nombre: "Pez caracol hadal", latin: "Liparidae sp.", maestro: false,
  largo: dato(0.25, real(`${JAM} (tres especies aún sin nombre); el largo, el de Pseudoliparis swirei, hasta 29 cm (Gerringer et al. 2017, Zootaxa 4358: 161–177)`)),
  esqueleto: esqueletoPezCaracol(),
  paleta: { piel: 0xf0d0d4, aleta: 0xe8c0c8, ojo: 0x303040 },
  gestos: NADA, pasoHz: 0.6,
  marcha: dato("nada despacio a ras del fondo ondulando la cola larga, y se queda flotando quieto sobre la carroña", real(`${W("Snailfish")}; Linley et al. 2016, Deep-Sea Research I 114: 99–110`)),
  come: dato("aspira anfípodos con la boca, abriéndola de golpe", real("Gerringer et al. 2017, Deep-Sea Research I 121: 110–120")),
  medidas: [
    med("en la fosa de las Sandwich del Sur vive en agua bajo cero, −0,05 °C: el pez hadal que más frío aguanta", real("Guinness World Records 2022, «Most cold-tolerant hadal fish» (Five Deeps 2019)")),
    med("el pez más hondo que se ha visto es otro pez caracol, a 8 336 m (fosa de Izu-Ogasawara, 2022)", real(W("Snailfish"))),
    med("sin escamas y casi transparente, con el cráneo sin cerrar y los huesos blandos: aguanta la presión", real(`${W("Mariana_snailfish")}; Wang et al. 2019, Nature Ecology & Evolution 3: 823–833`)),
    med("lleva TMAO en los tejidos, que protege sus proteínas de la presión; por eso los peces no bajan de ~8 200–8 400 m", real("Yancey et al. 2014, PNAS 111: 4461–4465")),
  ],
}));

export const FAUNA_HADAL_MORF: readonly Morfologia[] = [ELPIDIA, HIRONDELLEA, EURYTHENES, PEZ_CARACOL];
export const FAUNA_HADAL: readonly string[] = FAUNA_HADAL_MORF.map((m) => m.id);

const ESPECIES: readonly Especie[] = [
  {
    id: "elpidia", come: { forma: "barro", mide: 0.5, nombre: "el sedimento con la nieve marina" }, cria: { mide: 0.2, nombre: "una larva" },
    cs: [
      ["alimentacion", "tragar-lodo", "Traga el sedimento", "Recoge con los tentáculos de la boca la capa de arriba del sedimento, donde está la nieve marina fresca, y la traga.", JAM],
      ["social", "manada", "En manadas", "Se juntan cientos en las cuencas del eje de la fosa, donde la nieve marina se acumula como en un embudo.", `${JAM}; Glud et al. 2013, Nature Geoscience 6: 284–288`],
      ["defensa", "flotar", "Se suelta del fondo", "Las holoturias abisales, molestadas, se dejan llevar por la corriente o nadan torpes ondulando el cuerpo.", W("Sea_cucumber")],
      ["reproduccion", "huevos-al-agua", "Suelta sus huevos", "Las elpídidas sueltan los huevos y el esperma al agua; las larvas viven en el plancton.", W("Elpidiidae")],
      ["sueno", "quieta", "Quieta sobre el lodo", "Pasa ratos largos quieta, con los pies hundidos en el sedimento, gastando muy poco.", "Jamieson 2015, The Hadal Zone (Cambridge University Press)"],
    ],
  },
  {
    id: "hirondellea-dubia", come: { forma: "carrona", mide: 3, nombre: "un pez muerto" }, cria: { mide: 0.3, nombre: "una cría" },
    cs: [
      ["alimentacion", "a-la-carrona", "A la carroña en minutos", "Huele la carroña que cae y llega con cientos de los suyos; en horas la dejan en los huesos.", JAM],
      ["social", "enjambre", "En enjambre", "Se amontonan sobre la comida, unos encima de otros, sin pelear.", JAM],
      ["defensa", "huir", "Huye de un salto", "Ante el pez caracol se dispara hacia atrás con el abdomen y se esconde en el enjambre.", "Jamieson 2015, The Hadal Zone"],
      ["crianza", "marsupio", "Lleva a las crías en su bolsa", "La hembra de los anfípodos lleva los huevos en una bolsa bajo el pecho (marsupio) hasta que salen las crías.", W("Amphipoda")],
      ["sueno", "ayuno", "Aguanta sin comer", "Entre una carroña y otra pasa semanas casi quieta, con la energía guardada como grasa.", "Jamieson 2015, The Hadal Zone"],
    ],
  },
  {
    id: "eurythenes-andhakarae", come: { forma: "carrona", mide: 1.2, nombre: "un pez muerto" }, cria: { mide: 0.3, nombre: "una cría" },
    cs: [
      ["alimentacion", "carronero", "Carroñero de lejos", "Sigue el rastro del olor contra la corriente durante kilómetros hasta la carroña.", W("Eurythenes")],
      ["caza", "oportunista", "Caza lo que puede", "Si encuentra un animal pequeño o lento, lo agarra con las patas y lo come.", W("Eurythenes")],
      ["defensa", "color-rojo", "Rojo para no verse", "Su rojo no se ve sin luz roja: en el fondo, es como ser negro.", W("Eurythenes")],
      ["crianza", "marsupio", "Las crías en su bolsa", "Como todos los anfípodos, la hembra lleva sus huevos y sus crías en el marsupio.", W("Amphipoda")],
      ["social", "con-otros", "Junto a los pequeños", "En la carroña come junto a los anfípodos pequeños, que se apartan a su paso.", JAM],
    ],
  },
  {
    id: "pez-caracol-hadal", come: { forma: "kril", mide: 0.12, nombre: "un anfípodo", presa: true }, cria: { mide: 0.04, nombre: "un huevo", huevo: true },
    cs: [
      ["caza", "aspirar", "Aspira anfípodos", "Se acerca despacio a los anfípodos de la carroña y los aspira abriendo la boca de golpe.", "Gerringer et al. 2017, Deep-Sea Research I 121: 110–120"],
      ["alimentacion", "junto-al-cebo", "Ronda la carroña", "No come la carroña: espera a su lado a los anfípodos que llegan.", "Linley et al. 2016, Deep-Sea Research I 114: 99–110"],
      ["reproduccion", "huevos-grandes", "Pocos huevos y grandes", "Pone pocos huevos y grandes, de hasta 1 cm, en varias tandas.", "Gerringer et al. 2017, Deep-Sea Research I 121: 110–120"],
      ["social", "varios", "Varios a la vez", "A las cámaras llegan varios a la vez y se toleran, nadando unos junto a otros.", JAM],
      ["sueno", "flotar-quieto", "Flota quieto", "Se queda flotando inmóvil sobre el fondo, ahorrando, con su cuerpo blando y gelatinoso.", W("Snailfish")],
    ],
  },
];
export const CONDUCTAS_S2_HADAL: readonly Conducta[] = ESPECIES.flatMap((e) => e.cs.map((c) => conducta(e, c)));
