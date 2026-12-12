import type { Pose } from "./gestos";
import { dato, real, supuesto, type GestoId, type Hueso, type Medida, type Morfologia, type V3 } from "./tipos";

/**
 * EL PULPO COMÚN (Octopus vulgaris) EN LA LIBRERÍA DE MORFOLOGÍA (T12, Berón 2026-12-07: «el nacimiento del pulpo se
 * debe hacer de 0… recrearla coherentemente, de la mano con los modelos realistas»; docs/research/pulpo-desarrollo.md).
 * Un solo modelo de principio a fin: el embrión del huevo, la paralarva que nace y baja por la boquilla del globo, y el
 * miembro del santuario que crece en el mar son este esqueleto, con las proporciones de su edad (`proporciones`).
 *
 * Sin huesos: cabeza (la raíz) con dos ojos de pupila horizontal, el pico (lo único duro) en la boca, el sifón, el manto
 * (un saco) y ocho brazos de ocho segmentos blandos, cada uno con su ventosa por el lado oral, unidos en la base por la
 * membrana. La unidad L es el LARGO DEL MANTO (ML, como se mide en los cefalópodos).
 *
 * Ejes: la boca en el origen; +y hacia el manto (arriba en reposo), +z hacia delante (el sifón), x a su derecha. Cada
 * brazo sale de la boca girado en y (su acimut) y baja por su +z local inclinado en x (positivo = hacia la boca, el lado
 * oral, que es −y local: las ventosas); un giro x positivo en sus segmentos lo enrosca hacia las ventosas.
 *
 * Proporciones reales que cambian con la edad (solo crecen): al nacer los brazos miden un tercio del manto y tienen 3
 * ventosas (Fernández-Gago et al. 2017); a los 35 días, 0,4 del manto y 7 ventosas; al asentarse (7–8 semanas) algo más
 * que el manto y 25–30 ventosas (Naturalis, Zooplankton of the South Atlantic); el adulto, unas tres veces el manto
 * (Jereb et al. 2016). La paralarva tiene la cabeza y los ojos grandes y el manto ancho; nunca encoge nada.
 */

const FG = "Fernández-Gago, Heß, Gensler y Rocha 2017, Front. Physiol. 8: 462, https://doi.org/10.3389/fphys.2017.00462";
const NAT = "Naturalis, Zooplankton of the South Atlantic Ocean: Octopus vulgaris, https://sat-zooplankton.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=26054";
const DER = "Deryckere et al. 2020, BMC Dev. Biol. 20: 7, https://doi.org/10.1186/s12861-020-00212-6";
const FAO = "Jereb, Roper, Norman y Finn 2016, FAO Cephalopods of the World 3 (Octopus vulgaris)";

/** Días desde la eclosión (negativos: el embrión, ~30 días a 19 °C, Deryckere et al. 2020) en que se asienta y en que es adulto. */
export const DIAS = { huevo: -30, esbozo: -22, asienta: 60, adulto: 300 } as const;

