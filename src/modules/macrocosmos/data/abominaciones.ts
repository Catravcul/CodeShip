/**
 * THE ABOMINATIONS (Berón 2026-12-30: «el último grupo que sería de alta dificultad tendría a una abominación, las
 * abominaciones son mezclas de la flora y fauna del lugar con forma humanoide, son de nivel 5»; docs/design/macrocosmos.md
 * §7.8b). One kind per sanctuary, fiction: what each animal and each plant of its land lends it, and its light model
 * (tools/blender/abominaciones.py → public/modelos/guerra/<id>.glb.gz). They stand upright; their looks, our proposal: no
 * bare skull, no antlers and no tail, which are the Wendigos', and never on four legs, as the chimeras.
 */
export interface Abominacion {
  /** Its species on the field and its model's file. */
  readonly id: string;
  readonly escenario: string;
  readonly nombre: string;
  readonly que: string;
  readonly mezcla: readonly ParteAbominacion[];
}
export interface ParteAbominacion {
  /** An animal of its sanctuary's war map, or a plant of its scene. */
  readonly especie: string;
  readonly reino: "fauna" | "flora";
  /** Of a plant, its name (an animal has its own in the library). */
  readonly nombre?: string;
  readonly da: string;
}

const fauna = (especie: string, da: string): ParteAbominacion => ({ especie, reino: "fauna", da });
const flora = (especie: string, nombre: string, da: string): ParteAbominacion => ({ especie, reino: "flora", nombre, da });

