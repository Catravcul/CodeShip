import type { Reality } from "@core/reality";
import { enlaceDe, type EntradaCatalogo } from "../domain/catalogo";
import type { AreaCatalogo } from "./en-escena";
import { fichaEspecie } from "./fichas";
import { LOBES_SOURCE, STAFF_SOURCE, TOWERS, CAP_NAME } from "@modules/sanctuary-one/data/site";
import { censoS1, PROTECTOR_S1 } from "@modules/sanctuary-one/application/personajes";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { censoS2, censoS3 } from "@modules/aerial-sanctuary/application/personajes";
import { TRAINERS } from "@modules/aerial-sanctuary/data/trainers";
import { PERSONAL_PN } from "@modules/aerial-sanctuary/data/planta-nuclear";
import { CUERPOS, CUERPOS_SOURCE } from "@modules/aerial-sanctuary/data/centro-galactico";
import { COMPUERTAS_S2 } from "@modules/aerial-sanctuary/data/compuertas";
import { sitiosFondo, XENOFIOFOROS, RECORD_PEZ } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { REAL_SPECIES } from "@modules/aerial-sanctuary/data/bioma-real";
import { SIN_JORNADA } from "@modules/aerial-sanctuary/application/gente";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { FLORA_PREHISTORICA } from "@modules/aerial-sanctuary/data/prehistorico";
import { FLORA_CRETACICA } from "@modules/earth-medium/data/cretacico";
import { HABITATS_TIERRA, NODOS_TIERRA } from "@modules/earth-medium/data/earth-medium";
import { HABITATS_NUBES, NODOS } from "@modules/nubes-abierto/data/nubes-abierto";
import { censoOasis } from "@modules/oasis/application/personajes";
import { sitiosOasis } from "@modules/oasis/application/sitios";
import { SPECIES_CATALOG } from "@modules/adoption/data/catalog";
import { CAPAS_SOL } from "@modules/sol/data/capas";
import { FUENTE } from "@modules/sol/data/fuentes";
import { DOMENICA_ID, GRUPOS, MANCHAS, MANCHA_REAL, PUNTO_DESCENSO } from "@modules/sol/data/escena";

/**
 * LOS CATÁLOGOS DE CADA SANTUARIO (D176, T135; docs/design/catalogos.md, generado de aquí). Cada área lista, una a una, sus
 * especies, objetos, sitios y personajes: la prueba común (`catalogos.test.ts`) los compara con lo que su escena registra
 * (`en-escena.ts`) y falla si algo sale sin entrada, si una entrada ya no sale o si le falta fuente, enlace o etiqueta.
 * La fuente y el enlace de una especie salen de sus datos (`fichas.ts`): una especie nueva solo necesita su id aquí (y su
 * etiqueta si no es real, o un enlace si ninguna de sus fuentes lo trae).
 */

type Over = Partial<Pick<EntradaCatalogo, "nombre" | "fuente" | "enlace">>;

/** Una especie del área, con su ficha. */
const esp = (id: string, etiqueta: Reality = "real", over: Over = {}): EntradaCatalogo => {
  const f = fichaEspecie(id);
  return { tipo: "especie", id, nombre: f?.nombre ?? id, etiqueta, fuente: f?.fuente ?? "", enlace: f?.enlace ?? "", ...over };
};
const especies = (ids: readonly string[], ficcion: readonly string[] = []): EntradaCatalogo[] => ids.map((id) => esp(id, ficcion.includes(id) ? "ficcion" : "real"));

const entrada = (tipo: EntradaCatalogo["tipo"], id: string, nombre: string, etiqueta: Reality, fuente: string, enlace?: string): EntradaCatalogo => ({ tipo, id, nombre, etiqueta, fuente, enlace: enlace ?? enlaceDe(fuente) ?? "" });

/** La ficha de Cold Sanctuary de un humano (docs/cold-sanctuary/personajes/), o su índice si no tiene propia. */
const SIN_FICHA: Readonly<Record<string, string>> = { jefeconstruccion: "tote", nevaeh: "README" };
const fichaHumano = (id: string): string => `docs/cold-sanctuary/personajes/${SIN_FICHA[id.toLowerCase()] ?? id.toLowerCase()}.md`;

