import { real, supuesto, type Fuente } from "../../fauna/data/morfologia/tipos";
import { PANGOLIN_REAL } from "../../sanctuary-one/data/sabana-serengeti";
import { MORSA_REAL } from "../../polo/data/dragon-hielo";
import type { AspectoPrenatal, EtapaPrenatal, Gestacion } from "../domain/gestacion";

/**
 * THE GESTATION OF THE TWELVE INSIGNIAS OF THE WAR (the savanna's and the pole's: all placental mammals), stage by stage,
 * for the lake of the colossal. The days of each gestation are real; when each stage starts is real only where it says so
 * (the elephant's, by ultrasound; the cat's first days, for the carnivores): the rest is ours, in proportion.
 */
const GATO = real("UNSW Embryology, Cat Development: mórula y blastocisto hacia las 148 h, implantación en los días 12–14, https://embryology.med.unsw.edu.au/embryology/index.php/Cat_Development");
const ELEFANTE = real("Hildebrandt et al. 2007, Proc R Soc B (ecografías de elefantas), https://pmc.ncbi.nlm.nih.gov/articles/PMC1702383/");
const LISTA = real("Wikipedia, https://en.wikipedia.org/wiki/List_of_mammalian_gestation_durations");
const PROPORCION = supuesto("nuestro: la etapa es la de todos los mamíferos con placenta; su día, en proporción a su gestación");

interface Especie {
  readonly dias: number;
  readonly diasFuente: Fuente;
  readonly naceM: number;
  readonly naceFuente: Fuente;
  /** The day its blastocyst settles in the womb. Late in the walrus and the bear, whose embryo waits floating. */
  readonly implanta: number;
  readonly implantaFuente: Fuente;
  /** Lo que se ve de propio en cada una de sus últimas etapas. */
  readonly dedos: string;
  readonly feto: string;
  readonly pelo: string;
  readonly termino: string;
  /** Las etapas medidas en su especie: su día y su largo (m). */
  readonly medidas?: Readonly<Record<string, { readonly dia: number; readonly m?: number; readonly fuente: Fuente }>>;
  /** Cómo espera el blastocisto, si espera. */
  readonly espera?: string;
}

const A = (vitelo: number, curvatura: number, cabeza: number, miembros: number, pigmento: number, parecido: number): Omit<AspectoPrenatal, "largo"> => ({ vitelo, curvatura, cabeza, miembros, pigmento, parecido });

/** The common stages after it settles: when (over what is left until birth), how long (over the newborn) and how it looks. */
const TRAS_IMPLANTAR = [
  { id: "disco", nombre: "Disco embrionario", en: 0, largo: 0.004, aspecto: A(0.9, 0, 0.5, 0, 0, 0) },
  { id: "corazon", nombre: "Late el corazón", en: 0.08, largo: 0.012, aspecto: A(0.8, 0.7, 0.5, 0.05, 0, 0.08) },
  { id: "yemas", nombre: "Yemas de los miembros", en: 0.13, largo: 0.03, aspecto: A(0.6, 0.95, 0.48, 0.2, 0, 0.18) },
  { id: "dedos", nombre: "Se forman la cara y los miembros", en: 0.22, largo: 0.09, aspecto: A(0.35, 0.8, 0.42, 0.55, 0.05, 0.45) },
  { id: "feto", nombre: "Feto", en: 0.35, largo: 0.2, aspecto: A(0.15, 0.6, 0.36, 0.8, 0.15, 0.7) },
  { id: "pelo", nombre: "La piel toma su color", en: 0.62, largo: 0.55, aspecto: A(0.05, 0.45, 0.32, 0.93, 0.6, 0.9) },
  { id: "termino", nombre: "Lista para nacer", en: 0.9, largo: 0.9, aspecto: A(0, 0.35, 0.29, 1, 0.95, 0.98) },
] as const;

function mamifero(e: Especie): Gestacion {
  const queda = e.dias - e.implanta;
  const que: Readonly<Record<string, string>> = {
    disco: "Se agarra al útero y se vuelve un disco de células: de él saldrá todo el cuerpo. A su lado, el saco vitelino.",
    corazon: "El disco se pliega en un tubo, se curva en C y su corazón empieza a latir.",
    yemas: "Salen las yemas de los miembros y se distinguen la cabeza y los ojos.",
    dedos: e.dedos,
    feto: e.feto,
    pelo: e.pelo,
    termino: e.termino,
  };
  const etapas: EtapaPrenatal[] = [
    { id: "cigoto", nombre: "Una sola célula", desde: 0, que: "El óvulo fecundado: una célula de una décima de milímetro.", fuente: PROPORCION, aspecto: { largo: 0.0001 / e.naceM, ...A(0, 0, 1, 0, 0, 0) } },
    { id: "segmentacion", nombre: "Se divide", desde: 1 / e.dias, que: "Dos células, cuatro, ocho… hasta una bola maciza, la mórula, sin crecer aún.", fuente: GATO, aspecto: { largo: 0.00011 / e.naceM, ...A(0, 0, 1, 0, 0, 0) } },
    { id: "blastocisto", nombre: "Blastocisto", desde: 6 / e.dias, que: `La bola se ahueca y se llena de líquido; dentro, un grumo de células será la cría.${e.espera ? ` ${e.espera}` : ""}`, fuente: e.espera ? e.implantaFuente : GATO, aspecto: { largo: 0.0002 / e.naceM, ...A(0.3, 0, 1, 0, 0, 0) } },
    ...TRAS_IMPLANTAR.map((s): EtapaPrenatal => {
      const m = e.medidas?.[s.id];
      return {
        id: s.id,
        nombre: s.nombre,
        desde: (m ? m.dia : e.implanta + queda * s.en) / e.dias,
        que: que[s.id]!,
        fuente: m?.fuente ?? (s.id === "disco" ? e.implantaFuente : PROPORCION),
        aspecto: { largo: m?.m ? m.m / e.naceM : s.largo, ...s.aspecto },
      };
    }),
  ];
  return { envoltura: "amnios", dias: e.dias, diasFuente: e.diasFuente, naceM: e.naceM, naceFuente: e.naceFuente, etapas };
}

