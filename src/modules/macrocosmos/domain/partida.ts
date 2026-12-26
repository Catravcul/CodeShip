import { AVANCES, EDIFICIOS, NIVELES, RECURSOS, edificio, nivel, type Grado, type Nivel, type Precio, type Profesion, type Recurso } from "../data/ejercito";
import { ANILLOS, ENTRE_BASES_M, GRADO_EDIFICIO, OFICIOS, PARTIDA, RADIO, REPETIBLES } from "../data/partida";
import { ataque, coste, desgaste, falta, inclinacion, ingreso, poblacion, puedeReclutar, reconstruccion, reposo, soplo, type Bando, type Motivo } from "./ejercito";

/**
 * UNA GUERRA AMISTOSA, PASO A PASO (docs/design/macrocosmos.md §7): the pure simulation of a match of 2 to 8 sides on the
 * army's rules (ejercito.ts): what each side produces, builds, researches and recruits; its people walking, casting spells
 * and giving up (nobody is hurt: they go home to rest and come back); buildings worn down until a black hole takes them.
 * A side is out when its main building goes; the last one standing wins. No drawing, no clock and no chance in here.
 */
export type Orden = { readonly tipo: "quieto" } | { readonly tipo: "ir"; readonly x: number; readonly z: number } | { readonly tipo: "atacar"; readonly a: number };

export interface UnidadGuerra {
  readonly id: number;
  readonly bando: number;
  readonly nivel: Nivel;
  readonly profesion: Profesion;
  x: number;
  z: number;
  yaw: number;
  energia: number;
  orden: Orden;
  /** Whom it is busy with now (a unit's or a building's id). */
  rival?: number;
  /** Seconds left of its rest after giving up (0: on the field). */
  descansa: number;
  andando: boolean;
  proximo: number;
  /** Seconds since it last felt a spell. */
  calma: number;
}

export interface EdificioGuerra {
  readonly id: number;
  readonly bando: number;
  readonly tipo: string;
  readonly x: number;
  readonly z: number;
  /** Its plot (−1: the main building). */
  readonly solar: number;
  solidez: number;
  /** How much of it is up (0–1): under way it neither gives nor trains. */
  obra: number;
  proximo: number;
  /** Seconds since it last felt a spell (nobody mends it under them). */
  calma: number;
}

export interface Recluta {
  readonly nivel: Nivel;
  readonly profesion: Profesion;
  falta: number;
}

export interface BandoGuerra {
  readonly id: number;
  readonly nombre: string;
  /** The escenario it comes from. */
  readonly santuario: string;
  readonly ia: boolean;
  readonly x: number;
  readonly z: number;
  recursos: Record<Recurso, number>;
  grado: Grado;
  avance: 0 | 1 | 2 | 3;
  colas: Recluta[];
  mejora?: { readonly que: "grado" | "avance"; falta: number; readonly total: number };
  fuera: boolean;
  /** The buildings the black holes took, in order (the rebuilding missions after the war). */
  absorbidos: string[];
}

/** What just happened, for the view and the notices (emptied by whoever reads them). */
export type Suceso =
  | { readonly tipo: "hechizo"; readonly bando: number; readonly modo: "cuerpo" | "invocacion"; readonly de: readonly [number, number]; readonly a: readonly [number, number]; readonly grande: boolean }
  | { readonly tipo: "rendido" | "vuelve" | "llega"; readonly bando: number; readonly x: number; readonly z: number; readonly nivel: Nivel }
  | { readonly tipo: "absorbido" | "hecho"; readonly bando: number; readonly x: number; readonly z: number; readonly edificio: string }
  | { readonly tipo: "mejora"; readonly bando: number; readonly que: "grado" | "avance"; readonly n: number }
  | { readonly tipo: "ataque"; readonly bando: number; readonly x: number; readonly z: number }
  | { readonly tipo: "fuera"; readonly bando: number };

export type MotivoObra = "existe" | "sitio" | "grado" | "jefe" | "ocupado" | "maximo" | Recurso;
export type Permiso<M> = { readonly ok: true } | { readonly ok: false; readonly motivo: M };
const SI = { ok: true } as const;
const no = <M>(motivo: M): Permiso<M> => ({ ok: false, motivo });

