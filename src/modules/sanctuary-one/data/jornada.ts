import { STATIONS, stationWorld } from "./estaciones";
import { carpetRoute, type CarpetStation } from "./alfombras";
import { model } from "./catalog";
import type { Instance, S1Area, S1Layout } from "./layout";
import { ROOM_OWNERS } from "./models/residencia";
import { ARENA_Y, CROWN } from "./castillos";
import { BASE, CAP_RING, LOBES, STAFF, TOWERS, WATER_Y, lobeRadius, orillas } from "./site";
import { trunkHalfOf } from "./paso";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import type { Activity, Waypoint } from "../domain/motion";
import { plazaDe, type AreaJornada, type MiembroJornada, type ModeloJornada } from "@modules/jornada/domain/reparto";
import { MAESTROS_S1 } from "./maestros";

/**
 * WHERE EACH ONE GOES during the workday (domain/motion.ts WORKDAY) and the way there. Cold Sanctuary hands out the
 * day's missions with its WorkRoster; until the missions are ported here (misiones-y-jornada.md §3), each person has a
 * fixed workplace (round robin over the work floors, ours), trains in turn on the training floors, eats in the
 * restaurant, spends the free hours in the Residencia's plaza or on the hub, and sleeps in their own room.
 */
export interface Place {
  readonly area: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly pose: "stand" | "sit" | "supine";
  /** The model of the thing she works at here, if any: its challenge's steps are what she is seen doing. */
  readonly work?: string;
}

/** The work floors (ours, until WorkRoster): kitchen, hospital, vet, cría, labs, workshops, farm and guard. */
export const WORK_FLOORS = ["restaurante", "hospital", "hospital-veterinario", "cria-carne-cultivada", "construccion", "mecanica-garaje", "textil-huerto", "campos-huerto", "informatica", "laboratorios", "asambleas-guardia"] as const;
export const TRAINING_FLOORS = ["gimnasio", "funcional", "combate", "salas"] as const;

/** Is (x, z) on ice or land (else it is sea)? */
export function onGround(x: number, z: number): boolean {
  return LOBES.some((l, i) => l.r > 0 && Math.hypot(x - l.x, z - l.z) <= lobeRadius(l, i, x, z)) || onBase(x, z);
}

/** Is (x, z) on a tree's base at sea (site.ts BASE: its deck round the trunk, not its hole)? */
function onBase(x: number, z: number): boolean {
  return TOWERS.some((t) => {
    const OH = trunkHalfOf(t) + TREE.wall.value;
    const BH = OH + BASE.walk;
    return Math.abs(x - t.x) <= BH && Math.abs(z - t.z) <= BH && (Math.abs(x - t.x) >= OH || Math.abs(z - t.z) >= OH);
  });
}

const FLOORISH = /suelo|alfombras|bahia|bancal|zona-/;

/** A spot 0,7 m in front of the n-th thing of an area (its −z side turned by its yaw), facing it. */
function spotAt(list: readonly Instance[], n: number, a: S1Area, pose: Place["pose"]): Place {
  const it = list[n % list.length];
  if (!it) return { area: a.id, x: a.x, y: a.y, z: a.z, yaw: 0, pose: "stand" };
  // On a machine with a station (a gym seat, a treadmill's belt) they work on it, not in front of it.
  const st = STATIONS[it.model];
  if (st) {
    const w = stationWorld(st, it);
    return { area: a.id, x: w.x, y: it.y + (st.y ?? 0), z: w.z, yaw: w.yaw, pose, work: it.model };
  }
  const d = model(it.model);
  const off = d.size.z / 2 + 0.7;
  const x = it.x - off * Math.sin(it.rot);
  const z = it.z - off * Math.cos(it.rot);
  return { area: a.id, x, y: a.y, z, yaw: Math.atan2(it.x - x, it.z - z), pose, work: it.model };
}

/**
 * People whose work is their own in Cold Sanctuary: Sadhguru teaches yoga (WorkdayDirector: he meditates in the yoga
 * room), the Magnate is the sanctuary's teacher (Magnate.cs «la maestra del santuario»), Neo is a child: school and play.
 */