const LARGO_NUESTRO = (como: string): Fuente => supuesto(`nuestro, ${como}: no hemos hallado su largo al nacer publicado`);
const IMPLANTA_NUESTRO = supuesto("nuestro: el día en que se implanta no lo hemos hallado para la especie");
const FELINO = "Se separan los dedos, con sus uñas; salen el hocico y las orejas.";

/** By species (the library's id). */
export const GESTACIONES: Readonly<Record<string, Gestacion>> = {
  "elefante-africano": mamifero({
    dias: 670, diasFuente: real("22 meses, la más larga de los mamíferos: Hildebrandt et al. 2007, https://pmc.ncbi.nlm.nih.gov/articles/PMC1702383/"),
    naceM: 1.3, naceFuente: LARGO_NUESTRO("de fotos de recién nacidos junto a su madre"),
    implanta: 50, implantaFuente: ELEFANTE,
    dedos: "La nariz y el labio crecen juntos: entre los días 85 y 105 aparece la trompa.",
    feto: "Ya es un elefante en pequeño, con su trompa y sus orejas, de unos 11 cm.",
    pelo: "La piel se arruga y se oscurece; le salen pelos largos y sueltos.",
    termino: "La cría, de unos cien kilos, llena la bolsa con las patas dobladas.",
    medidas: {
      disco: { dia: 50, fuente: ELEFANTE },
      corazon: { dia: 80, m: 0.015, fuente: ELEFANTE },
      yemas: { dia: 84, m: 0.018, fuente: ELEFANTE },
      dedos: { dia: 95, m: 0.032, fuente: ELEFANTE },
      feto: { dia: 150, m: 0.1124, fuente: ELEFANTE },
    },
  }),
  "rinoceronte-negro": mamifero({
    dias: 450, diasFuente: real("15–16 meses: International Rhino Foundation, https://rhinos.org/about-rhinos/rhino-species/black-rhino/"),
    naceM: 1, naceFuente: LARGO_NUESTRO("en proporción al adulto"), implanta: 30, implantaFuente: IMPLANTA_NUESTRO,
    dedos: "Se forman los tres dedos de cada pie y el labio en pico con el que ramoneará.",
    feto: "Ya se le reconoce; donde irán los cuernos solo hay piel lisa.",
    pelo: "La piel se hace gruesa y gris.",
    termino: "Lista para nacer, aún sin cuernos: le saldrán después.",
  }),
  leon: mamifero({
    dias: 109, diasFuente: real("108–110 días: Wikipedia, https://en.wikipedia.org/wiki/Lion"),
    naceM: 0.3, naceFuente: LARGO_NUESTRO("en proporción al guepardo"), implanta: 13, implantaFuente: GATO,
    dedos: FELINO, feto: "Se le cierran los párpados: nacerá ciego.", pelo: "Le sale el pelo, con las manchas que tienen los cachorros.", termino: "El cachorro, con las manchas marcadas y los ojos cerrados.",
  }),
  licaon: mamifero({
    dias: 71, diasFuente: real("71 días: Wikipedia, https://en.wikipedia.org/wiki/African_wild_dog"),
    naceM: 0.2, naceFuente: LARGO_NUESTRO("en proporción al adulto"), implanta: 13, implantaFuente: GATO,
    dedos: "Se separan los dedos, solo cuatro en cada pata, y crecen las orejas.", feto: "Se le cierran los párpados y se le alarga el hocico.", pelo: "Sale el pelo, negro con manchas blancas; el amarillo vendrá después de nacer.", termino: "Un cachorro de una camada muy grande.",
  }),
  guepardo: mamifero({
    dias: 94, diasFuente: real("90–98 días: Wikipedia, https://en.wikipedia.org/wiki/Cheetah"),
    naceM: 0.3, naceFuente: real("unos 30 cm: Wikipedia, https://en.wikipedia.org/wiki/Cheetah"), implanta: 13, implantaFuente: GATO,
    dedos: FELINO, feto: "Se le cierran los párpados y se le alargan las patas.", pelo: "Salen las motas y, en el lomo, un manto de pelo gris largo.", termino: "El cachorro, con su manto y los ojos cerrados.",
  }),
  "pangolin-terrestre": mamifero({
    dias: 139, diasFuente: real("unos 139 días: Animal Diversity Web, Smutsia temminckii, https://animaldiversity.org/accounts/Smutsia_temminckii/"),
    naceM: PANGOLIN_REAL.criaM.value, naceFuente: supuesto(PANGOLIN_REAL.criaM.source), implanta: 14, implantaFuente: IMPLANTA_NUESTRO,
    dedos: "Se alarga el hocico, sin dientes, y crecen las uñas de cavar.", feto: "En la piel del lomo se marca la rejilla donde irán las escamas.", pelo: "Las escamas crecen, blandas y claras.", termino: "Nace con las escamas blandas; se endurecen en unos días.",
  }),
  morsa: mamifero({
    dias: 470, diasFuente: real("15–16 meses, con 4 o 5 de espera: Wikipedia, https://en.wikipedia.org/wiki/Walrus"),
    naceM: MORSA_REAL.criaM, naceFuente: real("1,13 m: Fay 1982, North American Fauna 74"),
    implanta: 135, implantaFuente: real("espera de 4 o 5 meses: Wikipedia, https://en.wikipedia.org/wiki/Walrus"), espera: "Y espera: flota sin crecer 4 o 5 meses antes de agarrarse.",
    dedos: "Los dedos quedan dentro de una membrana: son aletas.", feto: "Se ensancha el hocico, donde saldrán los bigotes.", pelo: "La piel se engrosa y salen el pelo corto y los bigotes.", termino: "Lista para nadar desde que nace; los colmillos le saldrán después.",
  }),
  "oso-polar": mamifero({
    dias: 241, diasFuente: real("195–265 días contando la espera; 241 de media: Wikipedia, https://en.wikipedia.org/wiki/List_of_mammalian_gestation_durations"),
    naceM: 0.28, naceFuente: LARGO_NUESTRO("por sus 600–700 g"), implanta: 180, implantaFuente: supuesto("nuestro: la espera es real, su duración exacta varía cada año"),
    espera: "Y espera: flota sin crecer hasta que la osa, bien gorda, excava su guarida en otoño.",
    dedos: "Se separan los cinco dedos de cada pata, con sus uñas.", feto: "Se le cierran los párpados; las orejas son muy pequeñas.", pelo: "Sale un pelo blanco finísimo sobre la piel rosada.", termino: "Nace diminuto: 600 o 700 gramos, ciego y casi sin pelo.",
  }),
  ballena: mamifero({
    dias: 335, diasFuente: real("11 meses: NOAA Fisheries, https://www.fisheries.noaa.gov/species/humpback-whale"),
    naceM: 4.4, naceFuente: real("13–16 pies: NOAA Fisheries, https://www.fisheries.noaa.gov/species/humpback-whale"), implanta: 20, implantaFuente: IMPLANTA_NUESTRO,
    dedos: "Las yemas de delante son ya aletas; las de atrás se borran, y crece la cola.", feto: "Las aletas se alargan y los orificios de la nariz suben a lo alto de la cabeza.", pelo: "Se oscurece el lomo y salen las barbas y los surcos de la garganta.", termino: "El ballenato, con las aletas de la cola dobladas para nacer.",
  }),
  beluga: mamifero({
    dias: 425, diasFuente: real("unos 14 meses: Wikipedia, https://en.wikipedia.org/wiki/Beluga_whale"),
    naceM: 1.6, naceFuente: real("hasta 1,6 m: Wikipedia, https://en.wikipedia.org/wiki/Beluga_whale"), implanta: 20, implantaFuente: IMPLANTA_NUESTRO,
    dedos: "Las yemas de delante son ya aletas; las de atrás se borran, y crece la cola.", feto: "Se abomba la frente, el melón con el que oirá el eco.", pelo: "La piel toma su gris: el blanco es de los adultos.", termino: "La cría, gris, con las aletas de la cola dobladas.",
  }),
  reno: mamifero({
    dias: 215, diasFuente: LISTA,
    naceM: 0.75, naceFuente: LARGO_NUESTRO("en proporción al adulto"), implanta: 20, implantaFuente: IMPLANTA_NUESTRO,
    dedos: "Los dedos se juntan de dos en dos: son pezuñas anchas.", feto: "Se le alargan las patas y el hocico.", pelo: "Sale el pelo, hasta en el hocico.", termino: "Dobladas las patas largas: andará a las pocas horas de nacer.",
  }),
  "zorro-artico": mamifero({
    dias: 52, diasFuente: real("46–58 días: Animal Diversity Web, https://animaldiversity.org/site/accounts/information/Vulpes_lagopus.html"),
    naceM: 0.13, naceFuente: LARGO_NUESTRO("en proporción al adulto"), implanta: 13, implantaFuente: GATO,
    dedos: "Se separan los dedos; las orejas y el hocico quedan cortos.", feto: "Se le cierran los párpados y le crece la cola.", pelo: "Sale el pelo, pardo oscuro: el blanco será del invierno.", termino: "Un cachorro pardo, ciego, de una camada grande.",
  }),
};
