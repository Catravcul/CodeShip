import type { TipoVehiculo } from "@modules/macrocosmos/data/turismo";
import { PISTA, PLANTA, SITIOS_VEHICULO } from "../data/terminal";
import { ANDEN, type ParadaTurismo, type SitioTurismo } from "../data/santuarios";
import { PASO, dondeVaEn, tramo, type Horario, type P3, type Pose, type QuienVa, type Tramo } from "../domain/horario";

/**
 * LA TERMINAL Y SUS LÍNEAS EN UN SANTUARIO (docs/design/turismo-abierto.md), puro: de su sitio y sus paradas (data/santuarios.ts) y
 * del suelo de la escena salen los recorridos y el horario. Todos suben en vertical hasta pasar por encima de lo construido,
 * cruzan y bajan igual; con la nave en la pista, los tres vehículos la esperan.
 */
export interface Punto extends P3 {
  readonly id: string;
  readonly nombre: string;
}
/** The bus at a stop: from when to when it stands there, s. */
export interface Escala {
  readonly parada: Punto;
  readonly llega: number;
  readonly sale: number;
  /** How it stands there. */
  readonly yaw: number;
}
export interface PlanTurismo {
  readonly sitio: SitioTurismo;
  readonly horario: Horario;
  /** Its floor's height, m. */
  readonly y: number;
  readonly paradas: readonly Punto[];
  /** The bus' round, from the terminal and back to it. */
  readonly bus: readonly Escala[];
}
type Terminal = Pick<SitioTurismo["terminal"], "x" | "z" | "yaw" | "k">;
/** A point of the terminal's own metres, in the world. */
export function enTerminal(T: Terminal, y: number, p: P3): P3 {
  const [c, s] = [Math.cos(T.yaw) * T.k, Math.sin(T.yaw) * T.k];
  return { x: T.x + p.x * c + p.z * s, y: y + p.y * T.k, z: T.z - p.x * s + p.z * c };
}

/** How wide the turn from going up to going across is, and how much of the height it takes. */
const VUELTA = { ancho: 130, alto: 0.6 } as const;
/** Up from `a` to `alto`, across, and down to `b`, without a corner. */
export function rutaAlta(a: P3, b: P3, alto: number): readonly P3[] {
  const d = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  const r = Math.min(VUELTA.ancho, d / 2);
  const sube = (p: P3, otro: P3): P3[] => {
    const h = (alto - p.y) * VUELTA.alto;
    const [ux, uz] = [(otro.x - p.x) / d, (otro.z - p.z) / d];
    return [
      { x: p.x, y: p.y, z: p.z },
      ...Array.from({ length: 13 }, (_, i): P3 => {
        const q = (i / 12) * (Math.PI / 2);
        const fuera = r * (1 - Math.cos(q));
        return { x: p.x + ux * fuera, y: alto - h + h * Math.sin(q), z: p.z + uz * fuera };
      }),
    ];
  };
  return [...sube(a, b), ...sube(b, a).reverse()];
}
/** The highest of the ground in a circle. */
function sobre(suelo: (x: number, z: number) => number, x: number, z: number, r: number): number {
  let y = suelo(x, z);
  for (const e of [0.35, 0.7, 1]) for (let k = 0; k < 16; k++) y = Math.max(y, suelo(x + Math.cos(k * 0.3927) * r * e, z + Math.sin(k * 0.3927) * r * e));
  return y;
}
const fin = (ws: readonly Tramo[]): number => ws.at(-1)!.desde + ws.at(-1)!.dura;

/** How near one vehicle passes by another at the least, from middle to middle, m. */
export const SEPARA_M = 9;
/** Where one is, in a round of its own. */
const enRonda = (ws: readonly Tramo[], t: number): P3 => dondeVaEn({ cada: 1e6, nave: { llega: 0, sale: 0 }, lineas: { bus: ws, ambulancia: ws, bomberos: ws, nave: ws } }, "bus", Math.max(ws[0]!.desde, t))!;
/** The first round from `desde` on that keeps clear of `otros`. */
function libre(ronda: (sale: number) => readonly Tramo[], desde: number, otros: readonly (readonly Tramo[])[]): readonly Tramo[] {
  for (let s = desde; s < desde + 240; s += 2) {
    const ws = ronda(s);
    const choca = (t: number): boolean => otros.some((o) => {
      const [a, b] = [enRonda(ws, t), enRonda(o, t)];
      return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < SEPARA_M;
    });
    let t = desde;
    while (t < fin(ws) && !choca(t)) t += 0.25;
    if (t >= fin(ws)) return ws;
  }
  throw new Error("no clear round");
}

/** When the craft lands, when it leaves, when those it brought are all in the bus; and how long a vehicle stands at a stop, s. */
const LLEGA_S = 40;
const NAVE_SALE_S = 88;
const BUS_SALE_S = 112;
const PARA_S = 14;

