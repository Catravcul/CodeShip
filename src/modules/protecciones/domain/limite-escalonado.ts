/**
 * EL LÍMITE ESCALONADO, COMÚN A TODOS LOS SANTUARIOS (O7b, Berón 2026-12-16: «cada sanctuary debe tener su protección
 * natural/artificial… van en escalada»; y que los sistemas sean compartidos entre niveles): nació como los límites del
 * fondo de la fosa (abajo) y hoy es el de cada protección (`protecciones/data/protecciones.ts`): el fondo del 2, el
 * hielo y la sabana del 1, el reino y la isla del 3. Un anillo (o, con `forma` > 2, un cuadrado de esquinas redondas,
 * para las áreas cuadradas como la sabana) de agua o aire tranquilo, una banda de aviso que mece y empuja suave, y una
 * banda que empuja cada vez más hasta devolver; arriba, opcional (`techoCalma` = Infinity: sin techo).
 *
 * LOS LÍMITES NATURALES DEL FONDO DE LA FOSA (Berón 2026-12-16 13:31: «en el fondo marino veo que hay una limitación
 * de hasta donde se puede llegar pero rompe el diseño, se ve irreal… utilizar las olas submarinas que dijimos o
 * torbellinos y otros fenómenos naturales exagerados para que hagan de verdaderos limitantes de hasta donde se puede
 * ir»). Ni pared invisible ni corte seco: en el borde del sitio, un anillo de torbellinos cuya corriente la devuelve
 * hacia dentro (y la arrastra de lado, como un remolino), y arriba la gran ola interna que la baja. La corriente empieza
 * en cero y crece con el cuadrado de lo que se ha entrado en la banda, hasta un tope mayor que cualquier marcha: quien
 * nada a v se para donde la corriente vale v (más deprisa, más adentro), sin chocar. Puro: el empuje en (x, y, z).
 *
 * Los fenómenos (remolinos que llegan al fondo, tormentas bentónicas, olas internas gigantes) son reales; su fuerza y
 * su forma de anillo, ficción (data/limites-fondo.ts, con sus fuentes).
 *
 * O7 (Berón 2026-12-16 17:37: «van en escalada de modo que alguien que se acerque va sintiendo el movimiento y evita
 * acercarse más de ese modo ningún animal es afectado, estás corrientes son artificiales y sirven como protección del
 * sanctuary»): es **la protección del santuario 2**, una corriente artificial, y va en escalada: antes de los torbellinos,
 * una banda de aviso donde el agua empieza a mecerla y a empujarla suave (menos que su paso más lento: se puede seguir);
 * luego los torbellinos, que empujan cada vez más hasta devolverla. Ningún animal entra en ella (data/limites-fondo.test.ts).
 */

export interface LimiteNatural {
  /** El centro del sitio (m de la escena). */
  readonly centro: { readonly x: number; readonly z: number };
  /** Hasta aquí, agua tranquila (m desde el centro, en el plano). */
  readonly radioCalma: number;
  /** O7: la banda de aviso, tras la calma (de lado y arriba): el agua la mece y la empuja suave (m). */
  readonly bandaAviso: number;
  /** O7: lo que empuja al acabar la banda de aviso (m/s): menos que el paso más lento, para que se note sin parar. */
  readonly empujeAvisoMs: number;
  /** La banda de los torbellinos: de la calma al tope (m). */
  readonly bandaLateral: number;
  /** Por debajo, agua tranquila (m sobre el eje de la fosa). */
  readonly techoCalma: number;
  /** La banda de la gran ola interna (m). */
  readonly bandaTecho: number;
  /** La corriente en el tope (m/s): mayor que cualquier marcha. */
  readonly empujeTopeMs: number;
  /** Lo que arrastra de lado, por cada m/s que devuelve (el giro del remolino). */
  readonly giro: number;
  /** Los torbellinos que se ven: uno cada `pasoTorbellino` m del anillo, de `anchoTorbellino` m de radio. */
  readonly pasoTorbellino: number;
  readonly anchoTorbellino: number;
  /**
   * O7b: la forma del anillo en planta, el exponente de su norma (2, o sin poner: un círculo; 4–8, un cuadrado de
   * esquinas redondas, para que quepan las esquinas de un área cuadrada).
   */
  readonly forma?: number;
}