/** Las proporciones de una edad, en largos de manto (ML), salvo `ml` (su largo de manto, en ML del recién nacido). */
export interface Proporciones {
  readonly dias: number;
  /** Largo del manto, en ML del recién nacido (1 al nacer). */
  readonly ml: number;
  /** Largo de los brazos. */
  readonly brazo: number;
  /** Grosor de los brazos en la base. */
  readonly grosor: number;
  /** Segmentos de cada brazo con ventosa (de 8). */
  readonly ventosas: number;
  /** Diámetro del ojo. */
  readonly ojo: number;
  /** Ancho de la cabeza. */
  readonly cabeza: number;
  /** Ancho del manto. */
  readonly manto: number;
  /** Hondura de la membrana entre los brazos (parte del brazo). */
  readonly membrana: number;
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * Math.max(0, Math.min(1, t));
/** Interpola por tramos (x creciente). */
function tramos(x: number, puntos: readonly (readonly [number, number])[]): number {
  if (x <= puntos[0]![0]) return puntos[0]![1];
  for (let i = 1; i < puntos.length; i++) {
    const [x1, y1] = puntos[i]!;
    const [x0, y0] = puntos[i - 1]!;
    if (x <= x1) return lerp(y0, y1, (x - x0) / (x1 - x0));
  }
  return puntos[puntos.length - 1]![1];
}

/**
 * Las proporciones a `dias` de la eclosión. Del esbozo (estadio VIII) a la eclosión el embrión crece de una décima a su
 * tamaño, más deprisa al final (gasta el vitelo); después el manto crece un 20 % hasta adulto (ficción: en la realidad,
 * ~100 veces) mientras los brazos crecen mucho más deprisa (real): por eso el cuerpo parece menor, sin encoger nunca.
 */
export function proporciones(dias: number): Proporciones {
  const d = Math.max(DIAS.huevo, dias);
  const e = Math.max(0, Math.min(1, (d - DIAS.esbozo) / -DIAS.esbozo));
  const ml = d < 0 ? 0.1 + 0.9 * e * e * (1.6 - 0.6 * e) : 1 + 0.2 * Math.min(1, d / DIAS.adulto);
  const brazo = d < 0 ? lerp(0.12, 0.3, e) : tramos(d, [[0, 0.3], [35, 0.4], [DIAS.asienta, 1.1], [DIAS.adulto, 3]]);
  return {
    dias: d,
    ml,
    brazo,
    grosor: tramos(d, [[DIAS.esbozo, 0.07], [0, 0.1], [DIAS.asienta, 0.12], [DIAS.adulto, 0.14]]),
    ventosas: Math.round(tramos(d, [[-14, 0], [0, 3], [35, 7], [50, 8]])),
    ojo: tramos(d, [[DIAS.esbozo, 0.12], [-10, 0.2], [0, 0.2], [DIAS.asienta, 0.15], [DIAS.adulto, 0.12]]),
    cabeza: tramos(d, [[DIAS.esbozo, 0.55], [0, 0.62], [DIAS.adulto, 0.5]]),
    manto: tramos(d, [[DIAS.esbozo, 0.6], [0, 0.7], [DIAS.adulto, 0.6]]),
    membrana: 0.2,
  };
}

/** La cabeza (de la boca a la nuca) y dónde nace el manto, en ML. */
const CABEZA_ALTO = 0.38;
const MANTO_EN: V3 = [0, 0.34, -0.04];
/** Inclinación de reposo del manto hacia atrás y de los brazos bajo la horizontal (rad). */
const MANTO_REPOSO = -0.35;
export const BRAZO_REPOSO = 0.9;
/** Los ocho brazos: acimut de cada uno (rad, desde +z), R1–R4 a la derecha y L1–L4 a la izquierda (supuesto: repartidos por igual). */
export const BRAZOS: readonly { readonly id: string; readonly lado: -1 | 1; readonly n: number; readonly a: number }[] = [1, 2, 3, 4].flatMap((n) =>
  ([1, -1] as const).map((lado) => ({ id: `brazo-${lado > 0 ? "der" : "izq"}-${n}`, lado, n, a: lado * ((n - 0.5) * Math.PI) / 4 })),
);
export const SEGMENTOS = 8;
const PESO = Array.from({ length: SEGMENTOS }, (_, j) => 1.25 - 0.1 * j);
const SUMA = PESO.reduce((a, b) => a + b, 0);

/** Su largo de punta a punta, en ML, recto con los brazos juntos hacia abajo (como en el huevo o nadando a chorro). */
export const largoRecto = (p: Proporciones): number => MANTO_EN[1] + 1 + p.brazo;

const R = (a: V3, b: V3): readonly [V3, V3] => [a, b];

/** El esqueleto de una edad (en ML de esa edad): los mismos huesos siempre, con sus medidas. */
export function esqueletoPulpo(p: Proporciones): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push({ blando: true, ...h });
  const w = p.cabeza;
  add({ id: "cabeza", padre: null, rol: "cabeza", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, CABEZA_ALTO / 2 + 0.02, 0], tam: [w, CABEZA_ALTO, w * 0.85], color: "piel", rango: R([-1, -1, -1], [1, 1, 1]) });
  for (const s of [-1, 1] as const) {
    const lado = s < 0 ? "izq" : "der";
    add({ id: `ojo-${lado}`, padre: "cabeza", rol: "ojo", lado: s, en: [s * (w / 2 - p.ojo * 0.2), 0.3, 0.03], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [p.ojo * 0.8, p.ojo, p.ojo * 0.9], color: "ojo" });
    // La pupila del pulpo es una raya horizontal.
    add({ id: `pupila-${lado}`, padre: `ojo-${lado}`, rol: "pupila", lado: s, en: [s * p.ojo * 0.38, 0, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [p.ojo * 0.1, p.ojo * 0.16, p.ojo * 0.62], color: "pupila", blando: false });
  }
  add({ id: "pico", padre: "cabeza", rol: "pico", lado: 0, en: [0, 0.03, 0], reposo: [0, 0, 0], centro: [0, -0.01, 0], tam: [0.07, 0.06, 0.07], color: "pico", rango: R([-0.4, 0, 0], [0.4, 0, 0]), blando: false });
  add({ id: "sifon", padre: "cabeza", rol: "sifon", lado: 0, en: [0, 0.3, w * 0.36], reposo: [0.5, 0, 0], centro: [0, 0, 0.06], tam: [0.09, 0.09, 0.16], color: "piel", rango: R([-0.8, -0.8, 0], [0.8, 0.8, 0]) });
  add({ id: "manto", padre: "cabeza", rol: "manto", lado: 0, en: MANTO_EN, reposo: [MANTO_REPOSO, 0, 0], centro: [0, 0.5, 0], tam: [p.manto, 1, p.manto * 0.95], color: "piel", rango: R([-0.8, -0.4, -0.4], [2.6, 0.4, 0.4]) });
  const r0 = w * 0.22;
  for (const b of BRAZOS) {
    add({ id: b.id, padre: "cabeza", rol: "brazo", lado: b.lado, indice: b.n, en: [Math.sin(b.a) * r0, 0.04, Math.cos(b.a) * r0], reposo: [0, b.a, 0], centro: [0, 0, 0], tam: [p.grosor, p.grosor, p.grosor], color: "piel", rango: R([-0.3, -0.6, -0.3], [0.3, 0.6, 0.3]) });
    let padre = b.id;
    let largo = 0;
    let z = 0;
    for (let j = 0; j < SEGMENTOS; j++) {
      const l = (p.brazo * PESO[j]!) / SUMA;
      const g = p.grosor * (1 - (0.78 * j) / (SEGMENTOS - 1));
      const id = `${b.id}-${j}`;
      add({ id, padre, rol: "brazo", lado: b.lado, indice: b.n, en: [0, 0, largo], reposo: [j === 0 ? BRAZO_REPOSO : 0.06, 0, 0], centro: [0, 0, l / 2], tam: [g, g * 0.9, l * 1.2], color: "piel", rango: R([-1.4, -0.8, -0.4], [1.7, 0.8, 0.4]) });
      // Su ventosa, por el lado oral; las que aún no tiene (la paralarva nace con 3) apenas asoman.
      const v = j < p.ventosas ? 1 : 1e-3;
      add({ id: `ventosa-${b.id.slice(6)}-${j}`, padre: id, rol: "ventosa", lado: b.lado, indice: b.n, en: [0, -g * 0.4, l / 2], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [g * 0.62 * v, g * 0.25 * v, g * 0.62 * v], color: "ventosa" });
      // La membrana, entre este brazo y el siguiente, en la base: una lámina que sigue al brazo.
      const hondo = p.membrana * p.brazo;
      if (z < hondo) {
        const parte = Math.min(1, (hondo - z) / l);
        const ancho = Math.max(g * 1.3, Math.min(g * 2.2, 0.75 * (r0 + (z + (l * parte) / 2) * Math.cos(BRAZO_REPOSO))));
        add({ id: `membrana-${b.id.slice(6)}-${j}`, padre: id, rol: "membrana", lado: b.lado, indice: b.n, en: [0, g * 0.1, 0], reposo: [0, 0, 0], centro: [0, 0, (l * parte) / 2], tam: [ancho, g * 0.16, l * parte], color: "membrana" });
      }
      z += l;
      largo = l;
      padre = id;
    }
  }
  return hs;
}

