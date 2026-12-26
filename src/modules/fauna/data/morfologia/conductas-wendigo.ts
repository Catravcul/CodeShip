import { actor, cosa, momentos, p, type Conducta } from "./conductas";
import { supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DEL WENDIGO, HÉROE DEL 1 (R5, R9; héroe de 3 m desde Berón 2026-12-17 21:03, ya no recoge al cerdo; reglas.md §1.8, D22: su catálogo propio obligatorio;
 * `wendigo.ts`). El Wendigo es ficción: cada conducta sale de los relatos (Wikipedia, «Wendigo») o es su papel de
 * guardián en el santuario (nuestro), y lo dice su fuente. Medidas en largos suyos (L = 1,6 m, encorvado).
 */
const WE = "Wikipedia, «Wendigo», https://en.wikipedia.org/wiki/Wendigo";
const PI = Math.PI;

export const CONDUCTAS_WENDIGO: readonly Conducta[] = [
  {
    id: "ronda", especie: "wendigo", categoria: "defensa", tambien: ["social"], nombre: "Anda su ronda por el hielo",
    describe: "Encorvado, con los brazos larguísimos colgando y balanceándose, da su ronda de héroe (3,5 m liberado) por el casquete de los osos; en el polo, por la banquisa.",
    fuente: supuesto("nuestro (Berón 2026-12-17 21:03: ya no es gigante ni guardián, es héroe de 3 m); su andar, el de los relatos: un gigante que vaga por la nieve"), medio: "tierra", duracion: 12,
    reparto: [actor("wendigo", "adulto", [p(0, "andar", [-2, 0, 0], PI / 2), p(6, undefined, [0, 0, 0]), p(12, undefined, [2, 0, 0])])],
    momentos: momentos([[0, "Sale a su ronda"], [6, "Rodea los casquetes por fuera"]]),
  },
  {
    id: "juega", especie: "wendigo", categoria: "social", nombre: "Duelo amistoso con otro Wendigo",
    describe: "Héroe del 1 (nivel 5 del macrocosmos): frente al Wendigo del bando contrario finta, esquiva y le lanza un soplo helado que no hace daño, solo le gasta la energía; el que se queda sin ella se tumba, riendo, y se rinde.",
    fuente: supuesto("nuestro (Berón 2026-12-17 21:03: los héroes del macrocosmos; las guerras son en modo juego, con hechizos que dejan sin energía de forma amigable; docs/design/macrocosmos.md)"), medio: "tierra", duracion: 12,
    reparto: [
      actor("wendigo", "adulto", [p(0, "alerta", [-1, 0, 0], PI / 2), p(4, "correr", [-0.5, 0, 0.5]), p(8, "calma", [-0.5, 0, 0])]),
      actor("rival", "adulto", [p(0, "alerta", [1, 0, 0], -PI / 2), p(4, "correr", [0.5, 0, -0.5]), p(8, "tumbado", [0.6, 0, 0])], { nombre: "el Wendigo del otro bando" }),
    ],
    momentos: momentos([[0, "Se miden"], [4, "Fintas y soplos helados"], [8, "El rival se tumba y se rinde"]]),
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
