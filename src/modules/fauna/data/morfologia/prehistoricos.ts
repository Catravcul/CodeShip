import { insecto, type InsectoSpec } from "./insecto";
import { R, apendice, med, tronco, type Add } from "./santuario2";
import { ANDA, CABEZA, ficha, pieza } from "./santuario2-mas";
import { LADO, dato, real, supuesto, type Hueso, type Morfologia, type V3 } from "./tipos";

/**
 * LOS INSECTOS PREHISTÓRICOS DE LAS NUBES (Berón 2027-01-01: «su fauna son esos insectos prehistóricos con tamaño
 * duplicado»; docs/design/macrocosmos.md §7.6): los artrópodos gigantes del Carbonífero (hace 359–299 millones de años) que salen en su lámina
 * «Santuario de las nubes»: la libélula, el milpiés y los acorazados, y tres más de sus mismas ciénagas. Todos son fósiles
 * reales; aquí, su tamaño real (el doble se lo da quien los dibuja, `prehistorico.ts`). Los colores no fosilizan: los
 * nuestros, los de la lámina.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const ME = W("Meganeura");
const AR = W("Arthropleura");
const PU = W("Pulmonoscorpius");
const HI = W("Hibbertopterus");
const PA = W("Palaeodictyoptera");
const MZ = W("Mazothairos");
const MY = W("Myriacantherpestes");
const COLOR = med("el color, de la lámina: los fósiles no lo guardan", supuesto("nuestro, de la lámina de Berón"));
const LADOS = [-1, 1] as const;
const DONDE = "las ciénagas del Carbonífero (el mapa prehistórico de las nubes)";
const antiguo = (m: Morfologia): Morfologia => ({ ...m, santuario: 3, donde: DONDE });

// ═════════════════════════════════════ LOS QUE VUELAN ═════════════════════════════════════

const MEGANEURA_SPEC: InsectoSpec = {
  id: "meganeura", nombre: "Libélula gigante", latin: "Meganeura monyi", orden: "Meganisoptera",
  largo: dato(0.42, supuesto(`nuestro: el cuerpo que toca a un ala de 32 cm (${ME}) con las proporciones de una libélula`)),
  cabeza: { l: 0.08, w: 0.16, h: 0.12 }, cabezaInclina: 0,
  protorax: { l: 0.04, w: 0.09, h: 0.09 }, mesotorax: { l: 0.1, w: 0.14, h: 0.15 }, metatorax: { l: 0.09, w: 0.14, h: 0.14 },
  abdomen: { l: 0.69, w: 0.075, h: 0.075, segmentos: 10, afinado: 0.3 }, bandas: [0, 2, 4, 6, 8],
  ojos: { tam: 1.1, holopticos: true }, ocelos: true, antena: { tipo: "setacea", largo: 0.06, artejos: 7, grosor: 0.01 }, boca: "masticadora",
  patas: [[0.03, 0.01, 0.15, 0.16, 0.06], [0.03, 0.01, 0.17, 0.18, 0.06], [0.03, 0.01, 0.2, 0.2, 0.07]], grosorPata: 0.018, tarsomeros: 3,
  alas: { tipo: "membranosas", anterior: [0.77, 0.15], posterior: [0.74, 0.2], reposo: "abiertas" },
  adornos: [
    { id: "nervio-a", padre: "ala-anterior-{l}", en: [0.38, 0.005, 0.02], tam: [0.74, 0.008, 0.014], color: "nervio", espejo: true },
    { id: "nervio-p", padre: "ala-posterior-{l}", en: [0.36, 0.005, 0.02], tam: [0.7, 0.008, 0.014], color: "nervio", espejo: true },
    { id: "franja", padre: "mesotorax", en: [0.05, 0.05, 0], tam: [0.05, 0.06, 0.11], color: "bandas", espejo: true },
  ],
  paleta: { torax: 0x2a2f3a, cabeza: 0x3a3038, abdomen: 0x23242c, bandas: 0xe0782a, patas: 0x1c1a20, ojos: 0x3a78c8, alas: 0xbfe2f2, nervio: 0x5a4a58 },
  movimiento: {
    gestos: ["andar", "volar", "planear", "comer", "alerta", "calma"],
    pasoHz: dato(1.4, supuesto("nuestro: zancadas por segundo andando sin prisa")),
    aleteoHz: dato(3, real(`${ME}: una estimación le da unos 3 aleteos por segundo`)), aleteoAmp: dato(0.7, supuesto("nuestro")), desfaseAlas: Math.PI / 2,
    marcha: dato("se posa casi todo el rato y vuela en línea: sus alas no tienen el nodo que deja girar en seco a las libélulas de hoy", real(ME)),
    come: dato("atrapa insectos al vuelo con las patas espinosas, como una trampa", real(ME)),
  },
  medidas: [
    med("de punta a punta de las alas, 65–75 cm; cada ala, 32 cm", real(ME)),
    med("espinas grandes en tibias y tarsos, con las que atrapa a su presa", real(ME)),
    med("no es una libélula, sino su prima: un meganisóptero, de hace 304–299 millones de años, hallado en Commentry (Francia)", real(ME)),
    med("sus parientes tenían ojos enormes que se tocan arriba", real(ME)),
    COLOR,
  ],
};
export const MEGANEURA = antiguo(insecto(MEGANEURA_SPEC));

const MAZOTHAIROS_SPEC: InsectoSpec = {
  id: "mazothairos", nombre: "Insecto de seis alas", latin: "Mazothairos enormis", orden: "Palaeodictyoptera",
  largo: dato(0.26, supuesto(`nuestro: el cuerpo que toca a unos 55 cm de alas (${PA}) con las proporciones de su orden`)),
  cabeza: { l: 0.09, w: 0.13, h: 0.11 }, cabezaInclina: 0.35,
  protorax: { l: 0.1, w: 0.17, h: 0.13 }, mesotorax: { l: 0.14, w: 0.2, h: 0.17 }, metatorax: { l: 0.13, w: 0.19, h: 0.16 },
  abdomen: { l: 0.54, w: 0.16, h: 0.12, segmentos: 9, afinado: 0.55 }, bandas: [1, 3, 5, 7],
  ojos: { tam: 1 }, ocelos: true, antena: { tipo: "filiforme", largo: 0.28, artejos: 30, grosor: 0.012 }, boca: "picadora", bocaLargo: 0.2,
  patas: [[0.03, 0.01, 0.13, 0.14, 0.06], [0.03, 0.01, 0.14, 0.15, 0.06], [0.03, 0.01, 0.16, 0.17, 0.07]], grosorPata: 0.024, tarsomeros: 5,
  alas: { tipo: "membranosas", anterior: [0.96, 0.26], posterior: [0.92, 0.32], reposo: "abiertas" }, cercos: 0.95,
  adornos: [
    { id: "alita", padre: "protorax", en: [0.17, 0.05, 0.04], tam: [0.2, 0.012, 0.13], color: "alita", espejo: true },
    ...[0.24, 0.5, 0.76].flatMap((x, k) => [
      { id: `banda-a${k}`, padre: "ala-anterior-{l}", en: [x, 0.004, -0.075] as V3, tam: [0.11, 0.009, 0.24] as V3, color: "mancha", espejo: true },
      { id: `banda-p${k}`, padre: "ala-posterior-{l}", en: [x * 0.95, 0.004, -0.095] as V3, tam: [0.1, 0.009, 0.3] as V3, color: "mancha", espejo: true },
    ]),
  ],
  paleta: { torax: 0x6a4a78, cabeza: 0x59406a, abdomen: 0x8a5a86, bandas: 0xe8b64a, patas: 0x4a3550, ojos: 0xd8502a, alas: 0xf0e2c0, alita: 0xe8b64a, mancha: 0x8a4a7a },
  movimiento: {
    gestos: ["andar", "volar", "comer", "alerta", "calma"],
    pasoHz: dato(1.4, supuesto("nuestro: zancadas por segundo andando sin prisa")), aleteoHz: dato(6, supuesto("nuestro: lento, por el tamaño de sus alas")), aleteoAmp: dato(0.8, supuesto("nuestro")),
    marcha: dato("vuela de planta en planta", supuesto("nuestro, de su comida")),
    come: dato("clava su pico en las plantas y les sorbe el jugo", real(PA)),
  },
  medidas: [
    med("unos 55 cm de punta a punta de las alas: de los mayores insectos que se conocen", real(`${PA}; ${MZ}`)),
    med("delante del primer par de alas, otro par pequeño: por eso se habla de seis alas; en Mazothairos no consta del todo, por lo roto del fósil", real(`${PA}; ${MZ}`)),
    med("un pico para perforar plantas", real(PA)),
    med("los cercos de su orden, el doble de largos que el abdomen (aquí, algo más cortos)", real(PA)),
    med("hallado en Mazon Creek (Illinois), de hace unos 309 millones de años", real(MZ)),
    COLOR,
  ],
};
export const MAZOTHAIROS = antiguo(insecto(MAZOTHAIROS_SPEC));

// ═════════════════════════════════════ LOS ACORAZADOS ═════════════════════════════════════

/** A leg that rises from the body and comes down to the ground: its thigh at `sube` from the plumb, its shin reaching y = 0. */
function pata(add: Add, hs: readonly Hueso[], id: string, padre: string, s: -1 | 1, k: number, en: V3, yBase: number, o: { muslo: number; sube: number; baja: number; avanza: number; g: number; color: string }): void {
  const cana = (yBase - o.muslo * Math.cos(o.sube)) / Math.cos(o.baja);
  apendice(add, id, padre, "falsa-pata", s, k, en, [0, -s * o.avanza, s * o.sube], 2, o.muslo * 2, o.g, o.color, 0, 0.35);
  const i = hs.findIndex((h) => h.id === `${id}-1`);
  const a = hs[i]!;
  (hs as Hueso[])[i] = { ...a, reposo: [0, 0, s * (o.baja - o.sube)], centro: [0, -cana / 2, 0], tam: [a.tam[0], cana, a.tam[2]] };
}

