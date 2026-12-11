import { DIAS, esqueletoPulpo, proporciones } from "./pulpo";
import { R, apendice, med, tronco, type Add } from "./santuario2";
import { LADO, dato, real, supuesto, type Hueso, type Morfologia, type Rol, type V3 } from "./tipos";

/**
 * MÁS DEL SANTUARIO 2 EN LA LIBRERÍA DE MORFOLOGÍA (T72; Berón 2026-12-11, D86: «en sanctuary2 imagino que faltan
 * maestros y fauna… se debe reconstruir la cadena alimenticia abisal»; docs/design/maestros-s2.md y santuario2.md).
 *
 * Los MAESTROS nuevos (acuáticos, abisales, extintos o microscópicos, D68): el anomalocaris, la opabinia, el rotífero,
 * el paramecio, el xenofióforo, el nautilo, el sifonóforo, el cangrejo yeti, el gusano de tubo gigante (Riftia), el
 * cangrejo herradura (Limulus) y el celacanto. Su forma humana: `criatura-humana.ts`.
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
const BOCA = R([0, 0, 0], [0.7, 0, 0]);
/** Dos piezas que se abren de lado (rol «mandibula-insecto»: los trofos, las quelíceras, las mandíbulas). */
const PINZA = R([0, -0.5, 0], [0, 0.5, 0]);
const ALETA = R([0, -0.5, -0.6], [0, 0.5, 0.6]);
const CABEZA = R([-0.4, -0.4, -0.3], [0.4, 0.4, 0.3]);
const blando = (add: Add): Add => (h) => add({ blando: true, ...h });
const pieza = (id: string, padre: string, rol: Rol, lado: -1 | 0 | 1, en: V3, centro: V3, tam: V3, color: string, mas: Partial<Hueso> = {}): Hueso => ({ id, padre, rol, lado, en, reposo: [0, 0, 0], centro, tam, color, ...mas });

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
const ficha = (f: Ficha): Morfologia => ({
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
const NADA = ["nadar", "comer", "alerta", "calma"] as const;
const ANDA = ["andar", "nadar", "comer", "alerta", "calma"] as const;

/**
 * Un pez: el tronco de `n` segmentos con su cabeza delante y la boca abajo (que se abre), dos ojos, las pectorales, la
 * dorsal y la caudal. Medidas en L. Devuelve los segmentos (para lo propio de cada uno).
 */
function pez(add: Add, o: { n: number; tronco: number; ancho: number; alto: number; cabeza: V3; ojo: number; boca: number; cola: V3; color?: string }): string[] {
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
function crustaceo(add: Add, o: { ancho: number; alto: number; abdomen: number; patas: number; pata: number; antena: number; colorCap?: string }): string[] {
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

/** ANOMALOCARIS (Anomalocaris canadensis), el gran depredador del Cámbrico: once pares de aletas, dos ojos con pedúnculo, dos apéndices frontales con espinas y la boca en anillo de placas (el cono oral). */
function esqueletoAnomalocaris(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 11, 0.82, (u) => 0.22 - 0.12 * u, () => 0.07, "cuerpo", [0, 0.25, 0.35]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.07], [0.16, 0.08, 0.14], "cuerpo", { rango: CABEZA }));
  // El cono oral: un anillo de placas, abajo (Daley y Edgecombe 2014): se abre como una boca.
  add(pieza("cono-oral", "cabeza", "mandibula", 0, [0, -0.045, 0.06], [0, -0.01, 0], [0.08, 0.02, 0.08], "placa", { rango: BOCA }));
  for (const s of LADOS) {
    add(pieza(`pedunculo-${LADO(s)}`, "cabeza", "adorno", s, [s * 0.07, 0.03, 0.08], [s * 0.025, 0, 0], [0.05, 0.02, 0.02], "cuerpo"));
    add(pieza(`ojo-${LADO(s)}`, `pedunculo-${LADO(s)}`, "ojo", s, [s * 0.055, 0, 0], [0, 0, 0], [0.045, 0.045, 0.06], "ojo"));
    // Los apéndices frontales: hacia delante y curvados abajo, con espinas hacia dentro.
    apendice(add, `frontal-${LADO(s)}`, "cabeza", "tentaculo", s, 0, [s * 0.04, -0.02, 0.14], [-1.9, 0, s * 0.15], 5, 0.26, 0.035, "frontal", 0.3, 0.5);
    for (let i = 0; i < 5; i++) add(pieza(`espina-${LADO(s)}-${i}`, `frontal-${LADO(s)}-${i}`, "espina", s, [0, -0.026, 0.015], [0, 0, 0.012], [0.008, 0.008, 0.025], "placa"));
    // Once pares de aletas a los lados del tronco, que ondulan para nadar.
    segs.forEach((g, k) => add(pieza(`aleta-${k}-${LADO(s)}`, g, "membrana", s, [s * (0.1 - 0.05 * (k / 11)), 0, 0], [s * 0.05, 0, -0.01], [0.1 - 0.04 * (k / 11), 0.01, 0.07], "aleta", { reposo: [0, 0, s * 0.1], rango: ALETA })));
  }
  // El abanico de la cola: tres pares de palas.
  add(pieza("aleta-caudal", segs.at(-1)!, "aleta-caudal", 0, [0, 0, -0.075], [0, 0, -0.03], [0.02, 0.02, 0.04], "cuerpo", { rango: R([0, -0.6, 0], [0, 0.6, 0]) }));
  for (let k = 0; k < 3; k++) for (const s of LADOS) add(pieza(`pala-${k}-${LADO(s)}`, "aleta-caudal", "adorno", s, [s * 0.015, 0, -0.03], [s * 0.04, 0, -0.03], [0.07, 0.008, 0.035], "aleta", { reposo: [0, s * (0.3 + 0.35 * k), 0] }));
  return hs;
}
export const ANOMALOCARIS = ficha({
  id: "anomalocaris", nombre: "Anomalocaris", latin: "Anomalocaris canadensis", maestro: true,
  largo: dato(0.38, real("Daley y Edgecombe 2014, Journal of Paleontology 88: 68–91: hasta ~37 cm sin los apéndices")),
  esqueleto: esqueletoAnomalocaris(),
  paleta: { cuerpo: 0xb4563a, placa: 0xe8d0b0, ojo: 0x1a1212, frontal: 0xc8703f, aleta: 0xd88a5c },
  gestos: NADA, pasoHz: 0.6,
  marcha: dato("nadaba ondulando sus once pares de aletas laterales, en onda de delante atrás, guiado por el abanico de la cola", real("Usami 2006, Journal of Theoretical Biology 238: 11–17 (el nado con las aletas, modelado); Daley y Edgecombe 2014")),
  come: dato("atrapaba presas blandas con sus dos apéndices frontales con espinas y las llevaba al cono oral", real("Daley y Edgecombe 2014; De Vivo, Lautenschlager y Vinther 2021, Proceedings of the Royal Society B 288: 20211176 (presas blandas, no trilobites)")),
  medidas: [
    med("ojos compuestos con pedúnculo, de más de 16 000 lentes cada uno: de los mejores de su tiempo", real("Paterson et al. 2011, Nature 480: 237–240")),
    med("once pares de aletas laterales y un abanico de tres pares de palas en la cola", real("Daley y Edgecombe 2014, Journal of Paleontology 88: 68–91")),
    med("dos apéndices frontales de 14 segmentos con espinas, y la boca en un anillo de placas (cono oral)", real(W("Anomalocaris"))),
    med("vivió hace ~508 millones de años (Cámbrico), en el esquisto de Burgess (Canadá)", real(W("Anomalocaris"))),
  ],
});

/** OPABINIA (Opabinia regalis): cinco ojos con pedúnculo, una trompa con una pinza en la punta, aletas a los lados y un abanico en la cola. */
function esqueletoOpabinia(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 12, 0.78, (u) => 0.1 - 0.04 * u, () => 0.06, "cuerpo", [0, 0.2, 0.4]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.04], [0.08, 0.06, 0.08], "cuerpo", { rango: CABEZA }));
  // Los cinco ojos: dos pares a los lados y uno en medio, cada uno en su pedúnculo, mirando arriba.
  const ojos: [string, number, number][] = [["ojo-medio", 0, 0.06], ["ojo-izq-1", -0.03, 0.05], ["ojo-der-1", 0.03, 0.05], ["ojo-izq-2", -0.035, 0.02], ["ojo-der-2", 0.035, 0.02]];
  for (const [id, x, z] of ojos) {
    const s: -1 | 0 | 1 = x < 0 ? -1 : x > 0 ? 1 : 0;
    add(pieza(`pedunculo-${id}`, "cabeza", "adorno", s, [x, 0.03, z], [0, 0.02, 0], [0.012, 0.04, 0.012], "cuerpo"));
    add(pieza(id, `pedunculo-${id}`, "ojo", s, [0, 0.045, 0], [0, 0, 0], [0.025, 0.025, 0.025], "ojo"));
  }
  // La trompa, larga y flexible, hacia delante y abajo, con su pinza de espinas en la punta (la boca, detrás, la recibe).
  const fin = apendice(add, "trompa", "cabeza", "tentaculo", 0, 0, [0, -0.02, 0.08], [-2.1, 0, 0], 5, 0.25, 0.02, "cuerpo", 0.12, 0.3);
  for (const s of LADOS) add(pieza(`pinza-${LADO(s)}`, fin, "mandibula-insecto", s, [s * 0.008, -0.05, 0], [0, -0.012, 0], [0.008, 0.03, 0.008], "pinza", { rango: PINZA }));
  add(pieza("boca", "cabeza", "adorno", 0, [0, -0.03, 0.02], [0, 0, 0], [0.025, 0.01, 0.02], "pinza"));
  for (const s of LADOS) segs.forEach((g, k) => add(pieza(`aleta-${k}-${LADO(s)}`, g, "membrana", s, [s * 0.045, 0, 0], [s * 0.03, 0, -0.01], [0.06, 0.008, 0.06], "aleta", { rango: ALETA })));
  add(pieza("aleta-caudal", segs.at(-1)!, "aleta-caudal", 0, [0, 0, -0.065], [0, 0, -0.02], [0.02, 0.02, 0.03], "cuerpo", { rango: R([0, -0.6, 0], [0, 0.6, 0]) }));
  for (let k = 0; k < 3; k++) for (const s of LADOS) add(pieza(`pala-${k}-${LADO(s)}`, "aleta-caudal", "adorno", s, [s * 0.01, 0.005 * k, -0.025], [s * 0.03, 0, -0.025], [0.05, 0.008, 0.03], "aleta", { reposo: [0.25 * (k - 1), s * 0.4, 0] }));
  return hs;
}
export const OPABINIA = ficha({
  id: "opabinia", nombre: "Opabinia", latin: "Opabinia regalis", maestro: true,
  largo: dato(0.07, real(`${W("Opabinia")}: de 4 a 7 cm sin la trompa`)),
  esqueleto: esqueletoOpabinia(),
  paleta: { cuerpo: 0x8a9a6a, ojo: 0x101410, pinza: 0x4a3a2a, aleta: 0xa8b888 },
  gestos: ANDA, pasoHz: 0.6,
  marcha: dato("andaba por el fondo o nadaba cerca de él moviendo sus aletas laterales", real(`${W("Opabinia")}; Budd y Daley 2012, Lethaia 45: 83–95`)),
  come: dato("cogía las presas con la pinza de la punta de su trompa y las doblaba hasta la boca, detrás de ella", real("Whittington 1975, Philosophical Transactions of the Royal Society B 271: 1–43")),
  medidas: [
    med("cinco ojos con pedúnculo y una trompa con una pinza en la punta: cuando Whittington la presentó en 1972, el público se rio", real("Gould 1989, «Wonderful Life», W. W. Norton (la presentación de Whittington); Whittington 1975")),
    med("quince segmentos, cada uno con un par de aletas a los lados; un abanico de tres pares de palas en la cola", real("Whittington 1975; Budd y Daley 2012")),
    med("vivió hace ~508 millones de años (Cámbrico), en el esquisto de Burgess", real(W("Opabinia"))),
    med("se parece a los anomalocáridos: está en la línea de los artrópodos", real("Budd y Daley 2012, Lethaia 45: 83–95")),
  ],
});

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

