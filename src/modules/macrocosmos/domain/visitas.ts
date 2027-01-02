import { SERVICIOS } from "../data/economia";
import { edificio, rinde } from "../data/ejercito";
import { HORARIO } from "../data/horario";
import { ANILLOS, PARTIDA, RADIO } from "../data/partida";
import { AVENIDA, PARADA, TERMINAL, VEHICULOS, type TipoVehiculo } from "../data/turismo";
import type { Punto, Terreno } from "./terreno";

/**
 * HOW THE TOURISTS OF A SANCTUARY COME AND GO ABOUT (data/turismo.ts): flights to its terminal, and the vehicles that take
 * them from there to each building with places for them. Pure: the match says what stands and how many each one takes.
 */
export interface Destino {
  readonly id: number;
  readonly tipo: string;
  readonly x: number;
  readonly z: number;
  /** Visitors there now, and how many it takes (0: nobody attends it). */
  visitas: number;
  readonly plazas: number;
  /** Someone attends it. */
  readonly atendido?: boolean;
  /** It burns (INCENDIO), and nobody strikes it now: the fire engine can come. */
  readonly arde?: boolean;
}
export interface Base {
  readonly centro: Punto;
  /** Its terminal, if it stands: whether someone attends it, and its step. */
  readonly terminal?: { readonly x: number; readonly z: number; readonly atendida: boolean; readonly paso: number };
  /** Every building of the side that stands. */
  readonly edificios: readonly Destino[];
  /** Just struck: nobody lands and whoever is on the way is taken somewhere safe. */
  readonly peligro: boolean;
}
export interface Vehiculo {
  readonly tipo: TipoVehiculo;
  /** The building it belongs to, where it is kept: on no road while `fase` is «casa». */
  readonly de: number;
  fase: "casa" | "recoge" | "reparte" | "vuelve" | "apaga";
  x: number;
  z: number;
  yaw: number;
  /** What is left of its way, and of its wait at a stop (s). */
  via: Punto[];
  para: number;
  /** Who is in it: how many for each building, in the order it goes to them. */
  lleva: { readonly a: number; readonly n: number }[];
  /** The fire engine's: the building it goes to, and whether it is at it already. */
  fuego?: { readonly en: number; echa: boolean };
}
/** The craft over the terminal: how far into its visit it is (s), and who it brings. */
export interface Vuelo {
  t: number;
  trae: number;
}

const TAU = Math.PI * 2;
const gira = (a: number): number => ((a % TAU) + TAU + Math.PI) % TAU - Math.PI;
const enRueda = (c: Punto, r: number, a: number): Punto => ({ x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r });
const angulo = (c: Punto, q: Punto): number => Math.atan2(q.z - c.z, q.x - c.x);
const lejosDe = (c: Punto, q: Punto): number => Math.hypot(q.x - c.x, q.z - c.z);
/** Where the outer ring of plots leaves a gap, nearest to that way out. */
function hueco(c: Punto, a: number): number {
  const frente = Math.atan2(-c.z, -c.x);
  const paso = TAU / ANILLOS[1][0];
  return frente + Math.round(gira(a - frente) / paso) * paso;
}

/** The way from a point of the base's avenue to the door of a building: round the avenue, by the shorter side, each way in its lane; to one out of the base, by a gap between its plots and then by road. */
export function rutaA(t: Terreno, c: Punto, de: Punto, a: Punto): Punto[] {
  const fuera = lejosDe(c, a) > PARTIDA.casaM + 8;
  const vieneDeFuera = lejosDe(c, de) > PARTIDA.casaM + 8;
  const porCamino = (desde: Punto, hasta: Punto): Punto[] => {
    const via: Punto[] = [];
    for (let q = desde, i = 0; i < 60 && Math.hypot(q.x - hasta.x, q.z - hasta.z) > 0.5; i++) via.push((q = t.siguiente(q.x, q.z, hasta)));
    return via;
  };
  if (fuera && vieneDeFuera) return porCamino(de, a);
  const puerta = (q: Punto): number => {
    const [primero] = porCamino(c, q).filter((p) => lejosDe(c, p) > PARTIDA.casaM + 8);
    return hueco(c, angulo(c, primero ?? q));
  };
  const afuera = (k: number): Punto => t.pisable(enRueda(c, PARTIDA.casaM + 10, k).x, enRueda(c, PARTIDA.casaM + 10, k).z);
  const sale = vieneDeFuera ? puerta(de) : angulo(c, de);
  const llega = fuera ? puerta(a) : lejosDe(c, a) < 1 ? sale : angulo(c, a);
  const d = gira(llega - sale);
  const r = d >= 0 ? AVENIDA.ida : AVENIDA.vuelta;
  const n = Math.max(1, Math.ceil(Math.abs(d) / 0.16));
  const arco = Array.from({ length: n + 1 }, (_, i) => enRueda(c, r, sale + (d * i) / n));
  return [...(vieneDeFuera ? porCamino(de, afuera(sale)) : []), ...arco, ...(fuera ? porCamino(afuera(llega), a) : [])];
}