export const ROLES: Readonly<Record<string, { tareas?: string; entrenamiento?: string }>> = {
  Sadhguru: { tareas: "salas", entrenamiento: "salas" },
  Nevaeh: { tareas: "residencia-cima" },
  Neo: { tareas: "residencia-cima", entrenamiento: "funcional" },
};

/**
 * D148 (T112, Berón 2026-12-14: «todos los miembros del santuario son otorgados una jornada diaria aleatoria para repartir
 * a todos el personal en las áreas del santuario y mezclarlos para que varíen los compañeros»): the 1's two models of the
 * shared daily jornada (modules/jornada/domain/reparto.ts, the same as the 2's and the 3's). Each day each one gets, at
 * random (deterministic by day and member), the training floor of their two training blocks and the work floor of their
 * task blocks, spread by each floor's room and mixed. Fixed: Sadhguru's yoga room, the Magnate's and Neo's crown (ROLES),
 * and each master's own floor, which they lead (data/maestros.ts `trabajo`; ours). The floors' room is ours (licencia):
 * the yoga room's 8 mats and the guide's dais (9); the gym, 30; the functional and combat floors, 20 and 16; each work
 * floor, 10. The pigs keep their own jornada (cerdoPlaces: they learn in the crown and swim at sea).
 */
export const AFORO_S1: Readonly<Record<(typeof WORK_FLOORS)[number] | (typeof TRAINING_FLOORS)[number], number>> = {
  restaurante: 10, hospital: 10, "hospital-veterinario": 10, "cria-carne-cultivada": 10, construccion: 10, "mecanica-garaje": 10, "textil-huerto": 10, "campos-huerto": 10, informatica: 10, laboratorios: 10, "asambleas-guardia": 10,
  gimnasio: 30, funcional: 20, combate: 16, salas: 9,
};
const areasS1 = (fs: readonly string[]): AreaJornada[] => fs.map((id) => ({ id, aforo: AFORO_S1[id as keyof typeof AFORO_S1] }));
const miembrosS1 = (k: "tareas" | "entrenamiento"): MiembroJornada[] => [
  ...STAFF.map((id) => {
    const f = ROLES[id]?.[k];
    return f ? { id, fijo: () => f } : { id };
  }),
  ...MAESTROS_S1.map((m) => (k === "tareas" ? { id: m.id, fijo: () => m.trabajo } : { id: m.id })),
];
/** The 1's daily jornada: one model for the training blocks and one for the task blocks (block 0 each). */
export const JORNADA_S1_ENTRENO: ModeloJornada = { semilla: "santuario-1:entrenamiento", bloques: [0], areas: areasS1(TRAINING_FLOORS), miembros: miembrosS1("entrenamiento") };
export const JORNADA_S1_TAREAS: ModeloJornada = { semilla: "santuario-1:tareas", bloques: [0], areas: areasS1(WORK_FLOORS), miembros: miembrosS1("tareas") };
/** Where `id` trains and works on day `dia` (its floor and its place in it). */
export function s1DelDia(id: string, dia: number): { entrenamiento?: { area: string; hueco: number }; tareas?: { area: string; hueco: number } } {
  const e = plazaDe(JORNADA_S1_ENTRENO, id, 0, dia);
  const t = plazaDe(JORNADA_S1_TAREAS, id, 0, dia);
  return { ...(e ? { entrenamiento: e } : {}), ...(t ? { tareas: t } : {}) };
}

/**
 * A place on the lower bed of an aposento's bunk (models/residencia.ts: «cama-litera de 8», four places below at 0,9 m
 * from x −3,95 to −1,25 of the room's frame, z 2,3), lying (as Cold Sanctuary's people sleep), turned with the room.
 * `k` 0–3 below, 4–7 above (3,2 m up: the upper bed). Without the room, at the crown, standing.
 */
function bunkAt(L: S1Layout, label: string, k: number): Place {
  const home = L.areas.find((a) => a.furnish === "residencia-cima")!;
  const cabin = L.instances.find((q) => q.area === home.id && q.model.startsWith("res-habitacion") && q.name === label);
  if (!cabin) return { area: home.id, x: home.x, y: home.y, z: home.z, yaw: 0, pose: "stand" };
  const dx = -3.95 + (k % 4) * 0.9;
  const dz = 2.3;
  const c = Math.cos(cabin.rot);
  const s = Math.sin(cabin.rot);
  return { area: home.id, x: cabin.x + dx * c + dz * s, y: cabin.y + 0.85 + (k >= 4 ? 3.2 : 0), z: cabin.z - dx * s + dz * c, yaw: cabin.rot + Math.PI, pose: "supine" };
}

