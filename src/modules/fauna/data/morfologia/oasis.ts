import { alas, type MedidasAla } from "./dragon";
import { R, apendice, med, tronco } from "./santuario2";
import { ANDA, BOCA, CABEZA, NADA, blando, crustaceo, ficha, pez, pieza } from "./santuario2-mas";
import { aveS3 } from "./santuario3-aves";
import { BLOQUES, PROP, ampliar, supuesto } from "./santuario3-comun";
import { LADO, dato, real, type Hueso, type Morfologia } from "./tipos";
import { cuadrupedo } from "./vertebrado";

/**
 * LA FAUNA DEL OASIS SUBTERRÁNEO, EL SANTUARIO 4 (Berón 2026-12-27; docs/design/macrocosmos.md §7.9): la de una región
 * real, el karst dinárico de Herzegovina, con la cueva de Vjetrenica (93 especies subterráneas, de
 * sus aguas y sus galerías) y el Popovo polje, el valle que se inunda sobre ella. De sus láminas: el
 * anfibio pálido de branquias rojas, los crustáceos blancos y los peces de la cueva inundada. Y las insignias que viven
 * bajo tierra o en cuevas de otras partes: el ajolote, el murciélago pardo, la salangana y el perrito de la pradera
 * (insignias/data/insignias.ts).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const VJ = "Diversity 2023, 15(8): 912 (las especies subterráneas de la cueva de Vjetrenica), https://www.mdpi.com/1424-2818/15/8/912";
const TITANETHES = "ZooKeys 2012 (la muda de Titanethes albus), https://pmc.ncbi.nlm.nih.gov/articles/PMC3335403";
const LADOS = [-1, 1] as const;
const DONDE = "las cuevas del karst dinárico (el oasis subterráneo)";
const oasis = (m: Morfologia, donde = DONDE): Morfologia => ({ ...m, santuario: 4, donde });

// ═════════════════════════════════════ LOS ANFIBIOS DE BRANQUIAS ═════════════════════════════════════

/** El cuerpo de anguila con cuatro patas cortas, y tres branquias de pluma a cada lado de la cabeza. */
function esqueletoBranquias(o: { readonly n: number; readonly ancho: number; readonly alto: number; readonly cabeza: readonly [number, number, number]; readonly pata: number; readonly branquia: number; readonly aleta: number; readonly ojo: number }): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const [w, h, l] = o.cabeza;
  const largo = 1 - l;
  const suelo = o.pata * 0.62 + o.alto * 0.2;
  const segs = tronco(add, o.n, largo, (u) => o.ancho * (u < 0.55 ? 1 : 1 - 1.5 * (u - 0.55)), (u) => o.alto * (u < 0.55 ? 1 : 1 - (u - 0.55)), "piel", [0, suelo, 0.5 - l]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, l / 2], [w, h, l], "piel", { rango: CABEZA }));
  add(pieza("hocico", "cabeza", "adorno", 0, [0, -h * 0.08, l * 0.96], [0, 0, 0], [w * 0.72, h * 0.6, l * 0.16], "piel"));
  add(pieza("mandibula", "cabeza", "mandibula", 0, [0, -h * 0.36, l * 0.1], [0, -h * 0.1, l * 0.42], [w * 0.86, h * 0.24, l * 0.84], "piel", { rango: BOCA }));
  for (const s of LADOS) {
    add(pieza(`ojo-${LADO(s)}`, "cabeza", "ojo", s, [s * w * 0.46, h * 0.28, l * 0.62], [0, 0, 0], [o.ojo * 0.5, o.ojo, o.ojo], "ojo"));
    for (let k = 0; k < 3; k++) {
      const base = `branquia-${k}-${LADO(s)}`;
      apendice(add, base, "cabeza", "tentaculo", s, k, [s * w * 0.45, h * (0.3 - 0.25 * k), l * 0.08], [0.7 + 0.25 * k, 0, s * (2.3 - 0.45 * k)], 2, o.branquia, 0.016, "branquias", -0.2, 0.4);
      for (let q = 0; q < 2; q++) add(pieza(`flecos-${k}-${q}-${LADO(s)}`, `${base}-${q}`, "adorno", s, [0, -o.branquia * 0.28, -0.008], [0, 0, 0], [0.034 - 0.008 * q, o.branquia * 0.42, 0.012], "branquias"));
    }
    const pares = [Math.round(o.n * 0.12), Math.round(o.n * 0.52)];
    pares.forEach((g, k) => apendice(add, `pata-${k}-${LADO(s)}`, segs[g]!, "falsa-pata", s, k, [s * o.ancho * 0.42, -o.alto * 0.2, -0.02], [k ? 0.4 : -0.3, 0, s * 0.95], 3, o.pata, 0.03, "piel", 0.15, 0.4));
  }
  // La cola, de lado como la de una anguila, con su aleta por arriba y por abajo.
  segs.forEach((g, j) => {
    const u = (j + 0.5) / o.n;
    if (u < 0.55) return;
    const alto = o.aleta * Math.sin(Math.PI * Math.min(1, (u - 0.5) / 0.5));
    add(pieza(`aleta-${j}`, g, "adorno", 0, [0, 0, -largo / o.n / 2], [0, 0, 0], [0.008, o.alto * 0.7 + alto, (largo / o.n) * 1.05], "aleta"));
  });
  return hs;
}