export interface OpcionesPartida {
  readonly bandos: readonly { readonly nombre: string; readonly santuario: string; readonly ia: boolean }[];
  /** Whether level 5 plays: only when every sanctuary in the match has its final boss designed. */
  readonly conJefes: boolean;
}

/** The main buildings' places: in a ring, neighbours `ENTRE_BASES_M` apart; the first one towards the camera (+z). */
export function basesDe(n: number): readonly { readonly x: number; readonly z: number }[] {
  const r = ENTRE_BASES_M / 2 / Math.sin(Math.PI / Math.max(2, n));
  return Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 + (i / n) * Math.PI * 2;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r };
  });
}

/** How far the field reaches from its middle (m). */
export const radioCampo = (n: number): number => ENTRE_BASES_M / 2 / Math.sin(Math.PI / Math.max(2, n)) + ANILLOS.at(-1)![1] + 34;

/** The plots of a side: rings around its main building, turned so none lies in line with the way to the middle. */
export function solaresDe(b: { readonly x: number; readonly z: number }): readonly { readonly x: number; readonly z: number }[] {
  const frente = Math.atan2(-b.z, -b.x);
  return ANILLOS.flatMap(([n, r]) => Array.from({ length: n }, (_, i) => {
    const a = frente + ((i + 0.5) / n) * Math.PI * 2;
    return { x: b.x + Math.cos(a) * r, z: b.z + Math.sin(a) * r };
  }));
}

export const radioDe = (tipo: string): number => RADIO[edificio(tipo)!.papel];

type Blanco = { readonly u: UnidadGuerra; readonly e?: undefined } | { readonly e: EdificioGuerra; readonly u?: undefined };

export class Partida {
  tiempo = 0;
  readonly bandos: BandoGuerra[];
  readonly edificios: EdificioGuerra[] = [];
  readonly unidades: UnidadGuerra[] = [];
  readonly radio: number;
  sucesos: Suceso[] = [];
  ganador: number | undefined;
  readonly conJefes: boolean;
  private siguiente = 1;
  private resto = 0;
  private readonly avisado = new Map<number, number>();
  private readonly porId = new Map<number, Blanco>();
  /** Those on the field by 24 m cells, made anew each step. */
  private celdas = new Map<number, UnidadGuerra[]>();

  constructor(o: OpcionesPartida) {
    const bases = basesDe(o.bandos.length);
    this.conJefes = o.conJefes;
    this.radio = radioCampo(o.bandos.length);
    this.bandos = o.bandos.map((b, i) => ({ id: i, nombre: b.nombre, santuario: b.santuario, ia: b.ia, x: bases[i]!.x, z: bases[i]!.z, recursos: { ...PARTIDA.inicio.recursos }, grado: 1, avance: 0, colas: [], fuera: false, absorbidos: [] }));
    for (const b of this.bandos) {
      PARTIDA.inicio.edificios.forEach((tipo, i) => this.levantar(b, tipo, i - 1, 1));
      PARTIDA.inicio.gente.forEach((p, i) => this.nace(b, 1, p, i));
    }
  }

  /** The side as the army's rules see it: its finished buildings and its people (those in a queue already count). */
  comoBando(b: BandoGuerra): Bando {
    const tropas: Partial<Record<Nivel, number>> = {};
    for (const u of this.unidades) if (u.bando === b.id) tropas[u.nivel] = (tropas[u.nivel] ?? 0) + 1;
    for (const c of b.colas) tropas[c.nivel] = (tropas[c.nivel] ?? 0) + 1;
    return { recursos: b.recursos, grado: b.grado, avance: b.avance, edificios: this.edificios.filter((e) => e.bando === b.id && e.obra >= 1).map((e) => e.tipo), tropas };
  }

  blanco(id: number): Blanco | undefined {
    return this.porId.get(id);
  }

  /** What the side makes per minute of the match, its workers at home included. */
  gana(b: BandoGuerra): Record<Recurso, number> {
    const base = ingreso(this.comoBando(b));
    const mas: Partial<Record<Recurso, number>> = {};
    const n: Partial<Record<Profesion, number>> = {};
    for (const u of this.unidades) {
      const p = u.bando === b.id && u.descansa === 0 ? OFICIOS.produce[u.profesion] : undefined;
      if (!p || (n[u.profesion] = (n[u.profesion] ?? 0) + 1) > OFICIOS.cuentan || Math.hypot(u.x - b.x, u.z - b.z) > PARTIDA.casaM) continue;
      for (const k of RECURSOS) mas[k] = (mas[k] ?? 0) + (p[k] ?? 0);
    }
    return Object.fromEntries(RECURSOS.map((k) => [k, base[k] * (1 + (mas[k] ?? 0)) * PARTIDA.ritmo])) as Record<Recurso, number>;
  }

