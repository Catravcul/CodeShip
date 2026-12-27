import { actor, cosa, fijo, momentos, p, type Conducta } from "./conductas";
import { real } from "./tipos";

/** LAS CONDUCTAS DE LA MARIPOSA DE LA SEDA (`bombyx.ts`), medidas en largos de la adulta. */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const SEDA = W("Silkworm");
const PI = Math.PI;

export const CONDUCTAS_BOMBYX: readonly Conducta[] = [
  {
    id: "metamorfosis", especie: "bombyx", categoria: "metamorfosis", tambien: ["nacimiento"], nombre: "Metamorfosis completa",
    describe: "Del huevo sale una oruga que come morera, muda cuatro veces y se encierra en su capullo de seda; dentro se hace pupa y, si no la matan antes, sale la mariposa.",
    fuente: real(SEDA), medio: "hojarasca", duracion: 16,
    reparto: [
      cosa("huevo", "huevo", "huevo", 0.07, [p(0, "latir", [0, 0.02, 0]), p(3, "abrir"), p(4.5, undefined, undefined, undefined, { visible: false })]),
      actor("larva", "fase", [p(0, "quieto", [0, 0, 0], 0, { visible: false, escala: 0.15 }), p(3.5, "comer", undefined, undefined, { visible: true }), p(8, undefined, undefined, undefined, { escala: 1 }), p(8.5, undefined, undefined, undefined, { visible: false })], { especie: "larva-bombyx", nombre: "gusano de seda" }),
      actor("pupa", "fase", [p(0, "calma", [0, 0, 0], 0, { visible: false }), p(8.5, "calma", undefined, undefined, { visible: true }), p(12, "alerta"), p(13.5, undefined, undefined, undefined, { visible: false })], { especie: "pupa-bombyx", nombre: "pupa en su capullo" }),
      actor("adulto", "adulto", [p(0, "quieto", [0, 0, 0.15], 0, { visible: false, escala: 0.85 }), p(12.3, "calma", undefined, undefined, { visible: true }), p(13.5, "acicalar", undefined, undefined, { escala: 1 }), p(15, "andar", [0, 0, 0.5])]),
      cosa("morera", "planta", "planta", 2, fijo([1.6, 0, -0.8]), { color: 0x5a9a4a, nombre: "hojas de morera" }),
    ],
    momentos: momentos([[0, "Huevo del tamaño de un alfiler"], [3.5, "El gusano come morera sin parar"], [8.5, "Hila su capullo y se hace pupa"], [12.3, "Sale la mariposa"]]),
  },
  {
    id: "danza", especie: "bombyx", categoria: "reproduccion", tambien: ["social"], nombre: "El macho danza hacia el olor",
    describe: "La hembra, quieta, suelta bombicol, la primera feromona que se identificó; el macho la huele con las antenas y va hacia ella andando en zigzag, aleteando sin volar.",
    fuente: real(`${W("Bombykol")} (Butenandt 1959)`), medio: "hojarasca", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "alerta", [-2.2, 0, 0], PI / 2), p(2, "vibrar"), p(3, "andar", [-1.6, 0, 0.5], 1.1), p(5, "andar", [-1.1, 0, -0.4], 2), p(7, "andar", [-0.6, 0, 0], PI / 2), p(9, "calma")]),
      actor("hembra", "pareja", [p(0, "calma", [0.6, 0, 0], PI / 2)]),
    ],
    momentos: momentos([[0, "El macho la huele"], [3, "Va en zigzag, aleteando"], [9, "La encuentra"]]),
  },
  {
    id: "puesta", especie: "bombyx", categoria: "reproduccion", nombre: "Pone los huevos",
    describe: "La hembra pone los huevos pegados a la hoja o al papel donde la crían; no puede irse volando a buscar otro sitio.",
    fuente: real(SEDA), medio: "hojarasca", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "andar", [-0.8, 0, 0], PI / 2), p(2, "poner", [-0.2, 0, 0]), p(5, "andar", [0.3, 0, 0.2]), p(6.5, "poner", [0.6, 0, 0.3])]),
      cosa("huevos", "huevo", "huevos", 0.4, [p(0, "quieto", [-0.6, 0, 0], 0, { visible: false }), p(4, undefined, undefined, undefined, { visible: true })]),
    ],
  },
  {
    id: "hilar", especie: "bombyx", categoria: "nido", nombre: "El gusano hila su capullo",
    describe: "La oruga mueve la cabeza en forma de ocho y saca un solo hilo de seda de 300 a 900 metros, con el que se envuelve.",
    fuente: real(SEDA), medio: "hojarasca", duracion: 12,
    reparto: [
      actor("gusano", "fase", [p(0, "comer", [0, 0, 0], 0), p(3, "alerta", [0, 0, 0], 0.5), p(5, "alerta", [0, 0, 0], -0.5), p(7, "alerta", [0, 0, 0], 0.4), p(9, "calma", [0, 0, 0], 0, { visible: false })], { especie: "larva-bombyx", nombre: "gusano de seda" }),
      actor("capullo", "fase", [p(0, "calma", [0, 0, 0], 0, { visible: false }), p(9, "calma", undefined, undefined, { visible: true })], { especie: "pupa-bombyx", nombre: "capullo" }),
      cosa("ramas", "nido", "nido-hierba", 2, fijo([0, 0, -0.9]), { color: 0x9a8458, nombre: "ramas para hilar" }),
    ],
    momentos: momentos([[0, "Deja de comer"], [3, "Hila moviendo la cabeza en ocho"], [9, "Queda dentro de su capullo"]]),
  },
  {
    id: "morera", especie: "bombyx", categoria: "alimentacion", nombre: "El gusano come morera",
    describe: "Solo come el gusano, casi sin parar, hojas de morera; la mariposa adulta tiene la boca atrofiada y vive de lo que guardó.",
    fuente: real(SEDA), medio: "hojarasca", duracion: 10,
    reparto: [
      actor("gusano", "fase", [p(0, "comer", [0, 0, 0], 0), p(5, "andar", [0, 0, 0.5]), p(7, "comer", [0, 0, 0.6])], { especie: "larva-bombyx", nombre: "gusano de seda" }),
      cosa("morera", "planta", "planta", 2.2, fijo([0, 0, 1.9]), { color: 0x5a9a4a, nombre: "hojas de morera" }),
    ],
  },
  {
    id: "reposo", especie: "bombyx", categoria: "sueno", nombre: "Reposa con las alas abiertas",
    describe: "No come y casi no se mueve: pasa el tiempo quieta junto a su capullo; si la molestan aletea, pero no puede levantar el vuelo.",
    fuente: real(SEDA), medio: "hojarasca", duracion: 10,
    reparto: [actor("mariposa", "adulto", [p(0, "dormir", [0, 0, 0], 0), p(6, "vibrar"), p(8, "calma")])],
  },
];