const PR = W("Olm");
/** PROTEO: el «dragón» de las cuevas; pálido, ciego, de branquias rojas. */
export const PROTEO = oasis(ficha({
  id: "proteo", nombre: "Proteo", latin: "Proteus anguinus", maestro: false,
  largo: dato(0.25, real(`${PR}: 20–30 cm, hasta 40; de media, 23–25`)),
  esqueleto: esqueletoBranquias({ n: 11, ancho: 0.06, alto: 0.06, cabeza: [0.07, 0.045, 0.13], pata: 0.09, branquia: 0.07, aleta: 0.035, ojo: 0.006 }),
  paleta: { piel: 0xf2d4c8, branquias: 0xd8303c, aleta: 0xf6e2da, ojo: 0xb89890 },
  gestos: ANDA, pasoHz: 0.6,
  marcha: dato("nada retorciendo el cuerpo como una anguila; las patas, muy cortas, apenas ayudan", real(PR)),
  come: dato("crustáceos pequeños de la cueva (gambas, anfípodos, isópodos), caracoles e insectos, enteros y sin masticar", real(PR)),
  medidas: [
    med("tres dedos en cada mano y dos en cada pie", real(PR)),
    med("los ojos, atrofiados bajo la piel: es ciego, pero sus ojos y su piel notan la luz", real(PR)),
    med("conserva de adulto las branquias de fuera, rojas de la sangre que se transparenta", real(PR)),
    med("vive en las galerías inundadas de Vjetrenica", real(VJ)),
    med("en 1689 Valvasor contó que la gente tomaba a los que sacaban las lluvias por crías de los dragones de bajo tierra", real(PR)),
  ],
}));

const AX = W("Axolotl");
/** AJOLOTE: más grueso que el proteo, con ojos, de cabeza ancha. */
export const AJOLOTE = oasis(ficha({
  id: "ajolote", nombre: "Ajolote", latin: "Ambystoma mexicanum", maestro: false,
  largo: dato(0.23, real(`${AX}: de 15 a 45 cm; lo más común, unos 23`)),
  esqueleto: esqueletoBranquias({ n: 8, ancho: 0.13, alto: 0.11, cabeza: [0.2, 0.1, 0.2], pata: 0.15, branquia: 0.13, aleta: 0.07, ojo: 0.022 }),
  paleta: { piel: 0xf4c8c8, branquias: 0xd8405a, aleta: 0xf8dcdc, ojo: 0x1a1214 },
  gestos: ANDA, pasoHz: 0.8,
  marcha: dato("anda despacio por el fondo sobre sus cuatro patas, y nada con la cola si tiene prisa", real("Animal Diversity Web, https://animaldiversity.org/accounts/Ambystoma_mexicanum/ (sedentario, del fondo)")),
  come: dato("sorbe lo que pilla: peces, insectos, moluscos, gusanos", real(`${AX}; Animal Diversity Web, https://animaldiversity.org/accounts/Ambystoma_mexicanum/`)),
  medidas: [
    med("tres pares de branquias de pluma detrás de la cabeza", real(AX)),
    med("no se hace adulto de tierra: cría sin dejar el agua ni las branquias (neotenia)", real(AX)),
    med("rosa pálido, el leucístico de los acuarios y de la lámina; el silvestre es pardo con motas de oro", real(AX)),
    med("no es de cueva, sino de los canales de Xochimilco: aquí, insignia", real("Conservation International, https://www.conservation.org/blog/axolotls-are-on-the-brink-can-we-bring-them-back")),
  ],
}), "los canales de Xochimilco, México (insignia del oasis subterráneo)");