/** Cómo están los brazos (y el cuerpo) en cada momento de su vida. */
export type Brazos = "plegados" | "chorro" | "flotar" | "dormir" | "trepar" | "gatear";

export interface EstadoPulpo {
  readonly brazos: Brazos;
  /** Tiempo (s): ondas, respiración. */
  readonly t: number;
  /** Se enrosca (0 … 1): el manto se dobla sobre la cabeza y los brazos se recogen, para darse la vuelta en el huevo. */
  readonly curva?: number;
  /** Respira (0 quieto … 1): el manto se hincha y se encoge (late desde el estadio XVII). */
  readonly respira?: number;
  /** A chorro (0 … 1): el manto se contrae y expulsa el agua por el sifón (golpes por segundo: `CHORRO_HZ`). */
  readonly chorro?: number;
  /** Un brazo trabaja (R1): se estira y enrosca la punta. */
  readonly trabaja?: boolean;
  /** Las ondas de los brazos (0 … 1). */
  readonly onda?: number;
}

/** Golpes de chorro por segundo de una paralarva (supuesto, ~1 Hz para verse; real: varios por segundo). */
export const CHORRO_HZ = 1.1;

/** La pose de los brazos y el manto desde el reposo del esqueleto (los giros que los gestos también usan). */
export function posePulpo(e: EstadoPulpo): Pose {
  const giro: Record<string, V3> = {};
  const escala: Record<string, V3> = {};
  const t = e.t;
  const curva = e.curva ?? 0;
  const onda = e.onda ?? 1;
  // El manto: inclinado hacia atrás en reposo; recto en el huevo y a chorro; doblado hacia delante al enroscarse.
  const recto = e.brazos === "plegados" || e.brazos === "chorro" ? -MANTO_REPOSO : e.brazos === "dormir" ? 0.15 : 0;
  giro["manto"] = [recto + curva * 2.5, 0, 0.04 * onda * Math.sin(t * 0.7)];
  // La respiración y el chorro: el manto se encoge de ancho y se alarga un poco al expulsar el agua.
  const golpe = (e.chorro ?? 0) * Math.max(0, Math.sin(t * Math.PI * 2 * CHORRO_HZ));
  const resp = (e.respira ?? 0) * 0.06 * Math.sin(t * Math.PI * 2 * 0.45);
  const ancho = 1 + resp - 0.2 * golpe;
  escala["manto"] = [ancho, (1 - resp * 0.5 + 0.08 * golpe) * (1 - 0.25 * curva), ancho];
  giro["sifon"] = [e.brazos === "chorro" ? -0.5 : 0.1 * Math.sin(t * 0.5), 0, 0];
  for (const b of BRAZOS) {
    const fase = b.a * 1.7;
    // Base: el ángulo bajo la horizontal (BRAZO_REPOSO en reposo) y cuánto se enrosca cada segmento (+ hacia las ventosas).
    let base = 0;
    let enrosca = 0;
    let amp = 0.12;
    switch (e.brazos) {
      case "plegados":
        // Juntos hacia abajo, a lo largo del cuerpo (en el huevo).
        base = Math.PI / 2 - BRAZO_REPOSO + 0.06;
        enrosca = -0.06;
        amp = 0.03;
        break;
      case "chorro":
        // A chorro los brazos van detrás, juntos y estirados (el manto delante).
        base = Math.PI / 2 - BRAZO_REPOSO + 0.06 + 0.06 * (e.chorro ?? 0) - 0.08 * golpe;
        enrosca = -0.05;
        amp = 0.05;
        break;
      case "flotar":
        // Abiertos como un paraguas, la punta vuelta hacia arriba: nunca caídos.
        base = -0.35;
        enrosca = -0.13;
        amp = 0.14;
        break;
      case "dormir":
        // Recogidos bajo el cuerpo, enroscados hacia las ventosas.
        base = 0.35;
        enrosca = 0.32;
        amp = 0.03;
        break;
      case "trepar":
        // Abiertos casi en horizontal, agarrados (la punta enroscada).
        base = -0.75;
        enrosca = 0.12;
        amp = 0.06;
        break;
      case "gatear":
        base = -0.5;
        enrosca = 0.1;
        amp = 0.1;
        break;
    }
    // Al enroscarse (el volteo en el huevo) se recogen sobre la boca.
    base += curva * 0.45;
    enrosca += curva * 0.3;
    const trabaja = e.trabaja && b.id === "brazo-der-1";
    // Gatear: avanzan por parejas alternas (ondas que bajan por el brazo).
    const paso = e.brazos === "gatear" ? 0.35 * Math.sin(t * 1.6 + (b.n % 2) * Math.PI + (b.lado > 0 ? 0 : Math.PI / 2)) : 0;
    giro[b.id] = [0, 0.08 * onda * Math.sin(t * 0.6 + fase), 0];
    for (let j = 0; j < SEGMENTOS; j++) {
      const w = amp * onda * Math.sin(t * 1.3 - j * 0.7 + fase);
      const x = (j === 0 ? base + paso : enrosca) + w * (0.4 + j * 0.12) + (trabaja ? (j === 0 ? -0.9 : j > 5 ? 0.5 : -0.05) : 0);
      giro[`${b.id}-${j}`] = [x, 0.05 * onda * Math.sin(t * 0.9 + j + fase), 0];
    }
  }
  return { giro, escala, cuerpo: { y: 0, pitch: 0, roll: 0 } };
}

