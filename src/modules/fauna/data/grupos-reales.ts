/**
 * N2 (Berón 2026-12-16 09:33: «no se ha realizado la revisión de cada animal y packs/rebaños que pedí»): EL GRUPO REAL
 * DE CADA ESPECIE DE BASE, con fuente: cómo vive (solo, en pareja, en familia, en manada, en rebaño, en banco, en
 * colonia, en agregación donde hay comida, o fijo al fondo) y de cuántos es su grupo, del más pequeño que se ve en la
 * naturaleza al más grande. La prueba común (`fauna/application/grupos-escena.test.ts`) exige una fila a cada especie de
 * base de cada área (`AREAS_FAUNA`) y compara con ella cómo la pone su escena.
 */
export type UnidadSocial =
  | "solitario" // vive solo (y la madre con sus crías)
  | "territorial" // solo o en pareja, defendiendo su trozo
  | "familia" // la pareja con sus crías, o un grupo familiar que coopera
  | "manada" // un grupo estable que se mueve y caza o pasta junto
  | "rebaño" // un grupo grande de herbívoros, que se junta y se separa
  | "banco" // peces o crustáceos en enjambre
  | "colonia" // crían juntos, en un mismo sitio
  | "agregacion" // solitarios que se juntan donde hay comida o refugio
  | "fijo" // pegado al fondo, en campos o praderas
  | "cria"; // va con su madre

export interface GrupoReal {
  readonly unidad: UnidadSocial;
  /** Cuántos son en un grupo de los que se ven (individuos, crías incluidas), del más pequeño al más grande. */
  readonly min: number;
  readonly max: number;
  readonly fuente: string;
}

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const g = (unidad: UnidadSocial, min: number, max: number, fuente: string): GrupoReal => ({ unidad, min, max, fuente });
const MUCHOS = 1_000_000;

