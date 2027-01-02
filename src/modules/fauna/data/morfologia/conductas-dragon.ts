import { actor, cosa, fijo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DEL DRAGÓN, PROTECTOR DEL SANTUARIO 3 (T104, D135; reglas.md §1.8, D22: su catálogo propio obligatorio;
 * `dragon.ts`). El dragón es ficción; cada conducta es la de su cuerpo real, el de un azdárquido gigante (Quetzalcoatlus)
 * o la del ave que vive su vida en el aire de Galápagos (la fragata), y lo dice su fuente. Medidas en largos del dragón
 * (L = 5 m, del hocico a la cadera).
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;

export const CONDUCTAS_DRAGON: readonly Conducta[] = [
  {
    id: "despegue", especie: "dragon", categoria: "defensa", nombre: "Despega de un salto con las cuatro patas",
    describe: "Para alzarse no corre: se agacha sobre las cuatro patas, salta empujando sobre todo con las delanteras, como con una pértiga, y abre las alas en el aire con el primer aletazo.",
    fuente: real("Habib 2008, «Comparative evidence for quadrupedal launch in pterosaurs», Zitteliana B28: 159–166; Witton y Habib 2010, PLoS ONE 5(11): e13982"), medio: "tierra", duracion: 10,
    reparto: [actor("dragon", "adulto", [p(0, "alerta", [0, 0, 0], 0), p(2.5, "quieto"), p(4, "saltar", [0, 0.6, 0.6]), p(5.5, "volar", [0, 1.6, 1.6]), p(9, "planear", [0, 2.4, 3])])],
    momentos: momentos([[0, "Algo se acerca"], [2.5, "Se agacha sobre las cuatro patas"], [4, "Salta con las delanteras"], [5.5, "El primer aletazo"]]),
  },
  {
    id: "caza-a-pie", especie: "dragon", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza a pie como una cigüeña gigante",
    describe: "Baja a tierra abierta y anda despacio a cuatro patas, con las alas plegadas y la cabeza alta sobre el cuello largo; al ver una presa pequeña la atrapa de un golpe de mandíbulas y se la traga entera.",
    fuente: real("Witton y Naish 2008, «A reappraisal of azhdarchid pterosaur functional morphology and paleoecology», PLoS ONE 3(5): e2271"), medio: "tierra", duracion: 12,
    reparto: [
      actor("dragon", "adulto", [p(0, "andar", [0, 0, -0.6], 0), p(5, "alerta", [0, 0, 0]), p(7, "morder", [0, 0, 0.15]), p(9, "comer"), p(11, "calma")]),
      cosa("presa", "presa", "carcasa", 0.12, [p(0, "quieto", [0.1, 0, 0.55], 0), p(7.4, undefined, undefined, undefined, { visible: false })], { nombre: "un animal pequeño" }),
    ],
    momentos: momentos([[0, "Anda a cuatro patas"], [5, "Ve una presa"], [7, "La atrapa de un golpe"], [9, "Se la traga entera"]]),
  },
  {
    id: "dormir-volando", especie: "dragon", categoria: "sueno", nombre: "Duerme planeando en lo alto",
    describe: "Sube en espiral con las alas quietas y, en lo alto, planea en círculos durmiendo a ratos de unos segundos, a veces con medio cerebro despierto, como la fragata de Galápagos en sus vuelos de días.",
    fuente: real("Rattenborg et al. 2016, «Evidence that birds sleep in mid-flight», Nature Communications 7: 12468 (la fragata magnífica, en Galápagos)"), medio: "tierra", duracion: 14,
    reparto: [actor("dragon", "adulto", [p(0, "planear", [2, 3, 0], 0), p(3.5, undefined, [0, 3.5, 2], -PI / 2), p(7, undefined, [-2, 4, 0], -PI), p(10.5, undefined, [0, 4.5, -2], -1.5 * PI), p(14, undefined, [2, 5, 0], -2 * PI)])],
    momentos: momentos([[0, "Sube en espiral sin batir las alas"], [7, "Duerme a ratos, planeando"]]),
  },
  {
    id: "ronda", especie: "dragon", categoria: "social", tambien: ["defensa"], nombre: "Ronda su territorio y echa al rival",
    describe: "Recorre su territorio en vuelo, alternando aletazos y planeos; si otro de su especie entra, vuela hacia él, se le pone delante con las alas abiertas y lo persigue hasta que se va.",
    fuente: supuesto("nuestro, de la defensa del territorio de las grandes aves de presa en vuelo (Wikipedia, «Territory (animal)»: patrulla y exhibición); la ronda del protector, ficción"), medio: "tierra", duracion: 12,
    reparto: [
      actor("dragon", "adulto", [p(0, "volar", [-2, 2.5, -1], PI / 2), p(4, "planear", [0, 2.5, 0]), p(6, "volar", [1, 2.6, 0.4], PI / 2), p(8, "amenaza", [1.4, 2.6, 0.5]), p(11, "planear", [2.5, 2.4, 0.5])]),
      actor("rival", "rival", [p(0, "planear", [3, 2.8, 1], -PI / 2), p(6, undefined, [2, 2.7, 0.6]), p(8.5, "volar", [2.4, 2.8, 0.8], PI / 2), p(12, undefined, [5, 3.2, 1.5])], { mide: 0.85 }),
    ],
    momentos: momentos([[0, "Ronda su territorio"], [6, "Entra un rival"], [8, "Se le planta con las alas abiertas"], [9, "Lo echa"]]),
  },
  {
    id: "puesta", especie: "dragon", categoria: "reproduccion", tambien: ["nido"], nombre: "Entierra sus huevos de cáscara blanda",
    describe: "La hembra cava un hoyo en la arena con las patas, pone en él varios huevos de cáscara blanda y flexible, los cubre y se va: como los de Hamipterus, enterrados por cientos junto a un lago, las crías nacerían ya capaces de andar.",
    fuente: real(`Wang et al. 2017, «Egg accumulation with 3D embryos provides insight into the life history of a pterosaur», Science 358: 1197–1201; ${W("Pterosaur")} (huevos de cáscara blanda)`), medio: "tierra", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "andar", [0, 0, 1.2], PI), p(3, "excavar", [0, 0, 0.4]), p(7, "poner"), p(10, "excavar"), p(12.5, "andar", [0, 0, 1.4])]),
      cosa("hoyo", "nido", "madriguera", 0.3, fijo([0, 0, 0])),
      cosa("huevos", "huevo", "huevos", 0.06, [p(0, "quieto", [0, 0.01, 0], 0, { visible: false }), p(8, undefined, undefined, undefined, { visible: true }), p(11, undefined, undefined, undefined, { visible: false })], { nombre: "huevos de cáscara blanda" }),
    ],
    momentos: momentos([[0, "Busca arena junto al agua"], [3, "Cava el hoyo"], [7, "Pone los huevos"], [10, "Los cubre y se va"]]),
  },
];
