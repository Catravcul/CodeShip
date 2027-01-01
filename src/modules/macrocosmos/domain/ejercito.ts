import { type Grande, AGUA, COMBATE, EDIFICIOS, DUREZA, EVOLUCION, GASTABLES, HEROES, NIVELES, POBLACION, PROFESIONES, RECURSOS, casaDe, combateDe, edificio, nivel, rinde, type Grado, type Nivel, type Precio, type Profesion, type Recurso, type Recursos } from "../data/ejercito";
import { investigacion, type Efecto } from "../data/investigaciones";

/**
 * Pure rules of the macrocosmos' army (data/ejercito.ts, docs/design/macrocosmos.md): the five resources and water,
 * the population cap and its upkeep, what may be recruited and why not, the friendly war (energy spent, never harm: at 0
 * one gives up and rests) and the rebuilding after it.
 */

export interface Bando {
  readonly recursos: Recursos;
  readonly grado: Grado;
  /** Buildings standing (ids; repeated ids are repeated buildings). */
  readonly edificios: readonly string[];
  /** The step each of those buildings has grown to (`EVOLUCION`), in the same order; missing: the first. */
  readonly pasos?: readonly number[];
  /**
   * The share of its yield each of those buildings gives with the people working inside it (domain/trabajo.ts
   * `rendimiento`), in the same order; missing: all of it.
   */
  readonly trabajo?: readonly number[];
  /** Warriors alive, by level (heroes alive or resting count too). */
  readonly tropas: Readonly<Partial<Record<Nivel, number>>>;
  /** The researches it has done (data/investigaciones.ts ids). */
  readonly investigadas?: readonly string[];
  /** How many of the sanctuary's species it has faced and defeated. */
  readonly vencidos?: number;
  /** Whom of those who go with them it has beaten (data/grupos-fauna.ts `haVencido`). */
  readonly grandes?: readonly Grande[];
  /** What its colossal commander gives, if it is the Solar one (data/santuarios-guerra.ts); missing: BIO-001's water. */
  readonly solar?: RindeSolar;
  /** Its share of the map's population (plazas.ts `limiteDe`); missing: that of a map with a place for each side. */
  readonly limite?: number;
}
/** A Solar Commander's gifts per minute: its water, its food, and the energy each building gets from its mini. */
export interface RindeSolar {
  readonly agua: number;
  readonly energia: number;
  /** How many buildings its minis reach. */
  readonly hasta: number;
  /** The food of the strawberries at its roots. */
  readonly alimentos?: number;
}
/** How many buildings of these a Solar Commander's minis feed: the others, up to its reach (none until it stands). */
export function alumbrados(edificios: readonly string[], s: RindeSolar): number {
  return edificios.includes("comandante") ? Math.min(s.hasta, edificios.filter((id) => id !== "comandante").length) : 0;
}

export type Factor = Exclude<keyof Efecto, "conocimiento" | "poblacionResidencia" | "produce">;
/** What its researches multiply that by, all together (1: none). */
export function mejora(b: Pick<Bando, "investigadas">, que: Factor): number {
  return (b.investigadas ?? []).reduce((k, id) => k * (investigacion(id)?.efecto[que] ?? 1), 1);
}
/** What its researches multiply the production of that resource by. */
function mejoraProduce(b: Bando, r: Recurso): number {
  return (b.investigadas ?? []).reduce((k, id) => k * (investigacion(id)?.efecto.produce?.[r] ?? 1), 1);
}

/** Population the side has (its cap, by its buildings — the Residencias raise it — never past the hard cap) and what its army uses. */
export function poblacion(b: Bando): { readonly tope: number; readonly usado: number } {
  const porResidencia = (b.investigadas ?? []).reduce((s, id) => s + (investigacion(id)?.efecto.poblacionResidencia ?? 0), 0);
  const tope = Math.min(b.limite ?? POBLACION.porPlaza, b.edificios.reduce((s, id, i) => s + Math.round(((edificio(id)?.poblacion ?? 0) + (id === "residencias" ? porResidencia : 0)) * rinde(b.pasos?.[i])), 0));
  const usado = NIVELES.reduce((s, v) => s + (b.tropas[v.nivel] ?? 0) * v.coste.poblacion, 0);
  return { tope, usado };
}