/** The tourists of one side on their way: in the air, at the terminal and in its vehicles. */
export class Turismo {
  /** The craft there, if any, and the hours since the last one. */
  vuelo: Vuelo | undefined;
  private horas: number = TERMINAL.vuelo.cadaH;
  /** At the terminal: being looked over (and the seconds left), and ready to go in. */
  revisan: { n: number; falta: number }[] = [];
  esperan = 0;
  readonly vehiculos: Vehiculo[] = [];

  constructor(private readonly t: Terreno) {}

  /** Tourists on their way to some building, the ones in the air too. */
  get enCamino(): number {
    return (this.vuelo?.trae ?? 0) + this.enTerminal + this.vehiculos.reduce((s, v) => s + subidos(v), 0);
  }
  get enTerminal(): number {
    return this.esperan + this.revisan.reduce((s, r) => s + r.n, 0);
  }
  /** Seconds until the next craft comes down. */
  get proximoS(): number {
    return Math.max(0, TERMINAL.vuelo.cadaH - this.horas) * HORARIO.horaS;
  }

  paso(b: Base, dt: number): void {
    this.cochera(b);
    if (!b.terminal || b.peligro) this.aSalvo();
    this.vuela(b, dt);
    this.revisan = this.revisan.filter((r) => {
      if ((r.falta -= dt) > 0) return true;
      this.esperan += r.n;
      return false;
    });
    for (const v of this.vehiculos) this.conduce(b, v, dt);
  }

  /** Who was on the way is taken somewhere safe; the craft leaves. */
  private aSalvo(): void {
    this.esperan = 0;
    this.revisan = [];
    if (this.vuelo) {
      const { t } = this.vuelo;
      const sube = TERMINAL.bajaS + TERMINAL.tierraS;
      // (Still coming down, it climbs again from as high as it was.)
      Object.assign(this.vuelo, { trae: 0, t: t < TERMINAL.bajaS ? sube + TERMINAL.subeS * (1 - t / TERMINAL.bajaS) : Math.max(t, sube) });
    }
    for (const v of this.vehiculos) {
      v.lleva = [];
      // (On its way home already, or kept there.)
      if (v.fase === "recoge" || v.fase === "reparte") Object.assign(v, { fase: "vuelve", via: [], para: 0 });
    }
  }

  /** The buildings that keep a vehicle of that kind: those of the base, or, with none there, those it has out of it. */
  private cocheras(b: Base, tipo: TipoVehiculo): readonly Destino[] {
    const suyas = b.edificios.filter((e) => e.tipo === VEHICULOS[tipo].de);
    const enCasa = suyas.filter((e) => lejosDe(b.centro, e) <= PARTIDA.casaM);
    return enCasa.length ? enCasa : suyas;
  }
  /** One vehicle for each of them, and none of those gone. */
  private cochera(b: Base): void {
    for (const tipo of Object.keys(VEHICULOS) as TipoVehiculo[]) for (const e of this.cocheras(b, tipo)) {
      if (this.vehiculos.some((v) => v.de === e.id)) continue;
      this.vehiculos.push({ tipo, de: e.id, fase: "casa", ...this.puerta(b, e), yaw: 0, via: [], para: 0, lleva: [] });
    }
    const quedan = this.vehiculos.filter((v) => b.edificios.some((e) => e.id === v.de));
    if (quedan.length < this.vehiculos.length) this.vehiculos.splice(0, this.vehiculos.length, ...quedan);
  }
  /** Where a vehicle stops for a building: before it, on the avenue; out of the base, beside it. */
  private puerta(b: Base, e: Destino): Punto {
    if (lejosDe(b.centro, e) <= PARTIDA.casaM + 8) return enRueda(b.centro, AVENIDA.ida, angulo(b.centro, e));
    // (On the side it comes from, clear of its wall.)
    const q = enRueda(e, RADIO[edificio(e.tipo)!.papel] + 6, angulo(e, b.centro));
    return this.t.pisable(q.x, q.z);
  }

