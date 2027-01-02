/**
 * EL RELIEVE HORNEADO de la sabana: `altura(x, z)` (relieve.ts) evaluada una vez (tools/sabana/hornear.ts) y guardada en
 * rejilla, porque evaluarla en el móvil al cargar tardaría demasiado. Es lo que el juego dibuja Y lo que se pisa: la misma
 * rejilla, con la misma interpolación, en la CPU (aquí) y en la tarjeta gráfica (adapters/three/sabana-terreno.ts).
 *
 * - `alt`: el mapa (± `medio`) cada `medio·2/(n−1)` m. Cerca del borde se funde con `lejos`, para que casen.
 * - `lejos`: ± `medioLejos` cada 62,5 m: el horizonte que se ve y no se pisa.
 * - `masc`: lo que cubre el suelo (humedad, dosel, desnudo, roca: relieve.ts `mascaras`), 4 bytes por punto.
 *
 * Las alturas van en enteros de `cuanto` m sobre `base`. Puro: codifica y descodifica bytes; quien comprime es el que llama.
 */
export interface Horneado {
  readonly n: number;
  readonly medio: number;
  readonly cuanto: number;
  readonly base: number;
  readonly alt: Uint16Array;
  readonly nLejos: number;
  readonly medioLejos: number;
  readonly lejos: Uint16Array;
  readonly nMasc: number;
  readonly masc: Uint8Array;
}

const MAGIA = 0x52424153; // «SABR»
/** Raised with each new bake: a browser that keeps the old file fetches it again. 2: the Comandante's lake. */
const VERSION = 2;

/** The fine grid gives way to the far one between these distances from the middle (the larger of |x| and |z|), m. */
export const FUNDE = { desde: 3800, hasta: 3990 } as const;

function predecir(v: Uint16Array, n: number): Uint8Array {
  const out = new Uint8Array(n * n * 2);
  const alto = n * n;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const p = i > 0 && j > 0 ? v[k - 1]! + v[k - n]! - v[k - n - 1]! : i > 0 ? v[k - 1]! : j > 0 ? v[k - n]! : 0;
      const r = ((v[k]! - p) << 16) >> 16;
      const zz = ((r << 1) ^ (r >> 15)) & 0xffff;
      out[k] = zz & 255;
      out[alto + k] = zz >> 8;
    }
  return out;
}
function deshacer(b: Uint8Array, n: number): Uint16Array {
  const v = new Uint16Array(n * n);
  const alto = n * n;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const zz = b[k]! | (b[alto + k]! << 8);
      const r = (zz >>> 1) ^ -(zz & 1);
      const p = i > 0 && j > 0 ? v[k - 1]! + v[k - n]! - v[k - n - 1]! : i > 0 ? v[k - 1]! : j > 0 ? v[k - n]! : 0;
      v[k] = (p + r) & 0xffff;
    }
  return v;
}

export function codificarHorneado(h: Horneado): Uint8Array {
  const cab = new TextEncoder().encode(JSON.stringify({ n: h.n, medio: h.medio, cuanto: h.cuanto, base: h.base, nLejos: h.nLejos, medioLejos: h.medioLejos, nMasc: h.nMasc }));
  const relleno = (4 - (cab.length % 4)) % 4;
  const a = predecir(h.alt, h.n);
  const l = predecir(h.lejos, h.nLejos);
  // The masks: each channel apart, each point as its difference from the one to its left.
  const nm = h.nMasc;
  const m = new Uint8Array(nm * nm * 4);
  for (let c = 0; c < 4; c++)
    for (let j = 0; j < nm; j++)
      for (let i = 0; i < nm; i++) {
        const k = j * nm + i;
        m[c * nm * nm + k] = (h.masc[k * 4 + c]! - (i > 0 ? h.masc[(k - 1) * 4 + c]! : 0)) & 255;
      }
  const out = new Uint8Array(12 + cab.length + relleno + a.length + l.length + m.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, MAGIA, true);
  dv.setUint32(4, VERSION, true);
  dv.setUint32(8, cab.length, true);
  out.set(cab, 12);
  let o = 12 + cab.length + relleno;
  out.set(a, o);
  o += a.length;
  out.set(l, o);
  o += l.length;
  out.set(m, o);
  return out;
}

export function leerHorneado(buf: ArrayBuffer): Horneado {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== MAGIA || dv.getUint32(4, true) !== VERSION) throw new Error("sabana: el relieve horneado no es de esta versión");
  const largo = dv.getUint32(8, true);
  const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, largo))) as { n: number; medio: number; cuanto: number; base: number; nLejos: number; medioLejos: number; nMasc: number };
  let o = 12 + largo + ((4 - (largo % 4)) % 4);
  const alt = deshacer(new Uint8Array(buf, o, cab.n * cab.n * 2), cab.n);
  o += cab.n * cab.n * 2;
  const lejos = deshacer(new Uint8Array(buf, o, cab.nLejos * cab.nLejos * 2), cab.nLejos);
  o += cab.nLejos * cab.nLejos * 2;
  const nm = cab.nMasc;
  const cruda = new Uint8Array(buf, o, nm * nm * 4);
  const masc = new Uint8Array(nm * nm * 4);
  for (let c = 0; c < 4; c++)
    for (let j = 0; j < nm; j++) {
      let v = 0;
      for (let i = 0; i < nm; i++) {
        const k = j * nm + i;
        v = (v + cruda[c * nm * nm + k]!) & 255;
        masc[k * 4 + c] = v;
      }
    }
  return { ...cab, alt, lejos, masc };
}

