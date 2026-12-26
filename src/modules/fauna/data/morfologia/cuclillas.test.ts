import { describe, expect, it } from "vitest";
import { poseAccion } from "./conductas-poses";
import { cuclillas } from "./cuclillas";
import { pose } from "./gestos";
import { morfologia } from "./index";
import { bloquesMundo, marcos } from "./insecto-humano";
import type { Morfologia } from "./tipos";

const de = (id: string): Morfologia => morfologia(id)!;
const cuc = (m: Morfologia, k = 1) => cuclillas(m.esqueleto, new Map(m.esqueleto.map((h) => [h.id, h])), k);

/** Los bloques de la figura en una pose, en su marco (y: sobre el suelo, en L). */
const bloques = (m: Morfologia, p: ReturnType<typeof pose>) => bloquesMundo(m.esqueleto, marcos(m.esqueleto, p.giro, p.cuerpo), p.escala);
const ys = (b: { esquinas: readonly (readonly number[])[] }): number[] => b.esquinas.map((e) => e[1]!);
const bajo = (m: Morfologia, p: ReturnType<typeof pose>, id: string): number => Math.min(...ys(bloques(m, p).find((b) => b.id === id)!));
const alto = (m: Morfologia, p: ReturnType<typeof pose>, id: string): number => Math.max(...ys(bloques(m, p).find((b) => b.id === id)!));

describe("en cuclillas: el sentado del cuadrúpedo de piernas largas", () => {
  it("solo se pone así quien tiene piernas largas y juego de cadera: el babuino sí; el macaco, el elefante y el leopardo, no", () => {
    expect(cuc(de("babuino"))).toBeDefined();
    expect(cuc(de("babuino-hembra"))).toBeDefined();
    for (const id of ["macaco", "elefante-africano", "leopardo-africano", "licaon"]) expect(cuc(de(id)), id).toBeUndefined();
  });

  it("de pie (k = 0) no mueve nada", () => {
    const c = cuc(de("babuino"), 0)!;
    expect(c.cuerpo.pitch).toBeCloseTo(0, 6);
    expect(c.cuerpo.y).toBeCloseTo(0, 6);
    for (const [id, g] of Object.entries({ ...c.giros, ...c.brazo("izq", 0) })) expect(g, id).toBeCloseTo(0, 6);
  });

  for (const id of ["babuino", "babuino-hembra"])
    it(`${id}: come sentado, con la grupa casi en el suelo, los pies y la mano de apoyo planos sobre él y la cola tendida`, () => {
      const m = de(id);
      for (const t of [0, 0.6, 1.4, 2.5, 4]) {
        const p = pose(m, "comer", t);
        const bs = bloques(m, p);
        expect(Math.min(...bs.flatMap(ys)), `lo más bajo, t ${t}`).toBeGreaterThan(-0.02);
        for (const pie of ["pie-izq", "pie-der", "mano-izq"]) {
          expect(bajo(m, p, pie), `${pie}, t ${t}`).toBeLessThan(0.02);
          expect(alto(m, p, pie), `${pie} plano, t ${t}`).toBeLessThan(0.08);
        }
        // La grupa, mucho más baja que de pie; las rodillas, por encima de ella.
        expect(bajo(m, p, "pelvis")).toBeLessThan(0.08);
        expect(alto(m, p, "femur-v-der")).toBeGreaterThan(bajo(m, p, "pelvis") + 0.25);
        expect(alto(m, p, "cola-3")).toBeLessThan(0.12);
      }
    });

  it("al llevarse la comida a la boca, la mano sube hasta la cara; la otra sigue en el suelo", () => {
    const m = de("babuino");
    // «coger» (la mano en el suelo) y «masticar» (en la boca): las fases del modo, por su tiempo.
    const abajo = pose(m, "comer", 0);
    const arriba = [0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((t) => pose(m, "comer", t)).sort((a, b) => bajo(m, b, "mano-der") - bajo(m, a, "mano-der"))[0]!;
    expect(bajo(m, abajo, "mano-der")).toBeLessThan(0.02);
    expect(bajo(m, arriba, "mano-der")).toBeGreaterThan(bajo(m, arriba, "craneo") - 0.25);
    expect(bajo(m, arriba, "mano-izq")).toBeLessThan(0.02);
  });

  it("duerme sentado: más bajo que de pie, sin hundirse, con las dos manos en el suelo y la cabeza gacha", () => {
    for (const id of ["babuino", "babuino-hembra"]) {
      const m = de(id);
      const p = poseAccion(m, "dormir", 1.3);
      const pie = pose(m, "calma", 1.3);
      const bs = bloques(m, p);
      expect(Math.min(...bs.flatMap(ys)), id).toBeGreaterThan(-0.02);
      expect(bajo(m, p, "pelvis"), id).toBeLessThan(0.08);
      expect(bajo(m, p, "pelvis"), id).toBeLessThan(bajo(m, pie, "pelvis") - 0.4);
      for (const mano of ["mano-izq", "mano-der"]) expect(bajo(m, p, mano), `${id} ${mano}`).toBeLessThan(0.02);
      // La cabeza, gacha: el hocico por debajo de la coronilla.
      expect(bajo(m, p, "hocico"), id).toBeLessThan(alto(m, p, "craneo") - 0.12);
    }
  });

  it("los demás duermen y comen como antes: el macaco sigue con el sentado de los pequeños", () => {
    const m = de("macaco");
    const p = pose(m, "comer", 1);
    expect(p.cuerpo.pitch).toBeCloseTo(-0.85, 6);
  });
});