  private vuela(b: Base, dt: number): void {
    if (this.vuelo) {
      const antes = this.vuelo.t;
      this.vuelo.t += dt;
      if (antes < TERMINAL.bajaS && this.vuelo.t >= TERMINAL.bajaS && this.vuelo.trae) {
        this.revisan.push({ n: this.vuelo.trae, falta: TERMINAL.revisionH * HORARIO.horaS });
        this.vuelo.trae = 0;
      }
      if (this.vuelo.t >= TERMINAL.bajaS + TERMINAL.tierraS + TERMINAL.subeS) this.vuelo = undefined;
    }
    if ((this.horas += dt / HORARIO.horaS) < TERMINAL.vuelo.cadaH || this.vuelo || b.peligro || !b.terminal?.atendida) return;
    // No more than there is a place for: the sanctuary takes in only whom it can look after.
    // (Nor for where no vehicle goes.)
    const van = (e: Destino): boolean => this.vehiculos.some((v) => VEHICULOS[v.tipo].plazas > 0 && (v.tipo === "ambulancia") === (e.tipo === VEHICULOS.ambulancia.de));
    const sitio = b.edificios.reduce((s, e) => s + (van(e) ? Math.max(0, e.plazas - e.visitas) : 0), 0) - this.enCamino;
    const trae = Math.min(Math.round(TERMINAL.vuelo.plazas * rinde(b.terminal.paso)), sitio);
    if (trae <= 0) return;
    this.horas = 0;
    this.vuelo = { t: 0, trae };
  }

  /** The places of a building nobody is on the way to. */
  private libres(e: Destino): number {
    return Math.max(0, e.plazas - e.visitas - this.vehiculos.reduce((s, v) => s + v.lleva.reduce((k, x) => k + (x.a === e.id ? x.n : 0), 0), 0));
  }
  /** Whom that vehicle would take, and where: one to each building in turn while there are seats, those that pay best first. */
  private reparto(b: Base, tipo: TipoVehiculo): { a: number; n: number }[] {
    const hospital = tipo === "ambulancia";
    const van = b.edificios
      .filter((e) => (e.tipo === VEHICULOS.ambulancia.de) === hospital && this.libres(e) > 0)
      .sort((x, y) => (SERVICIOS[y.tipo]?.tarifa ?? 0) - (SERVICIOS[x.tipo]?.tarifa ?? 0) || x.id - y.id)
      .slice(0, PARADA.maximo)
      .map((e) => ({ a: e.id, n: 0, caben: this.libres(e) }));
    let quedan = Math.min(this.esperan, VEHICULOS[tipo].plazas);
    for (let sube = true; sube && quedan > 0; ) {
      sube = false;
      for (const x of van) if (quedan > 0 && x.n < x.caben) (x.n++, quedan--, (sube = true));
    }
    return van.filter((x) => x.n).map(({ a, n }) => ({ a, n }));
  }

  /** The fire engine: out to the nearest building that burns and no other goes to, at it until it is out, and on to the next or home. */
  private bomberos(b: Base, v: Vehiculo): void {
    const suya = b.edificios.find((e) => e.id === v.de)!;
    const arde = (id: number | undefined): Destino | undefined => b.edificios.find((e) => e.id === id && e.arde);
    if (v.fuego && arde(v.fuego.en) && !b.peligro) {
      if (!v.via.length) v.fuego.echa = true;
      return;
    }
    const [sig] = b.peligro || !suya.atendido ? [] : b.edificios
      .filter((e) => e.arde && !this.vehiculos.some((o) => o !== v && o.fuego?.en === e.id))
      .sort((x, y) => lejosDe(x, v) - lejosDe(y, v) || x.id - y.id);
    const estaba = !!v.fuego;
    v.fuego = sig && { en: sig.id, echa: false };
    if (sig) {
      if (v.fase === "casa") Object.assign(v, this.puerta(b, suya));
      this.va(b, v, "apaga", sig);
    } else if (estaba) this.va(b, v, "vuelve", suya);
  }