/** The free aposentos of the Residencia's crown (ROOM_OWNERS has 25; the crown has 30). */
const FREE_ROOMS = [26, 27, 28, 29, 30] as const;
/**
 * T77 (D98, Berón 2026-12-11: «deberían usar las camas, y esto va para los maestros de todos los sanctuaries y los
 * animales emblema pues al poder tomar forma humana, son categorizados como humanos y deben aprovechar todas las
 * instalaciones»): the `k`-th bed of the free aposentos, the lower beds of the five first (20) and then the upper ones
 * (20 more). Shared out (ours): 0 the staff without a room (Sadhguru), 1–14 the masters (data/maestros.ts), from 15 the
 * pigs in their human form (`cerdoPlaces`).
 */
export function camaLibre(L: S1Layout, k: number): Place {
  const j = ((k % 40) + 40) % 40;
  const room = FREE_ROOMS[j % 5]!;
  const plaza = Math.floor(j / 5);
  return bunkAt(L, `Aposento libre ${room}`, plaza);
}
/** The first bed of the masters and of the pigs among the free ones. */
export const CAMA_MAESTRO_0 = 1;
export const CAMA_CERDO_0 = 15;

/** Each person's place for each activity on day `dia` (D148: their training and work floors, the day's jornada). */
export function staffPlaces(L: S1Layout, dia = 0): Map<string, Record<Activity, Place>> {
  const byFurnish = new Map(L.areas.filter((a) => a.furnish).map((a) => [a.furnish!, a]));
  const things = new Map<string, Instance[]>();
  for (const i of L.instances) if (!FLOORISH.test(i.model) && model(i.model).shape !== "figura" && !i.wander) things.set(i.area, [...(things.get(i.area) ?? []), i]);
  const at = (furnish: string, n: number, pose: Place["pose"]): Place => {
    const a = byFurnish.get(furnish)!;
    return spotAt(things.get(a.id) ?? [], n, a, pose);
  };
  // (The pole's trees have no hub: there all spend their free time in the Residencia.)
  const hub = L.areas.find((a) => a.id === "hielo:Centro");
  const out = new Map<string, Record<Activity, Place>>();
  STAFF.forEach((name, i) => {
    // Their room: the one whose owners include them (Tote is JefeConstruccion), else a free one.
    const who = name === "JefeConstruccion" ? "Tote" : name === "Nevaeh" ? "la Magnate" : name;
    const room = ROOM_OWNERS.findIndex((o) => o.split(/, | y /).includes(who));
    // Her aposento in a castle of the Residencia's crown (castillos.ts, 2026-11-24): its bunk, turned with the room.
    // Without a room of their own (Sadhguru), the first place of the free aposentos (`camaLibre`).
    const bed = room >= 0 ? bunkAt(L, `Aposento de ${ROOM_OWNERS[room]}`, ROOM_OWNERS[room]!.split(/, | y /).indexOf(who)) : camaLibre(L, 0);
    const hoy = s1DelDia(name, dia);
    const train = hoy.entrenamiento?.area ?? TRAINING_FLOORS[i % TRAINING_FLOORS.length]!;
    const work = hoy.tareas?.area ?? WORK_FLOORS[i % WORK_FLOORS.length]!;
    const k = (p: { hueco: number } | undefined, j: number) => (p && p.hueco >= 0 ? p.hueco : j);
    const free: Place = i % 2 || !hub ? at("residencia-cima", i, "stand") : { area: hub.id, x: hub.x + Math.cos(i) * 10, y: 0, z: hub.z + Math.sin(i) * 10, yaw: -i, pose: "stand" };
    out.set(name, {
      dormir: bed,
      desayuno: at("restaurante", 1000 + i * 3, "stand"),
      comida: at("restaurante", 1000 + i * 3, "stand"),
      entrenamiento: at(train, k(hoy.entrenamiento, i) * 5, "stand"),
      tareas: at(work, k(hoy.tareas, i) * 7 + 3, "stand"),
      libre: free,
    });
  });
  return out;
}