function esqueletoArthropleura(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push(h);
  const n = 14;
  const ancho = (u: number) => 0.13 * Math.min(1, 0.62 + 2.4 * u, 0.5 + 2.6 * (1 - u));
  const y = 0.085;
  const segs = tronco(add, n, 0.93, ancho, () => 0.06, "vientre", [0, y, 0.44]);
  const paso = 0.93 / n;
  segs.forEach((g, k) => {
    const w = ancho((k + 0.5) / n);
    // Two tergites to each joint: 28, as an adult's; each in three lobes, the side ones a little down.
    for (const q of [0, 1]) {
      const z = -paso * (0.25 + 0.5 * q);
      add(pieza(`placa-${k}-${q}`, g, "adorno", 0, [0, 0.036, z], [0, 0, 0], [w * 0.62, 0.026, paso * 0.56], q ? "placa" : "placa2"));
      for (const s of LADOS) add(pieza(`lobulo-${k}-${q}-${LADO(s)}`, g, "adorno", s, [s * w * 0.52, 0.026, z - 0.004], [0, 0, 0], [w * 0.52, 0.02, paso * 0.52], q ? "borde" : "placa", { reposo: [0, 0, -s * 0.35] }));
    }
    for (const s of LADOS) for (const q of [0, 1]) pata(add, hs, `pata-${2 * k + q}-${LADO(s)}`, g, s, 2 * k + q, [s * w * 0.42, -0.01, -paso * (0.25 + 0.5 * q)], y - 0.01, { muslo: 0.055, sube: 1.75, baja: 0.35, avanza: 0.12, g: 0.013, color: "patas" });
  });
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, -0.004, 0.022], [0.07, 0.05, 0.05], "cabeza", { rango: CABEZA }));
  for (const s of LADOS) {
    // Eyes on stalks, and short antennae in seven joints (here, two).
    add(pieza(`tallo-${LADO(s)}`, "cabeza", "adorno", s, [s * 0.03, 0.02, 0.03], [s * 0.01, 0, 0], [0.028, 0.008, 0.008], "cabeza"));
    add(pieza(`ojo-${LADO(s)}`, "cabeza", "ojo", s, [s * 0.056, 0.022, 0.03], [0, 0, 0], [0.018, 0.018, 0.018], "ojo"));
    apendice(add, `antena-${LADO(s)}`, "cabeza", "antena", s, 0, [s * 0.016, 0.005, 0.045], [-1.45, 0, s * 0.45], 2, 0.1, 0.01, "antenas", 0.15, 0.4);
    add(pieza(`mandibula-${LADO(s)}`, "cabeza", "mandibula-insecto", s, [s * 0.014, -0.02, 0.04], [0, 0, 0.01], [0.014, 0.012, 0.024], "antenas", { rango: R([0, -0.5, 0], [0, 0.5, 0]) }));
  }
  add(pieza("telson", segs.at(-1)!, "adorno", 0, [0, 0.02, -paso - 0.012], [0, 0, 0], [0.05, 0.03, 0.03], "borde"));
  return hs;
}
export const ARTHROPLEURA = antiguo(ficha({
  id: "arthropleura", nombre: "Milpiés gigante", latin: "Arthropleura armata", maestro: false,
  largo: dato(2.3, real(`${AR}: el mayor, de 1,9 a 2,63 m`)),
  esqueleto: esqueletoArthropleura(),
  paleta: { vientre: 0x5a2420, placa: 0x8e2f26, placa2: 0x722620, borde: 0xd0703a, patas: 0xc86a3a, cabeza: 0x5a2420, antenas: 0xd88a4a, ojo: 0x14100e },
  gestos: ANDA, pasoHz: 0.9,
  marcha: dato("anda en fila por claros y orillas; quedan rastros suyos de medio metro de ancho", real(AR)),
  come: dato("restos de plantas del suelo", real(AR)),
  medidas: [
    med("unos 55 cm de ancho y 50 kg: el mayor artrópodo que se conoce", real(AR)),
    med("de 28 a 32 placas en el lomo, con dos pares de patas por segmento (aquí, 28 placas y un par por placa)", real(AR)),
    med("ojos al final de un tallo, que ningún milpiés de hoy tiene", real(AR)),
    med("los jóvenes tienen menos placas, de 20 a 24", real(AR)),
    COLOR,
  ],
}));

