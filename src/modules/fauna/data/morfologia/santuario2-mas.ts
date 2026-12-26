import { DIAS, esqueletoPulpo, proporciones } from "./pulpo";
import { R, apendice, med, tronco, type Add } from "./santuario2";
import { LADO, dato, real, supuesto, type Hueso, type Morfologia, type Rol, type V3 } from "./tipos";

/**
 * MÁS DEL SANTUARIO 2 EN LA LIBRERÍA DE MORFOLOGÍA (T72; Berón 2026-12-11, D86: «en sanctuary2 imagino que faltan
 * maestros y fauna… se debe reconstruir la cadena alimenticia abisal»; docs/design/maestros-s2.md y santuario2.md).
 *
 * Los MAESTROS nuevos, con la temática de T75 (D94: «la vida que vence a la muerte»; docs/design/maestros-s2.md): el
 * rotífero, el nautilo, el cangrejo herradura (Limulus) y el celacanto (de T72), y la medusa inmortal (Turritopsis), la
 * estrella de mar que se divide (Coscinasterias), el tiburón de Groenlandia, la esponja de vidrio (Monorhaphis), la
 * almeja de Islandia (Arctica) y el gusano de tubo de las filtraciones frías (Lamellibrachia). Los de T72 que no
 * encajaban (el anomalocaris, la opabinia, el paramecio, el xenofióforo, el sifonóforo, el cangrejo yeti y Riftia),
 * retirados (aerial-sanctuary/data/maestros.ts `RETIRADOS_S2`). Su forma humana: `criatura-humana.ts`.
 *
 * La FAUNA ABISAL nueva, para cerrar la cadena alimenticia (application/fauna-abisal.ts): la gamba de las fuentes
 * hidrotermales, el cerdito de mar, el pez linterna, la medusa Atolla, el pez víbora, el pulpo dumbo y el tiburón duende.
 *
 * Plan «segmentado» (gestos-s2.ts), salvo el pulpo dumbo (un cefalópodo del esqueleto del pulpo, como el calamar
 * vampiro). Ejes: x a su derecha, y arriba, z adelante; L, su largo. Todas tienen boca con rango (la que se abre al
 * comer) y una manera de moverse, como pide la librería.
 */

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const LADOS = [-1, 1] as const;
/** Una boca que se abre hacia abajo (rol «mandibula»). */
export const BOCA = R([0, 0, 0], [0.7, 0, 0]);
/** Dos piezas que se abren de lado (rol «mandibula-insecto»: los trofos, las quelíceras, las mandíbulas). */
const PINZA = R([0, -0.5, 0], [0, 0.5, 0]);
const ALETA = R([0, -0.5, -0.6], [0, 0.5, 0.6]);
export const CABEZA = R([-0.4, -0.4, -0.3], [0.4, 0.4, 0.3]);
export const blando = (add: Add): Add => (h) => add({ blando: true, ...h });
export const pieza = (id: string, padre: string, rol: Rol, lado: -1 | 0 | 1, en: V3, centro: V3, tam: V3, color: string, mas: Partial<Hueso> = {}): Hueso => ({ id, padre, rol, lado, en, reposo: [0, 0, 0], centro, tam, color, ...mas });

interface Ficha {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  readonly maestro: boolean;
  readonly plan?: Morfologia["plan"];
  readonly largo: Morfologia["largo"];
  readonly esqueleto: Hueso[];
  readonly paleta: Morfologia["paleta"];
  readonly gestos: Morfologia["movimiento"]["gestos"];
  readonly pasoHz: number;
  readonly marcha: Morfologia["movimiento"]["marcha"];
  readonly come: Morfologia["movimiento"]["come"];
  readonly medidas: Morfologia["medidas"];
}
export const ficha = (f: Ficha): Morfologia => ({
  id: f.id,
  nombre: f.maestro ? `${f.nombre} (maestro del santuario 2)` : f.nombre,
  latin: f.latin,
  santuario: 2,
  donde: f.maestro ? "la nave de agua (maestro)" : "el agua de la nave (fauna abisal)",
  plan: f.plan ?? "segmentado",
  largo: f.largo,
  esqueleto: f.esqueleto,
  paleta: f.paleta,
  movimiento: { gestos: f.gestos, pasoHz: dato(f.pasoHz, supuesto("nuestro: el ritmo para verse, despacio como en las profundidades")), marcha: f.marcha, come: f.come },
  medidas: f.medidas,
});
export const NADA = ["nadar", "comer", "alerta", "calma"] as const;
export const ANDA = ["andar", "nadar", "comer", "alerta", "calma"] as const;

/**
 * Un pez: el tronco de `n` segmentos con su cabeza delante y la boca abajo (que se abre), dos ojos, las pectorales, la
 * dorsal y la caudal. Medidas en L. Devuelve los segmentos (para lo propio de cada uno).
 */
export function pez(add: Add, o: { n: number; tronco: number; ancho: number; alto: number; cabeza: V3; ojo: number; boca: number; cola: V3; color?: string }): string[] {
  const c = o.color ?? "piel";
  const segs = tronco(add, o.n, o.tronco, (u) => o.ancho * (1 - 0.7 * u), (u) => o.alto * (1 - 0.6 * u), c, [0, 0.3, 0.5 - o.cabeza[2]]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, o.cabeza[2] / 2], o.cabeza, c, { rango: CABEZA }));
  add(pieza("mandibula", "cabeza", "mandibula", 0, [0, -o.cabeza[1] * 0.4, 0.02], [0, -0.01, o.boca / 2], [o.cabeza[0] * 0.85, o.cabeza[1] * 0.2, o.boca], c, { reposo: [-0.05, 0, 0], rango: BOCA }));
  for (const s of LADOS) {
    add(pieza(`ojo-${LADO(s)}`, "cabeza", "ojo", s, [s * o.cabeza[0] * 0.45, o.cabeza[1] * 0.15, o.cabeza[2] * 0.6], [0, 0, 0], [o.ojo * 0.5, o.ojo, o.ojo], "ojo"));
    add(pieza(`pectoral-${LADO(s)}`, segs[0]!, "membrana", s, [s * o.ancho * 0.5, -o.alto * 0.2, 0], [s * 0.04, 0, -0.03], [0.08, 0.012, 0.06], "aleta", { reposo: [0, 0, s * 0.5], rango: ALETA }));
  }
  add(pieza("dorsal", segs[Math.floor(o.n / 2)]!, "aleta-dorsal", 0, [0, o.alto * 0.4, 0], [0, 0.03, -0.03], [0.012, 0.06, 0.08], "aleta"));
  add(pieza("aleta-caudal", segs.at(-1)!, "aleta-caudal", 0, [0, 0, -o.tronco / o.n], [0, 0, -o.cola[2] / 2], o.cola, "aleta", { rango: R([0, -0.6, 0], [0, 0.6, 0]) }));
  return segs;
}

/**
 * Un crustáceo o un quelicerado: el caparazón (tres segmentos), el abdomen (`abdomen` segmentos) y su abanico de la
 * cola; las patas (`patas` pares, de tres tramos), las antenas y las piezas de la boca (que se abren de lado).
 */
export function crustaceo(add: Add, o: { ancho: number; alto: number; abdomen: number; patas: number; pata: number; antena: number; colorCap?: string }): string[] {
  const c = o.colorCap ?? "caparazon";
  const n = 3 + o.abdomen;
  const segs = tronco(add, n, 0.9, (u) => (u < 3 / n ? o.ancho : o.ancho * (0.8 - 0.4 * (u - 3 / n))), (u) => (u < 3 / n ? o.alto : o.alto * 0.7), c, [0, 0.22, 0.5]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.04], [o.ancho * 0.8, o.alto * 0.7, 0.08], c, { rango: CABEZA }));
  for (const s of LADOS) {
    add(pieza(`maxila-${LADO(s)}`, "cabeza", "mandibula-insecto", s, [s * 0.03, -o.alto * 0.3, 0.06], [0, 0, 0.015], [0.03, 0.02, 0.03], "patas", { rango: PINZA }));
    add(pieza(`antena-${LADO(s)}`, "cabeza", "antena", s, [s * 0.04, 0.02, 0.08], [0, 0, o.antena / 2], [0.01, 0.01, o.antena], "patas", { reposo: [-0.2, s * 0.4, 0] }));
    for (let k = 0; k < o.patas; k++) {
      const base = `pata-${k}-${LADO(s)}`;
      apendice(add, base, segs[Math.min(2, Math.floor((k * 3) / o.patas))]!, "falsa-pata", s, k, [s * o.ancho * 0.4, -o.alto * 0.3, 0.02 - 0.03 * k], [0.08 * (k - o.patas / 2), 0, s * 0.85], 3, o.pata, 0.025, "patas", 0.35, 0.4);
    }
  }
  add(pieza("telson", segs.at(-1)!, "aleta-caudal", 0, [0, 0, -0.9 / n], [0, 0, -0.04], [o.ancho * 0.7, 0.02, 0.08], c, { rango: R([-0.4, -0.3, 0], [0.4, 0.3, 0]) }));
  return segs;
}

