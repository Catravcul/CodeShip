import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { buildLayout } from "../data/layout";
import { inHallScene } from "../data/montana";
import { areaRetirada } from "../data/reino-nubes";
import { SALAS_PN } from "../data/planta-nuclear";
import { sitiosFondo } from "../data/fondo-hadal";
import { MOLINOS_REINO } from "../data/pisos-nube";
import { buildS1Layout } from "@modules/sanctuary-one/data/layout";
import { StationInterior } from "@modules/station/domain/interior";
import { stationInteriorPlan } from "@modules/station/data/interior";
import { starshipInteriorPlan } from "@modules/mothership/data/starship-interior";
import { interiorAreas, landerAreas, starshipAreas } from "@modules/tasks/application/areas";
import { shipPointOf, stationPointOf } from "@modules/tasks/application/journey-world";
import { LANDER_CABIN } from "@modules/lander-cabin/data/cabin";
import { ESCENAS_S2, areasDelMapa, delNivel, escenaS2, trasCompuerta } from "./mapa-nivel";
import { irConCompuertaAbierta } from "./mapa-nivel";

/** Ids of places that only exist in the 2 or in the 3 (their own scenes): never in another sanctuary's Mapa. */
const SOLO_S2 = /^(planta-nuclear:|fondo-hadal:|autosustento:|cuartel:|entrenamiento:(kraken|emblema-s2|lago|montana|nbl))/;
const SOLO_S3 = /^(bioma:|glaciar:|molino:|isla-molino:|hidraulica:|reino:|lanzacohetes-|plataforma:|lanzadera|parque|muelle|zona:)/;

describe("T108 (D136): cada Mapa, solo con los sitios de su santuario", () => {
  const nave = buildLayout(WORLD_SCALE, "nave");
  const nubes = buildLayout(WORLD_SCALE, "nubes");
  const byPoint2 = new Map(nave.graph.points.map((p) => [p.id, p]));
  const byPoint3 = new Map(nubes.graph.points.map((p) => [p.id, p]));
  const mapa2 = areasDelMapa(nave.areas, 2, inHallScene);
  const mapa3 = areasDelMapa(nubes.areas, 3, inHallScene, areaRetirada);

  it("escenaS2 y trasCompuerta: la planta y el fondo están tras su compuerta; el agua ante la de la planta, en la nave", () => {
    expect(escenaS2("planta-nuclear:central")).toBe("planta");
    expect(escenaS2("planta-nuclear:compuerta")).toBe("nave");
    expect(escenaS2("fondo-hadal:emblema")).toBe("fondo");
    expect(escenaS2("autosustento:esclusa")).toBe("nave");
    expect(trasCompuerta("planta-nuclear:atomica")).toEqual({ compuerta: "compuerta-planta", sitio: "atomica" });
    expect(trasCompuerta("fondo-hadal:limiting-factor")).toEqual({ compuerta: "compuerta-arriba", sitio: "limiting-factor" });
    expect(trasCompuerta("autosustento:consola")).toBeUndefined();
    expect(delNivel({ id: "bioma:isla", centre: { x: 0, z: 0 } }, 2, () => false)).toBe(false);
    expect(delNivel({ id: "bioma:isla", centre: { x: 0, z: 0 } }, 3, () => false)).toBe(true);
  });

  it("el Mapa del 2 no apunta a la isla de Galápagos ni a nada del 3: todo está en la nave o tras sus compuertas", () => {
    expect(mapa2.length).toBeGreaterThan(50);
    for (const a of mapa2) {
      expect(a.island, a.id).toBe("entrenamiento");
      expect(a.id, a.id).not.toMatch(SOLO_S3);
      expect(`${a.label} ${a.desc}`, a.id).not.toMatch(/Galápagos|Isla de las alturas|reino de las nubes/i);
      // Its «Ir» goes to a point of the ship (behind a gate: to the gate's point in the ship).
      const p = byPoint2.get(a.point)!;
      expect(p, a.id).toBeDefined();
      expect(inHallScene(p.x, p.z), a.id).toBe(true);
    }
    // What the 3 has in this layout (its islands) is not in the 2's Mapa.
    for (const a of nave.areas.filter((q) => q.island !== "entrenamiento")) expect(mapa2.includes(a), a.id).toBe(false);
  });

  it("los Mapas del 3 (reino e isla) no apuntan a la nave del 2 ni a lo que hay tras sus compuertas", () => {
    expect(mapa3.length).toBeGreaterThan(50);
    for (const a of mapa3) {
      expect(a.id, a.id).not.toMatch(SOLO_S2);
      expect(inHallScene(a.centre.x, a.centre.z), a.id).toBe(false);
      const p = byPoint3.get(a.point)!;
      expect(p, a.id).toBeDefined();
      expect(inHallScene(p.x, p.z), a.id).toBe(false);
    }
  });

  it("el Mapa del 1 y los de las naves (6) solo llevan a sus propios sitios", () => {
    const s1 = buildS1Layout(WORLD_SCALE);
    for (const a of s1.areas) {
      expect(a.id, a.id).not.toMatch(SOLO_S2);
      expect(a.id, a.id).not.toMatch(SOLO_S3);
    }
    const st = new StationInterior(stationInteriorPlan());
    const ship = new StationInterior(starshipInteriorPlan());
    const goals = [...interiorAreas("estacion", st, "estacion", (id) => !!stationPointOf(st, id)).nodes, ...starshipAreas(ship, (id) => !!shipPointOf(ship, id)).nodes, ...landerAreas(LANDER_CABIN.stations).nodes].map((n) => n.goal);
    for (const g of goals) expect(g).toMatch(/^(estacion|nave|puente|modulo):/);
  });
});