// ═════════════════════════════════════ LAS AGUAS DE LA CUEVA ═════════════════════════════════════

const FB = "FishBase, https://www.fishbase.se/summary/26629";
const SLOW = "Slow Food, https://www.fondazioneslowfood.com/en/?p=100709";
export const PEZ_POPOVO = oasis(ficha({
  id: "pez-popovo", nombre: "Gaovica de Popovo", latin: "Delminichthys ghetaldii", maestro: false,
  largo: dato(0.1, real(`${SLOW}: unos 10 cm; ${FB}: hasta 13`)),
  esqueleto: (() => {
    const hs: Hueso[] = [];
    pez((h) => void hs.push(h), { n: 6, tronco: 0.7, ancho: 0.12, alto: 0.2, cabeza: [0.12, 0.17, 0.18], ojo: 0.04, boca: 0.08, cola: [0.01, 0.2, 0.14] });
    return hs;
  })(),
  paleta: { piel: 0xe4d8d0, aleta: 0xf0e4d8, ojo: 0x2a2424 },
  gestos: NADA, pasoHz: 1.6,
  marcha: dato("en bancos por los lagos y sifones de bajo tierra", real(SLOW)),
  come: dato("insectos y otros animales pequeños, con ansia", real(SLOW)),
  medidas: [
    med("de adulto la piel se le engrosa y las escamas casi no se ven, sobre todo al desovar", real(FB)),
    med("el mayor medido, 13 cm", real(FB)),
    med("entra en las aguas subterráneas y las cuevas; está en las de Vjetrenica", real(`${FB}; ${VJ}`)),
    med("vulnerable: lo amenazan la contaminación y las obras que secaron el lago de invierno de Popovo", real(`${FB}; ${SLOW}`)),
    med("pálido, como lo pinta la lámina; el de los arroyos es más oscuro", supuesto("nuestro, de fotos")),
  ],
}));

const NI = W("Niphargus");
export const ANFIPODO_CUEVA = oasis(ficha({
  id: "anfipodo-cueva", nombre: "Anfípodo de las cuevas", latin: "Niphargus balcanicus", maestro: false,
  largo: dato(0.03, real(`${VJ}: más de 30 mm, el mayor de los nueve Niphargus de Vjetrenica`)),
  esqueleto: (() => {
    const hs: Hueso[] = [];
    crustaceo((h) => void hs.push(h), { ancho: 0.15, alto: 0.24, abdomen: 6, patas: 7, pata: 0.32, antena: 0.42 });
    return hs;
  })(),
  paleta: { caparazon: 0xf4eee4, patas: 0xeae0d2 },
  gestos: ANDA, pasoHz: 1.2,
  marcha: dato("anda y nada de lado por el fondo de los charcos y las galerías", real(W("Amphipoda"))),
  come: dato("hojas que arrastra el agua, gusanos y otros animales pequeños", real("Hydrobiologia 2022 (Niphargus aquilex), https://link.springer.com/article/10.1007/s10750-022-05058-6")),
  medidas: [
    med("blanquecino y sin ojos, como todo su género", real(NI)),
    med("es uno de los nueve Niphargus de Vjetrenica", real(VJ)),
    med("un crustáceo aplastado de lado", real(W("Amphipoda"))),
    med("el género aguanta más de 200 días sin comer", real(NI)),
    med("la figura, en bloques, de fotos", supuesto("nuestro, de fotos")),
  ],
}));

