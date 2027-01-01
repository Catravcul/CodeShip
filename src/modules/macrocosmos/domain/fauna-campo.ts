import { claseFauna, criaturasDe, dificultadDe, santuarioGuerra, type ClaseFauna, type FaunaHabitat } from "../data/santuarios-guerra";
import { ABOMINACION, energiaManada, idAbominacion, nivelGrupo } from "../data/grupos-fauna";
import { HECHIZOS_DE_FAUNA } from "../data/hechizos-fauna";
import { HEROE } from "../data/heroes";
import { MAPA } from "../data/mapa";
import { QUIMERA, quimeraDe } from "../data/quimeras";
import type { Grande, Nivel, Rol } from "../data/ejercito";
import { NACEN, type NivelNeutral, type Ser } from "../data/neutrales";
import { altoDe, largoDe } from "../data/partida";
import type { Hechizado } from "./hechizos";
import { siguienteRol } from "./roles";
import { AGUA, BOSQUE, LIBRE, azar, type Campo, type HabitatCampo, type Punto, type Terreno } from "./terreno";

/**
 * THE ANIMALS OF THE FIELD (Berón 2026-12-27: «se deben mover libremente por el mapa sin que les importe los humanos,
 * pero sería ideal que tuvieran sus hábitats recreados… como si fuesen la sabana original o polo original»): each group
 * lives in its habitat of its side's land (terreno.ts `habitats`; who lives where, `habitats` of santuarios-guerra.ts),
 * strolls there, and some walk now and then to another habitat and back (the herds to the pool), through woods and over
 * roads: no wall of ours holds them. They take no side and heed nobody, unless someone challenges one to a friendly duel: then its whole group answers (duelos-fauna.ts).
 */