/**
 * The way from one place to another, as Cold Sanctuary's people go (no teleports): between floors and buildings
 * by flying carpet: she walks to her floor's station, flies by its lanes (alfombras.ts) to the other floor's, and walks
 * to her place; to another building by the crowns (or from the ice by the feet). On the ice she walks, swimming where
 * the sea is between two caps. Ground stretches are cut in 6 m steps so the swum ones are marked.
 */
export function wayBetween(L: S1Layout, a: Place, b: Place): Waypoint[] {
  const pts: Waypoint[] = [{ x: a.x, y: a.y, z: a.z }];
  const ground = (x: number, z: number) => {
    const p = pts[pts.length - 1]!;
    const d = Math.hypot(x - p.x, z - p.z);
    const n = Math.ceil(d / 6);
    for (let k = 1; k <= n; k++) {
      const qx = p.x + ((x - p.x) * k) / n;
      const qz = p.z + ((z - p.z) * k) / n;
      const sea = !onGround(qx, qz);
      pts.push({ x: qx, y: sea ? WATER_Y - 1 : 0, z: qz, ...(sea ? { swim: true } : {}) });
    }
  };
  const own = (p: Place) => L.carpets.find((s) => (s.kind === "piso" || s.area.endsWith(":cima")) && s.area === p.area);
  const foot = (p: Place) => L.carpets.filter((s) => s.kind === "pie").reduce<CarpetStation | undefined>((m, s) => (!m || Math.hypot(s.x - p.x, s.z - p.z) < Math.hypot(m.x - p.x, m.z - p.z) ? s : m), undefined);
  // On a crown's giant floor (castillos.ts) she goes by the pillow ring round the way in, not through the castles.
  const ring = (p: { area: string; x: number; z: number }, q: { x: number; z: number }, back = false) => {
    const t = L.towers.find((w) => w.cima?.area === p.area);
    if (!t) return;
    const at = (x: number, z: number) => Math.atan2(z - t.z, x - t.x);
    const on = (ang: number) => {
      const c = Math.cos(ang), s = Math.sin(ang), k = RING_WALK_M / Math.max(Math.abs(c), Math.abs(s));
      return { x: t.x + c * k, y: t.cima!.y + ARENA_Y, z: t.z + s * k };
    };
    const a0 = at(back ? q.x : p.x, back ? q.z : p.z);
    let d = at(back ? p.x : q.x, back ? p.z : q.z) - a0;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const n = Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 12)));
    for (let k = 0; k <= n; k++) pts.push(on(a0 + (d * k) / n));
  };
  const sa = a.area === b.area ? undefined : own(a);
  const sb = a.area === b.area ? undefined : own(b);
  if (!sa && !sb) {
    ground(b.x, b.z);
    pts.push({ x: b.x, y: b.y, z: b.z });
    return pts;
  }
  const from = sa ?? foot(a)!;
  const to = sb ?? foot(b)!;
  // On the ice she walks to the foot's station first.
  if (!sa) ground(from.x, from.z);
  else {
    ring(a, from);
    pts.push({ x: from.x, y: from.y, z: from.z });
  }
  const hop = (x: CarpetStation, y: CarpetStation) => {
    if (x.id !== y.id) pts.push(...carpetRoute({ ...L.world, towers: L.towers }, x, y).slice(1));
  };
  if (from.tower === to.tower) hop(from, to);
  else {
    // Between buildings: by the crowns (from and to the ice, by the feet).
    const kind = !sa || !sb ? "pie" : "copa";
    const ga = L.carpets.find((s) => s.tower === from.tower && s.kind === kind)!;
    const gb = L.carpets.find((s) => s.tower === to.tower && s.kind === kind)!;
    hop(from, ga);
    hop(ga, gb);
    hop(gb, to);
  }
  if (!sb) ground(b.x, b.z);
  else ring(b, to, true);
  pts.push({ x: b.x, y: b.y, z: b.z });
  return pts;
}

/** How far out from the trunk's axis she walks round a crown's pillow ring (its middle). */
const RING_WALK_M = (CROWN.walk + CROWN.arena) / 2;

/**
 * D81: the places of the masters of sanctuary 1 (data/maestros.ts): their work floor and training floor, the restaurant
 * for meals as everyone, their place on the glacier tongue (`prado`; K6: the land island until then) to spend their free time there in their animal form
 * (the scene turns them into it on arrival) and (T77, D98) their bed in the Residencia, in their human form.
 */
