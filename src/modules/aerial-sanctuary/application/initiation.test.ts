import { describe, expect, it } from "vitest";
import { POSTS, initiationTasks, IN_CONSTRUCTION, READY_POSTS, postsOf } from "./initiation";
import { buildLayout } from "../data/layout";
import { reachable } from "../domain/route";

describe("La iniciación como tareas (santuario3-iniciacion.md §4)", () => {
  const L = buildLayout(1.5);
  // All thirteen (the 3's and the 2's lists together, as the posts are numbered).
  const tasks = [...initiationTasks(L, 2), ...initiationTasks(L, 3)];
  it("los trece puestos, en el orden de §4.2 (D119: el 6, el agua de la nave, tras la piscina del 7)", () => {
    expect(POSTS.map((p) => p.n)).toEqual([1, 2, 3, 4, 5, 7, 6, 9, 11, 12, 8, 10, 13]);
    expect(tasks).toHaveLength(14);
    expect(tasks.at(-1)!.id).toBe("s3-lanzamiento");
    expect(tasks.at(-1)!.place.vehicle).toBe("plataforma");
    expect(tasks.every((t) => t.group === "iniciacion")).toBe(true);
  });
  it("cada uno en su máquina, a la que se llega andando desde su isla, y «En construcción» hasta que llegue su reto", () => {
    for (const t of tasks) {
      const n = Number(t.id.split("-").at(-1));
      if (Number.isNaN(n)) continue;
      if (READY_POSTS.includes(n)) expect(t.detail).not.toContain(IN_CONSTRUCTION);
      else expect(t.detail).toContain(IN_CONSTRUCTION);
      if (t.place.spot !== "isla") throw new Error("no es de una isla");
      const isl = L.islands.find((i) => i.id === t.place.vehicle)!;
      expect(reachable(L.graph, isl.arrival).has(t.place.point), t.id).toBe(true);
    }
  });
  it("lo real se hace en la isla de entrenamiento; el Electron, en la lanzadera; el despegue, en la plataforma", () => {
    const at = (n: number) => tasks.find((t) => t.id === `s3-puesto-${n}`)!.place.vehicle;
    expect([1, 2, 3, 4, 5, 7, 8, 9].map(at).every((v) => v === "entrenamiento")).toBe(true);
    expect(at(10)).toBe("entrenamiento");
    expect(at(13)).toBe("entrenamiento");
  });
});

describe("D119 (T95): el cuartel en el 2, el día del lanzamiento en el 3", () => {
  const nave = buildLayout(1.5, "nave");
  it("el 2 tiene los diez puestos del cuartel, sin el traje ni el lanzamiento", () => {
    const t2 = initiationTasks(nave, 2);
    expect(t2.map((t) => t.id)).toEqual([1, 2, 3, 4, 5, 7, 6, 9, 8, 10].map((n) => `s3-puesto-${n}`));
    expect(t2[0]!.title).toMatch(/^1\. /);
  });
  it("el 3 deja el campo del glaciar (si sigue), el traje y el lanzamiento", () => {
    expect(postsOf(3)).toEqual([11, 12, 13]);
    const t3 = initiationTasks(nave, 3).map((t) => t.id);
    expect(t3.slice(-2)).toEqual(["s3-puesto-13", "s3-lanzamiento"]);
    expect(t3.some((id) => id === "s3-puesto-1" || id === "s3-puesto-6")).toBe(false);
  });
});

describe("la llevan los insectos encargados, bajo la Magnate (T21)", () => {
  const tasks = [...initiationTasks(buildLayout(1.5), 2), ...initiationTasks(buildLayout(1.5), 3)];
  it("el primer puesto dice la recepción del avispón de parte de la Magnate; cada puesto, su encargado y su duelo", () => {
    expect(tasks[0]!.detail).toMatch(/avispón.*Magnate/);
    const t5 = tasks.find((t) => t.id === "s3-puesto-5")!;
    // D1: un insecto y una persona, iguales, y los puestos rotan: quién está hoy lo dice la máquina.
    expect(t5.detail).toMatch(/un insecto encargado y una persona de turno, iguales/);
    expect(t5.detail).toMatch(/rotan cada día/);
    expect(t5.detail).not.toMatch(/ayudante/);
    expect(t5.detail).toMatch(/duelo amistoso con el insecto que lo dirige/);
    expect(tasks.find((t) => t.id === "s3-puesto-11")!.detail).not.toMatch(/duelo/);
  });
});
