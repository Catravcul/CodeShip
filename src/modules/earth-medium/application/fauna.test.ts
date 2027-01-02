import { describe, expect, it } from "vitest";
import { PERSONAS_SANTUARIO } from "@modules/personajes/data/humanos";
import { Troncos } from "@modules/nubes-abierto/domain/plantado";
import { FAUNA_CRETACICA } from "../data/cretacico";
import { NODOS_TIERRA } from "../data/earth-medium";
import { FAUNA_TIERRA, TRATOS_TIERRA } from "../data/fauna";
import { TRONCO_TIERRA, plantadoTierra } from "../domain/plantado";
import { altura, habitatEn } from "../domain/terreno";
import { habitaTierra } from "./habita";

describe("la fauna de earth medio", () => {
  it("los diez de Hell Creek, cinco animales por persona, y cada uno con su trato", () => {
    expect(FAUNA_TIERRA.map((e) => e.id).sort()).toEqual(FAUNA_CRETACICA.map((e) => e.id).sort());
    expect(FAUNA_TIERRA.reduce((a, e) => a + e.grupo * e.sitios.length, 0)).toBeGreaterThanOrEqual(5 * PERSONAS_SANTUARIO);
    for (const e of FAUNA_TIERRA) expect(TRATOS_TIERRA[e.id], e.id).toBeDefined();
  });
  it("cada grupo cabe en su sitio, y cada especie vive en alguno de sus hábitats o a su orilla", () => {
    const troncos = new Troncos(plantadoTierra(), TRONCO_TIERRA);
    const habita = habitaTierra({ suelo: altura }, (x, z) => troncos.cima(x, z) === undefined);
    const H = { bosque: "E01", llanura: "E02", humedal: "E03", lomas: "E04" } as const;
    const malos: string[] = [];
    for (const e of FAUNA_TIERRA) {
      for (const s of e.sitios) {
        let [n, k] = [0, 0];
        for (let i = 0; i < 90; i++) {
          const [r, a] = [s.r * 0.9 * Math.sqrt(i / 90), i * 2.4];
          n++;
          if (habita(e.medio, s.x + r * Math.cos(a), s.z + r * Math.sin(a))) k++;
        }
        if (k / n < (e.medio === "orilla" ? 0.25 : 0.6)) malos.push(`${e.id} en ${s.x},${s.z}: ${Math.round((100 * k) / n)} %`);
      }
      const suyos = FAUNA_CRETACICA.find((f) => f.id === e.id)!.habitats;
      const bien = e.sitios.filter((s) => [0, 1, 2, 3, 4, 5, 6, 7].some((a) => [0, 1].some((k) => suyos.includes(H[habitatEn(s.x + k * (s.r + 30) * Math.cos(a * 0.785), s.z + k * (s.r + 30) * Math.sin(a * 0.785))]))) || NODOS_TIERRA.some((q) => Math.hypot(q.x - s.x, q.z - s.z) < 30));
      if (bien.length < e.sitios.length / 2) malos.push(`${e.id}: ${bien.length} de ${e.sitios.length} en sus hábitats`);
    }
    expect(malos).toEqual([]);
  });
});
