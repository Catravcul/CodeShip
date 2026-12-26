import type { MaestroSantuario } from "../domain/maestro";

/**
 * LOS MAESTROS DE LA SABANA: uno por cada especie de su fauna (sabana/domain/habitats.ts). Lo que hace cada especie, real y
 * con su fuente; que tome forma humana y enseñe hechizos, ficción. Los colores salen de su pelo, su piel o sus plumas.
 */
export const MAESTROS_SABANA: readonly MaestroSantuario[] = [
  {
    id: "leon", nombre: "El león", hechizo: "rastrear:rugido",
    materia: "hacerse oír: que la manada sepa dónde estás",
    leccion: {
      pasos: ["Se pone en pie y baja la cabeza", "Empieza con unos gemidos suaves", "Suelta los rugidos largos, cada uno más fuerte", "Acaba con gruñidos cortos y escucha quién responde"],
      mal: ["Ruge mientras acecha, para asustar a la presa", "Ruge corriendo detrás de la presa"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Lion",
    },
    humana: { altura: 1.92, piel: 0xc99a55, ropa: 0x8a3a1e, pantalon: 0x4a3626 },
  },
  {
    id: "elefante-africano", nombre: "La elefanta", hechizo: "rastrear:infrasonido",
    materia: "la memoria de la matriarca: a quién seguir en la seca",
    leccion: {
      pasos: ["Se queda quieta y extiende las orejas", "Suelta un retumbo grave, casi sin sonido", "Espera, con las patas y las orejas atentas", "Lleva a la familia hacia quien ha contestado"],
      mal: ["Barrita lo más agudo que puede para llegar lejos", "Echa a correr antes de escuchar la respuesta"],
      fuente: "McComb et al. 2003, Animal Behaviour 65: 317; Wikipedia, https://en.wikipedia.org/wiki/African_bush_elephant",
    },
    humana: { altura: 2.0, piel: 0x8a8078, ropa: 0xb06a2a, pantalon: 0x3a3a3a },
  },
  {
    id: "hipopotamo", nombre: "El hipopótamo", hechizo: "impulso:lecho",
    materia: "moverse por el agua sin saber nadar",
    leccion: {
      pasos: ["Cierra la nariz y las orejas", "Se hunde hasta tocar el fondo", "Se impulsa con las patas y avanza a saltos largos", "Sube a respirar cada pocos minutos"],
      mal: ["Flota de lado y rema con la cola", "Se queda en la orilla al sol del mediodía"],
      fuente: "Coughlin y Fish 2009, Journal of Mammalogy 90: 675; Wikipedia, https://en.wikipedia.org/wiki/Hippopotamus",
    },
    humana: { altura: 1.84, piel: 0x8d6f73, ropa: 0x2f6f78, pantalon: 0x3a2e30 },
  },
  {
    id: "nu", nombre: "El ñu", hechizo: "impulso:migracion",
    materia: "andar lejos juntos, detrás de la lluvia",
    leccion: {
      pasos: ["Nota dónde ha llovido y crece la hierba", "Se junta con los demás en una columna", "Llega al río y espera a que uno se decida", "Cruza con todos a la vez"],
      mal: ["Cruza solo, de noche, por lo más hondo", "Se queda donde la hierba ya se ha acabado"],
      fuente: "Hopcraft et al. 2015, Ecological Monographs 85: 519; Wikipedia, https://en.wikipedia.org/wiki/Blue_wildebeest",
    },
    humana: { altura: 1.8, piel: 0x6a6560, ropa: 0x5a6b3a, pantalon: 0x2e2a28 },
  },
  {
    id: "cebra", nombre: "La cebra", hechizo: "cuidar:rayas",
    materia: "quitarse de encima lo que molesta",
    leccion: {
      pasos: ["Se pone junto a otra, cabeza con grupa", "Mueve la cola delante de la cara de la otra", "Cada una vigila el lado que la otra no ve", "Se acicalan el cuello por turnos"],
      mal: ["Se aparta del grupo para descansar mejor", "Se tumba entre la hierba alta sin nadie que vigile"],
      fuente: "Caro et al. 2019, PLOS ONE 14: e0210831; Wikipedia, https://en.wikipedia.org/wiki/Plains_zebra",
    },
    humana: { altura: 1.76, piel: 0xe9e6de, ropa: 0x1e1e20, pantalon: 0xe0dcd2 },
  },
  {
    id: "hiena-manchada", nombre: "La hiena", hechizo: "rastrear:cuenta",
    materia: "contar antes de decidir",
    leccion: {
      pasos: ["Oye voces que no conoce", "Cuenta cuántas distintas hay", "Compara con cuántas son las suyas", "Se acerca solo si son más"],
      mal: ["Se acerca siempre, sean las que sean", "Decide por el tamaño de la primera que ve"],
      fuente: "Benson-Amram et al. 2011, Animal Behaviour 82: 427; Wikipedia, https://en.wikipedia.org/wiki/Spotted_hyena",
    },
    humana: { altura: 1.8, piel: 0xa98d5f, ropa: 0x6a4a7a, pantalon: 0x2f2a26 },
  },
  {
    id: "cocodrilo-nilo", nombre: "El cocodrilo", hechizo: "rastrear:ondas",
    materia: "la paciencia: esperar sin moverse",
    leccion: {
      pasos: ["Se queda quieto con solo los ojos y la nariz fuera", "Nota en la mandíbula las ondas del agua", "Gira hacia donde nacen", "Se acerca por debajo, sin una ola"],
      mal: ["Chapotea para que se acerquen a mirar", "Abre la boca bajo el agua para oler"],
      fuente: "Soares 2002, Nature 417: 241; Leitch y Catania 2012, J. Exp. Biol. 215: 4217",
    },
    humana: { altura: 1.82, piel: 0x6a6a45, ropa: 0x33502f, pantalon: 0x2c2c20 },
  },
  {
    id: "jirafa", nombre: "La jirafa", hechizo: "rastrear:atalaya",
    materia: "mirar desde arriba y avisar",
    leccion: {
      pasos: ["Levanta la cabeza por encima de las acacias", "Se queda mirando fijo hacia un punto", "Las que pastan cerca lo ven y levantan la cabeza", "Se aparta despacio, sin perderlo de vista"],
      mal: ["Baja la cabeza al suelo para esconderse", "Grita para avisar a las demás"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Giraffe",
    },
    humana: { altura: 2.05, piel: 0xd0a05a, ropa: 0x7a4a22, pantalon: 0xe6d6b0 },
  },
  {
    id: "rinoceronte-negro", nombre: "El rinoceronte negro", hechizo: "cuidar:barro",
    materia: "cuidar la piel, y no dejar que nadie se acerque sin avisar",
    leccion: {
      pasos: ["Busca una charca con barro a la hora del calor", "Se tumba y se reboza de un lado y del otro", "Deja que el barro se seque", "Se frota contra un tronco y se lleva los parásitos"],
      mal: ["Se lava con agua limpia hasta quitarse todo el barro", "Se reboza a mediodía en la arena caliente"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Black_rhinoceros",
    },
    humana: { altura: 1.94, piel: 0x77706a, ropa: 0x4a5a66, pantalon: 0x33302e },
  },
  {
    id: "bufalo-cafre", nombre: "El búfalo", hechizo: "cuidar:rebano",
    materia: "decidir juntos y volver por quien se queda atrás",
    leccion: {
      pasos: ["Las hembras se levantan y miran hacia un lado", "Se vuelven a tumbar: ya han votado", "El rebaño sale hacia donde miró la mayoría", "Si atacan a uno, los demás vuelven por él"],
      mal: ["Sigue siempre al macho más grande", "Cada uno sale hacia donde quiere"],
      fuente: "Prins 1996, Ecology and Behaviour of the African Buffalo; Wikipedia, https://en.wikipedia.org/wiki/African_buffalo",
    },
    humana: { altura: 1.9, piel: 0x3a302a, ropa: 0x7a2f22, pantalon: 0x25201d },
  },
  {
    id: "guepardo", nombre: "La gueparda", hechizo: "impulso:esprint",
    materia: "gastarlo todo en el momento justo",
    leccion: {
      pasos: ["Se acerca agachada, parándose cuando la miran", "Arranca cuando está cerca", "Frena y gira con la presa, con la cola de timón", "Descansa y recupera el aliento antes de comer"],
      mal: ["Persigue durante kilómetros hasta cansarla", "Arranca en cuanto la ve, aunque esté lejos"],
      fuente: "Wilson et al. 2013, Nature 498: 185; Wikipedia, https://en.wikipedia.org/wiki/Cheetah",
    },
    humana: { altura: 1.78, piel: 0xd8ac62, ropa: 0x2a2a2a, pantalon: 0xc08a3e },
  },
  {
    id: "gacela-thomson", nombre: "La gacela", hechizo: "impulso:rebote",
    materia: "decir la verdad con el cuerpo: no me alcanzas",
    leccion: {
      pasos: ["Ve al cazador y no huye todavía", "Rebota alto con las cuatro patas rectas", "El cazador elige a otra que rebota menos", "Si aun así la sigue, corre en zigzag"],
      mal: ["Se esconde detrás de las demás sin moverse", "Corre en línea recta todo lo que puede"],
      fuente: "FitzGibbon y Fanshawe 1988, Behav. Ecol. Sociobiol. 23: 69; Wikipedia, https://en.wikipedia.org/wiki/Thomson%27s_gazelle",
    },
    humana: { altura: 1.64, piel: 0xc88f52, ropa: 0xf0e6d2, pantalon: 0x3a2a20 },
  },
  {
    id: "facoquero", nombre: "La facóquera", hechizo: "cuidar:madriguera",
    materia: "saber siempre dónde está tu refugio",
    leccion: {
      pasos: ["Encuentra una madriguera vieja de oricteropo", "Mete primero a las crías", "Entra ella de espaldas", "Se queda con los colmillos hacia la entrada"],
      mal: ["Entra de cabeza, lo más deprisa que puede", "Cava una nueva cada noche"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Common_warthog",
    },
    humana: { altura: 1.66, piel: 0x7a6656, ropa: 0x9a5a34, pantalon: 0x3a322c },
  },
  {
    id: "avestruz", nombre: "El avestruz", hechizo: "impulso:zancada",
    materia: "correr sin cansarse",
    leccion: {
      pasos: ["Levanta el cuello y mira de dónde viene el peligro", "Arranca con zancadas de varios metros", "Los tendones guardan la fuerza de cada paso y la devuelven", "Abre las alas para girar y frenar"],
      mal: ["Mete la cabeza en la arena", "Bate las alas para despegar"],
      fuente: "Rubenson et al. 2011, J. R. Soc. Interface 8: 740; Wikipedia, https://en.wikipedia.org/wiki/Common_ostrich",
    },
    humana: { altura: 1.98, piel: 0xd8a8a0, ropa: 0x18181a, pantalon: 0xe8e4de },
  },
  {
    id: "leopardo-africano", nombre: "El leopardo", hechizo: "rastrear:acecho",
    materia: "ir despacio y que nadie te vea",
    leccion: {
      pasos: ["Mira desde la rama y elige", "Se acerca pegado al suelo, a cubierto", "Salta cuando está a pocos metros", "Sube la comida al árbol, lejos de las hienas"],
      mal: ["Corre desde lejos por terreno abierto", "Deja la comida en el suelo y se va a beber"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Leopard",
    },
    humana: { altura: 1.84, piel: 0xc9964c, ropa: 0x24402f, pantalon: 0x2a241c },
  },
  {
    id: "babuino", nombre: "La babuina", hechizo: "cuidar:amistad",
    materia: "hacer amigas y cuidarlas",
    leccion: {
      pasos: ["Se acerca gruñendo bajito", "Se sienta al lado, sin mirar fijo", "Le quita la suciedad del pelo", "Luego se deja acicalar ella"],
      mal: ["Mira fijo a los ojos y bosteza", "Coge a la cría de la otra sin pedir permiso"],
      fuente: "Silk, Alberts y Altmann 2003, Science 302: 1231; Wikipedia, https://en.wikipedia.org/wiki/Olive_baboon",
    },
    humana: { altura: 1.68, piel: 0x7d7048, ropa: 0x3a6a8a, pantalon: 0x3a3424 },
  },
  {
    id: "licaon", nombre: "El licaón", hechizo: "rastrear:votacion",
    materia: "votar: salir solo si quieren bastantes",
    leccion: {
      pasos: ["Uno se levanta y saluda a los demás", "Se juntan, moviendo la cola", "Los que quieren salir estornudan", "Con bastantes estornudos, sale toda la jauría"],
      mal: ["Sale el jefe y los demás lo siguen sin más", "Ladran hasta que se levanta el último"],
      fuente: "Walker et al. 2017, Proc. R. Soc. B 284: 20170347; Wikipedia, https://en.wikipedia.org/wiki/African_wild_dog",
    },
    humana: { altura: 1.74, piel: 0x8a6a3a, ropa: 0xe0c070, pantalon: 0x2a2622 },
  },
];
