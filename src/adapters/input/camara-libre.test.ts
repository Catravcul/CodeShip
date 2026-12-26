import { describe, expect, it } from "vitest";
import { CamaraLibre, MEDIA_VUELTA_PX } from "./camara-libre";

const quieta = (c: CamaraLibre, pitch = 0) => c.giro(0.016, false, pitch, -1.2, 1.2);

describe("la cámara libre de la tercera persona (reglas.md §5.7)", () => {
  it("arrastrar hacia la derecha mira a la derecha y hacia arriba mira arriba, como el joystick", () => {
    const c = new CamaraLibre();
    c.baja(1, 100, 300);
    c.mueve(1, 100 + MEDIA_VUELTA_PX / 4, 260);
    const g = quieta(c);
    expect(g.yaw).toBeCloseTo(-Math.PI / 4);
    expect(g.pitch).toBeGreaterThan(0);
    expect(c.sube(1)).toBe(true);
    expect(quieta(c).yaw).toBeCloseTo(-Math.PI / 4);
  });

  it("un toque corto no la mueve y sigue siendo un toque", () => {
    const c = new CamaraLibre();
    c.baja(1, 100, 300);
    c.mueve(1, 104, 303);
    expect(c.sube(1)).toBe(false);
    expect(quieta(c)).toEqual({ yaw: 0, pitch: 0 });
  });

  it("dos dedos acercan y no giran, ni cuentan como toque", () => {
    const c = new CamaraLibre();
    c.baja(1, 100, 300);
    c.baja(2, 200, 300);
    expect(c.mueve(2, 300, 300)).toBeCloseTo(2);
    expect(quieta(c).yaw).toBe(0);
    expect(c.sube(2)).toBe(true);
    expect(c.sube(1)).toBe(true);
  });

  it("al andar vuelve detrás de ella, pero no mientras el dedo la sujeta", () => {
    const c = new CamaraLibre();
    c.baja(1, 0, 0);
    c.mueve(1, 120, 0);
    const y = quieta(c).yaw;
    expect(c.giro(1, true, 0, -1.2, 1.2).yaw).toBeCloseTo(y);
    c.sube(1);
    expect(Math.abs(c.giro(2, true, 0, -1.2, 1.2).yaw)).toBeLessThan(Math.abs(y) * 0.02);
  });

  it("con la mirada de ella no pasa de los límites", () => {
    const c = new CamaraLibre();
    c.baja(1, 0, 0);
    c.mueve(1, 0, -2000);
    expect(quieta(c, 0.5).pitch).toBeCloseTo(0.7);
  });
});
