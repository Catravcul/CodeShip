import { describe, expect, it } from "vitest";
import { airAt, waterAt, type WalkWorld } from "../domain/walk";
import { CUERPOS, sistemaSolarEn } from "./centro-galactico";
import { ESFERA } from "./esfera";
import { lakeWaters } from "./montana";
import { burbujasSistemaSolar, moverAire } from "./agua-nave";

describe("la nave llena de agua con las burbujas del sistema solar (D60)", () => {
  it("la esfera entera es agua, de polo a polo, salvo dentro de cada cuerpo del sistema solar, que se mueve con él", () => {
    const aire = [{ x: 0, y: 0, z: 0, r: 1 }];
    const w: WalkWorld = { floors: [], solids: [], waters: lakeWaters(aire) };
    const C = ESFERA.centre;
    expect(waterAt(w, C.x + 300, C.y + 700, C.z)?.id).toBe("lago-montana");
    expect(waterAt(w, C.x + 300, C.y - 700, C.z)?.id).toBe("lago-montana");
    moverAire(aire, 1, 0);
    expect(aire).toHaveLength(1 + CUERPOS.length);
    const sol = sistemaSolarEn(0)[0]!.centro;
    expect(waterAt(w, sol.x, sol.y, sol.z)).toBeUndefined();
    expect(airAt(w, sol.x, sol.y, sol.z)?.r).toBe(CUERPOS[0]!.radio);
    moverAire(aire, 1, 600);
    const luego = burbujasSistemaSolar(600)[0]!;
    expect(Math.hypot(luego.x - sol.x, luego.z - sol.z)).toBeGreaterThan(CUERPOS[0]!.radio);
    expect(waterAt(w, sol.x, sol.y, sol.z)?.id).toBe("lago-montana");
    expect(airAt(w, luego.x, luego.y, luego.z)).toBeDefined();
  });
});
