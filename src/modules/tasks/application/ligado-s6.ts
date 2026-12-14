import type { StationInterior } from "@modules/station/domain/interior";
import type { Hecho, Ligado, TareaLigada } from "./ligado";
import { collectTasks, type TaskFacts } from "./task-list";
import { interiorAreas, landerAreas, starshipAreas, type AreaMap } from "./areas";
import { GOAL_KINDS, shipPointOf, stationPointOf, taskGoal } from "./journey-world";

/**
 * EL MAPA Y LAS TAREAS DEL 6 (LAS NAVES), LIGADOS A SUS PLANOS (T113, D141): la estación, la Starship y el LM. Lo que se
 * construye son los planos (cada compartimento y cada máquina que da algo que hacer); el Mapa, el que ya sale de ellos
 * (`interiorAreas`, `starshipAreas`, `landerAreas`); las Tareas, todas las clases que da `collectTasks` (con unos hechos
 * que las sacan todas a la vez) y adónde lleva cada una (`taskGoal`). Las entradas van con su vehículo delante:
 * «estacion/…», «nodriza/…», «modulo/…».
 */

type Estacion = Pick<StationInterior, "plan" | "fixture" | "fixturesFor" | "volume">;

/** Unos hechos con los que `collectTasks` da cada clase de tarea (cada fase, cada ventana, cada tarea de tripulación). */
export function hechosDeTodas(st: StationInterior, ship: StationInterior): TaskFacts {
  const ast = (id: string, o: Partial<TaskFacts["asteroids"][number]>) => ({ id, name: id, persuaded: false, next: undefined, subjugated: false, level: 0, nextLevel: undefined, ...o });
  const crew = (s: StationInterior) => s.plan.fixtures.filter((f) => f.action.kind === "tripulacion" || f.action.kind === "soporte-vital");
  return {
    chores: crew(ship).map((f) => ({ id: `c-${f.id}`, title: f.label, detail: "", category: "nave", station: f.id })),
    stationChores: crew(st).map((f) => ({ id: `e-${f.id}`, title: f.label, detail: "", category: "estacion", area: f.action.kind === "tripulacion" ? f.action.area : f.id })),
    landerEcs: { cartridgeLow: true, enduranceH: 1, limit: "" },
    asteroids: [ast("a-sonda", { next: "sonda" }), ast("a-mente", { next: "sonda" }), ast("a-nave", { next: "nave" }), ast("a-nave-posado", { next: "nave" }), ast("a-traje", { next: "traje" }), ast("a-traje-posado", { next: "traje" }), ast("a-nivel", { subjugated: true, nextLevel: 2 })],
    expeditionTarget: "a-sonda",
    landedOn: "a-nave-posado",
    probeParkedOn: "a-mente",
    mission: { title: "m", targetId: "a-sonda", targetName: "a" },
    nanoFaults: [{ id: "f", what: "f", coreName: "c" }],
    nanoActions: [{ id: "n", title: "n" }],
    fabricable: [{ id: "p", name: "p" }],
    refinable: [{ id: "r", name: "r" }],
    bioToTune: [{ id: "b", name: "b" }],
    credits: 1,
    refuel: true,
    repairs: [{ id: "x", name: "x", critical: true }],
  };
}

/** Los mapas del 6, como los abre el juego (main.ts): la estación, la Starship y el LM. */
export function mapasS6(st: StationInterior, ship: StationInterior, lm: Parameters<typeof landerAreas>[0]): { estacion: AreaMap; nodriza: AreaMap; modulo: AreaMap } {
  return {
    estacion: interiorAreas("estacion", st, "estacion", (id) => !!stationPointOf(st, id)),
    nodriza: starshipAreas(ship, (id) => !!shipPointOf(ship, id)),
    modulo: landerAreas(lm),
  };
}

/** El 6 entero para la prueba de ligado. */
export function ligadoS6(st: StationInterior, ship: StationInterior, lm: Parameters<typeof landerAreas>[0]): Ligado {
  const m = mapasS6(st, ship, lm);
  const mapa = new Set([...m.estacion.nodes.map((n) => `estacion/${n.id}`), ...m.nodriza.nodes.map((n) => `nodriza/${n.id}`), ...m.modulo.nodes.map((n) => `modulo/${n.id}`)]);
  const planos: [string, Estacion][] = [
    ["estacion", st],
    ["nodriza", ship],
  ];
  const hechos: Hecho[] = planos.flatMap(([v, s]) => [
    // Every room (not the hatches, nor the hangar at vacuum) and every machine that gives something to do.
    ...s.plan.volumes.filter((q) => q.kind !== "escotilla" && q.kind !== "hangar").map((q) => ({ que: `compartimento ${v}/${q.id}`, area: `${v}/${q.id}` })),
    ...s.plan.fixtures.filter((f) => GOAL_KINDS.has(f.action.kind) && f.action.kind !== "salir").map((f) => ({ que: `máquina ${v}/${f.id}`, area: `${v}/${f.volume}` })),
  ]);
  hechos.push(...lm.map((s) => ({ que: `puesto del LM ${s.id}`, area: `modulo/${s.id}` })));
  const volumen = (v: "estacion" | "nave", goal: string | undefined) => {
    const id = goal?.startsWith(`${v}:`) ? goal.slice(v.length + 1) : undefined;
    const f = id ? (v === "estacion" ? st : ship).fixture(id) : undefined;
    return f ? `${v === "estacion" ? "estacion" : "nodriza"}/${f.volume}` : undefined;
  };
  const tareas: TareaLigada[] = collectTasks(hechosDeTodas(st, ship)).map((t) => {
    const p = t.place;
    if (p.vehicle === "modulo") return { id: t.id, area: `modulo/${p.spot}` };
    if (p.vehicle === "nodriza" && p.spot === "puente") return { id: t.id, area: "nodriza/cubierta-vuelo" };
    if (p.vehicle === "nodriza") return { id: t.id, area: volumen("nave", taskGoal(p, st as StationInterior, ship)) };
    if (p.vehicle === "estacion") return { id: t.id, area: volumen("estacion", taskGoal(p, st as StationInterior)) };
    return { id: t.id, area: undefined };
  });
  return { mapa, hechos, tareas };
}
