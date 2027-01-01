import { fact } from "@modules/aerial-sanctuary/data/sources";

/**
 * LA SELVA AMAZÓNICA DEL SANTUARIO 1 (Berón 2026-12-17: «a sanctuary1 se le debe agregar la selva amazónica y la anaconda
 * se mudaría allí, puedes recrear un lugar real? Cual es el área amazónica con más detalles…? …muchísima vegetación y ríos
 * y humedad y sol»).
 *
 * The place: the Mamirauá Sustainable Development Reserve, the best-studied flooded forest (várzea) of the Amazon: 1,1 M ha
 * between the Solimões and the Japurá, a Ramsar site since 1993, with the Instituto Mamirauá doing research there for 30
 * years (the white uakari, the pirarucu, the botos, the flood pulse). It has everything he asks for: rivers, lakes,
 * forest, sun and wet air, and the water rises 10–12 m every year, which shapes every tree. The green anaconda lives in
 * its lakes and channels. Our piece: 400 × 400 m of várzea with a white-water channel (paraná), a lake and its forest
 * (the layout and sizes of each patch are ours, from the types the sources describe).
 */
export const FUENTES = {
  wiki: "Wikipedia, Mamirauá Sustainable Development Reserve: 1 124 000 ha, 2°16′ S 65°41′ O, entre el Solimões (sur), el Japurá (norte y este) y el canal Auati-Paraná; bosque inundado y humedales; uacarí blanco, pirarucú, boto y tucuxi: https://en.wikipedia.org/wiki/Mamirau%C3%A1_Sustainable_Development_Reserve",
  ramsar: "Ramsar, ficha del sitio 623 (Mamirauá): el nivel del agua varía unos 12 m (10–12 m); 2850 mm de lluvia al año; agua de 27,8 a 30,9 °C; manatí amazónico y caimán negro amenazados; restinga alta y baja, campina, lagos y canales: https://rsis.ramsar.org/ris/623",
  varzea: "Wittmann, Junk y Piedade (2004), «The várzea forests in Amazonia: flooding and the highly dynamic geomorphology interact with natural forest succession», Forest Ecology and Management 196: sucesión en la várzea (pioneras como Cecropia en las playas nuevas, várzea baja y alta), alturas de dosel de 20–35 m y emergentes como Ceiba pentandra",
  victoria: "Kew, Victoria amazonica: hojas flotantes de hasta 3 m de diámetro con el borde vuelto hacia arriba y espinas por debajo, en lagos tranquilos y aguas lentas de la llanura inundable del Amazonas: https://www.kew.org/plants/giant-amazon-waterlily",
  anaconda: "Rivas (2015), «Natural history of the green anaconda» (y Murphy y Henderson 1997): Eunectes murinus vive en pantanos, lagos y ríos lentos de la cuenca del Amazonas y el Orinoco; la mayor parte del tiempo en el agua, al acecho con los ojos y la nariz fuera",
} as const;

export const MAMIRAUA = {
  lat: -2.27,
  lon: -65.68,
  areaHa: fact(1_124_000, "real", FUENTES.wiki),
  /** How much the water rises and falls in a year, m. */
  crecidaM: fact(11, "real", FUENTES.ramsar, "10–12 m; 11 en el centro"),
  lluviaMm: fact(2850, "real", FUENTES.ramsar),
  aguaC: fact(29.3, "real", FUENTES.ramsar, "entre 27,8 y 30,9 °C"),
} as const;

/**
 * The Solimões beside the reserve (its south edge: FUENTES.wiki), widened in the scene so the guardian anaconda (160 m
 * thick, 3,6 km) swims in it (Berón 2026-12-17 11:25: «también se puede agrandar el río para que entre»): 1,4 km wide,
 * east of the várzea. The real Solimões is ~1–3 km wide by Tefé (Wikipedia, «Solimões River»; Filizola & Guyot 2009,
 * Hydrological Processes 23: 3207); its place beside our piece, ours.
 */
export const SOLIMOES = { centroX: 1250, anchoM: 1400, color: 0xb59a6c } as const;

/** The piece we draw: 540 × 540 m (the forest round the barrier's sphere, protecciones.ts LIMITE_SELVA), y = 0 the water now (falling water, «vazante», October: ours). */
export const SELVA = {
  medio: 270,
  /** The channel: a white-water paraná, café con leche, m wide (ours). */
  canalAnchoM: 46,
  /** The lake (a várzea lake, still and dark, where the waterlilies grow): centre and radius, m (ours). */
  lago: { x: -95, z: 60, r: 48 },
  /** The year's high-water mark on the trunks, over the water now, m (the flood pulse: the stain on every trunk). */
  marcaCrecidaM: 7.5,
} as const;

