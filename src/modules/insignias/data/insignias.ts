import { real, type Fuente } from "../../fauna/data/morfologia/tipos";
import type { Gestacion } from "../domain/gestacion";
import { GESTACIONES } from "./gestaciones";

/**
 * THE INSIGNIAS OF EVERY SANCTUARY (Berón 2026-12-27: «todos los santuarios deben llegar a tener 6 insignias, y todas son
 * animales que han sido afectados por los humanos, los más afectados en la historia de la humanidad»): six in each of the
 * law's escenarios (levels/data/ley-santuarios.ts), each with what humans did to it and where we read it. The simulation
 * (application/cortejo.ts) and the war (macrocosmos/data/santuarios-guerra.ts) both go by this list. The first of each is
 * its principal: the emblem that was already there, beside its guardian's head.
 */
export const INSIGNIAS_POR_SANTUARIO = 6;

export interface InsigniaDef {
  readonly id: string;
  /** The escenario of the law. */
  readonly escenario: string;
  /** Its species in the morphology library. */
  readonly especie: string;
  /** With its article: «El león». */
  readonly nombre: string;
  /** What humans did, or do, to it. */
  readonly explotada: string;
  readonly fuentes: readonly Fuente[];
  /** The insignia that already had its own place in the scene (`PAREJAS` of fauna/application/guardias.ts). */
  readonly principal?: true;
  /** How it grows before it is born; only the war's sanctuaries have it yet (pendientes LS4). */
  readonly gestacion?: Gestacion;
}

type Fila = readonly [especie: string, nombre: string, explotada: string, fuentes: readonly Fuente[]];

/** One escenario's six; the first is its principal, with the id it already had (or none, in the selva). */
function seis(escenario: string, principal: string | undefined, filas: readonly Fila[]): InsigniaDef[] {
  return filas.map(([especie, nombre, explotada, fuentes], i) => ({
    id: i === 0 && principal ? principal : `insignia:${especie}`,
    escenario,
    especie,
    nombre,
    explotada,
    fuentes,
    ...(i === 0 && principal ? { principal: true as const } : {}),
    ...(GESTACIONES[especie] ? { gestacion: GESTACIONES[especie]! } : {}),
  }));
}

const AMAZONIA = "Antunes et al. 2016, Science Advances (pieles de 1904 a 1969), https://pmc.ncbi.nlm.nih.gov/articles/PMC5061472/";
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

