import { FAUNA_CRETACICA_MORF } from "@modules/fauna/data/morfologia/cretacicos";
import { dato, supuesto, type Dato } from "@modules/fauna/data/morfologia/tipos";

/**
 * QUIÉN VIVE Y QUÉ CRECE EN EARTH MEDIO (Berón 2027-01-02, su carpeta «Santuario-de-la-tierra»; docs/design/macrocosmos.md
 * §7.6b): el mundo de la formación de Hell Creek, al final del Cretácico, hace unos 67–66 millones de años. Cada animal con
 * su tamaño REAL (el de su figura, cretacicos.ts) y los hábitats del terreno de la lámina donde vive; cuántas veces ese
 * tamaño se dibuja lo dice cada escena (en mundo abierto el doble, D173; en las guerras, por su nivel, §6.5). Esta lista
 * la comparten el mapa de guerra y el mundo abierto.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const HC = W("Hell_Creek_Formation");

export type HabitatEarthMedio = "E01" | "E02" | "E03" | "E04";
export const HABITATS_EARTH_MEDIO: readonly { readonly id: HabitatEarthMedio; readonly nombre: string; readonly que: string; readonly fuente: string }[] = [
  { id: "E01", nombre: "El bosque de coníferas", que: "Bosque abierto de coníferas altas, con helechos, cícadas y magnolias debajo", fuente: `${HC}: una llanura de río con bosque de hoja caduca y perenne` },
  { id: "E02", nombre: "La llanura de helechos", que: "Claros anchos de helechos y flores bajas", fuente: `licencia de la lámina: ${HC} dice que no hay pruebas de praderas de helechos en la formación` },
  { id: "E03", nombre: "El río y sus lagunas", que: "Un río de crecidas, con humedales, carrizos de cola de caballo y hojas flotantes", fuente: `${HC}: ríos, pantanos y capas de carbón de humedal` },
  { id: "E04", nombre: "Las colinas de roca", que: "Escarpes a franjas ocres y rosadas", fuente: `licencia: así están hoy los badlands de Montana, con los fósiles a la vista (${HC}); entonces era llano` },
];

export interface AnimalCretacico {
  readonly id: string;
  /** Su largo real (m), del hocico a la punta de la cola: el de su figura. */
  readonly largo: Dato<number>;
  readonly habitats: readonly HabitatEarthMedio[];
}
/** Dónde vive cada uno: nuestro, de lo que come y de dónde salen sus fósiles. */
const DONDE: Readonly<Record<string, readonly HabitatEarthMedio[]>> = {
  triceratops: ["E02", "E01"],
  edmontosaurio: ["E02", "E03"],
  anquilosaurio: ["E01"],
  paquicefalosaurio: ["E01", "E04"],
  tiranosaurio: ["E02", "E01", "E04"],
  anzu: ["E03", "E01"],
  aquerorraptor: ["E04", "E01"],
  ornitomimo: ["E02"],
  tescelosaurio: ["E01", "E03"],
  campsosaurio: ["E03"],
};
export const FAUNA_CRETACICA: readonly AnimalCretacico[] = FAUNA_CRETACICA_MORF.map((m) => ({ id: m.id, largo: m.largo, habitats: DONDE[m.id] ?? [] }));

