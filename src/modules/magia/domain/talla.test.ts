import { describe, expect, it } from "vitest";
import { cabe, HOLGURA, PUERTA_ALTO, tallaParaEntrar, tallaQueCabe, TALLA_HUMANA } from "./talla";

// Un cuerpo de 1 m de alto y 0,5 m de ancho (por metro de alto, 0,5).
const flaco = { ancho: 0.5 };
const ancho = { ancho: 1.4 };
const puerta = { ancho: 2, alto: PUERTA_ALTO.value };

describe("el hechizo de talla: a la medida del área humana", () => {
  it("la talla que cabe la limita lo más estrecho: el ancho de la puerta o su altura, con holgura", () => {
    // Por alto: la puerta de 2,1 m menos la holgura de arriba.
    expect(tallaQueCabe(flaco, { puerta, sala: { alto: 3.4 } })).toBeCloseTo(PUERTA_ALTO.value - HOLGURA.techo);
    // Por ancho: (2 − 2 × 0,15) / 1,4.
    expect(tallaQueCabe(ancho, { puerta, sala: { alto: 3.4 } })).toBeCloseTo((2 - 2 * HOLGURA.lado) / 1.4);
    // Una sala más baja que la puerta (una cámara) manda ella.
    expect(tallaQueCabe(flaco, { puerta, sala: { alto: 1.9 } })).toBeCloseTo(1.9 - HOLGURA.techo);
  });

  it("encoge a la talla humana si cabe; si no, a la que cabe", () => {
    expect(tallaParaEntrar(flaco, { puerta, sala: { alto: 3.4 } })).toBeCloseTo(TALLA_HUMANA.value);
    expect(tallaParaEntrar(ancho, { puerta, sala: { alto: 3.4 } })).toBeCloseTo((2 - 0.3) / 1.4);
    expect(cabe(tallaParaEntrar(ancho, { puerta, sala: { alto: 3.4 } }), ancho, { puerta, sala: { alto: 3.4 } })).toBe(true);
  });

  it("un cuerpo grande no cabe; a su talla encogida, sí", () => {
    const paso = { puerta, sala: { alto: 3.4 } };
    expect(cabe(12, flaco, paso)).toBe(false);
    expect(cabe(TALLA_HUMANA.value, flaco, paso)).toBe(true);
    expect(cabe(2.2, flaco, paso)).toBe(false);
  });

  it("la talla humana es la de una persona alta y cabe por una puerta corriente", () => {
    expect(TALLA_HUMANA.value).toBeGreaterThan(1.7);
    expect(TALLA_HUMANA.value).toBeLessThan(PUERTA_ALTO.value - HOLGURA.techo + 1e-9);
    expect(PUERTA_ALTO.reality).toBe("real");
    expect(TALLA_HUMANA.reality).toBe("ficcion");
  });
});
