/**
 * The Mapa of a microcosm (docs/design/microcosmos.md «El Mapa»; Berón 2026-12-16: «los controles son globales»): its
 * places as the common Mapa window's nodes (tasks/application/areas.ts), each with a point to go to inside its walk
 * world. Its buildings and their rooms and courts, its open places, its waters, its altars and the portal. Pure: the
 * scene (src/microcosmos-academia.ts) opens the window with it and puts her (or guides her) at `llegar`.
 */
import { blocked, placeAt, type WalkWorld } from "@modules/aerial-sanctuary/domain/walk";
import type { AreaMap, AreaNode } from "@modules/tasks/application/areas";
import type { MicroDatos } from "../data/tipos";
import { academiaWorld, huella, K, zonaAt } from "./mundo";

/** A place of the Mapa: where to go is `llegar` (real metres of the place); `junto`: beside it, not in it. */
export interface SitioMapa extends AreaNode {
  readonly llegar: { readonly x: number; readonly z: number };
  readonly junto?: true;
}

type Rect = { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
const inRect = (r: Rect, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
/** How far a point is out of a rectangle (0 inside). */
const fuera = (r: Rect, x: number, z: number) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const mid = (r: Rect) => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 });

/** Her body fits standing there, on a floor (not swimming). */
function libre(d: MicroDatos, w: WalkWorld, x: number, z: number): boolean {
  const fy = d.EDIFICIOS.find((b) => inRect(b, x, z))?.floor ?? 0;
  const b = placeAt(w, x * K, fy * K + 0.01, z * K);
  return !!b && b.motion === "gravedad" && !blocked(w, b.x, b.y + 0.01, b.z, 1.6);
}

/** The first free point that `ok` accepts, in rings (0,5 m apart) round `from`, out to `hasta` metres. */
function buscar(d: MicroDatos, w: WalkWorld, from: { x: number; z: number }, hasta: number, ok: (x: number, z: number) => boolean): { x: number; z: number } | undefined {
  for (let r = 0; r <= hasta; r += 0.5) {
    const n = r === 0 ? 1 : Math.ceil((2 * Math.PI * r) / 0.5);
    for (let i = 0; i < n; i++) {
      const x = from.x + r * Math.cos((2 * Math.PI * i) / n);
      const z = from.z + r * Math.sin((2 * Math.PI * i) / n);
      if (ok(x, z) && libre(d, w, x, z)) return { x, z };
    }
  }
  return undefined;
}

/** A point in a room, court or open place: from a story place in it (people go there), or its middle. */
function dentroDe(d: MicroDatos, w: WalkWorld, r: Rect, ok: (x: number, z: number) => boolean): { x: number; z: number } | undefined {
  const l = d.LUGARES.find((q) => ok(q.x, q.z));
  return buscar(d, w, l ?? mid(r), Math.hypot(r.x1 - r.x0, r.z1 - r.z0), ok);
}

/** A point beside a thing (an altar, a water, the portal): on the ground just out of it. */
function juntoA(d: MicroDatos, w: WalkWorld, r: Rect, desde = 0.6): { x: number; z: number } | undefined {
  return buscar(d, w, mid(r), Math.max(r.x1 - r.x0, r.z1 - r.z0) / 2 + 8, (x, z) => {
    const f = fuera(r, x, z);
    return f >= desde && f <= 8;
  });
}

const caja = (r: Rect, y0: number, h: number) => ({ centre: { x: (r.x0 + r.x1) / 2, y: y0 + h / 2, z: (r.z0 + r.z1) / 2 }, half: { x: (r.x1 - r.x0) / 2, y: h / 2, z: (r.z1 - r.z0) / 2 } });

