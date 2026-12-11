import { describe, expect, it } from "vitest";
import { BiomeLife, HALL_RING, hallGeo, carbonHallGeo } from "./biome-life";
import { naveVida } from "../data/bioma";
import { REAL_BIOME } from "../data/bioma-real";
import { BIOME_ZONES } from "../data/bioma-island";
import { HOLLOW, onShore } from "../data/montana";

const inRing = (x: number, z: number) => {
  const d = Math.hypot(x - HOLLOW.x, z - HOLLOW.z);
  return d >= HALL_RING.inner && d <= HALL_RING.outer;
};

describe("el marco de los insectos gigantes dentro de la montaña: el anillo donde estaba la isla (sin isla desde D18; montana-hueca.md)", () => {
  it("cada casa de cada hábitat está en el anillo del centro (nunca en la franja de los muros), y cada zona en la dirección de la suya en la isla de fuera", () => {
    const g = hallGeo();
    for (const z of BIOME_ZONES) {
      const c = g.zone(z.id);
      expect(inRing(c.x, c.z), z.id).toBe(true);
      for (let s = 0; s < 20; s++) {
        const h = g.home(z.id, s);
        expect(inRing(h.x, h.z), `${z.id} ${s}`).toBe(true);
        expect(onShore(h.x, h.z), `${z.id} ${s}`).toBe(false);
      }
    }
    const f = carbonHallGeo().zone("bosque-carbonifero");
    expect(inRing(f.x, f.z)).toBe(true);
  });

  it("D7: en la nave la cadena solo cuenta sus plantas (el censo del criadero); ningún animal suyo", () => {
    const life = new BiomeLife(hallGeo(), 1, naveVida(4));
    expect(life.state.def.species.length).toBeGreaterThan(0);
    expect(life.state.def.species.every((q) => q.kind === "planta")).toBe(true);
  });
});

describe("fuera, la fauna real de la montaña (bioma-real.ts)", () => {
  it("son los animales de Khunjerab al doble de su tamaño real (D87; sin ×400), cada uno con su fuente, y ningún insecto gigante", () => {
    expect(REAL_BIOME.drawScale ?? 1).toBe(2); // D87: fuera, al doble
    const animals = REAL_BIOME.species.filter((s) => s.kind === "animal");
    expect(animals.map((s) => s.id)).toEqual(expect.arrayContaining(["ibice", "markhor", "leopardo", "quebrantahuesos", "marmota"]));
    for (const s of REAL_BIOME.species) expect(s.source.length, s.id).toBeGreaterThan(10);
    for (const s of animals) expect((s as { shape: string }).shape, s.id).not.toBe("insecto");
  });
});
