import { describe, expect, it } from "vitest";
import { ACTIVIDADES, repartir, salvo, sitiosCorro, type Corro, type Pisa } from "@modules/personajes/domain/corros";
import { HUMANOS } from "@modules/personajes/data/humanos";
import { CORROS_OASIS, pisaOasis } from "@modules/oasis/application/gente";
import { MIRADOR } from "@modules/oasis/data/oasis";
import { CORROS_SELVA, LLEGADA_SELVA, pisaSelva } from "@modules/selva/application/gente";
import { LLEGADA_POLARES, corrosPolares, pisaPolares } from "@modules/polo/application/gente-polares";
import { SIN_JORNADA, corrosS23, pisaS23 } from "@modules/aerial-sanctuary/application/gente";
import { llegadaFondo } from "@modules/aerial-sanctuary/application/fondo-rico";
import { LLEGADA } from "@modules/aerial-sanctuary/data/reino-nubes";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { WORLD_SCALE } from "@core/scale";

const nubes = buildLayout(WORLD_SCALE, "nubes");
const nave = buildLayout(WORLD_SCALE, "nave");
const punto = (L: typeof nave, id: string) => L.graph.points.find((p) => p.id === id)!;
/** The scenes whose people have no workday of their own: who, where, and where one arrives. */
const ESCENAS: readonly { id: string; quienes: readonly string[]; corros: readonly Corro[]; pisa: Pisa; llega: { x: number; z: number } }[] = [
  { id: "oasis", quienes: HUMANOS, corros: CORROS_OASIS, pisa: pisaOasis, llega: { x: MIRADOR.x, z: MIRADOR.z - 34 } },
  { id: "selva", quienes: HUMANOS, corros: CORROS_SELVA, pisa: pisaSelva, llega: LLEGADA_SELVA },
  { id: "terreno-polar", quienes: HUMANOS, corros: corrosPolares(), pisa: pisaPolares, llega: LLEGADA_POLARES },
  { id: "reino", quienes: SIN_JORNADA, corros: corrosS23(nubes, "reino"), pisa: pisaS23(nubes.world, "reino"), llega: punto(nubes, LLEGADA.reino) },
  { id: "isla", quienes: HUMANOS, corros: corrosS23(nubes, "isla"), pisa: pisaS23(nubes.world, "isla"), llega: punto(nubes, LLEGADA.isla) },
  { id: "nave", quienes: SIN_JORNADA, corros: corrosS23(nave, "nave"), pisa: pisaS23(nave.world, "nave"), llega: punto(nave, "entrenamiento:piso-1:rellano") },
  { id: "fondo", quienes: HUMANOS, corros: corrosS23(nave, "fondo"), pisa: pisaS23(nave.world, "fondo"), llega: llegadaFondo() },
];

describe("todos los humanos en todo santuario del mundo abierto (reglas.md §6.6)", () => {
  for (const e of ESCENAS)
    it(`${e.id}: caben todos en cada parte del día, sin pisarse, y al llegar se ve a varios`, () => {
      const cuantos = e.corros.map((c) => `${c.id} ${sitiosCorro(c, e.pisa).length}`).join(", ");
      for (const dia of [0, 1]) {
        const r = repartir(e.quienes, e.corros, salvo(e.pisa, e.llega), dia);
        expect(r.size).toBe(e.quienes.length);
        for (const act of ACTIVIDADES) {
          const ps = [...r.values()].map((p) => p[act]);
          ps.forEach((a, i) => ps.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), `${act} ${a.corro.id}`).toBeGreaterThan(2)));
          expect(ps.filter((p) => Math.hypot(p.x - e.llega.x, p.z - e.llega.z) < 60).length, `${act}: a la vista al llegar (${cuantos})`).toBeGreaterThanOrEqual(3);
        }
      }
    });
});
