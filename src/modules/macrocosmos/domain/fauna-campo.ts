import { santuarioGuerra, type FaunaHabitat } from "../data/santuarios-guerra";
import { AGUA, BOSQUE, LIBRE, azar, type Campo, type HabitatCampo, type Punto, type Terreno } from "./terreno";

/**
 * THE ANIMALS OF THE FIELD (Berón 2026-12-27: «se deben mover libremente por el mapa sin que les importe los humanos,
 * pero sería ideal que tuvieran sus hábitats recreados… como si fuesen la sabana original o polo original»): each group
 * lives in its habitat of its side's land (terreno.ts `habitats`; who lives where, `habitats` of santuarios-guerra.ts),
 * strolls there, and some walk now and then to another habitat and back (the herds to the pool), through woods and over
 * roads: no wall of ours holds them. They take no side and heed nobody: the match is the same with or without them.
 */
export interface Animal {
  readonly especie: string;
  readonly manada: Manada;
  readonly largoM: number;
  /** Its place in the group, from the group's middle. */
  readonly dx: number;
  readonly dz: number;
  x: number;
  z: number;
  yaw: number;
  andando: boolean;
}
export interface Manada {
  readonly especie: string;
  readonly casa: HabitatCampo;
  readonly donde: FaunaHabitat["donde"];
  /** Its spot at home, to come back to. */
  readonly hogar: Punto;
  readonly visita?: HabitatCampo;
  readonly semilla: number;
  x: number;
  z: number;
  meta: Punto;
  reposo: number;
  vuelta: number;
  /** At home, on its way to the habitat it visits, there, or on its way back; and how long till the next change (s). */
  viaje: "casa" | "ida" | "alli" | "regreso";
  falta: number;
  campo?: Campo;
}

const PASEA_MS = 1.6;
const VIAJA_MS = 3.4;
/** Between two walks to the other habitat, and the stay there (s): the least, and how much more at most. */
const EN_CASA_S = [240, 300] as const;
const ALLI_S = [50, 50] as const;
/** The young, to their elders. */
const CRIA = 0.5;

export class FaunaCampo {
  readonly animales: Animal[] = [];
  readonly manadas: Manada[] = [];