  // ── What a side can ask for ────────────────────────────────────────────────────────────────────────────────────────
  libres(b: BandoGuerra): readonly number[] {
    const usados = new Set(this.edificios.filter((e) => e.bando === b.id).map((e) => e.solar));
    return solaresDe(b).map((_, i) => i).filter((i) => !usados.has(i));
  }

  solar(b: BandoGuerra, i: number): { readonly x: number; readonly z: number } {
    return solaresDe(b)[i]!;
  }

  puedeConstruir(b: BandoGuerra, tipo: string): Permiso<MotivoObra> {
    const d = edificio(tipo);
    if (!d || d.papel === "principal" || (!REPETIBLES.has(tipo) && this.edificios.some((e) => e.bando === b.id && e.tipo === tipo))) return no("existe");
    if (tipo === "salon" && !this.conJefes) return no("jefe");
    if (b.grado < (GRADO_EDIFICIO[tipo] ?? 1)) return no("grado");
    if (!this.libres(b).length) return no("sitio");
    const k = falta(b.recursos, d.coste);
    return k ? no(k) : SI;
  }

  /** Starts a building on that plot (or the first free one). */
  construir(b: BandoGuerra, tipo: string, solar?: number): Permiso<MotivoObra> {
    const p = this.puedeConstruir(b, tipo);
    if (!p.ok || b.fuera) return b.fuera ? no("sitio") : p;
    const libres = this.libres(b);
    if (solar !== undefined && !libres.includes(solar)) return no("sitio");
    this.paga(b, edificio(tipo)!.coste);
    this.levantar(b, tipo, solar ?? libres[0]!, 0);
    return SI;
  }

  puedeUnirse(b: BandoGuerra, n: Nivel): Permiso<Motivo | "jefe" | "maximo"> {
    if (n === 5 && !this.conJefes) return no("jefe");
    if (b.colas.filter((c) => nivel(c.nivel).edificio === nivel(n).edificio).length >= PARTIDA.cola) return no("maximo");
    return puedeReclutar(this.comoBando(b), n);
  }

  reclutar(b: BandoGuerra, n: Nivel, profesion: Profesion): Permiso<Motivo | "jefe" | "maximo"> {
    const p = this.puedeUnirse(b, n);
    if (!p.ok) return p;
    this.paga(b, coste(this.comoBando(b), n));
    b.colas.push({ nivel: n, profesion, falta: PARTIDA.reclutaS[n] });
    return SI;
  }

  /** What the next tier (`grado`) or research (`avance`) costs; none when it is at the top. */
  precioMejora(b: BandoGuerra, que: "grado" | "avance"): Precio | undefined {
    return que === "avance" ? AVANCES[b.avance] : b.grado < 3 ? PARTIDA.grados[(b.grado + 1) as 2 | 3].coste : undefined;
  }

  puedeMejorar(b: BandoGuerra, que: "grado" | "avance"): Permiso<MotivoObra | "edificio"> {
    const precio = this.precioMejora(b, que);
    if (!precio) return no("maximo");
    if (b.mejora) return no("ocupado");
    if (que === "avance" && !this.edificios.some((e) => e.bando === b.id && e.tipo === "biblioteca" && e.obra >= 1)) return no("edificio");
    const k = falta(b.recursos, precio);
    return k ? no(k) : SI;
  }

  mejorar(b: BandoGuerra, que: "grado" | "avance"): Permiso<MotivoObra | "edificio"> {
    const p = this.puedeMejorar(b, que);
    if (!p.ok) return p;
    this.paga(b, this.precioMejora(b, que)!);
    const total = que === "avance" ? (PARTIDA.avanceS[b.avance as 0 | 1 | 2]) : PARTIDA.grados[(b.grado + 1) as 2 | 3].s;
    b.mejora = { que, falta: total, total };
    return SI;
  }