export interface Animal {
  /** Below zero: apart from the people's and the buildings' of the match (partida.ts), who can be sent to it. */
  readonly id: number;
  /** The young are left in peace. */
  readonly cria: boolean;
  /** Whoever goes with the group: its chimera, of level 3, or its abomination, of level 5, with its chimeras (data/grupos-fauna.ts). A titan goes alone, and in no group of the field's (domain/titanes.ts). */
  readonly grande?: Ser;
  /**
   * Not at its post: not born yet (or, a titan, resting far away), or on its way there from the edge of the field
   * (domain/neutrales.ts). It neither duels nor trains, and only those on their way are seen.
   */
  fuera?: "lejos" | "camino";
  /** The side it goes for with a titan, and the way it has come, to go home by (domain/packs.ts). */
  ataca?: number;
  rastro?: Punto[];
  /** Its way to its post, while it walks it. */
  camino?: Campo;
  /** What it does in its group now, one working day after another (data/neutrales.ts `ROL_NEUTRAL`); the young and those alone, nothing. */
  rol?: Rol;
  /** Its level, which its energy, its blows and its size go by (Berón 2027-01-01): whoever has the highest of its group trains it (duelos-fauna.ts `entrena`). */
  nivel: NivelNeutral;
  /** How many levels over its kind's usual it was born with, by how hard its land is (data/santuarios-guerra.ts `DIFICULTADES`). */
  readonly mas: number;
  experiencia: number;
  /** A chimera's or an abomination's spells (data/hechizos-fauna.ts), and the second of the match each is ready again. */
  readonly hechizos: readonly string[];
  readonly listos: Record<string, number>;
  readonly especie: string;
  readonly manada: Manada;
  /** How long it is here (m), by its level (`campoDe`). */
  campoM: number;
  /** Its place in the group, from the group's middle. */
  readonly dx: number;
  readonly dz: number;
  x: number;
  z: number;
  yaw: number;
  andando: boolean;
  /** Its friendly duel, if someone challenged it (duelos-fauna.ts): meanwhile, and while it rests from it, it does not stroll. */
  duelo?: DueloAnimal;
}
export interface DueloAnimal extends Hechizado {
  energia: number;
  /** Whom it answers, and everyone who has challenged it since it was last whole. */
  reta: number | undefined;
  readonly rivales: Set<number>;
  /** Seconds since it last felt a spell, until it is whole again after giving up (0: not resting), and when its next blow is. */
  calma: number;
  descansa: number;
  proximo: number;
  /** Someone fed it while it lay resting: it gets up sooner. */
  comio?: boolean;
  /** How much energy it had when whole at the level it gave up with: what beating it teaches goes by it, though it goes up by losing. */
  valia?: number;
}
export interface Manada {
  readonly especie: string;
  /** All of it, whoever goes with it included. */
  readonly grupo: Animal[];
  /** From its middle to the furthest of it (m). */
  anchoM: number;
  /** How many times further apart its own keep than when they came: the bigger they have grown, the more (`ensancha`). */
  separa: number;
  /** Who has challenged any of it since it was last at peace: they answer them together. */
  readonly rivales: Set<number>;
  readonly casa: HabitatCampo;
  readonly donde: FaunaHabitat["donde"];
  /** Its spot at home, to come back to. */
  readonly hogar: Punto;
  readonly visita?: HabitatCampo;
  /** Who goes with it, and how hard the whole group is now (`nivelGrupo`). */
  readonly con: FaunaHabitat["con"];
  nivel: number;
  /** Seconds since its own last changed roles. */
  jornada: number;
  /** Whether it hunts or goes in a herd (`claseFauna`): what the map marks it with. */
  readonly clase: ClaseFauna | undefined;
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
/** So far from its group (m), one that cannot see it straight goes round. */
const REZAGO_M = 20;
const VIAJA_MS = 3.4;
/** Between two walks to the other habitat, and the stay there (s): the least, and how much more at most. */
const EN_CASA_S = [240, 300] as const;
const ALLI_S = [50, 50] as const;
/** The young, to their elders. */
const CRIA = 0.5;

/** What an animal has lived when it comes to the field. */
const vida = (nivel: Nivel, hechizos: readonly string[] = []) => ({ nivel, experiencia: HEROE.niveles[nivel - 1]!, hechizos, listos: {} });

/** How long one of the map's beings is on the field, by its level (m). A titan's is its own (domain/titanes.ts). */
export function campoDe(a: Pick<Animal, "cria" | "grande" | "nivel"> & { readonly manada: Pick<Manada, "donde"> }): number {
  if (a.grande === "abominacion") return altoDe(a.nivel) * ABOMINACION.ancho;
  // Those of a pool, a little less, or they would not fit in it.
  return largoDe(a.nivel) * (a.cria ? CRIA : 1) * (a.manada.donde === "agua" && !a.grande ? 0.85 : 1);
}
/** Its animals grown, a group takes more room. */
export function ensancha(m: Manada): void {
  const mayor = Math.max(1, ...m.grupo.filter((a) => !a.cria && !a.grande).map((a) => a.nivel));
  m.separa = Math.sqrt(largoDe(mayor) / largoDe(1));
  m.anchoM = m.separa * Math.max(0, ...m.grupo.map((a) => Math.hypot(a.dx, a.dz)));
}

export class FaunaCampo {
  readonly animales: Animal[] = [];
  readonly manadas: Manada[] = [];
  /** Where those who walk to a habitat arrive: one spot each, so all who go there share a way. */
  private readonly llegadas = new Map<HabitatCampo, Punto>();