  constructor(private readonly t: Terreno, santuarios: readonly string[]) {
    t.habitats.forEach((casa, q) => {
      const habitats = santuarioGuerra(santuarios[casa.lado]!)?.habitats ?? [];
      const grupos = habitats[casa.hueco]?.fauna ?? [];
      grupos.forEach((f, g) => {
        const semilla = q * 7 + g;
        const hogar = this.sitio(casa, f.donde, semilla, g / grupos.length);
        if (!hogar) return;
        const hueco = f.visita ? habitats.findIndex((h) => h.id === f.visita) : -1;
        const visita = t.habitats.find((h) => h.lado === casa.lado && h.hueco === hueco);
        const m: Manada = { especie: f.especie, casa, donde: f.donde, hogar, semilla, ...hogar, meta: hogar, reposo: azar(semilla, 73) * 20, vuelta: 0, viaje: "casa", falta: 60 + azar(semilla, 74) * EN_CASA_S[1], ...(visita ? { visita } : {}) };
        this.manadas.push(m);
        const paso = (f.donde === "agua" ? 0.9 : 2) + f.largoM * (f.donde === "agua" ? 1.1 : 1.9);
        for (let j = 0; j < f.n; j++) {
          const r = Math.sqrt(j) * paso;
          const a = j * 2.39996 + semilla;
          // Each on its own spot of the group's ground; with no room there, nearer the middle.
          const en = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.5, 0], [-0.5, 0], [0, 0.5], [0, 0]]
            .map(([c, s]) => ({ dx: (Math.cos(a) * c! - Math.sin(a) * s!) * r, dz: (Math.sin(a) * c! + Math.cos(a) * s!) * r }))
            .find((e) => this.pisa(m, hogar.x + e.dx, hogar.z + e.dz) && t.habitatEn(hogar.x + e.dx, hogar.z + e.dz) === casa)!;
          this.animales.push({ especie: f.especie, manada: m, largoM: f.largoM * (j >= f.n - (f.crias ?? 0) ? CRIA : 1), ...en, x: hogar.x + en.dx, z: hogar.z + en.dz, yaw: azar(semilla, j) * 6.28, andando: false });
        }
      });
    });
  }

  /** Whether a group's ground is at a point: its habitat's clearing, the shore of its core, or its water. */
  private suyo(h: HabitatCampo, donde: FaunaHabitat["donde"], x: number, z: number): boolean {
    if (this.t.habitatEn(x, z) !== h) return false;
    const d = Math.hypot(x - h.x, z - h.z);
    if (donde === "agua") return this.t.tipo(x, z) === AGUA && d < h.nucleoM - 5;
    return this.t.libre(x, z) && d < h.radioM - 5 && (donde !== "orilla" || !h.nucleo || d < h.nucleoM + 13);
  }

  /** A spot of a habitat for a group (`giro`: its share of the turn, so two groups do not stand on each other). */
  private sitio(h: HabitatCampo, donde: FaunaHabitat["donde"], semilla: number, giro: number): Punto | undefined {
    for (let i = 0; i < 40; i++) {
      const a = (giro + azar(semilla, 61) * 0.2 + i * 0.137) * 6.28;
      const r = donde === "agua" ? azar(semilla, i) * 3 : donde === "orilla" ? h.nucleoM + 8 : h.nucleoM + 9 + azar(semilla + i, 62) * Math.max(0, h.radioM - h.nucleoM - 18);
      const q = { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r };
      if (this.suyo(h, donde, q.x, q.z)) return q;
    }
    return undefined;
  }

  /** Where one of a group can stand: those of the water, in it; the others, on open ground and in the woods. */
  private pisa(m: Manada, x: number, z: number): boolean {
    const tipo = this.t.tipo(x, z);
    return m.donde === "agua" ? tipo === AGUA : tipo === LIBRE || tipo === BOSQUE;
  }

  /** A few cells on along a way, from a point. */
  private baja(c: Campo, x: number, z: number, pasos: number): Punto | undefined {
    const { t } = this;
    let k = t.celda(x, z);
    if (k < 0) return undefined;
    if (c[k]! < 0) {
      // Cut a corner into ground the way does not cross: back onto it, by the nearest cell.
      let cerca = -1;
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const nk = k + dj * t.lado + di;
        if ((c[nk] ?? -1) >= 0 && (cerca < 0 || c[nk]! < c[cerca]!)) cerca = nk;
      }
      if (cerca < 0) return undefined;
      return { x: t.medio(cerca % t.lado), z: t.medio(Math.floor(cerca / t.lado)) };
    }
    for (let p = 0; p < pasos && c[k]! > 0; p++) {
      const i = k % t.lado;
      const j = (k - i) / t.lado;
      let mejor = k;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const nk = (j + dj) * t.lado + i + di;
        const d = c[nk] ?? -1;
        // Never across a corner.
        if (d >= 0 && d < c[mejor]! && (!di || !dj || (c[j * t.lado + i + di]! >= 0 && c[(j + dj) * t.lado + i]! >= 0))) mejor = nk;
      }
      if (mejor === k) break;
      k = mejor;
    }
    return { x: t.medio(k % t.lado), z: t.medio(Math.floor(k / t.lado)) };
  }

  avanza(dt: number): void {
    for (const m of this.manadas) this.lleva(m, dt);
    for (const a of this.animales) this.anda(a, dt);
  }

  private lleva(m: Manada, dt: number): void {
    m.falta -= dt;
    if (m.viaje === "ida" || m.viaje === "regreso") {
      const sig = this.baja(m.campo!, m.x, m.z, 3);
      const d = sig ? Math.hypot(sig.x - m.x, sig.z - m.z) : 0;
      if (!sig || d < 1.5) {
        // There (or no way on: it stays where it got to, and goes home from there).
        m.viaje = m.viaje === "ida" ? "alli" : "casa";
        m.falta = m.viaje === "alli" ? ALLI_S[0] + azar(m.semilla, m.vuelta) * ALLI_S[1] : EN_CASA_S[0] + azar(m.semilla, m.vuelta) * EN_CASA_S[1];
        m.meta = { x: m.x, z: m.z };
        return;
      }
      const s = Math.min(d, VIAJA_MS * dt);
      m.x += ((sig.x - m.x) / d) * s;
      m.z += ((sig.z - m.z) / d) * s;
      return;
    }
    if (m.falta <= 0 && m.visita) {
      const a = m.viaje === "casa" ? this.sitio(m.visita, m.visita.nucleo ? "orilla" : undefined, m.semilla + m.vuelta, azar(m.semilla, 75)) : m.hogar;
      const campo = a && this.t.campoFauna(a.x, a.z);
      if (campo && campo[this.t.celda(m.x, m.z)]! >= 0) {
        m.campo = campo;
        m.viaje = m.viaje === "casa" ? "ida" : "regreso";
        return;
      }
      m.falta = Infinity;
    }
    if ((m.reposo -= dt) > 0) return;
    const d = Math.hypot(m.meta.x - m.x, m.meta.z - m.z);
    if (d > 2) {
      const s = Math.min(d, PASEA_MS * dt);
      const q = { x: m.x + ((m.meta.x - m.x) / d) * s, z: m.z + ((m.meta.z - m.z) / d) * s };
      if (this.pisa(m, q.x, q.z)) {
        m.x = q.x;
        m.z = q.z;
        return;
      }
    }
    // Another patch of its ground, after a while on this one.
    m.vuelta++;
    const [h, donde] = m.viaje === "alli" ? [m.visita!, m.visita!.nucleo ? ("orilla" as const) : undefined] : [m.casa, m.donde];
    const a = azar(m.semilla, m.vuelta) * 6.28;
    const r = m.donde === "agua" ? 2 + azar(m.vuelta, m.semilla) * 4 : 8 + azar(m.vuelta, m.semilla) * 18;
    const q = { x: m.x + Math.cos(a) * r, z: m.z + Math.sin(a) * r };
    if (this.suyo(h, donde, q.x, q.z)) m.meta = q;
    m.reposo = 6 + azar(m.semilla + 9, m.vuelta) * 16;
  }

  private anda(a: Animal, dt: number): void {
    const m = a.manada;
    const viaja = m.viaje === "ida" || m.viaje === "regreso";
    // On the way, closer together.
    const junto = viaja ? 0.55 : 1;
    let meta = { x: m.x + a.dx * junto, z: m.z + a.dz * junto };
    if (!this.pisa(m, meta.x, meta.z)) meta = viaja ? { x: m.x, z: m.z } : { x: a.x, z: a.z };
    let dx = meta.x - a.x;
    let dz = meta.z - a.z;
    let d = Math.hypot(dx, dz);
    // A few steps' slack: each grazes on its own.
    a.andando = d > (a.andando ? 0.6 : viaja ? 1.5 : 3.5);
    if (!a.andando) return;
    const v = (viaja ? VIAJA_MS : PASEA_MS) * (d > 12 ? 1.5 : 1.15);
    let s = Math.min(d, v * dt);
    if (viaja && !this.t.recto(a.x, a.z, meta.x, meta.z) && !this.pisa(m, a.x + (dx / d) * 4, a.z + (dz / d) * 4)) {
      // Something in between: along the group's own way.
      const sig = this.baja(m.campo!, a.x, a.z, 2);
      if (sig) {
        dx = sig.x - a.x;
        dz = sig.z - a.z;
        d = Math.hypot(dx, dz) || 1;
        s = Math.min(d, v * dt);
      }
    }
    const [ux, uz] = [(dx / d) * s, (dz / d) * s];
    if (this.pisa(m, a.x + ux, a.z + uz)) (a.x += ux), (a.z += uz);
    else if (this.pisa(m, a.x + ux, a.z)) a.x += ux;
    else if (this.pisa(m, a.x, a.z + uz)) a.z += uz;
    else a.andando = false;
    a.yaw = Math.atan2(dx, dz);
  }
}
