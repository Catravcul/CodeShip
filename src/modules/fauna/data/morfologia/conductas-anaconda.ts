import { actor, cosa, grupo, momentos, p, type Conducta } from "./conductas";
import { ADW, LARGO_ADULTA, LARGO_CRIA } from "./anaconda";
import { real } from "./tipos";

/**
 * LAS CONDUCTAS DE LA ANACONDA VERDE (T38; Berón 2026-12-09, D22: «la anaconda y cada animal que se vaya a agregar debe
 * cumplir con su catálogo propio obligatorio»). Medidas en largos de la hembra adulta (4,6 m, `anaconda.ts`).
 *
 * Real (Animal Diversity Web, Eunectes murinus; Rivas y Burghardt 2005, J. Comp. Psychol. 119: 447–454, el sistema de
 * apareamiento): las bolas de apareamiento de hasta 13 machos alrededor de una hembra durante semanas, en la estación
 * seca; el parto de 20–40 crías vivas en agua somera al atardecer, sin cuidado de la madre; la caza al acecho desde el
 * agua, el mordisco y la constricción, la presa tragada entera de cabeza; la defensa enroscada en bola con la cabeza
 * protegida y el almizcle de la cloaca; el letargo enterrada en el barro en la estación seca de los llanos; y la hembra
 * que a veces se come a un macho tras aparearse.
 */
const PI = Math.PI;
const RB = "Rivas y Burghardt 2005, Journal of Comparative Psychology 119: 447–454 (el apareamiento de la anaconda verde en los llanos de Venezuela)";
/** Un macho: unos 3 m, dos tercios de la hembra (Wikipedia, Green anaconda; dimorfismo extremo, ADW). */
const MACHO = 0.65;
const CRIA = LARGO_CRIA / LARGO_ADULTA;

