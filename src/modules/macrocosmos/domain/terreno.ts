import { COMANDANTE, HABITATS, MAPA, type Nucleo } from "../data/mapa";
import { RADIO } from "../data/partida";

/**
 * THE FIELD OF A WAR (docs/design/macrocosmos.md §7.1): a grid that says where one can walk. Mountains and woods close the
 * straight way between two bases; what is left open are roads, key places (a water commander each) and some meadows. The
 * same turned round for every side, so nobody is luckier; the same every time (no chance). And the ways over it: a field
 * of distances to each place asked for, shared by all who go there.
 */
export interface Punto { readonly x: number; readonly z: number }
export const LIBRE = 0;
export const MONTANA = 1;
export const BOSQUE = 2;
export const COMANDANTE_AGUA = 3;
/** The pool of a habitat: nobody walks on it, everybody sees over it. */
export const AGUA = 4;
/** What a cell's land lies under (`Terreno.mar`): the open sky, the water, or the rock of a cavern. */
export const SECO = 0;
export const SUMERGIDO = 1;
export const SUBTERRANEO = 2;
/** What one sees over. */
export const seVeSobre = (tipo: number): boolean => tipo === LIBRE || tipo === COMANDANTE_AGUA || tipo === AGUA;

/** A habitat on the field: whose land it is on, which slot of `HABITATS.huecos`, where, and how big (its core's kind and radius, if any). */
export interface HabitatCampo {
  readonly lado: number;
  readonly hueco: number;
  readonly x: number;
  readonly z: number;
  readonly radioM: number;
  readonly nucleo?: Nucleo;
  readonly nucleoM: number;
}

const TAU = Math.PI * 2;
/** How far the main buildings stand from the middle. */
const radioBases = (n: number): number => (n <= 3 ? MAPA.entreBasesM.pocos : MAPA.entreBasesM.muchos) / 2 / Math.sin(Math.PI / Math.max(2, n));

/** The main buildings' places: in a ring; the first one towards the camera (+z). */
export function basesDe(n: number): readonly Punto[] {
  const r = radioBases(n);
  return Array.from({ length: n }, (_, i) => polar(r, Math.PI / 2 + (i / n) * TAU));
}
/** How far the field reaches from its middle (m). */
export const radioCampo = (n: number): number => radioBases(n) + MAPA.detrasM;
const polar = (r: number, a: number): Punto => ({ x: Math.cos(a) * r, z: Math.sin(a) * r });

/** The key places: the middle; one near each side; one between each two neighbours. */
export function puntosClave(n: number): readonly Punto[] {
  const r = radioBases(n);
  const cerca = n <= 2 ? { r: r * 0.88, a: Math.PI / 4 } : { r: Math.max(130, r - 150), a: Math.PI / n / 2 };
  const base = (i: number) => Math.PI / 2 + (i / n) * TAU;
  return [
    { x: 0, z: 0 },
    ...Array.from({ length: n }, (_, i) => polar(cerca.r, base(i) - cerca.a)),
    ...Array.from({ length: n }, (_, i) => polar(r, base(i) - Math.PI / n)),
  ];
}

/** The plots round a key place. */
export function solaresPunto(p: Punto): readonly Punto[] {
  const frente = Math.atan2(-p.z, -p.x);
  return Array.from({ length: COMANDANTE.solares }, (_, i) => {
    const q = polar(COMANDANTE.solaresM, frente + ((i + 0.5) / COMANDANTE.solares) * TAU);
    return { x: p.x + q.x, z: p.z + q.z };
  });
}

/** A repeatable 0–1 for a pair of whole numbers, and smooth noise made of it. */
export const azar = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export function ruido(x: number, z: number): number {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const u = (x - i) ** 2 * (3 - 2 * (x - i));
  const v = (z - j) ** 2 * (3 - 2 * (z - j));
  return (azar(i, j) * (1 - u) + azar(i + 1, j) * u) * (1 - v) + (azar(i, j + 1) * (1 - u) + azar(i + 1, j + 1) * u) * v;
}