/** The share of resource income it keeps at this population used, out of the most it may have (upkeep). */
export function manutencion(usado: number, limite: number = POBLACION.porPlaza): number {
  for (const t of POBLACION.tramos) if (usado <= t.hasta * limite) return t.ingreso;
  return POBLACION.tramos[POBLACION.tramos.length - 1]!.ingreso;
}

/** Water, the secondary system: what the buildings supply (and `traida`, what comes from outside them) and need, and the share every producer yields (1 = enough). `solar`: its colossal commander is the Solar one. */
export function agua(edificios: readonly string[], traida = 0, pasos?: readonly number[], solar?: RindeSolar): { readonly oferta: number; readonly demanda: number; readonly cubre: number } {
  let oferta = traida;
  let demanda = 0;
  edificios.forEach((id, i) => {
    const a = (id === "comandante" ? solar?.agua : undefined) ?? edificio(id)?.agua ?? 0;
    // One that has grown supplies more; it needs the same.
    if (a > 0) oferta += a * rinde(pasos?.[i]);
    else demanda -= a;
  });
  const cubre = demanda === 0 ? 1 : Math.max(AGUA.minimo, Math.min(1, oferta / demanda));
  return { oferta, demanda, cubre };
}

/**
 * What the side earns per minute: its producers, times the water they get, times the upkeep of its army. `traida` and
 * `luz`: the water and the energy that come from outside its buildings (its key places).
 */
export function ingreso(b: Bando, traida = 0, luz = 0): Recursos {
  const mantiene = manutencion(poblacion(b).usado, b.limite);
  const factor = agua(b.edificios, traida, b.pasos, b.solar).cubre * mantiene;
  const r: Record<Recurso, number> = { biomasa: 0, materiaTecnica: 0, energia: 0, alimentos: 0, conocimiento: 0 };
  b.edificios.forEach((id, i) => {
    const p = edificio(id)?.produce;
    // Nothing is made by itself: what the people inside it make (Berón 2026-12-30 17:05).
    if (p) for (const k of RECURSOS) r[k] += (p[k] ?? 0) * factor * rinde(b.pasos?.[i]) * (b.trabajo?.[i] ?? 1);
  });
  // The light of the minis and the strawberries at the colossal's roots need no water.
  r.energia += luz * mantiene;
  const sol = b.edificios.indexOf("comandante");
  if (b.solar && sol >= 0) {
    const k = rinde(b.pasos?.[sol]) * mantiene;
    r.energia += alumbrados(b.edificios, b.solar) * b.solar.energia * k;
    r.alimentos += (b.solar.alimentos ?? 0) * k;
  }
  for (const k of RECURSOS) r[k] *= mejoraProduce(b, k);
  return r;
}

/** The first resource the side lacks for this price, if any. */
export function falta(r: Recursos, p: Precio): Recurso | undefined {
  return GASTABLES.find((k) => r[k] < (p[k] ?? 0));
}

export type Motivo = "edificio" | "investigacion" | "combate" | "animales" | Grande | "grado" | "tope" | "poblacion" | Recurso;

/** The conocimiento gathered that unlocks level n. */
export const saberNivel = (n: Nivel): number => nivel(n).conocimiento;

/** The marks of conocimiento in order, with what each one unlocks (buildings' ids and levels). */
export const MARCAS: readonly { readonly saber: number; readonly edificios: readonly string[]; readonly niveles: readonly Nivel[] }[] = [
  ...new Set([...EDIFICIOS.map((e) => e.conocimiento ?? 0), ...NIVELES.map((v) => v.conocimiento)]),
]
  .filter((k) => k > 0)
  .sort((a, b) => a - b)
  .map((saber) => ({ saber, edificios: EDIFICIOS.filter((e) => e.conocimiento === saber).map((e) => e.id), niveles: NIVELES.filter((v) => v.conocimiento === saber).map((v) => v.nivel) }));

