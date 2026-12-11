import { actor, cosa, fijo, momentos, p, type Categoria, type Conducta, type Forma } from "./conductas";
import { real } from "./tipos";

/**
 * LAS CONDUCTAS DE LOS NUEVOS DEL SANTUARIO 2 (T72, D86; reglas.md §1.8, D22: su catálogo propio obligatorio;
 * `santuario2-mas.ts`): los once maestros nuevos y las siete especies que cierran la cadena alimenticia abisal. Cinco por
 * especie, de cuatro categorías o más, cada una con su fuente. Escenas sencillas, como las de los maestros del 1
 * (`conductas-explotados.ts`): un actor y lo que come o caza, su cría, otro de su especie, su refugio. En el agua, con la
 * superficie muy por encima (D65: bajo el fondo marino). Las de las especies extintas (el anomalocaris, la opabinia)
 * salen de sus fósiles; su fuente lo dice.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const HONDO = 4;

type C = readonly [categoria: Categoria, id: string, nombre: string, describe: string, fuente: string];
interface Especie {
  readonly id: string;
  /** Fijo (no nada: el gusano de tubo, el xenofióforo): las escenas sin desplazarse. */
  readonly fijo?: boolean;
  /** Lo que come o caza. */
  readonly come: { readonly forma: Forma; readonly mide: number; readonly nombre: string; readonly presa?: boolean };
  /** Su cría o su huevo (largos del adulto). */
  readonly cria: { readonly mide: number; readonly nombre: string; readonly huevo?: boolean };
  /** Su refugio, para la conducta de nido. */
  readonly refugio?: { readonly forma: Forma; readonly nombre: string };
  readonly cs: readonly C[];
}

function conducta(e: Especie, [categoria, id, nombre, describe, fuente]: C): Conducta {
  const base = { id, especie: e.id, categoria, nombre, describe, fuente: real(fuente), medio: "agua" as const, superficie: HONDO, duracion: 10 };
  const va = e.fijo ? "calma" : "nadar";
  const cria = (n = 0) =>
    e.cria.huevo
      ? cosa(`huevo-${n}`, "huevo", "huevo", e.cria.mide, fijo([0.3 + 0.2 * n, 0, 0.2]), { nombre: e.cria.nombre })
      : actor(`cria-${n}`, "cria", [p(0, va, [0.5 + n * 0.2, 0.1, 0.5], PI), p(4, "calma", [0.3 + n * 0.15, 0.05, 0.15], -PI / 2)], { mide: e.cria.mide, nombre: e.cria.nombre });
  switch (categoria) {
    case "alimentacion":
    case "caza": {
      const papel = categoria === "caza" || e.come.presa ? "presa" : "otra-especie";
      return {
        ...base,
        reparto: [
          actor("adulto", "adulto", [p(0, e.fijo ? "calma" : va, e.fijo ? [0, 0, 0] : [0.9, 0.2, 0.6], -2.2), p(3, "alerta", e.fijo ? [0, 0, 0] : [0.35, 0.1, 0.2]), p(5, "comer", e.fijo ? [0, 0, 0] : [0.15, 0.05, 0.1])]),
          cosa("comida", papel, e.come.forma, e.come.mide, [p(0, categoria === "caza" ? "nadar" : "quieto", [-0.3, 0.3, -0.2]), p(5, undefined, [-0.1, 0.1, 0]), p(7, undefined, [-0.05, 0.05, 0], undefined, { visible: false })], { nombre: e.come.nombre }),
        ],
        momentos: momentos([[0, categoria === "caza" ? "Acecha" : "Busca"], [3, "La nota"], [5, "Come"]]),
      };
    }
    case "crianza":
    case "nacimiento":
    case "reproduccion":
      return { ...base, reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], PI / 2), p(3, va === "nadar" ? "alerta" : "calma")]), cria(0), cria(1)], momentos: momentos([[0, "La madre"], [3, e.cria.huevo ? "Sus huevos" : "Sus crías"]]) };
    case "social":
      return { ...base, reparto: [actor("uno", "adulto", [p(0, va, [-0.9, 0, 0], PI / 2), p(4, "calma", [-0.35, 0, 0], PI / 2)]), actor("otro", "grupo", [p(0, va, [0.9, 0.1, 0.2], -PI / 2), p(4, "calma", [0.35, 0, 0], -PI / 2)])], momentos: momentos([[0, "Se acercan"], [4, "Juntos"]]) };
    case "sueno":
      return { ...base, reparto: [actor("adulto", "adulto", [p(0, "calma", [0, 0, 0], 0.4), p(3, "quieto"), p(5, "dormir")])], momentos: momentos([[0, "Se queda quieto"], [5, "Descansa"]]) };
    case "nido":
      return { ...base, reparto: [actor("adulto", "madre", [p(0, va, e.fijo ? [0, 0, 0] : [0.9, 0.1, 0.5], -2), p(4, "calma", [0.1, 0, 0.05], -2)]), cosa("refugio", "nido", e.refugio?.forma ?? "cueva", 1.4, fijo([0, 0, 0]), { nombre: e.refugio?.nombre ?? "su refugio" })], momentos: momentos([[0, "Llega"], [4, "En su refugio"]]) };
    default:
      // La defensa: alerta ante lo que llega, y huye o se protege.
      return {
        ...base,
        reparto: [
          actor("adulto", "adulto", [p(0, "calma", [0, 0, 0], 0), p(2, "alerta", [0, 0, 0], 0.6), p(4, e.fijo ? "quieto" : "nadar", e.fijo ? [0, 0, 0] : [-1.2, 0.3, -0.8], -2.4, e.fijo ? { escala: 0.6 } : {})]),
          cosa("amenaza", "otra-especie", "pez", 0.8, [p(0, "nadar", [1.6, 0.4, 1.2], -2.4), p(4, undefined, [0.5, 0.2, 0.4])], { nombre: "un depredador" }),
        ],
        momentos: momentos([[0, "Tranquilo"], [2, "¡Alerta!"], [4, "Se protege"]]),
      };
  }
}