/** A road that winds from one place to another (`onda`: how far it strays, and to which side first). */
function camino(a: Punto, b: Punto, onda: number): Punto[] {
  const d = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    const s = Math.sin(t * TAU) * onda;
    return { x: a.x + (b.x - a.x) * t - ((b.z - a.z) / d) * s, z: a.z + (b.z - a.z) * t + ((b.x - a.x) / d) * s };
  });
}

/** The ways to one place: at each cell, how far it is still (fifths of a cell; −1: no way). */
export type Campo = Int32Array;
const VECINOS = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]] as const;
const CAMPOS_GUARDADOS = 48;
const CAMPOS_FAUNA = 10;

export class Terreno {
  readonly radio: number;
  /** Cells on a side, and what each one is. */
  readonly lado: number;
  readonly celdas: Uint8Array;
  readonly bases: readonly Punto[];
  readonly puntos: readonly Punto[];
  /** The habitats, and at each cell which one it belongs to (its place in the list + 1; 0: none). */
  habitats: readonly HabitatCampo[] = [];
  readonly deHabitat: Uint8Array;
  /** At each cell, what it lies under (`SECO`, `SUMERGIDO`, `SUBTERRANEO`): that of the side whose land it is. */
  readonly mar: Uint8Array;
  private readonly campos = new Map<number, Campo>();
  private readonly camposFauna = new Map<number, Campo>();

  /** The sides whose land is a gorge (santuarios-guerra.ts `canones`), and those whose land is under water, or underground (`medio`). */
  constructor(readonly n: number, canones: ReadonlySet<number> = new Set(), private readonly aguas: ReadonlySet<number> = new Set(), private readonly cuevas: ReadonlySet<number> = new Set()) {
    this.radio = radioCampo(n);
    this.bases = basesDe(n);
    this.puntos = puntosClave(n);
    this.lado = Math.ceil((this.radio * 2) / MAPA.celdaM) + 2;
    this.celdas = new Uint8Array(this.lado * this.lado);
    this.deHabitat = new Uint8Array(this.lado * this.lado);
    this.mar = new Uint8Array(this.lado * this.lado);
    this.dibuja();
    this.cierraSueltos();
    const bosque = this.barrera ? this.celdas.slice() : undefined;
    if (canones.size) this.encanona(canones);
    if (aguas.size || cuevas.size) this.inunda();
    if (bosque) this.abreFauna(bosque);
  }

  /** The column or row of a coordinate, and the middle of one. */
  indice(v: number): number {
    return Math.floor(v / MAPA.celdaM + this.lado / 2);
  }
  medio(i: number): number {
    return (i + 0.5 - this.lado / 2) * MAPA.celdaM;
  }
  celda(x: number, z: number): number {
    const i = this.indice(x);
    const j = this.indice(z);
    return i < 0 || j < 0 || i >= this.lado || j >= this.lado ? -1 : j * this.lado + i;
  }
  /**
   * Whose land key place `k` (of `puntos`) stands on: the one near a base, its side's; each of those between two bases,
   * one side's (one each, so every side has two); the centre, nobody's.
   */
  ladoPunto(k: number): number | undefined {
    return k === 0 ? undefined : (k - 1) % this.bases.length;
  }
  /** Whose land a point is: the nearest base's, the border between two crooked; the clearing of a key place, all its side's. */
  dueno(x: number, z: number): number {
    for (let k = 1; k < this.puntos.length; k++) if (Math.hypot(x - this.puntos[k]!.x, z - this.puntos[k]!.z) < COMANDANTE.claroM) return this.ladoPunto(k)!;
    const dx = x + (ruido(x / 26, z / 26) - 0.5) * 60;
    const dz = z + (ruido(x / 26 + 40, z / 26) - 0.5) * 60;
    let mejor = 0;
    let dm = Infinity;
    this.bases.forEach((b, i) => {
      const d = Math.hypot(dx - b.x, dz - b.z);
      if (d < dm) (dm = d), (mejor = i);
    });
    return mejor;
  }
  /** What a point lies under: its side's own medium. The middle is nobody's, and in the open air unless every side is of the same other one. */
  bajo(x: number, z: number): number {
    const k = this.celda(x, z);
    return k < 0 ? SECO : this.mar[k]!;
  }
  bajoAgua(x: number, z: number): boolean {
    return this.bajo(x, z) === SUMERGIDO;
  }
  bajoTierra(x: number, z: number): boolean {
    return this.bajo(x, z) === SUBTERRANEO;
  }
  private medioDe(lado: number): number {
    return this.aguas.has(lado) ? SUMERGIDO : this.cuevas.has(lado) ? SUBTERRANEO : SECO;
  }
  /** Whether two media meet on this field (then the barrier stands between them). */
  get barrera(): boolean {
    return this.bases.some((_, i) => this.medioDe(i) !== this.medioDe(0));
  }
  /** What there is at a point (outside the field, mountain). */
  tipo(x: number, z: number): number {
    const k = this.celda(x, z);
    return k < 0 ? MONTANA : this.celdas[k]!;
  }
  libre(x: number, z: number): boolean {
    return this.tipo(x, z) === LIBRE;
  }
  /** The habitat a point lies in. */
  habitatEn(x: number, z: number): HabitatCampo | undefined {
    const k = this.celda(x, z);
    return k < 0 ? undefined : this.habitats[this.deHabitat[k]! - 1];
  }

