import { describe, expect, it } from "vitest";
import { buildS1Layout, AQUARIUM_AREA } from "./layout";
import { ANILLO_ANACONDA, LOBES, WATER_Y, lobeRadius } from "./site";
import { GLOBE } from "./globo";
import { BUCEO, CANALES, COMIDA_FAVORITA, DEFENSAS_FUENTES, DEFENSAS_S1, SIN_DEFENSA, VELOCIDADES, planViajes } from "./viajes";
import { conductaDe } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { TRAITS } from "./rasgos";

const L = buildS1Layout(1);
const P = planViajes(L.instances, L.towers);
const onLand = (x: number, z: number) => LOBES.some((l, i) => l.r > 0 && Math.hypot(x - l.x, z - l.z) < lobeRadius(l, i, x, z));
const plans = (tipo: string) => [...P].filter(([, p]) => p.tipo === tipo);

describe("los marinos salen a dar la vuelta al gran círculo (D6)", () => {
  it("hay canales abiertos entre los casquetes hasta el anillo de la anaconda", () => {
    expect(CANALES.length).toBeGreaterThanOrEqual(2);
  });

  it("cada familia del mar y del globo da una vuelta entera al anillo, por agua libre, y vuelve a casa", () => {
    const mar = plans("mar");
    expect(new Set(mar.map(([it]) => it.model))).toEqual(new Set(["ballena", "orca", "delfin", "foca", "morsa"]));
    for (const [it, p] of mar) {
      const r = p.rutas[0]!;
      const pts = r.puntos;
      expect(Math.hypot(pts[0]!.x - pts[pts.length - 1]!.x, pts[0]!.z - pts[pts.length - 1]!.z), it.name).toBeLessThan(0.01);
      const ring = pts.filter((q) => Math.abs(Math.hypot(q.x - ANILLO_ANACONDA.x, q.z - ANILLO_ANACONDA.z) - ANILLO_ANACONDA.r) < 1);
      expect(ring.length, it.name).toBeGreaterThan(100);
      // Round the whole ring.
      const angles = new Set(ring.map((q) => Math.round(Math.atan2(q.z, q.x) * 4)));
      expect(angles.size).toBeGreaterThan(24);
      for (const q of pts) if (q.y <= WATER_Y) expect(onLand(q.x, q.z), `${it.name} sobre hielo en ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(false);
      // Never under a tree's base.
      for (const q of ring) for (const t of L.towers) expect(q.x > t.base.x0 && q.x < t.base.x1 && q.z > t.base.z0 && q.z < t.base.z1).toBe(false);
    }
  });

  it("los del globo salen por su boquilla: bajan por su eje hasta el mar", () => {
    const up = plans("mar").filter(([it]) => it.area === AQUARIUM_AREA);
    expect(up.length).toBeGreaterThan(3);
    for (const [, p] of up) {
      const pts = p.rutas[0]!.puntos;
      expect(pts[0]!.y).toBeGreaterThan(GLOBE.neckTop);
      const down = pts.find((q) => q.y < WATER_Y)!;
      expect(Math.hypot(down.x - GLOBE.x, down.z - GLOBE.z)).toBeLessThan(0.01);
    }
  });

  it("cada especie marina respira y bucea como la real, con su fuente; saltan la ballena, la orca, el delfín y el pingüino", () => {
    for (const [id, b] of Object.entries(BUCEO)) {
      expect(b.fuente, id).toMatch(/real|supuesto/);
      expect(b.buceoS).toBeGreaterThan(b.superficieS);
    }
    const saltan = Object.entries(BUCEO).filter(([, b]) => b.saltaCada > 0).map(([id]) => id).sort();
    expect(saltan).toEqual(["ballena", "delfin", "orca", "pinguino"]);
  });
});

describe("los terrestres viajan entre casquetes e isla y suben a la cima a por su comida favorita (D6)", () => {
  it("cada familia de tierra va a dos árboles por turnos, cruzando casquetes, y su comida le espera arriba", () => {
    const tierra = plans("tierra");
    const species = new Set(tierra.map(([it]) => it.life!.species));
    expect(species).toEqual(new Set(Object.keys(COMIDA_FAVORITA)));
    for (const [it, p] of tierra) {
      expect(p.rutas.length).toBe(2);
      for (const r of p.rutas) {
        const end = r.puntos[r.puntos.length - 1]!;
        const t = L.towers.find((q) => Math.hypot(q.x - end.x, q.z - end.z) < 16)!;
        expect(t, it.name).toBeDefined();
        expect(end.y).toBeCloseTo(t.rootHeight);
        const food = L.instances.find((q) => q.model === p.comida!.modelo && Math.hypot(q.x - end.x, q.z - end.z) < 0.01 && Math.abs(q.y - end.y) < 0.01);
        expect(food, `${it.name}: ${p.comida!.que} en ${t.building}`).toBeDefined();
        if (it.life!.species === "SnowPetrel") continue;
        // Walking only on land and ice; a long way (across caps); up its trunk swimming.
        for (const q of r.puntos.slice(1)) if (q.modo === "andar" && q.y === 0) expect(onLand(q.x, q.z) || L.towers.some((tw) => q.x >= tw.base.x0 && q.x <= tw.base.x1 && q.z >= tw.base.z0 && q.z <= tw.base.z1), `${it.name} anda sobre el agua`).toBe(true);
        expect(r.largo).toBeGreaterThan(400);
        expect(r.puntos.some((q) => q.modo === "subir")).toBe(true);
      }
    }
  });

  it("la comida favorita y la velocidad de cada especie llevan su fuente", () => {
    for (const [sp, c] of Object.entries(COMIDA_FAVORITA)) {
      expect(c.fuente, sp).toMatch(/^real/);
      expect(VELOCIDADES[sp], sp).toBeDefined();
    }
  });

  it("la familia va junta, en fila: la madre delante de su cría", () => {
    for (const [it, p] of plans("tierra")) {
      if (it.life!.mother === undefined) continue;
      const m = P.get(L.instances[it.life!.mother]!)!;
      expect(m.rutas).toBe(p.rutas);
      expect(p.retraso).toBeGreaterThan(m.retraso);
    }
  });
});

describe("el iceberg varado, habitado y con rutinas (pendiente de T30)", () => {
  it("sus pingüinos bajan la rampa, se tiran al agua y vuelven; sus focas salen a descansar al pie de hielo", () => {
    const ib = plans("iceberg");
    const pen = ib.filter(([it]) => it.model === "pinguino");
    expect(pen.length).toBeGreaterThan(8);
    for (const [, p] of pen) {
      const pts = p.rutas[0]!.puntos;
      expect(pts.some((q) => q.modo === "nadar")).toBe(true);
      expect(Math.max(...pts.map((q) => q.y)) - Math.min(...pts.map((q) => q.y))).toBeGreaterThan(30);
    }
    expect(ib.filter(([it]) => it.model === "foca").length).toBe(2);
  });
});

describe("las madres defienden a sus crías como las reales (D10)", () => {
  it("cada defensa con su fuente y su conducta de la galería; las que no defienden, dichas", () => {
    for (const sp of Object.keys(DEFENSAS_S1)) {
      const f = DEFENSAS_FUENTES[sp]!;
      expect(f.fuente, sp).toMatch(/^real/);
      const [especie, id] = f.conducta.split(":");
      expect(conductaDe(especie!, id!), f.conducta).toBeDefined();
    }
    for (const sp of Object.keys(TRAITS)) if (sp !== "Humano") expect(sp in DEFENSAS_S1 || (SIN_DEFENSA as readonly string[]).includes(sp), sp).toBe(true);
  });
});