export interface V3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/**
 * O7b: lo lejos del centro en planta según la forma del anillo (la norma p de (dx, dz)) y hacia fuera (la normal de su
 * contorno ahí, unitaria). Con p = 2, la distancia de siempre y la dirección radial.
 */
export function radial(L: LimiteNatural, x: number, z: number): { r: number; ux: number; uz: number } {
  const dx = x - L.centro.x;
  const dz = z - L.centro.z;
  const p = L.forma ?? 2;
  if (p === 2) {
    const r = Math.hypot(dx, dz);
    return r > 0 ? { r, ux: dx / r, uz: dz / r } : { r: 0, ux: 0, uz: 0 };
  }
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const m = Math.max(ax, az);
  if (m === 0) return { r: 0, ux: 0, uz: 0 };
  // Scaled by the larger side so the powers neither overflow nor vanish.
  const r = m * ((ax / m) ** p + (az / m) ** p) ** (1 / p);
  const gx = Math.sign(dx) * (ax / m) ** (p - 1);
  const gz = Math.sign(dz) * (az / m) ** (p - 1);
  const g = Math.hypot(gx, gz);
  return { r, ux: gx / g, uz: gz / g };
}

/** O7b: el punto del contorno de «radio» R en la dirección del ángulo a (con p = 2, el círculo). */
function enContorno(L: LimiteNatural, R: number, a: number): { x: number; z: number } {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const p = L.forma ?? 2;
  const n = p === 2 ? 1 : (Math.abs(c) ** p + Math.abs(s) ** p) ** (1 / p);
  return { x: L.centro.x + (R * c) / n, z: L.centro.z + (R * s) / n };
}

/** Donde empiezan los torbellinos (de lado) y la gran ola (arriba): pasada la banda de aviso. */
export const radioTorbellinos = (L: LimiteNatural): number => L.radioCalma + L.bandaAviso;
export const techoOla = (L: LimiteNatural): number => L.techoCalma + L.bandaAviso;
export const radioTope = (L: LimiteNatural): number => radioTorbellinos(L) + L.bandaLateral;
export const techoTope = (L: LimiteNatural): number => techoOla(L) + L.bandaTecho;

interface Entrado {
  /** Cuánto se ha entrado en la banda de aviso (0–1) y en la de los torbellinos o la ola (0–1), de lado y arriba. */
  readonly avisoLado: number;
  readonly lado: number;
  readonly avisoTecho: number;
  readonly techo: number;
  readonly r: number;
}

function entrado(L: LimiteNatural, x: number, y: number, z: number): Entrado {
  const { r } = radial(L, x, z);
  const av = Math.max(1e-9, L.bandaAviso);
  return {
    avisoLado: clamp01((r - L.radioCalma) / av),
    lado: clamp01((r - radioTorbellinos(L)) / L.bandaLateral),
    avisoTecho: clamp01((y - L.techoCalma) / av),
    techo: clamp01((y - techoOla(L)) / L.bandaTecho),
    r,
  };
}

/**
 * O17 (Berón 2026-12-16 21:41: «mientras más cerca del límite más fuerte el empuje, de modo que no importa qué tan rápido
 * vaya el personaje nunca pueda llegar a los límites»): en la banda la corriente crece sin tope, b²/(1 − b): vale
 * `empujeTopeMs` a `B_TOPE` de la banda (90 %) y se hace infinita en su final, así que a cualquier marcha (también la
 * más rápida del juego con Impulso, o una que no exista aún) se para antes del límite (`alcanceBorde`).
 */