function esqueletoMyriacantherpestes(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push(h);
  const n = 13;
  const grueso = (u: number) => 0.085 * Math.min(1, 0.7 + 1.6 * u, 0.45 + 1.9 * (1 - u));
  const y = 0.1;
  const segs = tronco(add, n, 0.92, grueso, (u) => grueso(u) * 0.95, "cuerpo", [0, y, 0.43]);
  const paso = 0.92 / n;
  segs.forEach((g, k) => {
    const w = grueso((k + 0.5) / n);
    add(pieza(`anillo-${k}`, g, "adorno", 0, [0, 0.006, -paso * 0.3], [0, 0, 0], [w * 1.14, w * 1.02, paso * 0.4], "anillo"));
    for (const s of LADOS) {
      // The long side spines, forked at their root, and the short ones on its back.
      add(pieza(`espina-${k}-${LADO(s)}`, g, "espina", s, [s * w * 0.45, w * 0.25, -paso * 0.3], [s * 0.07, 0, 0], [0.14, 0.013, 0.015], "espinas", { reposo: [0, s * 0.35, s * 0.35] }));
      add(pieza(`puya-${k}-${LADO(s)}`, g, "espina", s, [s * w * 0.22, w * 0.45, -paso * 0.3], [0, 0.03, 0], [0.011, 0.065, 0.011], "espinas", { reposo: [-0.35, 0, -s * 0.3] }));
      pata(add, hs, `pata-${k}-${LADO(s)}`, g, s, k, [s * w * 0.35, -w * 0.3, -paso * 0.5], y - w * 0.3, { muslo: 0.05, sube: 1.5, baja: 0.3, avanza: 0.1, g: 0.011, color: "patas" });
    }
  });
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.03], [0.07, 0.07, 0.065], "cuerpo", { rango: CABEZA }));
  for (const s of LADOS) {
    add(pieza(`ojo-${LADO(s)}`, "cabeza", "ojo", s, [s * 0.022, 0.033, 0.035], [0, 0, 0], [0.026, 0.02, 0.032], "ojo"));
    apendice(add, `antena-${LADO(s)}`, "cabeza", "antena", s, 0, [s * 0.018, 0.01, 0.06], [-1.4, 0, s * 0.5], 2, 0.11, 0.01, "patas", 0.2, 0.4);
    add(pieza(`mandibula-${LADO(s)}`, "cabeza", "mandibula-insecto", s, [s * 0.016, -0.025, 0.055], [0, 0, 0.01], [0.014, 0.014, 0.024], "patas", { rango: R([0, -0.5, 0], [0, 0.5, 0]) }));
  }
  return hs;
}
export const MYRIACANTHERPESTES = antiguo(ficha({
  id: "myriacantherpestes", nombre: "Milpiés de espinas", latin: "Myriacantherpestes sp.", maestro: false,
  largo: dato(0.3, real(`${MY}: los mayores, unos 30 cm`)),
  esqueleto: esqueletoMyriacantherpestes(),
  paleta: { cuerpo: 0x2f5a52, anillo: 0x4f8a72, espinas: 0xe8d8a0, patas: 0x7a5a3a, ojo: 0x17120e },
  gestos: ANDA, pasoHz: 1.3,
  marcha: dato("anda despacio, con las espinas abiertas a los lados", supuesto("nuestro, de su coraza")),
  come: dato("hojas caídas y restos de plantas", supuesto("nuestro, de los milpiés de hoy")),
  medidas: [
    med("espinas a los lados mucho más largas que las de sus parientes, y otras en el lomo", real(MY)),
    med("junto a las espinas, una fila de poros que soltaban seguramente una defensa química", real(MY)),
    med("ojos compuestos grandes que miran hacia arriba", real(MY)),
    med("del Carbonífero de Europa y de Norteamérica", real(MY)),
    COLOR,
  ],
}));

