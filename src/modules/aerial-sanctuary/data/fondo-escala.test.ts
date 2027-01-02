import { describe, expect, it } from "vitest";
import { CASAS_HADAL, CHIMENEAS_HADAL, FOSA, VOLCAN_SUBMARINO, sitiosFondo } from "./fondo-hadal";
import { alturaFosa, alturaVolcan, sueloFondo } from "../domain/terreno-fosa";
import { llegadaFondo } from "../application/fondo-rico";

/**
 * O6 (Berón 2026-12-16 17:37: «las fosas termales y volcán están hechas a escala? Recuerdo que el volcán se hizo realista
 * y se pidió que el fondo marino se haga realista pero no sé si eso mejoró las fosas»): las chimeneas y el volcán, a la
 * escala de los reales de esta región, con su fuente. Antes: tres chimeneas de 14, 9 y 6 m y un volcán de 90 m.
 */
describe("O6: las chimeneas hidrotermales y el volcán, a escala real", () => {
  it("un campo de chimeneas como E2 (dorsal de Escocia del Este, hasta 15 m, real) con una torre de 40 m como Godzilla (licencia)", () => {
    expect(CHIMENEAS_HADAL.alturaE2.value).toBe(15);
    expect(CHIMENEAS_HADAL.alturaE2.reality).toBe("real");
    expect(CHIMENEAS_HADAL.alturaE2.source).toMatch(/Rogers et al\. 2012/);
    expect(CHIMENEAS_HADAL.torre.value).toBe(40);
    expect(CHIMENEAS_HADAL.torre.reality).toBe("licencia");
    expect(FOSA.chimeneas.length).toBeGreaterThanOrEqual(8);
    const [torre, ...resto] = FOSA.chimeneas;
    expect(torre!.alto).toBe(CHIMENEAS_HADAL.torre.value);
    for (const c of resto) {
      expect(c.alto).toBeLessThanOrEqual(CHIMENEAS_HADAL.alturaE2.value);
      expect(c.alto).toBeGreaterThanOrEqual(1);
    }
    expect(Math.max(...resto.map((c) => c.alto))).toBe(CHIMENEAS_HADAL.alturaE2.value);
    // A field: all within ~50 m of the tower, none on another.
    for (const c of resto) {
      expect(Math.hypot(c.x - torre!.x, c.z - torre!.z)).toBeLessThan(55);
      for (const o of FOSA.chimeneas) if (o !== c) expect(Math.hypot(c.x - o.x, c.z - o.z)).toBeGreaterThan(8);
    }
    // In the sediment of the basin's floor (the field sits on the plain).
    for (const c of FOSA.chimeneas) expect(Math.abs(c.z)).toBeLessThan(FOSA.fondoHalfZ);
  });

  it("lo que vive en él, con su fuente: humo negro, tapetes de bacterias; sin gusanos tubícolas (no los hay en estas fuentes)", () => {
    expect(CHIMENEAS_HADAL.humo.reality).toBe("real");
    expect(CHIMENEAS_HADAL.tapetes.reality).toBe("real");
    expect(CHIMENEAS_HADAL.gusanosTubicolas.value).toBe(0);
    expect(CHIMENEAS_HADAL.gusanosTubicolas.source).toMatch(/siboglínidos/);
    expect(sitiosFondo().find((s) => s.id === "chimeneas")!.que).toMatch(/sin gusanos tubícolas/);
  });

  it("el volcán, del tamaño del cono de la caldera Kemp de este arco (~250 m de alto, ~1 km de ancho), alzado del fondo", () => {
    const T = VOLCAN_SUBMARINO.tamano;
    expect(T.reality).toBe("real");
    expect(T.source).toMatch(/Kemp/);
    expect(FOSA.volcan.alto).toBe(T.value.altoM);
    expect(2 * FOSA.volcan.r).toBe(T.value.anchoM);
    expect(VOLCAN_SUBMARINO.erupcion.reality).toBe("licencia");
    const V = FOSA.volcan;
    // Its summit stands its height over the basin's floor, and over the wall it leans on.
    expect(sueloFondo(V.x, V.z) - V.base).toBeCloseTo(V.alto, 6);
    expect(alturaVolcan(V.x, V.z)).toBeGreaterThan(alturaFosa(V.x, V.z) + 100);
  });

  it("el volcán no tapa lo de la cuenca: ni la compuerta, ni donde llega ella, ni la carroña, los xenofióforos o las chimeneas", () => {
    const V = FOSA.volcan;
    const fuera = (x: number, z: number, r = 0): boolean => Math.hypot(x - V.x, z - V.z) > V.r + r;
    const l = llegadaFondo();
    expect(fuera(FOSA.compuerta.x, FOSA.compuerta.z, FOSA.compuerta.r + 40)).toBe(true);
    expect(fuera(l.x, l.z, 40)).toBe(true);
    for (const id of ["carrona", "xenofioforos", "chimeneas", "compuerta", "borron"] as const) expect(fuera(CASAS_HADAL[id].x, CASAS_HADAL[id].z, CASAS_HADAL[id].r), id).toBe(true);
    for (const c of FOSA.chimeneas) expect(fuera(c.x, c.z, 20)).toBe(true);
  });
});
