import { SALAS_ANCHAS_CONVIVENCIA } from "../data/convivencia-obstaculos";
import { SALAS_ANCHAS_RESIDENCIAS } from "../data/residencias-obstaculos";
import { PLANTA_MATRIZ, PLANTA_SAB002, PLANTA_SAB006, type PlantaInterior } from "../data/interiores-planta";
import { SALAS_INTERIORES, SALAS_INTERIOR_SAB002, SALAS_INTERIOR_SAB006, sueloSala, techoSala, type SalaInterior } from "./salas-interiores";

/**
 * EL INTERIOR DE UN EDIFICIO, UNO SOLO (Berón 2026-12-26: «sería ideal si en su lugar existieran caminos abiertos hacia las
 * demás salas… que solo se renderice lo cercano… solo dejaríamos el aro luminoso de la entrada al edificio y el de
 * salida»). Todas sus salas están en un mismo plano, unidas por pasillos cubiertos que se andan: de puerta a puerta, sin
 * botones. Hay una entrada y una salida, en el mismo sitio. La escena (adapters/three/escena-interior.ts) solo trae y
 * dibuja la sala donde se está y las contiguas (`cercanas`).
 *
 * Dos formas: las salas de una sola puerta (Convivencia, Residencias) dan a una galería común con su vestíbulo; las que
 * tienen varias (SAB-002, SAB-006, Matriz) se unen de dos en dos (data/interiores-planta.ts).
 *
 * El plano: metros, x al este, y al norte (en la escena, x y −z), el suelo a 0. Puro.
 */
export interface Punto {
  readonly x: number;
  readonly y: number;
}

/** An open doorway of a room, in the room's own plan: from a clear spot inside it (`desde`), straight out (`dir`, unit). */
export interface Hueco {
  readonly desde: Punto;
  readonly dir: Punto;
  /** From `desde`: how far the wall is, and how far the room's model reaches (past it, only the corridor), m. */
  readonly muro: number;
  readonly fuera: number;
}

export interface SalaEnPlano extends Punto {
  readonly sala: SalaInterior;
  /** How its plan is turned, radians. */
  readonly giro: number;
  /** The radius its model takes up. */
  readonly fuera: number;
  readonly huecos: readonly Hueco[];
}

/** A stretch one walks between rooms: along `eje`, `medio` metres to each side. */
export interface Tramo {
  readonly eje: readonly Punto[];
  readonly medio: number;
  readonly alto: number;
  /** The doorways at its first and last points, if it ends in a room (where its own floor and walls begin). */
  readonly extremos: readonly [ExtremoTramo | undefined, ExtremoTramo | undefined];
}
export interface ExtremoTramo {
  readonly sala: string;
  readonly hueco: Hueco;
}

/** With her feet over this, m, she does not pass through a doorway: the wall above it is in the way. */
const BAJO_DINTEL = 2.5;
/** Half the width walked through a door and along a corridor: three abreast (docs/design/reglas.md §2.15), m. */
export const MEDIO_PASILLO = 1.1;
export const ALTO_PASILLO = 3;
/** How near the way out she must stand for its button, m. */
export const ALCANCE_SALIDA = 2.4;
/** Rooms with a door nearer than this are neighbours too, m; and how many are on at once, hers included. */
const CERCA = 24;
export const SALAS_A_LA_VEZ = 5;
/** A closed door (its room not yet here) stops her this far before its wall, m. */
const ANTE_PUERTA = 0.5;

const RAD = Math.PI / 180;
const girar = (p: Punto, a: number): Punto => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });
export const enPlano = (s: SalaEnPlano, p: Punto): Punto => {
  const q = girar(p, s.giro);
  return { x: q.x + s.x, y: q.y + s.y };
};
export const enLocal = (s: SalaEnPlano, x: number, y: number): Punto => girar({ x: x - s.x, y: y - s.y }, -s.giro);
/** A point of a doorway, `d` metres out from its inside spot. */
const alSalir = (h: Hueco, d: number): Punto => ({ x: h.desde.x + h.dir.x * d, y: h.desde.y + h.dir.y * d });

function distancia(eje: readonly Punto[], x: number, y: number): number {
  let m = Infinity;
  for (let i = 1; i < eje.length; i++) {
    const [a, b] = [eje[i - 1]!, eje[i]!];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    m = Math.min(m, Math.hypot(x - a.x - dx * t, y - a.y - dy * t));
  }
  return m;
}
export const enTramo = (t: Tramo, x: number, y: number, margen = 0): boolean => distancia(t.eje, x, y) <= t.medio + margen;

