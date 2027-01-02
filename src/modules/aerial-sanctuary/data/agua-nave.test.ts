import { describe, expect, it } from "vitest";
import { airAt, waterAt, type WalkWorld } from "../domain/walk";
import { CUERPOS, sistemaSolarEn } from "./centro-galactico";
import { ESFERA } from "./esfera";
import { lakeWaters } from "./montana";
import { burbujasSistemaSolar, moverAire } from "./agua-nave";

describe("la nave llena de agua con las burbujas del sistema solar (D60)", () => {
  it("la esfera entera es agua, de polo a polo, salvo dentro de cada cuerpo del sistema solar, que se mueve con él si gira", () => {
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
    // D126 (T98): still with no turn; D8 (T131): by default a turn in 6 h; at a turn (here 1 h: 10° in 100 s) every
    // bubble goes round with its sphere (Mars), the Sun's stays.
    moverAire(aire, 1, 900, 0);
    expect(aire.slice(1)).toEqual(burbujasSistemaSolar(0));
    moverAire(aire, 1, 900);
    expect(aire.slice(1)).toEqual(burbujasSistemaSolar(900, 6));
    const antes = sistemaSolarEn(0)[4]!.centro;
    moverAire(aire, 1, 100, 1);
    const luego = burbujasSistemaSolar(100, 1)[4]!;
    expect(Math.hypot(luego.x - antes.x, luego.z - antes.z)).toBeGreaterThan(CUERPOS[4]!.radio);
    expect(airAt(w, sol.x, sol.y, sol.z)?.r).toBe(CUERPOS[0]!.radio);
    expect(airAt(w, antes.x, antes.y, antes.z)).toBeUndefined();
    expect(airAt(w, luego.x, luego.y, luego.z)).toBeDefined();
  });
});
