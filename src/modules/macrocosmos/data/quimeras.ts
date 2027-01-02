import { nivel } from "./ejercito";
import { santuarioGuerra } from "./santuarios-guerra";

/**
 * THE CHIMERAS (Berón 2026-12-28: «vamos a agregar quimeras que serían criaturas de nivel3, se colocarían por el mapa junto
 * a los animales de cada hábitat, la quimera es una mezcla de los animales del santuario, se colocaría una en cada
 * pack/rebaño/manada de animales»; docs/design/macrocosmos.md §7.8). One kind per sanctuary, fiction: what each animal of
 * its land lends it, and its light model (tools/blender/quimeras.py → public/modelos/guerra/<id>.glb.gz). Their looks,
 * our proposal.
 */
export interface Quimera {
  /** Its species on the field and its model's file. */
  readonly id: string;
  readonly escenario: string;
  readonly nombre: string;
  readonly que: string;
  /** The animals of its sanctuary it is made of, and what each one lends it. */
  readonly mezcla: readonly { readonly especie: string; readonly da: string }[];
}

/** An insignia's match: as much energy as one of level 3. */
export const QUIMERA = { nivel: 3, energia: nivel(3).energia } as const;

export const QUIMERAS: readonly Quimera[] = [
  {
    id: "quimera-sabana",
    escenario: "sabana",
    nombre: "La quimera de la Sabana",
    que: "Un león de cuello largo con las ancas rayadas: camina como quien no tiene prisa.",
    mezcla: [
      { especie: "leon", da: "la cabeza, la melena y las garras de delante" },
      { especie: "jirafa", da: "el cuello largo, con sus manchas y sus osiconos" },
      { especie: "elefante-africano", da: "los colmillos" },
      { especie: "cebra", da: "las ancas rayadas y los cascos de detrás" },
      { especie: "avestruz", da: "las alas de plumas y el penacho de la cola" },
    ],
  },
  {
    id: "quimera-polo-dragon",
    escenario: "polo-dragon",
    nombre: "La quimera del Polo",
    que: "Un oso blanco coronado de astas: la nieve no le pesa.",
    mezcla: [
      { especie: "oso-polar", da: "el cuerpo blanco y las zarpas" },
      { especie: "reno", da: "las astas" },
      { especie: "morsa", da: "los colmillos y los bigotes" },
      { especie: "zorro-artico", da: "las orejas y la cola espesa" },
      { especie: "foca-anillada", da: "los anillos del lomo y las aletas de las patas" },
    ],
  },
  {
    id: "quimera-reino",
    escenario: "reino",
    nombre: "La quimera de las nubes",
    que: "Un escorpión acorazado con alas de libélula: pesa como una roca y aun así despega.",
    mezcla: [
      { especie: "pulmonoscorpius", da: "las pinzas, las patas y la cola con su aguijón" },
      { especie: "meganeura", da: "las cuatro alas y los ojos enormes" },
      { especie: "hibbertopterus", da: "el escudo de la cabeza" },
      { especie: "arthropleura", da: "el lomo de placas rojas" },
      { especie: "myriacantherpestes", da: "las espinas de los lados" },
    ],
  },
  {
    id: "quimera-karakorum",
    escenario: "karakorum",
    nombre: "La quimera de los acantilados",
    que: "Un leopardo de las nieves con alas de buitre: salta de repisa en repisa y planea.",
    mezcla: [
      { especie: "leopardo", da: "el cuerpo de rosetas y la cola larga y gruesa" },
      { especie: "buitre", da: "las alas y la gorguera de plumas" },
      { especie: "ibice", da: "los cuernos curvos con sus nudos" },
      { especie: "markhor", da: "la barba y las patas de detrás, de pezuña" },
      { especie: "ansar", da: "las dos barras negras de la cabeza" },
    ],
  },
  {
    id: "quimera-fondo",
    escenario: "fondo",
    nombre: "La quimera de la fosa",
    que: "Un pez de piel casi transparente con coraza y brazos de ofiura: nada a ras del lecho.",
    mezcla: [
      { especie: "pez-caracol-hadal", da: "la cabeza, la piel rosada y las aletas" },
      { especie: "eurythenes-andhakarae", da: "la coraza de placas y las patas" },
      { especie: "ofiura-hadal", da: "los cinco brazos largos del cuello" },
      { especie: "enypniastes", da: "el velo rojo que la rodea" },
      { especie: "bassozetus", da: "la cola larga en punta" },
    ],
  },
  {
    // (Berón's plate of the pale creature with moss is the oasis's dragon, not this one: Berón 2026-12-28 05:01.)
    id: "quimera-oasis",
    escenario: "oasis",
    nombre: "La quimera del oasis",
    que: "Un gran murciélago pálido y acorazado: anda sobre las alas plegadas y arrastra una cola de proteo.",
    mezcla: [
      { especie: "murcielago-cueva", da: "la cabeza de grandes orejas, el pelo y las alas" },
      { especie: "proteo", da: "las branquias rojas, la piel pálida y la cola" },
      { especie: "isopodo-cueva", da: "la coraza de placas" },
      { especie: "escarabajo-cueva", da: "el color ámbar y las uñas de gancho" },
      { especie: "gamba-cueva", da: "las antenas largas" },
      { especie: "pez-popovo", da: "las aletas plateadas" },
    ],
  },
  {
    id: "quimera-earth-medium",
    escenario: "earth-medium",
    nombre: "La quimera de Hell Creek",
    que: "Un tiranosaurio a cuatro patas con la gorguera y los cuernos de un tricerátops: embiste y muerde a la vez.",
    mezcla: [
      { especie: "tiranosaurio", da: "las fauces y las patas de detrás" },
      { especie: "triceratops", da: "la gorguera, con sus dos ojos pintados, y los tres cuernos" },
      { especie: "anquilosaurio", da: "la coraza de placas y púas y la maza de la cola" },
      { especie: "anzu", da: "los abanicos de plumas de las patas de delante" },
      { especie: "edmontosaurio", da: "las franjas del lomo" },
    ],
  },
  {
    id: "quimera-selva",
    escenario: "selva",
    nombre: "La quimera de la selva",
    que: "Un jaguar con el lomo acorazado de un caimán y alas de hoatzin: cruza el bosque inundado de árbol en árbol.",
    mezcla: [
      { especie: "jaguar", da: "el cuerpo de rosetas, la cabeza y las garras" },
      { especie: "caiman-negro", da: "los escudos del lomo y la cola" },
      { especie: "hoatzin", da: "las alas y la cresta" },
      { especie: "pirarucu", da: "las escamas rojas de la cola" },
    ],
  },
];

export const quimeraDe = (escenario: string): Quimera | undefined => QUIMERAS.find((q) => q.escenario === escenario);
export const quimera = (id: string): Quimera | undefined => QUIMERAS.find((q) => q.id === id);

/** The species that live in a sanctuary's war map. */
export const especiesDe = (escenario: string): ReadonlySet<string> => new Set(santuarioGuerra(escenario)?.habitats.flatMap((h) => h.fauna.map((f) => f.especie)));