const TR = W("Troglocaris");
const ROSTRO = "Jugovic et al. 2010, Journal of Natural History 44: 2509–2533, https://zenodo.org/records/13899238";
const SPEL = "ZooKeys (Spelaeocaris electa, sp. nov.), https://pmc.ncbi.nlm.nih.gov/articles/PMC12856486/";
export const GAMBA_CUEVA = oasis(ficha({
  id: "gamba-cueva", nombre: "Gamba de las cuevas", latin: "Spelaeocaris sp. (Atyidae)", maestro: false,
  largo: dato(0.022, supuesto(`nuestro, del caparazón de unos 7 mm que da ${SPEL}`)),
  esqueleto: (() => {
    const hs: Hueso[] = [];
    const add = (h: Hueso): void => void hs.push(h);
    crustaceo(add, { ancho: 0.13, alto: 0.18, abdomen: 5, patas: 5, pata: 0.24, antena: 0.55 });
    add(pieza("rostro", "cabeza", "adorno", 0, [0, 0.05, 0.08], [0, 0.005, 0.06], [0.014, 0.022, 0.13], "caparazon"));
    return hs;
  })(),
  paleta: { caparazon: 0xf6e6e0, patas: 0xf2dcd4 },
  gestos: ANDA, pasoHz: 1.4,
  marcha: dato("anda por el fondo y nada en las aguas lentas de la cueva", supuesto("nuestro, de la familia")),
  come: dato("restos y la película viva de las rocas", supuesto("nuestro, de la familia (Atyidae)")),
  medidas: [
    med("sin color, y con los ojos cortos y sin pigmento", real(SPEL)),
    med("su caparazón mide unos 7 mm", real(SPEL)),
    med("el rostro, la punta que sale de la frente, es más largo en las que viven con proteos: les cuesta más tragarlas", real(ROSTRO)),
    med("tres gambas de su género están en las aguas de Vjetrenica", real(VJ)),
    med("la figura, en bloques, de fotos", supuesto("nuestro, de fotos")),
  ],
}));

// ═════════════════════════════════════ LAS GALERÍAS SECAS ═════════════════════════════════════

export const ISOPODO_CUEVA = oasis(ficha({
  id: "isopodo-cueva", nombre: "Cochinilla blanca de las cuevas", latin: "Titanethes albus", maestro: false,
  largo: dato(0.015, real(`${TITANETHES}: 1,5 cm`)),
  esqueleto: (() => {
    const hs: Hueso[] = [];
    const add = (h: Hueso): void => void hs.push(h);
    const segs = crustaceo(add, { ancho: 0.42, alto: 0.2, abdomen: 5, patas: 7, pata: 0.3, antena: 0.4 });
    // Las placas del lomo, que sobresalen a los lados.
    segs.forEach((g, k) => add(pieza(`placa-${k}`, g, "adorno", 0, [0, 0.06 - 0.004 * k, -0.05], [0, 0, 0], [0.5 - 0.035 * k, 0.05, 0.09], "placa")));
    return hs;
  })(),
  paleta: { caparazon: 0xf0e8da, placa: 0xfaf6ec, patas: 0xe6dccb },
  gestos: ANDA, pasoHz: 0.8,
  marcha: dato("anda por la roca húmeda, y también entra en el agua", real(TITANETHES)),
  come: dato("madera podrida y otros restos", real(TITANETHES)),
  medidas: [
    med("una cochinilla grande, de la familia Trichoniscidae, que solo vive en cuevas", real(TITANETHES)),
    med("anfibia: anda por la roca húmeda y también se mete en el agua", real(TITANETHES)),
    med("muda en dos veces: la mitad de atrás y, a los 3–5 días, la de delante", real(TITANETHES)),
    med("es del karst dinárico, pero no consta en Vjetrenica: que viva en el oasis, licencia nuestra", supuesto("nuestro, de fotos")),
    med("la figura, en bloques, de fotos", supuesto("nuestro, de fotos")),
  ],
}));