export const B_TOPE = 0.9;
const K_ASINTOTA = (1 - B_TOPE) / (B_TOPE * B_TOPE);
/** Finita en el mismo final (~120 veces `empujeTopeMs`): sin infinitos en las cuentas; tras `radioNunca` no se pasa. */
const B_MAX = 0.999;
const asintota = (b: number): number => {
  const c = Math.min(b, B_MAX);
  return (K_ASINTOTA * c * c) / (1 - c);
};
/** Lo que se ha entrado en la banda para que `asintota` valga `c` (la raíz de b² + k·b − k = 0, k = c / K): siempre < 1. */
const enAsintota = (c: number): number => {
  const k = c / K_ASINTOTA;
  return k <= 0 ? 0 : Math.min(B_MAX, (2 * k) / (k + Math.sqrt(k * k + 4 * k)));
};

/** La corriente en una banda: suave y creciente en el aviso, luego sin tope (O17: sin saltos y nunca se llega al final). */
const fuerza = (L: LimiteNatural, aviso: number, banda: number): number => L.empujeAvisoMs * aviso * aviso + (L.empujeTopeMs - L.empujeAvisoMs) * asintota(banda);

/** Lo fuerte que es el borde aquí (0 tranquilo, 1 en el tope; el aviso y la banda, seguidos): para dibujarlo y avisar. */
export function intensidadBorde(L: LimiteNatural, x: number, y: number, z: number): number {
  const { r } = radial(L, x, z);
  const lado = clamp01((r - L.radioCalma) / (L.bandaAviso + L.bandaLateral));
  const techo = clamp01((y - L.techoCalma) / (L.bandaAviso + L.bandaTecho));
  return Math.max(lado, techo);
}

/** O7: la escalada del borde: 0 calma, 1 se nota (el aviso: la mece), 2 empuja (los torbellinos), 3 la devuelve. */
export type NivelBorde = 0 | 1 | 2 | 3;
export function nivelBorde(L: LimiteNatural, x: number, y: number, z: number): NivelBorde {
  const e = entrado(L, x, y, z);
  const banda = Math.max(e.lado, e.techo);
  if (banda >= 0.3) return 3;
  if (banda > 0) return 2;
  return e.avisoLado > 0 || e.avisoTecho > 0 ? 1 : 0;
}

/**
 * O7: lo que la mece la corriente (0–1): crece desde el borde de la calma (hasta 0,35 al acabar el aviso) y sigue
 * creciendo en los torbellinos (hasta 1 en el tope). La escena lo convierte en vaivén de la cámara y de ella.
 */
export function mecerBorde(L: LimiteNatural, x: number, y: number, z: number): number {
  const e = entrado(L, x, y, z);
  const una = (aviso: number, banda: number): number => (banda > 0 ? 0.35 + 0.65 * Math.sqrt(banda) : 0.35 * aviso);
  return Math.max(una(e.avisoLado, e.lado), una(e.avisoTecho, e.techo));
}

/** La corriente del borde en (x, y, z), m/s: hacia dentro y de lado (los torbellinos) y hacia abajo (la ola). */
export function empujeBorde(L: LimiteNatural, x: number, y: number, z: number): V3 {
  const e = entrado(L, x, y, z);
  const vy = e.avisoTecho > 0 ? -fuerza(L, e.avisoTecho, e.techo) : 0;
  if (e.avisoLado <= 0 || e.r <= 0) return { x: 0, y: vy, z: 0 };
  const v = fuerza(L, e.avisoLado, e.lado);
  const { ux, uz } = radial(L, x, z);
  // Inward, and sideways (anticlockwise seen from above) by `giro`.
  return { x: -ux * v - uz * v * L.giro, y: vy, z: -uz * v + ux * v * L.giro };
}