const ESPECIES: readonly Especie[] = [
  // ── Los maestros nuevos ──
  {
    id: "anomalocaris", come: { forma: "cangrejo", mide: 0.25, nombre: "un animal de cuerpo blando", presa: true }, cria: { mide: 0.1, nombre: "un juvenil" },
    cs: [
      ["caza", "apendices", "Atrapa con los apéndices frontales", "Se acerca nadando con sus once pares de aletas y extiende los dos apéndices frontales con espinas, como rastrillos, para atrapar presas de cuerpo blando y llevarlas al cono oral.", "De Vivo, Lautenschlager y Vinther 2021, Proceedings of the Royal Society B 288: 20211176"],
      ["alimentacion", "cono-oral", "Come con el cono oral", "Su boca es un anillo de placas que se cierra; no podía romper caparazones duros: comía presas blandas que nadaban.", "Daley y Edgecombe 2014, Journal of Paleontology 88: 68–91"],
      ["defensa", "ojos-lejos", "Ve venir el peligro de lejos", "Con sus dos ojos de más de 16 000 lentes en pedúnculos veía casi todo alrededor y muy nítido: veía venir a otros depredadores.", "Paterson et al. 2011, Nature 480: 237–240"],
      ["sueno", "posarse", "Descansa en el fondo", "Entre caza y caza se dejaba llevar cerca del fondo con las aletas quietas (supuesto: como los nadadores grandes de hoy, por su forma).", "Usami 2006, Journal of Theoretical Biology 238: 11–17 (su nado, modelado)"],
      ["nacimiento", "juveniles", "Crece por mudas", "Como los artrópodos de hoy, crecía mudando la cutícula; se han encontrado juveniles con los apéndices de los adultos, más pequeños.", "Liu et al. 2018, Science Bulletin 63: 1287 (un juvenil de radiodonto del Cámbrico)"],
    ],
  },
  {
    id: "opabinia", come: { forma: "kril", mide: 0.15, nombre: "un gusano pequeño", presa: true }, cria: { mide: 0.2, nombre: "una cría" },
    cs: [
      ["caza", "trompa", "Atrapa con la pinza de la trompa", "Estira la trompa flexible y coge con la pinza de la punta un gusano del fondo; luego la dobla hacia atrás hasta la boca.", "Whittington 1975, Philosophical Transactions of the Royal Society B 271: 1–43"],
      ["alimentacion", "fondo", "Busca en el fondo", "Anda despacio por el fondo removiendo el barro con la trompa en busca de animalillos.", "Budd y Daley 2012, Lethaia 45: 83–95"],
      ["defensa", "cinco-ojos", "Cinco ojos vigilando", "Con sus cinco ojos en pedúnculo mira arriba y a los lados a la vez: vigila sin girarse.", `${W("Opabinia")}`],
      ["social", "dos-opabinias", "Dos en el mismo fondo", "En el esquisto de Burgess aparecen varias juntas en el mismo lecho: vivían cerca unas de otras.", "Whittington 1975, Philosophical Transactions of the Royal Society B 271: 1–43 (los ejemplares del mismo lecho)"],
      ["sueno", "quieta", "Quieta en el fondo", "Descansaba en el fondo con las aletas plegadas (supuesto, como los artrópodos del fondo de hoy).", "Budd y Daley 2012, Lethaia 45: 83–95 (su vida en el fondo)"],
    ],
  },
  {
    id: "rotifero", come: { forma: "burbujas", mide: 0.2, nombre: "bacterias y algas" }, cria: { mide: 0.4, nombre: "un huevo", huevo: true },
    cs: [
      ["alimentacion", "remolino", "Come con un remolino", "Despliega las dos ruedas de cilios de su corona: el remolino le trae bacterias y algas, que trituran los trofos del mástax.", W("Rotifer")],
      ["reproduccion", "sin-machos", "Huevos sin machos", "En los bdeloideos solo hay hembras desde hace millones de años: cada una pone huevos que dan hijas iguales a ella.", "Mark Welch y Meselson 2000, Science 288: 1211–1215"],
      ["defensa", "secarse", "Se seca y espera", "Si el agua se seca, se encoge en un tonel y deja de vivir del todo (anhidrobiosis); al volver el agua, vuelve a la vida, aunque pasen años.", "Ricci 1998, Hydrobiologia 387: 321–326"],
      ["sueno", "permafrost", "24 000 años dormido", "Unos rotíferos del permafrost de Siberia, congelados 24 000 años, despertaron y se reprodujeron.", "Shmakova et al. 2021, Current Biology 31: R712–R713"],
      ["social", "genes-ajenos", "Toma genes de otros", "Sin sexo, toma genes de bacterias, hongos y plantas que se come o que le llegan: así se renueva.", "Gladyshev, Meselson y Arkhipova 2008, Science 320: 1210–1213"],
    ],
  },
  {
    id: "paramecio", come: { forma: "burbujas", mide: 0.15, nombre: "bacterias" }, cria: { mide: 0.55, nombre: "una de las dos mitades" },
    cs: [
      ["alimentacion", "surco", "Barre bacterias al surco oral", "Los cilios del surco oral hacen una corriente que lleva bacterias al citostoma; allí se cierran en vacuolas que las digieren.", W("Paramecium")],
      ["defensa", "evitacion", "Marcha atrás", "Si choca con algo o nota algo malo, invierte el batido de sus cilios, retrocede, gira y prueba otro rumbo.", "Jennings 1906, «Behavior of the Lower Organisms», Columbia University Press"],
      ["reproduccion", "dividirse", "Se parte en dos", "Crece y se divide por la mitad: de uno salen dos, cada uno con su núcleo; varias veces al día si hay comida.", W("Paramecium")],
      ["social", "conjugacion", "Intercambia núcleos", "Dos paramecios se juntan por el surco oral e intercambian micronúcleos (conjugación); luego se separan, renovados.", W("Paramecium")],
      ["caza", "tricocistos", "Dispara sus tricocistos", "Contra un ciliado depredador dispara tricocistos, filamentos que lo frenan mientras huye.", "Harumoto y Miyake 1991, Journal of Experimental Zoology 260: 84–92"],
    ],
  },
  {
    id: "xenofioforo", fijo: true, come: { forma: "barro", mide: 0.3, nombre: "partículas del fondo" }, cria: { mide: 0.15, nombre: "un xenofióforo pequeño" }, refugio: { forma: "piedra", nombre: "los granos de su testa" },
    cs: [
      ["alimentacion", "seudopodos", "Atrapa partículas con los seudópodos", "Saca sus seudópodos finos por la abertura y atrapa las partículas que caen al fondo y las bacterias.", "Gooday et al. 1993, Deep-Sea Research I 40: 2131–2143"],
      ["nido", "testa", "Construye su testa", "Elige granos, espículas y conchas del fondo y los pega en tubos: una casa de una sola célula, de hasta 20 cm.", W("Xenophyophorea")],
      ["social", "refugio-de-otros", "Casa de otros animales", "Isópodos, gusanos y estrellas frágiles viven entre sus tubos: alrededor de los xenofióforos hay más vida.", "Levin 1991, American Zoologist 31: 886–900"],
      ["defensa", "barita", "Guarda barita", "Acumula granos de barita (sulfato de bario) dentro; se cree que la protegen o le sirven de lastre.", W("Xenophyophorea")],
      ["reproduccion", "gametos", "Se reproduce poco a poco", "Crece a estirones: un xenofióforo del Pacífico creció más de 3 cm en meses tras una lluvia de comida; se reproduce soltando células hijas (poco conocido).", "Gooday et al. 1993, Deep-Sea Research I 40: 2131–2143"],
    ],
  },
  {
    id: "nautilo", come: { forma: "cangrejo", mide: 0.3, nombre: "un cangrejo muerto", presa: true }, cria: { mide: 0.15, nombre: "un huevo", huevo: true },
    cs: [
      ["caza", "olfato", "Encuentra la comida por el olor", "Huele un cangrejo muerto desde lejos, nada en zigzag contra la corriente hasta él y lo agarra con sus tentáculos pegajosos.", "Basil et al. 2000, Biological Bulletin 198: 293"],
      ["alimentacion", "pico", "Lo corta con el pico", "Sujeta la comida con los tentáculos y la corta con su pico de calcio, como los demás cefalópodos.", W("Nautilus")],
      ["defensa", "capucha", "Se encierra con la capucha", "Si lo atacan, recoge los tentáculos y cierra la concha con la capucha carnosa, dura como un tapón.", W("Chambered_nautilus")],
      ["sueno", "subir-bajar", "Baja de día y sube de noche", "Pasa el día a 300–600 m y de noche sube a comer; regula su flotación con el gas y el líquido de las cámaras.", "Dunstan et al. 2011, PLoS ONE 6: e16312"],
      ["reproduccion", "huevos-sueltos", "Pone sus huevos uno a uno", "Pega huevos grandes, de unos 3 cm, a las rocas; las crías tardan casi un año en salir, ya con su concha.", W("Chambered_nautilus")],
    ],
  },
  {
    id: "sifonoforo", come: { forma: "kril", mide: 0.1, nombre: "un copépodo", presa: true }, cria: { mide: 0.1, nombre: "un nuevo zooide" },
    cs: [
      ["caza", "red", "Pesca con su red de tentáculos", "Para, extiende los tentáculos de sus gastrozooides como una cortina y espera: cuando un copépodo se enreda, lo arrastran a una boca.", "Dunn 2009, Current Biology 19: R233–R234"],
      ["alimentacion", "compartir", "Comparte la comida", "Lo que come un gastrozooide pasa por el tallo a toda la colonia: los que nadan y los que flotan no comen por su cuenta.", W("Siphonophorae")],
      ["social", "colonia", "Cada uno su trabajo", "Los zooides nacen de un solo embrión y se reparten el trabajo: flotar, nadar, comer, defender, reproducirse.", "Dunn 2009, Current Biology 19: R233–R234"],
      ["defensa", "chorro", "Escapa a chorro", "Si algo la toca, todos los nectóforos se contraen a la vez y la colonia sale disparada.", "Costello et al. 2015, Nature Communications 6: 8158"],
      ["nacimiento", "brotar", "Brotan zooides nuevos", "La colonia crece brotando zooides nuevos en dos zonas del tallo, cerca del flotador, que se van desplazando atrás.", W("Nanomia_bijuga")],
    ],
  },
  {
    id: "kiwa", come: { forma: "burbujas", mide: 0.25, nombre: "las bacterias de sus pelos" }, cria: { mide: 0.1, nombre: "un huevo", huevo: true },
    cs: [
      ["alimentacion", "cultivar", "Cultiva bacterias en sus pinzas", "Agita sus pinzas peludas sobre el agua de la fuente, rica en sulfuro y metano, para que crezcan las bacterias de sus pelos; luego se las come con las piezas de la boca.", "Thurber, Jones y Schnabel 2011, PLoS ONE 6: e26243"],
      ["social", "montones", "Se amontonan en las fuentes", "Viven a montones en las chimeneas, apiñados donde el agua es más templada, sin pelearse.", "Thatje et al. 2015, PLoS ONE 10: e0127621 (Kiwa tyleri)"],
      ["reproduccion", "huevos-frio", "Las hembras se van al frío", "Las hembras con huevos se alejan de la fuente al agua fría (unos 0 °C), donde las crías se desarrollan, aunque allí no pueden comer.", "Thatje et al. 2015, PLoS ONE 10: e0127621"],
      ["defensa", "pinzas", "Se planta con las pinzas", "Ante un intruso levanta las pinzas largas y peludas, abiertas.", W("Kiwa_hirsuta")],
      ["sueno", "quieto-roca", "Quieto en la roca", "Pasa horas quieto, agarrado a la roca junto a la fuente.", W("Kiwa_hirsuta")],
    ],
  },
  {
    id: "riftia", fijo: true, come: { forma: "burbujas", mide: 0.3, nombre: "el agua de la fuente (sulfuro)" }, cria: { mide: 0.05, nombre: "una larva" }, refugio: { forma: "piedra", nombre: "su tubo" },
    cs: [
      ["alimentacion", "quimiosintesis", "Come sin boca", "Abre el penacho rojo en el agua de la fuente: toma sulfuro, oxígeno y CO₂; su sangre los lleva al trofosoma, donde sus bacterias fabrican la comida.", "Cavanaugh et al. 1981, Science 213: 340–342"],
      ["defensa", "esconderse", "Se esconde en el tubo", "Si un cangrejo o un pez le muerde el penacho, se retrae en el tubo y lo tapa con el obturáculo.", W("Riftia")],
      ["nido", "tubo", "Construye su tubo", "Segrega un tubo de quitina que crece con él, hasta casi un metro al año, pegado a la roca de la fuente.", "Lutz et al. 1994, Nature 371: 663–664"],
      ["reproduccion", "larvas", "Sus larvas buscan otra fuente", "Suelta huevos y esperma al agua; las larvas nadan semanas hasta otra fuente, se asientan y allí toman las bacterias por la piel.", "Nussbaumer, Fisher y Bright 2006, Nature 441: 345–348"],
      ["social", "bosque", "Un bosque de tubos", "Viven juntos, cientos en un metro, como un bosque rojo y blanco alrededor de la fuente.", W("Riftia")],
    ],
  },
  {
    id: "limulus", come: { forma: "almejas", mide: 0.15, nombre: "una almeja", presa: true }, cria: { mide: 0.05, nombre: "un huevo", huevo: true },
    cs: [
      ["alimentacion", "gnatobases", "Tritura con las patas", "Coge almejas y gusanos del fondo y los tritura con las espinas de la base de las patas (gnatobases) antes de llevarlos a la boca.", W("Atlantic_horseshoe_crab")],
      ["reproduccion", "playa", "Desovan en la playa", "En primavera, con la luna llena y la marea alta, las hembras suben a la playa y ponen miles de huevos en la arena; los machos las siguen.", W("Atlantic_horseshoe_crab")],
      ["defensa", "darse-la-vuelta", "Se da la vuelta con el telson", "Si una ola lo pone boca arriba, clava el telson en la arena y hace palanca para darse la vuelta.", "Penn y Brockmann 1995, Biological Bulletin 189: 345"],
      ["social", "satelites", "Los machos satélites", "Un macho se agarra a la hembra; otros, «satélites», se quedan alrededor para fecundar algunos huevos.", "Brockmann y Penn 1992, Animal Behaviour 44: 653–665"],
      ["sueno", "enterrado", "Descansa medio enterrado", "Descansa en el fondo medio enterrado en la arena.", W("Atlantic_horseshoe_crab")],
    ],
  },
  {
    id: "celacanto", come: { forma: "pez", mide: 0.2, nombre: "un pez", presa: true }, cria: { mide: 0.2, nombre: "una cría" }, refugio: { forma: "cueva", nombre: "su cueva de lava" },
    cs: [
      ["caza", "aspirar", "Aspira a sus presas", "De noche deriva cerca del fondo y, al notar un pez con su órgano rostral (electrorrecepción), abre la boca de golpe y lo aspira.", W("Coelacanth")],
      ["nido", "cueva", "Pasa el día en una cueva", "De día descansa en cuevas de lava a 150–250 m, con otros celacantos; cada uno vuelve a las mismas cuevas.", "Fricke et al. 1991, Environmental Biology of Fishes 32: 287–300"],
      ["social", "en-grupo", "Comparten la cueva sin pelear", "Hasta 14 celacantos comparten una cueva sin agresiones; se reconocen por sus manchas blancas.", "Fricke et al. 1991, Environmental Biology of Fishes 32: 287–300"],
      ["nacimiento", "cinco-anos", "Pare crías tras cinco años", "Las crías crecen dentro de la madre unos cinco años y nacen vivas, ya de unos 35 cm.", "Mahé et al. 2021, Current Biology 31: 3621–3628"],
      ["sueno", "cabeza-abajo", "Deriva cabeza abajo", "Ahorra energía dejándose llevar por la corriente, a veces cabeza abajo, casi sin mover las aletas.", "Fricke et al. 1987, Nature 329: 331–333"],
    ],
  },
  // ── La fauna abisal nueva ──
  {
    id: "gamba-hidrotermal", come: { forma: "burbujas", mide: 0.4, nombre: "las bacterias de la fuente" }, cria: { mide: 0.3, nombre: "una larva" },
    cs: [
      ["alimentacion", "bacterias", "Cultiva bacterias en las branquias", "Se arrima al agua caliente de la chimenea para que crezcan las bacterias de su cámara branquial y sus piezas bucales, y se alimenta de ellas.", "Zbinden et al. 2008, Marine Ecology Progress Series 359: 131–146"],
      ["social", "enjambre", "En enjambres sobre las chimeneas", "Miles por metro cuadrado se apiñan sobre las chimeneas negras, empujándose para estar en el agua templada.", W("Rimicaris_exoculata")],
      ["defensa", "luz", "Ve el brillo de la fuente", "Sin ojos de lente, su órgano dorsal capta el brillo tenue del agua a 350 °C: así no se acerca demasiado y no se quema.", "Van Dover et al. 1989, Nature 337: 458–460"],
      ["reproduccion", "huevos-larvas", "Las larvas viajan lejos", "Las hembras llevan los huevos bajo el abdomen; las larvas suben y viajan con las corrientes a otras fuentes.", "Hernández-Ávila, Cambon-Bonavita y Pradillon 2015, PLoS ONE 10: e0144657"],
      ["sueno", "mudar", "Muda cada diez días", "Cada ~10 días muda la cutícula y con ella sus bacterias; quieta, espera a que se le endurezca la nueva.", "Corbari et al. 2008, Aquatic Biology 1: 225–238"],
    ],
  },
  {
    id: "cerdito-de-mar", come: { forma: "barro", mide: 0.4, nombre: "el lodo con la nieve marina" }, cria: { mide: 0.2, nombre: "una cría" },
    cs: [
      ["alimentacion", "lodo", "Come el lodo del fondo", "Mete los tentáculos de la boca en el lodo y se lo traga: digiere los restos frescos que trae la nieve marina.", "Miller et al. 2000, Deep-Sea Research I 47: 107–130"],
      ["social", "rebano", "En rebaños mirando a la corriente", "Viven en grupos de cientos, todos mirando a la corriente: así huelen la comida que llega.", W("Scotoplanes")],
      ["defensa", "toxinas", "Su piel tiene toxinas", "Como otras holoturias, su piel lleva saponinas (holoturinas) que espantan a los peces.", W("Sea_cucumber")],
      ["reproduccion", "desove", "Desova en el agua", "Como las demás holoturias elasípodas, suelta al agua huevos grandes y llenos de vitelo; las crías se desarrollan solas cerca del fondo.", "Hansen 1975, Galathea Report 13: 1–262 (las holoturias elasípodas del abismo)"],
      ["sueno", "quieto-lodo", "Quieto sobre el lodo", "Pasa ratos quieto, hundido en el lodo, sin gastar energía.", W("Scotoplanes")],
    ],
  },
  {
    id: "pez-linterna", come: { forma: "kril", mide: 0.15, nombre: "un copépodo", presa: true }, cria: { mide: 0.1, nombre: "un huevo", huevo: true },
    cs: [
      ["caza", "copepodos", "Caza copépodos", "Con sus ojos grandes ve los copépodos y el kril en la penumbra y los caza uno a uno.", W("Lanternfish")],
      ["social", "banco", "En bancos que suben de noche", "Al anochecer sube en bancos enormes hacia la superficie y al amanecer baja: la mayor migración diaria del planeta.", "Catul, Gauns y Karuppasamy 2011, Reviews in Fish Biology and Fisheries 21: 339–354"],
      ["defensa", "contrailuminacion", "Borra su sombra con luz", "Enciende los fotóforos del vientre al mismo brillo que la luz de arriba: visto desde abajo, no tiene sombra.", W("Lanternfish")],
      ["reproduccion", "huevos-flotan", "Huevos que flotan", "Pone huevos que flotan en el agua; las larvas viven cerca de la superficie.", W("Myctophum_punctatum")],
      ["sueno", "dia-hondo", "Descansa de día en lo hondo", "De día baja a cientos de metros, donde casi no hay luz, y se queda quieto, ahorrando energía.", W("Lanternfish")],
    ],
  },
  {
    id: "medusa-atolla", come: { forma: "kril", mide: 0.15, nombre: "un crustáceo pequeño", presa: true }, cria: { mide: 0.1, nombre: "una éfira" },
    cs: [
      ["caza", "tentaculo-largo", "Pesca con el tentáculo largo", "Extiende su tentáculo largo y espera a que un crustáceo se enrede; entonces lo lleva al manubrio.", W("Atolla_wyvillei")],
      ["defensa", "alarma", "La alarma antirrobo", "Si algo la ataca, hace girar anillos de luz azul por la campana: la luz atrae a un depredador mayor, que asusta al primero.", "Widder 2019, «Below the Edge of Darkness», Random House"],
      ["alimentacion", "restos", "Come restos", "También come restos que caen y animalillos que atrapa con los tentáculos cortos del borde.", W("Atolla_wyvillei")],
      ["nacimiento", "efiras", "Nacen éfiras", "Las crías nacen como éfiras, pequeñas medusas que crecen hasta adultas en las profundidades (sin pólipo fijo, se cree).", W("Atolla_(cnidarian)")],
      ["sueno", "latir-lento", "Late despacio", "En calma, late la campana muy despacio y se deja llevar.", W("Atolla_wyvillei")],
    ],
  },
  {
    id: "pez-vibora", come: { forma: "pez", mide: 0.25, nombre: "un pez linterna", presa: true }, cria: { mide: 0.1, nombre: "un huevo", huevo: true },
    cs: [
      ["caza", "colmillos", "Lo atraviesa con los colmillos", "Espera quieto con su cebo de luz encendido; cuando un pez linterna se acerca, nada de golpe, abre la boca más de 90° y lo atraviesa con los colmillos.", W("Sloane%27s_viperfish")],
      ["alimentacion", "cebo", "Atrae con su luz", "Agita el primer radio de su dorsal con el fotóforo en la punta delante de la boca: los peces se acercan a la luz.", W("Sloane%27s_viperfish")],
      ["sueno", "flotar-quieto", "Flota quieto en la oscuridad", "Pasa la mayor parte del tiempo quieto, flotando tieso, para gastar poca energía.", W("Sloane%27s_viperfish")],
      ["reproduccion", "huevos", "Huevos al agua", "Desova en el agua todo el año; los huevos y las larvas flotan.", W("Sloane%27s_viperfish")],
      ["defensa", "luz-vientre", "Se esconde con luz", "Los fotóforos del vientre borran su silueta vista desde abajo.", W("Sloane%27s_viperfish")],
    ],
  },
  {
    id: "pulpo-dumbo", come: { forma: "cangrejo", mide: 0.15, nombre: "un isópodo pequeño", presa: true }, cria: { mide: 0.1, nombre: "un huevo", huevo: true },
    cs: [
      ["caza", "abalanzarse", "Se lanza sobre su presa", "Flota sobre el fondo y se deja caer sobre copépodos, isópodos y gusanos, que se traga enteros.", W("Grimpoteuthis")],
      ["defensa", "sombrilla", "Se hace una sombrilla", "Despliega la membrana entre los brazos como una sombrilla, más grande de lo que es.", W("Grimpoteuthis")],
      ["reproduccion", "huevos-sueltos", "Pone cuando encuentra dónde", "Lleva huevos en distintas fases y pone cuando encuentra un sitio (una piedra, un coral), sin época fija.", W("Grimpoteuthis")],
      ["sueno", "flotar", "Flota sin esfuerzo", "Se deja llevar a media agua con la membrana abierta, casi sin moverse.", W("Grimpoteuthis")],
      ["alimentacion", "tragar-entero", "Se lo traga entero", "No tiene rádula para raspar: se traga las presas enteras.", W("Grimpoteuthis")],
    ],
  },
  {
    id: "tiburon-duende", come: { forma: "pez", mide: 0.12, nombre: "un pez", presa: true }, cria: { mide: 0.25, nombre: "una cría" },
    cs: [
      ["caza", "catapulta", "La mandíbula de catapulta", "Se acerca despacio y, a un palmo, dispara las mandíbulas hacia delante y atrapa a la presa; luego las recoge.", "Nakaya et al. 2016, Scientific Reports 6: 27786"],
      ["alimentacion", "rostro", "La nota con el rostro", "Su morro largo está lleno de ampollas de Lorenzini: nota la electricidad de los músculos de peces y calamares escondidos.", W("Goblin_shark")],
      ["sueno", "flotar", "Flota con su hígado de aceite", "Su hígado lleno de aceite lo mantiene casi sin peso en el agua: nada despacio, sin esfuerzo.", W("Goblin_shark")],
      ["defensa", "rosado", "Invisible en la oscuridad", "Su color rosado es invisible en la oscuridad del fondo, donde no llega la luz roja.", W("Goblin_shark")],
      ["nacimiento", "crias-vivas", "Crías que nacen vivas (se cree)", "Como sus parientes, se cree que las crías crecen dentro de la madre y nacen vivas; nunca se ha visto una hembra preñada.", W("Goblin_shark")],
    ],
  },
];

export const CONDUCTAS_S2_MAS: readonly Conducta[] = ESPECIES.flatMap((e) => e.cs.map((c) => conducta(e, c)));