// ═════════════════════════════════════════ LOS MAESTROS NUEVOS ═════════════════════════════════════════

/** ROTÍFERO bdeloideo (Philodina roseola): el cuerpo telescópico, la corona de dos ruedas de cilios, el mástax con sus trofos (mandíbulas), dos manchas rojas y el pie con espolones. */
function esqueletoRotifero(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 7, 0.82, (u) => 0.2 - 0.14 * Math.abs(u - 0.35) * 2, (u) => 0.18 - 0.12 * Math.abs(u - 0.35) * 2, "cuerpo", [0, 0.15, 0.35]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.05], [0.12, 0.12, 0.1], "cuerpo", { rango: CABEZA }));
  for (const s of LADOS) {
    // Las dos ruedas de la corona: discos de cilios que parecen girar (por eso «rotífero»).
    add(pieza(`rueda-${LADO(s)}`, "cabeza", "tentaculo", s, [s * 0.05, 0.03, 0.11], [0, 0, 0], [0.1, 0.1, 0.02], "cilios", { rango: R([-0.3, -0.3, -0.3], [0.3, 0.3, 0.3]) }));
    add(pieza(`mancha-${LADO(s)}`, "cabeza", "ojo", s, [s * 0.025, 0.05, 0.06], [0, 0, 0], [0.02, 0.02, 0.02], "ojo"));
    // El mástax: la faringe con los trofos (dos mandíbulas que trituran).
    add(pieza(`trofo-${LADO(s)}`, "cabeza", "mandibula-insecto", s, [s * 0.015, -0.03, 0.04], [0, 0, 0.01], [0.02, 0.02, 0.03], "trofo", { rango: PINZA }));
    // El pie con los espolones y los dedos (se pega con su cemento).
    add(pieza(`espolon-${LADO(s)}`, segs.at(-1)!, "garra", s, [s * 0.02, 0, -0.12], [0, 0, -0.03], [0.015, 0.015, 0.06], "cuerpo", { reposo: [0, s * 0.3, 0] }));
  }
  return hs;
}
export const ROTIFERO = ficha({
  id: "rotifero", nombre: "Rotífero", latin: "Philodina roseola", maestro: true,
  largo: dato(0.0004, real(`${W("Bdelloidea")}: los bdeloideos miden de 0,15 a 0,7 mm; Philodina roseola, ~0,4 mm`)),
  esqueleto: esqueletoRotifero(),
  paleta: { cuerpo: 0xe8d8c8, cilios: 0xf8f4e8, ojo: 0xc8202a, trofo: 0x8a6a4a },
  gestos: ANDA, pasoHz: 0.7,
  marcha: dato("nada girando las ruedas de cilios de su corona, o avanza como una oruga de medición: pega el pie, estira el cuerpo y pega la cabeza", real(W("Bdelloidea"))),
  come: dato("la corona hace un remolino que le trae bacterias y algas, y los trofos del mástax las trituran", real(W("Rotifer"))),
  medidas: [
    med("se secan y viven así años; unos de 24 000 años en el permafrost de Siberia volvieron a la vida", real("Shmakova et al. 2021, Current Biology 31: R712–R713")),
    med("solo hembras desde hace millones de años; toman genes de bacterias, hongos y plantas (transferencia horizontal)", real("Gladyshev, Meselson y Arkhipova 2008, Science 320: 1210–1213")),
    med("la corona con dos ruedas de cilios, el mástax con sus trofos y el pie con dos espolones", real(W("Rotifer"))),
    med("Philodina roseola tiene dos manchas rojas (los ojos), por las que se llama «rosada»", real(W("Philodina"))),
  ],
});

/** NAUTILO (Nautilus pompilius): la concha enrollada con sus cámaras, la capucha, decenas de tentáculos sin ventosas, el ojo de agujero (sin lente) y el sifón. */
function esqueletoNautilo(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = tronco(add, 2, 0.35, () => 0.34, () => 0.4, "carne", [0, 0.4, 0.25]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.06], [0.3, 0.3, 0.12], "carne", { rango: CABEZA }));
  add(pieza("capucha", "cabeza", "adorno", 0, [0, 0.14, 0.02], [0, 0.02, 0.06], [0.32, 0.06, 0.18], "capucha"));
  add(pieza("pico", "cabeza", "mandibula", 0, [0, -0.08, 0.1], [0, -0.01, 0.02], [0.08, 0.04, 0.05], "pico", { rango: BOCA }));
  add(pieza("sifon", "cabeza", "sifon", 0, [0, -0.14, 0.02], [0, -0.03, 0.04], [0.08, 0.06, 0.1], "carne"));
  for (const s of LADOS) add(pieza(`ojo-${LADO(s)}`, "cabeza", "ojo", s, [s * 0.16, 0.04, 0.04], [0, 0, 0], [0.04, 0.09, 0.09], "ojo"));
  // Los tentáculos (unos 90 en dos coronas; aquí 12 haces), sin ventosas: se pegan por crestas.
  for (let k = 0; k < 12; k++) {
    const a = (2 * Math.PI * k) / 12;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    apendice(add, `tentaculo-${k}`, "cabeza", "tentaculo", s, k, [Math.sin(a) * 0.1, Math.cos(a) * 0.08, 0.12], [-1.4 + 0.3 * Math.cos(a), 0, Math.sin(a) * 0.4], 3, 0.3, 0.025, "carne", 0.1, 0.5);
  }
  // La concha: la cámara de la vida (abierta hacia delante) y la espiral de cámaras llenas de gas detrás y arriba.
  const espiral = [[0, 0.05, -0.12, 0.42, 0.52], [0, 0.32, -0.26, 0.36, 0.42], [0, 0.48, -0.08, 0.3, 0.32], [0, 0.42, 0.14, 0.24, 0.24], [0, 0.26, 0.14, 0.18, 0.18], [0, 0.22, 0, 0.12, 0.12]] as const;
  espiral.forEach(([x, y, z, w, h], k) => add(pieza(`camara-${k}`, segs[1]!, "adorno", 0, [x, y, z], [0, 0, 0], [0.38 - 0.03 * k, h, w], k % 2 ? "concha" : "rayas")));
  return hs;
}
export const NAUTILO = ficha({
  id: "nautilo", nombre: "Nautilo", latin: "Nautilus pompilius", maestro: true,
  largo: dato(0.2, real(`${W("Chambered_nautilus")}: la concha, hasta ~20 cm de diámetro`)),
  esqueleto: esqueletoNautilo(),
  paleta: { carne: 0xe8c8a0, capucha: 0xc89a70, pico: 0x2a2a2a, ojo: 0x1a1a1a, concha: 0xf2ead8, rayas: 0xb06a3a },
  gestos: NADA, pasoHz: 0.5,
  marcha: dato("nada a chorro por el sifón, hacia atrás; sube y baja cada noche cientos de metros regulando el gas y el líquido de las cámaras de su concha por el sifúnculo", real("Ward 1987, «The Natural History of Nautilus», Allen & Unwin; Dunstan et al. 2011, PLoS ONE 6: e16312 (migración vertical)")),
  come: dato("carroñero y cazador de crustáceos: los huele de lejos y los agarra con sus tentáculos pegajosos; los corta con el pico", real("Basil et al. 2000, Biological Bulletin 198: 293 (olfato); " + W("Nautilus"))),
  medidas: [
    med("la concha de cámaras: vive en la última y regula la flotación con el sifúnculo", real(W("Chambered_nautilus"))),
    med("unos 90 tentáculos sin ventosas, en dos coronas; ojos de agujero, sin lente (como una cámara oscura)", real(W("Nautilus"))),
    med("vive 20 años o más y crece despacio; su linaje casi no ha cambiado en ~500 millones de años", real(W("Nautilus"))),
    med("recuerda dónde encontró comida durante horas (memoria a corto y largo plazo)", real("Crook y Basil 2008, Journal of Experimental Biology 211: 1992–1998")),
  ],
});