export const INSIGNIAS: readonly InsigniaDef[] = [
  ...seis("sabana", "emblema:pangolin-sabana", [
    ["pangolin-terrestre", "El pangolín", "el mamífero salvaje más traficado del mundo: más de un millón sacados del campo en una década, por sus escamas y su carne", [real("Foro Económico Mundial, https://www.weforum.org/stories/resilience-peace-and-security/pangolins-the-worlds-most-trafficked-mammals-get-a-helping-hand/")]],
    ["elefante-africano", "El elefante", "muerto por el marfil de sus colmillos: de unos 1,3 millones en 1979 a unos 415.000 en 2015", [real("Our World in Data, https://ourworldindata.org/elephant-populations (la cifra de 1979 pudo ser alta)")]],
    ["rinoceronte-negro", "El rinoceronte negro", "cazado por su cuerno: perdió el 96 % entre 1970 y 1993, de unos 65.000 a 2.300", [real("International Rhino Foundation, https://rhinos.org/about-rhinos/rhino-species/black-rhino/")]],
    ["leon", "El león", "sin tierra ni presas y muerto por los ganaderos: de unos 100.000 a poco más de 32.000 en cincuenta años", [real("Mongabay 2012 (Riggio et al.), https://news.mongabay.com/2012/12/lion-population-falls-68-percent-in-50-years/")]],
    ["licaon", "El licaón", "perseguido como alimaña: solo en Zambia mataron a casi 5.000 entre 1945 y 1959; quedan unos 6.600", [real("«Conserving the African wild dog I», Oryx 2007, https://www.cambridge.org/core/journals/oryx (la persecución)"), real("African Wildlife Foundation, https://www.awf.org/node/7145 (los que quedan)")]],
    ["guepardo", "El guepardo", "cazado y arrinconado: de unos 100.000 en 1900 a 7.100 en 2016; en Namibia mataban a más de 800 al año en los ochenta", [real("Revisión en https://pmc.ncbi.nlm.nih.gov/articles/PMC7150087/")]],
  ]),
  ...seis("selva", undefined, [
    ["manati-amazonico", "El manatí", "arponeado por su cuero y su grasa: unos 113.000 entre 1904 y 1969", [real(AMAZONIA)]],
    ["caiman-negro", "El caimán negro", "desollado para zapatos y bolsos: unos 4,4 millones entre 1904 y 1969", [real(AMAZONIA)]],
    ["pirarucu", "El pirarucú", "pescado hasta borrarlo: ya no queda en el 19 % de las comunidades estudiadas y está agotado en el 57 %", [real("Castello et al. 2014, https://www.eurekalert.org/news-releases/827260")]],
    ["jaguar", "El jaguar", "muerto por su piel manchada: unos 183.000 entre 1904 y 1969, solo en la Amazonia", [real(AMAZONIA)]],
    ["charapa", "La charapa", "saqueados sus nidos para hacer aceite: 48 millones de huevos entre 1848 y 1859", [real("Oryx, https://www.cambridge.org/core/journals/oryx/article/on-the-future-of-the-giant-south-american-river-turtle-podocnemis-expansa/225A0FD5FAA23A766D9BEB5D333936CC")]],
    ["boto", "El boto", "matado para usarlo de cebo de pesca: en Mamirauá se reduce a la mitad cada diez años", [real("PBS Nature, https://www.pbs.org/wnet/nature/blog/amazon-river-dolphins-in-decline")]],
  ]),
  ...seis("polo-dragon", "emblema:morsa-polo", [
    ["morsa", "La morsa", "cazada durante siglos por el marfil de sus colmillos, su grasa y su piel; en Svalbard casi la exterminaron, hasta que se protegió en 1952", [real("UNIS, https://www.unis.no/wp-content/uploads/2023/02/summary08.pdf")]],
    ["oso-polar", "El oso polar", "cazado por su piel: unos 300 al año en Svalbard hasta que se protegió en 1973, al menos 30.000 en un siglo", [real("Instituto Polar Noruego, https://npolar.no/en/newsarticle/from-extensive-hunting-to-conservation-and-research-on-the-king-of-the-arctic/")]],
    ["ballena", "La ballena jorobada", "arponeada por su aceite: la caza redujo la mayoría de sus poblaciones en más del 95 %", [real("NOAA Fisheries, https://www.fisheries.noaa.gov/species/humpback-whale")]],
    ["beluga", "La beluga", "cazada en Svalbard desde el siglo XVIII hasta 1960: bastantes más de 15.000", [real("Distribution and catch of white whales at Svalbard, https://tidsskrift.dk/meddrgroenland_biosci/article/view/142537")]],
    ["reno", "El reno", "cazado hasta borrarlo de casi todo Svalbard hacia 1900; se protegió en 1925 y ha vuelto a unos 22.000", [real("https://www.eurekalert.org/news-releases/799538")]],
    ["zorro-artico", "El zorro ártico", "atrapado por su piel de invierno: unos 400 tramperos en Svalbard entre 1890 y 1941", [real("Museo de Svalbard, https://svalbardmuseum.no/en/fur-hunting (los tramperos; no hay cuenta de zorros)")]],
  ]),
  ...seis("nave", "emblema:limulus", [
    ["limulus", "El cangrejo herradura", "molido para abono, más de 1,5 millones al año entre 1850 y 1920; hoy se le saca la sangre azul para las pruebas médicas", [real("Extinction Stories, https://pressbooks.pub/extinctionstories/chapter/atlantic-horseshoe-crab/")]],
    ["delfin", "El delfín", "ahogado en las redes del atún: más de 6 millones entre 1959 y 1976 en el Pacífico oriental", [real("NOAA Fisheries, preguntas sobre el atún «dolphin-safe», https://www.fisheries.noaa.gov/ (sobre todo delfines manchados y tornillo; la figura es la del mular)")]],
    ["somniosus", "El tiburón de Groenlandia", "pescado por el aceite de su hígado: 32.000 en Groenlandia solo en 1910", [real("Edwards et al. 2019, Frontiers in Marine Science, https://doi.org/10.3389/fmars.2019.00087")]],
    ["nautilo", "El nautilo", "pescado de más para vender su concha de adorno y joya", [real("NOAA Fisheries, https://www.fisheries.noaa.gov/species/chambered-nautilus")]],
    ["pulpo", "El pulpo", "pescado cada vez más: de 179.000 toneladas en 1980 a 355.000 en 2014", [real("Sauer et al. 2019, https://www.seafoodsource.com/news/supply-trade/comprehensive-review-of-world-octopus-fisheries-released")]],
    ["celacanto", "El celacanto", "lo creían extinto; hoy muere como captura accidental y está en peligro crítico", [real(W("Coelacanth"))]],
  ]),
  ...seis("fondo", "emblema:borron", [
    ["pez-borron", "El pez borrón", "muere como captura accidental de los arrastreros que buscan cangrejos y langostas en el fondo", [real("Mongabay 2010, https://news.mongabay.com/2010/01/photos-gelatinous-blobfish-in-danger")]],
    ["keratoisis", "El coral bambú", "una colonia de animales a la que las redes de arrastre arrancan del fondo de una pasada", [real(W("Bamboo_coral"))]],
    ["bathypathes", "El coral negro", "arrancado para hacer joyas hasta dañar sus poblaciones; su comercio se vigila desde 1981", [real("CITES, CoP17 doc. 52, https://cites.org/")]],
    ["hirondellea-dubia", "El anfípodo de la fosa", "vive a más de 10 km de hondo y ya lleva en el cuerpo venenos industriales prohibidos hace décadas", [real("Universidad de Newcastle 2017, https://www.ncl.ac.uk/press/articles/archive/2017/02/deepsea (medido en Hirondellea gigas, del mismo género)")]],
    ["gamba-hidrotermal", "La gamba de las fuentes", "su única casa, las fuentes calientes de la dorsal atlántica, tiene ya contratos de exploración minera", [real("Autoridad Internacional de los Fondos Marinos, https://www.isa.org.jm/exploration-contracts/polymetallic-sulphides/ (la amenaza es a su hábitat)")]],
    ["tiburon-duende", "El tiburón duende", "sale muerto en redes y palangres que buscaban otros peces", [real("Florida Museum, https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/goblin-shark/ (la UICN lo da por ahora como de preocupación menor)")]],
  ]),
  ...seis("reino", "emblema:abeja", [
    ["abeja", "La abeja", "explotada por su miel; en China se ha perdido hasta el 80 % de la abeja asiática desde que trajeron la europea", [real("South China Morning Post 2017, https://www.scmp.com/news/china/society/article/2083725/why-chinas-asian-honeybees-are-losing-out-their-western")]],
    ["paloma-migratoria", "La paloma migratoria", "eran de 3.000 a 5.000 millones; las cazaron para vender su carne y talaron sus bosques: la última, Martha, murió en 1914", [real(W("Passenger_pigeon")), real("Natural History Museum, https://www.nhm.ac.uk/discover/passenger-pigeon-how-the-worlds-most-common-bird-went-extinct.html")]],
    ["abejorro", "El abejorro", "criado en cajas para polinizar invernaderos: los que escapan contagian sus enfermedades a los silvestres", [real("Otterstatter y Thomson 2008, https://pmc.ncbi.nlm.nih.gov/articles/PMC2464710/")]],
    ["mariposa", "La mariposa apolo", "cazada y vendida a coleccionistas, más cara cuanto más rara", [real("Nautilus, https://nautil.us/the-hidden-butterfly-trade-510827")]],
    ["buitre-dorsiblanco", "El buitre dorsiblanco", "envenenado por el diclofenaco que se daba al ganado: desde los años noventa ha muerto cerca del 99 %", [real(W("White-rumped_vulture")), real("BirdLife International, https://datazone.birdlife.org/species/factsheet/white-rumped-vulture-gyps-bengalensis")]],
    ["saltamontes", "La langosta", "la de las Montañas Rocosas pasó de 12,5 billones en 1875 a desaparecer: la última se recogió en 1904", [real(`${W("Rocky_Mountain_locust")} (la extinta es Melanoplus spretus; la figura es la de la langosta migratoria)`)]],
  ]),
  ...seis("isla", "emblema:paloma", [
    ["paloma-bravia", "La paloma bravía", "domesticada hace más de 3.000 años para carne, abono y mensajes, también en las guerras; luego llamada «rata con alas» y perseguida", [real("National Geographic, https://www.nationalgeographic.com/animals/article/history-of-pigeons")]],
    ["tortuga", "La tortuga gigante", "embarcada viva como despensa: los balleneros se llevaron unas 200.000 de las Galápagos", [real("Galapagos Conservation Trust, https://galapagosconservation.org.uk/?p=6309")]],
    ["iguana-terrestre", "La iguana terrestre", "borrada de la isla de Santiago después de 1835 por la gente y los animales que trajo; en 2019 devolvieron más de 1.400", [real("Smithsonian Magazine 2019, https://www.smithsonianmag.com/smart-news/iguana-last-documented-charles-darwin-has-been-reintroduced-galapagos-island-180971209")]],
    ["iguana-marina", "La iguana marina", "el petróleo de un barco encallado en 2001 mató en un año al 62 % de las de Santa Fe", [real("Princeton 2002, https://www.princeton.edu/news/2002/06/11/low-level-oil-spills-can-cause-serious-damage")]],
    ["gavilan", "El gavilán de Galápagos", "perseguido por la gente hasta desaparecer de cinco islas: quedan unas 150 parejas", [real(W("Galapagos_hawk"))]],
    ["pinzon", "El pinzón", "la mosca Philornis, que llevó la gente hacia los años sesenta, chupa la sangre de los pollos en el nido", [real("Yale Environment 360, https://e360.yale.edu/features/in_galapagos_an_insidious_threat_to_darwins_finches")]],
  ]),
  // Those that live underground, or in caves: of the oasis's own region, only the olm.
  ...seis("oasis", undefined, [
    ["proteo", "El proteo", "recogido para venderlo como mascota y envenenado en su cueva por los pesticidas, el mercurio y los PCB que se filtran de la superficie", [real(W("Olm"))]],
    ["ajolote", "El ajolote", "criado por millares en laboratorios y peceras, y casi perdido en su casa: de unos 6.000 por km² en 1998 a 36 en 2014, por el agua sucia y los peces que trajo la gente", [real("Conservation International, https://www.conservation.org/blog/axolotls-are-on-the-brink-can-we-bring-them-back")]],
    ["murcielago-moreno", "El murciélago moreno", "un hongo de Europa, que casi seguro llevó una persona a una cueva de Nueva York, mató a más del 90 % en menos de diez años", [real("USGS, https://www.usgs.gov/news/white-nose-syndrome-killed-over-90-three-north-american-bat-species"), real("National Invasive Species Information Center, https://www.invasivespeciesinfo.gov/terrestrial/pathogens-and-diseases/white-nose-syndrome")]],
    ["salangana", "La salangana", "le quitan el nido de saliva para hacer sopa: en las islas Andamán perdió el 80 % en los años noventa", [real("Oryx, https://www.cambridge.org/core/journals/oryx/article/protection-of-the-whitenest-swiftlet-aerodramus-fuciphagus-in-the-andaman-islands-india-an-assessment/C193094526BC2B2BB729D06E87E254EB")]],
    ["perrito-pradera", "El perrito de la pradera", "envenenado en sus madrigueras y cazado a tiros como plaga del ganado: queda alrededor del 5 % de los que había", [real("Center for Biological Diversity, https://biologicaldiversity.org/species/mammals/black-tailed_prairie_dog/endangered_species_act_profile.html")]],
    ["conejo", "El conejo", "contagiado a propósito de mixomatosis: en 1950 murió cerca del 90 % de los 600 millones de Australia, y en 1952 la soltaron también en Francia", [real("The Conversation, https://theconversation.com/the-little-known-story-of-how-germ-warfare-against-rabbits-in-australia-backfired-in-europe-295980")]],
  ]),
];

export const insigniasDe = (escenario: string): readonly InsigniaDef[] => INSIGNIAS.filter((i) => i.escenario === escenario);
export const insigniaPorId = (id: string): InsigniaDef | undefined => INSIGNIAS.find((i) => i.id === id);
/** The ones that go with the guardian besides its principal. */
export const companerasDe = (escenario: string): readonly InsigniaDef[] => insigniasDe(escenario).filter((i) => !i.principal);
/** Its row in the Mapa: what it is, what was done to it and where it is now. */
export const nombreEnMapa = (i: InsigniaDef): string => `${i.nombre}, insignia`;
export const descEnMapa = (i: InsigniaDef, con: string): string => `${i.nombre}: ${i.explotada}. El santuario ${i.nombre.startsWith("La ") ? "la" : "lo"} defiende: va junto a ${con} (su tamaño, ficción)`;