/** PARAMECIO (Paramecium caudatum): una zapatilla cubierta de cilios, con su surco oral (la boca), dos vacuolas contráctiles en estrella y los tricocistos. */
function esqueletoParamecio(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 6, 0.95, (u) => 0.3 - 0.12 * Math.abs(u - 0.4) * 2, (u) => 0.26 - 0.1 * Math.abs(u - 0.4) * 2, "cuerpo", [0, 0.2, 0.48]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.02], [0.18, 0.16, 0.04], "cuerpo", { rango: CABEZA }));
  // El surco oral (el citostoma al fondo): por él entran las bacterias que barren los cilios.
  add(pieza("surco-oral", segs[2]!, "mandibula", 0, [0.06, -0.08, 0.05], [0, 0, 0], [0.08, 0.03, 0.2], "surco", { reposo: [0, 0.3, 0], rango: BOCA }));
  // Las filas de cilios: penachos a lo largo (los de la cola, más largos: «caudatum»).
  segs.forEach((g, k) => {
    for (const s of LADOS) add(pieza(`cilios-${k}-${LADO(s)}`, g, "tentaculo", s, [s * 0.13, 0.04, 0], [s * 0.02, 0, 0], [0.04, 0.012, 0.1], "cilios", { rango: R([-0.3, -0.3, -0.3], [0.3, 0.3, 0.3]) }));
  });
  add(pieza("cilios-cola", segs.at(-1)!, "adorno", 0, [0, 0, -0.16], [0, 0, -0.05], [0.04, 0.04, 0.1], "cilios"));
  for (const [i, k] of [[0, 1], [1, 4]] as const) {
    add(pieza(`vacuola-${i}`, segs[k]!, "adorno", 0, [0, 0.11, 0], [0, 0, 0], [0.07, 0.02, 0.07], "vacuola"));
    for (let r = 0; r < 5; r++) add(pieza(`canal-${i}-${r}`, `vacuola-${i}`, "adorno", 0, [0, 0, 0], [0.045, 0, 0], [0.07, 0.01, 0.015], "vacuola", { reposo: [0, (2 * Math.PI * r) / 5, 0] }));
  }
  add(pieza("macronucleo", segs[3]!, "adorno", 0, [0, 0, 0], [0, 0, 0], [0.12, 0.1, 0.16], "nucleo"));
  return hs;
}
export const PARAMECIO = ficha({
  id: "paramecio", nombre: "Paramecio", latin: "Paramecium caudatum", maestro: true,
  largo: dato(0.00025, real(`${W("Paramecium_caudatum")}: de 0,17 a 0,33 mm`)),
  esqueleto: esqueletoParamecio(),
  paleta: { cuerpo: 0xd8e4c8, cilios: 0xf0f8e8, surco: 0x8aa07a, vacuola: 0xa8d8f0, nucleo: 0xb8a8c8 },
  gestos: NADA, pasoHz: 1,
  marcha: dato("nada girando sobre sí mismo con miles de cilios que baten en ondas; al chocar con algo, da marcha atrás, gira y prueba otro rumbo", real("Jennings 1906, «Behavior of the Lower Organisms», Columbia University Press (la reacción de evitación); Naitoh y Eckert 1969, Science 164: 963–965")),
  come: dato("los cilios del surco oral barren bacterias hasta el citostoma, donde se encierran en vacuolas digestivas", real(W("Paramecium"))),
  medidas: [
    med("forma de zapatilla, cubierto de unos 5 000 cilios; los de la cola, más largos (de ahí «caudatum»)", real(W("Paramecium_caudatum"))),
    med("dos vacuolas contráctiles en estrella sacan el agua que le entra", real(W("Paramecium"))),
    med("un macronúcleo y un micronúcleo; se reproduce partiéndose en dos y se aparea por conjugación", real(W("Paramecium"))),
    med("dispara tricocistos (filamentos) para defenderse de los depredadores", real("Harumoto y Miyake 1991, Journal of Experimental Zoology 260: 84–92")),
  ],
});