/** CANGREJO HERRADURA (Limulus polyphemus): el prosoma en herradura, el opistosoma con espinas, el telson, cinco pares de patas, las quelíceras, dos ojos compuestos y las branquias en libro. */
function esqueletoLimulus(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = tronco(add, 2, 0.6, (u) => (u < 0.5 ? 0.62 : 0.4), (u) => (u < 0.5 ? 0.16 : 0.12), "caparazon", [0, 0.12, 0.45]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, -0.02, 0.06], [0.58, 0.1, 0.12], "caparazon", { rango: CABEZA }));
  for (const s of LADOS) {
    add(pieza(`ojo-${LADO(s)}`, segs[0]!, "ojo", s, [s * 0.16, 0.08, 0.02], [0, 0, 0], [0.04, 0.02, 0.06], "ojo"));
    add(pieza(`queli-${LADO(s)}`, "cabeza", "mandibula-insecto", s, [s * 0.03, -0.08, 0.04], [0, -0.02, 0.01], [0.02, 0.04, 0.03], "patas", { rango: PINZA }));
    for (let k = 0; k < 5; k++) apendice(add, `pata-${k}-${LADO(s)}`, segs[0]!, "falsa-pata", s, k, [s * 0.06, -0.08, 0.06 - 0.06 * k], [0.1 * (k - 2), 0, s * 0.6], 3, 0.18, 0.025, "patas", 0.3, 0.3);
    // Las espinas del borde del opistosoma.
    for (let i = 0; i < 6; i++) add(pieza(`espina-${i}-${LADO(s)}`, segs[1]!, "espina", s, [s * 0.2, 0, 0.12 - 0.05 * i], [s * 0.03, 0, 0], [0.06, 0.01, 0.01], "caparazon"));
  }
  // Las branquias en libro, bajo el opistosoma (laten al respirar y al nadar boca arriba).
  for (let k = 0; k < 5; k++) for (const s of LADOS) add(pieza(`branquia-${k}-${LADO(s)}`, segs[1]!, "membrana", s, [s * 0.06, -0.06, 0.1 - 0.05 * k], [s * 0.04, 0, 0], [0.08, 0.01, 0.04], "branquia", { rango: ALETA }));
  add(pieza("telson", segs[1]!, "aleta-caudal", 0, [0, 0, -0.15], [0, 0, -0.18], [0.03, 0.03, 0.36], "caparazon", { rango: R([-0.5, -0.6, 0], [0.5, 0.6, 0]) }));
  return hs;
}
/**
 * D130 (T101): ya no es maestro: es el EMBLEMA del santuario 2 (nace en el agujero negro y crece por sus fases reales a
 * la escala de los emblemas: aerial-sanctuary/domain/limulo.ts; dentro de la nave, en su forma humana).
 */
const LIMULUS_FICHA = ficha({
  id: "limulus", nombre: "Cangrejo herradura", latin: "Limulus polyphemus", maestro: false,
  largo: dato(0.6, real(`${W("Atlantic_horseshoe_crab")}: la hembra, hasta 60 cm con el telson`)),
  esqueleto: esqueletoLimulus(),
  paleta: { caparazon: 0x8a6a3a, patas: 0x6a4a2a, ojo: 0x1a1a1a, branquia: 0xb08a5a },
  gestos: ANDA, pasoHz: 0.5,
  marcha: dato("anda por el fondo con sus patas; los jóvenes nadan boca arriba batiendo las branquias en libro; si queda del revés, se da la vuelta con el telson", real(W("Atlantic_horseshoe_crab"))),
  come: dato("come almejas, gusanos y lo que encuentra en el fondo; lo tritura con las espinas de las bases de las patas (gnatobases) y lo lleva a la boca", real(W("Atlantic_horseshoe_crab"))),
  medidas: [
    med("su sangre azul (hemocianina) y sus amebocitos dan el LAL, la prueba que detecta las toxinas de las bacterias en vacunas y medicinas", real("Levin y Bang 1964, Bulletin of the Johns Hopkins Hospital 115: 265–274")),
    med("cada año se sangran cientos de miles para el LAL; entre el 10 y el 30 % muere después", real("Krisfalusi-Gannon et al. 2018, Frontiers in Marine Science 5: 185")),
    med("diez ojos; los dos compuestos laterales, con los que se descubrió la inhibición lateral (Nobel de 1967)", real(W("Atlantic_horseshoe_crab"))),
    med("un linaje de más de 445 millones de años", real(W("Horseshoe_crab"))),
  ],
});
export const LIMULUS: Morfologia = { ...LIMULUS_FICHA, nombre: "Cangrejo herradura (emblema del santuario 2)", donde: "la nave de agua: nace en el agujero negro (emblema); de adulto, el fondo de la fosa" };

/** CELACANTO (Latimeria chalumnae): azul con manchas blancas, aletas lobuladas en pares que mueve como patas y la cola de tres lóbulos. */
function esqueletoCelacanto(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = pez(add, { n: 6, tronco: 0.72, ancho: 0.2, alto: 0.3, cabeza: [0.18, 0.24, 0.22], ojo: 0.05, boca: 0.16, cola: [0.03, 0.26, 0.12] });
  for (const s of LADOS) {
    // Las aletas lobuladas, con su tallo carnoso: pectorales y pélvicas, que mueve en diagonal como un tetrápodo al andar.
    for (const [k, seg] of [[0, 1], [1, 3]] as const) apendice(add, `lobulo-${k}-${LADO(s)}`, segs[seg]!, "falsa-pata", s, k, [s * 0.09, -0.1, 0], [0.3, 0, s * 0.9], 2, 0.16, 0.05, "piel", 0.2, 0.2);
    for (let i = 0; i < 4; i++) add(pieza(`mancha-${i}-${LADO(s)}`, segs[1 + i]!, "adorno", s, [s * 0.09 * (1 - i * 0.12), 0.04 * (i % 2), 0], [0, 0, 0], [0.012, 0.04, 0.04], "mancha"));
  }
  add(pieza("dorsal-2", segs[4]!, "adorno", 0, [0, 0.1, 0], [0, 0.04, -0.02], [0.012, 0.08, 0.06], "aleta"));
  add(pieza("lobulo-epicaudal", "aleta-caudal", "adorno", 0, [0, 0, -0.1], [0, 0, -0.04], [0.02, 0.05, 0.08], "aleta"));
  return hs;
}
export const CELACANTO = ficha({
  id: "celacanto", nombre: "Celacanto", latin: "Latimeria chalumnae", maestro: true,
  largo: dato(1.8, real(`${W("West_Indian_Ocean_coelacanth")}: hasta ~2 m`)),
  esqueleto: esqueletoCelacanto(),
  paleta: { piel: 0x2a3a6a, aleta: 0x3a4a7a, ojo: 0x8aa0a0, mancha: 0xe8ecf0 },
  gestos: NADA, pasoHz: 0.3,
  marcha: dato("deriva despacio en las corrientes, a veces cabeza abajo; mueve las aletas lobuladas en diagonal, como un tetrápodo al andar", real("Fricke et al. 1987, Nature 329: 331–333 (observado desde un sumergible)")),
  come: dato("acecha de noche peces y calamares cerca del fondo y los aspira abriendo de golpe la boca, que tiene una articulación en el cráneo", real(W("Coelacanth"))),
  medidas: [
    med("se creía extinto hace 66 millones de años hasta que Marjorie Courtenay-Latimer reconoció uno en 1938, en Sudáfrica", real(W("West_Indian_Ocean_coelacanth"))),
    med("vive unos 100 años y la gestación dura unos cinco: la más larga de los vertebrados", real("Mahé et al. 2021, Current Biology 31: 3621–3628")),
    med("de día descansa en cuevas a 150–250 m, en grupos; cada uno con sus manchas blancas, que lo distinguen", real("Fricke et al. 1991, Environmental Biology of Fishes 32: 287–300")),
    med("aletas lobuladas con huesos: pariente de los peces que salieron a tierra", real(W("Coelacanth"))),
  ],
});

// ═══════════════════════════ T75 (D94): LOS QUE VENCEN A LA MUERTE ═══════════════════════════