describe("T108 (D138): los Mapas, completos", () => {
  const nave = buildLayout(WORLD_SCALE, "nave");
  const nubes = buildLayout(WORLD_SCALE, "nubes");
  const ids2 = new Set(areasDelMapa(nave.areas, 2, inHallScene).map((a) => a.id));
  const ids3 = new Set(areasDelMapa(nubes.areas, 3, inHallScene, areaRetirada).map((a) => a.id));

  it("el 2: la nave, la planta nuclear (cada sala) y el fondo de la fosa (cada sitio), con sus tres escenas", () => {
    for (const id of ["autosustento:planta", "autosustento:consola", "autosustento:esclusa", "planta-nuclear:compuerta", "entrenamiento:kraken", "entrenamiento:emblema-s2", "cuartel:agua-nave", "astronautas:piso-especial", "entrenamiento:nbl"]) expect(ids2.has(id), id).toBe(true);
    for (const s of SALAS_PN.filter((q) => q.id !== "esclusa")) expect(ids2.has(`planta-nuclear:${s.id}`), s.id).toBe(true);
    const sitios = sitiosFondo();
    for (const id of ["compuerta", "limiting-factor", "emblema", "chimeneas", "volcan", "carrona", "xenofioforos"]) expect(sitios.some((s) => s.id === id), id).toBe(true);
    for (const s of sitios) expect(ids2.has(`fondo-hadal:${s.id}`), s.id).toBe(true);
    const escenas = new Set([...ids2].map(escenaS2));
    expect([...escenas].sort()).toEqual(ESCENAS_S2.options.map((o) => o.id).sort());
  });

  it("el 3: los 7 molinos-árbol del reino, sus columnas en la isla, la torre de la caída, el lanzacohetes, el dragón y la isla", () => {
    for (const m of MOLINOS_REINO) expect(ids3.has(`molino:${m.id}`), m.id).toBe(true);
    expect([...ids3].filter((id) => id.startsWith("isla-molino:")).length).toBe(MOLINOS_REINO.length);
    for (const id of ["hidraulica:vaso", "hidraulica:casa", "plataforma:cubierta", "lanzacohetes-columna-1:piso-1", "reino:dragon", "entrenamiento:pupa", "entrenamiento:despegue", "bioma:isla", "glaciar:campamento"]) expect(ids3.has(id), id).toBe(true);
  });
});

describe("T117 (D154): el Mapa con la escena del fondo abierta", () => {
  it("un sitio del fondo, sin salir; uno de la nave o de la planta, volviendo por la compuerta", () => {
    expect(irConCompuertaAbierta("fondo-hadal:volcan", "compuerta-arriba")).toEqual({ en: "aqui", sitio: "volcan" });
    expect(irConCompuertaAbierta("planta-nuclear:sala-control", "compuerta-arriba")).toEqual({ en: "fuera" });
    expect(irConCompuertaAbierta("entrenamiento:piso-1", "compuerta-arriba")).toEqual({ en: "fuera" });
  });
});