export function maestroPlaces(L: S1Layout, ms: readonly { readonly id: string; readonly trabajo: string; readonly entreno: string }[], prado: (i: number) => { x: number; z: number; yaw: number }, dia = 0): Record<Activity, Place>[] {
  const byFurnish = new Map(L.areas.filter((a) => a.furnish).map((a) => [a.furnish!, a]));
  const things = new Map<string, Instance[]>();
  for (const i of L.instances) if (!FLOORISH.test(i.model) && model(i.model).shape !== "figura" && !i.wander) things.set(i.area, [...(things.get(i.area) ?? []), i]);
  const at = (furnish: string, n: number): Place => {
    const a = byFurnish.get(furnish)!;
    return spotAt(things.get(a.id) ?? [], n, a, "stand");
  };
  const land = L.areas.filter((a) => a.id === "hielo:Costa");
  return ms.map((m, i) => {
    const p = prado(i);
    const area = land.reduce((b, a) => (Math.hypot(a.x - p.x, a.z - p.z) < Math.hypot(b.x - p.x, b.z - p.z) ? a : b), land[0]!);
    const out: Place = { area: area.id, x: p.x, y: 0, z: p.z, yaw: p.yaw, pose: "stand" };
    return {
      // T77 (D98): asleep in their bed of a free aposento of the Residencia, in their human form (no more on the meadow).
      dormir: camaLibre(L, CAMA_MAESTRO_0 + i),
      libre: out,
      desayuno: at("restaurante", 2000 + i * 3),
      comida: at("restaurante", 2000 + i * 3),
      // D148: their training floor, the day's jornada (their work floor is their own: they lead it); after the staff's places.
      ...((h) => ({ entrenamiento: at(h.entrenamiento?.area ?? m.entreno, h.entrenamiento ? h.entrenamiento.hueco * 5 : 500 + i * 5), tareas: at(m.trabajo, h.tareas && h.tareas.hueco >= 0 ? h.tareas.hueco * 7 + 3 : 300 + i * 7) }))(s1DelDia(m.id, dia)),
    };
  });
}

/**
 * D93: the giant pig's places in its human form (domain/cerdo-miembro.ts): a bunk in a free aposento of the Residencia's
 * crown to sleep, the restaurant for meals, the crown's gardens to learn and play (where Neo, the child, has school), and
 * the outer shore of the hub's cap (`orilla`), where it takes its giant form and swims out, and comes back to change.
 * Keyed by the jornada's activities: `entrenamiento` = learn, `tareas` and `libre` = at sea.
 */
export function cerdoPlaces(L: S1Layout, n: number): Record<Activity, Place> {
  const byFurnish = new Map(L.areas.filter((a) => a.furnish).map((a) => [a.furnish!, a]));
  const things = new Map<string, Instance[]>();
  for (const i of L.instances) if (!FLOORISH.test(i.model) && model(i.model).shape !== "figura" && !i.wander) things.set(i.area, [...(things.get(i.area) ?? []), i]);
  const at = (furnish: string, k: number, pose: Place["pose"]): Place => {
    const a = byFurnish.get(furnish)!;
    return spotAt(things.get(a.id) ?? [], k, a, pose);
  };
  // Its bed among the free aposentos' (`camaLibre`, after the masters').
  const bed = camaLibre(L, CAMA_CERDO_0 + ((Math.max(1, n) - 1) % (40 - CAMA_CERDO_0)));
  const deg = CAP_RING["Centro"]!.a;
  const r = (orillas(deg)?.fuera ?? 300) - 3;
  const orilla: Place = { area: "hielo:Centro", x: r * Math.cos((deg * Math.PI) / 180), y: 0, z: r * Math.sin((deg * Math.PI) / 180), yaw: Math.PI / 2 - (deg * Math.PI) / 180, pose: "stand" };
  return {
    dormir: bed,
    desayuno: at("restaurante", 3000 + n * 3, "stand"),
    comida: at("restaurante", 3000 + n * 3, "stand"),
    entrenamiento: at("residencia-cima", 3100 + n * 5, "stand"),
    tareas: orilla,
    libre: orilla,
  };
}