export const ABOMINACIONES: readonly Abominacion[] = [
  {
    id: "abominacion-sabana",
    escenario: "sabana",
    nombre: "La abominación de la Sabana",
    que: "Un gigante con cara de hipopótamo y una acacia entera creciéndole en la espalda: donde pisa, echa raíces.",
    mezcla: [
      fauna("hipopotamo", "la cabeza, la boca enorme y el pellejo"),
      fauna("jirafa", "los brazos largos, con sus manchas"),
      fauna("facoquero", "los colmillos curvos"),
      flora("acacia", "Acacia de copa plana", "la copa en paraguas de la espalda y las espinas de los brazos"),
      flora("baobab", "Baobab", "las piernas de tronco, con sus raíces"),
    ],
  },
  {
    id: "abominacion-polo-dragon",
    escenario: "polo-dragon",
    nombre: "La abominación del Polo",
    que: "Una morsa puesta en pie, con la tundra entera por manto: en su espalda es siempre verano.",
    mezcla: [
      fauna("morsa", "la cabeza, los colmillos, los bigotes y el corpachón"),
      fauna("oso-polar", "los brazos y las zarpas"),
      fauna("reno", "las patas, de pelo pardo y pezuña ancha"),
      flora("musgo", "Alfombra de musgo", "el manto de los hombros y la espalda"),
      flora("saxifraga-purpura", "Saxífraga púrpura", "los cojines de flores"),
      flora("amapola-svalbard", "Amapola de Svalbard", "la corona de flores amarillas"),
    ],
  },
  {
    id: "abominacion-reino",
    escenario: "reino",
    nombre: "La abominación de las nubes",
    que: "Un árbol de escamas que anda, con cara de libélula y una copa de helecho: lleva el bosque del Carbonífero a cuestas.",
    mezcla: [
      fauna("meganeura", "la cabeza, de ojos enormes"),
      fauna("arthropleura", "las placas rojas del pecho y de los hombros"),
      fauna("pulmonoscorpius", "las pinzas de las manos"),
      flora("lepidodendron", "Árbol de escamas", "la corteza a rombos de las piernas y de los brazos"),
      flora("psaronius", "Helecho arbóreo", "la copa de frondes de la espalda"),
      flora("calamites", "Cola de caballo gigante", "las cañas de los hombros"),
    ],
  },
  {
    id: "abominacion-karakorum",
    escenario: "karakorum",
    nombre: "La abominación de los acantilados",
    que: "Un buitre que anda como una persona, con ramas de pino por alas: cuando las abre, huele a resina.",
    mezcla: [
      fauna("buitre", "la cabeza de pico ganchudo, el cuello largo, la gorguera y las garras"),
      fauna("leopardo", "el pecho y los brazos, de rosetas"),
      fauna("ibice", "las patas, de pezuña"),
      flora("pino", "Pino azul", "las ramas de los hombros y sus piñas"),
      flora("espino", "Espino amarillo", "el faldón de hojas plateadas con sus bayas naranjas"),
      flora("liquen", "Líquenes de roca", "las costras anaranjadas de la piel"),
    ],
  },
  {
    // At 7 300 m no plant grows: what stands there in a plant's place is animals that live fixed to the bottom and giant
    // protists (fondo-hadal.ts, its `FLORA_HADAL` and what grows on the sediment).
    id: "abominacion-fondo",
    escenario: "fondo",
    nombre: "La abominación de la fosa",
    que: "Un cuerpo pálido con un jardín de lirios de mar por cabeza: camina despacio por el lecho, y se enciende.",
    mezcla: [
      fauna("elpidia", "la carne, casi transparente, y las papilas del lomo"),
      fauna("eurythenes-andhakarae", "la coraza del pecho y las patas de placas"),
      fauna("ofiura-hadal", "los brazos, que acaban en cinco"),
      flora("bathycrinus", "Lirio de mar Bathycrinus", "la corona de la cabeza"),
      flora("xenofioforos", "Xenofióforos", "las hombreras de encaje"),
      flora("umbellula", "Pluma de mar Umbellula", "los penachos de luz de la espalda"),
    ],
  },
  {
    // (The giant fungi and the crystals are Berón's plates'.)
    id: "abominacion-oasis",
    escenario: "oasis",
    nombre: "La abominación del oasis",
    que: "Un proteo erguido bajo el sombrero de un hongo gigante: no ve, pero sus esporas le cuentan quién anda cerca.",
    mezcla: [
      fauna("proteo", "la cabeza sin ojos, las branquias y la piel pálida"),
      fauna("escarabajo-cueva", "la coraza ámbar del pecho"),
      fauna("anfipodo-cueva", "las placas de los brazos y de las piernas"),
      flora("hongo-gigante", "Hongo gigante", "el sombrero y las repisas de los hombros"),
      flora("coral-violeta", "Cristal violeta", "los cristales de la espalda y de los puños"),
      flora("seta-luz", "Setas de luz", "las luces que le crecen encima"),
    ],
  },
  {
    id: "abominacion-earth-medium",
    escenario: "earth-medium",
    nombre: "La abominación de Hell Creek",
    que: "Un gigante de frente abombada sobre dos troncos de secuoya: lleva una cícada a la espalda y magnolias en los hombros.",
    mezcla: [
      fauna("paquicefalosaurio", "la cabeza, con su cúpula de hueso y su corona de púas"),
      fauna("anquilosaurio", "las placas del pecho y las hombreras de púas"),
      fauna("aquerorraptor", "las plumas de los brazos y las garras de hoz de los pies"),
      flora("secuoya-k", "Conífera de tronco rojo", "las piernas de tronco, con sus raíces"),
      flora("cicada-k", "Cicadeoidea", "la copa de la espalda"),
      flora("magnolia-k", "Magnolia", "las flores del cuello y de la cintura"),
    ],
  },
  {
    id: "abominacion-selva",
    escenario: "selva",
    nombre: "La abominación de la selva",
    que: "Un caimán negro puesto en pie sobre las raíces de una ceiba: lleva el lago a cuestas, con sus victorias regias abiertas.",
    mezcla: [
      fauna("caiman-negro", "la cabeza, las fauces y los escudos de la espalda"),
      fauna("jaguar", "los brazos de rosetas, con sus garras"),
      flora("ceiba", "Sumaúma (ceiba)", "las piernas, con sus contrafuertes"),
      flora("victoria-regia", "Victoria regia", "el manto de hojas de los hombros y su flor"),
      flora("heliconia", "Heliconia", "las hojas y las espigas naranjas de la espalda"),
      flora("liana", "Lianas", "las cuerdas verdes de los brazos"),
    ],
  },
];

export const abominacionDe = (escenario: string): Abominacion | undefined => ABOMINACIONES.find((a) => a.escenario === escenario);
export const abominacion = (id: string): Abominacion | undefined => ABOMINACIONES.find((a) => a.id === id);