export class InteriorEdificio {
  private readonly porId: ReadonlyMap<string, SalaEnPlano>;
  /** Which rooms a corridor joins to which. */
  private readonly unidas = new Map<string, Set<string>>();

  constructor(
    /** The building, as its site is called (sabana/data/sab-map.ts). */
    readonly id: string,
    readonly salas: readonly SalaEnPlano[],
    readonly tramos: readonly Tramo[],
    /** The one way in and out: where she appears, looking at `mira`, and where «Salir» is offered. */
    readonly entrada: Punto & { readonly mira: Punto },
    /** The street door is a corridor's end (a leaf closes it), not a spot of a room. */
    readonly vestibulo: boolean,
  ) {
    this.porId = new Map(salas.map((s) => [s.sala.id, s]));
    for (const { extremos: [a, b] } of tramos) {
      if (!a || !b) continue;
      for (const [p, q] of [[a.sala, b.sala], [b.sala, a.sala]] as const) (this.unidas.get(p) ?? this.unidas.set(p, new Set()).get(p)!).add(q);
    }
  }

  sala(id: string): SalaEnPlano | undefined {
    return this.porId.get(id);
  }

  /** The room she is in, or none (in a corridor). */
  en(x: number, y: number): SalaEnPlano | undefined {
    return this.salas.find((s) => this.dentroDe(s, x, y));
  }

  /** The room she is in or, in a corridor, the nearest by its doors. */
  masCercana(x: number, y: number): SalaEnPlano {
    return this.en(x, y) ?? this.salas.reduce((a, b) => (this.aPuerta(b, x, y) < this.aPuerta(a, x, y) ? b : a));
  }

  private aPuerta(s: SalaEnPlano, x: number, y: number): number {
    return Math.min(...s.huecos.map((h) => {
      const p = enPlano(s, alSalir(h, h.fuera));
      return Math.hypot(p.x - x, p.y - y);
    }));
  }

  /**
   * The rooms to have on: hers first (in a corridor, the ones at its ends), those a corridor joins to it, and those with
   * a door near her; the nearest few.
   */
  cercanas(x: number, y: number): readonly SalaEnPlano[] {
    const aqui = this.en(x, y);
    const suyas = aqui && this.unidas.get(aqui.sala.id);
    const puntas = new Set(this.tramos.filter((t) => enTramo(t, x, y)).flatMap((t) => t.extremos.map((q) => q?.sala)));
    return this.salas
      .map((s) => ({ s, d: s === aqui ? -2 : puntas.has(s.sala.id) ? -1 : this.aPuerta(s, x, y) }))
      .filter(({ s, d }) => d < CERCA || suyas?.has(s.sala.id))
      .sort((a, b) => a.d - b.d)
      .slice(0, SALAS_A_LA_VEZ)
      .map(({ s }) => s);
  }

  /**
   * Her floor with her feet at `pies`, or undefined where something stops her. abierta: whether a room is on; one that
   * is not has its doors closed (she walks inside it all the same, if the Mapa left her there).
   */
  suelo(x: number, y: number, pies = 0, abierta: (id: string) => boolean = () => true): number | undefined {
    for (const s of this.salas) {
      if (Math.hypot(x - s.x, y - s.y) > s.fuera + 2 || abierta(s.sala.id)) continue;
      const p = enLocal(s, x, y);
      for (const h of s.huecos) {
        const [dx, dy] = [p.x - h.desde.x, p.y - h.desde.y];
        const d = dx * h.dir.x + dy * h.dir.y;
        if (d > h.muro - 0.4 && d < h.muro + ANTE_PUERTA && Math.abs(dx * h.dir.y - dy * h.dir.x) < 2) return undefined;
      }
    }
    const pasillo = pies < BAJO_DINTEL && this.tramos.some((t) => enTramo(t, x, y));
    if (pasillo && pies < 1.2) return 0;
    for (const s of this.salas) {
      if (Math.hypot(x - s.x, y - s.y) > s.fuera) continue;
      const p = enLocal(s, x, y);
      const h = sueloSala(s.sala, p.x, p.y, pies);
      if (h !== undefined) return h;
    }
    // (flying in a corridor, its floor is still under her)
    return pasillo ? 0 : undefined;
  }