  /** Sends these people of the side there, in a loose group; on a rival (unit or building), at it. */
  mandar(b: BandoGuerra, ids: readonly number[], destino: { readonly x: number; readonly z: number } | { readonly id: number }): void {
    const us = ids.map((id) => this.porId.get(id)?.u).filter((u): u is UnidadGuerra => !!u && u.bando === b.id && u.descansa === 0);
    // A place inside a building is nobody's to stand on: beside it, on the troop's side.
    let fin = destino;
    if (!("id" in destino)) {
      const e = this.edificios.find((o) => Math.hypot(o.x - destino.x, o.z - destino.z) < radioDe(o.tipo) + 2);
      const u = us[0];
      if (e && u) {
        const d = Math.hypot(u.x - e.x, u.z - e.z) || 1;
        const r = radioDe(e.tipo) + 4;
        fin = { x: e.x + ((u.x - e.x) / d) * r, z: e.z + ((u.z - e.z) / d) * r };
      }
    }
    us.forEach((u, i) => {
      u.rival = undefined;
      if ("id" in fin) return void (u.orden = { tipo: "atacar", a: fin.id });
      // A sunflower's spiral: everyone has their place, without a grid.
      const r = 1.9 * Math.sqrt(i);
      const g = i * 2.39996;
      u.orden = { tipo: "ir", ...this.fueraDe(this.dentro(fin.x + Math.cos(g) * r, fin.z + Math.sin(g) * r)) };
    });
  }

  /** Thanks someone and lets them go home for good: their place in the population is free for another. */
  despide(b: BandoGuerra, id: number): void {
    const u = this.porId.get(id)?.u;
    if (!u || u.bando !== b.id) return;
    this.porId.delete(id);
    this.unidades.splice(this.unidades.indexOf(u), 1);
  }

  /** The rebuilding missions each side is left with (ejercito.ts `reconstruccion`). */
  porReconstruir(b: BandoGuerra): ReturnType<typeof reconstruccion> {
    return reconstruccion(b.absorbidos);
  }

  // ── The clock ──────────────────────────────────────────────────────────────────────────────────────────────────────
  /** Advances `dt` seconds in fixed steps (a slow frame gives the same match). */
  avanza(dt: number): void {
    this.resto += dt;
    while (this.resto >= PARTIDA.pasoS - 1e-9 && this.ganador === undefined) {
      this.resto -= PARTIDA.pasoS;
      this.paso(PARTIDA.pasoS);
    }
  }

  private paso(dt: number): void {
    this.tiempo += dt;
    this.celdas = new Map();
    for (const u of this.unidades) if (u.descansa === 0) {
      const k = this.celda(u.x, u.z);
      const c = this.celdas.get(k);
      if (c) c.push(u);
      else this.celdas.set(k, [u]);
    }
    for (const b of this.bandos) if (!b.fuera) this.economia(b, dt);
    for (const e of [...this.edificios]) if (this.enPie(e)) this.pasoEdificio(e, dt);
    for (const u of [...this.unidades]) if (this.porId.has(u.id)) this.pasoUnidad(u, dt);
  }

  private economia(b: BandoGuerra, dt: number): void {
    const g = this.gana(b);
    for (const k of RECURSOS) b.recursos[k] += (g[k] * dt) / 60;
    if (b.mejora && (b.mejora.falta -= dt) <= 0) {
      const { que } = b.mejora;
      const n = que === "grado" ? (b.grado = (b.grado + 1) as Grado) : (b.avance = (b.avance + 1) as 1 | 2 | 3);
      b.mejora = undefined;
      this.sucesos.push({ tipo: "mejora", bando: b.id, que, n });
    }
    // Each building trains its first one in line, while it stands.
    const vistos = new Set<string>();
    for (const c of [...b.colas]) {
      const ed = nivel(c.nivel).edificio;
      if (vistos.has(ed)) continue;
      vistos.add(ed);
      if (!this.edificios.some((e) => e.bando === b.id && e.tipo === ed && e.obra >= 1)) continue;
      if ((c.falta -= dt) > 0) continue;
      b.colas.splice(b.colas.indexOf(c), 1);
      const u = this.nace(b, c.nivel, c.profesion, this.siguiente);
      this.sucesos.push({ tipo: "llega", bando: b.id, x: u.x, z: u.z, nivel: u.nivel });
    }
  }