const LE = W("Leptodirus");
const TEMENICA = "LIFE Habitats Temenica, https://www.lifehabitats.com/en/temenica/animals/animal/3/";
function esqueletoEscarabajo(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  // El abdomen, un globo bajo los élitros; el cuello y la cabeza, finos.
  add({ id: "segmento-0", padre: null, rol: "segmento", lado: 0, indice: 0, en: [0, 0.26, -0.08], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.36, 0.3, 0.42], color: "elitros", rango: R([-0.2, -0.2, -0.2], [0.2, 0.2, 0.2]) });
  add(pieza("domo", "segmento-0", "adorno", 0, [0, 0.06, -0.01], [0, 0, 0], [0.26, 0.3, 0.32], "elitros"));
  add(pieza("popa", "segmento-0", "adorno", 0, [0, -0.02, -0.03], [0, 0, 0], [0.24, 0.22, 0.52], "elitros"));
  add(pieza("torax", "segmento-0", "adorno", 0, [0, -0.02, 0.28], [0, 0, 0], [0.09, 0.09, 0.18], "cuerpo"));
  add(pieza("cabeza", "torax", "cabeza", 0, [0, 0, 0.09], [0, 0, 0.06], [0.1, 0.08, 0.13], "cuerpo", { rango: CABEZA }));
  for (const s of LADOS) {
    add(pieza(`mandibula-${LADO(s)}`, "cabeza", "mandibula-insecto", s, [s * 0.025, -0.02, 0.12], [0, 0, 0.015], [0.02, 0.02, 0.04], "cuerpo", { rango: R([0, -0.5, 0], [0, 0.5, 0]) }));
    add(pieza(`antena-${LADO(s)}`, "cabeza", "antena", s, [s * 0.04, 0.03, 0.1], [0, 0, 0.36], [0.014, 0.014, 0.72], "patas", { reposo: [-0.35, s * 0.35, 0] }));
    [0.3, 0.12, -0.06].forEach((z, k) => apendice(add, `pata-${k}-${LADO(s)}`, "segmento-0", "falsa-pata", s, k, [s * (k ? 0.14 : 0.05), -0.06, z], [0.45 * (k - 1), 0, s * 1.75], 3, 0.72, 0.024, "patas", 0, 0.4));
    // El fémur sube y la tibia y el tarso bajan, como en los insectos de patas largas.
    for (let k = 0; k < 3; k++) {
      const i = hs.findIndex((h) => h.id === `pata-${k}-${LADO(s)}-1`);
      hs[i] = { ...hs[i]!, reposo: [0, 0, -s * 1.5] };
    }
  }
  return hs;
}
export const ESCARABAJO_CUEVA = oasis(ficha({
  id: "escarabajo-cueva", nombre: "Escarabajo de cuello fino", latin: "Graciliella apfelbecki (forma de Leptodirus)", maestro: false,
  largo: dato(0.008, real(`${VJ}: 8 mm, de los mayores de su familia y de los más hechos a la cueva`)),
  esqueleto: esqueletoEscarabajo(),
  paleta: { elitros: 0xc87838, cuerpo: 0xb06a34, patas: 0xc88a50 },
  gestos: ANDA, pasoHz: 1.4,
  marcha: dato("anda despacio sobre patas muy largas, tanteando con las antenas", real(TEMENICA)),
  come: dato("restos de animales y plantas que trae el agua, y guano de murciélago", real(LE)),
  medidas: [
    med("sin ojos, sin alas y sin pigmento", real(LE)),
    med("patas y antenas muy largas, con las que tantea a oscuras", real(TEMENICA)),
    med("los élitros, en cúpula, guardan aire húmedo para respirar donde el de la cueva es seco", real(LE)),
    med("la figura, de fotos de Leptodirus, su pariente más conocido", supuesto("nuestro, de fotos")),
    med("está en Vjetrenica", real(VJ)),
  ],
}));

// ═════════════════════════════════════ LOS QUE VUELAN Y LOS QUE CAVAN ═════════════════════════════════════

