import { ruido } from "@modules/oasis/domain/caverna";
import { FLORA_PREHISTORICA, FUERA_PREHISTORICO } from "@modules/aerial-sanctuary/data/prehistorico";
import { LAGUNA } from "../data/nubes-abierto";
import { agua, altura, hacia, mezcla, orilla } from "./terreno";

/**
 * QUÉ CRECE Y QUÉ HAY SUELTO EN EL TERRITORIO (docs/design/nubes-abierto.md): una lista determinista de la que salen el dibujo
 * y los troncos que paran el paso. Las cuatro grandes son plantas del Carbonífero (`ES`); lo demás, solo
 * portes (helecho arbóreo, torre, cola de caballo, piña, brote…), los que dibuja la lámina «Santuario de las nubes».
 */
export type Porte = "helecho" | "escama" | "torre" | "cola" | "calamites" | "pina" | "brote" | "flor" | "mata" | "roca" | "cristal" | "loto";
export interface Planta {
  readonly porte: Porte;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Its height, m (a lily: its leaf's width). */
  readonly t: number;
  /** 0–1, its own, for its turn and its tint. */
  readonly k: number;
}
/** A planted one of any place, whatever it calls its kinds. */
export type Plantada = Omit<Planta, "porte"> & { readonly porte: string };
/** Which plant of the Carboniferous each kind is (Berón 2027-01-01: the flora, twice its size too, prehistorico.ts). */
export const ES: Readonly<Partial<Record<Porte, string>>> = { helecho: "psaronius", escama: "lepidodendron", torre: "sigillaria", calamites: "calamites" };
/** How high a grown one stands here, m: twice the real one. */
export const adulta = (p: Porte): number => FUERA_PREHISTORICO * FLORA_PREHISTORICA.find((f) => f.id === ES[p])!.alto.valor;
const [HELECHO, ESCAMA, TORRE, CALAMITES] = [adulta("helecho"), adulta("escama"), adulta("torre"), adulta("calamites")];
const azar = (i: number, j: number, s: number): number => {
  const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** The points of a loose grid of `paso` m. */
function* sueltos(paso: number, semilla: number): Generator<{ x: number; z: number; k: number; q: number }> {
  const n = Math.ceil(1050 / paso);
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const x = (i + 0.9 * azar(i, j, semilla)) * paso;
      const z = (j + 0.9 * azar(i, j, semilla + 1)) * paso;
      if (hacia(x, z) < 0.985) yield { x, z, k: azar(i, j, semilla + 2), q: azar(i, j, semilla + 3) };
    }
}
const cuesta = (x: number, z: number, y: number): number => Math.max(Math.abs(altura(x + 3, z) - y), Math.abs(altura(x, z + 3) - y)) / 3;

export function plantado(): readonly Planta[] {
  const out: Planta[] = [];
  for (const { x, z, k, q } of sueltos(25, 1)) {
    const m = mezcla(x, z);
    const cerca = ruido(x / 75 + 40, z / 75);
    // Thick in the forest, loose along the water, few on the plateau and the ledges, hardly any on the meadow.
    const p = m.bosque * 0.94 + m.humedal * 1.2 * cerca + m.meseta * 0.16 * cerca + m.farallones * 0.3 * cerca + m.pradera * (cerca > 0.74 ? 0.35 : 0.025);
    if (q > p) continue;
    const y = altura(x, z);
    if (agua(x, z, y) !== undefined || orilla(x, z) < 1.05 || cuesta(x, z, y) > 0.55) continue;
    const t = azar(x, z, 9);
    if (m.bosque > 0.5) out.push(k > 0.94 ? { porte: "escama", x, y, z, t: ESCAMA * (0.85 + 0.25 * t), k } : { porte: "helecho", x, y, z, t: k < 0.45 ? HELECHO * (1.1 + 0.9 * t ** 1.6) : HELECHO * (0.5 + 0.6 * t), k });
    else if (m.humedal > 0.4 && k < 0.75) out.push({ porte: "torre", x, y, z, t: TORRE * (0.7 + 0.4 * t), k });
    else out.push({ porte: "helecho", x, y, z, t: 7 + 9 * t, k });
  }
  // The horsetails: thick along the water, their feet in it, and here and there in the wet of the forest.
  for (const { x, z, k, q } of sueltos(13, 70)) {
    const m = mezcla(x, z);
    const e = orilla(x, z);
    if (q > (e < 1.5 ? 0.34 : 0) * (m.humedal + 0.4 * m.bosque + 0.25) + (e < 3 ? 0.2 : 0.06) * m.humedal + m.bosque * 0.05) continue;
    const y = altura(x, z);
    const w = agua(x, z, y);
    if ((w !== undefined && w - y > 1.1) || cuesta(x, z, y) > 0.5) continue;
    out.push(k > 0.82 ? { porte: "calamites", x, y: y - 0.1, z, t: CALAMITES * (0.6 + 0.5 * azar(x, z, 8)), k: azar(x, z, 9) } : { porte: "cola", x, y: y - 0.1, z, t: 2.6 + 9 * k * k, k: azar(x, z, 9) });
  }
  // The cones of the meadow, in companies; and the rolled-up fronds of the forest.
  for (const { x, z, k, q } of sueltos(17, 90)) {
    const m = mezcla(x, z);
    const junta = ruido(x / 46 + 12, z / 46) > 0.56;
    if (q > (m.pradera * 0.5 + m.meseta * 0.25) * (junta ? 1 : 0.03) + m.bosque * 0.16) continue;
    const y = altura(x, z);
    if (agua(x, z, y) !== undefined || orilla(x, z) < 1.05 || cuesta(x, z, y) > 0.6) continue;
    out.push({ porte: m.bosque > 0.4 ? "brote" : "pina", x, y: y - 0.1, z, t: 2.2 + 3 * k, k: azar(x, z, 9) });
  }
  for (const { x, z, k, q } of sueltos(15, 20)) {
    const m = mezcla(x, z);
    if (q > m.bosque * 0.74 + m.humedal * 0.6 + m.farallones * 0.3 + m.meseta * 0.24 + m.pradera * 0.05) continue;
    const y = altura(x, z);
    if (agua(x, z, y) !== undefined || cuesta(x, z, y) > 0.8) continue;
    out.push({ porte: "mata", x, y: y - 0.15, z, t: (1.3 + 2.4 * k * k) * (1 + 0.9 * m.bosque), k: q / 0.74 });
  }
  for (const { x, z, k, q } of sueltos(24, 40)) {
    const m = mezcla(x, z);
    if (q > m.farallones * 0.6 + m.meseta * 0.22 + m.humedal * 0.16 + 0.012) continue;
    const y = altura(x, z);
    const w = agua(x, z, y);
    if (w !== undefined && w - y > 1.5) continue;
    out.push({ porte: m.farallones > 0.55 && k > 0.66 ? "cristal" : "roca", x, y: y - 0.3, z, t: 1.2 + 5.5 * azar(x, z, 9) ** 2.4, k });
  }
  for (const l of LAGUNA.partes)
    for (let i = 0; i < 260; i++) {
      const a = azar(i, l.x, 60) * Math.PI * 2;
      const r = Math.sqrt(azar(i, l.x, 61));
      const [x, z] = [l.x + Math.cos(a) * r * l.rx, l.z + Math.sin(a) * r * l.rz];
      const y = altura(x, z);
      if (agua(x, z, y) !== 0 || y > -0.5 || y < -4.6 || ruido(x / 24, z / 24 + 60) < 0.5) continue;
      out.push({ porte: "loto", x, y: 0.05, z, t: 1 + 2.2 * azar(i, 3, 62) ** 2, k: azar(i, 5, 63) });
    }
  return out;
}

/** How thick its trunk is at the foot, as a part of its height; what has none does not stop anyone. */
export const TRONCO: Readonly<Partial<Record<Porte, number>>> = { helecho: 0.062, escama: 0.026, torre: 0.03, cola: 0.2, calamites: 0.02, flor: 0.03, roca: 0.42, cristal: 0.2 };

/** What is solid and loose: trunks and rocks, found by squares of 12 m. */
export class Troncos {
  private readonly q = new Map<string, Plantada[]>();
  /** @param grueso how thick each kind is at the foot, as a part of its height */
  constructor(
    ps: readonly Plantada[],
    private readonly grueso: Readonly<Record<string, number | undefined>> = TRONCO,
  ) {
    for (const p of ps) {
      if (!grueso[p.porte]) continue;
      const k = `${Math.floor(p.x / 12)},${Math.floor(p.z / 12)}`;
      const l = this.q.get(k);
      if (l) l.push(p);
      else this.q.set(k, [p]);
    }
  }
  /** The top of what stands at this point, if anything does: from over it one can land there, from lower it stops her. */
  cima(x: number, z: number): number | undefined {
    let c: number | undefined;
    const [i, j] = [Math.floor(x / 12), Math.floor(z / 12)];
    for (let a = i - 1; a <= i + 1; a++)
      for (let b = j - 1; b <= j + 1; b++)
        for (const p of this.q.get(`${a},${b}`) ?? []) {
          const alto = p.porte === "roca" ? p.t * 0.62 : p.porte === "cristal" || p.porte === "cola" ? p.t : p.t * 0.6;
          if (Math.hypot(x - p.x, z - p.z) < p.t * this.grueso[p.porte]! + 0.3) c = Math.max(c ?? -Infinity, p.y + alto);
        }
    return c;
  }
}