/** Los nombres de las filas de «Personajes» (para leer el catálogo; los ids van escritos abajo). */
const NOMBRES = new Map([...censoS1(), ...censoS2(), ...censoS3(), ...censoOasis()].map((p) => [p.id, { nombre: p.nombre, registro: p.registro }]));
const pjNombre = (id: string) => NOMBRES.get(id)?.nombre ?? id;

/** Un humano de Cold Sanctuary: licencia (el mismo mundo, sus personajes traídos aquí). */
const humano = (id: string, fuente: string): EntradaCatalogo => entrada("personaje", id, pjNombre(id), "licencia", fuente, fichaHumano(id.replace(/^planta:/, "")));
/** Un maestro, emblema o protector: un animal con inteligencia humana (ficción), con su especie y su papel. */
const criatura = (id: string, doc: string): EntradaCatalogo => {
  const reg = NOMBRES.get(id)?.registro ?? id;
  const f = fichaEspecie(reg);
  return entrada("personaje", id, pjNombre(id), "ficcion", `CastLove, ${doc} (su papel; su especie, ${f?.nombre ?? reg}: ${f?.fuente ?? "sin ficha"})`, doc);
};

const MAESTROS_S1_DOC = "docs/design/maestros-s1.md";
const MAESTROS_S2_DOC = "docs/design/maestros-s2.md";
const MAESTROS_S3_DOC = "docs/design/maestros-s3.md";
const EMBLEMAS_DOC = "docs/design/emblemas-y-protectores.md";
const AREA2_DOC = "docs/design/santuario1-sabana.md";

// ── Santuario 1 ───────────────────────────────────────────────────────────────────────────────────────────────────────
const S1_ESPECIES = ["oso-polar", "lobo-artico", "zorro-artico", "liebre-artica", "reno", "buey-almizclero", "foca-anillada", "morsa", "orca", "beluga", "ballena", "arao", "gaviota-marfil", "pinguino", "malamute", "drosophila", "mosca", "mariquita", "abeja", "cerdo", "gallina", PROTECTOR_S1.especie, "vaca", "oveja", "cabra", "pato", "pavo", "conejo", "vison", "raton", "rata", "cobaya", "beagle", "macaco"];
const S1_HUMANOS = ["Linduarda", "Lizmibet", "Goluis", "Panterilia", "Gohageneis", "Irosene", "JefeConstruccion", "Andrea", "Nesvitor", "Amykhuz", "Karen", "Alicita", "Ducristin", "Josedrilo", "Maite", "Shalva", "Adaguchi", "Gallarle", "Julian", "Fausto", "David", "Adonis", "Yulo", "Lale", "Ivelyna", "Luciana", "Malena", "Consol", "Fernando", "Kushal", "Nevaeh", "Sadhguru", "Neo"];
const S1_MAESTROS = ["La gallina", "La vaca", "La oveja", "La cabra", "El pato", "El pavo", "El conejo", "El visón", "El zorro ártico", "El ratón", "La rata", "La cobaya", "El beagle", "El macaco"];
const S1_CASQUETES = ["Norte", "Centro", "Sur", "Este", "BosqueOeste", "BosqueNorte", "Glaciar", "Costa"];

