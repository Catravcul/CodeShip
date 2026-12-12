import { Grimorio } from "@modules/magia/domain/grimorio";
import { describe, expect, it } from "vitest";
import { ENCARGADOS, CATEGORIA_ENCARGADO, RECEPCION, aNombre, encargadoById, encargadosDePuesto, puestosDe, tallaEnPuesto } from "./encargados";
import { MAESTROS, TALLA_PUESTO, maestroMorf, proporcionMaestro } from "./maestros";
import { buildLayout, roomDoor } from "./layout";
import { stageFor } from "./stages";
import { HECHIZOS } from "@modules/magia/data/hechizos";
import { PUERTA_ALTO, cabe } from "@modules/magia/domain/talla";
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

describe("su hechizo de talla (T23: magia/domain/talla.ts)", () => {
  const L = buildLayout(1);
  it("su hechizo propio es del grimorio común (T56: un hechizo o su opción de uno compartido, como «Rastrear»), y lo enseña él", () => {
    const g = new Grimorio(HECHIZOS);
    for (const e of ENCARGADOS) {
      expect(g.def(e.hechizo.id), e.id).toBe(e.hechizo);
      expect(HECHIZOS.map((h) => h.id), e.id).toContain(e.hechizo.base ?? e.hechizo.id);
      expect(e.hechizo.ensena).toBe(e.id);
    }
  });
  it("encogido, cada encargado pasa por la puerta de la sala de cada puesto (D1: los puestos rotan) y cabe bajo su techo", () => {
    for (const e of ENCARGADOS)
      for (const post of POSTS.map((p) => p.n)) {
        const st = stageFor(L, post);
        if (!st || !st.room.startsWith("entrenamiento:")) continue;
        const d = roomDoor(st.room.slice("entrenamiento:".length))!;
        const paso = { puerta: { ancho: d.width, alto: PUERTA_ALTO.value }, sala: { alto: d.height } };
        const t = tallaEnPuesto(e.id, st.room);
        expect(t, `${e.id} en ${st.room}`).toBeGreaterThan(1.2);
        expect(t).toBeLessThanOrEqual(TALLA_PUESTO);
        expect(cabe(t, proporcionMaestro(e.id), paso), `${e.id} (${proporcionMaestro(e.id).ancho.toFixed(2)} de ancho por m) en ${st.room}`).toBe(true);
        // A su tamaño (más que la humana) no cabría: por eso encoge (la mosca de la fruta, de 1,2 m, crece).
        if (maestroMorf(e.id).est > TALLA_PUESTO) expect(cabe(maestroMorf(e.id).est, proporcionMaestro(e.id), paso), e.id).toBe(false);
      }
  });
});