/** Un murciélago: un cuerpo pequeño, sus dos alas de membrana (las del dragón, que se copiaron de las suyas) y las orejas. */
function murcielago(o: {
  readonly id: string; readonly nombre: string; readonly latin: string; readonly donde: string; readonly largo: Morfologia["largo"]; readonly ala: MedidasAla;
  readonly oreja: readonly [number, number, number]; readonly herradura?: true; readonly paleta: Morfologia["paleta"];
  readonly come: Morfologia["movimiento"]["come"]; readonly marcha: Morfologia["movimiento"]["marcha"]; readonly medidas: Morfologia["medidas"];
}): Morfologia {
  const base = cuadrupedo({
    id: o.id, nombre: o.nombre, latin: o.latin, donde: o.donde, largo: o.largo,
    cabeza: { craneo: { l: 0.2, w: 0.2, h: 0.19 }, hocico: { l: 0.08, w: 0.12, h: 0.09 }, mandibula: { l: 0.18, w: 0.09, h: 0.04 }, ojo: 0.03, ojoEn: [0.92, 0.25, 0.75], orejas: { tam: [o.oreja[0], o.oreja[1], o.oreja[2]] } },
    cuello: { l: 0.06, w: 0.18, h: 0.18 }, cuelloAlza: 0.15,
    toracica: { l: 0.34, w: 0.3, h: 0.27 }, lumbar: { l: 0.22, w: 0.24, h: 0.22 }, pelvis: { l: 0.12, w: 0.18, h: 0.16 },
    cola: [{ l: 0.2, w: 0.04, h: 0.03 }, { l: 0.2, w: 0.03, h: 0.02 }],
    // Sus manos son las alas: las del cuadrúpedo, encogidas, quedan dentro del pecho.
    delanteras: [0.03, 0.03, 0.03, 0.02], traseras: [0.1, 0.12, 0.09], grosorPata: 0.03, plantigrado: true, colaReposo: -0.1,
    paleta: { boca: 0x4a2228, lengua: 0xb86070, ...o.paleta },
    movimiento: {
      gestos: ["volar", "planear", "comer", "alerta", "calma"],
      pasoHz: dato(1, supuesto("nuestro, de fotos")), aleteoHz: dato(8, supuesto("nuestro: del orden del de los murciélagos de su talla; se ve más despacio")), aleteoAmp: dato(0.7, supuesto("nuestro")),
      planeo: { diedro: 0.06, barrido: 0.1 }, marcha: o.marcha, come: o.come,
    },
    medidas: [...o.medidas, med("columna en bloques; cara de cubos", BLOQUES), med("proporciones del cuerpo", PROP)],
  });
  return {
    ...ampliar(base, {
      huesos: [
        ...alas(o.ala),
        { id: "membrana-cola", padre: "cola-0", rol: "adorno", en: [0, 0, -0.1], tam: [0.3, 0.006, 0.34], color: "membrana" },
        ...(o.herradura
          ? [
              { id: "herradura", padre: "hocico", rol: "adorno" as const, en: [0, 0.01, 0.045] as const, tam: [0.13, 0.09, 0.015] as const, color: "hoja" },
              { id: "lanceta", padre: "hocico", rol: "adorno" as const, en: [0, 0.085, 0.035] as const, tam: [0.05, 0.09, 0.02] as const, color: "hoja" },
            ]
          : []),
      ],
    }),
    santuario: 4,
  };
}

const RF = W("Greater_horseshoe_bat");
const RF_ADW = "Animal Diversity Web, https://animaldiversity.org/accounts/Rhinolophus_ferrumequinum/";
export const MURCIELAGO_CUEVA = murcielago({
  id: "murcielago-cueva", nombre: "Murciélago grande de herradura", latin: "Rhinolophus ferrumequinum", donde: DONDE,
  largo: dato(0.064, real(`${RF}: de 57 a 71 mm de cuerpo, con 35–43 mm de cola`)),
  // 0,375 m de envergadura: 5,9 veces el cuerpo.
  ala: { hombro: [0.12, 0.08, 0.1], brazo: { l: 0.5, cuerda: 0.85, g: 0.05 }, antebrazo: { l: 0.88, cuerda: 0.85, g: 0.04 }, dedos: [{ l: 1.4, barrido: 0.15, cuerda: 0.5 }, { l: 1.2, barrido: 0.6, cuerda: 0.55 }, { l: 1, barrido: 1.1, cuerda: 0.6 }] },
  oreja: [0.12, 0.24, 0.03], herradura: true,
  paleta: { pelo: 0x8a7866, cabeza: 0x8a7866, hocico: 0x9a8474, nariz: 0xb08a80, mandibula: 0x9a8474, pies: 0x6a584c, parpado: 0x8a7866, ojo: 0x120c0a, membrana: 0x6e5a50, escamas: 0x8a7264, garras: 0x2a2220, hoja: 0xc09a8c },
  marcha: dato("vuela despacio y bajo, con planeos cortos, entre 0,3 y 6 m del suelo", real(RF)),
  come: dato("polillas y escarabajos, que caza al vuelo o desde una percha", real(RF)),
  medidas: [
    med("de 35 a 40 cm de envergadura y hasta 30 g", real(RF)),
    med("la nariz, en herradura con una punta encima, dirige sus ultrasonidos", real(RF)),
    med("está en Vjetrenica, de paso y en poco número", real(VJ)),
  ],
});