// ── Santuario 2 ───────────────────────────────────────────────────────────────────────────────────────────────────────
const S2_MAESTROS = ["pulpo", "hydra", "coscinasterias", "turritopsis", "tardigrado", "rotifero", "alvinella", "monorhaphis", "arctica", "somniosus", "lamellibrachia", "nautilo", "celacanto", "hallucigenia"];
const S2_FAUNA = ["gamba-hidrotermal", "cerdito-de-mar", "pez-linterna", "calamar-vampiro", "isopodo-gigante", "medusa-atolla", "pulpo-dumbo", "pez-vibora", "rape-abisal", "tiburon-duende"];
const S2_CUERPOS = ["sol", "mercurio", "venus", "tierra", "marte", "jupiter", "saturno", "urano", "neptuno"];
const FONDO_ESPECIES = ["elpidia", "hirondellea-dubia", "eurythenes-andhakarae", "pez-caracol-hadal", "bathycallisoma-schellenbergi", "ofiura-hadal", "enypniastes", "macellicephala", "bassozetus", "hyalonema", "bathycrinus", "umbellula", "bathypathes", "keratoisis"];
/** Jamieson et al. 2021 (la fauna de esta fosa), como lo cita la ficha del pez caracol hadal. */
const JAMIESON_2021 = fichaEspecie("pez-caracol-hadal")?.fuente ?? "";
const FONDO_DOC = "docs/design/santuario2.md";
/** Los sitios del fondo (sitiosFondo), con su fuente; su etiqueta es la del sitio. */
const FONDO_FUENTE: Readonly<Record<string, [string, string]>> = {
  compuerta: ["CastLove, D123: la esclusa de la nave abre al fondo de la fosa", FONDO_DOC],
  "limiting-factor": ["Wikipedia, DSV Limiting Factor (Triton 36000/2; bajó a la fosa de las Sandwich del Sur en 2019)", "https://en.wikipedia.org/wiki/DSV_Limiting_Factor"],
  chimeneas: ["White et al. 2002 (el brillo débil de las chimeneas hidrotermales); Wikipedia, Hydrothermal vent", "https://en.wikipedia.org/wiki/Hydrothermal_vent"],
  volcan: ["Wikipedia, South Sandwich Islands (un arco volcánico activo sobre la fosa)", "https://en.wikipedia.org/wiki/South_Sandwich_Islands"],
  carrona: [`${JAMIESON_2021}; ${RECORD_PEZ.source}`, "https://en.wikipedia.org/wiki/Snailfish"],
  borron: ["CastLove, D163 (B3): el emblema del fondo; la especie, Wikipedia, Psychrolutes marcidus", "https://en.wikipedia.org/wiki/Blobfish"],
  guardian: ["CastLove, D163 (B4): el guardián del fondo; la especie, Lomax et al. 2024 (Ichthyotitan severnensis), Wikipedia", "https://en.wikipedia.org/wiki/Ichthyotitan"],
  xenofioforos: [XENOFIOFOROS.tamM.source, "https://en.wikipedia.org/wiki/Xenophyophorea"],
};

// ── Santuario 3 ───────────────────────────────────────────────────────────────────────────────────────────────────────
const S3_INSECTOS = ["drosophila", "saltamontes", "hormiga", "mariposa", "mariquita", "crisopa", "abeja", "abejorro", "pelotero", "avispon", "mantis", "cucaracha", "asilido", "libelula", "mosca", "sirfido", "carronero"];
const S3_ENTRENADORAS = ["karen", "julian", "linduarda", "lizmibet", "adaguchi", "luciana", "andrea", "fausto", "david", "adonis", "ivelyna", "malena", "amykhuz", "gohageneis", "nesvitor", "irosene"];
const S3_ISLAS_REINO = ["entrenamiento", "lanzadera", "parque", "muelle", "plataforma", "glaciar"];
const ISLA_ESPECIES = ["fitoplancton", "algas", "manglar", "opuntia", "palo-santo", "semillas", "scalesia", "miconia", "pampa", "saltamontes", "artropodos", "peces", "tortuga", "iguana-terrestre", "iguana-marina", "lagartija", "pinzon", "cucuve", "piquero", "fragata", "gavilan", "paloma-bravia", "quetzalcoatlus"];

