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

describe("el grimorio magnate (D35: «todo hechizo que se cree o exista debe estar disponible en su grimorio»)", () => {
  it("con él, conoce todos los hechizos del catálogo, en su orden, sin aprenderlos", () => {
    const g = new Grimorio(CAT, { conocidos: ["centinela"] });
    g.magnate = true;
    for (const h of CAT) expect(g.conoce(h.id), h.id).toBe(true);
    expect(g.conocidos.map((h) => h.id)).toEqual(CAT.map((h) => h.id));
    expect(g.porQueNo("talla")).toBeUndefined();
    expect(g.lanzar("ver").ok).toBe(true);
    expect(g.conoce("no-existe")).toBe(false);
  });
  it("sigue pagando su energía y su enfriamiento (lo que cada hechizo exige)", () => {
    const g = new Grimorio(CAT, { energia: 0.25 });
    g.magnate = true;
    expect(g.lanzar("talla").ok).toBe(true);
    expect(g.porQueNo("talla")).toBe("enfriandose");
    expect(g.porQueNo("centinela")).toBe("sin-energia");
  });
  it("la partida guarda solo lo aprendido: al quitarlo vuelve a sus hechizos", () => {
    const g = new Grimorio(CAT, { conocidos: ["centinela"] });
    g.magnate = true;
    expect(g.snapshot().conocidos).toEqual(["centinela"]);
    g.magnate = false;
    expect(g.conocidos.map((h) => h.id)).toEqual(["centinela"]);
    expect(g.conoce("talla")).toBe(false);
  });
  it("aprender con él sigue guardando el hechizo (para cuando se quite)", () => {
    const g = new Grimorio(CAT);
    g.magnate = true;
    expect(g.aprender("talla")).toBe(true);
    g.magnate = false;
    expect(g.conoce("talla")).toBe(true);
  });
});

describe("T54 (D49): los hechizos de estado, sin límite de tiempo: se activan al lanzarlos y se cancelan pulsándolos otra vez", () => {
  const EST = [H("volar", 0.15, 2, { estado: true }), H("forma", 0.2, 6, { estado: true }), H("centinela", 0.3, 20)];

  it("alternar: la primera vez se activa (paga su energía y se enfría); la segunda se cancela, gratis y aunque se esté enfriando", () => {
    const g = new Grimorio(EST, { conocidos: ["volar"] });
    const a = g.alternar("volar");
    expect(a).toMatchObject({ ok: true, cancelado: false });
    expect(g.activo("volar")).toBe(true);
    expect(g.energia).toBeCloseTo(0.85);
    expect(g.falta("volar")).toBeGreaterThan(0);
    const b = g.alternar("volar");
    expect(b).toMatchObject({ ok: true, cancelado: true });
    expect(g.activo("volar")).toBe(false);
    expect(g.energia).toBeCloseTo(0.85);
  });

  it("no tiene límite de tiempo: sigue activo pase el tiempo que pase, hasta cancelarlo", () => {
    const g = new Grimorio(EST, { conocidos: ["volar"] });
    g.alternar("volar");
    for (let i = 0; i < 1000; i++) g.tick(10);
    expect(g.activo("volar")).toBe(true);
    expect(g.cancelar("volar")).toBe(true);
    expect(g.cancelar("volar")).toBe(false);
  });

  it("activarlo pide lo de siempre (conocerlo, enfriado, energía); cancelarlo nunca falla", () => {
    const g = new Grimorio(EST, { conocidos: ["volar"], energia: 0.05 });
    expect(g.alternar("forma")).toEqual({ ok: false, por: "no-lo-conoce" });
    expect(g.alternar("volar")).toEqual({ ok: false, por: "sin-energia" });
    expect(g.activo("volar")).toBe(false);
  });

  it("guarda un valor (la forma tomada); otra forma es otro lanzamiento; la misma, o ninguna, lo cancela", () => {
    const g = new Grimorio(EST, { conocidos: ["forma"] });
    expect(g.alternar("forma", "abeja")).toMatchObject({ ok: true, cancelado: false });
    expect(g.valor("forma")).toBe("abeja");
    g.tick(10);
    expect(g.alternar("forma", "mantis")).toMatchObject({ ok: true, cancelado: false });
    expect(g.valor("forma")).toBe("mantis");
    expect(g.alternar("forma", "mantis")).toMatchObject({ ok: true, cancelado: true });
    expect(g.valor("forma")).toBeUndefined();
    g.tick(10);
    g.alternar("forma", "abeja");
    expect(g.alternar("forma")).toMatchObject({ ok: true, cancelado: true });
  });

  it("los activos, en el orden del catálogo; un hechizo que no es de estado nunca queda activo", () => {
    const g = new Grimorio(EST);
    g.magnate = true;
    g.alternar("forma", "abeja");
    g.alternar("volar");
    expect(g.alternar("centinela")).toMatchObject({ ok: true, cancelado: false });
    expect(g.activo("centinela")).toBe(false);
    expect(g.activos.map((h) => h.id)).toEqual(["volar", "forma"]);
  });

  it("lanzar (el duelo, los de un momento) no toca el estado", () => {
    const g = new Grimorio(EST, { conocidos: ["volar"] });
    expect(g.lanzar("volar").ok).toBe(true);
    expect(g.activo("volar")).toBe(false);
  });

  it("una partida con «forma-humana» (T44) aprende «cambio-de-forma» (D49: el mismo hechizo, renombrado)", () => {
    const g = Grimorio.restore({ conocidos: ["forma-humana"] }, [H("cambio-de-forma", 0.2, 6, { estado: true })]);
    expect(g.conoce("cambio-de-forma")).toBe(true);
  });
});
