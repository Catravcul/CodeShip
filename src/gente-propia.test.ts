import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { GentePropia, type PuestoGente } from "./gente-propia";

const lado = (x: number, zona = "a"): PuestoGente => ({ zona, sitio: "el prado", x, z: 0, y: 0, yaw: 0, hace: "mirar" });
const cam = new THREE.Vector3(0, 2, 10);

describe("los humanos de un mundo abierto (Berón 2027-01-01: los que tenemos, en todos los santuarios)", () => {
  it("por defecto son todos los de la lista, cada uno en su puesto", () => {
    const g = new GentePropia({ nombre: "g", puesto: (_, i) => lado(i) });
    g.frame(0.1, 10, 0, cam);
    expect(g.lista().map((p) => p.nombre)).toEqual([...STAFF]);
    expect(g.lista()[3]).toMatchObject({ x: 3, que: "en el prado" });
  });
  it("quien no tiene puesto no está a la vista, y vuelve cuando lo tiene", () => {
    const g = new GentePropia({ nombre: "g", puesto: (_, __, act) => (act === "dormir" ? undefined : lado(0)) }, ["Andrea"]);
    g.frame(0.1, 23, 0, cam);
    expect([g.lista(), g.seres()]).toEqual([[], []]);
    g.frame(0.1, 7.5, 1, cam);
    expect(g.lista()).toHaveLength(1);
  });
  it("al cambiar de actividad va andando por el suelo; a otra zona o con algo en medio, en alfombra", () => {
    const alto = (otra: Partial<PuestoGente>, libre = true): number => {
      const g = new GentePropia({ nombre: "g", puesto: (_, __, act) => (act === "tareas" ? lado(0) : { ...lado(30), ...otra }), suelo: () => 0, libre: (x) => libre || Math.abs(x - 15) > 3 }, ["Andrea"]);
      g.frame(0.1, 10, 0, cam);
      let y = 0;
      let medio = false;
      for (let k = 0; k < 900; k++) {
        g.frame(0.1, 11.5, 0, cam);
        const p = g.lista()[0]!;
        y = Math.max(y, p.y);
        medio ||= p.x > 5 && p.x < 25;
      }
      expect(g.lista()[0]!.x).toBe(30);
      expect(medio).toBe(true);
      return y;
    };
    expect(alto({})).toBe(0);
    expect(alto({ zona: "b" })).toBeGreaterThan(10);
    expect(alto({}, false)).toBeGreaterThan(10);
  });
  it("sin moverse de su puesto cambia lo que hace; y hacia uno aún sin cargar sale en alfombra, no desaparece", () => {
    const g = new GentePropia({ nombre: "g", puesto: (_, __, act) => (act === "desayuno" ? { ...lado(0), sitio: "la mesa" } : act === "entrenamiento" ? { ...lado(0), hace: "asana", sitio: "el corro" } : { ...lado(900, "b"), provisional: true }) }, ["Andrea"]);
    g.frame(0.1, 7.5, 0, cam);
    for (let k = 0; k < 100; k++) g.frame(0.1, 8.5, 0, cam);
    expect(g.lista()[0]!.que).toBe("en el corro");
    for (let k = 0; k < 100; k++) g.frame(0.1, 9.5, 0, cam);
    expect(g.lista()[0]).toMatchObject({ vuela: true });
    expect(g.seres()).toHaveLength(1);
  });
});
