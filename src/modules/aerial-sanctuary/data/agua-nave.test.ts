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
    // D78 (T68): the Sun stays in the middle; a planet's bubble goes round with it (D108: Mars; the giants stand still).
    const antes = sistemaSolarEn(0)[4]!.centro;
    moverAire(aire, 1, 20);
    const luego = burbujasSistemaSolar(20)[4]!;
    expect(Math.hypot(luego.x - antes.x, luego.z - antes.z)).toBeGreaterThan(CUERPOS[4]!.radio);
    expect(airAt(w, sol.x, sol.y, sol.z)?.r).toBe(CUERPOS[0]!.radio);
    expect(airAt(w, antes.x, antes.y, antes.z)).toBeUndefined();
    expect(airAt(w, luego.x, luego.y, luego.z)).toBeDefined();
  });
});
