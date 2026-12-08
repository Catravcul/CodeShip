import { describe, expect, it } from "vitest";
import { Grimorio, RESERVA, type Hechizo } from "./grimorio";

const H = (id: string, coste: number, enfriamientoS: number, extra: Partial<Hechizo> = {}): Hechizo => ({
  id,
  nombre: id,
  efecto: `hace ${id}`,
  coste,
  enfriamientoS,
  duracionS: 1,
  realidad: "ficcion",
  inspiracion: "prueba",
  ...extra,
});
const CAT = [H("talla", 0.2, 6), H("centinela", 0.3, 20), H("ver", 0.1, 2, { cuerpo: "ojo" })];

describe("el grimorio (Cold Sanctuary: «tengo la parte ∨ Grimoire.Knows(id)»)", () => {
  it("empieza vacío y aprende: cada hechizo una sola vez, y solo los del catálogo", () => {
    const g = new Grimorio(CAT);
    expect(g.conocidos).toEqual([]);
    expect(g.conoce("talla")).toBe(false);
    expect(g.aprender("talla")).toBe(true);
    expect(g.aprender("talla")).toBe(false);
    expect(g.aprender("no-existe")).toBe(false);
    expect(g.conoce("talla")).toBe(true);
    expect(g.conocidos.map((h) => h.id)).toEqual(["talla"]);
  });

  it("dos vías: lo conoce quien lo aprendió o quien tiene la parte del cuerpo que lo da", () => {
    const g = new Grimorio(CAT);
    expect(g.conoce("ver")).toBe(false);
    expect(g.conoce("ver", ["ojo"])).toBe(true);
    expect(g.conoce("talla", ["ojo"])).toBe(false);
  });

  it("los conocidos salen en el orden del catálogo, no en el que se aprendieron", () => {
    const g = new Grimorio(CAT);
    g.aprender("centinela");
    g.aprender("talla");
    expect(g.conocidos.map((h) => h.id)).toEqual(["talla", "centinela"]);
  });

  it("lanzar cuesta energía y lo enfría; no se lanza sin conocerlo, enfriándose o sin energía", () => {
    const g = new Grimorio(CAT, { conocidos: ["talla", "centinela"] });
    expect(g.energia).toBe(1);
    expect(g.lanzar("ver")).toEqual({ ok: false, por: "no-lo-conoce" });
    const r = g.lanzar("talla");
    expect(r.ok).toBe(true);
    expect(g.energia).toBeCloseTo(0.8);
    expect(g.lanzar("talla")).toEqual({ ok: false, por: "enfriandose" });
    expect(g.falta("talla")).toBeCloseTo(6);
    expect(g.fraccion("talla")).toBeCloseTo(1);
    g.tick(3);
    expect(g.falta("talla")).toBeCloseTo(3);
    expect(g.fraccion("talla")).toBeCloseTo(0.5);
    g.tick(3);
    expect(g.falta("talla")).toBe(0);
    expect(g.lanzar("talla").ok).toBe(true);
    // 1 − 0,2 − 0,2 + lo recuperado en 6 s.
    expect(g.energia).toBeCloseTo(0.6 + 6 * RESERVA.recuperaPorS);
    g.lanzar("centinela");
    g.lanzar("talla");
    const vacia = new Grimorio(CAT, { conocidos: ["centinela"], energia: 0.1 });
    expect(vacia.lanzar("centinela")).toEqual({ ok: false, por: "sin-energia" });
  });

  it("la energía se recupera con el tiempo hasta llenarse, nunca más", () => {
    const g = new Grimorio(CAT, { conocidos: ["centinela"], energia: 0 });
    g.tick(1 / RESERVA.recuperaPorS / 2);
    expect(g.energia).toBeCloseTo(0.5);
    g.tick(1e6);
    expect(g.energia).toBe(1);
  });

  it("se guarda en la partida y se lee igual; lo ilegible o desconocido se descarta", () => {
    const g = new Grimorio(CAT);
    g.aprender("centinela");
    g.aprender("talla");
    g.lanzar("talla");
    const s = g.snapshot();
    expect(s).toEqual({ conocidos: ["talla", "centinela"], energia: 0.8 });
    const r = Grimorio.restore(JSON.parse(JSON.stringify(s)), CAT);
    expect(r.conocidos.map((h) => h.id)).toEqual(["talla", "centinela"]);
    expect(r.energia).toBeCloseTo(0.8);
    expect(Grimorio.restore({ conocidos: ["talla", 3, "nada"], energia: "x" }, CAT).snapshot()).toEqual({ conocidos: ["talla"], energia: 1 });
    expect(Grimorio.restore(undefined, CAT).conocidos).toEqual([]);
    expect(Grimorio.legible({ conocidos: ["talla"] })).toBe(true);
    expect(Grimorio.legible({ conocidos: "talla" })).toBe(false);
    expect(Grimorio.legible(3)).toBe(false);
  });

  it("avisa cuando aprende algo nuevo (para guardar la partida)", () => {
    const g = new Grimorio(CAT);
    const vistos: string[] = [];
    g.alAprender = (h) => vistos.push(h.id);
    g.aprender("talla");
    g.aprender("talla");
    expect(vistos).toEqual(["talla"]);
  });
});

describe("la energía mágica desde el cuerpo (T31)", () => {
  it("se recupera al ritmo que deja el cuerpo, y se recarga de golpe", async () => {
    const { ritmoDelCuerpo } = await import("./grimorio");
    const a = new Grimorio(CAT, { energia: 0 });
    const b = new Grimorio(CAT, { energia: 0 });
    a.tick(10, ritmoDelCuerpo(0));
    b.tick(10, ritmoDelCuerpo(1));
    expect(a.energia).toBeCloseTo(10 * RESERVA.recuperaPorS * 0.25);
    expect(b.energia).toBeCloseTo(10 * RESERVA.recuperaPorS * 2);
    expect(ritmoDelCuerpo(1.2)).toBe(2);
    b.recargar(2);
    expect(b.energia).toBe(1);
  });
});