// ── Santuario 4 ─────────────────────────────────────────────────────────────────────────────────
const TIERRA_FAUNA = ["triceratops", "edmontosaurio", "anquilosaurio", "paquicefalosaurio", "tiranosaurio", "anzu", "aquerorraptor", "ornitomimo", "tescelosaurio", "campsosaurio"];
const TIERRA_INSIGNIAS = ["manati-amazonico", "caiman-negro", "pirarucu", "jaguar", "charapa", "boto"];
const TIERRA_FLORA = ["secuoya-k", "araucaria-k", "platano-k", "ginkgo-k", "magnolia-k", "palmera-k", "cicada-k", "helecho-k", "cola-de-caballo-k", "hoja-flotante-k"];
const TIERRA_SITIOS = ["bosque", "llanura", "humedal", "lomas", "maestro", "residencias", "alimentacion", "energia", "taller", "hidrica", "entrenamiento", "ciencias", "convivencia", "hospital", "terminal"];
const TIERRA_DOC = "docs/design/earth-medium.md";
const NUBES_FAUNA = ["meganeura", "mazothairos", "arthropleura", "myriacantherpestes", "hibbertopterus", "pulmonoscorpius"];
const NUBES_INSIGNIAS = ["abeja", "paloma-migratoria", "abejorro", "mariposa", "buitre-dorsiblanco", "saltamontes"];
const NUBES_FLORA = ["psaronius", "lepidodendron", "sigillaria", "calamites"];
const NUBES_SITIOS = ["bosque", "pradera", "humedal", "farallones", "meseta", "maestro", "residencias", "alimentacion", "huerto", "taller", "hidrica", "entrenamiento", "ciencias", "convivencia", "hospital"];
const NUBES_DOC = "docs/design/nubes-abierto.md";
const S4_ESPECIES = ["proteo", "pez-popovo", "gamba-cueva", "anfipodo-cueva", "murcielago-cueva", "isopodo-cueva", "escarabajo-cueva"];
// (The olm, the sixth, is in the cave's fauna already.)
const S4_INSIGNIAS = ["ajolote", "murcielago-moreno", "salangana", "perrito-pradera", "conejo"];
const S4_SITIOS = ["mirador", "arbol", "lago", "terrazas", "isla", "meseta", "colosal-fuego", "colosal-agua", "maestro", "residencias", "ciencias", "entrenamiento", "convivencia", "alimentacion", "cultivo"];
const S4_DOC = "docs/design/oasis.md";

// ── Santuario 6 ───────────────────────────────────────────────────────────────────────────────────────────────────────
const S6_ESPECIES = ["gato", "gato-siames", "gato-maine-coon", "chihuahua", "perro-mestizo", "raton", "gallina", "gallina-leghorn", "gallina-sedosa", "codorniz", "medaka", "medaka-himedaka", "medaka-hdrr", "pez-cebra", "xifo", "tilapia", "pez-ciego", "fundulo", "pez-sapo", "caracol", "caracol-albino", "nerita", "gamba-roja", "gamba-amano", "halocaridina", "anfipodo", "asellus", "dafnia", "copepodo", "artemia", "grillo", "grillo-bimaculado", "polilla", "mosca", "mosca-soldado", "gusano-seda", "tenebrio", "zophobas", "cucaracha", "abeja", "lombriz", "lombriz-comun", "colembolo", "colembolo-iso", "cochinilla", "armadillidium", "tardigrado", "medusa-luna", "calamar-bobtail", "granadero", "ceratofilo", "cultivos", "euglena", "nitrificantes", "bacterias-hidrogeno"];

// ── Santuario 8 ───────────────────────────────────────────────────────────────────────────────────────────────────────
const S8_OFANIM = ["Zohar", "Ardén", "Selá", "Corel", "Nogah", "Ilún", "Radía", "Helia", "Fotia", "Lumen", "Ignea", "Talía", "Amarí", "Orén", "Sirel", "Eloén", "Kaelo", "Ninar"];
const S8_DOC = "docs/design/santuario8-sol.md";
const oficioOfan = (id: string) => GRUPOS.flatMap((g) => g.miembros.map((m) => ({ ...m, grupo: g.nombre }))).find((m) => m.id === id);

const porId = <T extends { id: string }>(xs: readonly T[], id: string): T | undefined => xs.find((x) => x.id === id);

/** Every human we have, in every sanctuary (reglas.md §6.6). */
const gente = (quienes: readonly string[], doc: string) => quienes.map((n) => entrada("personaje", n, n === "JefeConstruccion" ? "Tote" : n, "ficcion", "Berón (2027-01-01): los humanos que tenemos, en todos los santuarios", doc));

