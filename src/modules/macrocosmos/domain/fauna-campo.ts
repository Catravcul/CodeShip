import { COMANDANTE, MAPA } from "../data/mapa";
import { santuarioGuerra } from "../data/santuarios-guerra";
import { azar, type Punto, type Terreno } from "./terreno";

/**
 * THE ANIMALS OF THE FIELD (Berón 2026-12-27: «con vegetación y animales»): herds of each sanctuary's real fauna grazing
 * on its land, each of the size its kind lives in. They take no side: they stroll, and run from whoever comes near. No
 * part in the match (nobody hunts them), so the match is the same with or without them.
 */
export interface Animal {
  readonly especie: string;
  readonly manada: Manada;
  readonly largoM: number;
  /** Its place in the herd, from the herd's middle. */
  readonly dx: number;
  readonly dz: number;
  x: number;
  z: number;
  yaw: number;
  andando: boolean;
}
interface Manada { x: number; z: number; meta: Punto; reposo: number; vuelta: number; readonly semilla: number }
/** Something to keep away from. */
export interface Estorbo { readonly x: number; readonly z: number; readonly r: number }

/** One herd for this much field (m²), and no more than these. */
const POR_MANADA_M2 = 24000;
const MANADAS = 44;
const PASEA_MS = 1.6;
const HUYE_MS = 9;
/** Nobody comes nearer than this (m). */
const SE_APARTA_M = 12;

export class FaunaCampo {
  readonly animales: Animal[] = [];

  constructor(private readonly t: Terreno, santuarios: readonly string[]) {
    const n = Math.min(MANADAS, Math.round((Math.PI * t.radio ** 2) / POR_MANADA_M2));
    const turno = new Map<string, number>();
    for (let i = 0, puestas = 0; puestas < n && i < n * 30; i++) {
      const q = { x: (azar(i, 71) - 0.5) * 2 * t.radio, z: (azar(i, 72) - 0.5) * 2 * t.radio };
      if (!this.vale(q)) continue;
      const s = santuarios[t.dueno(q.x, q.z)]!;
      const fauna = santuarioGuerra(s)?.fauna ?? [];
      if (!fauna.length) continue;
      const k = turno.get(s) ?? 0;
      turno.set(s, k + 1);
      const f = fauna[k % fauna.length]!;
      const manada: Manada = { ...q, meta: q, reposo: azar(i, 73) * 20, vuelta: 0, semilla: i };
      for (let j = 0; j < f.n; j++) {
        const r = Math.sqrt(j) * (2 + f.largoM * 1.9);
        const a = j * 2.39996 + i;
        const [dx, dz] = [Math.cos(a) * r, Math.sin(a) * r];
        // On open ground, each on its own spot (one with no room does not come).
        const en = [1, -1].map((g) => ({ x: q.x + dx * g, z: q.z + dz * g })).find((e) => t.libre(e.x, e.z));
        if (!en) continue;
        this.animales.push({ especie: f.especie, manada, largoM: f.largoM, dx: en.x - q.x, dz: en.z - q.z, ...en, yaw: azar(i, j) * 6.28, andando: false });
      }
      puestas++;
    }
  }

  /** Grazing land: open, away from the bases and from the plots of the key places. */
  private vale(q: Punto): boolean {
    return this.t.libre(q.x, q.z) && this.t.bases.every((b) => Math.hypot(b.x - q.x, b.z - q.z) > MAPA.claroBaseM + 10) && this.t.puntos.every((p) => Math.hypot(p.x - q.x, p.z - q.z) > COMANDANTE.claroM);
  }

  avanza(dt: number, estorbos: readonly Estorbo[]): void {
    for (const m of new Set(this.animales.map((a) => a.manada))) {
      if ((m.reposo -= dt) > 0) continue;
      const d = Math.hypot(m.meta.x - m.x, m.meta.z - m.z);
      if (d > 2) {
        const s = Math.min(d, PASEA_MS * dt);
        const q = { x: m.x + ((m.meta.x - m.x) / d) * s, z: m.z + ((m.meta.z - m.z) / d) * s };
        if (this.t.libre(q.x, q.z)) {
          m.x = q.x;
          m.z = q.z;
          continue;
        }
      }
      // Another patch of grass in sight, after a while on this one.
      m.vuelta++;
      const a = azar(m.semilla, m.vuelta) * 6.28;
      const r = 14 + azar(m.vuelta, m.semilla) * 34;
      const q = { x: m.x + Math.cos(a) * r, z: m.z + Math.sin(a) * r };
      if (this.vale(q) && this.t.recto(m.x, m.z, q.x, q.z)) m.meta = q;
      m.reposo = 6 + azar(m.semilla + 9, m.vuelta) * 16;
    }
    for (const a of this.animales) this.anda(a, dt, estorbos);
  }

  private anda(a: Animal, dt: number, estorbos: readonly Estorbo[]): void {
    let meta = { x: a.manada.x + a.dx, z: a.manada.z + a.dz };
    if (!this.t.libre(meta.x, meta.z)) meta = { x: a.x, z: a.z };
    // Someone stays where it grazed: it waits where it is.
    if (estorbos.some((e) => Math.hypot(meta.x - e.x, meta.z - e.z) - e.r < SE_APARTA_M + 3)) meta = { x: a.x, z: a.z };
    let v = PASEA_MS * 1.2;
    let cerca = Infinity;
    for (const e of estorbos) {
      const dx = a.x - e.x;
      const dz = a.z - e.z;
      const d = Math.hypot(dx, dz) || 0.01;
      if (d - e.r > SE_APARTA_M || d - e.r >= cerca) continue;
      cerca = d - e.r;
      meta = { x: a.x + (dx / d) * 12, z: a.z + (dz / d) * 12 };
      v = HUYE_MS;
    }
    const dx = meta.x - a.x;
    const dz = meta.z - a.z;
    const d = Math.hypot(dx, dz);
    // A few steps' slack: each grazes on its own.
    a.andando = d > (a.andando ? 0.6 : 3.5);
    if (!a.andando) return;
    const s = Math.min(d, v * dt);
    const [ux, uz] = [(dx / d) * s, (dz / d) * s];
    if (this.t.libre(a.x + ux, a.z + uz)) (a.x += ux), (a.z += uz);
    else if (this.t.libre(a.x + ux, a.z)) a.x += ux;
    else if (this.t.libre(a.x, a.z + uz)) a.z += uz;
    else a.andando = false;
    a.yaw = Math.atan2(dx, dz);
  }
}