const ML = W("Little_brown_bat");
const USGS = "USGS, https://www.usgs.gov/news/white-nose-syndrome-killed-over-90-three-north-american-bat-species";
export const MURCIELAGO_MORENO = murcielago({
  id: "murcielago-moreno", nombre: "Murciélago moreno norteamericano", latin: "Myotis lucifugus", donde: "Norteamérica (insignia del oasis subterráneo)",
  largo: dato(0.05, supuesto(`nuestro, sin la cola: ${ML} da de 8 a 9,5 cm con ella`)),
  // 0,245 m de envergadura: 4,9 veces el cuerpo.
  ala: { hombro: [0.12, 0.08, 0.1], brazo: { l: 0.42, cuerda: 0.72, g: 0.05 }, antebrazo: { l: 0.76, cuerda: 0.72, g: 0.04 }, dedos: [{ l: 1.15, barrido: 0.15, cuerda: 0.42 }, { l: 1, barrido: 0.6, cuerda: 0.46 }, { l: 0.84, barrido: 1.1, cuerda: 0.5 }] },
  oreja: [0.09, 0.19, 0.03],
  paleta: { pelo: 0x6a4428, cabeza: 0x6a4428, hocico: 0x4a3222, nariz: 0x2a1c16, mandibula: 0x4a3222, pies: 0x3a2820, parpado: 0x6a4428, ojo: 0x0c0806, membrana: 0x3a2a24, escamas: 0x4a342a, garras: 0x1c1614 },
  marcha: dato("vuela junto al agua y al borde de los árboles desde el anochecer", real(ML)),
  come: dato("mosquitos, polillas, escarabajos y moscas, al vuelo", real(ML)),
  medidas: [
    med("de 22 a 27 cm de envergadura; de 5,5 a 12,5 g", real(ML)),
    med("pelo lustroso, de canela a pardo oscuro; el vientre, más claro", real(ML)),
    med("un hongo que llegó en 2006 lo mata mientras hiberna", real(USGS)),
  ],
});

const AE = W("Edible-nest_swiftlet");
export const SALANGANA: Morfologia = {
  ...aveS3({
    id: "salangana", nombre: "Salangana de nido blanco", latin: "Aerodramus fuciphagus", donde: "las cuevas de la costa del sudeste de Asia (insignia del oasis subterráneo)",
    largo: [0.14, real(`${AE}: unos 14 cm`)], envergadura: [0.36, supuesto("nuestro: la fuente no la da; en proporción a la del vencejo real")],
    craneo: { l: 0.12, w: 0.13, h: 0.11 }, pico: { l: 0.025, w: 0.045, h: 0.022 }, ojo: 0.035, cuello: [{ l: 0.03, w: 0.12, h: 0.11 }, { l: 0.03, w: 0.115, h: 0.105 }],
    toracica: { l: 0.26, w: 0.17, h: 0.15 }, lumbar: { l: 0.1, w: 0.14, h: 0.13 }, pelvis: { l: 0.06, w: 0.12, h: 0.1 }, cola: { l: 0.04, w: 0.08, h: 0.03 },
    ala: [0.08, 0.12, 0.14], cuerda: [0.14, 0.14, 0.12], primaria: 1.22, punta: "punta", abanico: [0.95, 1.4], rectriz: 0.28, formaCola: "horquilla",
    patas: [0.03, 0.04, 0.035], grosorPata: 0.018, dedos: { largo: 0.03, garra: 0.015 },
    paleta: { plumas: 0x3a302c, vientre: 0x9a9088, remeras: 0x241e1c, rectrices: 0x241e1c, patas: 0x1a1614, pico: 0x141210, cabeza: 0x3a302c, mandibula: 0x141210, parpado: 0x3a302c },
    gestos: ["volar", "planear", "comer", "alerta", "calma"], paso: [1, supuesto("nuestro")], aleteo: [7, supuesto("nuestro")], amp: 0.5, planeo: { diedro: 0, barrido: 0.5 },
    marcha: ["pasa casi toda la vida en el aire; nunca se posa en el suelo por gusto, se agarra a la pared", real(AE)],
    come: ["insectos cazados al vuelo; también bebe volando", real(AE)],
    medidas: [
      med("alas largas y estrechas hacia atrás, como una media luna; cola corta con una muesca", real(AE)),
      med("parda casi negra por encima, más clara por debajo; pico y patas negros", real(AE)),
    ],
  }),
  santuario: 4,
};