/** Mezcla dos poses (0 la primera … 1 la segunda): para pasar de una a otra sin saltos. */
export function mezclar(a: Pose, b: Pose, w: number): Pose {
  const giro: Record<string, V3> = {};
  const escala: Record<string, V3> = {};
  const mix = (x: Readonly<Record<string, V3>>, y: Readonly<Record<string, V3>>, out: Record<string, V3>, cero: number): void => {
    for (const id of new Set([...Object.keys(x), ...Object.keys(y)])) {
      const p = x[id] ?? [cero, cero, cero];
      const q = y[id] ?? [cero, cero, cero];
      out[id] = [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w, p[2] + (q[2] - p[2]) * w];
    }
  };
  mix(a.giro, b.giro, giro, 0);
  mix(a.escala, b.escala, escala, 1);
  return { giro, escala, cuerpo: w < 0.5 ? a.cuerpo : b.cuerpo };
}

/**
 * Dormido en el agua, flotando (el gigante del globo del santuario 1; T40, Berón 2026-12-09, D28: «dormido real,
 * enroscado»). Real: el pulpo dormido se enrosca, palidece y apenas se mueve salvo las puntas de los brazos (Medeiros et
 * al. 2021, iScience 24: 102223, en Octopus insularis; Meisel et al. 2011, Vie et Milieu 61: 185, en O. vulgaris). Aquí
 * los brazos salen hacia abajo bajo el cuerpo y se enroscan en espiral, cada tramo más que el anterior (la punta, la más
 * enrollada: casi una vuelta y media), con las ventosas hacia fuera (supuesto, por fotos); el manto, sobre ellos. Queda
 * en una bola de ~2,1 mantos de alto y 1,4 de ancho (data/globo.ts la pone en el centro de la esfera). La galería usa su propio enroscado, tumbado en la cueva
 * (conductas-poses.ts).
 */