/** Hasta dónde llega quien nada a `v` m/s: donde la corriente hacia dentro (o hacia abajo) vale `v`. */
export function alcanceBorde(L: LimiteNatural, v: number): { radio: number; techo: number } {
  if (v <= L.empujeAvisoMs) {
    const a = Math.sqrt(clamp01(v / Math.max(1e-9, L.empujeAvisoMs)));
    return { radio: L.radioCalma + a * L.bandaAviso, techo: L.techoCalma + a * L.bandaAviso };
  }
  const k = enAsintota((v - L.empujeAvisoMs) / (L.empujeTopeMs - L.empujeAvisoMs));
  return { radio: radioTorbellinos(L) + k * L.bandaLateral, techo: techoOla(L) + k * L.bandaTecho };
}

/**
 * Lo más lejos que se deja estar, por si un fotograma muy largo la sacara de la banda (O17: a él no se llega a ninguna
 * marcha; queda dentro del límite, a 2 % de la banda).
 */
export const radioNunca = (L: LimiteNatural): number => radioTorbellinos(L) + 0.98 * L.bandaLateral;

/** El tope, por si acaso (a él no se llega: la corriente crece sin límite antes). */
export function dentroDelTope(L: LimiteNatural, x: number, y: number, z: number): V3 {
  const R = radioNunca(L);
  const dx = x - L.centro.x;
  const dz = z - L.centro.z;
  const { r } = radial(L, x, z);
  const k = r > R ? R / r : 1;
  return { x: L.centro.x + dx * k, y: Math.min(techoOla(L) + 0.98 * L.bandaTecho, y), z: L.centro.z + dz * k };
}

export interface Torbellino {
  readonly x: number;
  readonly z: number;
  /** Su radio (m) y hacia dónde gira (1 como las agujas del reloj vistas desde arriba, −1 al revés). */
  readonly r: number;
  readonly sentido: 1 | -1;
  /** Un número suyo, siempre el mismo (para sembrar sus partículas). */
  readonly id: number;
  /** O7: su fuerza (0–1): los del aviso, pequeños y lentos; los de la banda, cada vez más. */
  readonly fuerza: number;
}

/**
 * Los torbellinos que se ven cerca de (x, z): tres anillos de columnas (O7, en escalada): uno de remolinos pequeños en
 * medio del aviso, otro al empezar la banda (a donde llega quien nada despacio) y otro más adentro, cada uno a medio paso
 * del anterior y girando al revés que él.
 */
export function torbellinosCerca(L: LimiteNatural, x: number, z: number, radio: number): Torbellino[] {
  const out: Torbellino[] = [];
  const R0 = radioTorbellinos(L);
  const anillos = [L.radioCalma + 0.5 * L.bandaAviso, R0 + 0.1 * L.bandaLateral, R0 + 0.4 * L.bandaLateral];
  const fuerzas = [0.25, 0.6, 1];
  const r0 = radial(L, x, z).r;
  const a0 = Math.atan2(z - L.centro.z, x - L.centro.x);
  anillos.forEach((R, k) => {
    if (Math.abs(r0 - R) > radio) return;
    const n = Math.max(6, Math.round((2 * Math.PI * R) / L.pasoTorbellino));
    const paso = (2 * Math.PI) / n;
    const media = (k % 2) * 0.5;
    const i0 = Math.round(a0 / paso - media);
    const span = Math.ceil(radio / (R * paso)) + 1;
    for (let i = i0 - span; i <= i0 + span; i++) {
      const a = (i + media) * paso;
      const t = enContorno(L, R, a);
      if (Math.hypot(t.x - x, t.z - z) > radio) continue;
      const id = (((i % n) + n) % n) * 3 + k;
      const f = fuerzas[k]!;
      out.push({ ...t, r: L.anchoTorbellino * (0.5 + 0.5 * f) * (0.8 + 0.4 * ((id * 0.618034) % 1)), sentido: k % 2 === 0 ? 1 : -1, id, fuerza: f });
    }
  });
  return out;
}