  /** The ceiling over a point: its room's or its corridor's, the higher where both reach; in a doorway, where only the corridor has a floor, the corridor's. */
  techo(x: number, y: number): number {
    let t = 0;
    for (const s of this.salas) if (this.dentroDe(s, x, y) && !this.enElUmbral(s, x, y)) t = Math.max(t, this.techoDe(s, x, y));
    for (const q of this.tramos) if (enTramo(q, x, y, 0.05)) t = Math.max(t, q.alto);
    return t || ALTO_PASILLO;
  }
  private enElUmbral(s: SalaEnPlano, x: number, y: number): boolean {
    const p = enLocal(s, x, y);
    return sueloSala(s.sala, p.x, p.y, 0) === undefined && this.tramos.some((q) => enTramo(q, x, y));
  }
  private techoDe(s: SalaEnPlano, x: number, y: number): number {
    const p = enLocal(s, x, y);
    return techoSala(s.sala, p.x, p.y);
  }
  /** Within the room's walls (its shape in plan, a hand past the floor she walks). */
  private dentroDe(s: SalaEnPlano, x: number, y: number): boolean {
    if (Math.hypot(x - s.x, y - s.y) > s.fuera + 1) return false;
    const p = enLocal(s, x, y);
    const f = s.sala.forma;
    if (f.tipo === "redonda") return Math.hypot(p.x, p.y) <= f.r + 0.3;
    return (p.x / (f.a + 0.2)) ** 2 + (p.y / (f.b + 0.2)) ** 2 <= 1 || (!!f.cuello && p.x >= 0 && p.x <= f.cuello.hasta + 0.2 && Math.abs(p.y) <= f.cuello.medio + 0.2);
  }

  /** The third-person camera kept in the building: pulled towards her until it is in a room or a corridor, under its ceiling. (z: up.) */
  camara(ojo: Punto & { readonly z: number }, cam: Punto & { readonly z: number }): { x: number; y: number; z: number } {
    const libre = (p: Punto & { readonly z: number }): boolean =>
      this.salas.some((s) => this.dentroDe(s, p.x, p.y) && p.z <= this.techoDe(s, p.x, p.y) - 0.25) || this.tramos.some((t) => enTramo(t, p.x, p.y, 0.05) && p.z <= t.alto - 0.25);
    // Out from her, as far as all the way there is inside (never across a wall into the next room).
    let ultimo = { x: ojo.x, y: ojo.y, z: ojo.z };
    const n = Math.max(10, Math.ceil(Math.hypot(cam.x - ojo.x, cam.y - ojo.y) / 0.25));
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      const p = { x: ojo.x + (cam.x - ojo.x) * k, y: ojo.y + (cam.y - ojo.y) * k, z: ojo.z + (cam.z - ojo.z) * k };
      if (!libre(p)) break;
      ultimo = p;
    }
    return ultimo;
  }

  /** Whether she stands at the way out. */
  enSalida(x: number, y: number, pies = 0): boolean {
    return pies < 1 && Math.hypot(x - this.entrada.x, y - this.entrada.y) <= ALCANCE_SALIDA;
  }

  /** Where the Mapa leaves her in a room: its usual spot, looking at what it looks at. */
  llegada(id: string): (Punto & { readonly mira: Punto }) | undefined {
    const s = this.porId.get(id);
    return s && { ...enPlano(s, s.sala.llegada), mira: enPlano(s, s.sala.llegada.mira) };
  }
}

/** A doorway at an angle of a round room (degrees, its plan), `dentro` metres from its middle on its inside. */
function radial(s: SalaInterior, grados: number, dentro: number, fuera: number): Hueco {
  const dir = { x: Math.cos(grados * RAD), y: Math.sin(grados * RAD) };
  const r = s.forma.tipo === "redonda" ? s.forma.r : fuera;
  return { desde: { x: dir.x * dentro, y: dir.y * dentro }, dir, muro: r + 0.1 - dentro, fuera: fuera - dentro };
}