/** MEDUSA INMORTAL (Turritopsis dohrnii): una campana transparente más alta que ancha, el estómago (manubrio) rojo dentro y unos 80 tentáculos finos en el borde. */
function esqueletoTurritopsis(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  add({ id: "campana", padre: null, rol: "segmento", lado: 0, en: [0, 0.5, 0], reposo: [0, 0, 0], centro: [0, 0.1, 0], tam: [0.8, 0.5, 0.8], color: "campana", rango: R([-0.2, -0.2, -0.2], [0.2, 0.2, 0.2]) });
  add(pieza("cupula", "campana", "cabeza", 0, [0, 0.2, 0], [0, 0.06, 0], [0.6, 0.24, 0.6], "campana", { rango: CABEZA }));
  // El manubrio: el estómago rojo que se ve a través de la campana; su boca se abre al comer.
  add(pieza("estomago", "campana", "adorno", 0, [0, 0.12, 0], [0, 0, 0], [0.3, 0.32, 0.3], "estomago"));
  add(pieza("manubrio", "campana", "mandibula", 0, [0, -0.12, 0], [0, -0.1, 0], [0.22, 0.24, 0.22], "estomago", { rango: BOCA }));
  // Los tentáculos del borde (unos 80 en la adulta; aquí 16), con sus bulbos.
  for (let k = 0; k < 16; k++) {
    const a = (2 * Math.PI * k) / 16;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    add(pieza(`bulbo-${k}`, "campana", "adorno", s, [Math.sin(a) * 0.4, -0.14, Math.cos(a) * 0.4], [0, 0, 0], [0.05, 0.05, 0.05], "bulbo"));
    apendice(add, `tentaculo-${k}`, "campana", "tentaculo", s, k, [Math.sin(a) * 0.4, -0.15, Math.cos(a) * 0.4], [0.2 * Math.cos(a), 0, -0.2 * Math.sin(a)], 3, 0.6, 0.012, "tentaculo", 0.05, 0.5);
  }
  return hs;
}
export const TURRITOPSIS = ficha({
  id: "turritopsis", nombre: "Medusa inmortal", latin: "Turritopsis dohrnii", maestro: true,
  largo: dato(0.0045, real(`${W("Turritopsis_dohrnii")}: la campana, ~4,5 mm de diámetro, algo más alta que ancha`)),
  esqueleto: esqueletoTurritopsis(),
  paleta: { campana: 0xd8eef4, estomago: 0xd8302a, bulbo: 0xe86a3a, tentaculo: 0xf0e8e0 },
  gestos: NADA, pasoHz: 0.8,
  marcha: dato("nada latiendo la campana; entre latido y latido se deja caer con los tentáculos abiertos", real(W("Turritopsis_dohrnii"))),
  come: dato("atrapa plancton (huevos de peces, larvas pequeñas, copépodos) con los tentáculos y lo lleva al manubrio", real(W("Turritopsis_dohrnii"))),
  medidas: [
    med("herida, hambrienta o vieja, no muere: se hunde, se encoge en un quiste y vuelve a ser pólipo (la fase joven), que da medusas nuevas", real("Piraino et al. 1996, Biological Bulletin 190: 302–312")),
    med("sus células cambian de tipo (transdiferenciación): las de la medusa se hacen las del pólipo", real("Piraino et al. 1996, Biological Bulletin 190: 302–312")),
    med("sus genes de reparar el ADN y de proteger los telómeros, duplicados frente a los de su pariente mortal", real("Pascual-Torner et al. 2022, PNAS 119: e2118763119")),
    med("el estómago rojo se ve a través de la campana transparente; la adulta tiene unos 80 tentáculos", real(W("Turritopsis_dohrnii"))),
  ],
});

/** ESTRELLA DE MAR AZUL ESPINOSA (Coscinasterias tenuispina): un disco pequeño y siete brazos (de 6 a 12) de largos distintos, porque se parte en dos y cada mitad rehace los suyos. */
function esqueletoCoscinasterias(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  add({ id: "disco", padre: null, rol: "segmento", lado: 0, en: [0, 0.04, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.18, 0.06, 0.18], color: "piel", rango: R([-0.15, -0.3, -0.15], [0.15, 0.3, 0.15]) });
  add(pieza("cabeza", "disco", "cabeza", 0, [0, 0.03, 0], [0, 0.01, 0], [0.1, 0.03, 0.1], "piel", { rango: CABEZA }));
  // La boca, abajo en el centro: saca el estómago para digerir fuera a su presa.
  add(pieza("boca", "disco", "mandibula", 0, [0, -0.03, 0], [0, -0.01, 0], [0.06, 0.02, 0.06], "boca", { rango: BOCA }));
  add(pieza("madreporita", "disco", "adorno", 0, [0.04, 0.035, -0.02], [0, 0, 0], [0.025, 0.01, 0.025], "mancha"));
  // Siete brazos: cuatro largos y tres que vuelven a crecer tras la última división (Crozier 1920).
  const largos = [0.42, 0.4, 0.41, 0.43, 0.2, 0.16, 0.22];
  largos.forEach((l, k) => {
    const a = (2 * Math.PI * k) / largos.length;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    // Cada brazo: tendido hacia fuera (de y abajo a horizontal), sobre sus pies ambulacrales.
    const punta = apendice(add, `brazo-${k}`, "disco", "falsa-pata", s, k, [Math.sin(a) * 0.08, 0, Math.cos(a) * 0.08], [Math.PI / 2 * Math.cos(a), 0, -Math.PI / 2 * Math.sin(a)], 4, l, 0.07, "piel", 0, 0.6);
    add(pieza(`ojo-${k}`, punta, "ojo", s, [0, -l / 4, 0], [0, 0, 0], [0.015, 0.015, 0.015], "ojo"));
    for (let i = 0; i < 4; i++) add(pieza(`espinas-${k}-${i}`, `brazo-${k}-${i}`, "espina", s, [0, -l / 8, 0.03], [0, 0, 0.008], [0.012, 0.012, 0.02], "espina"));
  });
  return hs;
}
export const COSCINASTERIAS = ficha({
  id: "coscinasterias", nombre: "Estrella de mar que se divide", latin: "Coscinasterias tenuispina", maestro: true,
  largo: dato(0.2, real(`${W("Coscinasterias_tenuispina")}: hasta ~20 cm de diámetro`)),
  esqueleto: esqueletoCoscinasterias(),
  paleta: { piel: 0xc8c8d8, boca: 0x8a6a7a, mancha: 0xd8a040, espina: 0xece8f0, ojo: 0xd02a2a },
  gestos: ANDA, pasoHz: 0.4,
  marcha: dato("anda despacio por el fondo sobre cientos de pies ambulacrales, con un brazo delante que tantea; en la punta de cada brazo, una mancha ocular", real(W("Starfish"))),
  come: dato("caza otros equinodermos y almejas: los abre y saca el estómago por la boca para digerirlos fuera del cuerpo", real(`${W("Coscinasterias_tenuispina")}; ${W("Starfish")}`)),
  medidas: [
    med("se reproduce partiéndose en dos (fisión): el disco se rasga y cada mitad rehace los brazos que le faltan, sobre todo en verano", real("Crozier 1920, Biological Bulletin 39: 116–129")),
    med("en Río de Janeiro casi todas son machos y se dividen todo el año: viven de clonarse", real("Alves, Pereira y Ventura 2002, Marine Biology 140: 95–101")),
    med("de 6 a 12 brazos, casi siempre siete y de largos distintos (los que vuelven a crecer)", real(W("Coscinasterias_tenuispina"))),
    med("de color crema azulado con manchas pardas; del intermareal a unos 50 m, bajo piedras y algas", real(W("Coscinasterias_tenuispina"))),
  ],
});

/** TIBURÓN DE GROENLANDIA (Somniosus microcephalus): grande y pesado, la cabeza corta y redonda, aletas pequeñas, gris pardo; un copépodo colgado de cada ojo. */
function esqueletoSomniosus(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  pez(add, { n: 8, tronco: 0.78, ancho: 0.14, alto: 0.15, cabeza: [0.13, 0.12, 0.14], ojo: 0.02, boca: 0.08, cola: [0.015, 0.13, 0.12] });
  for (const s of LADOS) add(pieza(`copepodo-${LADO(s)}`, `ojo-${LADO(s)}`, "adorno", s, [s * 0.008, 0, 0.01], [0, 0, 0.015], [0.006, 0.006, 0.03], "copepodo"));
  add(pieza("lobulo-superior", "aleta-caudal", "adorno", 0, [0, 0.03, -0.06], [0, 0.02, -0.05], [0.012, 0.03, 0.1], "piel", { reposo: [-0.25, 0, 0] }));
  return hs;
}
export const SOMNIOSUS = ficha({
  id: "somniosus", nombre: "Tiburón de Groenlandia", latin: "Somniosus microcephalus", maestro: true,
  largo: dato(6.4, real(`${W("Greenland_shark")}: de 2,4 a 4,8 m, hasta 6,4 m`)),
  esqueleto: esqueletoSomniosus(),
  paleta: { piel: 0x5a5a58, aleta: 0x4a4a48, ojo: 0x9ab0b8, copepodo: 0xe8e0c0 },
  gestos: NADA, pasoHz: 0.15,
  marcha: dato("el pez más lento que se ha medido: nada a ~0,34 m/s, con un coletazo cada siete segundos, en agua de −1 a 10 °C", real("Watanabe et al. 2012, Journal of Experimental Marine Biology and Ecology 426: 5–11")),
  come: dato("peces (bacalaos, rayas, anguilas), focas y carroña de ballenas y renos que caen al mar; caza despacio, quizá a presas dormidas", real(W("Greenland_shark"))),
  medidas: [
    med("el vertebrado más longevo que se conoce: 392 ± 120 años según el carbono 14 del cristalino de sus ojos; al menos 272", real("Nielsen et al. 2016, Science 353: 702–704")),
    med("madura hacia los 150 años y crece ~1 cm al año", real("Nielsen et al. 2016, Science 353: 702–704")),
    med("muchos llevan colgado de la córnea un copépodo, Ommatokoita elongata", real(W("Greenland_shark"))),
    med("vive hasta 2 200 m, en el Atlántico Norte y el Ártico", real(W("Greenland_shark"))),
  ],
});

