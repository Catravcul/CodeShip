import type { Conducta } from "./conductas";
import { conductaTierra, type EspecieTierra } from "./conductas-explotados";

/**
 * LAS CONDUCTAS DE LOS INSECTOS PREHISTÓRICOS (prehistoricos.ts; reglas.md §1.8): cinco por especie, de cuatro categorías o
 * más. De un animal extinto solo se sabe lo que dejan ver los fósiles y los rastros; lo demás se dice como lo que es: lo que
 * hacen sus parientes de hoy, con la fuente de estos.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const ME = W("Meganeura");
const LI = W("Dragonfly");
const AR = W("Arthropleura");
const MI = W("Millipede");
const PU = W("Pulmonoscorpius");
const ES = W("Scorpion");
const HI = W("Hibbertopterus");
const EU = W("Eurypterid");
const CA = W("Horseshoe_crab");
const PA = W("Palaeodictyoptera");
const MZ = W("Mazothairos");
const EF = W("Mayfly");
const MY = W("Myriacantherpestes");

const ESPECIES: readonly EspecieTierra[] = [
  {
    id: "meganeura", medio: "flores", come: { forma: "enjambre", mide: 0.4, nombre: "insectos al vuelo", presa: true }, cria: { mide: 0.35, nombre: "una joven" },
    cs: [
      ["caza", "trampa-de-patas", "Una trampa que vuela", "Lleva espinas grandes en las patas: las junta en cesta y atrapa insectos sin dejar de volar.", ME],
      ["social", "patrulla", "Patrulla su claro", "Se cree que recorría claros y orillas, también por encima de las copas, como las libélulas que hoy se cruzan en sus vueltas.", `${ME}; ${LI}`],
      ["sueno", "posada", "Casi siempre posada", "Pudo pasar posada buena parte del día, con las cuatro alas abiertas.", ME],
      ["defensa", "sin-giros", "Vuela en línea", "Sus alas no tienen el pliegue que deja a una libélula girar en seco: se aparta de un peligro en curva abierta.", ME],
      ["reproduccion", "junto-al-agua", "Cría junto al agua", "De sus crías no hay fósiles seguros. Las libélulas de hoy ponen los huevos en el agua, y sus ninfas crecen en ella.", LI],
    ],
  },
  {
    id: "mazothairos", medio: "flores", come: { forma: "arbol", mide: 1.4, nombre: "un helecho" }, cria: { mide: 0.35, nombre: "una joven" },
    cs: [
      ["alimentacion", "sorbe", "Bebe de las plantas", "Su orden tiene un pico con estiletes: lo clava en la planta y le sorbe el jugo.", PA],
      ["social", "con-otros", "Varios en la misma planta", "No se sabe si iban juntos. Aquí se reúnen donde hay comida, como hacen hoy muchos insectos que sorben savia.", `${PA}; ${W("Aphid")}`],
      ["defensa", "seis-alas", "Abre las seis alas", "Delante de las cuatro alas, su orden lleva otras dos pequeñas que no baten. Abiertas, lo hacen parecer más grande; lo de asustar con ellas es licencia nuestra.", `${PA}; ${MZ}`],
      ["sueno", "alas-tendidas", "Descansa con las alas tendidas", "Su orden no podía plegar las alas sobre el lomo: descansaba con ellas abiertas.", PA],
      ["reproduccion", "larga-espera", "Un vuelo para criar", "De sus crías se sabe poco. Las efímeras, que tampoco pliegan las alas, se juntan en el aire para criar.", EF],
    ],
  },
  {
    id: "arthropleura", medio: "hojarasca", come: { forma: "hierba", mide: 0.15, nombre: "hojas y helechos caídos" }, cria: { mide: 0.35, nombre: "una cría con menos placas" }, refugio: { forma: "madriguera", nombre: "un tronco hueco de licopodio" },
    cs: [
      ["alimentacion", "hojarasca", "Limpia el suelo del bosque", "Come los restos de plantas que caen: devuelve a la tierra lo que los árboles sueltan.", AR],
      ["nacimiento", "suma-placas", "Crece a fuerza de placas", "Las jóvenes tienen de 20 a 24 placas; las adultas, de 28 a 32. Gana alguna al mudar.", AR],
      ["nido", "muda-escondida", "Se esconde para mudar", "Pudo mudar bajo el agua, en madrigueras o dentro de un tronco hueco: recién mudada, su piel es blanda.", AR],
      ["social", "rastros", "Se cruzan en la orilla", "Sus rastros, de hasta medio metro de ancho, quedaron en claros y orillas abiertas.", AR],
      ["defensa", "lomo-de-placas", "Se agacha bajo sus placas", "No se conoce a nadie que la cazara de adulta. Los milpiés de hoy se protegen con las placas del lomo.", `${AR}; ${MI}`],
    ],
  },
  {
    id: "myriacantherpestes", medio: "hojarasca", come: { forma: "hierba", mide: 0.4, nombre: "hojas caídas" }, cria: { mide: 0.35, nombre: "una cría" }, refugio: { forma: "nido-hierba", nombre: "un nido de tierra y hojas" },
    cs: [
      ["defensa", "espinas", "Nadie lo traga", "Las espinas de los lados, larguísimas, no dejan que lo muerdan ni que se lo traguen.", MY],
      ["defensa", "veneno", "Y además, sabe mal", "Junto a las espinas tiene una fila de poros que soltaban, seguramente, una defensa química.", MY],
      ["alimentacion", "hojas", "Come hojas caídas", "De su comida no hay fósiles; casi todos los milpiés de hoy comen hojas muertas.", MI],
      ["crianza", "nido-de-tierra", "Cuida el nido", "Algunos milpiés de hoy hacen un nido de tierra para los huevos, y la madre o el padre se queda a guardarlo.", MI],
      ["sueno", "humedad", "Descansa en lo húmedo", "Los milpiés pierden agua con facilidad: pasan el día en lo húmedo, bajo hojas y troncos.", MI],
    ],
  },
  {
    id: "hibbertopterus", medio: "tierra", come: { forma: "enjambre", mide: 0.15, nombre: "animales pequeños del barro", presa: true }, cria: { mide: 0.3, nombre: "una joven" }, refugio: { forma: "piedra", nombre: "la orilla de la ciénaga" },
    cs: [
      ["alimentacion", "rastrilla", "Rastrilla el barro", "Barre el fondo con los brazos espinosos y se lleva a la boca lo que encuentra.", HI],
      ["nido", "sale-del-agua", "Sale a tierra", "Un rastro de Escocia lo muestra fuera del agua: pesado, a tirones y arrastrando la cola.", HI],
      ["reproduccion", "a-la-orilla", "Va a la orilla a criar", "Quizá por eso salían: los euriptéridos pudieron juntarse en aguas bajas para mudar y criar, como hoy los cangrejos herradura.", `${EU}; ${CA}`],
      ["defensa", "coraza", "Su coraza basta", "Ancho, hondo y acorazado de la cabeza a la cola: se agacha y espera.", HI],
      ["sueno", "respira-aire", "Descansa fuera", "Sus branquias servían en el aire mientras siguieran mojadas: podía quedarse un rato en la orilla.", HI],
    ],
  },
  {
    id: "pulmonoscorpius", medio: "roca", come: { forma: "enjambre", mide: 0.3, nombre: "artrópodos pequeños", presa: true }, cria: { mide: 0.15, nombre: "una cría" }, refugio: { forma: "piedra", nombre: "una grieta" },
    cs: [
      ["caza", "de-dia", "Caza de día y con la vista", "Tiene los ojos de los lados enormes, no como los escorpiones de hoy: buscaba a su presa con luz.", PU],
      ["defensa", "aguijon", "Levanta el aguijón", "Abre las pinzas y levanta la cola con el aguijón, que tenía veneno.", `${PU}; ${ES}`],
      ["crianza", "a-cuestas", "Lleva a sus crías a cuestas", "Los escorpiones de hoy nacen vivos y suben al lomo de su madre hasta la primera muda.", ES],
      ["reproduccion", "baile", "El baile de la pareja", "Los escorpiones de hoy se cogen de las pinzas y bailan, a veces durante horas, antes de criar.", ES],
      ["sueno", "pulmones", "Respira en seco", "Con cuatro pares de pulmones en libro, vive del todo en tierra y descansa entre las rocas.", PU],
    ],
  },
];

export const CONDUCTAS_PREHISTORICOS: readonly Conducta[] = ESPECIES.flatMap((e) => e.cs.map((c) => conductaTierra({ ...e, mama: false }, c)));
