import { hash01 } from "@modules/fauna/domain/roam";
import { morfologia } from "@modules/fauna/data/morfologia";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import { bloquesMundo, marcos } from "@modules/fauna/data/morfologia/insecto-humano";
import { CASAS_HADAL, FIJOS_HADAL, FOSA, LIBRES_FONDO, XENOFIOFOROS, largoDibujoHadal, type CasaHadal, type SitioFondo } from "../data/fondo-hadal";
import { TURISMO, ocupado } from "@modules/transporte/data/santuarios";
import { sueloFondo, tipoTerreno } from "../domain/terreno-fosa";

/**
 * K10 (Berón 2026-12-16: «más riqueza de flora y fauna de lo normal»; data/fondo-hadal.ts `CASAS_HADAL`, `FIJOS_HADAL`):
 * dónde vive cada animal del fondo de la fosa. Los que se mueven, repartidos por sus casas (los sitios del Mapa y la
 * compuerta, por donde sale ella); el bosque fijo, cada uno sobre su suelo (las esponjas, los lirios y las plumas de mar
 * en el sedimento de la llanura; los corales en la roca). Puro y siempre igual (la escena y las pruebas ven lo mismo).
 */

/** El orden de las casas (para sembrar distinto en cada una). */
const ORDEN_CASAS = Object.keys(CASAS_HADAL) as CasaHadal[];

/** (Nor on the terminal and its stops: transporte/data/santuarios.ts.) */
const libre = (x: number, z: number, margen = 0): boolean => !ocupado(TURISMO.fondo, x, z, margen) && LIBRES_FONDO.every((l) => Math.hypot(x - l.x, z - l.z) >= l.r + margen);

/** Un punto de la casa `c` para el `i`-ésimo (sembrado), fuera de lo que se deja libre. */
export function puntoEnCasa(c: CasaHadal, s: number): { x: number; z: number } {
  const k = CASAS_HADAL[c];
  for (let t = 0; t < 40; t++) {
    const a = 2 * Math.PI * hash01(s + t * 7919, 3);
    const rho = k.r * Math.sqrt(hash01(s + t * 7919, 6));
    const x = k.x + Math.sin(a) * rho;
    const z = k.z + Math.cos(a) * rho;
    if (libre(x, z, 0.5)) return { x, z };
  }
  return { x: k.x + k.r, z: k.z };
}

/**
 * Lo que toca el suelo de una especie (Berón 2026-12-16: «que la flora y fauna se encuentre sobre» el suelo, ni flotando
 * ni enterrada): en su pose de calma, lo más bajo de su figura (`pie`, en largos de su cuerpo: negativo si baja del
 * origen) y lo que se aparta del origen en planta lo que está a ras (`huella`, en largos: su base o su vientre).
 */
export function apoyoDe(id: string): { readonly pie: number; readonly huella: number } {
  const hit = APOYOS.get(id);
  if (hit) return hit;
  const m = morfologia(id);
  let out = { pie: 0, huella: 0 };
  if (m) {
    const p = pose(m, "calma", 0.7);
    const es = bloquesMundo(m.esqueleto, marcos(m.esqueleto, p.giro, p.cuerpo), p.escala).flatMap((b) => b.esquinas);
    const pie = Math.min(...es.map((e) => e[1]));
    const huella = Math.max(...es.filter((e) => e[1] < pie + 0.02).map((e) => Math.hypot(e[0], e[2])));
    out = { pie, huella };
  }
  APOYOS.set(id, out);
  return out;
}
const APOYOS = new Map<string, { pie: number; huella: number }>();

/**
 * Asienta en el suelo (domain/terreno-fosa.ts `sueloFondo`: el terreno, el volcán y la compuerta) algo cuya base mide
 * `huella` m de radio: a la altura de lo más bajo bajo su base, así ningún lado queda en el aire (el lado de arriba de
 * una pendiente queda clavado, como una raíz).
 */
export function asentar(x: number, z: number, huella: number): number {
  let y = sueloFondo(x, z);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    y = Math.min(y, sueloFondo(x + Math.cos(a) * huella, z + Math.sin(a) * huella));
  }
  return y;
}