  private pasoEdificio(e: EdificioGuerra, dt: number): void {
    const total = edificio(e.tipo)!.solidez;
    if (e.obra < 1) {
      const manos = Math.min(PARTIDA.manos, this.cerca(e.x, e.z, radioDe(e.tipo) + 8, (u) => u.bando === e.bando && u.profesion === "constructor").length);
      const sube = ((PARTIDA.obraSolidezS * dt) / total) * (1 + manos / 2);
      e.obra = Math.min(1, e.obra + sube);
      e.solidez = Math.min(total, e.solidez + sube * total);
      if (e.obra >= 1) this.sucesos.push({ tipo: "hecho", bando: e.bando, x: e.x, z: e.z, edificio: e.tipo });
      return;
    }
    e.calma += dt;
    const d = PARTIDA.defensas[e.tipo];
    if (!d || this.tiempo < e.proximo) return;
    const alcance = radioDe(e.tipo) + d.alcanceM;
    const rival = this.masCerca(e.x, e.z, alcance, e.bando);
    if (!rival) return;
    e.proximo = this.tiempo + PARTIDA.golpeS;
    this.sucesos.push({ tipo: "hechizo", bando: e.bando, modo: "invocacion", de: [e.x, e.z], a: [rival.x, rival.z], grande: true });
    this.siente(rival, d.fuerza);
  }

  private pasoUnidad(u: UnidadGuerra, dt: number): void {
    const b = this.bandos[u.bando]!;
    if (u.descansa > 0) {
      u.descansa = Math.max(0, u.descansa - dt);
      if (u.descansa > 0) return;
      u.energia = nivel(u.nivel).energia;
      this.sucesos.push({ tipo: "vuelve", bando: u.bando, x: u.x, z: u.z, nivel: u.nivel });
      return;
    }
    u.calma += dt;
    u.andando = false;
    const lleno = nivel(u.nivel).energia;
    if (u.calma > PARTIDA.calmaS) u.energia = Math.min(lleno, u.energia + lleno * PARTIDA.recuperaS * dt);
    if (u.profesion === "medico") for (const o of this.cerca(u.x, u.z, OFICIOS.medico.radioM, (o) => o.bando === u.bando && o !== u)) o.energia = Math.min(nivel(o.nivel).energia, o.energia + OFICIOS.medico.energiaS * dt);

    const quien = this.elige(u);
    if (quien) this.pelea(u, b, quien, dt);
    else if (u.orden.tipo === "ir") {
      const { x, z } = u.orden;
      if (Math.hypot(x - u.x, z - u.z) < 1) u.orden = { tipo: "quieto" };
      else this.anda(u, x, z, dt);
    } else if (u.profesion === "constructor") this.obrero(u, b, dt);
    this.aparta(u, quien);
  }

  /** On its way somewhere it takes on only who is on that way: told to leave, it leaves whoever is behind. */
  private alPaso(u: UnidadGuerra, x: number, z: number): boolean {
    const o = u.orden;
    return o.tipo !== "ir" || Math.hypot(x - o.x, z - o.z) < Math.hypot(u.x - o.x, u.z - o.z);
  }

  /** Whom it takes on: the one it was told to, else the nearest rival in sight (people before buildings). */
  private elige(u: UnidadGuerra): Blanco | undefined {
    if (u.orden.tipo === "atacar") {
      const t = this.porId.get(u.orden.a);
      if (t && this.vale(t, u.bando)) return t;
      u.orden = { tipo: "quieto" };
    }
    // Looked for twice a second, each at their own turn.
    const ya = u.rival === undefined ? undefined : this.porId.get(u.rival);
    const vale = ya && this.vale(ya, u.bando) && this.alPaso(u, (ya.u ?? ya.e).x, (ya.u ?? ya.e).z) ? ya : undefined;
    const turno = Math.round(this.tiempo / PARTIDA.pasoS) % 5 === u.id % 5;
    if (!turno) return vale;
    const vista = PARTIDA.vistaM * (u.profesion === "explorador" ? OFICIOS.explorador.vista : 1);
    const persona = this.masCerca(u.x, u.z, vista, u.bando, (o) => this.alPaso(u, o.x, o.z));
    if (persona) return (u.rival = persona.id), { u: persona };
    let mejor: EdificioGuerra | undefined;
    let dm: number = vista;
    for (const e of this.edificios) {
      if (e.bando === u.bando || !this.enPie(e) || !this.alPaso(u, e.x, e.z)) continue;
      const d = Math.hypot(e.x - u.x, e.z - u.z) - radioDe(e.tipo);
      if (d < dm) (dm = d), (mejor = e);
    }
    u.rival = mejor?.id;
    return mejor && { e: mejor };
  }