export const CATALOGOS: Readonly<Record<AreaCatalogo, readonly EntradaCatalogo[]>> = {
  s1: [
    ...especies(S1_ESPECIES),
    ...S1_HUMANOS.map((id) => humano(id, STAFF_SOURCE)),
    ...S1_MAESTROS.map((id) => criatura(id, MAESTROS_S1_DOC)),
    criatura("emblema:cerdo", "docs/design/cerdo-gigante.md"),
    // R9: the guardian that receives the pig (the Wendigo; `GUARDIAN_DE_EMBLEMA_S1` swaps it back to the anaconda).
    criatura(PROTECTOR_S1.id, PROTECTOR_S1.especie === "wendigo" ? "docs/design/santuario1.md" : EMBLEMAS_DOC),
    ...["servicios", "entrenamiento", "ciencias", "produccion", "campos"].map((id) => {
      const t = porId(TOWERS, id);
      return entrada("sitio", id, t ? `Edificio-árbol: ${t.building}` : id, "licencia", t?.source ?? "", "docs/design/santuario1.md");
    }),
    ...S1_CASQUETES.map((c) => entrada("sitio", `casquete:${c}`, CAP_NAME[c] ?? c, "licencia", LOBES_SOURCE, "docs/design/santuario1.md")),
  ],
  "s1-area2": [
    ...especies(AREA2_S1.fauna.map((f) => f.id)),
    esp(AREA2_S1.emblema.personaje.especie),
    esp(AREA2_S1.protector.personaje.especie),
    criatura(AREA2_S1.emblema.personaje.id, EMBLEMAS_DOC),
    criatura(AREA2_S1.protector.personaje.id, EMBLEMAS_DOC),
    ...AREA2_S1.sitios().map((x) => entrada("sitio", x.id, x.nombre, x.reality, x.source, enlaceDe(x.source) ?? AREA2_DOC)),
  ],
  "s2-nave": [
    ...gente(STAFF, "docs/design/reglas.md"),
    ...especies([...S2_MAESTROS, "limulus", "kraken", ...S2_FAUNA], ["kraken"]),
    ...S2_MAESTROS.map((id) => criatura(`insecto:${id}`, MAESTROS_S2_DOC)),
    criatura("insecto:limulus", EMBLEMAS_DOC),
    ...PERSONAL_PN.quienes.map((id) => humano(`planta:${id}`, PERSONAL_PN.source)),
    criatura("emblema:limulus", EMBLEMAS_DOC),
    criatura("protector:kraken", EMBLEMAS_DOC),
    ...S2_CUERPOS.map((id) => entrada("sitio", id, porId(CUERPOS, id)?.name ?? id, "real", CUERPOS_SOURCE)),
    entrada("sitio", "agujero-negro", "Sagitario A*, en el polo de abajo", "real", "Event Horizon Telescope Collaboration 2022, ApJL 930: L12 (la sombra de Sagitario A*); su tamaño en la nave, nuestro (D58)", "https://en.wikipedia.org/wiki/Sagittarius_A*"),
    ...["compuerta-arriba", "compuerta-planta"].map((id) => {
      const g = porId(COMPUERTAS_S2, id);
      return entrada("objeto", id, g?.nombre ?? id, g?.reality ?? "ficcion", `CastLove, D123 y D138: ${g?.cruzar ?? ""}`, FONDO_DOC);
    }),
  ],
  "s2-fondo": [
    ...gente(STAFF, "docs/design/reglas.md"),
    ...especies(FONDO_ESPECIES),
    esp("xenofioforos", "real", { nombre: "Xenofióforos (Xenophyophorea)", fuente: XENOFIOFOROS.tamM.source, enlace: "https://en.wikipedia.org/wiki/Xenophyophorea" }),
    esp("pez-borron"),
    esp("ichthyotitan"),
    criatura("emblema:borron", EMBLEMAS_DOC),
    criatura("protector:ichthyotitan", EMBLEMAS_DOC),
    ...Object.entries(FONDO_FUENTE).map(([id, [fuente, enlace]]) => {
      const s = porId(sitiosFondo(), id);
      return entrada("sitio", id, s?.nombre ?? id, s?.reality ?? "real", fuente, enlace);
    }),
  ],
  "s3-reino": [
    ...gente(SIN_JORNADA, "docs/design/reglas.md"),
    ...especies([...S3_INSECTOS, "dragon"], ["dragon"]),
    ...S3_ENTRENADORAS.map((id) => humano(id, porId(TRAINERS, id)?.source ?? "")),
    ...S3_INSECTOS.map((id) => criatura(`insecto:${id}`, MAESTROS_S3_DOC)),
    criatura("emblema:abeja", "docs/design/pupa-abeja.md"),
    criatura("protector:dragon", "docs/design/dragon.md"),
    ...S3_ISLAS_REINO.map((id) => entrada("sitio", id, buildLayout(1, "nubes").islands.find((i) => i.id === id)?.name ?? id, "ficcion", "CastLove, D62 (Berón 2026-12-11: el 3 sobre las nubes, a 40 km, cada piso en su nube)", "docs/design/nubes.md")),
  ],
  "s3-isla": [
    ...gente(STAFF, "docs/design/reglas.md"),
    ...especies(ISLA_ESPECIES),
    criatura("emblema:paloma", EMBLEMAS_DOC),
    criatura("protector:quetzalcoatlus", EMBLEMAS_DOC),
    entrada("sitio", "bioma", "La Isla de las alturas (Santa Cruz, Galápagos)", "real", REAL_SPECIES[0]!.source),
  ],
  "s1-earth-medium": [
    ...especies([...TIERRA_FAUNA, ...TIERRA_INSIGNIAS]),
    ...gente(STAFF, TIERRA_DOC),
    ...TIERRA_FLORA.map((id) => {
      const f = porId(FLORA_CRETACICA, id)!;
      return entrada("especie", id, `${f.nombre} (${f.latin})`, "real", f.alto.fuente.texto, TIERRA_DOC);
    }),
    ...TIERRA_SITIOS.map((id) => entrada("sitio", id, porId([...HABITATS_TIERRA, ...NODOS_TIERRA], id)?.nombre ?? id, "ficcion", "CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02)", TIERRA_DOC)),
  ],
  "s3-nubes": [
    ...especies([...NUBES_FAUNA, ...NUBES_INSIGNIAS]),
    ...gente(STAFF, NUBES_DOC),
    ...NUBES_FLORA.map((id) => {
      const f = porId(FLORA_PREHISTORICA, id)!;
      return entrada("especie", id, `${f.nombre} (${f.latin})`, "real", f.alto.fuente.texto);
    }),
    ...NUBES_SITIOS.map((id) => entrada("sitio", id, porId([...HABITATS_NUBES, ...NODOS], id)?.nombre ?? id, "ficcion", "CastLove, las láminas de Berón de air/clouds (2027-01-01)", NUBES_DOC)),
    entrada("sitio", "comandante", "El Comandante del Gas, colosal", "ficcion", "CastLove, la lámina «Santuario de las nubes» de Berón (2027-01-01)", NUBES_DOC),
  ],
  s4: [
    ...gente(STAFF, "docs/design/reglas.md"),
    ...especies([...S4_ESPECIES, ...S4_INSIGNIAS]),
    criatura("protector:dragon-oasis", S4_DOC),
    ...S4_SITIOS.map((id) => entrada("sitio", id, porId(sitiosOasis(), id)?.label ?? id, "ficcion", "CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego", S4_DOC)),
  ],
  s6: S6_ESPECIES.map((id) => esp(id, SPECIES_CATALOG.find((e) => e.id === id)?.real === false ? "licencia" : "real")),
  s8: [
    esp("ofanim", "ficcion", { nombre: "Ofanim (seres del Sol)", fuente: FUENTE.ofanim, enlace: S8_DOC }),
    entrada("personaje", DOMENICA_ID, "Doménica, ofan", "ficcion", FUENTE.mision, S8_DOC),
    ...S8_OFANIM.map((id) => {
      const m = oficioOfan(id);
      return entrada("personaje", id, m ? `${id} (${m.grupo}: ${m.oficio})` : id, "ficcion", FUENTE.ofanim, S8_DOC);
    }),
    ...CAPAS_SOL.map((c) => entrada("sitio", `capa:${c.id}`, c.nombre, "real", c.desdeKm.fuente)),
    ...MANCHAS.map((m) => entrada("sitio", m.id, m.nombre, "real", MANCHA_REAL.tamanoKm.fuente)),
    entrada("sitio", PUNTO_DESCENSO.id, PUNTO_DESCENSO.nombre, "ficcion", FUENTE.mision, S8_DOC),
    // L4: los edificios de plasma (D167), pendientes: fuera de la escena a escala real hasta rehacerlos.
  ],
};