  /** `nacidos`: false, those Nevaeh makes are yet to be born (domain/neutrales.ts). */
  constructor(private readonly t: Terreno, santuarios: readonly string[], nacidos = true) {
    t.habitats.forEach((casa, q) => {
      const habitats = santuarioGuerra(santuarios[casa.lado]!)?.habitats ?? [];
      const grupos = habitats[casa.hueco]?.fauna ?? [];
      const mas = dificultadDe(santuarios[casa.lado]!).niveles;
      const nace = (1 + mas) as Nivel;
      grupos.forEach((f, g) => {
        // (The lairs' after all the others', whose herds so stay where they were before there were any.)
        const semilla = (casa.nucleo === "guarida" ? t.habitats.length + casa.lado : q - casa.lado) * 7 + g;
        // (In a lair, right before its landmark.)
        const hogar = this.sitio(casa, f.donde, semilla, casa.nucleo === "guarida" ? 0.15 : g / grupos.length);
        if (!hogar) return;
        const hueco = f.visita ? habitats.findIndex((h) => h.id === f.visita) : -1;
        const visita = t.habitats.find((h) => h.lado === casa.lado && h.hueco === hueco);
        const m: Manada = { especie: f.especie, grupo: [], anchoM: 0, separa: 1, rivales: new Set(), casa, donde: f.donde, hogar, con: f.con, nivel: nivelGrupo(nacidos ? f : {}, energiaManada(f, nace)), jornada: azar(semilla, 77) * 60, clase: claseFauna(f), semilla, ...hogar, meta: hogar, reposo: azar(semilla, 73) * 20, vuelta: 0, viaje: "casa", falta: 60 + azar(semilla, 74) * EN_CASA_S[1], ...(visita ? { visita } : {}) };
        this.manadas.push(m);
        const paso = f.donde === "agua" ? 0.9 + largoDe(1) * 0.5 : 2 + largoDe(1) * 0.9;
        for (let j = 0; j < f.n; j++) {
          const r = Math.sqrt(j) * paso;
          const a = j * 2.39996 + semilla;
          // Each on its own spot of the group's ground; with no room there, nearer the middle.
          const en = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.5, 0], [-0.5, 0], [0, 0.5], [0, 0]]
            .map(([c, s]) => ({ dx: (Math.cos(a) * c! - Math.sin(a) * s!) * r, dz: (Math.sin(a) * c! + Math.cos(a) * s!) * r }))
            .find((e) => this.pisa(m, hogar.x + e.dx, hogar.z + e.dz) && t.habitatEn(hogar.x + e.dx, hogar.z + e.dz) === casa)!;
          const cria = j >= f.n - (f.crias ?? 0);
          this.animales.push({ id: -1 - this.animales.length, cria, mas, ...vida(nace), especie: f.especie, manada: m, campoM: campoDe({ cria, nivel: nace, manada: m }), ...en, x: hogar.x + en.dx, z: hogar.z + en.dz, yaw: azar(semilla, j) * 6.28, andando: false });
        }
        const de = criaturasDe(santuarios[casa.lado]!);
        const pone = (grande: Grande, especie: string | undefined, en: { readonly dx: number; readonly dz: number; readonly x: number; readonly z: number }): void => {
          const nivel = ((grande === "abominacion" ? ABOMINACION.nivel : QUIMERA.nivel) + mas) as Nivel;
          if (especie) this.animales.push({ id: -1 - this.animales.length, cria: false, grande, mas, ...vida(nivel, HECHIZOS_DE_FAUNA[de]?.[grande]), especie, manada: m, campoM: campoDe({ cria: false, grande, nivel, manada: m }), ...(nacidos ? {} : { fuera: "lejos" as const }), ...en, yaw: azar(semilla, 75) * 6.28, andando: false });
        };
        if (f.con) pone(f.con, f.con === "abominacion" ? idAbominacion(de) : quimeraDe(de)?.id, this.junto(m, Math.sqrt(f.n) * paso));
        // An abomination, with its chimeras beside it.
        const suya = this.animales.at(-1)!;
        if (f.con === "abominacion") for (let k = 0; k < ABOMINACION.quimeras; k++) pone("quimera", quimeraDe(de)?.id, this.junto(m, largoDe(QUIMERA.nivel + mas), suya));
        m.grupo.push(...this.animales.filter((a) => a.manada === m));
        const adultos = m.grupo.filter((a) => !a.cria);
        if (adultos.length > 1) for (const a of adultos) a.rol = siguienteRol(adultos.flatMap((o) => (o.rol ? [{ profesion: o.rol }] : [])), {});
        ensancha(m);
      });
    });
  }

  /** Where whoever goes with a group (its chimera, its abomination) stands in its group: at its edge, with the most room round it that the ground allows; `de`, round that one of it. */
  private junto(m: Manada, radio: number, de: { readonly dx: number; readonly dz: number } = { dx: 0, dz: 0 }): { readonly dx: number; readonly dz: number; readonly x: number; readonly z: number } {
    const otros = this.animales.filter((a) => a.manada.casa === m.casa);
    let mejor = { dx: 0, dz: 0, x: m.hogar.x, z: m.hogar.z };
    let sitio = -1;
    for (const k of [1, 0.75, 0.5]) for (let i = 0; i < 16; i++) {
      const a = ((i + azar(m.semilla, 76)) / 16) * 6.28;
      const [dx, dz] = [de.dx + Math.cos(a) * radio * k, de.dz + Math.sin(a) * radio * k];
      const [x, z] = [m.hogar.x + dx, m.hogar.z + dz];
      // (In a lair, never behind its landmark, wherever the group strolls: it stays before it, `suyo`.)
      if (!this.pisa(m, x, z) || this.t.habitatEn(x, z) !== m.casa || (m.casa.nucleo === "guarida" && dz < -m.casa.nucleoM * 0.5)) continue;
      const hueco = Math.min(...otros.map((o) => Math.hypot(o.x - x, o.z - z) - o.campoM / 2));
      if (hueco > sitio + 0.5) (sitio = hueco), (mejor = { dx, dz, x, z });
    }
    return mejor;
  }

  /** Whether a group's ground is at a point: its habitat's clearing, the shore of its core, or its water. */
  private suyo(h: HabitatCampo, donde: FaunaHabitat["donde"], x: number, z: number): boolean {
    if (this.t.habitatEn(x, z) !== h) return false;
    // In a lair, before its landmark (+z, where the camera looks from), or it would hide them.
    if (h.nucleo === "guarida" && z < h.z + h.nucleoM * 0.5) return false;
    const d = Math.hypot(x - h.x, z - h.z);
    if (donde === "agua") return this.t.tipo(x, z) === AGUA && d < h.nucleoM - 8;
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

  private llegada(h: HabitatCampo): Punto | undefined {
    if (!this.llegadas.has(h)) {
      const q = this.sitio(h, h.nucleo ? "orilla" : undefined, h.hueco + 90, 0.25);
      if (q) this.llegadas.set(h, q);
    }
    return this.llegadas.get(h);
  }

  /** Where one of a group can stand: those of a pool, in it; the others, on open ground and in the woods, on their side of the barrier. */
  pisa(m: Manada, x: number, z: number): boolean {
    const tipo = this.t.tipo(x, z);
    if (this.t.bajo(x, z) !== this.t.bajo(m.casa.x, m.casa.z)) return false;
    return m.donde === "agua" ? tipo === AGUA : tipo === LIBRE || tipo === BOSQUE;
  }

  /** A few cells on along a way, from a point. */
  private baja(c: Campo, x: number, z: number, pasos: number): Punto | undefined {
    const { t } = this;
    let k = t.celda(x, z);
    if (k < 0) return undefined;
    if (c[k]! < 0) {
      // Cut a corner into ground the way does not cross: back onto it, by the nearest cell.
      let cerca: Punto | undefined;
      let dm = Infinity;
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const nk = k + dj * t.lado + di;
        if ((c[nk] ?? -1) < 0) continue;
        const q = { x: t.medio(nk % t.lado), z: t.medio(Math.floor(nk / t.lado)) };
        const d = Math.hypot(q.x - x, q.z - z);
        if (d < dm) (dm = d), (cerca = q);
      }
      return cerca;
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

  /** Whether the straight line between two points stays on a way's ground. */
  private sigue(c: Campo, x0: number, z0: number, q: Punto): boolean {
    const pasos = Math.ceil(Math.hypot(q.x - x0, q.z - z0) / 2);
    for (let i = 1; i < pasos; i++) if ((c[this.t.celda(x0 + ((q.x - x0) * i) / pasos, z0 + ((q.z - z0) * i) / pasos)] ?? -1) < 0) return false;
    return true;
  }

  avanza(dt: number): void {
    // A group waits for whoever of it is in a duel or resting from one.
    const esperan = new Set(this.animales.filter((a) => a.duelo).map((a) => a.manada));
    for (const m of this.manadas) if (!esperan.has(m)) this.lleva(m, dt);
    for (const a of this.animales) if (!a.fuera && a.grande !== "titan" && !a.rastro && (!a.duelo || (!a.duelo.descansa && a.duelo.reta === undefined))) this.anda(a, dt);
  }

  /** Just born, it comes in: by the open ground nearest the edge of the field from which one walks to its group's home. */
  entra(a: Animal): void {
    const { t } = this;
    // (Those of a pool, to its shore: nobody walks to the middle of it.)
    const fin = (a.manada.donde === "agua" && this.llegada(a.manada.casa)) || a.manada.hogar;
    const c = t.campoFauna(fin.x, fin.z);
    // (A straight step of a way counts 5.)
    const [cerca, lejos] = NACEN.desdeM.map((m) => (m / MAPA.celdaM) * 5) as [number, number];
    let k = -1;
    let r = -1;
    for (const minimo of [cerca, 0]) {
      for (let i = 0; i < c.length; i++) {
        if (c[i]! < minimo || c[i]! > lejos) continue;
        const d = Math.hypot(t.medio(i % t.lado), t.medio(Math.floor(i / t.lado)));
        if (d > r) (r = d), (k = i);
      }
      if (k >= 0) break;
    }
    Object.assign(a, { fuera: "camino", camino: c, x: t.medio(k % t.lado), z: t.medio(Math.floor(k / t.lado)) });
  }

  /** On its way to its post; at its group's home, one of them (domain/neutrales.ts tells it to). */
  llega(a: Animal, dt: number): void {
    if (a.rastro) {
      // Home from an assault, back by the way it came.
      const q = a.rastro.at(-1);
      if (!q) return void Object.assign(a, { rastro: undefined, fuera: undefined });
      if (Math.hypot(q.x - a.x, q.z - a.z) < 1) a.rastro.pop();
      else this.hacia(a, q, NACEN.andaMs * dt);
      return;
    }
    const { hogar, anchoM, donde } = a.manada;
    const c = a.camino;
    // Past the shore, straight in.
    if (!c) {
      if (this.pisa(a.manada, a.x, a.z) || Math.hypot(hogar.x - a.x, hogar.z - a.z) < 1) return void (a.fuera = undefined);
      return this.hacia(a, hogar, NACEN.andaMs * dt);
    }
    const sig = [3, 2, 1].map((pasos) => this.baja(c, a.x, a.z, pasos)).find((q, i) => !q || i === 2 || this.sigue(c, a.x, a.z, q));
    const d = sig ? Math.hypot(sig.x - a.x, sig.z - a.z) : 0;
    if (!sig || d < 0.5 || (donde !== "agua" && Math.hypot(hogar.x - a.x, hogar.z - a.z) < Math.max(12, anchoM))) {
      a.camino = undefined;
      if (donde !== "agua") a.fuera = undefined;
      return;
    }
    this.hacia(a, sig, NACEN.andaMs * dt);
  }

  /** On by a way, or straight at a point with none: over woods and roads, never into the rock. */
  marcha(a: Animal, c: Campo | undefined, q: Punto, m: number): void {
    const { t } = this;
    if (!c) return this.hacia(a, q, m);
    const sig = [3, 2, 1].map((pasos) => this.baja(c, a.x, a.z, pasos)).find((s, i) => !s || i === 2 || this.sigue(c, a.x, a.z, s)) ?? t.pisable(a.x, a.z);
    if (Math.hypot(sig.x - a.x, sig.z - a.z) > 0.5) this.hacia(a, sig, m);
  }

  private hacia(a: Animal, q: Punto, m: number): void {
    const d = Math.hypot(q.x - a.x, q.z - a.z) || 1;
    const s = Math.min(d, m) / d;
    Object.assign(a, { x: a.x + (q.x - a.x) * s, z: a.z + (q.z - a.z) * s, yaw: Math.atan2(q.x - a.x, q.z - a.z), andando: true });
  }

  private lleva(m: Manada, dt: number): void {
    m.falta -= dt;
    if (m.viaje === "ida" || m.viaje === "regreso") {
      // As far along its way as it can go straight without leaving it.
      const sig = [3, 2, 1].map((pasos) => this.baja(m.campo!, m.x, m.z, pasos)).find((q, i) => !q || i === 2 || this.sigue(m.campo!, m.x, m.z, q));
      const d = sig ? Math.hypot(sig.x - m.x, sig.z - m.z) : 0;
      if (!sig) {
        // Lost its way (it should not): home again, by a way from here if there is one.
        m.viaje = m.viaje === "ida" ? "alli" : "casa";
        m.falta = m.viaje === "alli" ? 0 : EN_CASA_S[0];
        m.meta = { x: m.x, z: m.z };
        return;
      }
      if (d < 1.5) {
        m.viaje = m.viaje === "ida" ? "alli" : "casa";
        m.falta = m.viaje === "alli" ? ALLI_S[0] + azar(m.semilla, m.vuelta) * ALLI_S[1] : EN_CASA_S[0] + azar(m.semilla, m.vuelta) * EN_CASA_S[1];
        // Home, each group back to its own spot.
        m.meta = m.viaje === "casa" ? m.hogar : { x: m.x, z: m.z };
        m.reposo = 0;
        return;
      }
      const s = Math.min(d, VIAJA_MS * dt);
      let q = { x: m.x + ((sig.x - m.x) / d) * s, z: m.z + ((sig.z - m.z) / d) * s };
      if ((m.campo![this.t.celda(q.x, q.z)] ?? -1) < 0) {
        // It would clip a corner: by the next cell of its way, which never does.
        const junto = this.baja(m.campo!, m.x, m.z, 1)!;
        const dj = Math.hypot(junto.x - m.x, junto.z - m.z) || 1;
        q = { x: m.x + ((junto.x - m.x) / dj) * Math.min(dj, s), z: m.z + ((junto.z - m.z) / dj) * Math.min(dj, s) };
      }
      m.x = q.x;
      m.z = q.z;
      return;
    }
    if (m.falta <= 0 && m.visita) {
      const a = this.llegada(m.viaje === "casa" ? m.visita : m.casa);
      const campo = a && this.t.campoFauna(a.x, a.z);
      if (campo && campo[this.t.celda(m.x, m.z)]! >= 0) {
        m.campo = campo;
        m.viaje = m.viaje === "casa" ? "ida" : "regreso";
        return;
      }
      // No way from this very spot: again in a while, from wherever it has strolled to.
      m.falta = 20;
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
    // Its own spot in the group; with no room there, or outside the habitat the group is in, nearer its middle.
    const en = viaja ? undefined : m.viaje === "alli" ? m.visita : m.casa;
    const meta = [junto * m.separa, junto, junto / 2, 0].map((k) => ({ x: m.x + a.dx * k, z: m.z + a.dz * k })).find((q) => this.pisa(m, q.x, q.z) && (!en || this.t.habitatEn(q.x, q.z) === en)) ?? { x: m.x, z: m.z };
    let dx = meta.x - a.x;
    let dz = meta.z - a.z;
    let d = Math.hypot(dx, dz);
    // A few steps' slack: each grazes on its own.
    a.andando = d > (a.andando ? 0.6 : viaja ? 1.5 : 3.5);
    if (!a.andando) return;
    const v = (viaja ? VIAJA_MS : PASEA_MS) * (d > 12 ? 1.5 : 1.15);
    let s = Math.min(d, v * dt);
    // One that was left on the other side of a nook of its habitat, once the group is there: by the way the group came.
    const rezagado = !viaja && !!m.campo && d > REZAGO_M && !this.t.recto(a.x, a.z, meta.x, meta.z);
    if (rezagado || (viaja && !this.t.recto(a.x, a.z, meta.x, meta.z) && !this.pisa(m, a.x + (dx / d) * 4, a.z + (dz / d) * 4))) {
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
    // Once in the habitat its group is in, it does not step out of it (its edge is crooked).
    const dentro = en && !rezagado && this.t.habitatEn(a.x, a.z) === en;
    const paso = (x: number, z: number): boolean => this.pisa(m, x, z) && (!dentro || this.t.habitatEn(x, z) === en);
    if (paso(a.x + ux, a.z + uz)) (a.x += ux), (a.z += uz);
    else if (paso(a.x + ux, a.z)) a.x += ux;
    else if (paso(a.x, a.z + uz)) a.z += uz;
    else a.andando = false;
    a.yaw = Math.atan2(dx, dz);
  }
}