/** ESPONJA DE VIDRIO GIGANTE (Monorhaphis chuni): una sola espícula de sílice de hasta 3 m clavada en el fondo, con el cuerpo blando de la esponja abrazándola. */
function esqueletoMonorhaphis(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "base", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.01, 0], tam: [0.03, 0.02, 0.03], color: "vidrio" });
  // La espícula gigante: crece hacia arriba (las capas de sílice, como anillos de árbol).
  const col = tronco(add, 6, 0.9, () => 0.012, () => 0.012, "vidrio", [0, 0.02, 0], true, "base");
  // El cuerpo blando: un manguito poroso en la parte alta de la espícula, con el ósculo arriba (por donde sale el agua).
  for (let j = 3; j < 6; j++) add(pieza(`cuerpo-${j}`, col[j]!, "adorno", 0, [0, 0.075, 0], [0, 0, 0], [0.1 - 0.012 * (j - 3), 0.16, 0.1 - 0.012 * (j - 3)], "esponja"));
  add(pieza("osculo", col[5]!, "mandibula", 0, [0, 0.15, 0], [0, 0.01, 0], [0.05, 0.02, 0.05], "esponja", { rango: BOCA }));
  for (let k = 0; k < 6; k++) {
    const a = (2 * Math.PI * k) / 6;
    add(pieza(`poro-${k}`, col[4]!, "adorno", 0, [Math.sin(a) * 0.05, 0.08, Math.cos(a) * 0.05], [0, 0, 0], [0.012, 0.012, 0.012], "poro"));
  }
  return hs;
}
export const MONORHAPHIS = ficha({
  id: "monorhaphis", nombre: "Esponja de vidrio gigante", latin: "Monorhaphis chuni", maestro: true,
  largo: dato(3, real(`${W("Monorhaphis")}: la espícula basal, hasta ~3 m`)),
  esqueleto: esqueletoMonorhaphis(),
  paleta: { vidrio: 0xe8f4f0, esponja: 0xe0d0b0, poro: 0x8a7a5a },
  gestos: NADA, pasoHz: 0.1,
  marcha: dato("no se mueve: vive clavada en el fondo por su espícula; su larva nada antes de asentarse", real(W("Hexactinellid"))),
  come: dato("filtra el agua por sus poros: bacterias y partículas de la nieve marina; el agua limpia sale por el ósculo de arriba", real(W("Hexactinellid"))),
  medidas: [
    med("el animal más viejo que se conoce: unos 11 000 años, contados en las capas de su espícula", real("Jochum et al. 2012, Chemical Geology 300–301: 143–151")),
    med("otras cinco, de 6 000 a 18 000 años; su espícula crece ~0,14 mm cada mil años", real(`Jochum et al. 2017; ${W("Monorhaphis")}`)),
    med("vive de 1 100 a 2 100 m en el Pacífico occidental", real(W("Monorhaphis"))),
    med("el cuerpo blando, de unos decímetros, abraza la parte alta de la espícula", supuesto("nuestro, de las fotos del arrastre: el cuerpo es una fracción de la espícula")),
  ],
});

/** ALMEJA DE ISLANDIA (Arctica islandica): dos valvas gruesas, pardas a negras, con anillos de crecimiento; el pie y dos sifones cortos. */
function esqueletoArctica(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "charnela", padre: null, rol: "segmento", lado: 0, en: [0, 0.4, 0], reposo: [0, 0, 0], centro: [0, -0.05, 0], tam: [0.1, 0.1, 0.5], color: "concha", rango: R([-0.1, -0.1, -0.1], [0.1, 0.1, 0.1]) });
  // Las dos valvas, entreabiertas (los sifones asoman por detrás).
  for (const s of LADOS) {
    add(pieza(`valva-${LADO(s)}`, "charnela", "adorno", s, [s * 0.03, 0, 0], [s * 0.08, -0.28, 0], [0.16, 0.6, 0.9], "concha", { reposo: [0, 0, s * 0.06] }));
    for (let i = 0; i < 4; i++) add(pieza(`anillo-${i}-${LADO(s)}`, `valva-${LADO(s)}`, "adorno", s, [s * 0.165, -0.2 - 0.12 * i, 0], [0, 0, 0], [0.01, 0.02, 0.85 - 0.12 * i], "anillo"));
  }
  add(pieza("cabeza", "charnela", "cabeza", 0, [0, -0.2, 0.3], [0, 0, 0], [0.1, 0.1, 0.1], "carne", { rango: CABEZA }));
  apendice(add, "pie", "charnela", "falsa-pata", 0, 0, [0, -0.5, 0.2], [0.4, 0, 0], 2, 0.3, 0.12, "carne", 0.2, 0.3);
  // Los sifones: el de entrada (por donde «come»: se abre y se cierra) y el de salida.
  add(pieza("sifon-entrada", "charnela", "mandibula", 0, [0, -0.15, -0.42], [0, 0, -0.06], [0.07, 0.07, 0.14], "carne", { rango: BOCA }));
  add(pieza("sifon-salida", "charnela", "sifon", 0, [0, -0.05, -0.42], [0, 0, -0.06], [0.07, 0.07, 0.14], "carne"));
  return hs;
}
export const ARCTICA = ficha({
  id: "arctica", nombre: "Almeja de Islandia", latin: "Arctica islandica", maestro: true,
  largo: dato(0.12, real(`${W("Ocean_quahog")}: la concha, hasta ~12 cm`)),
  esqueleto: esqueletoArctica(),
  paleta: { concha: 0x3a2a1a, anillo: 0x5a4430, carne: 0xe8c8a0 },
  gestos: ANDA, pasoHz: 0.2,
  marcha: dato("vive enterrada en la arena o el fango con los sifones fuera; se mueve poco, empujando con el pie", real(W("Ocean_quahog"))),
  come: dato("filtra el agua por el sifón de entrada: fitoplancton y la nieve marina", real(W("Ocean_quahog"))),
  medidas: [
    med("«Ming», la más vieja: 507 años, contados en los anillos de su concha (nació en 1499)", real("Butler et al. 2013, Palaeogeography, Palaeoclimatology, Palaeoecology 373: 141–151")),
    med("se entierra y baja su metabolismo días enteros, casi sin oxígeno: así se cuida de los radicales libres", real("Strahl et al. 2011, Comparative Biochemistry and Physiology A 158: 513–519")),
    med("sus anillos anuales guardan el clima del mar de cada año (esclerocronología)", real(W("Ocean_quahog"))),
    med("del Atlántico Norte, de 4 a 480 m", real(W("Ocean_quahog"))),
  ],
});

/** GUSANO DE TUBO DE LAS FILTRACIONES FRÍAS (Lamellibrachia luymesi): un tubo largo y fino, el penacho rojo arriba y las «raíces» del tubo hundidas en el sedimento. */
function esqueletoLamellibrachia(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "base", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.01, 0], tam: [0.03, 0.02, 0.03], color: "tubo" });
  const col = tronco(add, 6, 0.85, () => 0.02, () => 0.02, "tubo", [0, 0.02, 0], true, "base");
  const top = col.at(-1)!;
  add(pieza("obturaculo", top, "mandibula", 0, [0, 0.14, 0], [0, 0.01, 0], [0.02, 0.012, 0.02], "carne", { rango: BOCA }));
  // El penacho de láminas rojas (branquias con hemoglobina) que asoma del tubo.
  for (let k = 0; k < 6; k++) {
    const a = (2 * Math.PI * k) / 6;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    apendice(add, `penacho-${k}`, top, "tentaculo", s, k, [Math.sin(a) * 0.01, 0.15, Math.cos(a) * 0.01], [Math.PI - 0.25 * Math.cos(a), 0, 0.25 * Math.sin(a)], 3, 0.07, 0.014, "penacho", -0.1, 0.4);
  }
  // Las raíces: la parte de abajo del tubo, ramificada en el sedimento, por donde toma el sulfuro.
  for (let k = 0; k < 4; k++) {
    const a = (2 * Math.PI * k) / 4 + 0.4;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    add(pieza(`raiz-${k}`, "base", "adorno", s, [Math.sin(a) * 0.01, -0.01, Math.cos(a) * 0.01], [Math.sin(a) * 0.04, -0.02, Math.cos(a) * 0.04], [0.012, 0.012, 0.09], "tubo", { reposo: [0, a, 0] }));
  }
  for (let j = 0; j < 6; j++) add(pieza(`anillo-${j}`, col[j]!, "adorno", 0, [0, 0.13, 0], [0, 0, 0], [0.026, 0.008, 0.026], "anillo"));
  return hs;
}
export const LAMELLIBRACHIA = ficha({
  id: "lamellibrachia", nombre: "Gusano de tubo de las filtraciones frías", latin: "Lamellibrachia luymesi", maestro: true,
  largo: dato(2, real(`${W("Lamellibrachia_luymesi")}: el tubo, de 2 m o más`)),
  esqueleto: esqueletoLamellibrachia(),
  paleta: { tubo: 0xd8cfb8, anillo: 0xb8ae96, carne: 0xe8c8b0, penacho: 0xc8222a },
  gestos: NADA, pasoHz: 0.25,
  marcha: dato("de adulto no se mueve: vive en matas de cientos sobre las filtraciones de metano del golfo de México, a 500–800 m", real(W("Lamellibrachia_luymesi"))),
  come: dato("sin boca ni intestino: sus bacterias fabrican la comida con el sulfuro que toma por las «raíces» del tubo, en el sedimento", real("Cordes et al. 2005, PLoS Biology 3: e77; Freytag et al. 2001, PNAS 98: 13408–13413")),
  medidas: [
    med("crece tan despacio que los de 2 m tienen de 170 a 250 años: de los invertebrados más longevos", real("Bergquist, Williams y Fisher 2000, Nature 403: 499–500")),
    med("su pariente Escarpia laminata pasa de los 300 años", real("Durkin, Fisher y Cordes 2017, The Science of Nature 104: 63")),
    med("devuelve el sulfato al sedimento por las raíces, y las bacterias de allí lo vuelven sulfuro: se cultiva su comida", real("Cordes et al. 2005, PLoS Biology 3: e77")),
    med("el penacho rojo lleva una hemoglobina que carga oxígeno y sulfuro a la vez", real(W("Lamellibrachia_luymesi"))),
  ],
});