function esqueletoHibbertopterus(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push(h);
  const n = 11;
  const y = 0.17;
  const ancho = (u: number) => 0.38 * (1 - 0.72 * u ** 1.2);
  const segs = tronco(add, n, 0.58, ancho, (u) => 0.19 * (1 - 0.62 * u), "coraza", [0, y, 0.2]);
  const paso = 0.58 / n;
  segs.forEach((g, k) => {
    const u = (k + 0.5) / n;
    const w = ancho(u);
    add(pieza(`banda-${k}`, g, "adorno", 0, [0, 0.1 * (1 - 0.62 * u), -paso * 0.75], [0, 0, 0], [w * 0.8, 0.02, paso * 0.55], "borde"));
    for (const s of LADOS) add(pieza(`flanco-${k}-${LADO(s)}`, g, "adorno", s, [s * w * 0.5, 0.01, -paso * 0.7], [0, 0, 0], [0.05, 0.05 * (1.3 - u), paso * 0.7], "borde", { reposo: [0, s * 0.3, 0] }));
  });
  // The great round shield of its head, in steps; its two eyes near the middle.
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.1], [0.4, 0.17, 0.2], "coraza", { rango: R([-0.15, -0.15, -0.1], [0.15, 0.15, 0.1]) }));
  add(pieza("frente", "cabeza", "adorno", 0, [0, -0.012, 0.22], [0, 0, 0], [0.31, 0.13, 0.07], "coraza"));
  add(pieza("morro", "cabeza", "adorno", 0, [0, -0.02, 0.27], [0, 0, 0], [0.18, 0.09, 0.05], "coraza"));
  add(pieza("domo", "cabeza", "adorno", 0, [0, 0.085, 0.09], [0, 0, 0], [0.27, 0.05, 0.19], "borde"));
  for (const s of LADOS) {
    add(pieza(`maxila-${LADO(s)}`, "cabeza", "mandibula-insecto", s, [s * 0.03, -0.08, 0.23], [0, 0, 0.02], [0.03, 0.03, 0.05], "borde", { rango: R([0, -0.5, 0], [0, 0.5, 0]) }));
    add(pieza(`ala-escudo-${LADO(s)}`, "cabeza", "adorno", s, [s * 0.2, -0.03, 0.08], [0, 0, 0], [0.05, 0.1, 0.18], "borde"));
    add(pieza(`ojo-${LADO(s)}`, "cabeza", "ojo", s, [s * 0.055, 0.115, 0.12], [0, 0, 0], [0.035, 0.025, 0.05], "ojo"));
    // Three pairs of spiny arms that rake the mud, and the pairs it walks on.
    for (let k = 0; k < 3; k++) {
      apendice(add, `rastrillo-${k}-${LADO(s)}`, "cabeza", "tentaculo", s, k, [s * (0.05 + 0.055 * k), -0.07, 0.24 - 0.05 * k], [-0.95 + 0.15 * k, 0, s * (0.2 + 0.3 * k)], 2, 0.17, 0.035, "patas", 0.6, 0.4);
      for (const q of [0, 1, 2]) add(pieza(`pua-${k}-${q}-${LADO(s)}`, `rastrillo-${k}-${LADO(s)}-1`, "adorno", s, [0, -0.02 - 0.03 * q, 0.016], [0, -0.006, 0.02], [0.01, 0.01, 0.045], "borde"));
    }
    for (let k = 0; k < 3; k++) pata(add, hs, `pata-${k}-${LADO(s)}`, k < 2 ? "cabeza" : segs[0]!, s, k, [s * 0.17, -0.05, k < 2 ? 0.11 - 0.1 * k : -0.04], y - 0.05, { muslo: 0.17 + 0.02 * k, sube: 1.7, baja: 0.3, avanza: 0.45 - 0.45 * k, g: 0.042, color: "patas" });
  }
  // The spike of its tail, which drags.
  add(pieza("telson", segs.at(-1)!, "aleta-caudal", 0, [0, -0.01, -paso], [0, 0, -0.06], [0.06, 0.04, 0.14], "borde", { reposo: [-0.35, 0, 0], rango: R([-0.3, -0.3, 0], [0.3, 0.3, 0]) }));
  return hs;
}
export const HIBBERTOPTERUS = antiguo(ficha({
  id: "hibbertopterus", nombre: "Acorazado de las ciénagas", latin: "Hibbertopterus scouleri", maestro: false,
  largo: dato(1.6, real(`${HI}: unos 1,6 m el que dejó el rastro de St Andrews; los mayores, 1,8–2 m`)),
  esqueleto: esqueletoHibbertopterus(),
  paleta: { coraza: 0x5c6650, borde: 0xa09468, patas: 0x7a6a4a, ojo: 0x17130f },
  gestos: ANDA, pasoHz: 0.5,
  marcha: dato("anda en el agua y también sale a tierra, pesado y a tirones, arrastrando la cola: dejó un rastro de 6 m de largo y 1 m de ancho", real(HI)),
  come: dato("rastrilla el fondo con los brazos espinosos y se lleva a la boca los animales pequeños", real(HI)),
  medidas: [
    med("el escudo de la cabeza, de hasta 65 cm de ancho", real(HI)),
    med("un euriptérido, de los «escorpiones marinos»: ancho, hondo y pesado, sin remos", real(HI)),
    med("los tres primeros pares de brazos, con espinas, para comer; anda con seis patas", real(HI)),
    med("vivía en ciénagas y ríos de agua dulce", real(HI)),
    COLOR,
  ],
}));

