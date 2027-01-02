import { describe, expect, it } from "vitest";
import { MISSIONS } from "@modules/sanctuary-one/data/misiones";
import { INICIACION } from "@modules/sanctuary-one/data/iniciacion";
import { SIM_RETOS } from "@modules/sanctuary-one/data/simulacion";
import { model } from "@modules/sanctuary-one/data/catalog";
import { retosFor } from "@modules/sanctuary-one/application/challenges";
import { sitioDeIniciacion, sitioDeMision } from "@modules/sanctuary-one/application/mapa-s1";
import { arbolesPolo } from "./arboles-polo";

/** Berón 2026-12-26: «borra los polos antiguos… sin perder misiones»: todo lo del glaciar se juega en los árboles del polo. */
describe("la vida del santuario 1 en los edificios-árbol del polo", () => {
  const { TL, estaciones } = arbolesPolo();
  const seLlega = (area: string) => estaciones.some((s) => s.area === area && s.kind !== "pie");
  it("cada misión de la jornada tiene su máquina, su reto y una alfombra a su piso", () => {
    for (const ms of MISSIONS) {
      const at = sitioDeMision(TL, ms);
      expect(at, ms.id).toBeDefined();
      expect(retosFor(model(ms.model), at!.i)[ms.reto ?? 0], ms.id).toBeDefined();
      expect(seLlega(at!.area.id), `${ms.id}: ${at!.area.id}`).toBe(true);
    }
  });
  it("cada paso de la iniciación tiene su sitio, y se llega", () => {
    for (const q of INICIACION) {
      const at = sitioDeIniciacion(TL, q);
      expect(at, q.id).toBeDefined();
      expect(seLlega(at!.area.id), q.id).toBe(true);
    }
  });
  it("cada reto de equipo tiene su piso, el puesto de ella y los de los demás", () => {
    for (const [furnish, retos] of Object.entries(SIM_RETOS)) {
      const area = TL.areas.find((a) => a.furnish === furnish);
      if (!area) {
        expect.fail(`no está el piso ${furnish}`);
      }
      const modelos = new Set(TL.instances.filter((it) => it.area === area.id).map((it) => it.model));
      for (const r of retos) {
        expect(modelos.has(r.player), `${r.procedure.id}: ${r.player}`).toBe(true);
        for (const p of r.roles) if (p.model) expect(modelos.has(p.model), `${r.procedure.id}: ${p.model}`).toBe(true);
      }
    }
  });
});