/**
 * GUSANO DE POMPEYA (Alvinella pompejana; T101, D130: el maestro que entra por el cangrejo herradura): un poliqueto
 * de ~10 cm en su tubo de las chimeneas negras, con cuatro branquias rojas en la cabeza, los tentáculos para comer y su
 * vellón de bacterias por la espalda.
 */
function esqueletoAlvinella(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "base", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.01, 0], tam: [0.09, 0.02, 0.09], color: "tubo" });
  const col = tronco(add, 5, 0.8, () => 0.08, () => 0.08, "tubo", [0, 0.02, 0], true, "base");
  const top = col.at(-1)!;
  add(pieza("boca", top, "mandibula", 0, [0, 0.16, 0], [0, 0.01, 0], [0.05, 0.03, 0.05], "carne", { rango: BOCA }));
  // Las cuatro branquias rojas (hemoglobina), como plumas, sobre la cabeza.
  for (let k = 0; k < 4; k++) {
    const a = (2 * Math.PI * k) / 4 + Math.PI / 4;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    apendice(add, `branquia-${k}`, top, "tentaculo", s, k, [Math.sin(a) * 0.03, 0.17, Math.cos(a) * 0.03], [Math.PI - 0.35 * Math.cos(a), 0, 0.35 * Math.sin(a)], 3, 0.1, 0.03, "branquia", -0.1, 0.4);
  }
  // Los tentáculos para comer, finos, delante.
  for (const s of LADOS) apendice(add, `tentaculo-${LADO(s)}`, top, "tentaculo", s, 4, [s * 0.02, 0.16, 0.04], [Math.PI - 0.6, 0, s * 0.3], 3, 0.08, 0.01, "carne", 0.1, 0.5);
  // El vellón de bacterias de la espalda (hasta 1 cm de grueso), en cada segmento.
  for (let j = 0; j < 5; j++) add(pieza(`vellon-${j}`, col[j]!, "adorno", 0, [0, 0.08, -0.05], [0, 0, 0], [0.1, 0.12, 0.04], "vellon"));
  return hs;
}
export const ALVINELLA = ficha({
  id: "alvinella", nombre: "Gusano de Pompeya", latin: "Alvinella pompejana", maestro: true,
  largo: dato(0.13, real(`${W("Pompeii_worm")}: de ~10 cm, hasta 13 cm`)),
  esqueleto: esqueletoAlvinella(),
  paleta: { tubo: 0xb8a890, carne: 0xc8c0b8, branquia: 0xc8202a, vellon: 0xece6d6 },
  gestos: NADA, pasoHz: 0.25,
  marcha: dato("no se mueve de su tubo, pegado a las paredes de las chimeneas negras de la dorsal del Pacífico Oriental, a ~2 500 m", real(W("Pompeii_worm"))),
  come: dato("recoge con sus tentáculos las bacterias quimiosintéticas y la materia del agua de la fuente; alimenta con moco a las bacterias de su espalda", real(W("Pompeii_worm"))),
  medidas: [
    med("la cola en agua de hasta 50 °C y la cabeza a ~22 °C: de los animales que más calor aguantan (lo de 80 °C, que se dijo, no se sostiene)", real("Ravaux et al. 2013, PLoS ONE 8: e64074; Chevaldonné et al. 2000, Marine Ecology Progress Series 208: 293–295")),
    med("un vellón de bacterias de hasta 1 cm le cubre la espalda: lo alimenta con moco y ellas lo protegen", real("Grzymski et al. 2008, PNAS 105: 17516–17521")),
    med("cuatro branquias rojas por la hemoglobina", real(W("Pompeii_worm"))),
    med("descrito en 1980, en las fuentes hidrotermales de la dorsal del Pacífico Oriental", real("Desbruyères y Laubier 1980, Oceanologica Acta 3: 267–274")),
  ],
});

// ═════════════════════════════════════════ LA FAUNA ABISAL NUEVA ═════════════════════════════════════════

/** GAMBA DE LAS FUENTES (Rimicaris exoculata): sin ojos (un órgano dorsal que ve el brillo de las fuentes), el caparazón hinchado donde cultiva bacterias, en enjambres sobre las chimeneas. */
function esqueletoGamba(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = crustaceo(add, { ancho: 0.2, alto: 0.2, abdomen: 6, patas: 5, pata: 0.24, antena: 0.3 });
  add(pieza("organo-dorsal", segs[0]!, "adorno", 0, [0, 0.1, 0.02], [0, 0, 0], [0.14, 0.02, 0.12], "organo"));
  return hs;
}
export const GAMBA = ficha({
  id: "gamba-hidrotermal", nombre: "Gamba de las fuentes", latin: "Rimicaris exoculata", maestro: false,
  largo: dato(0.05, real(`${W("Rimicaris_exoculata")}: hasta ~5 cm`)),
  esqueleto: esqueletoGamba(),
  paleta: { caparazon: 0xf0d8c0, patas: 0xe8c8a8, organo: 0xf8a8a0 },
  gestos: ANDA, pasoHz: 1,
  marcha: dato("en enjambres de miles por metro cuadrado sobre las paredes de las chimeneas negras, andando y nadando en el agua templada", real(W("Rimicaris_exoculata"))),
  come: dato("cultiva bacterias quimiosintéticas en la cámara de las branquias y en las piezas de la boca, y se alimenta de ellas", real("Zbinden et al. 2008, Marine Ecology Progress Series 359: 131–146; Ponsard et al. 2013, ISME Journal 7: 96–109")),
  medidas: [
    med("sin ojos de lente: un órgano dorsal con rodopsina que capta el brillo tenue de las fuentes calientes", real("Van Dover et al. 1989, Nature 337: 458–460")),
    med("vive en las fuentes hidrotermales de la dorsal mesoatlántica, a 1 700–4 000 m", real(W("Rimicaris_exoculata"))),
    med("muda cada ~10 días: la nueva cutícula se cubre otra vez de bacterias", real("Corbari et al. 2008, Aquatic Biology 1: 225–238")),
    med("es la presa de peces (zoárcidos) y cangrejos de las fuentes", real(W("Rimicaris_exoculata"))),
  ],
});