/** The Mapa of microcosm `d`: its places, each with where to go. Throws if one has nowhere to stand (a data error). */
export function mapaMicrocosmos(d: MicroDatos): { readonly map: AreaMap; readonly sitios: readonly SitioMapa[] } {
  const w = academiaWorld(true, d);
  const sitios: SitioMapa[] = [];
  const add = (n: Omit<SitioMapa, "goal" | "fixture" | "llegar">, llegar: { x: number; z: number } | undefined) => {
    if (!llegar) throw new Error(`Mapa del microcosmos ${d.id}: «${n.id}» no tiene dónde estar`);
    sitios.push({ ...n, goal: n.id, fixture: n.id, llegar });
  };
  for (const b of d.EDIFICIOS) {
    const salas = [...b.rooms, ...(b.courts ?? [])];
    add({ id: b.id, label: b.label, desc: salas.length ? `Edificio: ${salas.map((s) => s.label).join(", ")}` : "Edificio", category: "Edificios", scope: { edificio: b.id }, ...caja(b, 0, b.floor + b.wallH) }, dentroDe(d, w, b, (x, z) => inRect(b, x, z)));
    // A one-room building (the museum, a hut) has its room's id: the building is that room.
    for (const r of b.rooms.filter((q) => q.id !== b.id)) add({ id: r.id, label: r.label, desc: `En ${b.label}`, category: "Estancias", scope: { edificio: b.id }, ...caja(r, b.floor, b.wallH) }, dentroDe(d, w, r, (x, z) => zonaAt(x, z, d) === r.id));
    for (const c of b.courts ?? []) add({ id: c.id, label: c.label, desc: `Patio de ${b.label}`, category: "Patios", scope: { edificio: b.id }, ...caja(c, b.floor, 0.5) }, dentroDe(d, w, c, (x, z) => zonaAt(x, z, d) === c.id));
  }
  for (const l of d.LUGARES_ABIERTOS) add({ id: l.id, label: l.label, desc: "Al aire libre", category: "Al aire libre", ...caja(l, 0, 0.5) }, dentroDe(d, w, l, (x, z) => zonaAt(x, z, d) === l.id));
  for (const a of d.AGUAS) add({ id: a.id, label: a.label, desc: a.basin ? "Para beber y lavarse: junto al pilón" : `Agua de ${a.depth.toLocaleString("es")} m: en su orilla`, category: "Aguas", junto: true, ...caja(a, -a.depth, a.depth) }, juntoA(d, w, a));
  for (const a of d.ALTARES) add({ id: a.id, label: a.label, desc: a.fire ? "Altar con su fuego" : "Altar", category: "Altares", junto: true, ...caja(huella(a), 0, a.h) }, juntoA(d, w, huella(a)));
  const p = d.PORTAL;
  const pr = { x0: p.x - p.r, x1: p.x + p.r, z0: p.z - p.r, z1: p.z + p.r };
  add({ id: "portal", label: "El portal (la salida)", desc: "Por él se vuelve al santuario: junto a él se ofrece la salida", category: "Portal", junto: true, ...caja(pr, 0, p.r * 2) }, juntoA(d, w, pr, 1));
  // The microcosm is inside sanctuary 1's simulation machine: its vehicle for the window (`whole` names it).
  return { map: { vehicle: "santuario-1", nodes: sitios, links: [] }, sitios };
}

/** The place she is at (real metres): the room or place she stands in, or a thing she stands beside. */
export function sitioEn(d: MicroDatos, sitios: readonly SitioMapa[], x: number, z: number): string | undefined {
  const zona = zonaAt(x, z, d);
  if (sitios.some((s) => s.id === zona)) return zona;
  let best: { id: string; f: number } | undefined;
  for (const s of sitios) {
    if (!s.junto) continue;
    const f = fuera({ x0: s.centre.x - s.half.x, x1: s.centre.x + s.half.x, z0: s.centre.z - s.half.z, z1: s.centre.z + s.half.z }, x, z);
    if (f <= 8.5 && (!best || f < best.f)) best = { id: s.id, f };
  }
  return best?.id;
}
