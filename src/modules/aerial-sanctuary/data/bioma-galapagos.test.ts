import { describe, expect, it } from "vitest";
import type { AnimalSpec, PlantSpec } from "./bioma";
import { REAL_BIOME, REAL_SPECIES, GALAPAGOS_CLIMATE } from "./bioma-real";
import { KARAKORUM_SPECIES } from "./bioma-karakorum";
import { BIOME_ZONES, MOUNTAIN } from "./bioma-island";
import { REAL_COURTSHIPS, REAL_ETHOGRAMS, REAL_NAMES, REAL_TRAITS } from "./bioma-real-conducta";
import { REAL_ROUTINES } from "./bioma-rutinas";
import { zonaGalapagos } from "./isla-galapagos";
import { heightAt } from "../domain/mountain";
import { morfologia } from "@modules/fauna/data/morfologia";
import { conductasDe } from "@modules/fauna/data/morfologia/conductas-catalogo";

/**
 * T81 (D103): la Isla de las alturas con la flora y la fauna de Galápagos (Santa Cruz), no las del Karakórum
 * (docs/design/bioma-s3.md §Galápagos). Cada especie con su ficha y su fuente, su figura de la librería de morfología,
 * sus conductas, su rutina, sus rasgos para el Ecosystem y su sitio en las zonas de vegetación de la isla.
 */
const animals = REAL_SPECIES.filter((s): s is AnimalSpec => s.kind === "animal");
const plants = REAL_SPECIES.filter((s): s is PlantSpec => s.kind === "planta");
const ANIMALES = ["tortuga", "iguana-terrestre", "iguana-marina", "lagartija", "pinzon", "cucuve", "piquero", "fragata", "gavilan"];
const PLANTAS = ["algas", "fitoplancton", "manglar", "opuntia", "palo-santo", "semillas", "scalesia", "miconia", "pampa"];

/** La zona de vegetación de Galápagos en el centro de una zona de la isla (con su barlovento, como el suelo). */
function zonaDe(id: string) {
  const M = MOUNTAIN.value;
  const z = BIOME_ZONES.find((q) => q.id === id)!;
  const dx = z.point.x - M.peak.x;
  const dz = z.point.z - M.peak.z;
  const d = Math.hypot(dx, dz) || 1;
  return zonaGalapagos(heightAt(M, z.point.x, z.point.z), 0.5 + 0.5 * ((dx * 0.707 - dz * 0.707) / d)).id;
}