/** Whether the side may recruit one of level n and that trade now, and if not, the first reason why. */
export function puedeReclutar(b: Bando, n: Nivel, profesion: Profesion = "guerrero"): { readonly ok: true } | { readonly ok: false; readonly motivo: Motivo } {
  const v = nivel(n);
  // Those who work inside the buildings are not units; the others come out of their own building.
  const casa = casaDe(n, profesion);
  if (!casa || !b.edificios.includes(casa)) return { ok: false, motivo: "edificio" };
  if (v.investigacion && !b.investigadas?.includes(v.investigacion)) return { ok: false, motivo: "investigacion" };
  // The masters come of a symbiosis with the sanctuary's animals: science (above), combat and having faced them.
  const combate = combateDe(n);
  if (combate.length && !combate.some((c) => b.investigadas?.includes(c))) return { ok: false, motivo: "combate" };
  if ((b.vencidos ?? 0) < (v.animales ?? 0)) return { ok: false, motivo: "animales" };
  const tiene = b.tropas[n] ?? 0;
  const grado = n === 5 ? HEROES.gradoPorHeroe[tiene] ?? 4 : v.grado;
  if (v.tope !== undefined && tiene >= v.tope) return { ok: false, motivo: "tope" };
  if (b.grado < grado) return { ok: false, motivo: "grado" };
  if (v.vence && !b.grandes?.includes(v.vence)) return { ok: false, motivo: v.vence };
  if (b.recursos.conocimiento < saberNivel(n)) return { ok: false, motivo: "conocimiento" };
  const s = poblacion(b);
  if (s.usado + v.coste.poblacion > s.tope) return { ok: false, motivo: "poblacion" };
  const k = falta(b.recursos, coste(b, n));
  return k ? { ok: false, motivo: k } : { ok: true };
}

/** What one of level n costs this side now (resources only): the first hero costs only its population. */
export function coste(b: Bando, n: Nivel): Precio {
  const { poblacion: _p, ...precio } = nivel(n).coste;
  if (n === 5 && HEROES.primeroGratis && (b.tropas[5] ?? 0) === 0) return {};
  return precio;
}

/** One friendly spell on a warrior: it spends energy (never more than it has); at 0 it gives up, laughing, and rests. */
export function soplo(e: { readonly energia: number }, fuerza: number): { readonly energia: number; readonly rendido: boolean } {
  const energia = Math.max(0, e.energia - Math.max(0, fuerza));
  return { energia, rendido: energia === 0 };
}

/** How long a warrior of level n rests after giving up (s): half with a hospital. */
export function reposo(b: Bando, n: Nivel): number {
  return nivel(n).reposoS * (b.edificios.includes("hospital") ? 0.5 : 1) * mejora(b, "reposo");
}

/** Spells on a building: its strength goes down; at 0 it shines and a black hole absorbs it (it must be rebuilt). */
export function desgaste(solidez: number, fuerza: number): { readonly solidez: number; readonly absorbido: boolean } {
  const s = Math.max(0, solidez - Math.max(0, fuerza));
  return { solidez: s, absorbido: s === 0 };
}

/**
 * What giving a building back that share of its strength costs (0–1): the same share of what building it cost (Berón
 * 2026-12-27 12:11: «se divide el coste del edificio para sus puntos de energía de modo que repararlo es pagar una
 * parte de lo que cuesta su construcción»). Grown or not, the price of the whole is that of its first step.
 */
export function reparacion(id: string, parte: number): Precio {
  return Object.fromEntries(Object.entries(edificio(id)!.coste).map(([k, v]) => [k, v * parte]));
}

/** After a war: every absorbed building becomes a rebuilding mission, at its cost, the main building first. */
export function reconstruccion(absorbidos: readonly string[]): readonly { readonly id: string; readonly coste: Precio }[] {
  const orden = (id: string) => (id === "principal" ? 0 : 1 + EDIFICIOS.findIndex((e) => e.id === id));
  return [...absorbidos].sort((a, b) => orden(a) - orden(b)).map((id) => ({ id, coste: edificio(id)!.coste }));
}

/** A unit: its level, its profession and, if it moved away from its profession's default, its own inclination (body share 0–1). */
export interface Unidad {
  readonly nivel: Nivel;
  readonly profesion: Profesion;
  readonly cuerpo?: number;
}

/** The unit's inclination: its own, else its profession's (always within 0–1). */
export function inclinacion(u: Unidad): { readonly cuerpo: number; readonly invocacion: number } {
  const c = Math.min(1, Math.max(0, u.cuerpo ?? PROFESIONES.find((p) => p.id === u.profesion)!.cuerpo));
  return { cuerpo: c, invocacion: 1 - c };
}

/**
 * How hard the unit strikes with each inclination (energy it spends on a rival per blow, for `soplo`): its level's
 * energy × its share × the side's researches for that side (the training centre's rooms), and its reach.
 */