  private vale(t: Blanco, bando: number): boolean {
    return t.u ? t.u.bando !== bando && t.u.descansa === 0 : t.e.bando !== bando && this.enPie(t.e);
  }

  private pelea(u: UnidadGuerra, b: BandoGuerra, t: Blanco, dt: number): void {
    const { x, z } = t.u ?? t.e;
    const d = Math.max(0, Math.hypot(x - u.x, z - u.z) - (t.e ? radioDe(t.e.tipo) : 0));
    const bando = this.comoBandoRapido(b);
    const cuerpo = ataque(bando, u, "cuerpo");
    const inv = ataque(bando, u, "invocacion");
    // Those of the body go up close, throwing what they can on the way; the others keep their distance.
    const cerca = inclinacion(u).cuerpo >= 0.5;
    const quiere = (cerca ? cuerpo.alcanceM : inv.alcanceM) * 0.9;
    if (d > quiere) this.anda(u, x, z, dt);
    else u.yaw = Math.atan2(x - u.x, z - u.z);
    if (this.tiempo < u.proximo || d > inv.alcanceM) return;
    const modo = d <= cuerpo.alcanceM && cuerpo.fuerza >= inv.fuerza ? "cuerpo" : "invocacion";
    let fuerza = modo === "cuerpo" ? cuerpo.fuerza : inv.fuerza;
    if (this.cerca(u.x, u.z, OFICIOS.estratega.radioM, (o) => o.bando === u.bando && o.profesion === "estratega" && o !== u).length) fuerza *= OFICIOS.estratega.fuerza;
    u.proximo = this.tiempo + PARTIDA.golpeS;
    this.sucesos.push({ tipo: "hechizo", bando: u.bando, modo, de: [u.x, u.z], a: [x, z], grande: u.nivel >= 3 });
    if (t.u) this.siente(t.u, fuerza);
    else this.gasta(t.e, fuerza * PARTIDA.contraEdificio);
  }

  /** `ataque` only asks which buildings stand: without counting the people each time. */
  private comoBandoRapido(b: BandoGuerra): Bando {
    return { recursos: b.recursos, grado: b.grado, avance: b.avance, edificios: this.edificios.filter((e) => e.bando === b.id && e.obra >= 1).map((e) => e.tipo), tropas: {} };
  }

  /** A spell on someone: at zero energy they give up laughing and go home to rest. */
  private siente(u: UnidadGuerra, fuerza: number): void {
    const r = soplo(u, fuerza);
    u.energia = r.energia;
    u.calma = 0;
    this.avisa(u.bando, u.x, u.z);
    if (!r.rendido) return;
    this.sucesos.push({ tipo: "rendido", bando: u.bando, x: u.x, z: u.z, nivel: u.nivel });
    const b = this.bandos[u.bando]!;
    const medico = this.cerca(u.x, u.z, OFICIOS.medico.radioM, (o) => o.bando === u.bando && o.profesion === "medico" && o !== u).length > 0;
    u.descansa = reposo(this.comoBandoRapido(b), u.nivel) * (medico ? OFICIOS.medico.reposo : 1) * (1 + this.tiempo / 60 / PARTIDA.cansancioMin);
    u.orden = { tipo: "quieto" };
    u.rival = undefined;
    u.andando = false;
    Object.assign(u, this.puerta(b, u.nivel, u.id));
  }

  private gasta(e: EdificioGuerra, fuerza: number): void {
    const r = desgaste(e.solidez, fuerza);
    e.solidez = r.solidez;
    e.calma = 0;
    this.avisa(e.bando, e.x, e.z);
    if (!r.absorbido) return;
    const b = this.bandos[e.bando]!;
    this.edificios.splice(this.edificios.indexOf(e), 1);
    this.porId.delete(e.id);
    b.absorbidos.push(e.tipo);
    this.sucesos.push({ tipo: "absorbido", bando: b.id, x: e.x, z: e.z, edificio: e.tipo });
    if (e.tipo !== "principal") return;
    b.fuera = true;
    b.colas = [];
    b.mejora = undefined;
    for (const u of this.unidades.filter((v) => v.bando === b.id)) this.porId.delete(u.id);
    this.unidades.splice(0, this.unidades.length, ...this.unidades.filter((v) => v.bando !== b.id));
    this.sucesos.push({ tipo: "fuera", bando: b.id });
    const quedan = this.bandos.filter((x) => !x.fuera);
    if (quedan.length === 1) this.ganador = quedan[0]!.id;
  }

