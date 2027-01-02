import { describe, expect, it } from "vitest";
import { hechizoQueEnsena, HECHIZOS } from "@modules/magia/data/hechizos";
import { morfologia } from "@modules/fauna/data/morfologia";
import { FAUNA_POLO } from "@modules/polo/data/hinlopen";
import { HABITATS } from "@modules/sabana/domain/habitats";
import { FAUNA_NUBES } from "@modules/nubes-abierto/data/fauna";
import { FAUNA_TIERRA } from "@modules/earth-medium/data/fauna";
import { MAESTROS_TIERRA } from "../data/earth-medium";
import { MAESTROS_NUBES } from "../data/nubes";
import { MAESTROS_POLO } from "../data/polo";
import { MAESTROS_SABANA } from "../data/sabana";
import { HORAS_HUMANA, formaA, puestoDe } from "./maestro";

describe("los maestros de cada santuario: uno por especie de su fauna", () => {
  for (const [donde, maestros, especies] of [
    ["la sabana", MAESTROS_SABANA, HABITATS.map((h) => h.especie)],
    ["el polo", MAESTROS_POLO, FAUNA_POLO.map((f) => f.id)],
    ["las nubes", MAESTROS_NUBES, FAUNA_NUBES.map((f) => f.id)],
    ["earth medio", MAESTROS_TIERRA, FAUNA_TIERRA.map((f) => f.id)],
  ] as const)
    it(`${donde}: cada especie tiene el suyo, y ninguno es de fuera`, () => {
      expect([...maestros.map((m) => m.id)].sort()).toEqual([...new Set(especies)].sort());
      expect(new Set(maestros.map((m) => m.hechizo)).size).toBe(maestros.length);
    });

  it("cada uno tiene su figura en la librería, enseña un hechizo que existe y da una lección con su fuente", () => {
    const opciones = new Set(HECHIZOS.flatMap((h) => (h.opciones ?? []).map((o) => `${h.id}:${o.id}`)));
    for (const m of [...MAESTROS_SABANA, ...MAESTROS_POLO, ...MAESTROS_NUBES, ...MAESTROS_TIERRA]) {
      expect(morfologia(m.id), m.id).toBeDefined();
      expect(opciones.has(m.hechizo), `${m.id}: ${m.hechizo}`).toBe(true);
      // (the 1's orcas teach theirs under the plural: s1-poderosos.ts)
      if (m.id !== "orca") expect(hechizoQueEnsena(m.id)?.id, m.id).toBe(m.hechizo);
      expect(m.leccion.pasos.length, m.id).toBe(4);
      expect(new Set([...m.leccion.pasos, ...m.leccion.mal]).size, m.id).toBe(6);
      expect(m.leccion.fuente.length, m.id).toBeGreaterThan(10);
    }
  });

  it("de día, en forma humana; de noche, en la suya", () => {
    expect(formaA(HORAS_HUMANA.desde)).toBe("humana");
    expect(formaA(12)).toBe("humana");
    expect(formaA(HORAS_HUMANA.hasta)).toBe("animal");
    expect(formaA(2)).toBe("animal");
  });

  it("su sitio: firme, a la distancia segura, primero al sur y de espaldas a los suyos", () => {
    const p = puestoDe({ x: 100, z: 50 }, 40, () => true)!;
    expect(p.x).toBeCloseTo(100);
    expect(p.z).toBeCloseTo(90);
    expect(p.yaw).toBeCloseTo(0);
    const q = puestoDe({ x: 0, z: 0 }, 40, (_x, z) => z < -45)!;
    expect(q.z).toBeLessThan(-45);
    expect(Math.hypot(q.x, q.z)).toBeGreaterThanOrEqual(40);
    expect(puestoDe({ x: 0, z: 0 }, 40, () => false)).toBeUndefined();
  });
});