export const DORMIDO = { base: 1, rizo: [-1.3, -1.4] as const } as const;
export function dormidoEnAgua(t: number): Pose {
  const p = posePulpo({ brazos: "dormir", t, respira: 0.4, onda: 0.2 });
  const giro: Record<string, V3> = { ...p.giro };
  for (const b of BRAZOS)
    for (let j = 0; j < SEGMENTOS; j++) {
      const k = (j - 1) / (SEGMENTOS - 2);
      // Solo las puntas se mueven un poco.
      const punta = j >= SEGMENTOS - 2 ? 0.02 * Math.sin(t * 0.9 + b.a * 3 + j) : 0;
      giro[`${b.id}-${j}`] = [j === 0 ? DORMIDO.base : DORMIDO.rizo[0] + (DORMIDO.rizo[1] - DORMIDO.rizo[0]) * k + punta, 0, 0];
    }
  return { ...p, giro };
}

/**
 * De nadar a chorro (`a`, los brazos colgando detrás) a dormido (`b`, `dormidoEnAgua`), sin barrer el agua de alrededor
 * (T40: en la esfera del globo, con los brazos aún en la boquilla, una mezcla directa los abría como un paraguas fuera
 * del agua): hasta 0,6 enrolla los brazos desde la punta, colgando (cada tramo a su turno, de la punta a la base); de 0,6
 * a 1 los recoge bajo el cuerpo y pasa todo lo demás (la base de los brazos, el manto). Al revés al despertar.
 */