/** Rooms with several doors, joined two by two by winding corridors. */
function conPasillos(id: string, prefijo: string, salas: readonly SalaInterior[], planta: PlantaInterior, entra: string): InteriorEdificio {
  const huecos = new Map<string, Hueco[]>();
  const hueco = (n: string, g: number, d: number): Hueco => {
    const h = radial(salas.find((s) => s.id === `${prefijo}:${n}`)!, g, d, planta.salas[n]!.fuera);
    (huecos.get(n) ?? huecos.set(n, []).get(n)!).push(h);
    return h;
  };
  const pares = planta.pasillos.map(([a, ga, da, b, gb, db]) => ({ a, ha: hueco(a, ga, da), b, hb: hueco(b, gb, db) }));
  const enSu = new Map(
    Object.entries(planta.salas).map(([n, p]): [string, SalaEnPlano] => [n, { sala: salas.find((s) => s.id === `${prefijo}:${n}`)!, x: p.x, y: p.y, giro: p.giro * RAD, fuera: p.fuera, huecos: huecos.get(n) ?? [] }]),
  );
  const tramos = pares.map(({ a, ha, b, hb }): Tramo => {
    const [sa, sb] = [enSu.get(a)!, enSu.get(b)!];
    // A Bézier curve from door to door, leaving and arriving square to each wall.
    const [p, q] = [enPlano(sa, alSalir(ha, ha.fuera)), enPlano(sb, alSalir(hb, hb.fuera))];
    const [u, v] = [girar(ha.dir, sa.giro), girar(hb.dir, sb.giro)];
    const d = Math.max(4, Math.hypot(p.x - q.x, p.y - q.y)) * 0.42;
    const curva = Array.from({ length: 25 }, (_, i): Punto => {
      const t = i / 24;
      const [k0, k1, k2, k3] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3];
      return { x: k0 * p.x + k1 * (p.x + u.x * d) + k2 * (q.x + v.x * d) + k3 * q.x, y: k0 * p.y + k1 * (p.y + u.y * d) + k2 * (q.y + v.y * d) + k3 * q.y };
    });
    return { eje: [enPlano(sa, ha.desde), ...curva, enPlano(sb, hb.desde)], medio: MEDIO_PASILLO, alto: ALTO_PASILLO, extremos: [{ sala: sa.sala.id, hueco: ha }, { sala: sb.sala.id, hueco: hb }] };
  });
  const e = enSu.get(entra)!;
  return new InteriorEdificio(id, [...enSu.values()], tramos, { ...enPlano(e, e.sala.llegada), mira: enPlano(e, e.sala.llegada.mira) }, false);
}

/** A room on the gallery: its door, how far its model reaches from its middle, and where on the gallery (its side, or one of its ends). */
interface EnGaleria {
  readonly sala: string;
  readonly hueco: Hueco;
  readonly fuera: number;
  readonly lado: "norte" | "sur" | "este" | "oeste";
  readonly x?: number;
}
const VESTIBULO = 3.4;
/** Rooms with one door, all on a common gallery along x; its vestibule, the way in and out, at the middle of its south side. */
function conGaleria(id: string, salas: readonly SalaInterior[], x0: number, x1: number, medio: number, en: readonly EnGaleria[]): InteriorEdificio {
  // From each door, straight to the gallery's axis: (px, py), leaving the room towards (−dx, −dy).
  const puestas = en.map((g) => {
    const [dx, dy] = { norte: [0, 1], sur: [0, -1], este: [1, 0], oeste: [-1, 0] }[g.lado] as [number, number];
    const boca = { x: g.lado === "este" ? x1 : g.lado === "oeste" ? x0 : g.x!, y: dy * medio };
    const giro = Math.atan2(-dy, -dx) - Math.atan2(g.hueco.dir.y, g.hueco.dir.x);
    // Its doorway's outer point stands just off the gallery's wall.
    const p = girar(alSalir(g.hueco, g.hueco.fuera), giro);
    const s: SalaEnPlano = { sala: salas.find((q) => q.id === g.sala)!, x: boca.x + dx * 0.6 - p.x, y: boca.y + dy * 0.6 - p.y, giro, fuera: g.fuera, huecos: [g.hueco] };
    const tramo: Tramo = { eje: [enPlano(s, g.hueco.desde), { x: boca.x - (dx ? dx * 1 : 0), y: 0 }], medio: MEDIO_PASILLO, alto: ALTO_PASILLO, extremos: [{ sala: g.sala, hueco: g.hueco }, undefined] };
    return { s, tramo };
  });
  const galeria: Tramo = { eje: [{ x: x0 + medio, y: 0 }, { x: x1 - medio, y: 0 }], medio, alto: 3.8, extremos: [undefined, undefined] };
  const vestibulo: Tramo = { eje: [{ x: 0, y: 0 }, { x: 0, y: -medio - VESTIBULO + 1.5 }], medio: 1.5, alto: 3.4, extremos: [undefined, undefined] };
  return new InteriorEdificio(id, puestas.map((p) => p.s), [galeria, vestibulo, ...puestas.map((p) => p.tramo)], { x: 0, y: -medio - 1.4, mira: { x: 0, y: 4 } }, true);
}

