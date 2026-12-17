import { describe, expect, it } from "vitest";
import { BANQUISA, CANALES_BANQUISA, RADIO_TEMPANO, aCanal, aOrilla, banquisa } from "./banquisa";
import { GLOBE } from "./globo";
import { onLand } from "./site";
import { CANALES } from "./viajes";
import { buildS1Layout } from "./layout";
import { model } from "./catalog";
import { landscape } from "./paisaje";

/** K9 (Berón 2026-12-16 04:17: «tenemos más área para que el ártico quede a detalle»): the middle sea, the polynya and its pack. */
describe("K9: la polinia y su banquisa en el mar del medio", () => {
  const B = banquisa();
  const de = (id: string) => B.filter((q) => q.model === id);

  it("tiene lo de una banquisa de verano real: témpanos de un año y plurianuales, placas, nilas, brash y panqueques al borde de la polinia", () => {
    // (Fewer since the mountains of the middle took its west and south-west, Berón 2026-12-17, R13: the pack keeps its
    // north and east, between the leads.)
    expect(de("banquisa-anual").length + de("banquisa-anual-grande").length + de("banquisa-plurianual").length).toBeGreaterThan(3);
    expect(de("banquisa-placa").length).toBeGreaterThan(8);
    for (const id of ["hielo-brash", "hielo-panqueque"]) expect(de(id).length, id).toBeGreaterThan(2);
    expect(de("nilas").length).toBeGreaterThan(0);
    for (const id of Object.keys(RADIO_TEMPANO)) {
      expect(model(id).reality, id).toBe("real");
      expect(model(id).source, id).toMatch(/WMO/);
    }
  });

  it("todo flota en el mar del medio: ni sobre el hielo fijo ni la tierra, con su grieta de costa (flaw lead) abierta", () => {
    for (const q of B) {
      const r = RADIO_TEMPANO[q.model]!;
      expect(q.sea, q.model).toBe(true);
      expect(onLand(q.x, q.z), `${q.model} ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(false);
      if (q.model !== "hielo-panqueque") expect(aOrilla(q.x, q.z, BANQUISA.lead + r + 2), q.model).toBeGreaterThan(BANQUISA.lead + r - 1);
    }
  });

  it("la polinia, abierta alrededor de la esfera (los panqueques solo en su borde) y los canales hasta el anillo, abiertos (la anaconda y los marinos)", () => {
    expect(CANALES_BANQUISA.length).toBe(CANALES.length);
    CANALES_BANQUISA.forEach((a, i) => expect((a * 180) / Math.PI).toBeCloseTo(CANALES[i]!, 5));
    for (const q of B) {
      const r = RADIO_TEMPANO[q.model]!;
      const d = Math.hypot(q.x - GLOBE.x, q.z - GLOBE.z);
      if (q.model === "hielo-panqueque") expect(d).toBeGreaterThan(BANQUISA.polinia - 12);
      else expect(d - r, q.model).toBeGreaterThan(BANQUISA.polinia);
      if (q.model !== "hielo-panqueque") expect(aCanal(q.x, q.z) - r, q.model).toBeGreaterThan(BANQUISA.canal - 0.01);
    }
    // The sphere's mouth is inside the polynya.
    expect(GLOBE.neckWide / 2).toBeLessThan(BANQUISA.polinia);
  });

  it("los témpanos no se montan unos sobre otros ni sobre lo que suelta el glaciar, y se pisan: sus losas son suelos a ras del agua, en ángulo recto", () => {
    const sueltos = landscape().filter((q) => q.model === "growler" || q.model === "bergy-bit");
    for (const q of B.filter((x) => x.model.startsWith("banquisa-")))
      for (const g of sueltos) expect(Math.hypot(q.x - g.x, q.z - g.z), `${q.model} / ${g.model}`).toBeGreaterThan(RADIO_TEMPANO[q.model]! + 3);
    for (const q of B.filter((x) => model(x.model).decks)) expect(Math.abs(Math.sin(2 * q.rot)), q.model).toBeLessThan(1e-9);
    for (let i = 0; i < B.length; i++)
      for (let j = i + 1; j < B.length; j++) {
        const a = B[i]!, b = B[j]!;
        expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.model} / ${b.model}`).toBeGreaterThan(RADIO_TEMPANO[a.model]! + RADIO_TEMPANO[b.model]!);
      }
    const L = buildS1Layout(1);
    const suelos = L.world.floors.filter((f) => f.id.startsWith("cubierta:banquisa-"));
    expect(suelos.length).toBeGreaterThan(20);
    for (const f of suelos) {
      expect(f.y).toBeGreaterThan(-0.25);
      expect(f.y).toBeLessThan(0.3);
    }
  });
});
