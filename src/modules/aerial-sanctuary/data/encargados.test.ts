import { describe, expect, it } from "vitest";
import { ENCARGADOS, CATEGORIA_ENCARGADO, RECEPCION, aNombre, encargadoById, encargadosDePuesto } from "./encargados";
import { MAESTROS } from "./maestros";
import { TRAINERS } from "./trainers";
import { POSTS } from "../application/initiation";
import { trainerFor } from "../domain/roster";
import { INSECTOS_A_SUPERAR } from "@modules/saves/domain/aerial-state";

describe("los insectos gigantes, encargados del santuario 3 (T21)", () => {
  it("los 17 maestros son los encargados: cada uno con al menos un puesto y su porqué con fuente", () => {
    expect(ENCARGADOS.map((e) => e.id).sort()).toEqual(MAESTROS.map((m) => m.id).sort());
    expect(INSECTOS_A_SUPERAR).toBe(ENCARGADOS.length);
    for (const e of ENCARGADOS) {
      const posts = [e.shift.manana, e.shift.mediodia].filter((x) => x !== undefined);
      expect(posts.length, e.id).toBeGreaterThan(0);
      expect(e.afinidad, e.id).toMatch(/\(.+\)/);
      expect(e.hechizo.nombre.length, e.id).toBeGreaterThan(3);
      // Se le reta al duelo en uno de sus puestos.
      expect(posts, e.id).toContain(e.duelo);
    }
  });

  it("cada puesto de la iniciación tiene su encargado siempre que tiene ayudante humana de turno (y al revés)", () => {
    for (const p of POSTS) {
      for (let h = 0; h < 24; h += 0.25) {
        const insecto = trainerFor(ENCARGADOS, p.n, h);
        const humana = trainerFor(TRAINERS, p.n, h);
        expect(!!insecto, `puesto ${p.n} a las ${h}`).toBe(!!humana);
      }
      expect(encargadosDePuesto(p.n).length, `puesto ${p.n}`).toBeGreaterThan(0);
    }
  });

  it("son animales mágicos con categoría de humano, hechicero y miembro del santuario, por debajo de la Magnate", () => {
    expect(CATEGORIA_ENCARGADO.categorias).toEqual(["humano", "hechicero", "miembro del santuario"]);
    expect(CATEGORIA_ENCARGADO.porEncima).toBe("la Magnate");
    // La recepción de la iniciación la hace un encargado.
    expect(encargadoById(RECEPCION.id)).toBeDefined();
    expect(aNombre(encargadoById("avispon")!)).toBe("al avispón");
    expect(aNombre(encargadoById("abeja")!)).toBe("a la abeja");
  });
});