export function ataque(b: Bando, u: Unidad, modo: "cuerpo" | "invocacion"): { readonly fuerza: number; readonly alcanceM: number } {
  const k = mejora(b, modo === "cuerpo" ? "fuerzaCuerpo" : "fuerzaInvocacion") * mejora(b, "fuerza");
  return { fuerza: nivel(u.nivel).energia * COMBATE.golpe * inclinacion(u)[modo] * k, alcanceM: COMBATE.alcanceM[modo] };
}

/** How far round where it falls a blow of that level lands (m); 0: only on its target (`COMBATE.porNivel`). */
export function impacto(n: Nivel): number {
  return COMBATE.porNivel[n].impactoM ?? 0;
}

/** What one of that level spends, without striking, on the rivals round it. */
export interface Aura {
  readonly radioM: number;
  /** Energy per second at its side. */
  readonly fuerzaS: number;
  /** Whether it fades with the distance, down to nothing at its edge. */
  readonly cae: boolean;
}
/** The passive blow of that level on a field of that radius: none below level 5; at 6 it reaches a third of the field across. */
export function aura(n: Nivel, radioCampo: number): Aura | undefined {
  const p = COMBATE.porNivel[n].pasivo;
  return p && { radioM: p.radioM ?? radioCampo * 2 * (p.mapa ?? 0), fuerzaS: nivel(n).energia * p.fuerzaS, cae: !!p.cae };
}
/** What that aura spends per second on a rival that far. */
export function auraEn(a: Aura, d: number): number {
  return d >= a.radioM ? 0 : a.fuerzaS * (a.cae ? 1 - d / a.radioM : 1);
}

/** The energy one of that level has in this side (its researches raise it). */
export function energiaDe(b: Pick<Bando, "investigadas">, n: Nivel): number {
  return nivel(n).energia * mejora(b, "energia");
}

export type MotivoInvestiga = "edificio" | "hecha" | "requiere" | "grado" | Recurso;
/**
 * Whether the side may buy that research now (its building up, the one before it done, the tier, the price). `antes`:
 * those already waiting in the line it would join, which count as done for what it asks first.
 */
export function puedeInvestigar(b: Bando, id: string, antes: readonly string[] = []): { readonly ok: true } | { readonly ok: false; readonly motivo: MotivoInvestiga } {
  const i = investigacion(id);
  if (!i || !b.edificios.includes(i.edificio)) return { ok: false, motivo: "edificio" };
  if (b.investigadas?.includes(id)) return { ok: false, motivo: "hecha" };
  if (i.requiere && !b.investigadas?.includes(i.requiere) && !antes.includes(i.requiere)) return { ok: false, motivo: "requiere" };
  if (b.grado < (i.grado ?? 1)) return { ok: false, motivo: "grado" };
  const k = falta(b.recursos, i.coste);
  return k ? { ok: false, motivo: k } : { ok: true };
}

/** What growing a building to its next step costs (a share of its price), and what it asks for; none at the top or for the main one. */
export function ampliacion(tipo: string, paso: number): { readonly paso: number; readonly nombre: string; readonly grado: Grado; readonly coste: Precio; readonly s: number } | undefined {
  const e = edificio(tipo);
  const n = EVOLUCION.niveles.find((x) => x.nivel === paso + 1);
  if (!e || !n || e.papel === "principal") return undefined;
  return { paso: n.nivel, nombre: n.nombre, grado: n.grado, coste: Object.fromEntries(GASTABLES.flatMap((k) => (e.coste[k] ? [[k, Math.round(e.coste[k]! * n.coste)]] : []))), s: n.s };
}

/** What hardening a building to its next level costs (a share of its price), and what it asks for; none at the top (data `DUREZA`). */
export function endurecimiento(tipo: string, dureza: number): { readonly nivel: number; readonly grado: Grado; readonly coste: Precio; readonly s: number } | undefined {
  const e = edificio(tipo);
  const n = DUREZA.niveles.find((x) => x.nivel === dureza + 1);
  if (!e || !n) return undefined;
  return { nivel: n.nivel, grado: n.grado, coste: Object.fromEntries(GASTABLES.flatMap((k) => (e.coste[k] ? [[k, Math.round(e.coste[k]! * n.coste)]] : []))), s: n.s };
}

/** Moving a unit towards one side with experience (heroes and masters): its body share shifts by d, within 0–1. */
export function inclinar(u: Unidad, d: number): Unidad {
  return { ...u, cuerpo: Math.min(1, Math.max(0, inclinacion(u).cuerpo + d)) };
}