function bilineal(v: Uint16Array, n: number, medio: number, x: number, z: number): number {
  const paso = (2 * medio) / (n - 1);
  let fx = (x + medio) / paso;
  let fz = (z + medio) / paso;
  fx = fx < 0 ? 0 : fx > n - 1 ? n - 1 : fx;
  fz = fz < 0 ? 0 : fz > n - 1 ? n - 1 : fz;
  let i = Math.floor(fx);
  let j = Math.floor(fz);
  if (i > n - 2) i = n - 2;
  if (j > n - 2) j = n - 2;
  const u = fx - i;
  const w = fz - j;
  const k = j * n + i;
  const a = v[k]!;
  const b = v[k + 1]!;
  const c = v[k + n]!;
  const d = v[k + n + 1]!;
  return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
}

/** The ground's height at a point, m: the fine grid on the map, the far one off it (held at its edge beyond). */
export function alturaEn(h: Horneado, x: number, z: number): number {
  const dentro = x > -h.medio && x < h.medio && z > -h.medio && z < h.medio;
  return h.base + h.cuanto * (dentro ? bilineal(h.alt, h.n, h.medio, x, z) : bilineal(h.lejos, h.nLejos, h.medioLejos, x, z));
}

/** The ground's slope at a point (rise over run), from the grid about it. */
export function pendienteEn(h: Horneado, x: number, z: number, d = 4): number {
  return Math.hypot(alturaEn(h, x + d, z) - alturaEn(h, x - d, z), alturaEn(h, x, z + d) - alturaEn(h, x, z - d)) / (2 * d);
}

export const CANAL = { humedad: 0, dosel: 1, desnudo: 2, roca: 3 } as const;
/** A mask at a point, 0 … 1 (off the map: its edge). */
export function mascaraEn(h: Horneado, x: number, z: number, canal: 0 | 1 | 2 | 3): number {
  const n = h.nMasc;
  const paso = (2 * h.medio) / (n - 1);
  let fx = (x + h.medio) / paso;
  let fz = (z + h.medio) / paso;
  fx = fx < 0 ? 0 : fx > n - 1 ? n - 1 : fx;
  fz = fz < 0 ? 0 : fz > n - 1 ? n - 1 : fz;
  let i = Math.floor(fx);
  let j = Math.floor(fz);
  if (i > n - 2) i = n - 2;
  if (j > n - 2) j = n - 2;
  const u = fx - i;
  const w = fz - j;
  const k = (j * n + i) * 4 + canal;
  const a = h.masc[k]!;
  const b = h.masc[k + 4]!;
  const c = h.masc[k + n * 4]!;
  const d = h.masc[k + n * 4 + 4]!;
  return (a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w) / 255;
}

/**
 * Bakes a height function: the fine grid on the map, melted into the far grid near its edge, so that both agree there.
 * `masc(x, z, h, pendiente, out)` fills the four masks of a point.
 */
export function hornear(
  altura: (x: number, z: number) => number,
  masc: (x: number, z: number, h: number, pend: number, out: [number, number, number, number]) => void,
  o: { readonly n: number; readonly medio: number; readonly nLejos: number; readonly medioLejos: number; readonly nMasc: number; readonly cuanto: number; readonly base: number },
): Horneado {
  const q = (h: number): number => Math.max(0, Math.min(65535, Math.round((h - o.base) / o.cuanto)));
  const lejos = new Uint16Array(o.nLejos * o.nLejos);
  const pl = (2 * o.medioLejos) / (o.nLejos - 1);
  for (let j = 0; j < o.nLejos; j++) for (let i = 0; i < o.nLejos; i++) lejos[j * o.nLejos + i] = q(altura(-o.medioLejos + i * pl, -o.medioLejos + j * pl));
  const alt = new Uint16Array(o.n * o.n);
  const p = (2 * o.medio) / (o.n - 1);
  for (let j = 0; j < o.n; j++)
    for (let i = 0; i < o.n; i++) {
      const x = -o.medio + i * p;
      const z = -o.medio + j * p;
      const borde = Math.max(Math.abs(x), Math.abs(z));
      const t = borde <= FUNDE.desde ? 0 : borde >= FUNDE.hasta ? 1 : ((borde - FUNDE.desde) / (FUNDE.hasta - FUNDE.desde)) ** 2 * (3 - (2 * (borde - FUNDE.desde)) / (FUNDE.hasta - FUNDE.desde));
      const fino = t < 1 ? q(altura(x, z)) : 0;
      alt[j * o.n + i] = t > 0 ? Math.round(fino + (bilineal(lejos, o.nLejos, o.medioLejos, x, z) - fino) * t) : fino;
    }
  const nm = o.nMasc;
  const m = new Uint8Array(nm * nm * 4);
  const pm = (2 * o.medio) / (nm - 1);
  const h0: Horneado = { ...o, alt, lejos, masc: m };
  const out: [number, number, number, number] = [0, 0, 0, 0];
  for (let j = 0; j < nm; j++)
    for (let i = 0; i < nm; i++) {
      const x = -o.medio + i * pm;
      const z = -o.medio + j * pm;
      masc(x, z, alturaEn(h0, x, z), pendienteEn(h0, x, z, pm), out);
      for (let c = 0; c < 4; c++) m[(j * nm + i) * 4 + c] = Math.max(0, Math.min(255, Math.round(out[c]! * 255)));
    }
  return h0;
}