export function planTurismo(sitio: SitioTurismo, suelo: (x: number, z: number) => number, todas: readonly ParadaTurismo[] = sitio.paradas): PlanTurismo {
  const { terminal: T } = sitio;
  const q0 = enTerminal(T, 0, { ...PLANTA, y: 0 });
  const y = T.y ?? sobre(suelo, q0.x, q0.z, PLANTA.r * T.k) + 0.1;
  const paradas = todas.map((p): Punto => ({ id: p.id, nombre: p.nombre, x: p.x, y: p.y ?? sobre(suelo, p.x, p.z, ANDEN.r) + ANDEN.alto, z: p.z }));
  const agua: Punto | undefined = sitio.agua && { id: "agua", nombre: sitio.agua.nombre, x: sitio.agua.x, y: sitio.agua.y, z: sitio.agua.z };
  const en = (id: string): Punto => (id === "agua" ? agua : paradas.find((p) => p.id === id))!;
  const suya = (q: TipoVehiculo): Punto => ({ id: "terminal", nombre: "Terminal de Vuelo", ...enTerminal(T, y, SITIOS_VEHICULO[q]) });
  const prisa = sitio.prisa ?? 1;
  const ronda = (q: TipoVehiculo, sale: number): readonly Tramo[] => {
    const ps = [suya(q), ...sitio.rondas[q].map(en), suya(q)];
    const out: Tramo[] = [];
    for (let i = 1; i < ps.length; i++) out.push(tramo(i > 1 ? fin(out) + PARA_S : sale, rutaAlta(ps[i - 1]!, ps[i]!, sitio.crucero), PASO[q] * prisa));
    return out;
  };
  // (Those who stood by for the craft leave once it is gone, and are back before the next one.)
  // (And none where another is: each waits for its turn until its whole round is clear of those before it.)
  const bus = ronda("bus", BUS_SALE_S);
  const ambulancia = libre((s) => ronda("ambulancia", s), NAVE_SALE_S + 12, [bus]);
  const bomberos = libre((s) => ronda("bomberos", s), NAVE_SALE_S + 20, [bus, ambulancia]);
  const cada = Math.ceil((Math.max(fin(bus) - 6, fin(ambulancia) - LLEGA_S + 8, fin(bomberos) - LLEGA_S + 8) + 1) / 10) * 10;
  // The craft's: from where it comes, over the pad and down.
  const pista = enTerminal(T, y, PISTA);
  const [ex, ez] = [pista.x - sitio.entra.x, pista.z - sitio.entra.z];
  const d = Math.hypot(ex, ez) || 1;
  const alto = Math.max(sitio.crucero, pista.y + 60);
  const P: readonly P3[] = [sitio.entra, { x: pista.x - (ex / d) * Math.min(400, d * 0.5), y: alto, z: pista.z - (ez / d) * Math.min(400, d * 0.5) }, { x: pista.x, y: alto, z: pista.z }, pista];
  const baja = Array.from({ length: 49 }, (_, i): P3 => {
    const t = i / 48;
    const w = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    const e = (k: "x" | "y" | "z"): number => P.reduce((s, p, n) => s + p[k] * w[n]!, 0);
    return { x: e("x"), y: e("y"), z: e("z") };
  });
  const ida = tramo(0, baja, PASO.nave);
  const nave = [{ ...ida, desde: LLEGA_S - ida.dura }, tramo(NAVE_SALE_S, [...baja].reverse(), PASO.nave)];
  return {
    sitio,
    y,
    paradas,
    horario: { cada, nave: { llega: LLEGA_S, sale: NAVE_SALE_S }, lineas: { nave, bus, ambulancia, bomberos }, ...(agua ? { enAgua: agua } : {}) },
    bus: escalas(bus, [suya("bus"), ...sitio.rondas.bus.map(en)], fin(bus) - cada),
  };
}
/** The bus' stops, from the terminal (where it stands since `desde`) and back to it. */
export function escalas(bus: readonly Tramo[], paradas: readonly Punto[], desde: number): readonly Escala[] {
  const yaw = (i: number): number => bus[(i + bus.length - 1) % bus.length]!.yaw.at(-1)!;
  return [...bus.map((w, i): Escala => ({ parada: paradas[i]!, llega: i ? bus[i - 1]!.desde + bus[i - 1]!.dura : desde, sale: w.desde, yaw: yaw(i) })), { parada: paradas[0]!, llega: fin(bus), sale: Infinity, yaw: yaw(0) }];
}
export const dondeEsta = (p: PlanTurismo, quien: QuienVa, t: number): Pose | undefined => dondeVaEn(p.horario, quien, t);