/** CERDITO DE MAR (Scotoplanes globosa): una holoturia abisal rechoncha que anda sobre sus pies ambulacrales, con papilas largas en el lomo y los tentáculos de la boca. */
function esqueletoCerdito(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 4, 0.86, (u) => 0.42 - 0.1 * u, (u) => 0.36 - 0.08 * u, "piel", [0, 0.24, 0.45]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, -0.04, 0.05], [0.3, 0.22, 0.1], "piel", { rango: CABEZA }));
  // La boca abajo y delante, con diez tentáculos que recogen el lodo (se abren al comer).
  add(pieza("boca", "cabeza", "mandibula", 0, [0, -0.12, 0.08], [0, -0.01, 0.01], [0.12, 0.04, 0.06], "boca", { rango: BOCA }));
  for (let k = 0; k < 10; k++) add(pieza(`tentaculo-oral-${k}`, "boca", "adorno", 0, [Math.sin((k / 10) * 2 * Math.PI) * 0.06, -0.02, 0.02 + Math.cos((k / 10) * 2 * Math.PI) * 0.03], [0, -0.02, 0], [0.025, 0.05, 0.025], "patas"));
  for (const s of LADOS) {
    // Las papilas del lomo: dos pares largos, como antenas o patas al revés.
    for (const k of [0, 1]) apendice(add, `papila-${k}-${LADO(s)}`, segs[k]!, "tentaculo", s, k, [s * 0.1, 0.16, 0], [Math.PI - 0.4, 0, -s * 0.3], 3, 0.3 - 0.06 * k, 0.04, "piel", -0.15, 0.5);
    // Los pies (podios), seis pares grandes que andan.
    for (let k = 0; k < 6; k++) apendice(add, `pie-${k}-${LADO(s)}`, segs[Math.min(3, Math.floor(k / 1.6))]!, "falsa-pata", s, k, [s * 0.18, -0.14, 0.08 - 0.06 * (k % 2)], [0.1, 0, s * 0.3], 2, 0.12, 0.05, "patas", 0.2, 0.3);
  }
  return hs;
}
export const CERDITO_DE_MAR = ficha({
  id: "cerdito-de-mar", nombre: "Cerdito de mar", latin: "Scotoplanes globosa", maestro: false,
  largo: dato(0.15, real(`${W("Scotoplanes")}: de 4 a 15 cm`)),
  esqueleto: esqueletoCerdito(),
  paleta: { piel: 0xf0c8d0, patas: 0xe8b0bc, boca: 0x8a5a6a },
  gestos: ANDA, pasoHz: 0.4,
  marcha: dato("anda sobre el lodo con sus pies ambulacrales hinchados de agua, en grupos de cientos, todos mirando a la corriente (para oler la comida)", real(`${W("Scotoplanes")}; Barnes et al. 1976 (orientación a la corriente)`)),
  come: dato("traga el lodo del fondo y digiere lo que trae la nieve marina, sobre todo restos frescos de plantas y algas", real(`${W("Scotoplanes")}; Miller et al. 2000, Deep-Sea Research I 47: 107–130 (holoturias abisales, detritos frescos)`)),
  medidas: [
    med("vive en las llanuras abisales de todos los océanos, de 1 000 a 6 000 m; a veces son la mayor parte de los animales del fondo", real(W("Scotoplanes"))),
    med("papilas largas en el lomo, como antenas, y seis o siete pares de pies grandes", real(W("Scotoplanes"))),
    med("cangrejos jóvenes viven bajo su cuerpo, escondidos de los peces", real("Barry et al. 2016, Deep-Sea Research I 115 (los cangrejos Neolithodes bajo Scotoplanes)")),
    med("una holoturia: un equinodermo, pariente de las estrellas y los erizos de mar", real(W("Sea_cucumber"))),
  ],
});

/** PEZ LINTERNA (Myctophum punctatum): ojos grandes y filas de fotóforos en el vientre y los costados. */
function esqueletoLinterna(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = pez(add, { n: 5, tronco: 0.76, ancho: 0.12, alto: 0.2, cabeza: [0.12, 0.18, 0.2], ojo: 0.09, boca: 0.16, cola: [0.02, 0.18, 0.1] });
  for (const s of LADOS) segs.forEach((g, k) => add(pieza(`fotoforo-${k}-${LADO(s)}`, g, "adorno", s, [s * 0.05 * (1 - 0.15 * k), -0.06, 0], [0, 0, 0], [0.02, 0.02, 0.02], "luz")));
  return hs;
}
export const PEZ_LINTERNA = ficha({
  id: "pez-linterna", nombre: "Pez linterna", latin: "Myctophum punctatum", maestro: false,
  largo: dato(0.1, real(`${W("Myctophum_punctatum")}: hasta ~11 cm`)),
  esqueleto: esqueletoLinterna(),
  paleta: { piel: 0x5a6a7a, aleta: 0x7a8a9a, ojo: 0xc8d8e8, luz: 0x8af0ff },
  gestos: NADA, pasoHz: 1.2,
  marcha: dato("sube de noche a comer cerca de la superficie y baja de día a cientos de metros: la mayor migración diaria del planeta", real(`${W("Lanternfish")}; Catul, Gauns y Karuppasamy 2011, Reviews in Fish Biology and Fisheries 21: 339–354`)),
  come: dato("caza copépodos, kril y otro zooplancton", real(W("Lanternfish"))),
  medidas: [
    med("los peces linterna son quizá los vertebrados más numerosos: el 65 % de la biomasa de peces de las profundidades", real(W("Lanternfish"))),
    med("filas de fotóforos en el vientre: su luz borra su sombra vista desde abajo (contrailuminación)", real(W("Lanternfish"))),
    med("son la comida de calamares, peces víbora, rapes, tiburones, focas y aves marinas", real(W("Lanternfish"))),
    med("ojos grandes para la poca luz de las profundidades", real(W("Myctophum_punctatum"))),
  ],
});

/** MEDUSA ATOLLA (Atolla wyvillei): una campana roja con un surco y unos veinte tentáculos, uno más largo; brilla en anillo cuando la atacan. */
function esqueletoAtolla(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  add({ id: "campana", padre: null, rol: "segmento", lado: 0, en: [0, 0.4, 0], reposo: [0, 0, 0], centro: [0, 0.06, 0], tam: [0.9, 0.16, 0.9], color: "campana", rango: R([-0.2, -0.2, -0.2], [0.2, 0.2, 0.2]) });
  add(pieza("cupula", "campana", "cabeza", 0, [0, 0.14, 0], [0, 0.05, 0], [0.5, 0.12, 0.5], "campana", { rango: CABEZA }));
  add(pieza("manubrio", "campana", "mandibula", 0, [0, -0.02, 0], [0, -0.05, 0], [0.18, 0.1, 0.18], "boca", { rango: BOCA }));
  for (let k = 0; k < 20; k++) {
    const a = (2 * Math.PI * k) / 20;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    add(pieza(`lapela-${k}`, "campana", "adorno", s, [Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45], [0, 0, 0], [0.1, 0.05, 0.1], "borde", { reposo: [0, a, 0] }));
    // El tentáculo largo (uno, el hipertrofiado) y los demás cortos.
    if (k % 2 === 0) apendice(add, `tentaculo-${k}`, "campana", "tentaculo", s, k, [Math.sin(a) * 0.47, -0.02, Math.cos(a) * 0.47], [0.3 * Math.cos(a), 0, -0.3 * Math.sin(a)], k === 0 ? 6 : 3, k === 0 ? 1.4 : 0.4, 0.02, "borde", 0.05, 0.5);
    if (k % 4 === 1) add(pieza(`luz-${k}`, "campana", "adorno", 0, [Math.sin(a) * 0.4, 0.04, Math.cos(a) * 0.4], [0, 0, 0], [0.04, 0.03, 0.04], "luz"));
  }
  return hs;
}
export const ATOLLA = ficha({
  id: "medusa-atolla", nombre: "Medusa Atolla", latin: "Atolla wyvillei", maestro: false,
  largo: dato(0.17, real(`${W("Atolla_wyvillei")}: la campana, de 2 a 17 cm`)),
  esqueleto: esqueletoAtolla(),
  paleta: { campana: 0xa8202a, borde: 0x7a1820, boca: 0x5a1018, luz: 0x6ab8ff },
  gestos: NADA, pasoHz: 0.6,
  marcha: dato("nada latiendo la campana, despacio, con el tentáculo largo extendido", real(W("Atolla_wyvillei"))),
  come: dato("caza crustáceos pequeños (copépodos, gambas) y restos con los tentáculos; quizá pesca con el tentáculo largo", real(W("Atolla_wyvillei"))),
  medidas: [
    med("si la atacan, enciende anillos de luz azul que giran por la campana: la «alarma antirrobo», que llama a un depredador mayor", real("Widder 2002 (la «burglar alarm»); Widder 2019, «Below the Edge of Darkness», Random House")),
    med("roja: en las profundidades no llega la luz roja, así que es invisible", real(W("Atolla_wyvillei"))),
    med("un surco corona la campana; unos veinte tentáculos en el borde, y uno mucho más largo", real(W("Atolla_wyvillei"))),
    med("vive de 500 a 4 000 m, en todos los océanos", real(W("Atolla_wyvillei"))),
  ],
});