/** Outside, all its fauna and flora at twice their real size (reglas.md §6.3). */
export const FUERA_SELVA = 2;

export type Arbol = "ceiba" | "dosel" | "cecropia" | "acai" | "murumuru";

/** The trees of the várzea, by kind: their real heights and crowns (sources above; per-tree sizes vary ±20 % in the scene). */
export const ARBOLES: Readonly<Record<Arbol, { readonly nombre: string; readonly cientifico: string; readonly altoM: number; readonly copaM: number; readonly fuente: string }>> = {
  ceiba: { nombre: "Sumaúma (ceiba)", cientifico: "Ceiba pentandra", altoM: 50, copaM: 40, fuente: `${FUENTES.varzea}; la sumaúma, el árbol emergente de la várzea, con contrafuertes de varios metros` },
  dosel: { nombre: "Árbol del dosel de la várzea alta", cientifico: "(muchas especies)", altoM: 28, copaM: 14, fuente: FUENTES.varzea },
  cecropia: { nombre: "Embaúba", cientifico: "Cecropia latiloba", altoM: 15, copaM: 7, fuente: `${FUENTES.varzea}; la pionera de las orillas nuevas, copa en sombrilla de hojas palmeadas` },
  acai: { nombre: "Açaí", cientifico: "Euterpe oleracea", altoM: 18, copaM: 5, fuente: "Henderson (1995), The Palms of the Amazon: palmera de varios tallos finos de hasta 25 m, de suelos inundables" },
  murumuru: { nombre: "Murumuru", cientifico: "Astrocaryum murumuru", altoM: 10, copaM: 6, fuente: "Henderson (1995), The Palms of the Amazon: palmera espinosa de la várzea, de hasta 15 m" },
};

/** Where an animal of the selva lives: in the water, between water and land, in the canopy or on the ground. */
export type MedioSelva = "agua" | "anfibio" | "arboreo" | "tierra";

/**
 * Who lives here: the anaconda (the protector of sanctuary 1) and nine real species of Mamirauá, each with its figure and
 * behaviours in the fauna library (fauna/data/morfologia/santuario1-selva.ts, conductas-selva.ts) and how it treats a
 * person (tratos-selva.ts).
 */
export const FAUNA_SELVA: readonly { readonly id: string; readonly nombre: string; readonly fuente: string; readonly medio: MedioSelva }[] = [
  { id: "anaconda", nombre: "Anaconda verde (la protectora del 1)", fuente: FUENTES.anaconda, medio: "anfibio" },
  { id: "boto", nombre: "Boto (delfín rosado)", fuente: `${FUENTES.wiki}; Martin y da Silva 2004, Journal of Zoology 263: 295 (los botos de Mamirauá en el bosque inundado)`, medio: "agua" },
  { id: "manati-amazonico", nombre: "Manatí amazónico", fuente: `${FUENTES.ramsar}; Wikipedia, https://en.wikipedia.org/wiki/Amazonian_manatee`, medio: "agua" },
  { id: "pirarucu", nombre: "Pirarucú", fuente: `${FUENTES.wiki}; Castello 2004, North American Journal of Fisheries Management 24: 379 (el conteo del pirarucú en Mamirauá)`, medio: "agua" },
  { id: "caiman-negro", nombre: "Caimán negro", fuente: `${FUENTES.ramsar}; Wikipedia, https://en.wikipedia.org/wiki/Black_caiman`, medio: "anfibio" },
  { id: "charapa", nombre: "Charapa (tortuga arrau)", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Arrau_turtle (ríos y lagos de la cuenca del Amazonas; pone en las playas de arena en la vaciante)", medio: "anfibio" },
  { id: "capibara", nombre: "Capibara", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Capybara (orillas de ríos, lagos y pantanos de Sudamérica)", medio: "anfibio" },
  { id: "jaguar", nombre: "Jaguar", fuente: "Ramalho et al. 2021, «Walking on water: the unexpected evolution of arboreal lifestyle in a large top predator in the Amazon flooded forests», Ecology 102: e03286 (los jaguares de Mamirauá viven 3–4 meses al año en las copas)", medio: "arboreo" },
  { id: "uacari-blanco", nombre: "Uacarí blanco", fuente: `${FUENTES.wiki}; Ayres 1986, «Uakaris and Amazonian flooded forest» (tesis, Cambridge)`, medio: "arboreo" },
  { id: "hoatzin", nombre: "Hoatzín", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Hoatzin (anida en ramas sobre el agua del bosque inundado)", medio: "arboreo" },
];