export const GRUPOS_REALES: Readonly<Record<string, GrupoReal>> = {
  // ── El 1, fuera: el Ártico (estrecho de Nares) ────────────────────────────────────────────────────────────────────
  "oso-polar": g("solitario", 1, 4, `${W("Polar_bear")}: solitario; la osa con 1–3 oseznos hasta los 2,5 años`),
  "lobo-artico": g("manada", 2, 20, `${W("Arctic_wolf")}: manadas de 2 a 20; Mech y Boitani 2003`),
  "zorro-artico": g("familia", 2, 20, `${W("Arctic_fox")}: la pareja con su camada (de 5 a 8, hasta 25) en la madriguera`),
  "liebre-artica": g("rebaño", 1, 3000, `${W("Arctic_hare")}: sola o en grupos, en el Alto Ártico de decenas a miles`),
  reno: g("rebaño", 5, MUCHOS, `${W("Reindeer")}: rebaños de decenas en verano a cientos de miles en la migración`),
  "buey-almizclero": g("rebaño", 5, 75, `${W("Muskox")}: rebaños de 8 a 20 en verano y de 12 a 24 en invierno, hasta 75`),
  "foca-anillada": g("agregacion", 1, 100, `${W("Ringed_seal")}: solitaria; en la muda se tienden sueltas en el hielo junto a sus agujeros`),
  morsa: g("manada", 2, 10000, `${W("Walrus")}: manadas de pocas a miles en las playas y los témpanos`),
  orca: g("manada", 2, 40, `${W("Orca")}: grupos familiares (pods) de 2 a 15, a veces más; Pitman y Durban 2012 (las de la banquisa, de 5 a 7)`),
  ballena: g("solitario", 1, 20, `${W("Humpback_whale")}: sola o en grupos pequeños y pasajeros; hasta ~20 al comer juntas`),
  beluga: g("manada", 2, 2000, `${W("Beluga_whale")}: grupos de 2 a 25, y cientos o miles en los estuarios en verano`),
  "gaviota-marfil": g("colonia", 2, 500, `${W("Ivory_gull")}: colonias en nunataks y acantilados; Gilg et al. 2009, Polar Biol 32:1275`),
  arao: g("colonia", 10, MUCHOS, `${W("Thick-billed_murre")}: colonias de miles en los acantilados; Gaston y Hipfner 2000`),
  // Guardadas para un bioma futuro (K8, guardadas-polo.ts): no están en escena, con su grupo para cuando vuelvan.
  pinguino: g("colonia", 10, MUCHOS, `${W("Adélie_penguin")}: colonias de cientos a cientos de miles`),
  "pinguino-emperador": g("colonia", 10, 50000, `${W("Emperor_penguin")}: colonias de cientos a decenas de miles`),
  "petrel-niveo": g("colonia", 2, 10000, `${W("Snow_petrel")}: cría en colonias en nunataks`),
  foca: g("agregacion", 1, 100, `${W("Weddell_seal")}: grupos sueltos junto a las grietas del hielo`),
  delfin: g("manada", 2, 1000, `${W("Common_bottlenose_dolphin")}: grupos de 2 a 15, a veces cientos`),
  // Crías: van con su madre (layout.ts `lifeOf`: cada una sigue a una adulta del grupo).
  osezno: g("cria", 1, 3, `${W("Polar_bear")}: 1–3 oseznos con su madre`),
  "cria-foca": g("cria", 1, 1, `${W("Ringed_seal")}: una cría, en su guarida de nieve`),
  "polluelo-pinguino": g("cria", 1, 2, `${W("Adélie_penguin")}: 1–2 polluelos por nido`),
  "cachorro-malamute": g("cria", 1, 10, `${W("Alaskan_Malamute")}: camadas de 4 a 10`),
  // Los insectos de los pisos del 1 (el criadero, el colmenar): en sus cajas y colmenas.
  drosophila: g("agregacion", 2, MUCHOS, `${W("Drosophila_melanogaster")}: se juntan en la fruta que fermenta`),
  mosca: g("agregacion", 2, MUCHOS, `${W("Housefly")}: se juntan donde hay restos y estiércol`),
  mariquita: g("agregacion", 1, MUCHOS, `${W("Coccinellidae")}: solas al cazar pulgones; en invierno, en agregaciones de miles`),
  abeja: g("colonia", 1000, 80000, `${W("Western_honey_bee")}: colonias de 10 000 a 80 000 obreras`),

  // ── El 1, la sabana del Serengeti ──────────────────────────────────────────────────────────────────────────────
  nu: g("rebaño", 10, MUCHOS, `${W("Blue_wildebeest")}: rebaños de decenas que se juntan en la migración (~1,3 millones)`),
  cebra: g("rebaño", 5, 200000, `${W("Plains_zebra")}: harenes de 5 a 15 que se juntan en rebaños grandes con los ñus`),
  "gacela-thomson": g("rebaño", 5, 700, `${W("Thomson's_gazelle")}: rebaños de 5 a 60, cientos en la estación seca`),
  guepardo: g("familia", 1, 6, `${W("Cheetah")}: la hembra sola o con sus cachorros; los machos, en coaliciones de 2–3; Caro 1994`),
  leon: g("manada", 3, 30, `${W("Lion")}: manadas de 3 a 30 (unos 15 de media en el Serengeti); Packer 2023`),
  "hiena-manchada": g("manada", 3, 90, `${W("Spotted_hyena")}: clanes de 5 a 90 que se reparten en grupos pequeños para buscar comida`),
  "elefante-africano": g("familia", 2, 30, `${W("African_bush_elephant")}: familias de hembras y crías de 6 a 20 con su matriarca; Moss 1988`),
  jirafa: g("rebaño", 2, 50, `${W("Masai_giraffe")}: grupos sueltos de 2 a 20 que cambian`),
  "bufalo-cafre": g("rebaño", 3, 2000, `${W("African_buffalo")}: rebaños de cientos; los machos viejos, en grupos de 3 a 12 junto al agua`),
  hipopotamo: g("manada", 5, 200, `${W("Hippopotamus")}: grupos de 10 a 30 en su poza, hasta 200`),
  // SM4b: las que añade la sabana nueva (morfologia/sabana-map.ts)
  facoquero: g("familia", 2, 18, `Animal Diversity Web, https://animaldiversity.org/accounts/Phacochoerus_africanus/: piaras de hembras con sus crías, de hasta 18; los machos adultos, solos o en grupos de solteros`),
  avestruz: g("manada", 5, 50, "Animal Diversity Web, https://animaldiversity.org/accounts/Struthio_camelus/ («flocks of 5 to 50»); Wikipedia, https://en.wikipedia.org/wiki/Common_ostrich («nomadic groups of 5 to 50 birds»)"),
  "leopardo-africano": g("solitario", 1, 4, "Wikipedia, https://en.wikipedia.org/wiki/Leopard («It is a solitary animal outside the mating season»; la hembra, con sus 2–4 cachorros); Animal Diversity Web, https://animaldiversity.org/accounts/Panthera_pardus/ («Leopards are solitary, nocturnal carnivores»)"),
  licaon: g("manada", 2, 27, "Wikipedia, https://en.wikipedia.org/wiki/African_wild_dog («It lives in permanent packs consisting of two to 27 adults and yearling pups»); Animal Diversity Web, https://animaldiversity.org/accounts/Lycaon_pictus/ («An average pack size, currently, is 7 to 15 members»)"),
  babuino: g("manada", 15, 150, "Wikipedia, https://en.wikipedia.org/wiki/Olive_baboon («The olive baboon lives in groups of 15 to 150»); Animal Diversity Web, https://animaldiversity.org/accounts/Papio_anubis/ («An average troop may be comprised of 39 to 97 animals»)"),
  "rinoceronte-negro": g("solitario", 1, 13, `Animal Diversity Web, https://animaldiversity.org/accounts/Diceros_bicornis/: solitario; la hembra, con su cría; a veces se juntan hembras (el mayor grupo visto, de 13, pasajero)`),
  "cocodrilo-nilo": g("agregacion", 1, 100, `${W("Nile_crocodile")}: solitario; decenas se juntan en los vados de la migración (${W("Mara_River")})`),

  // ── El 1, la selva amazónica (Mamirauá) ──
  anaconda: g("solitario", 1, 13, `${W("Green_anaconda")}: solitaria; en la cría, hasta 12 machos alrededor de una hembra`),
  boto: g("agregacion", 1, 8, `${W("Amazon_river_dolphin")}: solo o en parejas, rara vez más de 4; algunos grupos mayores donde hay pesca`),
  "manati-amazonico": g("agregacion", 1, 8, `${W("Amazonian_manatee")}: solitario; a veces, grupos de pocos donde comen`),
  pirarucu: g("agregacion", 1, 500, "Castello 2004, North American Journal of Fisheries Management 24: 379: se cuentan muchos en un mismo lago de várzea cuando baja el agua; en la cría, en pareja"),
  "caiman-negro": g("agregacion", 1, 100, `${W("Black_caiman")}: solitario; se juntan en los lagos y playas que quedan en la vaciante; cuántos, nuestro`),
  charapa: g("agregacion", 1, MUCHOS, `${W("Arrau_turtle")}: las hembras salen por cientos o miles a poner en la misma playa`),
  capibara: g("manada", 2, 100, `${W("Capybara")}: grupos de 10 a 20 con un macho dominante, hasta 50–100 en la estación seca`),
  jaguar: g("solitario", 1, 5, `${W("Jaguar")}: solitario; la hembra, con sus cachorros`),
  "uacari-blanco": g("manada", 5, 100, `${W("Bald_uakari")}: grupos de varios machos y hembras, de 5 a 30 y a veces hasta cien`),
  hoatzin: g("colonia", 2, 50, `${W("Hoatzin")}: gregario, anida en colonias pequeñas sobre el agua; cuántos, nuestro`),

  // ── El 2, la fauna abisal de la nave (los oasis de las fuentes) ──────────────────────────────────────────────────
  "gamba-hidrotermal": g("banco", 10, MUCHOS, `${W("Rimicaris_exoculata")}: enjambres de miles por m² en las chimeneas`),
  "cerdito-de-mar": g("agregacion", 2, 1000, `${W("Scotoplanes")}: rebaños de cientos en el fango, juntos donde cae comida`),
  "pez-linterna": g("banco", 2, MUCHOS, `${W("Lanternfish")}: en bancos y en la capa de dispersión profunda`),
  "calamar-vampiro": g("solitario", 1, 1, `${W("Vampire_squid")}: solitario, flota en la zona de mínimo oxígeno`),
  "isopodo-gigante": g("agregacion", 1, 50, `${W("Giant_isopod")}: solitario; muchos se juntan en una carroña`),
  "medusa-atolla": g("solitario", 1, 1, `${W("Atolla_jellyfish")}: sola, a la deriva`),
  "pulpo-dumbo": g("solitario", 1, 1, `${W("Grimpoteuthis")}: solitario, junto al fondo`),
  "pez-vibora": g("solitario", 1, 1, `${W("Viperfish")}: solitario, acecha con su luz`),
  "rape-abisal": g("solitario", 1, 1, `${W("Anglerfish")}: solitario (el macho, pegado a la hembra en algunas especies)`),
  "tiburon-duende": g("solitario", 1, 1, `${W("Goblin_shark")}: solitario`),

  // ── El 2, el fondo de la fosa ──────────────────────────────────────────────────────────────────────────────────
  elpidia: g("agregacion", 2, MUCHOS, `${W("Elpidia")}: miles por hectárea en las fosas; Jamieson 2015, «The Hadal Zone»`),
  "hirondellea-dubia": g("banco", 10, MUCHOS, `${W("Hirondellea")}: enjambres de miles en cada carroña; Jamieson 2015`),
  "eurythenes-andhakarae": g("banco", 2, 10000, `${W("Eurythenes")}: llegan en enjambre a la carroña; Jamieson 2015`),
  "pez-caracol-hadal": g("agregacion", 1, 50, `${W("Snailfish")}: solitario; varios se juntan a comer anfípodos junto a la carroña (Linley et al. 2016)`),
  "bathycallisoma-schellenbergi": g("banco", 2, 10000, `${W("Amphipoda")}: los carroñeros de la fosa llegan en enjambre; Jamieson 2015`),
  "ofiura-hadal": g("agregacion", 2, MUCHOS, `${W("Brittle_star")}: alfombras densas en el sedimento`),
  enypniastes: g("solitario", 1, 1, `${W("Enypniastes")}: sola, nadando sobre el fondo`),
  macellicephala: g("solitario", 1, 1, `${W("Polynoidae")}: solitario, entre el sedimento`),
  bassozetus: g("solitario", 1, 1, `${W("Bassozetus")}: solitario, junto al fondo`),
  hyalonema: g("fijo", 1, MUCHOS, `${W("Hyalonema")}: clavada en el fango, en campos de esponjas`),
  bathycrinus: g("fijo", 1, MUCHOS, `${W("Crinoid")}: los lirios de mar del abismo, en praderas`),
  umbellula: g("fijo", 1, MUCHOS, `${W("Umbellula")}: clavada en el fango, dispersa o en grupos`),
  bathypathes: g("fijo", 1, MUCHOS, `${W("Antipatharia")}: en la roca, en jardines de coral`),
  keratoisis: g("fijo", 1, MUCHOS, `${W("Isididae")}: en la roca, en jardines de coral`),

  // ── El 4, el oasis subterráneo (el karst dinárico) ─────────────────────────────────────────────────────
  proteo: g("agregacion", 1, 10, `${W("Olm")}: se juntan varios bajo las piedras y en las grietas; cuántos, nuestro`),
  "pez-popovo": g("banco", 5, MUCHOS, "Slow Food, https://www.fondazioneslowfood.com/en/?p=100709: en bancos; al inundarse el valle salían en gran número"),
  "anfipodo-cueva": g("agregacion", 1, 50, `${W("Niphargus")}: en los charcos y galerías de la cueva; cuántos, nuestro`),
  "gamba-cueva": g("agregacion", 1, 50, `${W("Troglocaris")}: en las aguas de la cueva; cuántas, nuestro`),
  // Los insectos prehistóricos: ningún fósil dice cuántos iban juntos; lo de sus parientes de hoy, o nuestro.
  meganeura: g("territorial", 1, 6, `${W("Dragonfly")}: las libélulas de hoy defienden su trozo, varias en el mismo humedal; cuántas aquí, nuestro`),
  mazothairos: g("agregacion", 1, 20, `${W("Palaeodictyoptera")}: donde hay plantas que sorber; cuántos, nuestro`),
  arthropleura: g("agregacion", 1, 12, `${W("Arthropleura")}: rastros y restos en los mismos claros; cuántos, nuestro`),
  myriacantherpestes: g("agregacion", 1, 50, `${W("Millipede")}: los milpiés se juntan donde hay hojas húmedas; cuántos, nuestro`),
  hibbertopterus: g("agregacion", 1, 20, `${W("Horseshoe_crab")}: los cangrejos herradura se juntan en la orilla para criar; cuántos, nuestro`),
  pulmonoscorpius: g("solitario", 1, 1, `${W("Scorpion")}: los escorpiones viven solos`),
  // Los animales de Hell Creek: lo que dicen sus yacimientos; donde callan, lo nuestro, dicho.
  triceratops: g("solitario", 1, 3, `${W("Triceratops")}: casi siempre aparece uno solo; en un yacimiento de Montana había tres jóvenes juntos`),
  edmontosaurio: g("rebaño", 5, 1000, `${W("Edmontosaurus")}: yacimientos con miles de huesos suyos; cuántos iban juntos, nuestro`),
  anquilosaurio: g("solitario", 1, 1, `${W("Ankylosaurus")}: muy pocos fósiles, y siempre de uno solo`),
  paquicefalosaurio: g("familia", 1, 8, `${W("Pachycephalosaurus")}: se daban cabezazos entre ellos; cuántos iban juntos, nuestro`),
  tiranosaurio: g("territorial", 1, 2, `${W("Tyrannosaurus")}: la mayoría, solos; que fueran en grupo se discute`),
  anzu: g("familia", 1, 6, `${W("Anzu_wyliei")}: pocos fósiles, sueltos; cuántos iban juntos, nuestro`),
  aquerorraptor: g("familia", 1, 4, `${W("Dromaeosauridae")}: de sus parientes se han hallado varios juntos; cuántos, nuestro`),
  ornitomimo: g("manada", 2, 20, `${W("Ornithomimidae")}: hay yacimientos de varios individuos en su familia; cuántos, nuestro`),
  tescelosaurio: g("familia", 1, 3, `${W("Oryctodromeus")}: un pariente, con dos jóvenes en la madriguera; de él no se sabe`),
  campsosaurio: g("agregacion", 1, 12, `${W("Champsosaurus")}: abundante en los mismos ríos; cuántos juntos, nuestro`),
  "isopodo-cueva": g("agregacion", 1, 50, "Beauché y Richard 2013, https://pmc.ncbi.nlm.nih.gov/articles/PMC3585876: las cochinillas de tierra se juntan; cuántas en la cueva, nuestro"),
  "escarabajo-cueva": g("agregacion", 1, 20, `${W("Leptodirus")}: donde hay restos y guano; cuántos, nuestro`),
  "murcielago-cueva": g("colonia", 2, 400, `${W("Greater_horseshoe_bat")} y Animal Diversity Web (Rhinolophus ferrumequinum): en racimos al hibernar y en colonias de cría; el máximo, nuestro`),

  // ── El 3, la Isla de las alturas (Galápagos) ────────────────────────────────────────────────────────────────────
  tortuga: g("solitario", 1, 30, `${W("Galápagos_tortoise")}: solitaria; se juntan en las charcas y los pastos de la altura`),
  "iguana-terrestre": g("territorial", 1, 2, `${W("Galápagos_land_iguana")}: solitaria y territorial (el macho defiende su trozo)`),
  "iguana-marina": g("colonia", 10, 5000, `${W("Marine_iguana")}: colonias de decenas a miles en las rocas de la orilla`),
  lagartija: g("territorial", 1, 2, `${W("Microlophus")}: territorial; el macho defiende su roca`),
  pinzon: g("rebaño", 2, 100, `${W("Darwin's_finches")}: fuera de la cría, en bandadas que buscan comida juntas`),
  cucuve: g("familia", 2, 12, `${W("Galápagos_mockingbird")}: grupos familiares que crían juntos y defienden su territorio`),
  piquero: g("colonia", 10, 10000, `${W("Blue-footed_booby")}: colonias en la costa; pescan en grupo`),
  fragata: g("colonia", 10, 10000, `${W("Magnificent_frigatebird")}: colonias y dormideros en los arbustos de la costa`),
  gavilan: g("familia", 2, 8, `${W("Galápagos_hawk")}: grupos poliándricos (una hembra con 2–8 machos) que crían juntos`),

  // ── El Karakórum (T81: fuera de la isla): la tierra del santuario de aire en las guerras ─────────────────────────────
  ibice: g("rebaño", 5, 30, `${W("Siberian_ibex")}: lo más común, de 5 a 30; muchos más en el celo`),
  markhor: g("rebaño", 1, 9, `${W("Markhor")}: rebaños de unas nueve hembras y crías; los machos, solos`),
  bharal: g("rebaño", 2, 200, `${W("Bharal")}: vive en rebaños, que se juntan en los valles en invierno (la página no da cifra: la horquilla es nuestra)`),
  marmota: g("familia", 2, 14, `${W("Long-tailed_marmot")}: grupos de hasta siete adultos, con sus crías (unas cuatro por camada)`),
  leopardo: g("solitario", 1, 4, `${W("Snow_leopard")}: solitario; la madre, con dos o tres crías`),
  buitre: g("colonia", 2, 100, `${W("Himalayan_vulture")}: colonias de cinco a siete parejas; en bandadas grandes en la carroña`),
  ansar: g("rebaño", 2, 10000, `${W("Bar-headed_goose")}: colonias de miles; viaja en bandadas (las de paso, nuestras)`),
  paloma: g("rebaño", 2, 200, `${W("Snow_pigeon")}: parejas y grupitos en verano; bandos de 150 o más en invierno`),
  perdiz: g("rebaño", 2, 30, `${W("Himalayan_snowcock")}: fuera de la cría, en grupos pequeños (la cifra, nuestra)`),
};
