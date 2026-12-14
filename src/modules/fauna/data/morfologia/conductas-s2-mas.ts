import { actor, cosa, fijo, momentos, p, type Categoria, type Conducta, type Forma } from "./conductas";
import { real } from "./tipos";

/**
 * LAS CONDUCTAS DE LOS NUEVOS DEL SANTUARIO 2 (T72, D86; reglas.md §1.8, D22: su catálogo propio obligatorio;
 * `santuario2-mas.ts`): los maestros nuevos (T72 y, con la temática de T75, D94) y las siete especies que cierran la cadena alimenticia abisal. Cinco por
 * especie, de cuatro categorías o más, cada una con su fuente. Escenas sencillas, como las de los maestros del 1
 * (`conductas-explotados.ts`): un actor y lo que come o caza, su cría, otro de su especie, su refugio. En el agua, con la
 * superficie muy por encima (D65: bajo el fondo marino).
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const HONDO = 4;

export type C = readonly [categoria: Categoria, id: string, nombre: string, describe: string, fuente: string];
export interface Especie {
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

export function conducta(e: Especie, [categoria, id, nombre, describe, fuente]: C): Conducta {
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
    // T101 (D130): el maestro que entra por el cangrejo herradura (que pasa a emblema).
    id: "alvinella", fijo: true, come: { forma: "burbujas", mide: 0.3, nombre: "las bacterias de la fuente" }, cria: { mide: 0.05, nombre: "un embrión" }, refugio: { forma: "barro", nombre: "su tubo en la chimenea" },
    cs: [
      ["alimentacion", "tentaculos", "Recoge bacterias con los tentáculos", "Saca del tubo sus tentáculos con cilios y recoge las bacterias y la materia del agua de la fuente.", W("Pompeii_worm")],
      ["defensa", "calor", "La cola en el agua caliente", "Vive con la cola en agua de hasta 50 °C y la cabeza a ~22 °C, en el borde de las chimeneas negras.", "Ravaux et al. 2013, PLoS ONE 8: e64074"],
      ["social", "vellon", "Su vellón de bacterias", "Alimenta con moco a las bacterias de su espalda, que le forman un vellón de hasta 1 cm y limpian el agua de la fuente.", "Grzymski et al. 2008, PNAS 105: 17516–17521"],
      ["nido", "tubo", "Su tubo en la chimenea", "Vive en un tubo de capas como de contrachapado, pegado a la pared de la chimenea, con otros cientos.", W("Pompeii_worm")],
      ["reproduccion", "embrion-frio", "Sus embriones, en lo frío", "Sus embriones solo se desarrollan entre 2 y 20 °C: lejos del calor donde viven sus padres.", W("Pompeii_worm")],
    ],
  },
  {
    // T115 (D150): el protector del 2, un pulpo gigante (ficción) que se porta como un pulpo de verdad: sus conductas son
    // las reales del pulpo, con su fuente.
    id: "kraken", come: { forma: "pez", mide: 0.01, nombre: "un banco de peces", presa: true }, cria: { mide: 0.05, nombre: "un kraken joven" }, refugio: { forma: "cueva", nombre: "su guarida en la cúpula" },
    cs: [
      ["caza", "tantea", "Tantea con las puntas de los brazos", "Mete las puntas de sus brazos en las grietas y cada brazo busca por su cuenta: dos tercios de los ~500 millones de neuronas de un pulpo están en sus brazos.", "Hochner 2012, Current Biology 22: R887–R892"],
      ["social", "aprende-mirando", "Aprende mirando a otro", "Mira cómo otro pulpo elige y luego hace lo mismo: el aprendizaje por observación del pulpo común.", "Fiorito y Scotto 1992, Science 256: 545–547"],
      ["defensa", "color", "Cambia de color y de textura", "En una fracción de segundo se oscurece, palidece o se cubre de manchas y eriza las papilas de su piel hasta parecer roca.", "Hanlon 2007, Current Biology 17: R400–R404"],
      ["nido", "guarida", "Arregla su guarida", "Elige una guarida, saca las piedras que sobran y tapa la entrada con otras; sale a comer y vuelve a ella.", "Mather 1994, Journal of Zoology 233: 359–368"],
      ["defensa", "herramienta", "Lleva su refugio consigo", "Como el pulpo de coco, carga con dos mitades de cáscara para encerrarse en ellas si le amenazan: usa herramientas.", "Finn, Tregenza y Norman 2009, Current Biology 19: R1069–R1070"],
      ["sueno", "suena", "Duerme y cambia de color en sueños", "Duerme quieto y pálido y, a ratos, en un sueño activo, le pasan ondas de color por la piel y se le mueven los ojos y los brazos.", "Medeiros et al. 2021, iScience 24: 102223"],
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
  // ── T75 (D94): los que vencen a la muerte ──
  {
    id: "turritopsis", come: { forma: "kril", mide: 0.15, nombre: "una larva del plancton", presa: true }, cria: { mide: 0.3, nombre: "un pólipo nuevo" },
    cs: [
      ["caza", "tentaculos", "Pesca con los tentáculos", "Late la campana, se deja caer con los tentáculos abiertos y lleva al manubrio rojo las larvas y los huevos que se le pegan.", W("Turritopsis_dohrnii")],
      ["defensa", "volver-a-polipo", "Vuelve a ser joven", "Herida, hambrienta o vieja, no muere: se hunde, recoge la campana y los tentáculos en un quiste y en uno o dos días es otra vez pólipo, que dará medusas nuevas.", "Piraino et al. 1996, Biological Bulletin 190: 302–312"],
      ["reproduccion", "colonia-de-polipos", "Del pólipo, medusas", "El pólipo crece en colonia pegado al fondo y suelta por gemación medusas pequeñas, idénticas a la que volvió atrás.", "Bavestrello, Sommer y Sarà 1992, Scientia Marina 56: 137–140"],
      ["social", "viajeras", "Viajan en el agua de lastre", "Iguales genéticamente, sus colonias aparecen en puertos de medio mundo: viajan en el agua de lastre de los barcos.", "Miglietta y Lessios 2009, Biological Invasions 11: 825–834"],
      ["sueno", "a-la-deriva", "A la deriva", "Entre latidos se queda quieta, con los tentáculos abiertos, y la corriente la lleva sin gastar.", W("Turritopsis_dohrnii")],
    ],
  },
  {
    id: "coscinasterias", come: { forma: "almejas", mide: 0.25, nombre: "una almeja", presa: true }, cria: { mide: 0.5, nombre: "su otra mitad" }, refugio: { forma: "piedra", nombre: "una piedra" },
    cs: [
      ["caza", "estomago-fuera", "Come con el estómago fuera", "Abraza una almeja, tira de las valvas con sus pies ambulacrales y mete el estómago por la rendija para digerirla dentro de su concha.", W("Starfish")],
      ["reproduccion", "fision", "Se parte en dos", "Tira de sus brazos hacia lados contrarios hasta que el disco se rasga: de una salen dos estrellas, y cada una rehace los brazos que le faltan.", "Crozier 1920, Biological Bulletin 39: 116–129"],
      ["nacimiento", "rehacerse", "Rehace los brazos", "Tras dividirse, cada mitad tiene tres o cuatro brazos largos y le van saliendo los cortos: por eso casi siempre tiene brazos de largos distintos.", "Alves, Pereira y Ventura 2002, Marine Biology 140: 95–101"],
      ["defensa", "soltar-brazo", "Suelta un brazo", "Si la atrapan por un brazo, lo suelta (autotomía) y huye; el brazo perdido le vuelve a crecer.", W("Starfish")],
      ["nido", "bajo-piedra", "Bajo una piedra", "Pasa el día escondida bajo piedras y algas, en el fondo de roca.", W("Coscinasterias_tenuispina")],
    ],
  },
  {
    id: "somniosus", come: { forma: "pez", mide: 0.15, nombre: "un pez", presa: true }, cria: { mide: 0.07, nombre: "una cría" },
    cs: [
      ["caza", "lento", "Caza despacio", "Nada tan despacio (0,34 m/s) que caza presas más rápidas quizá mientras duermen: en su estómago aparecen focas y peces enteros.", "Watanabe et al. 2012, Journal of Experimental Marine Biology and Ecology 426: 5–11"],
      ["alimentacion", "carrona", "Aprovecha lo que cae", "Come también carroña: restos de ballenas, focas y hasta renos que caen al mar.", W("Greenland_shark")],
      ["nacimiento", "crias-vivas", "Crías vivas", "Las crías nacen vivas, de unos 40 cm, tras crecer dentro de la madre; ella no es madura hasta los 150 años.", "Nielsen et al. 2016, Science 353: 702–704"],
      ["sueno", "frio-lento", "Vive despacio en el frío", "En el agua helada del fondo su cuerpo va lento: crece un centímetro al año y vive siglos.", "Nielsen et al. 2016, Science 353: 702–704"],
      ["defensa", "carne-toxica", "Carne que no se come", "Su carne lleva tanto óxido de trimetilamina (que la protege del frío y la presión) que es tóxica fresca.", W("Greenland_shark")],
    ],
  },
  {
    id: "monorhaphis", fijo: true, come: { forma: "burbujas", mide: 0.2, nombre: "bacterias y nieve marina" }, cria: { mide: 0.1, nombre: "una larva" }, refugio: { forma: "barro", nombre: "el fango donde clava su espícula" },
    cs: [
      ["alimentacion", "filtrar", "Filtra el agua", "El agua entra por sus poros, deja las bacterias y las partículas en sus cámaras y sale limpia por el ósculo de arriba.", W("Hexactinellid")],
      ["nido", "espicula", "Clavada en el fondo", "Se sostiene clavada en el fango con su espícula de vidrio de hasta 3 m, que crece capa a capa durante milenios.", W("Monorhaphis")],
      ["sueno", "milenios", "Once mil años quieta", "Una vivió unos 11 000 años en el mismo sitio: sus capas guardan cómo cambió el agua del océano.", "Jochum et al. 2012, Chemical Geology 300–301: 143–151"],
      ["social", "refugio-de-otros", "Casa de otros", "Sobre su espícula se asientan corales, anémonas y gusanos: es un poste de vida en el fango.", W("Monorhaphis")],
      ["reproduccion", "larvas", "Suelta larvas", "Como las demás esponjas de vidrio, suelta larvas que nadan un poco y se asientan en el fondo.", W("Hexactinellid")],
    ],
  },
  {
    id: "arctica", fijo: true, come: { forma: "burbujas", mide: 0.2, nombre: "el fitoplancton que cae" }, cria: { mide: 0.1, nombre: "una larva" }, refugio: { forma: "barro", nombre: "la arena donde se entierra" },
    cs: [
      ["alimentacion", "sifon", "Filtra con el sifón", "Con los sifones fuera de la arena, aspira agua y filtra el fitoplancton y la nieve marina.", W("Ocean_quahog")],
      ["defensa", "enterrarse", "Se entierra y se cierra", "Ante el peligro, o sin más, se entierra y cierra la concha días enteros; baja su metabolismo casi a nada.", "Strahl et al. 2011, Comparative Biochemistry and Physiology A 158: 513–519"],
      ["sueno", "quinientos-anos", "Quinientos años en la arena", "Ming vivió 507 años en el fondo de Islandia, sumando un anillo a su concha cada año.", "Butler et al. 2013, Palaeogeography, Palaeoclimatology, Palaeoecology 373: 141–151"],
      ["reproduccion", "desove", "Desova en el agua", "Sigue reproduciéndose de muy vieja: suelta huevos y esperma al agua, y las larvas nadan antes de asentarse.", W("Ocean_quahog")],
      ["nido", "arena", "Su sitio en la arena", "Vive enterrada en arena o fango, de 4 a 480 m, con solo los sifones fuera.", W("Ocean_quahog")],
    ],
  },
  {
    id: "lamellibrachia", fijo: true, come: { forma: "burbujas", mide: 0.3, nombre: "el sulfuro de la filtración" }, cria: { mide: 0.05, nombre: "una larva" }, refugio: { forma: "barro", nombre: "su mata de tubos" },
    cs: [
      ["alimentacion", "raices", "Come por las raíces", "Sin boca: toma el sulfuro del sedimento por las raíces de su tubo y sus bacterias hacen con él la comida.", "Freytag et al. 2001, PNAS 98: 13408–13413"],
      ["nido", "mata", "En matas de cientos", "Vive en matas de cientos de tubos sobre las filtraciones frías, que dan casa a cangrejos, gambas y peces.", W("Lamellibrachia_luymesi")],
      ["social", "cultivar", "Cultiva su comida con otras", "Devuelve sulfato por las raíces y las bacterias del sedimento lo vuelven sulfuro: la mata se fabrica su propia comida.", "Cordes et al. 2005, PLoS Biology 3: e77"],
      ["sueno", "siglos", "Dos siglos en su tubo", "Crece tan despacio que un tubo de 2 m tiene de 170 a 250 años.", "Bergquist, Williams y Fisher 2000, Nature 403: 499–500"],
      ["defensa", "esconder-penacho", "Esconde el penacho", "Si algo lo toca, mete el penacho rojo dentro del tubo y lo tapa con el obturáculo.", W("Lamellibrachia_luymesi")],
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
