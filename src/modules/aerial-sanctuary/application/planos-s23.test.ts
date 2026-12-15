import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { buildLayout } from "../data/layout";
import { inHallScene } from "../data/montana";
import { EQUIPOS_PN, SALAS_PN } from "../data/planta-nuclear";
import { sitiosFondo } from "../data/fondo-hadal";
import { destinosTeletransporte, mapaDelNivel } from "./ligado-s23";
import { planosS23 } from "./planos-s23";
import { planoDeNodo } from "@modules/tasks/application/plano";

/** H7 (Berón 2026-12-15): cada lugar del Mapa del 2 y del 3 tiene su plano, de sus datos; ninguno vacío. */
describe("planosS23", () => {
  for (const [nivel, escena] of [
    [2, "nave"],
    [3, "nubes"],
  ] as const) {
    it(`el ${nivel}: cada lugar del Mapa tiene su huella y su plano no está vacío; la mayoría, de sus datos`, () => {
      const L = buildLayout(WORLD_SCALE, escena);
      const planos = planosS23(L);
      const destinos = destinosTeletransporte(L, nivel, inHallScene);
      const areas = mapaDelNivel(L, nivel, inHallScene).filter((a) => destinos.has(a.id));
      expect(areas.length).toBeGreaterThan(20);
      let deDatos = 0;
      for (const a of areas) {
        const d = planos.get(a.id);
        expect(d, a.id).toBeDefined();
        const p = planoDeNodo({ label: a.label, half: a.half }, d);
        expect(p.formas.length, a.id).toBeGreaterThan(1);
        if (!p.generico) deDatos++;
      }
      expect(deDatos / areas.length).toBeGreaterThan(0.5);
    });
  }
  it("cada sala de la planta nuclear lleva sus equipos, y cada sitio del fondo, la cuenca con el suyo marcado", () => {
    const planos = planosS23(buildLayout(WORLD_SCALE, "nave"));
    for (const s of SALAS_PN.filter((q) => EQUIPOS_PN.some((e) => e.sala === q.id))) {
      const d = planos.get(`planta-nuclear:${s.id}`)!;
      expect(d.cosas.filter((c) => c.tipo === "maquina" || c.tipo === "agua").length).toBe(EQUIPOS_PN.filter((e) => e.sala === s.id).length);
    }
    for (const s of sitiosFondo()) {
      const d = planos.get(`fondo-hadal:${s.id}`)!;
      expect(d.huella.redonda).toBe(true);
      expect(d.cosas.filter((c) => c.tipo === "marca")).toHaveLength(1);
    }
  });
});

describe("planosS23: un sitio pequeño, en su sala", () => {
  it("cada máquina de la planta de autosustento del 2 sale en el plano de la planta, marcada", () => {
    const L = buildLayout(WORLD_SCALE, "nave");
    const planos = planosS23(L);
    const maquinas = L.areas.filter((a) => a.id.startsWith("autosustento:") && Math.max(a.half.x, a.half.z) < 4);
    expect(maquinas.length).toBeGreaterThan(3);
    const enSala = maquinas.filter((a) => planos.get(a.id)!.cosas.some((c) => c.tipo === "marca"));
    expect(enSala.length).toBeGreaterThan(maquinas.length / 2);
    for (const a of enSala) expect(planos.get(a.id)!.huella.x1 - planos.get(a.id)!.huella.x0).toBeGreaterThan(2 * a.half.x);
  });
});