function esqueletoPulmonoscorpius(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push(h);
  const y = 0.14;
  const n = 6;
  const segs = tronco(add, n, 0.33, (u) => 0.19 * (1 - 0.35 * u * u), () => 0.1, "cuerpo", [0, y, 0.19]);
  segs.forEach((g, k) => add(pieza(`tergito-${k}`, g, "adorno", 0, [0, 0.05, -0.03], [0, 0, 0], [0.18 - 0.008 * k, 0.018, 0.04], "placa")));
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.06], [0.16, 0.095, 0.13], "cuerpo", { rango: R([-0.1, -0.15, -0.1], [0.1, 0.15, 0.1]) }));
  add(pieza("escudo", "cabeza", "adorno", 0, [0, 0.05, 0.055], [0, 0, 0], [0.13, 0.02, 0.11], "placa"));
  // The tail: five thinner joints that rise over its back, and the sting.
  let p = segs.at(-1)!;
  for (let k = 0; k < 5; k++) {
    add({ id: `cola-${k}`, padre: p, rol: "segmento", lado: 0, indice: n + k, en: [0, k ? 0 : 0.01, k ? -0.095 : -0.055], reposo: [k ? 0.52 : 0.35, 0, 0], centro: [0, 0, -0.045], tam: [0.072 - 0.006 * k, 0.068 - 0.006 * k, 0.096], color: k % 2 ? "cuerpo" : "placa", rango: R([-0.3, -0.25, -0.1], [0.3, 0.25, 0.1]) });
    p = `cola-${k}`;
  }
  add(pieza("vesicula", p, "aguijon", 0, [0, 0, -0.095], [0, 0, -0.03], [0.056, 0.056, 0.07], "placa", { reposo: [0.6, 0, 0], rango: R([-0.3, -0.2, 0], [0.5, 0.2, 0]) }));
  add(pieza("aguijon", "vesicula", "adorno", 0, [0, 0.008, -0.062], [0, 0, -0.028], [0.016, 0.016, 0.07], "punta", { reposo: [0.7, 0, 0] }));
  for (const s of LADOS) {
    // Large eyes on both sides: it hunted by day.
    add(pieza(`ojo-${LADO(s)}`, "cabeza", "ojo", s, [s * 0.072, 0.035, 0.085], [0, 0, 0], [0.03, 0.04, 0.05], "ojo"));
    add(pieza(`quelicero-${LADO(s)}`, "cabeza", "mandibula-insecto", s, [s * 0.03, -0.01, 0.12], [0, 0, 0.02], [0.035, 0.035, 0.05], "placa", { rango: R([0, -0.5, 0], [0, 0.5, 0]) }));
    // The claws: arm, forearm, hand and two fingers.
    add(pieza(`brazo-${LADO(s)}`, "cabeza", "brazo", s, [s * 0.065, -0.01, 0.1], [0, 0, 0.06], [0.036, 0.036, 0.13], "cuerpo", { reposo: [-0.1, s * 1.05, 0], rango: R([-0.3, -0.4, -0.3], [0.3, 0.4, 0.3]) }));
    add(pieza(`antebrazo-${LADO(s)}`, `brazo-${LADO(s)}`, "brazo", s, [0, 0, 0.12], [0, 0, 0.055], [0.042, 0.042, 0.12], "cuerpo", { reposo: [0, -s * 1.15, 0], rango: R([-0.3, -0.4, -0.3], [0.3, 0.4, 0.3]) }));
    add(pieza(`mano-${LADO(s)}`, `antebrazo-${LADO(s)}`, "brazo", s, [0, 0, 0.11], [0, 0, 0.045], [0.085, 0.06, 0.1], "placa", { reposo: [0.05, -s * 0.15, 0], rango: R([-0.3, -0.3, -0.3], [0.3, 0.3, 0.3]) }));
    for (const q of [-1, 1] as const) add(pieza(`dedo-${q > 0 ? "a" : "b"}-${LADO(s)}`, `mano-${LADO(s)}`, "mandibula-insecto", s, [q * 0.028, 0, 0.09], [0, 0, 0.045], [0.022, 0.026, 0.1], "punta", { reposo: [0, -q * 0.12, 0], rango: R([0, -0.35, 0], [0, 0.35, 0]) }));
    for (let k = 0; k < 4; k++) pata(add, hs, `pata-${k}-${LADO(s)}`, k < 2 ? "cabeza" : segs[k - 2]!, s, k, [s * 0.075, -0.02, k < 2 ? 0.07 - 0.05 * k : -0.02], y - 0.02, { muslo: 0.15 + 0.012 * k, sube: 1.95, baja: 0.35, avanza: 0.5 - 0.42 * k, g: 0.024, color: "patas" });
  }
  return hs;
}
export const PULMONOSCORPIUS = antiguo(ficha({
  id: "pulmonoscorpius", nombre: "Escorpión gigante", latin: "Pulmonoscorpius kirktonensis", maestro: false,
  largo: dato(0.7, real(`${PU}: el mayor, unos 70 cm; los completos, hasta 28 cm`)),
  esqueleto: esqueletoPulmonoscorpius(),
  paleta: { cuerpo: 0x3a3f48, placa: 0x59606a, patas: 0x8a6a3a, punta: 0xb8502a, ojo: 0xe0a030 },
  gestos: ANDA, pasoHz: 1.3,
  marcha: dato("anda sobre ocho patas en tierra firme", real(PU)),
  come: dato("seguramente artrópodos más pequeños y animales de cuatro patas pequeños", real(PU)),
  medidas: [
    med("ojos grandes a los lados, de 40 a 60 facetas: cazaba de día, no como los escorpiones de hoy", real(PU)),
    med("cuatro pares de pulmones en libro: vivía del todo en tierra", real(PU)),
    med("dos pinzas grandes, dos pequeñas en la boca y el aguijón con veneno", real(PU)),
    med("hallado en East Kirkton (Escocia), de principios del Carbonífero", real(PU)),
    COLOR,
  ],
}));

export const FAUNA_PREHISTORICA_MORF: readonly Morfologia[] = [MEGANEURA, MAZOTHAIROS, ARTHROPLEURA, MYRIACANTHERPESTES, HIBBERTOPTERUS, PULMONOSCORPIUS];