/** A doorway of a sheet, in its room made `k` times wider. */
const ensanchado = (h: Hueco, k: number): Hueco => ({ ...h, desde: { x: h.desde.x * k, y: h.desde.y * k }, muro: h.muro * k, fuera: h.fuera * k });

/** The Convivencia's rooms are one shell, their door at the end of its neck. */
const CUELLO: Hueco = { desde: { x: 6.2, y: 0 }, dir: { x: 1, y: 0 }, muro: 1.55, fuera: 2.3 };
const convivencia = (id: string, lado: EnGaleria["lado"], x?: number): EnGaleria => {
  const k = SALAS_ANCHAS_CONVIVENCIA[id]!.ancha;
  return { sala: `convivencia:${id}`, hueco: ensanchado(CUELLO, k), fuera: 8.8 * k, lado, ...(x === undefined ? {} : { x }) };
};

/** A room of the Residencias: its door, how far its model reaches (both as in its sheet) and where on the gallery. */
const residencia = (id: string, puerta: Hueco | readonly [grados: number, dentro: number], fuera: number, lado: EnGaleria["lado"], x: number): EnGaleria => {
  const k = SALAS_ANCHAS_RESIDENCIAS[id]!.ancha;
  const s = SALAS_INTERIORES.find((q) => q.id === `residencias:${id}`)!;
  return { sala: s.id, hueco: "desde" in puerta ? ensanchado(puerta, k) : radial(s, puerta[0], puerta[1] * k, fuera * k), fuera: fuera * k, lado, x };
};

/**
 * The interiors of the savanna's tree-buildings, by their site's id. (SAB-001 has none: all of it is walked in the open.)
 * The Convivencia's rooms go along its gallery by its floors: the workshops, the common rooms, the kitchen by the dining
 * room, a garden at each end. The Residencias' dining hall faces the way in; the private rooms are at one end.
 */
export const INTERIORES: Readonly<Record<string, InteriorEdificio>> = {
  "SAB-002": conPasillos("SAB-002", "sab-002", SALAS_INTERIOR_SAB002, PLANTA_SAB002, "quimica"),
  "SAB-003": conPasillos("SAB-003", "matriz", SALAS_INTERIORES, PLANTA_MATRIZ, "A-n4"),
  "SAB-004": conGaleria("SAB-004", SALAS_INTERIORES, -33, 46, 1.7, [
    residencia("comedor", [285, 6.9], 9.4, "norte", 0),
    residencia("crianza", { desde: { x: 0, y: -6.9 }, dir: { x: 0, y: -1 }, muro: 1.2, fuera: 3.5 }, 14.5, "norte", 33),
    residencia("huerto", [270, 6.6], 9.8, "norte", -29),
    residencia("cocina", [270, 3.6], 5.1, "sur", -10.5),
    residencia("salon", [300, 2.9], 4.8, "sur", 10.5),
    residencia("bano", [300, 2.9], 4.8, "sur", 26.5),
    residencia("vivienda", [260, 3.1], 4.7, "sur", 42),
    residencia("dormitorio", { desde: { x: 0.2, y: 1.5 }, dir: { x: 0, y: 1 }, muro: 0.75, fuera: 1.4 }, 4.9, "sur", -29),
  ]),
  "SAB-005": conGaleria("SAB-005", SALAS_INTERIORES, -54, 54, 2.1, [
    ...["S04-R01", "S04-R02", "S04-R03", "S04-R04", "S04-R05", "S05-R01", "S05-R02"].map((id, i) => convivencia(id, "norte", -45 + 15 * i)),
    ...["S06-R03", "S06-R02", "S06-R01", "S05-R03", "S05-R04", "S07-R02"].map((id, i) => convivencia(id, "sur", [-45, -30, -15, 15, 30, 45][i])),
    convivencia("S07-R01", "oeste"),
    convivencia("S07-R03", "este"),
  ]),
  "SAB-006": conPasillos("SAB-006", "sab-006", SALAS_INTERIOR_SAB006, PLANTA_SAB006, "comedor"),
};
