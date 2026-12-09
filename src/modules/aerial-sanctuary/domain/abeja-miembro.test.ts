import { describe, expect, it } from "vitest";
import { DIA_CRIA_ABEJA, paredDePanal, troncoDeReposo, ETAPAS_ABEJA, JORNADA_ABEJA, SITIO_ABEJA, VIDA_ABEJA, arbolDePolinizar, etapaAbeja, tamanoAbeja, tramoAbeja, vivaAbeja, type AbejaMiembro } from "./abeja-miembro";

const L = [{ id: "a" }, { id: "b" }];
const nacida: AbejaMiembro = { n: 1, nacido: 3.5, lecciones: [] };
const sabia: AbejaMiembro = { ...nacida, lecciones: ["a", "b"] };

describe("la abeja gigante, miembro del santuario (Berón 2026-12-07)", () => {
  it("tiene la vida de una obrera: recién nacida, nodriza, constructora, guardiana y pecoreadora (Seeley 1982)", () => {
    expect(etapaAbeja(nacida, 4).label).toMatch(/Recién nacida/);
    expect(etapaAbeja(nacida, 3.5 + 5).label).toMatch(/Nodriza/);
    expect(etapaAbeja(nacida, 3.5 + 14).label).toMatch(/Constructora/);
    expect(etapaAbeja(nacida, 3.5 + 19).label).toMatch(/Guardiana/);
    expect(etapaAbeja(nacida, 3.5 + 30).label).toMatch(/Pecoreadora/);
    // In order, each later than the last.
    for (let i = 1; i < ETAPAS_ABEJA.length; i++) expect(ETAPAS_ABEJA[i]!.desde).toBeGreaterThan(ETAPAS_ABEJA[i - 1]!.desde);
  });

  it("no crece: un insecto sale de su última muda con su tamaño de adulto", () => {
    expect(tamanoAbeja(nacida, 3.5)).toBe(1);
    expect(tamanoAbeja(nacida, 3.5 + 100)).toBe(1);
  });

  it("vive lo que una obrera de invierno, la larga (unos 140 días), y no las 5 o 6 semanas del verano", () => {
    expect(VIDA_ABEJA).toBeGreaterThanOrEqual(120);
    expect(vivaAbeja(nacida, 3.5 + VIDA_ABEJA - 1)).toBe(true);
    expect(vivaAbeja(nacida, 3.5 + VIDA_ABEJA)).toBe(false);
  });

  it("mientras aprende, su día es de cría; cuando sabe todo, su jornada con tareas de su tamaño", () => {
    expect(tramoAbeja(nacida, L, 3).que).toBe("dormir");
    expect(tramoAbeja(nacida, L, 10).que).toBe("aprender");
    expect(tramoAbeja(sabia, L, 3).que).toBe("dormir");
    const tareas = new Set(JORNADA_ABEJA.map((t) => t.que));
    for (const q of ["vigilar", "polinizar", "comer", "cargar", "bailar"] as const) expect(tareas.has(q), q).toBe(true);
    expect(tramoAbeja(sabia, L, 9).que).toBe("polinizar");
    expect(tramoAbeja(sabia, L, 14).que).toBe("cargar");
    // Bees sleep at night (Kaiser 1988).
    expect(tramoAbeja(sabia, L, 23).que).toBe("dormir");
  });

  it("poliniza los árboles colosales por turnos, uno tras otro", () => {
    const p = JORNADA_ABEJA.find((t) => t.que === "polinizar")!;
    const next = JORNADA_ABEJA[JORNADA_ABEJA.indexOf(p) + 1]!;
    const n = 4;
    const seen = Array.from({ length: 40 }, (_, i) => arbolDePolinizar(p.desde + ((next.desde - p.desde) * (i + 0.5)) / 40, n));
    expect(new Set(seen).size).toBe(n);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
  });

  it("nunca reposa en el suelo (D20): duerme en la pared de su celda de cera y descansa, aprende, come y baila en un tronco, cabeza arriba", () => {
    for (const t of [...DIA_CRIA_ABEJA, ...JORNADA_ABEJA]) {
      const s = SITIO_ABEJA[t.que];
      expect(s.donde, t.que).not.toBe("suelo");
      expect(t.label, t.que).not.toMatch(/en la isla|junto a su posadero de la isla/);
      if (s.donde !== "aire") expect(s.donde, t.que).toMatch(/^(tronco|panal)$/);
    }
    expect(SITIO_ABEJA.dormir.donde).toBe("panal");
    // The waggle dance on a vertical surface: its run's angle to the vertical tells the flowers' (von Frisch 1967).
    expect(SITIO_ABEJA.bailar.donde).toBe("tronco");
    expect(SITIO_ABEJA.bailar.fuente).toMatch(/von Frisch 1967/);
  });

  it("su tronco: el del árbol más cercano al centro, en su lado hacia el centro, el abdomen sobre el suelo y la cabeza bajo la horquilla", () => {
    const tree = (x: number, z: number) => ({ x, z, split: 130, trunkWidth: (y: number) => 60 - y * 0.1 });
    const p = troncoDeReposo([tree(300, 0), tree(0, 200), tree(-500, 0)], { x: 0, z: 0 }, 0, 86)!;
    // The tree at (0, 200), on its side towards (0, 0).
    expect(p.x).toBeCloseTo(0, 6);
    expect(p.nz).toBeCloseTo(-1, 6);
    expect(p.z).toBeCloseTo(200 - (60 - p.y * 0.1) / 2, 6);
    expect(p.y - 0.55 * 86).toBeGreaterThan(0);
    expect(p.y + 0.45 * 86).toBeLessThanOrEqual(130 + 1e-9);
    expect(troncoDeReposo([], { x: 0, z: 0 }, 0, 86)).toBeUndefined();
  });

  it("duerme en la cara de su panal (T25, D3), agarrada a los bordes de las celdas, cabeza arriba: las dos primeras en la cara sur (la de la entrada), a los lados de la celda de cría; las siguientes en la cara norte", () => {
    // A comb at (10, 90, 20), its mouths 92 m out of its midrib, cells 36 m apart.
    const panal = { x: 10, y: 90, z: 20, grosor: 92, paso: 36 };
    const a = paredDePanal(panal, 1);
    const b = paredDePanal(panal, 2);
    const c = paredDePanal(panal, 3);
    // South face (−z), its normal out of the comb; on each side of the brood cell, two cells off (not covering it).
    expect(a.nz).toBeCloseTo(-1, 9);
    expect(a.z).toBeCloseTo(20 - 92, 9);
    expect(b.nz).toBeCloseTo(-1, 9);
    expect(Math.abs(a.x - 10)).toBeCloseTo(72, 9);
    expect(Math.sign(a.x - 10)).toBe(-Math.sign(b.x - 10));
    expect(c.nz).toBeCloseTo(1, 9);
    expect(c.z).toBeCloseTo(20 + 92, 9);
    expect(a.superficie).toBe("panal");
    expect(a.y).toBe(90);
    // No two of the first eight on the same spot.
    const sitios = Array.from({ length: 8 }, (_, i) => paredDePanal(panal, i + 1));
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) expect(Math.hypot(sitios[i]!.x - sitios[j]!.x, sitios[i]!.z - sitios[j]!.z), `${i + 1}/${j + 1}`).toBeGreaterThan(10);
  });
});
