import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { buildLayout, type S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { inHallScene } from "@modules/aerial-sanctuary/data/montana";
import { ligadoS23 } from "@modules/aerial-sanctuary/application/ligado-s23";
import { buildS1Layout } from "@modules/sanctuary-one/data/layout";
import { model } from "@modules/sanctuary-one/data/catalog";
import { retosFor } from "@modules/sanctuary-one/application/challenges";
import { INICIACION } from "@modules/sanctuary-one/data/iniciacion";
import { MISSIONS } from "@modules/sanctuary-one/data/misiones";
import { ligadoS1 } from "@modules/sanctuary-one/application/mapa-s1";
import { StationInterior } from "@modules/station/domain/interior";
import { stationInteriorPlan } from "@modules/station/data/interior";
import { starshipInteriorPlan } from "@modules/mothership/data/starship-interior";
import { LANDER_CABIN } from "@modules/lander-cabin/data/cabin";
import { ligadoS6 } from "./ligado-s6";
import { cubierto, desligados } from "./ligado";

/**
 * T113 (D141): «Los mapas/tareas deberían estar ligados al sanctuary de modo que al cambiarlo deberían pedir
 * actualizarse». Si esta prueba falla, algo de un santuario cambió (un edificio, un piso, una sala, una compuerta, una
 * máquina con reto, una criatura) y su Mapa o sus Tareas no lo siguen: el mensaje dice qué y en qué sitio. Cómo se
 * añade un sitio: docs/design/areas.md «Mapa y Tareas, ligados».
 */

describe("T113: cubierto y desligados", () => {
  const mapa = new Set(["servicios:piso-1", "reino:dragon"]);
  it("un sitio del Mapa, una parte de un edificio que tiene entradas (tronco, ramas, puntas, techo) y el entorno están cubiertos", () => {
    expect(cubierto("servicios:piso-1", mapa)).toBe(true);
    expect(cubierto("servicios:piso-1:piscina", mapa)).toBe(true);
    for (const a of ["servicios:tronco", "servicios:techo", "servicios:rama-1-3", "servicios:punta-2-0", "mar", "paisaje", "fauna", "iceberg:varado"]) expect(cubierto(a, mapa), a).toBe(true);
  });
  it("un piso nuevo, o la parte de un edificio sin entradas, no lo están", () => {
    expect(cubierto("servicios:piso-9", mapa)).toBe(false);
    expect(cubierto("molino-9:tronco", mapa)).toBe(false);
  });
  it("desligados nombra lo que falta: el sitio de lo construido, el de una tarea, la tarea sin sitio y el reto sin ficha", () => {
    const d = desligados({ mapa, hechos: [{ que: "suelo x", area: "servicios:piso-9" }], tareas: [{ id: "t1", area: undefined }, { id: "t2", area: "otro" }, { id: "t3", area: "reino:dragon" }], retos: [{ maquina: "m", reto: "r", existe: false }] });
    expect(d).toEqual(["suelo x: su sitio «servicios:piso-9» no está en el Mapa", "Tarea t1: no encuentra su sitio en la escena", "Tarea t2: lleva a «otro», que no está en el Mapa", "Máquina m: su reto «r» no existe"]);
  });
});

describe("T113 (D141): cada santuario, ligado a su Mapa y sus Tareas", { timeout: 30000 }, () => {
  const nave = buildLayout(WORLD_SCALE, "nave");
  const nubes = buildLayout(WORLD_SCALE, "nubes");

  it("el 1: cada suelo, agua y cosa con reto en su sitio del Mapa; cada paso de la iniciación y cada misión de la jornada encuentran su máquina", () => {
    const L = buildS1Layout(WORLD_SCALE);
    const s = ligadoS1(L, INICIACION, MISSIONS, (it, i) => retosFor(model(it.model), i).length > 0);
    expect(s.hechos.length).toBeGreaterThan(1000);
    expect(s.tareas.length).toBe(INICIACION.length + MISSIONS.length);
    expect(desligados(s)).toEqual([]);
  });

  it("el 2: la nave, la planta nuclear (salas y máquinas con reto) y el fondo de la fosa, sus compuertas con su botón, sus criaturas, sus puestos y su jornada", () => {
    const s = ligadoS23(nave, 2, inHallScene);
    expect(s.hechos.some((h) => h.que.startsWith("sala de la planta"))).toBe(true);
    expect(s.hechos.some((h) => h.que.startsWith("sitio del fondo"))).toBe(true);
    expect(s.hechos.filter((h) => h.que.startsWith("botón de la compuerta")).length).toBe(2);
    expect(s.tareas.length).toBeGreaterThan(5);
    expect(desligados(s)).toEqual([]);
  });

  it("el 3 (reino e isla): cada piso, molino, estructura, máquina con reto, entrada de vuelo y criatura en su Mapa; sus puestos, el lanzamiento y la jornada", () => {
    const s = ligadoS23(nubes, 3, inHallScene);
    expect(s.hechos.length).toBeGreaterThan(200);
    expect(s.tareas.some((t) => t.id === "s3-lanzamiento")).toBe(true);
    expect(desligados(s)).toEqual([]);
  });

  it("el 6: cada compartimento y máquina de la estación y de la Starship, y cada puesto del LM, en su Mapa; cada clase de tarea lleva a uno", () => {
    const s = ligadoS6(new StationInterior(stationInteriorPlan()), new StationInterior(starshipInteriorPlan()), LANDER_CABIN.stations);
    expect(s.tareas.length).toBeGreaterThan(15);
    expect(desligados(s)).toEqual([]);
  });
});

describe("T113: la prueba salta si el santuario cambia y su Mapa no", { timeout: 30000 }, () => {
  it("un piso nuevo en el plano del 3 sin su área en el Mapa la hace fallar, con su nombre", () => {
    const L = buildLayout(WORLD_SCALE, "nubes");
    const f = L.world.floors.find((q) => q.area.startsWith("servicios:piso"))!;
    const cambiado: S3Layout = { ...L, world: { ...L.world, floors: [...L.world.floors, { ...f, id: "piso-nuevo", area: "servicios:piso-nuevo" }] } };
    expect(desligados(ligadoS23(cambiado, 3, inHallScene))).toEqual(["suelo piso-nuevo: su sitio «servicios:piso-nuevo» no está en el Mapa"]);
  });
  it("una máquina con reto que nadie define, o un puesto cuya máquina se quita, también", () => {
    const L = buildLayout(WORLD_SCALE, "nave");
    const m = L.machines.find((q) => q.reto)!;
    const conReto: S3Layout = { ...L, machines: [...L.machines.filter((q) => q !== m), { ...m, reto: "reto-que-no-existe" }] };
    expect(desligados(ligadoS23(conReto, 2, inHallScene))).toEqual([`Máquina ${m.id}: su reto «reto-que-no-existe» no existe`]);
    const sinEsterilla: S3Layout = { ...L, machines: L.machines.filter((q) => q.kind !== "esterilla") };
    expect(desligados(ligadoS23(sinEsterilla, 2, inHallScene))).toEqual(["Tarea jornada: entrenamiento: no encuentra su sitio en la escena"]);
  });
});