export const CONDUCTAS_ANACONDA: readonly Conducta[] = [
  {
    id: "bola", especie: "anaconda", categoria: "social", tambien: ["reproduccion"], nombre: "La bola de apareamiento",
    describe: "En la estación seca, una hembra en agua somera atrae con su olor a varios machos, mucho más pequeños: hasta trece se enroscan a su alrededor en una bola y buscan su cloaca con la cola. Puede durar semanas; luego los machos se van.",
    fuente: real(`${ADW} («breeding ball», hasta 13 machos, semanas, de marzo a mayo); ${RB}`), medio: "agua", superficie: 0.06, duracion: 14,
    reparto: [
      actor("hembra", "adulto", [p(0, "poner", [0, 0, 0.45], 0)], { nombre: "la hembra, de 4,6 m" }),
      // Each male coils round her body at its own place along it (her head at +0,45, her body back to −0,55).
      ...grupo("macho", "pareja", 4, (i) => {
        const a = (i / 4) * 2 * PI + 0.4;
        const z = 0.25 - 0.22 * i;
        return [p(0, "nadar", [Math.sin(a) * 0.9, 0.01, z + Math.cos(a) * 0.9], a + PI), p(4 + i, "luchar", [i % 2 ? 0.06 : -0.06, 0.03 + 0.015 * i, z], i % 2 ? PI / 2 : -PI / 2)];
      }, () => ({ mide: MACHO, nombre: "macho, de unos 3 m" })),
    ],
    momentos: momentos([[0, "Los machos siguen su rastro de olor"], [4, "Se enroscan en una bola alrededor de ella"], [9, "Así pueden pasar semanas"]]),
  },
  {
    id: "parto", especie: "anaconda", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare crías vivas en el agua",
    describe: "Es ovovivípara: tras unos 7 meses sin apenas comer, al atardecer y en agua somera pare de 20 a 40 crías vivas de unos 70 cm, cada una en una membrana fina que rompe; nadan solas desde el primer momento y la madre no las cuida.",
    fuente: real(`${ADW} (ovovivípara, ~7 meses, 20–40 crías, en agua somera por la tarde, sin cuidado parental)`), medio: "agua", superficie: 0.06, duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "poner", [0, 0, 0], 0)]),
      ...grupo("cria", "cria", 4, (i) => [p(0, "quieto", [0.08, 0.01, -0.55], 0, { visible: false }), p(2 + 2.5 * i, "calma", [0.1, 0.01, -0.6], 0, { visible: true }), p(3.2 + 2.5 * i, "nadar"), p(6 + 2.5 * i, undefined, [0.9 - 0.5 * i, 0.02, -0.9 - 0.3 * i], 2.4 - i * 0.5)], () => ({ mide: CRIA, nombre: "cría recién nacida, de 70 cm" })),
      ...grupo("membrana", "huevo", 4, (i) => [p(0, "quieto", [0.1, 0.01, -0.6], 0, { visible: false }), p(1.6 + 2.5 * i, "latir", undefined, undefined, { visible: true }), p(2 + 2.5 * i, "abrir"), p(3.2 + 2.5 * i, undefined, undefined, undefined, { visible: false })], () => ({ forma: "huevo", mide: 0.05, color: 0xe8e0c8, nombre: "membrana fina (no es un huevo de cáscara)" })),
    ],
    momentos: momentos([[0, "Al atardecer, en agua somera"], [2, "Cada cría nace en su membrana y la rompe"], [6, "Nadan solas: la madre no las cuida"]]),
  },
  {
    id: "emboscada", especie: "anaconda", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza al acecho desde el agua",
    describe: "Espera quieta bajo el agua, con solo los ojos y las narinas fuera; cuando una presa se acerca a beber, la muerde, se enrolla en ella y aprieta hasta pararle la respiración y el corazón; luego la traga entera, de cabeza.",
    fuente: real(`${ADW} (emboscada a cualquier hora, mordisco y constricción, muerte por paro respiratorio y circulatorio, tragada de cabeza)`), medio: "agua", superficie: 0.06, duracion: 16,
    reparto: [
      actor("anaconda", "adulto", [p(0, "quieto", [0, 0, -0.6], 0.2), p(4.5, "morder", [0.05, 0, 0.05], 0.15), p(6, "luchar", [0.1, 0, 0.15], 0.3), p(11, "comer")]),
      actor("presa", "presa", [p(0, "andar", [-0.9, 0, 1.0], 2.3), p(3, "comer", [-0.1, 0, 0.55], 2.6), p(5.5, "alerta"), p(6, "quieto", [0.05, 0.03, 0.42], 2.6), p(11, undefined, [0.02, 0.02, 0.4], 3.0, { escala: 0.8 }), p(14, undefined, undefined, undefined, { visible: false })], { especie: "ansar", mide: 0.16, nombre: "ave que bebe en la orilla (figura del ánsar indio, a su tamaño real)" }),
    ],
    momentos: momentos([[0, "Al acecho: solo asoman los ojos y las narinas"], [4.5, "Muerde"], [6, "Se enrolla y aprieta (constricción)"], [11, "La traga entera, de cabeza"]]),
  },
  {
    id: "defensa", especie: "anaconda", categoria: "defensa", nombre: "Se enrosca en bola y suelta almizcle",
    describe: "Atacada en tierra, se enrosca en una bola con la cabeza protegida o alzada para morder, bufa con la boca abierta y suelta un olor fuerte por las glándulas de la cloaca; si puede, se escapa al agua o se mete en el barro. Las jóvenes muerden a menudo.",
    fuente: real(`${ADW} («coil up into a ball», el olor de las glándulas de la cloaca, se esconde en el barro o huye al agua)`), medio: "tierra", duracion: 12,
    reparto: [
      actor("anaconda", "adulto", [p(0, "andar", [0, 0, -0.4], 0), p(2.5, "amenaza", [0, 0, -0.2], 0.6), p(9, "andar", [-0.4, 0, -1.4], PI + 0.4)]),
      actor("depredador", "depredador", [p(0, "andar", [1.6, 0, 1.4], -2.4), p(2.5, "alerta", [0.7, 0, 0.6], -2.4), p(6, "andar", [1.8, 0, 1.6], 0.8)], { especie: "leopardo", mide: 0.37, nombre: "jaguar (figura del leopardo de las nieves, a su tamaño real)" }),
      cosa("almizcle", "otra-especie", "tinta", 0.35, [p(0, "quieto", [0, 0.05, -0.7], 0, { visible: false }), p(4, undefined, undefined, undefined, { visible: true }), p(9, undefined, undefined, undefined, { visible: false })], { color: 0x8a7a3a, nombre: "almizcle de la cloaca" }),
    ],
    momentos: momentos([[0, "Un jaguar se acerca"], [2.5, "Se enrosca en bola, la cabeza alzada, y bufa"], [4, "Suelta almizcle por la cloaca"], [9, "Se escapa"]]),
  },
  {
    id: "barro", especie: "anaconda", categoria: "sueno", tambien: ["nido"], nombre: "Aletargada en el barro",
    describe: "En los llanos, cuando el agua se seca, se entierra en el barro de una charca y se queda aletargada hasta que vuelven las lluvias; en los ríos sigue activa todo el año. Sin párpados, duerme con los ojos abiertos tras su escama transparente.",
    fuente: real(`${ADW} (en la sabana se entierra en el barro y aletarga en la estación seca; las de los ríos siguen activas); Wikipedia, https://en.wikipedia.org/wiki/Snake (sin párpados: la «brille»)`), medio: "tierra", duracion: 12,
    reparto: [
      actor("anaconda", "adulto", [p(0, "andar", [0.8, 0, 1.0], PI + 0.6), p(3, "excavar", [0.1, 0, 0.1], PI + 0.3), p(6, "dormir", [0, -0.02, 0], 0.3)]),
      cosa("barro", "nido", "barro", 0.9, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.6 }), p(6, undefined, undefined, undefined, { escala: 1 })], { color: 0x5a4a30, nombre: "el barro de la charca que se seca" }),
    ],
    momentos: momentos([[0, "La charca se seca"], [3, "Se entierra en el barro"], [6, "Aletargada hasta las lluvias, con los ojos abiertos"]]),
  },
  {
    id: "canibalismo", especie: "anaconda", categoria: "alimentacion", tambien: ["reproduccion"], nombre: "La hembra se come a un macho",
    describe: "Tras la bola de apareamiento, la hembra, que pasará los siete meses de gestación casi sin comer, a veces se come a uno de los machos: la mitad de su tamaño o menos, lo constriñe y lo traga como a cualquier presa.",
    fuente: real(`${ADW} (las hembras se comen a menudo a machos en las agregaciones de apareamiento); ${RB}`), medio: "agua", superficie: 0.06, duracion: 14,
    reparto: [
      actor("hembra", "adulto", [p(0, "nadar", [-0.6, 0, -0.6], 0.7), p(3, "morder", [-0.1, 0, -0.1], 0.6), p(4.5, "luchar"), p(9, "comer")]),
      actor("macho", "presa", [p(0, "nadar", [0.3, 0.01, 0.4], 2.2), p(3, "quieto", [0.1, 0.02, 0.2], 2.4), p(9, undefined, undefined, undefined, { escala: 0.8 }), p(13, undefined, undefined, undefined, { visible: false })], { mide: MACHO * 0.8, nombre: "un macho, de unos 2,5 m" }),
    ],
    momentos: momentos([[0, "Después del apareamiento"], [3, "Muerde a un macho"], [4.5, "Lo constriñe"], [9, "Y se lo traga: comida para la gestación"]]),
  },
];