  /** «They are upon us», at most every 12 s per side. */
  private avisa(bando: number, x: number, z: number): void {
    if (this.tiempo - (this.avisado.get(bando) ?? -99) < 12) return;
    this.avisado.set(bando, this.tiempo);
    this.sucesos.push({ tipo: "ataque", bando, x, z });
  }

  /** A builder with nothing asked goes to the nearest work of its side: what goes up, then what is worn. */
  private obrero(u: UnidadGuerra, b: BandoGuerra, dt: number): void {
    let mejor: EdificioGuerra | undefined;
    let dm = Infinity;
    for (const e of this.edificios) {
      if (e.bando !== u.bando || (e.obra >= 1 && e.solidez >= edificio(e.tipo)!.solidez)) continue;
      const d = Math.hypot(e.x - u.x, e.z - u.z) + (e.obra < 1 ? 0 : 60);
      if (d < dm) (dm = d), (mejor = e);
    }
    if (!mejor || Math.hypot(u.x - b.x, u.z - b.z) > PARTIDA.casaM * 1.5) return;
    if (Math.hypot(mejor.x - u.x, mejor.z - u.z) > radioDe(mejor.tipo) + 4) return this.anda(u, mejor.x, mejor.z, dt);
    u.yaw = Math.atan2(mejor.x - u.x, mejor.z - u.z);
    if (mejor.obra >= 1 && mejor.calma > PARTIDA.calmaS) mejor.solidez = Math.min(edificio(mejor.tipo)!.solidez, mejor.solidez + PARTIDA.reparaS * dt);
  }

  private anda(u: UnidadGuerra, x: number, z: number, dt: number): void {
    const dx = x - u.x;
    const dz = z - u.z;
    const d = Math.hypot(dx, dz);
    if (d < 1e-6) return;
    let v: number = PARTIDA.andaMs * (u.nivel >= 3 ? 1.15 : 1) * (u.profesion === "explorador" ? OFICIOS.explorador.paso : 1);
    if (this.cerca(u.x, u.z, OFICIOS.piloto.radioM, (o) => o.bando === u.bando && o.profesion === "piloto").length) v *= OFICIOS.piloto.paso;
    const p = Math.min(d, v * dt);
    Object.assign(u, this.dentro(u.x + (dx / d) * p, u.z + (dz / d) * p));
    u.yaw = Math.atan2(dx, dz);
    u.andando = true;
  }

  /** Out of each other's way, and round the buildings (sliding along their edge, to the side it was heading). */
  private aparta(u: UnidadGuerra, t: Blanco | undefined): void {
    const aire = 1.3 + u.nivel * 0.35;
    for (const o of this.cerca(u.x, u.z, aire, (o) => o !== u)) {
      const dx = u.x - o.x || (u.id - o.id) * 0.01;
      const dz = u.z - o.z;
      const d = Math.hypot(dx, dz) || 0.01;
      const s = ((aire - d) * 0.25) / d;
      u.x += dx * s;
      u.z += dz * s;
    }
    for (const e of this.edificios) {
      const r = radioDe(e.tipo) + 0.8;
      const dx = u.x - e.x;
      const dz = u.z - e.z;
      const d = Math.hypot(dx, dz) || 0.01;
      if (d >= r) continue;
      const giro = u.andando && t?.e !== e ? 0.45 * Math.sign(Math.sin(u.yaw) * dz - Math.cos(u.yaw) * dx || 1) : 0;
      const nx = dx / d;
      const nz = dz / d;
      // Tangent to the wall, the way it was already turning.
      u.x = e.x + nx * r - nz * giro * -1;
      u.z = e.z + nz * r + nx * giro * -1;
    }
  }

  // ── Small things ───────────────────────────────────────────────────────────────────────────────────────────────────
  private celda(x: number, z: number): number {
    return Math.floor(x / 24) * 4096 + Math.floor(z / 24);
  }

