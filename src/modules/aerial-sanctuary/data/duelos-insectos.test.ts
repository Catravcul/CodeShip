import { describe, expect, it } from "vitest";
import { DUELOS_INSECTOS, dueloDe } from "./duelos-insectos";
import { ENCARGADOS } from "./encargados";
import { maestroMorf } from "./maestros";

describe("un duelo amistoso por insecto gigante, con su estilo y su hechizo (T21)", () => {
  it("los 17, cada uno con dos golpes de lo que su especie hace y su hechizo propio, que solo se esquiva", () => {
    expect(DUELOS_INSECTOS.map((d) => d.id).sort()).toEqual(ENCARGADOS.map((e) => e.id).sort());
    for (const e of ENCARGADOS) {
      const d = dueloDe(e.id)!;
      const golpes = d.ataques.filter((a) => a.tipo === "golpe");
      const hech = d.ataques.filter((a) => a.tipo === "hechizo");
      expect(golpes.length, e.id).toBeGreaterThanOrEqual(2);
      expect(hech.map((h) => h.nombre), e.id).toEqual([e.hechizo.nombre]);
      // Vienen por más de un lado: hay que mirar por dónde.
      expect(new Set(d.ataques.map((a) => a.lado)).size, e.id).toBeGreaterThan(1);
      for (const a of d.ataques) expect(a.aviso, `${e.id} ${a.id}`).toBeGreaterThanOrEqual(0.9);
    }
  });
  it("los más grandes tienen más tensión que descargar y golpean más fuerte", () => {
    const mantis = dueloDe("mantis")!;
    const mosca = dueloDe("drosophila")!;
    expect(maestroMorf("mantis").est).toBeGreaterThan(maestroMorf("drosophila").est);
    expect(mantis.tension).toBeGreaterThan(mosca.tension);
    expect(Math.max(...mantis.ataques.map((a) => a.fuerza))).toBeGreaterThan(Math.max(...mosca.ataques.map((a) => a.fuerza)));
  });
});