const PD = W("Black-tailed_prairie_dog");
export const PERRITO_PRADERA: Morfologia = {
  ...ampliar(
    cuadrupedo({
      id: "perrito-pradera", nombre: "Perrito de la pradera", latin: "Cynomys ludovicianus", donde: "las madrigueras de las praderas de Norteamérica (insignia del oasis subterráneo)",
      largo: dato(0.4, real(`${PD}: 36–43 cm de cuerpo, con 7,6–10 de cola`)),
      cabeza: { craneo: { l: 0.13, w: 0.14, h: 0.12 }, hocico: { l: 0.05, w: 0.08, h: 0.07 }, mandibula: { l: 0.14, w: 0.07, h: 0.03 }, ojo: 0.032, ojoEn: [0.95, 0.28, 0.5], orejas: { tam: [0.035, 0.025, 0.016] } },
      cuello: { l: 0.08, w: 0.14, h: 0.14 }, cuelloAlza: 0.3,
      toracica: { l: 0.3, w: 0.24, h: 0.23 }, lumbar: { l: 0.26, w: 0.26, h: 0.24 }, pelvis: { l: 0.14, w: 0.23, h: 0.21 },
      cola: [{ l: 0.12, w: 0.05, h: 0.04 }, { l: 0.11, w: 0.05, h: 0.04 }],
      delanteras: [0.06, 0.08, 0.08, 0.05], traseras: [0.11, 0.1, 0.09], grosorPata: 0.045, plantigrado: true,
      paleta: { pelo: 0xc89a62, cabeza: 0xc89a62, hocico: 0xd8b484, nariz: 0x2a1c16, mandibula: 0xd8b484, pies: 0xd8b484, ojo: 0x0a0806, parpado: 0xc89a62, boca: 0x4a2a2a, lengua: 0xa05a60, punta: 0x1c1410, vientre: 0xecd8b4, garras: 0x2a2018, dientes: 0xf0dcb0 },
      movimiento: {
        gestos: ["andar", "correr", "comer", "alerta", "calma"], pasoHz: dato(2.2, supuesto("nuestro, de fotos")),
        marcha: dato("corre a su madriguera a la voz de alarma; se pone de pie en su montículo a mirar", real(PD)),
        come: dato("hierba sobre todo, y en invierno chumberas y raíces", real(PD)),
        estilo: { alerta: "erguirse" },
      },
      medidas: [
        med("de 0,7 a 1,4 kg", real(PD)),
        med("color canela con el vientre claro y la punta de la cola negra, que le da nombre en inglés", real(PD)),
        med("uñas fuertes para cavar", supuesto("nuestro, de fotos")),
        med("columna en bloques; cara de cubos", BLOQUES),
        med("proporciones del cuerpo", PROP),
      ],
    }),
    {
      huesos: [
        { id: "punta-cola", padre: "cola-1", rol: "adorno", en: [0, 0, -0.09], tam: [0.055, 0.046, 0.06], color: "punta" },
        { id: "vientre", padre: "columna-0", rol: "adorno", en: [0, -0.112, 0], tam: [0.18, 0.012, 0.28], color: "vientre" },
        { id: "incisivos", padre: "hocico", rol: "adorno", en: [0, -0.035, 0.026], tam: [0.025, 0.022, 0.008], color: "dientes" },
      ],
    },
  ),
  santuario: 4,
};

/** Las que viven en sus hábitats de guerra, y las que solo son su insignia (el proteo es las dos cosas). */
export const FAUNA_OASIS_MORF: readonly Morfologia[] = [PROTEO, PEZ_POPOVO, ANFIPODO_CUEVA, GAMBA_CUEVA, ISOPODO_CUEVA, ESCARABAJO_CUEVA, MURCIELAGO_CUEVA, AJOLOTE, MURCIELAGO_MORENO, SALANGANA, PERRITO_PRADERA];
