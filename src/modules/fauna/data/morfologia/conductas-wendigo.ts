import { actor, cosa, momentos, p, type Conducta } from "./conductas";
import { supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DEL WENDIGO, GUARDIÁN DEL GLACIAR DEL 1 (R5, R9; reglas.md §1.8, D22: su catálogo propio obligatorio;
 * `wendigo.ts`). El Wendigo es ficción: cada conducta sale de los relatos (Wikipedia, «Wendigo») o es su papel de
 * guardián en el santuario (nuestro), y lo dice su fuente. Medidas en largos suyos (L = 1,6 m, encorvado).
 */
const WE = "Wikipedia, «Wendigo», https://en.wikipedia.org/wiki/Wendigo";
const PI = Math.PI;

export const CONDUCTAS_WENDIGO: readonly Conducta[] = [
  {
    id: "ronda", especie: "wendigo", categoria: "defensa", tambien: ["social"], nombre: "Anda su guardia por el mar",
    describe: "Encorvado, con los brazos larguísimos colgando y balanceándose, da la vuelta al santuario por el mar, fuera de los edificios-árbol; los cerdos nadan tras sus talones.",
    fuente: supuesto("nuestro (R9, Berón 2026-12-17: el guardián del glaciar hace la guardia de la anaconda); su andar, el de los relatos: un gigante que vaga por la nieve"), medio: "tierra", duracion: 12,
    reparto: [actor("wendigo", "adulto", [p(0, "andar", [-2, 0, 0], PI / 2), p(6, undefined, [0, 0, 0]), p(12, undefined, [2, 0, 0])])],
    momentos: momentos([[0, "Sale a su ronda"], [6, "Rodea los casquetes por fuera"]]),
  },
  {
    id: "recibe", especie: "wendigo", categoria: "crianza", tambien: ["nacimiento"], nombre: "Recoge al cerdo que nace",
    describe: "Cuando el cerdo de la esfera de agua va a nacer, va a su sitio junto a ella, hinca una rodilla y tiende la mano bajo la esfera; recoge al recién nacido, lo deja en el mar y desde entonces lo lleva en su guardia.",
    fuente: supuesto("nuestro (R9, Berón 2026-12-17 11:25: «el nuevo guardián sería quien recoge al emblema»)"), medio: "tierra", duracion: 12,
    reparto: [
      actor("wendigo", "adulto", [p(0, "andar", [-1, 0, 0], PI / 2), p(4, "alerta", [0, 0, 0]), p(6, "erguido"), p(10, "calma")]),
      actor("lechon", "cria", [p(0, "quieto", [0.3, 1.2, 0.4], 0, { visible: false }), p(7, "andar", [0.3, 0, 0.5], 0, { visible: true }), p(10, "andar", [0, 0, -0.5], PI)], { especie: "cerdo", mide: 0.06, nombre: "el cerdo recién nacido", mideFuente: supuesto("nuestro: el lechón (217 m) junto al Wendigo encorvado (L a la escala de guardián)") }),
    ],
    momentos: momentos([[0, "Va a la esfera"], [4, "Se para junto a ella"], [6, "Hinca la rodilla y tiende la mano"], [10, "Deja al cerdo en el mar"]]),
  },
  {
    id: "ventisca", especie: "wendigo", categoria: "defensa", nombre: "Llega con la ventisca",
    describe: "En los relatos llega con el frío y la ventisca del invierno y su hambre no se sacia; aquí no caza: el aliento helado y el silbido entre los árboles anuncian que pasa.",
    fuente: supuesto(`${WE} (el Wendigo, espíritu del invierno, del frío y del hambre); que no cace, nuestro`), medio: "tierra", duracion: 10,
    reparto: [actor("wendigo", "adulto", [p(0, "alerta", [0, 0, 0], 0), p(3, "andar", [0, 0, 1]), p(8, "alerta")])],
    momentos: momentos([[0, "Se levanta la ventisca"], [3, "Pasa, encorvado"]]),
  },
  {
    id: "vuelo", especie: "wendigo", categoria: "defensa", nombre: "Vuela con el grimorio de la magnate",
    describe: "Cada tanto despega y vuela sobre el santuario, inclinado hacia delante, los brazos atrás y las piernas y la cola colgando; luego baja al mar y sigue su ronda.",
    fuente: supuesto("nuestro (Berón 2026-12-17: «al ser guardián tiene el grimorio de la magnate por lo cual puede también volar»)"), medio: "tierra", duracion: 12,
    reparto: [actor("wendigo", "adulto", [p(0, "andar", [0, 0, 0], 0), p(3, "alerta", [0, 0.5, 0.5]), p(8, "calma", [0, 1, 1.5])])],
    momentos: momentos([[0, "Toma impulso"], [3, "Despega"], [8, "Vuela sobre el santuario"]]),
  },
  {
    id: "come", especie: "wendigo", categoria: "alimentacion", nombre: "Come con las manos en el restaurante",
    describe: "En los relatos su hambre no se sacia nunca; en el santuario, en su talla de persona, come con las garras lo que comen todos (la carne cultivada y el pescado), despacio, encorvado sobre el plato.",
    fuente: supuesto(`${WE} (el hambre insaciable del cuento); que coma en el santuario, nuestro`), medio: "tierra", duracion: 10,
    reparto: [
      actor("wendigo", "adulto", [p(0, "andar", [0, 0, -0.5], 0), p(3, "comer", [0, 0, 0]), p(9, "calma")]),
      cosa("plato", "presa", "carcasa", 0.12, [p(0, "quieto", [0, 0, 0.35], 0), p(8, undefined, undefined, undefined, { visible: false })], { nombre: "su plato de carne cultivada" }),
    ],
    momentos: momentos([[0, "Se sienta ante el plato"], [3, "Come con las garras"]]),
  },
  {
    id: "descanso", especie: "wendigo", categoria: "sueno", nombre: "Descansa acurrucado en la nieve",
    describe: "Para descansar se acurruca en la nieve, las rodillas al pecho y los brazos alrededor, quieto como una roca escarchada, con los ojos abiertos.",
    fuente: supuesto(`nuestro, de los relatos del gigante que espera en la nieve (${WE})`), medio: "tierra", duracion: 10,
    reparto: [actor("wendigo", "adulto", [p(0, "andar", [0, 0, 0], 0), p(3, "tumbado"), p(6, "dormir"), p(9, "calma")])],
    momentos: momentos([[0, "Busca un sitio en la nieve"], [3, "Se acurruca"]]),
  },
];