  private dibuja(): void {
    const { n, bases, puntos } = this;
    const [centro, ...otros] = puntos as [Punto, ...Punto[]];
    const cerca = otros.slice(0, n);
    const entre = otros.slice(n);
    const caminos: { readonly c: readonly Punto[]; readonly m: number }[] = [];
    bases.forEach((b, i) => {
      const frente = Math.atan2(-b.z, -b.x);
      const puerta = (s: number): Punto => {
        const q = polar(MAPA.claroBaseM + MAPA.muroBaseM + 14, frente + s * (n <= 3 ? MAPA.salida.pocos : MAPA.salida.muchos));
        return { x: b.x + q.x, z: b.z + q.z };
      };
      // Which side of its own way to the middle a place lies on.
      const lado = (p: Punto) => Math.sign((-b.x) * (p.z - b.z) - (-b.z) * (p.x - b.x)) || 1;
      const suyo = cerca[i]!;
      const ida = entre[i]!;
      const vuelta = entre[(i + 1) % n]!;
      const [s1, s2] = [puerta(lado(suyo)), puerta(-lado(suyo))];
      const pon = (a: Punto, c: Punto, onda: number, m: number = MAPA.caminoM) => caminos.push({ c: camino(a, c, onda), m });
      caminos.push({ c: [b, s1], m: MAPA.caminoM }, { c: [b, s2], m: MAPA.caminoM });
      pon(s1, suyo, 6);
      pon(suyo, ida, 10);
      pon(suyo, centro, 14, MAPA.pasoM);
      pon(s2, vuelta, 16);
      if (n > 2) pon(ida, centro, 24, MAPA.pasoM);
    });
    // The same noise seen from every side: the field turned is itself.
    const giros = Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU), Math.sin((i / n) * TAU)] as const);
    const igual = (x: number, z: number, m: number, o: number): number =>
      0.5 + giros.reduce((s, [c, d]) => s + ruido((x * c - z * d) / m + o, (x * d + z * c) / m + o) - 0.5, 0) / Math.sqrt(n);
    this.habitats = this.sitios(caminos);
    const sobra = this.traza(caminos);
    const guaridas = this.habitats.filter((h) => h.nucleo === "guarida");
    for (let j = 0; j < this.lado; j++) for (let i = 0; i < this.lado; i++) {
      const x = this.medio(i);
      const z = this.medio(j);
      const k = j * this.lado + i;
      const d = Math.hypot(x, z);
      if (d > this.radio) {
        this.celdas[k] = MONTANA;
        continue;
      }
      // What grows wild: mountains, woods round them and meadows between.
      const alto = igual(x, z, 46, 3) * 0.7 + igual(x, z, 17, 11) * 0.3;
      let t = alto > 0.6 ? MONTANA : alto > 0.5 ? BOSQUE : LIBRE;
      const mella = (igual(x, z, 9, 0) - 0.5) * 7;
      if (d > this.radio - 12 + mella) t = MONTANA;
      // The walls: round each base (wood behind it), thickest in front; round the middle.
      const db = Math.min(...bases.map((b) => Math.hypot(x - b.x, z - b.z)));
      if (db < MAPA.claroBaseM + MAPA.muroBaseM + mella) t = MONTANA;
      if (d < COMANDANTE.claroM + MAPA.muroCentroM + mella) t = MONTANA;
      // An abomination's lair is closed in by woods: one goes in by the roads and paths that cross them.
      if (t === LIBRE && guaridas.some((h) => Math.hypot(x - h.x, z - h.z) < h.radioM + HABITATS.cercoM + mella)) t = BOSQUE;
      // What is open: bases, key places and roads.
      const dp = Math.min(...puntos.map((p) => Math.hypot(x - p.x, z - p.z)));
      if (db < MAPA.claroBaseM || dp < COMANDANTE.claroM || sobra[k]! > -mella * 0.35) t = LIBRE;
      if (dp < COMANDANTE.radioM) t = COMANDANTE_AGUA;
      // The habitats: a clearing each, and its pool or its rock.
      this.habitats.forEach((h, q) => {
        const dh = Math.hypot(x - h.x, z - h.z);
        if (dh >= h.radioM + mella * 0.6) return;
        t = h.nucleo && dh < h.nucleoM + mella * 0.3 ? (h.nucleo === "agua" ? AGUA : MONTANA) : LIBRE;
        this.deHabitat[k] = q + 1;
      });
      this.celdas[k] = t;
    }
  }

  /**
   * Where the habitats go: on the first side's land, each slot at the spot farthest from the ones already placed, off
   * every road, wall and key place but near a road; then the same turned round for every other side. Each adds its own
   * path from the nearest road to `caminos`.
   */
  private sitios(caminos: { readonly c: readonly Punto[]; readonly m: number }[]): HabitatCampo[] {
    const { n, bases, puntos } = this;
    const muro = MAPA.claroBaseM + MAPA.muroBaseM;
    const centro = COMANDANTE.claroM + MAPA.muroCentroM;
    // The roads, a point every few metres; a path may start only from those outside every wall.
    const via: { readonly x: number; readonly z: number; readonly fuera: boolean }[] = [];
    for (const { c } of caminos) for (let q = 1; q < c.length; q++) {
      const [a, b] = [c[q - 1]!, c[q]!];
      const pasos = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 5));
      for (let i = 0; i <= pasos; i++) {
        const [x, z] = [a.x + ((b.x - a.x) * i) / pasos, a.z + ((b.z - a.z) * i) / pasos];
        via.push({ x, z, fuera: Math.hypot(x, z) > centro + 12 && bases.every((o) => Math.hypot(x - o.x, z - o.z) > muro + 12) });
      }
    }
    // Every spot of the first side's land, with how far the nearest road is, and the nearest one a path may start from.
    const medio = Math.PI / n;
    const paso = 8;
    const sitios: { readonly x: number; readonly z: number; readonly d0: number; readonly dv: number; readonly a: Punto; readonly da: number; readonly base: number; readonly punto: number }[] = [];
    for (let z = -this.radio; z <= this.radio; z += paso) for (let x = -this.radio; x <= this.radio; x += paso) {
      const d0 = Math.hypot(x, z);
      // Its own land: the nearest base is its own.
      const giro = Math.atan2(x, z);
      if (d0 > this.radio - 30 || d0 < centro + 30 || giro >= medio || giro < -medio) continue;
      let dv = Infinity;
      let da = Infinity;
      let a = via[0]!;
      for (const v of via) {
        const d = Math.hypot(x - v.x, z - v.z);
        if (d < dv) dv = d;
        if (v.fuera && d < da) (da = d), (a = v);
      }
      sitios.push({ x, z, d0, dv, a, da, base: Math.min(...bases.map((o) => Math.hypot(x - o.x, z - o.z))), punto: Math.min(...puntos.map((o) => Math.hypot(x - o.x, z - o.z))) });
    }
    const [cerca, lejos] = HABITATS.juntoM;
    const giros = Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU), Math.sin((i / n) * TAU)] as const);
    const puestos: HabitatCampo[] = [];
    HABITATS.huecos.forEach((h, hueco) => {
      // Smaller where the full size has no room.
      for (const e of [1, 0.85, 0.7]) {
        const R = h.radioM * e;
        let mejor: (typeof sitios)[number] | undefined;
        let vm = -Infinity;
        for (const s of sitios) {
          if (s.d0 > this.radio - 18 - R || s.d0 < centro + R + 8 || 2 * s.d0 * Math.sin(medio) < 2 * R + HABITATS.entreM || s.base < muro + R + 4 || s.punto < COMANDANTE.claroM + R + 4) continue;
          // Its core off every road, and a road near.
          if (s.dv < MAPA.caminoM + h.nucleoM * e + cerca || s.da > MAPA.caminoM + R + lejos) continue;
          // Its path stays outside the walls too.
          const enMuro = (f: number): boolean => {
            const [px, pz] = [s.x + (s.a.x - s.x) * f, s.z + (s.a.z - s.z) * f];
            return Math.hypot(px, pz) < centro + HABITATS.sendaM + 6 || bases.some((o) => Math.hypot(px - o.x, pz - o.z) < muro + HABITATS.sendaM + 6);
          };
          if ([0.15, 0.3, 0.45, 0.6, 0.75, 0.9].some(enMuro)) continue;
          let v = 90;
          let cabe = true;
          // From the ones already placed, on every side's land.
          for (const o of puestos) for (const [c, d] of giros) {
            const q = Math.hypot(s.x - (o.x * c - o.z * d), s.z - (o.x * d + o.z * c)) - R - o.radioM;
            if (q < HABITATS.entreM) cabe = false;
            v = Math.min(v, q);
          }
          // Far from the others, and off the road if there is room.
          v += Math.min(s.dv, MAPA.caminoM + R + cerca) - s.base * 0.001;
          if (cabe && v > vm) (vm = v), (mejor = s);
        }
        if (!mejor) continue;
        puestos.push({ lado: 0, hueco, x: mejor.x, z: mejor.z, radioM: R, nucleoM: h.nucleoM * e, ...(h.nucleo ? { nucleo: h.nucleo } : {}) });
        caminos.push({ c: [mejor, mejor.a], m: HABITATS.sendaM });
        return;
      }
    });
    const senda = caminos.slice(-puestos.length);
    return giros.flatMap(([c, d], lado) => {
      const gira = (p: Punto): Punto => ({ x: p.x * c - p.z * d, z: p.x * d + p.z * c });
      if (lado) for (const s of senda) caminos.push({ c: s.c.map(gira), m: s.m });
      return puestos.map((h) => ({ ...h, lado, ...gira(h) }));
    });
  }

  /** At each cell, how far inside the nearest road's edge it is (m; −99: far from any). */
  private traza(caminos: readonly { readonly c: readonly Punto[]; readonly m: number }[]): Float32Array {
    const s = new Float32Array(this.lado * this.lado).fill(-99);
    for (const { c, m } of caminos) for (let q = 1; q < c.length; q++) {
      const a = c[q - 1]!;
      const b = c[q]!;
      const [dx, dz] = [b.x - a.x, b.z - a.z];
      const r = m + 6;
      for (let j = Math.max(0, this.indice(Math.min(a.z, b.z) - r)); j <= Math.min(this.lado - 1, this.indice(Math.max(a.z, b.z) + r)); j++)
        for (let i = Math.max(0, this.indice(Math.min(a.x, b.x) - r)); i <= Math.min(this.lado - 1, this.indice(Math.max(a.x, b.x) + r)); i++) {
          const [x, z] = [this.medio(i) - a.x, this.medio(j) - a.z];
          const t = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz || 1)));
          const k = j * this.lado + i;
          s[k] = Math.max(s[k]!, m - Math.hypot(x - dx * t, z - dz * t));
        }
    }
    return s;
  }

  /** A meadow no road reaches is wood: whatever looks open can be walked to. */
  private cierraSueltos(): void {
    const b = this.bases[0]!;
    // Away from the building: any cell of the base's ground does.
    const c = this.campoA(b.x, b.z);
    this.campos.clear();
    for (let k = 0; k < c.length; k++) if (this.celdas[k] === LIBRE && c[k]! < 0) this.celdas[k] = BOSQUE;
  }

  /**
   * A gorge's land: most of its woods are rock, so that its roads run between walls. Nobody of a side walks either, so
   * the ways, and what is seen, are the same as in any other land; some pines are left.
   */
  private encanona(lados: ReadonlySet<number>): void {
    for (let k = 0; k < this.celdas.length; k++) {
      if (this.celdas[k] !== BOSQUE) continue;
      const [x, z] = [this.medio(k % this.lado), this.medio(Math.floor(k / this.lado))];
      if (ruido(x / 19 + 7, z / 19) < 0.68 && lados.has(this.dueno(x, z))) this.celdas[k] = MONTANA;
    }
  }

  /**
   * Each side's land takes its medium, and THE NATURAL BARRIER stands where two of them meet (Berón 2026-12-27: «una barrera
   * natural entre el mapa de agua y los demás en caso que no sean del mismo tipo»; and the underground's, «una barrera que cruzar si le toca con un aire o tierra o agua»): the woods along it are reef, so it is
   * gone through by the roads and meadows, both ways and by anyone. Nobody walked those woods: the ways are the same as
   * in any other field. Two sides of the same medium, side by side, share it.
   */
  private inunda(): void {
    const { lado, mar, celdas, barrera } = this;
    const seco = COMANDANTE.claroM + MAPA.muroCentroM;
    for (let k = 0; k < mar.length; k++) {
      const [x, z] = [this.medio(k % lado), this.medio(Math.floor(k / lado))];
      const suyo = this.habitats[this.deHabitat[k]! - 1]?.lado ?? this.dueno(x, z);
      mar[k] = !barrera || Math.hypot(x, z) >= seco ? this.medioDe(suyo) : SECO;
    }
    if (!barrera) return;
    this.sinCharcos();
    const r = MAPA.arrecifeCeldas;
    for (let j = r; j < lado - r; j++) for (let i = r; i < lado - r; i++) {
      const k = j * lado + i;
      if (celdas[k] !== BOSQUE) continue;
      let junto = false;
      for (let b = -r; b <= r && !junto; b++) for (let a = -r; a <= r; a++) if (mar[k + b * lado + a] !== mar[k]) junto = true;
      if (junto) celdas[k] = MONTANA;
    }
  }

  /** The border is crooked: a pocket of one medium cut off inside the other, too small for a barrier of its own, joins what is round it. */
  private sinCharcos(): void {
    const { lado, mar } = this;
    const visto = new Uint8Array(mar.length);
    for (let k0 = 0; k0 < mar.length; k0++) {
      if (visto[k0]) continue;
      const trozo = [k0];
      // How much of its edge each other medium has.
      const junto = [0, 0, 0];
      visto[k0] = 1;
      for (const k of trozo) for (const [a, b] of VECINOS.slice(0, 4)) {
        const [i, j] = [(k % lado) + a, Math.floor(k / lado) + b];
        const q = j * lado + i;
        if (i < 0 || j < 0 || i >= lado || j >= lado) continue;
        if (mar[q] !== mar[k0]) junto[mar[q]!]!++;
        if (visto[q] || mar[q] !== mar[k0]) continue;
        visto[q] = 1;
        trozo.push(q);
      }
      if (trozo.length < MAPA.charcoCeldas) for (const k of trozo) mar[k] = junto.indexOf(Math.max(...junto));
    }
  }

  /**
   * With a barrier the animals keep to their own medium, so each land needs a way of its own between its habitats: where
   * the gorge's or the reef's rock closed it, a strip of the wood that was there (`antes`) stays wood. People never walked it.
   */
  private abreFauna(antes: Uint8Array): void {
    const { lado, mar, celdas } = this;
    const lejos = this.lejosDeObra();
    this.bases.forEach((_, de) => {
      const [casa, ...otros] = this.habitats.filter((h) => h.lado === de);
      if (!casa) return;
      const fin = this.celdaJunto(casa);
      const abierto = antes.map((v, k) => {
        if ((v !== LIBRE && v !== BOSQUE) || mar[k] !== mar[fin] || !lejos(k)) return 0;
        // Off the very border: there, all that was wood is reef.
        return +(celdas[k] === LIBRE || [1, -1, lado, -lado].every((d) => mar[k + d] === mar[k]));
      });
      const c = this.dial(fin, abierto);
      const abre = (k: number) => void (celdas[k] === MONTANA && (celdas[k] = BOSQUE));
      for (const h of otros) {
        let k = this.celdaJunto(h);
        while (c[k]! > 0) {
          const paso = VECINOS.find(([a, b, d]) => c[k + b * lado + a] === c[k]! - d && (!a || !b || (abierto[k + a] && abierto[k + b * lado])))!;
          const [a, b] = paso;
          abre(k + a), abre(k + b * lado), abre((k += b * lado + a));
        }
      }
    });
  }
  /** Open ground beside a habitat's core. */
  private celdaJunto(h: HabitatCampo): number {
    const q = this.pisable(h.x + h.nucleoM + 8, h.z);
    return this.celda(q.x, q.z);
  }
  /** Whether a cell is off the bases and off each plot of the key places. */
  private lejosDeObra(): (k: number) => boolean {
    const solares = this.puntos.flatMap(solaresPunto);
    const obra = Math.max(...Object.entries(RADIO).filter(([k]) => k !== "principal").map(([, r]) => r));
    return (k) => {
      const [px, pz] = [this.medio(k % this.lado), this.medio(Math.floor(k / this.lado))];
      return this.bases.every((b) => Math.hypot(px - b.x, pz - b.z) > MAPA.claroBaseM) && solares.every((p) => Math.hypot(px - p.x, pz - p.z) > obra);
    };
  }

  /** The nearest point one can stand on. */
  pisable(x: number, z: number): Punto {
    if (this.libre(x, z)) return { x, z };
    const i0 = this.indice(x);
    const j0 = this.indice(z);
    let mejor: Punto = this.bases[0]!;
    let dm = Infinity;
    for (let r = 1; r < this.lado; r++) {
      // One ring more once found: a corner of this one may be farther than the next one's side.
      if ((r - 1) * MAPA.celdaM > dm) break;
      for (let a = -r; a <= r; a++) for (const [i, j] of [[i0 + a, j0 - r], [i0 + a, j0 + r], [i0 - r, j0 + a], [i0 + r, j0 + a]] as const) {
        if (i < 0 || j < 0 || i >= this.lado || j >= this.lado || this.celdas[j * this.lado + i] !== LIBRE) continue;
        const q = { x: this.medio(i), z: this.medio(j) };
        const d = Math.hypot(q.x - x, q.z - z);
        if (d < dm) (dm = d), (mejor = q);
      }
    }
    return mejor;
  }

  /** Whether one goes straight from a point to another (`ver`: whether one sees it, over the water commanders). */
  recto(x0: number, z0: number, x1: number, z1: number, ver = false): boolean {
    const d = Math.hypot(x1 - x0, z1 - z0);
    const pasos = Math.ceil(d / (MAPA.celdaM / 2));
    for (let i = 1; i <= pasos; i++) {
      const t = this.tipo(x0 + ((x1 - x0) * i) / pasos, z0 + ((z1 - z0) * i) / pasos);
      if (t !== LIBRE && !(ver && seVeSobre(t))) return false;
    }
    return true;
  }

  /** The field of distances to a place (kept: a whole troop goes by the same one). */
  campoA(x: number, z: number): Campo {
    const p = this.pisable(x, z);
    const fin = this.celda(p.x, p.z);
    const ya = this.campos.get(fin);
    if (ya) {
      this.campos.delete(fin);
      this.campos.set(fin, ya);
      return ya;
    }
    const c = this.dial(fin, this.celdas.map((v) => +(v === LIBRE)));
    this.campos.set(fin, c);
    if (this.campos.size > CAMPOS_GUARDADOS) this.campos.delete(this.campos.keys().next().value!);
    return c;
  }

  /**
   * The ways of the animals to a place: they walk the woods too (no wall of ours holds them: Berón 2026-12-27, «se deben
   * mover libremente por el mapa»), but keep off the mountains, the water, the bases and each plot of the key places
   * (between two plots they pass: a road may have no other way on), and in their own medium: a fish does not go through
   * the barrier, nor a lion. A few kept, like the troops'.
   */
  campoFauna(x: number, z: number): Campo {
    const fin = this.celda(x, z);
    let c = this.camposFauna.get(fin);
    if (c) {
      this.camposFauna.delete(fin);
      this.camposFauna.set(fin, c);
      return c;
    }
    const lejos = this.lejosDeObra();
    const abierto = this.celdas.map((v, k) => +((v === LIBRE || v === BOSQUE) && this.mar[k] === this.mar[fin] && lejos(k)));
    abierto[fin] = 1;
    this.camposFauna.set(fin, (c = this.dial(fin, abierto)));
    if (this.camposFauna.size > CAMPOS_FAUNA) this.camposFauna.delete(this.camposFauna.keys().next().value!);
    return c;
  }

  /** The field of distances to a cell over the open ones (1). */
  private dial(fin: number, abierto: Uint8Array): Campo {
    const { lado } = this;
    const c = new Int32Array(lado * lado).fill(-1);
    // Dial's: one bag per distance, the steps cost 5 or 7.
    const sacos: number[][] = Array.from({ length: 8 }, () => []);
    c[fin] = 0;
    sacos[0]!.push(fin);
    let quedan = 1;
    for (let d = 0; quedan > 0; d++) {
      const saco = sacos[d % 8]!;
      for (let q = 0; q < saco.length; q++) {
        const k = saco[q]!;
        quedan--;
        if (c[k] !== d) continue;
        const i = k % lado;
        const j = (k - i) / lado;
        for (const [a, b, paso] of VECINOS) {
          const ni = i + a;
          const nj = j + b;
          if (ni < 0 || nj < 0 || ni >= lado || nj >= lado) continue;
          const nk = nj * lado + ni;
          if (!abierto[nk] || (c[nk]! >= 0 && c[nk]! <= d + paso)) continue;
          // Never across a corner.
          if (a && b && (!abierto[j * lado + ni] || !abierto[nj * lado + i])) continue;
          c[nk] = d + paso;
          sacos[(d + paso) % 8]!.push(nk);
          quedan++;
        }
      }
      saco.length = 0;
    }
    return c;
  }

  /** How far on foot from a point to a place (m; infinite: no way). */
  distancia(x: number, z: number, a: Punto): number {
    const p = this.pisable(x, z);
    const d = this.campoA(a.x, a.z)[this.celda(p.x, p.z)]!;
    return d < 0 ? Infinity : (d / 5) * MAPA.celdaM;
  }

  /** The next point to walk to, straight, on the way from here to a place. */
  siguiente(x: number, z: number, a: Punto): Punto {
    if (this.recto(x, z, a.x, a.z)) return a;
    const c = this.campoA(a.x, a.z);
    const p = this.pisable(x, z);
    let k = this.celda(p.x, p.z);
    let va = p;
    // As far along the way as one can go in a straight line.
    for (let paso = 0; paso < 14 && c[k]! > 0; paso++) {
      const i = k % this.lado;
      const j = (k - i) / this.lado;
      let mejor = k;
      for (const [di, dj] of VECINOS) {
        const nk = (j + dj) * this.lado + i + di;
        const d = c[nk] ?? -1;
        if (d >= 0 && d < c[mejor]! && (!di || !dj || (this.celdas[j * this.lado + i + di] === LIBRE && this.celdas[(j + dj) * this.lado + i] === LIBRE))) mejor = nk;
      }
      if (mejor === k) break;
      k = mejor;
      const q = { x: this.medio(k % this.lado), z: this.medio(Math.floor(k / this.lado)) };
      if (paso > 0 && !this.recto(x, z, q.x, q.z)) break;
      va = q;
    }
    return va;
  }
}