export function enroscarse(a: Pose, b: Pose, w: number): Pose {
  const x = Math.max(0, Math.min(1, w));
  const rueda = Math.min(1, x / 0.6);
  const recoge = Math.max(0, (x - 0.6) / 0.4);
  const out = mezclar(a, b, recoge);
  const giro: Record<string, V3> = { ...out.giro };
  for (const br of BRAZOS)
    for (let j = 1; j < SEGMENTOS; j++) {
      const id = `${br.id}-${j}`;
      const f = Math.max(0, Math.min(1, rueda * (SEGMENTOS - 1) - (SEGMENTOS - 1 - j)));
      const p = a.giro[id] ?? [0, 0, 0];
      const q = b.giro[id] ?? [0, 0, 0];
      giro[id] = f >= 1 ? q : f <= 0 ? p : [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
    }
  return { ...out, giro };
}

/** Los gestos de la librería con su pose de pulpo (la galería y la prueba de rangos). */
export function gestoPulpo(g: GestoId, t: number): { pose: Pose; cuerpo: Pose["cuerpo"] } {
  switch (g) {
    case "nadar":
      return { pose: posePulpo({ brazos: "chorro", t, chorro: 1, respira: 1 }), cuerpo: { y: 0.6, pitch: Math.PI / 2, roll: 0 } };
    case "andar":
      return { pose: posePulpo({ brazos: "gatear", t, respira: 1 }), cuerpo: { y: 0.4, pitch: 0, roll: 0 } };
    case "comer": {
      const p = posePulpo({ brazos: "dormir", t, respira: 1, onda: 0.5 });
      return { pose: { ...p, giro: { ...p.giro, pico: [0.3 * Math.sin(t * Math.PI * 2 * 1.2), 0, 0] } }, cuerpo: { y: 0.4, pitch: 0, roll: 0 } };
    }
    case "alerta": {
      const p = posePulpo({ brazos: "trepar", t, respira: 1, onda: 0.3 });
      return { pose: { ...p, giro: { ...p.giro, sifon: [0, 0.6 * Math.sin(t), 0] } }, cuerpo: { y: 0.6, pitch: 0, roll: 0 } };
    }
    default:
      return { pose: posePulpo({ brazos: "flotar", t, respira: 1, onda: 0.6 }), cuerpo: { y: 0.8, pitch: 0, roll: 0 } };
  }
}

const med = (que: string, fuente: Medida["fuente"]): Medida => ({ que, fuente });

/** El adulto, para la galería y la prueba de la librería; las escenas usan `esqueletoPulpo(proporciones(dias))`. */
export const PULPO: Morfologia = {
  id: "pulpo",
  nombre: "Pulpo común (el gigante del globo)",
  latin: "Octopus vulgaris",
  // T64 (D66, Berón 2026-12-11: «el pulpo se moverá a sanctuary2 porque parece más representativo del agua»): maestro del 2.
  santuario: 2,
  donde: "la nave de agua (maestro)",
  plan: "cefalopodo",
  largo: dato(0.25, real(`${FAO}: largo del manto hasta ~25 cm, brazos hasta ~1 m`)),
  esqueleto: esqueletoPulpo(proporciones(DIAS.adulto)),
  paleta: { piel: 0x5fc2b8, ventosa: 0xd9f2ea, membrana: 0x4aa69e, ojo: 0xe6d27a, pupila: 0x0d0d10, pico: 0x2a2018 },
  movimiento: {
    gestos: ["nadar", "andar", "comer", "alerta", "calma"],
    pasoHz: dato(CHORRO_HZ, supuesto("nuestro: golpes de chorro por segundo, ralentizados para verse")),
    marcha: dato("nada a chorro, el manto delante y los brazos detrás, expulsando el agua por el sifón; o gatea sobre los brazos", real(`${W("Octopus")}`)),
    come: dato("sujeta la presa con las ventosas y la lleva a la boca, donde la parte con el pico (lo único duro de su cuerpo)", real(W("Octopus"))),
  },
  medidas: [
    med("al nacer los brazos son más cortos que el manto (un tercio: manto 2,08 mm, brazo 0,63 mm a los 5 días) y tienen 3 ventosas; a los 35 días, 0,4 del manto y 7 ventosas", real(FG)),
    med("la paralarva, de manto ancho y ojos saltones, se asienta a las 7–8 semanas con 7,5–11 mm de manto, los brazos algo más largos que el manto y 25–30 ventosas", real(NAT)),
    med("el adulto: manto hasta ~25 cm y brazos unas tres o cuatro veces más largos; membrana poco honda entre los brazos (aquí, un quinto del brazo)", real(FAO)),
    med("el huevo mide ~2,5 × 1 mm; el embrión se invierte dos veces (estadios VII y XIX) y nace al mes a 19 °C por la glándula de eclosión de la punta del manto, el manto primero", real(DER)),
    med("pupila horizontal; el pico es lo único duro: pasa por cualquier hueco mayor que él", real(W("Octopus"))),
    med("el manto crece un 20 % de recién nacido a adulto (ficción: el gigante del globo; en la realidad ~100 veces)", supuesto("nuestro: el gigante del globo crece sobre todo de brazos")),
  ],
};

function W(p: string): string {
  return `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
}

/** Para las pruebas: la lista de huesos por papel. */
export const contar = (hs: readonly Hueso[], rol: Hueso["rol"]): number => hs.filter((h) => h.rol === rol).length;