export interface FijoColocado {
  readonly id: string;
  readonly casa: CasaHadal;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  /** Su talla (1–1,4 del adulto dibujado al doble: no todos iguales, ninguno por debajo del doble; reglas.md §6.3). */
  readonly talla: number;
}

/** El bosque fijo del fondo: cada especie, cuantos dice `FIJOS_HADAL[].n` en cada casa, sobre su suelo. */
export function colocarFijosHadal(): FijoColocado[] {
  const out: FijoColocado[] = [];
  FIJOS_HADAL.forEach((f, fi) => {
    for (const [casa, n] of Object.entries(f.n) as [CasaHadal, number][]) {
      const k = CASAS_HADAL[casa];
      // Las chimeneas y el volcán son roca (y alrededor, sedimento): ahí vale cualquier suelo.
      const cualquiera = casa === "chimeneas" || casa === "volcan";
      let puestos = 0;
      for (let i = 0; puestos < n && i < 4000; i++) {
        const s = fi * 100003 + i * 31 + ORDEN_CASAS.indexOf(casa) * 7907;
        const a = 2 * Math.PI * hash01(s, 11);
        const rho = k.r * Math.sqrt(hash01(s, 12));
        const x = k.x + Math.sin(a) * rho;
        const z = k.z + Math.cos(a) * rho;
        if (!libre(x, z, 0.5)) continue;
        const t = tipoTerreno(x, z);
        if (f.suelo === "sedimento" && t !== "llanura") continue;
        if (f.suelo === "roca" && !cualquiera && t === "llanura") continue;
        const talla = 1 + 0.4 * hash01(s, 14);
        const L = largoDibujoHadal(f.id) * talla;
        const a0 = apoyoDe(f.id);
        // Its lowest point on the lowest ground under its base (Berón 2026-12-16: nothing floating, nothing buried).
        out.push({ id: f.id, casa, x, y: asentar(x, z, a0.huella * L) - a0.pie * L, z, yaw: 2 * Math.PI * hash01(s, 13), talla });
        puestos++;
      }
    }
  });
  return out;
}

export interface XenoColocado {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Su ancho dibujado (m): al doble de su tamaño real o más (reglas.md §6.3, la flora). */
  readonly tam: number;
  readonly yaw: number;
}

/**
 * Los xenofióforos (la flora del fondo, J1): bultos en el sedimento alrededor de la compuerta, a la luz de sus lámparas;
 * ninguno en la losa, las hojas, la carroña, el módulo de cebo ni el submarino. Cada uno, una cúpula con la base en el
 * suelo (`y`: lo más bajo bajo ella), al doble de su tamaño real o más.
 */
export function colocarXenofioforos(): XenoColocado[] {
  const out: XenoColocado[] = [];
  const base = largoDibujoHadal("xenofioforos");
  for (let i = 0; i < XENOFIOFOROS.n; i++) {
    const a = i * 2.399963;
    const r = FOSA.compuerta.r + 5 + 40 * Math.sqrt((i * 0.618034) % 1);
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r * 0.8;
    const tam = base * (1 + 0.35 * ((i * 0.5698403) % 1));
    if (!libre(x, z, tam)) continue;
    out.push({ x, y: asentar(x, z, tam / 2), z, tam, yaw: i * 0.7 });
  }
  return out;
}

/** Donde aparece ella al salir a nado (src/fondo-hadal.ts): sobre la compuerta, 6 m delante de su boca. */
export const llegadaFondo = (): { x: number; z: number } => ({ x: FOSA.compuerta.x, z: FOSA.compuerta.z + 6 });

/**
 * O5: donde la deja el «Ir» del Mapa yendo a un sitio desde la compuerta: en línea recta hacia él, al llegar a su borde
 * (src/fondo-hadal.ts se para a `r + 4` m de su centro). Para la guarda de la fauna a la vista en cada sitio.
 */
export function llegadaSitio(s: Pick<SitioFondo, "x" | "z" | "r">, desde: { x: number; z: number } = llegadaFondo()): { x: number; z: number } {
  const dx = s.x - desde.x;
  const dz = s.z - desde.z;
  const d = Math.hypot(dx, dz);
  const para = s.r + 4;
  if (d <= para) return { ...desde };
  return { x: s.x - (dx / d) * para, z: s.z - (dz / d) * para };
}