/** PEZ VÍBORA (Chauliodus sloani): los colmillos que no le caben en la boca, el primer radio de la dorsal con su luz y fotóforos en el vientre. */
function esqueletoVibora(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = pez(add, { n: 8, tronco: 0.84, ancho: 0.07, alto: 0.1, cabeza: [0.07, 0.09, 0.12], ojo: 0.04, boca: 0.11, cola: [0.015, 0.08, 0.05] });
  for (const s of LADOS) {
    // Los colmillos: los de abajo, tan largos que quedan fuera, delante de los ojos.
    add(pieza(`colmillo-${LADO(s)}`, "mandibula", "colmillo", s, [s * 0.02, 0.01, 0.1], [0, 0.04, 0], [0.008, 0.09, 0.008], "diente", { reposo: [-0.2, 0, 0] }));
    add(pieza(`colmillo-sup-${LADO(s)}`, "cabeza", "colmillo", s, [s * 0.025, -0.03, 0.11], [0, -0.025, 0], [0.007, 0.05, 0.007], "diente"));
    segs.forEach((g, k) => add(pieza(`fotoforo-${k}-${LADO(s)}`, g, "adorno", s, [s * 0.025, -0.045, 0], [0, 0, 0], [0.012, 0.012, 0.012], "luz")));
  }
  // La caña: el primer radio de la dorsal, largo, con un fotóforo en la punta (cebo).
  add(pieza("illicium", segs[1]!, "esca", 0, [0, 0.05, 0], [0, 0.1, 0], [0.006, 0.2, 0.006], "aleta", { reposo: [0.4, 0, 0], rango: R([-0.6, -0.4, 0], [0.6, 0.4, 0]) }));
  add(pieza("esca", "illicium", "adorno", 0, [0, 0.2, 0], [0, 0, 0], [0.02, 0.02, 0.02], "luz"));
  return hs;
}
export const PEZ_VIBORA = ficha({
  id: "pez-vibora", nombre: "Pez víbora", latin: "Chauliodus sloani", maestro: false,
  largo: dato(0.35, real(`${W("Sloane%27s_viperfish")}: hasta ~35 cm`)),
  esqueleto: esqueletoVibora(),
  paleta: { piel: 0x2a3a3a, aleta: 0x3a4a4a, ojo: 0x8aa0a8, diente: 0xf0f0e8, luz: 0x6ae8ff },
  gestos: NADA, pasoHz: 1,
  marcha: dato("flota quieto en la oscuridad con el cuerpo tieso y nada a golpes rápidos; sube de noche a menos hondo", real(W("Sloane%27s_viperfish"))),
  come: dato("atrae a sus presas con la luz de la punta de su dorsal y las atraviesa con sus colmillos: peces linterna y gambas", real(`${W("Sloane%27s_viperfish")}; Sutton y Hopkins 1996, Marine Biology 127: 179–192 (su dieta: peces linterna)`)),
  medidas: [
    med("los colmillos de abajo son tan largos que no le caben en la boca: quedan delante de los ojos", real(W("Sloane%27s_viperfish"))),
    med("puede abrir la boca a más de 90 grados (las primeras vértebras absorben el golpe)", real(W("Sloane%27s_viperfish"))),
    med("fotóforos en filas por el vientre y uno en la punta del primer radio de la dorsal", real(W("Sloane%27s_viperfish"))),
    med("vive de 200 a 4 700 m, en todos los océanos templados y tropicales", real(W("Sloane%27s_viperfish"))),
  ],
});

/** PULPO DUMBO (Grimpoteuthis): un pulpo abisal con dos aletas como orejas, los brazos unidos por una membrana hasta la punta y cirros en vez de dientes. */
const DUMBO = { ...proporciones(DIAS.adulto), brazo: 1.2, membrana: 0.92, ojo: 0.18, ventosas: 3, cabeza: 0.62, manto: 0.85 };
function esqueletoDumbo(): Hueso[] {
  const hs = esqueletoPulpo(DUMBO);
  for (const s of LADOS) hs.push({ id: `oreja-${LADO(s)}`, padre: "manto", rol: "membrana", lado: s, en: [s * DUMBO.manto * 0.45, 0.6, 0], reposo: [0, 0, s * -0.3], centro: [s * 0.16, 0, 0], tam: [0.34, 0.04, 0.26], color: "aleta", rango: R([0, 0, -0.7], [0, 0, 0.7]), blando: true });
  return hs;
}
export const PULPO_DUMBO = ficha({
  id: "pulpo-dumbo", nombre: "Pulpo dumbo", latin: "Grimpoteuthis sp.", maestro: false, plan: "cefalopodo",
  largo: dato(0.12, real(`${W("Grimpoteuthis")}: de 20 a 30 cm en total (el manto, ~12 cm)`)),
  esqueleto: esqueletoDumbo(),
  paleta: { piel: 0xf0a8a0, ventosa: 0xf8d8d0, membrana: 0xe89088, ojo: 0x2a2a3a, pupila: 0x0a0a10, pico: 0x2a1a1a, aleta: 0xf0b8b0 },
  gestos: NADA, pasoHz: 0.5,
  marcha: dato("nada aleteando con sus dos «orejas» (aletas), o se infla la membrana como una sombrilla y se deja caer; a chorro solo para escapar", real(W("Grimpoteuthis"))),
  come: dato("se lanza sobre copépodos, isópodos, anfípodos y gusanos del fondo y se los traga enteros", real(W("Grimpoteuthis"))),
  medidas: [
    med("el pulpo que vive más hondo: hasta ~7 000 m", real(W("Grimpoteuthis"))),
    med("los brazos unidos por una membrana casi hasta la punta, con ventosas y cirros (filamentos)", real(W("Grimpoteuthis"))),
    med("sin saco de tinta: en la oscuridad no le serviría", real(W("Grimpoteuthis"))),
    med("la hembra lleva huevos en distintas fases y pone cuando encuentra dónde, sin época fija", real(W("Grimpoteuthis"))),
  ],
});

/** TIBURÓN DUENDE (Mitsukurina owstoni): el morro largo y plano lleno de sensores, y las mandíbulas que se disparan hacia delante; rosado. */
function esqueletoDuende(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = pez(add, { n: 8, tronco: 0.74, ancho: 0.1, alto: 0.12, cabeza: [0.09, 0.1, 0.12], ojo: 0.025, boca: 0.09, cola: [0.015, 0.12, 0.16] });
  // El rostro: largo y plano, con las ampollas de Lorenzini que notan la electricidad de las presas.
  add(pieza("rostro", "cabeza", "adorno", 0, [0, 0.02, 0.12], [0, 0, 0.07], [0.06, 0.018, 0.14], "piel"));
  // La mandíbula de catapulta: se dispara hacia delante (aquí, la «mandibula» que se abre, más una placa de dientes).
  for (let i = 0; i < 4; i++) for (const s of LADOS) add(pieza(`diente-${i}-${LADO(s)}`, "mandibula", "colmillo", s, [s * (0.01 + 0.008 * i), 0.008, 0.08 - 0.018 * i], [0, 0.01, 0], [0.004, 0.02, 0.004], "diente"));
  // El lóbulo de arriba de la caudal, largo (sin lóbulo de abajo casi).
  add(pieza("lobulo-superior", "aleta-caudal", "adorno", 0, [0, 0.04, -0.08], [0, 0.03, -0.06], [0.012, 0.03, 0.14], "piel", { reposo: [-0.3, 0, 0] }));
  return hs;
}
export const TIBURON_DUENDE = ficha({
  id: "tiburon-duende", nombre: "Tiburón duende", latin: "Mitsukurina owstoni", maestro: false,
  largo: dato(3.5, real(`${W("Goblin_shark")}: los adultos, de 3 a 4 m (hasta ~6 m)`)),
  esqueleto: esqueletoDuende(),
  paleta: { piel: 0xd8a0a8, aleta: 0xc89098, ojo: 0x3a3a4a, diente: 0xf4f0e8 },
  gestos: NADA, pasoHz: 0.5,
  marcha: dato("nada despacio, flotando casi sin esfuerzo gracias a su hígado lleno de aceite; acecha más que persigue", real(W("Goblin_shark"))),
  come: dato("nota a la presa con el rostro (electrorrecepción) y la atrapa disparando las mandíbulas hacia delante, como una catapulta: peces, calamares y crustáceos", real("Nakaya et al. 2016, Scientific Reports 6: 27786 (la mandíbula de catapulta, filmada)")),
  medidas: [
    med("dispara la mandíbula hasta ~9 % de su largo a 3,1 m/s: la más rápida de los tiburones", real("Nakaya et al. 2016, Scientific Reports 6: 27786")),
    med("rosado: la piel es fina y se ve la sangre a través de ella", real(W("Goblin_shark"))),
    med("vive de 100 a 1 300 m; un linaje de ~125 millones de años", real(W("Goblin_shark"))),
    med("en su estómago: peces de las profundidades, calamares, crustáceos (isópodos, gambas)", real(W("Goblin_shark"))),
  ],
});

/** Los maestros nuevos del 2, en su orden de la lista (`aerial-sanctuary/data/maestros.ts`). */
export const MAESTROS_S2_MAS: readonly Morfologia[] = [TURRITOPSIS, COSCINASTERIAS, ROTIFERO, SOMNIOSUS, MONORHAPHIS, ARCTICA, LAMELLIBRACHIA, ALVINELLA, NAUTILO, LIMULUS, CELACANTO];
/** La fauna abisal nueva (la cadena alimenticia: application/fauna-abisal.ts). */
export const FAUNA_S2_MAS: readonly Morfologia[] = [GAMBA, CERDITO_DE_MAR, PEZ_LINTERNA, ATOLLA, PEZ_VIBORA, PULPO_DUMBO, TIBURON_DUENDE];
