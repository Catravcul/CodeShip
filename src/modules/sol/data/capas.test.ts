import { describe, expect, it } from "vitest";
import { CAPAS_SOL, PROTUBERANCIA, RADIO_SOL_KM, capaEn, recorridoAlNucleo } from "./capas";

describe("las capas del Sol (D167), reales y con fuente", () => {
  it("van de dentro afuera sin huecos: núcleo, radiativa, convectiva, fotosfera, cromosfera, transición y corona", () => {
    expect(CAPAS_SOL.map((c) => c.id)).toEqual(["nucleo", "radiativa", "convectiva", "fotosfera", "cromosfera", "transicion", "corona"]);
    expect(CAPAS_SOL[0]!.desdeKm.valor).toBe(0);
    for (let i = 1; i < CAPAS_SOL.length; i++) expect(CAPAS_SOL[i]!.desdeKm.valor).toBe(CAPAS_SOL[i - 1]!.hastaKm.valor);
    for (const c of CAPAS_SOL) {
      expect(c.hastaKm.valor).toBeGreaterThan(c.desdeKm.valor);
      for (const d of [c.desdeKm, c.hastaKm, c.temperaturaK]) {
        expect(["real", "licencia", "ficcion", "en-desarrollo"]).toContain(d.realidad);
        expect(d.fuente.length).toBeGreaterThan(10);
      }
    }
  });
  it("el núcleo con los números de NASA: 1,571 × 10⁷ K, 2,477 × 10¹¹ bar, 1,622 × 10⁵ kg/m³; la fotosfera a 5 772 K", () => {
    const n = CAPAS_SOL[0]!;
    expect(n.temperaturaK.valor[0]).toBe(1.571e7);
    expect(n.presionBar!.valor).toBe(2.477e11);
    expect(n.densidadKgM3!.valor[0]).toBe(1.622e5);
    expect(n.temperaturaK.realidad).toBe("real");
    expect(CAPAS_SOL.find((c) => c.id === "fotosfera")!.temperaturaK.valor[0]).toBe(5772);
  });
  it("hacia fuera baja la temperatura hasta la fotosfera y luego vuelve a subir (cromosfera y corona)", () => {
    const t = (id: string) => CAPAS_SOL.find((c) => c.id === id)!.temperaturaK.valor;
    expect(t("radiativa")[0]).toBeGreaterThan(t("convectiva")[0]);
    expect(t("cromosfera")[1]).toBeGreaterThan(t("fotosfera")[0]);
    expect(t("corona")[0]).toBeGreaterThan(t("cromosfera")[1]);
  });
  it("las protuberancias: plasma sostenido por el campo magnético", () => {
    expect(PROTUBERANCIA.sostenidaPor.valor).toMatch(/magnético/);
    expect(PROTUBERANCIA.campoG.valor[0]).toBeGreaterThan(0);
  });
  it("T126: el recorrido al núcleo, de la superficie al centro, sin huecos", () => {
    const r = recorridoAlNucleo();
    expect(r.map((x) => x.capa.id)).toEqual(["convectiva", "radiativa", "nucleo"]);
    expect(r[0]!.desdeProfKm).toBe(0);
    expect(r[r.length - 1]!.hastaProfKm).toBe(RADIO_SOL_KM.valor);
    for (let i = 1; i < r.length; i++) expect(r[i]!.desdeProfKm).toBe(r[i - 1]!.hastaProfKm);
    expect(capaEn(10).id).toBe("nucleo");
    expect(capaEn(RADIO_SOL_KM.valor + 50).id).toBe("fotosfera");
  });
});