describe("T81: la Isla de las alturas, de Galápagos", () => {
  it("sus animales y sus plantas son los de Santa Cruz; ninguno del Karakórum", () => {
    expect(animals.map((s) => s.id).sort()).toEqual([...ANIMALES].sort());
    expect(plants.map((s) => s.id).sort()).toEqual([...PLANTAS].sort());
    const kara = new Set(KARAKORUM_SPECIES.map((s) => s.id));
    for (const s of REAL_SPECIES) expect(kara.has(s.id), `${s.id} es del Karakórum`).toBe(false);
    expect(REAL_BIOME.name).toMatch(/Galápagos/);
    expect(REAL_BIOME.remains.map((r) => r.id)).toEqual(["carrona"]);
  });

  it("cada especie con su fuente (Wikipedia, ADW o un artículo) y lo nuestro dicho", () => {
    for (const s of REAL_SPECIES) {
      expect(s.source, s.id).toMatch(/https?:\/\/|\b(19|20)\d\d\b/);
      expect(s.latin.length, s.id).toBeGreaterThan(4);
    }
    // El clima ya no es el de Gilgit: Puerto Ayora (Santa Cruz), cálido todo el año, con el mar para las algas.
    expect(GALAPAGOS_CLIMATE.source).toMatch(/Puerto Ayora|Charles Darwin/);
    expect(Math.min(...GALAPAGOS_CLIMATE.airC)).toBeGreaterThan(18);
    expect(GALAPAGOS_CLIMATE.seaC?.length).toBe(12);
    expect(REAL_BIOME.climate).toBe(GALAPAGOS_CLIMATE);
  });

  it("cada uno vive en su zona de vegetación: la iguana marina y las aves marinas en la costa, la terrestre entre las Opuntias, la tortuga en las tierras altas", () => {
    const de = (id: string) => zonaDe(animals.find((s) => s.id === id)!.habitat);
    expect(de("iguana-marina")).toBe("litoral");
    expect(de("piquero")).toBe("litoral");
    expect(de("fragata")).toBe("litoral");
    expect(de("iguana-terrestre")).toBe("arida");
    expect(de("lagartija")).toBe("arida");
    expect(["scalesia", "transicion", "parda", "miconia", "pampa"]).toContain(de("tortuga"));
    for (const s of REAL_SPECIES) expect(s.habitat === "aire" || BIOME_ZONES.some((z) => z.id === s.habitat), s.id).toBe(true);
    // Las zonas de la isla hablan de Galápagos, no de marmotas ni de nieves.
    for (const z of BIOME_ZONES) expect(`${z.label} ${z.desc}`, z.id).not.toMatch(/marmota|íbice|pino azul|artemisa|nieve|Karakórum/i);
  });

  it("qué come cada uno es lo que come de verdad: la iguana marina, algas; la terrestre, Opuntia; el pinzón, semillas; el piquero y la fragata, peces; el gavilán, lagartijas y crías", () => {
    const come = (id: string) => animals.find((s) => s.id === id)!.diet.map((f) => f.food);
    expect(come("iguana-marina")).toEqual(["algas"]);
    expect(come("iguana-terrestre")[0]).toBe("opuntia");
    expect(come("pinzon")[0]).toBe("semillas");
    expect(come("piquero")).toContain("peces");
    expect(come("fragata")).toContain("peces");
    expect(come("gavilan")[0]).toBe("lagartija");
    const gav = animals.find((s) => s.id === "gavilan")!;
    for (const id of ["tortuga", "iguana-terrestre", "iguana-marina"]) expect(gav.diet.find((f) => f.food === id)?.stages, id).toEqual(["cria"]);
    // Las tortugas aguantan un año sin comer ni beber (real).
    expect(animals.find((s) => s.id === "tortuga")!.fastDays).toBeGreaterThanOrEqual(365);
  });

  it("cada animal tiene su figura de la librería, cinco conductas o más, su rutina, sus rasgos, su nombre y su etograma", () => {
    for (const s of animals) {
      const m = morfologia(s.id);
      expect(m, s.id).toBeDefined();
      expect(m!.santuario, s.id).toBe(3);
      expect(m!.plan, s.id).toBe(s.shape === "cuadrupedo" ? "cuadrupedo" : "ave");
      expect(m!.largo.valor, s.id).toBeCloseTo(s.size.z, 2);
      expect(conductasDe(s.id).length, s.id).toBeGreaterThanOrEqual(5);
      expect(REAL_ROUTINES[s.id], s.id).toBeDefined();
      expect(REAL_TRAITS[s.id], s.id).toBeDefined();
      expect(REAL_NAMES[s.id], s.id).toBeDefined();
      expect(REAL_ETHOGRAMS[s.id], s.id).toBeDefined();
    }
    for (const id of ["tortuga", "piquero", "fragata"]) expect(REAL_COURTSHIPS[id], id).toBeDefined();
  });

  it("la tortuga lleva caparazón y las iguanas y la lagartija, cuerpo de lagarto (patas cortas, cola larga por tramos)", () => {
    const t = morfologia("tortuga")!;
    expect(t.esqueleto.filter((h) => h.id.startsWith("caparazon")).length).toBeGreaterThanOrEqual(5);
    for (const id of ["iguana-terrestre", "iguana-marina", "lagartija"]) {
      const m = morfologia(id)!;
      expect(m.esqueleto.filter((h) => h.rol === "cola").length, id).toBeGreaterThanOrEqual(5);
      expect(m.esqueleto.some((h) => h.rol === "espina"), `${id}: cresta`).toBe(true);
    }
  });

  it("el etograma (lo que hacen los jóvenes en el suelo, fuera de su rutina) no dice que vuelen: se vio en vivo una fragata joven «planeando» posada", () => {
    for (const s of animals) {
      for (const act of REAL_ETHOGRAMS[s.id]!.acts) expect(act.verb, s.id).not.toMatch(/vuel|planea|volando/);
    }
  });
});