  private conduce(b: Base, v: Vehiculo, dt: number): void {
    if (v.tipo === "bomberos") {
      this.bomberos(b, v);
      if (v.fase === "casa") return;
    }
    if (v.fase === "casa") {
      if (!b.terminal || b.peligro || !this.reparto(b, v.tipo).length) return;
      // (Not two for those one alone can take.)
      const vienen = this.vehiculos.filter((o) => o !== v && o.tipo === v.tipo && o.fase === "recoge").length;
      if (this.esperan <= vienen * VEHICULOS[v.tipo].plazas) return;
      Object.assign(v, this.puerta(b, b.edificios.find((e) => e.id === v.de)!));
      this.va(b, v, "recoge", b.terminal);
    }
    if (v.para > 0) {
      if ((v.para -= dt) > 0) return;
      this.sigue(b, v);
      return;
    }
    if (!v.via.length && v.fase === "vuelve") this.va(b, v, "vuelve", b.edificios.find((e) => e.id === v.de)!);
    let queda = VEHICULOS[v.tipo].pasoMs * dt;
    while (queda > 0 && v.via.length) {
      const q = v.via[0]!;
      const d = Math.hypot(q.x - v.x, q.z - v.z);
      if (d > 0.01) v.yaw = Math.atan2(q.x - v.x, q.z - v.z);
      if (queda >= d) {
        Object.assign(v, { x: q.x, z: q.z });
        v.via.shift();
      } else {
        v.x += ((q.x - v.x) * queda) / d;
        v.z += ((q.z - v.z) * queda) / d;
      }
      queda -= d;
    }
    if (v.via.length) return;
    if (v.fase === "vuelve") v.fase = "casa";
    else if (v.fase !== "apaga") v.para = PARADA.s;
  }

  /** Done with its stop: whoever is for there gets off, or those who wait get on; and on to the next. */
  private sigue(b: Base, v: Vehiculo): void {
    v.para = 0;
    if (v.fase === "recoge") {
      const van = this.reparto(b, v.tipo);
      this.esperan -= van.reduce((s, x) => s + x.n, 0);
      // Round the avenue, whichever comes first.
      const de = angulo(b.centro, v);
      const giro = (id: number): number => (angulo(b.centro, b.edificios.find((e) => e.id === id)!) - de + TAU * 2) % TAU;
      v.lleva = van.sort((x, y) => giro(x.a) - giro(y.a));
    } else {
      const [baja, ...quedan] = v.lleva;
      const e = b.edificios.find((x) => x.id === baja?.a);
      if (e && baja) e.visitas = Math.max(e.visitas, Math.min(e.plazas, e.visitas + baja.n));
      v.lleva = quedan;
    }
    // (A building that fell meanwhile: its people go back with it.)
    v.lleva = v.lleva.filter((x) => b.edificios.some((e) => e.id === x.a));
    const sig = b.edificios.find((e) => e.id === v.lleva[0]?.a);
    this.va(b, v, sig ? "reparte" : "vuelve", sig ?? b.edificios.find((e) => e.id === v.de)!);
  }

  private va(b: Base, v: Vehiculo, fase: Vehiculo["fase"], a: Punto | Destino): void {
    v.fase = fase;
    v.via = rutaA(this.t, b.centro, v, "tipo" in a && lejosDe(b.centro, a) > PARTIDA.casaM + 8 ? this.puerta(b, a) : a);
    // (Out of the base no avenue is kept clear: round whatever stands on its way.)
    const fuera = b.edificios.filter((e) => lejosDe(b.centro, e) > PARTIDA.casaM + 8);
    if (fuera.length) v.via = v.via.flatMap((q, i) => {
      const p = i ? v.via[i - 1]! : v;
      const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 3));
      return Array.from({ length: n }, (_, k) => ({ x: p.x + ((q.x - p.x) * (k + 1)) / n, z: p.z + ((q.z - p.z) * (k + 1)) / n }));
    });
    for (const e of fuera) {
      const r = RADIO[edificio(e.tipo)!.papel] + 6;
      v.via = v.via.map((q) => (lejosDe(e, q) < r ? enRueda(e, r, lejosDe(e, q) < 0.1 ? angulo(e, v) : angulo(e, q)) : q));
    }
  }
}

/** How many a vehicle carries. */
export const subidos = (v: Vehiculo): number => v.lleva.reduce((s, x) => s + x.n, 0);