/** XENOFIÓFORO (Syringammina fragilissima): una sola célula gigante que se construye una testa de granos del fondo, en tubos; sus seudópodos salen a tantear. */
function esqueletoXenofioforo(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 3, 0.7, () => 0.9, () => 0.5, "testa", [0, 0.25, 0.35]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.02], [0.6, 0.4, 0.06], "testa", { rango: CABEZA }));
  // La abertura por donde salen los seudópodos (y entra lo que atrapan).
  add(pieza("abertura", "cabeza", "mandibula", 0, [0, 0.15, 0.04], [0, 0, 0], [0.14, 0.04, 0.06], "plasma", { rango: BOCA }));
  // Los tubos de la testa: un laberinto de granos pegados (aquí, tubos que salen por todos lados).
  for (let k = 0; k < 14; k++) {
    const a = k * 2.399963;
    const g = segs[k % 3]!;
    add(pieza(`tubo-${k}`, g, "adorno", 0, [Math.sin(a) * 0.35, 0.12 + 0.1 * Math.cos(k), Math.cos(a) * 0.1], [0, 0.08, 0], [0.12, 0.2, 0.12], k % 2 ? "testa" : "grano", { reposo: [Math.cos(a) * 0.6, a, Math.sin(a) * 0.6] }));
  }
  // Los seudópodos (granorreticulopodios), finos, que tantean el fondo.
  for (let k = 0; k < 6; k++) {
    const a = (2 * Math.PI * k) / 6;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    apendice(add, `seudopodo-${k}`, segs[1]!, "tentaculo", s, k, [Math.sin(a) * 0.42, -0.15, Math.cos(a) * 0.2], [0.6 * Math.cos(a), 0, -0.9 * Math.sin(a)], 4, 0.5, 0.025, "plasma", 0.15, 0.6);
  }
  return hs;
}
export const XENOFIOFORO = ficha({
  id: "xenofioforo", nombre: "Xenofióforo", latin: "Syringammina fragilissima", maestro: true,
  largo: dato(0.2, real(`${W("Syringammina")}: hasta 20 cm, una sola célula (de los mayores organismos unicelulares)`)),
  esqueleto: esqueletoXenofioforo(),
  paleta: { testa: 0xb8a888, grano: 0x9a8a6a, plasma: 0xe8c8a8 },
  gestos: ANDA, pasoHz: 0.2,
  marcha: dato("casi no se mueve: deja que sus seudópodos se arrastren por el fondo; sus parientes, los foraminíferos, se desplazan así muy despacio", supuesto(`${W("Xenophyophorea")}; la marcha de los foraminíferos (Bowser y Travis 2002, Journal of Foraminiferal Research 32: 440–447), en xenofióforos sin pruebas directas`)),
  come: dato("atrapa con los seudópodos las partículas del fondo y las bacterias, y quizá cultiva bacterias en su testa", real(`Gooday et al. 1993, Deep-Sea Research I 40: 2131–2143; ${W("Xenophyophorea")}`)),
  medidas: [
    med("una sola célula de hasta 20 cm, con muchos núcleos, en el fondo del mar de Rockall (Escocia), a 500–1 900 m", real(W("Syringammina"))),
    med("se construye la testa con granos de arena, espículas y conchas que elige y pega (aglutina)", real(W("Xenophyophorea"))),
    med("en sus testas viven otros animales: son refugio de isópodos, gusanos y estrellas frágiles", real("Levin 1991, American Zoologist 31: 886–900")),
    med("acumulan en su interior partículas de bario (barita)", real(W("Xenophyophorea"))),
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

/** SIFONÓFORO (Nanomia bijuga): una colonia de zooides en un tallo: el flotador delante, los nectóforos que impulsan y los gastrozooides con sus tentáculos de pesca. */
function esqueletoSifonoforo(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  const segs = tronco(add, 8, 0.86, () => 0.03, () => 0.03, "tallo", [0, 0.4, 0.45]);
  add(pieza("cabeza", segs[0]!, "cabeza", 0, [0, 0, 0], [0, 0, 0.04], [0.04, 0.05, 0.08], "flotador", { rango: CABEZA }));
  add(pieza("neumatoforo", "cabeza", "adorno", 0, [0, 0.01, 0.06], [0, 0, 0.02], [0.05, 0.05, 0.05], "luz"));
  // El nectosoma: los nectóforos (campanas que impulsan) en dos filas.
  for (let k = 0; k < 3; k++) for (const s of LADOS) add(pieza(`nectoforo-${k}-${LADO(s)}`, segs[k]!, "membrana", s, [s * 0.04, 0, 0], [s * 0.03, 0, 0], [0.07, 0.06, 0.08], "campana", { translucido: true, rango: ALETA }));
  // El sifosoma: gastrozooides (bocas que comen) y sus tentáculos colgando.
  for (let k = 3; k < 8; k++) {
    add(pieza(`gastrozooide-${k}`, segs[k]!, k === 4 ? "mandibula" : "adorno", 0, [0, -0.03, 0], [0, -0.025, 0], [0.025, 0.05, 0.025], "boca", k === 4 ? { rango: BOCA } : {}));
    apendice(add, `tentaculo-${k}`, segs[k]!, "tentaculo", 0, k, [0, -0.04, 0], [0.1, 0, 0], 4, 0.4, 0.008, "tentaculo", 0.05, 0.4);
    add(pieza(`bractea-${k}`, segs[k]!, "adorno", 0, [0, 0.025, 0], [0, 0.01, 0], [0.05, 0.02, 0.05], "campana", { translucido: true }));
  }
  return hs;
}
export const SIFONOFORO = ficha({
  id: "sifonoforo", nombre: "Sifonóforo", latin: "Nanomia bijuga", maestro: true,
  largo: dato(0.8, real(`${W("Nanomia_bijuga")}: la colonia, hasta ~80 cm`)),
  esqueleto: esqueletoSifonoforo(),
  paleta: { tallo: 0xf0d0c0, flotador: 0xe89a7a, luz: 0xff8a5a, campana: 0xd8f0ff, boca: 0xf0a080, tentaculo: 0xf8c0b0 },
  gestos: NADA, pasoHz: 0.8,
  marcha: dato("nada a chorro: sus nectóforos se contraen por turnos o a la vez, y gira cambiando cuál empuja", real("Costello et al. 2015, Nature Communications 6: 8158 (la propulsión de Nanomia)")),
  come: dato("pesca con los tentáculos de sus gastrozooides, que cuelgan como una red, y comparte lo que come por el tallo", real(`Dunn 2009, «Siphonophores», Current Biology 19: R233–R234; ${W("Siphonophorae")}`)),
  medidas: [
    med("una colonia de zooides especializados (los que flotan, los que nadan, los que comen, los que se reproducen) que nacen de un solo embrión", real("Dunn 2009, Current Biology 19: R233–R234")),
    med("el neumatóforo, un flotador de gas, va delante; detrás, el nectosoma y el sifosoma", real(W("Nanomia_bijuga"))),
    med("migra cada día cientos de metros, de la profundidad a la superficie de noche", real(W("Nanomia_bijuga"))),
    med("un pariente, Praya dubia, pasa de 40 m: de los animales más largos", real(W("Praya_dubia"))),
  ],
});

/** CANGREJO YETI (Kiwa hirsuta): ciego, con las pinzas y las patas cubiertas de pelos (setas) llenos de bacterias. */
function esqueletoKiwa(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const segs = crustaceo(add, { ancho: 0.34, alto: 0.16, abdomen: 3, patas: 3, pata: 0.4, antena: 0.2 });
  for (const s of LADOS) {
    // Las pinzas (quelípedos), largas y peludas, que agita sobre la fuente para cultivar sus bacterias.
    const fin = apendice(add, `quelipedo-${LADO(s)}`, segs[0]!, "falsa-pata", s, 9, [s * 0.16, -0.02, 0.05], [-1.2, 0, s * 0.9], 3, 0.6, 0.05, "patas", 0.25, 0.2);
    for (let i = 0; i < 3; i++) for (const k of [0, 1]) add(pieza(`setas-${LADO(s)}-${i}-${k}`, `quelipedo-${LADO(s)}-${i}`, "adorno", s, [0, -0.06 - 0.06 * k, 0.03], [0, 0, 0.03], [0.06, 0.06, 0.06], "setas"));
    add(pieza(`dedo-${LADO(s)}`, fin, "garra", s, [0, -0.2, 0], [0, -0.04, 0], [0.03, 0.08, 0.02], "patas"));
    // Sin ojos de verdad: dos manchas sin pigmento.
    add(pieza(`ojo-${LADO(s)}`, "cabeza", "ojo", s, [s * 0.05, 0.04, 0.07], [0, 0, 0], [0.025, 0.02, 0.02], "ciego"));
  }
  return hs;
}
export const KIWA = ficha({
  id: "kiwa", nombre: "Cangrejo yeti", latin: "Kiwa hirsuta", maestro: true,
  largo: dato(0.15, real(`${W("Kiwa_hirsuta")}: ~15 cm`)),
  esqueleto: esqueletoKiwa(),
  paleta: { caparazon: 0xf0ece0, patas: 0xe8e2d0, setas: 0xf8f0c8, ciego: 0xd8d0c0 },
  gestos: ANDA, pasoHz: 0.5,
  marcha: dato("anda despacio por las chimeneas y las fuentes frías del fondo, agarrado a la roca", real(W("Kiwa_hirsuta"))),
  come: dato("cultiva bacterias en los pelos de sus pinzas: las agita sobre el agua de la fuente (rica en sulfuro y metano) y luego se las come con las piezas de la boca", real("Thurber, Jones y Schnabel 2011, PLoS ONE 6: e26243 (Kiwa puravida agita las pinzas); Goffredi et al. 2008, Environmental Microbiology 10: 2623–2634 (las bacterias de Kiwa hirsuta)")),
  medidas: [
    med("descubierto en 2005 a 2 200 m, en la dorsal del Pacífico, al sur de la isla de Pascua", real("Macpherson, Jones y Segonzac 2005, Zoosystema 27: 709–723")),
    med("las pinzas y las patas cubiertas de setas largas como pelo (de ahí «yeti»)", real(W("Kiwa_hirsuta"))),
    med("casi ciego: los ojos, reducidos y sin pigmento", real(W("Kiwa_hirsuta"))),
    med("cuatro pares de patas, el primero con pinzas; el quinto, pequeño y escondido", real(W("Kiwa_(genus)"))),
  ],
});

/** GUSANO DE TUBO GIGANTE (Riftia pachyptila): el tubo blanco, el penacho rojo (branquias con hemoglobina) y el obturáculo que cierra el tubo; sin boca ni intestino. */
function esqueletoRiftia(): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  add({ id: "base", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.02, 0], tam: [0.06, 0.04, 0.06], color: "tubo" });
  const col = tronco(add, 6, 0.82, () => 0.04, () => 0.04, "tubo", [0, 0.04, 0], true, "base");
  const top = col.at(-1)!;
  // El obturáculo: la pieza que tapa el tubo al encogerse (se abre y se cierra: aquí, su «boca»).
  add(pieza("obturaculo", top, "mandibula", 0, [0, 0.14, 0], [0, 0.01, 0], [0.035, 0.02, 0.035], "carne", { rango: BOCA }));
  // El penacho: láminas rojas que toman el sulfuro, el oxígeno y el CO₂ para las bacterias de dentro.
  for (let k = 0; k < 8; k++) {
    const a = (2 * Math.PI * k) / 8;
    const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
    apendice(add, `penacho-${k}`, top, "tentaculo", s, k, [Math.sin(a) * 0.02, 0.15, Math.cos(a) * 0.02], [Math.PI - 0.35 * Math.cos(a), 0, 0.35 * Math.sin(a)], 3, 0.16, 0.03, "penacho", -0.1, 0.4);
  }
  for (let j = 0; j < 6; j++) add(pieza(`anillo-${j}`, col[j]!, "adorno", 0, [0, 0.13, 0], [0, 0, 0], [0.05, 0.012, 0.05], "anillo"));
  return hs;
}
export const RIFTIA = ficha({
  id: "riftia", nombre: "Gusano de tubo gigante", latin: "Riftia pachyptila", maestro: true,
  largo: dato(1.5, real(`${W("Riftia")}: el tubo, hasta 3 m; el gusano, de 1 a 1,5 m`)),
  esqueleto: esqueletoRiftia(),
  paleta: { tubo: 0xf4f0e6, anillo: 0xd8d2c4, carne: 0xe8c8b0, penacho: 0xd82a2a },
  gestos: NADA, pasoHz: 0.3,
  marcha: dato("de adulto no se mueve: vive en su tubo pegado a la roca de las fuentes; su larva nada y se asienta (y se infecta de las bacterias del agua)", real("Nussbaumer, Fisher y Bright 2006, Nature 441: 345–348")),
  come: dato("no tiene boca ni intestino: el penacho toma sulfuro, oxígeno y CO₂, la sangre los lleva al trofosoma y allí sus bacterias fabrican la comida (quimiosíntesis)", real("Cavanaugh et al. 1981, Science 213: 340–342; " + W("Riftia"))),
  medidas: [
    med("descubierto en 1977 en las fuentes hidrotermales de las Galápagos, a ~2 500 m", real(W("Riftia"))),
    med("crece hasta 85 cm al año: de los invertebrados que más deprisa crecen", real("Lutz et al. 1994, Nature 371: 663–664")),
    med("su penacho es rojo por una hemoglobina que lleva oxígeno y sulfuro a la vez", real("Arp y Childress 1983, Science 219: 295–297")),
    med("el trofosoma, un órgano lleno de bacterias, ocupa casi todo su cuerpo", real("Cavanaugh et al. 1981, Science 213: 340–342")),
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
export const LIMULUS = ficha({
  id: "limulus", nombre: "Cangrejo herradura", latin: "Limulus polyphemus", maestro: true,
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
export const MAESTROS_S2_MAS: readonly Morfologia[] = [ANOMALOCARIS, OPABINIA, ROTIFERO, PARAMECIO, XENOFIOFORO, NAUTILO, SIFONOFORO, KIWA, RIFTIA, LIMULUS, CELACANTO];
/** La fauna abisal nueva (la cadena alimenticia: application/fauna-abisal.ts). */
export const FAUNA_S2_MAS: readonly Morfologia[] = [GAMBA, CERDITO_DE_MAR, PEZ_LINTERNA, ATOLLA, PEZ_VIBORA, PULPO_DUMBO, TIBURON_DUENDE];