  private cerca(x: number, z: number, r: number, f: (u: UnidadGuerra) => boolean): UnidadGuerra[] {
    const out: UnidadGuerra[] = [];
    for (let i = Math.floor((x - r) / 24); i <= Math.floor((x + r) / 24); i++)
      for (let j = Math.floor((z - r) / 24); j <= Math.floor((z + r) / 24); j++)
        for (const u of this.celdas.get(i * 4096 + j) ?? []) if (u.descansa === 0 && (u.x - x) ** 2 + (u.z - z) ** 2 <= r * r && f(u) && this.porId.has(u.id)) out.push(u);
    return out;
  }

  private masCerca(x: number, z: number, r: number, bando: number, f: (o: UnidadGuerra) => boolean = () => true): UnidadGuerra | undefined {
    let mejor: UnidadGuerra | undefined;
    let dm = Infinity;
    for (const u of this.cerca(x, z, r, (o) => o.bando !== bando && f(o))) {
      const d = (u.x - x) ** 2 + (u.z - z) ** 2;
      if (d < dm) (dm = d), (mejor = u);
    }
    return mejor;
  }

  /** A side that is out leaves its buildings standing, out of the game. */
  enPie(e: EdificioGuerra): boolean {
    return !this.bandos[e.bando]!.fuera;
  }

  /** The nearest place outside every building. */
  private fueraDe(q: { x: number; z: number }): { x: number; z: number } {
    for (const e of this.edificios) {
      const d = Math.hypot(q.x - e.x, q.z - e.z) || 0.01;
      const r = radioDe(e.tipo) + 1.6;
      if (d < r) return { x: e.x + ((q.x - e.x) / d) * r, z: e.z + ((q.z - e.z) / d) * r };
    }
    return q;
  }

  private dentro(x: number, z: number): { x: number; z: number } {
    const d = Math.hypot(x, z);
    const k = d > this.radio ? this.radio / d : 1;
    return { x: x * k, z: z * k };
  }

  private paga(b: BandoGuerra, p: Precio): void {
    for (const k of RECURSOS) b.recursos[k] -= p[k] ?? 0;
  }

  private levantar(b: BandoGuerra, tipo: string, solar: number, obra: number): void {
    const en = solar < 0 ? b : solaresDe(b)[solar]!;
    const total = edificio(tipo)!.solidez;
    const e: EdificioGuerra = { id: this.siguiente++, bando: b.id, tipo, solar, x: en.x, z: en.z, solidez: obra >= 1 ? total : total * 0.1, obra, proximo: 0, calma: 99 };
    this.edificios.push(e);
    this.porId.set(e.id, { e });
  }

  /** In front of the building its level belongs to (or the main one), on the side of the field's middle. */
  private puerta(b: BandoGuerra, n: Nivel, i: number): { x: number; z: number } {
    const e = this.edificios.find((o) => o.bando === b.id && o.tipo === nivel(n).edificio && o.obra >= 1);
    const en = e ?? b;
    const r = (e ? radioDe(e.tipo) : RADIO.principal) + 3;
    const a = Math.atan2(-en.z, -en.x) + ((i % 7) - 3) * 0.22;
    return { x: en.x + Math.cos(a) * r, z: en.z + Math.sin(a) * r };
  }

  private nace(b: BandoGuerra, n: Nivel, profesion: Profesion, i: number): UnidadGuerra {
    const en = this.puerta(b, n, i);
    const u: UnidadGuerra = { id: this.siguiente++, bando: b.id, nivel: n, profesion, ...en, yaw: Math.atan2(-en.x, -en.z), energia: nivel(n).energia, orden: { tipo: "quieto" }, descansa: 0, andando: false, proximo: 0, calma: 99 };
    this.unidades.push(u);
    this.porId.set(u.id, { u });
    return u;
  }

  /** The side's population: used (queues too) and cap. */
  gente(b: BandoGuerra): ReturnType<typeof poblacion> {
    return poblacion(this.comoBando(b));
  }
}

/** Every building a side may raise, in the catalogue's order, and every level it may recruit. */
export const OBRAS = EDIFICIOS.filter((e) => e.papel !== "principal").map((e) => e.id);
export const NIVELES_GUERRA = NIVELES.map((n) => n.nivel);
