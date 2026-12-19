import type { Amounts } from "@modules/station/domain/materials";
import type { Encargo } from "./fabricacion";

/**
 * Where a delivery comes from: an order to the Sanctuary, the tug's boulder or a mass-driver package.
 * Other sources (a subjugated asteroid sending resources, branch niveles-subyugacion) name their own.
 */
export type DeliverySource = "santuario" | "remolcador" | "lanzador" | (string & {});

export interface Delivery {
  readonly id: number;
  readonly source: DeliverySource;
  readonly label: string;
  /** What reaches the store: station material ids (kg, or kit units). */
  readonly goods: Amounts;
  readonly hoursTotal: number;
  hoursLeft: number;
  /** Arrived, but the store had no room for it («Almacén lleno», HC-02): it waits in the inbox. */
  waiting?: boolean;
  /** T121 (D158): how an order leaves Earth (sanctuary 3's kingdom): its launcher's id and its carrier's («libre»: on its own). */
  readonly via?: ViaEnvio;
}

export interface ViaEnvio {
  readonly lanzador: string;
  readonly portador?: string;
  /** T123 (D160): what kind of job it is in the kingdom's factory, and its hours there (counted in `hoursTotal`, first). */
  readonly encargo?: Encargo;
  readonly fabricaH?: number;
}

/** What a saved game keeps of the deliveries on their way (T121, D158: «los envíos del 6 en camino no se guardan»). */
export interface DeliveriesSnapshot {
  readonly next: number;
  readonly list: readonly Delivery[];
}

/**
 * Port: how anything sends goods to the station. Whoever has something on its way calls `send` with
 * the hours it takes on the station clock; the goods land in the store when they run out.
 */
export interface StationInbox {
  send(source: DeliverySource, label: string, goods: Amounts, hours: number): Delivery;
}

/**
 * Everything on its way to the station. Unlike machine jobs they travel in parallel: each one
 * counts its own hours on the station clock and lands when they run out.
 */
export class DeliveryLine implements StationInbox {
  private readonly list: Delivery[] = [];
  private nextId = 1;

  get pending(): readonly Delivery[] {
    return this.list;
  }

  send(source: DeliverySource, label: string, goods: Amounts, hours: number, via?: ViaEnvio): Delivery {
    const d: Delivery = { id: this.nextId++, source, label, goods, hoursTotal: hours, hoursLeft: hours, ...(via ? { via } : {}) };
    this.list.push(d);
    return d;
  }

  /** What is on its way, as plain JSON for the saved game. */
  snapshot(): DeliveriesSnapshot {
    return { next: this.nextId, list: this.list.map((d) => ({ ...d, goods: { ...d.goods } })) };
  }

  /** Back to a kept list (what cannot be read is dropped: nothing on its way). */
  restore(s: unknown): void {
    this.list.splice(0);
    for (const d of leerEnvios(s)) this.list.push({ ...d });
    const next = typeof (s as { next?: unknown } | undefined)?.next === "number" ? (s as { next: number }).next : 1;
    this.nextId = Math.max(next, ...this.list.map((d) => d.id + 1), 1);
  }

  /** Arrived and waiting for room in the store. */
  get waiting(): readonly Delivery[] {
    return this.list.filter((d) => d.waiting);
  }

  /**
   * Let `hours` pass; returns what landed, soonest first. `accept` is the store saying whether it has
   * room for a delivery (and taking it): a refused one, and every one after it, waits in the inbox
   * until a later tick (HC-02).
   */
  tick(hours: number, accept: (d: Delivery) => boolean = () => true): Delivery[] {
    for (const d of this.list) d.hoursLeft = Math.max(0, d.hoursLeft - hours);
    const arrived = this.list.filter((d) => d.hoursLeft <= 1e-9).sort((a, b) => a.id - b.id);
    const landed: Delivery[] = [];
    let open = true;
    for (const d of arrived) {
      open &&= accept(d);
      if (!open) {
        d.waiting = true;
        continue;
      }
      d.waiting = false;
      this.list.splice(this.list.indexOf(d), 1);
      landed.push(d);
    }
    return landed;
  }
}

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** The deliveries a saved snapshot holds, checked (a broken one is left out). Pure: sanctuary 3 reads the 6's with it. */
const ENCARGOS = new Set(["vivo", "propulsante", "suministros", "pieza", "nave"]);

export function leerEnvios(s: unknown): Delivery[] {
  const list = (s as { list?: unknown } | undefined)?.list;
  if (!Array.isArray(list)) return [];
  return list.flatMap((d): Delivery[] => {
    if (!d || typeof d !== "object") return [];
    const q = d as Record<string, unknown>;
    if (!num(q.id) || typeof q.source !== "string" || typeof q.label !== "string" || !num(q.hoursTotal) || !num(q.hoursLeft)) return [];
    const goods = q.goods && typeof q.goods === "object" ? Object.fromEntries(Object.entries(q.goods as Record<string, unknown>).filter(([, v]) => num(v))) as Amounts : {};
    const v = q.via as Record<string, unknown> | undefined;
    const via = v && typeof v.lanzador === "string" ? { lanzador: v.lanzador, ...(typeof v.portador === "string" ? { portador: v.portador } : {}), ...(typeof v.encargo === "string" && ENCARGOS.has(v.encargo) ? { encargo: v.encargo as Encargo } : {}), ...(num(v.fabricaH) ? { fabricaH: v.fabricaH } : {}) } : undefined;
    return [{ id: q.id, source: q.source, label: q.label, goods, hoursTotal: q.hoursTotal, hoursLeft: q.hoursLeft, ...(q.waiting === true ? { waiting: true } : {}), ...(via ? { via } : {}) }];
  });
}

/**
 * F2 (pendientes.md; T123, D160): where an order is now: still in the 3's kingdom factory (its first `fabricaH` hours),
 * or on its way (launched). Anything with no factory time is on its way from the start.
 */
export function etapaEnvio(d: Pick<Delivery, "hoursTotal" | "hoursLeft" | "via">): "en la fábrica" | "en camino" {
  const f = d.via?.fabricaH ?? 0;
  return d.hoursTotal - d.hoursLeft < f ? "en la fábrica" : "en camino";
}