export interface PlantaCretacica {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  /** Su alto (m), de adulta: el fósil casi nunca lo dice; el de sus parientes de hoy, dicho así. */
  readonly alto: Dato<number>;
  readonly habitats: readonly HabitatEarthMedio[];
  readonly que: string;
  /** Dónde consta que existía allí, o que es licencia de la lámina. */
  readonly fosil: string;
}
const hoy = (que: string, pagina: string): ReturnType<typeof supuesto> => supuesto(`de su pariente de hoy, ${que} (${W(pagina)})`);
export const FLORA_CRETACICA: readonly PlantaCretacica[] = [
  { id: "secuoya-k", nombre: "Conífera de tronco rojo", latin: "Sequoiaxylon / Taxodioxylon", alto: dato(35, hoy("la metasecuoya, hasta 50 m", "Metasequoia_glyptostroboides")), habitats: ["E01", "E02"], que: "El tronco recto, de corteza rojiza a tiras, ancho en la base, y la copa estrecha de pisos", fosil: HC },
  { id: "araucaria-k", nombre: "Conífera de paraguas", latin: "Elatides y araucarias", alto: dato(30, hoy("la araucaria de Chile, hasta 40 m", "Araucaria_araucana")), habitats: ["E01", "E04"], que: "El tronco desnudo y la copa arriba, abierta como un paraguas", fosil: HC },
  { id: "ginkgo-k", nombre: "Ginkgo", latin: "Ginkgo", alto: dato(20, hoy("el ginkgo, 20–35 m", "Ginkgo_biloba")), habitats: ["E01"], que: "Hojas en abanico, amarillas en otoño; allí, poco común", fosil: HC },
  { id: "platano-k", nombre: "Plátano de sombra", latin: "Platanites", alto: dato(25, hoy("el plátano occidental, 30–40 m", "Platanus_occidentalis")), habitats: ["E01", "E03"], que: "Corteza clara a parches y copa ancha, junto al río", fosil: HC },
  { id: "magnolia-k", nombre: "Magnolia", latin: "Magnolia", alto: dato(9, hoy("las magnolias pequeñas, de 5 a 12 m", "Magnolia_virginiana")), habitats: ["E01", "E03"], que: "Un árbol bajo con flores grandes, blancas y rosas", fosil: HC },
  { id: "palmera-k", nombre: "Palmera de abanico", latin: "Sabalites", alto: dato(6, hoy("el palmito sabal, hasta 20 m", "Sabal_palmetto")), habitats: ["E01", "E03"], que: "Hojas en abanico desde un tronco corto", fosil: HC },
  { id: "cicada-k", nombre: "Cicadeoidea", latin: "Nilssoniocladus", alto: dato(1.8, hoy("las cícadas bajas, de 1 a 3 m", "Cycas_revoluta")), habitats: ["E01", "E02", "E04"], que: "Una corona de hojas duras y divididas como plumas", fosil: HC },
  { id: "helecho-k", nombre: "Helecho", latin: "Polypodiopsida", alto: dato(1, hoy("el helecho real, 0,6–1,6 m", "Osmunda_regalis")), habitats: ["E01", "E02", "E03"], que: "Frondes en corona, a la altura de la rodilla o de la cintura", fosil: HC },
  { id: "cola-de-caballo-k", nombre: "Cola de caballo", latin: "Equisetum", alto: dato(1.5, hoy("la cola de caballo de invierno, 0,9–1,5 m", "Equisetum_hyemale")), habitats: ["E03"], que: "Tallos verdes a tramos, en masas, con los pies en el agua", fosil: HC },
  { id: "hoja-flotante-k", nombre: "Hojas flotantes", latin: "Nymphaeales", alto: dato(0.15, supuesto("nuestro: la hoja va sobre el agua y la flor asoma un palmo")), habitats: ["E03"], que: "Hojas redondas sobre la laguna, con flor blanca", fosil: `licencia de la lámina; los nenúfares ya existían en el Cretácico (${W("Nymphaeales")})` },
  { id: "glicina-k", nombre: "Glicina", latin: "Wisteria", alto: dato(8, hoy("la glicina, que trepa hasta 20 m", "Wisteria")), habitats: ["E01"], que: "Trepadora de racimos lilas: viste los edificios", fosil: `licencia de la lámina: no consta allí ni entonces (${HC})` },
  { id: "flor-de-espiga-k", nombre: "Flores de espiga", latin: "hierba con flor, sin nombre", alto: dato(0.7, supuesto("nuestro, de la lámina")), habitats: ["E02", "E04"], que: "Espigas rosas y violetas entre los helechos", fosil: `licencia de la lámina; en Hell Creek había hierbas con flor de varias familias (${HC})` },
];
