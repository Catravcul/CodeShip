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

  it("T78 (D100: «a veces no cambian el tamaño»): activo, cambiar a otro valor no espera al enfriamiento (paga su energía)", () => {
    const g = new Grimorio(EST, { conocidos: ["forma"] });
    g.alternar("forma", "abeja");
    expect(g.falta("forma")).toBeGreaterThan(0);
    const r = g.alternar("forma", "mantis");
    expect(r).toMatchObject({ ok: true, cancelado: false });
    expect(g.valor("forma")).toBe("mantis");
    expect(g.energia).toBeCloseTo(0.6);
    // Sin energía no cambia (y sigue con la que tenía); apagado, sí espera al enfriamiento.
    g.energia = 0.1;
    expect(g.alternar("forma", "abeja")).toEqual({ ok: false, por: "sin-energia" });
    expect(g.valor("forma")).toBe("mantis");
    g.energia = 1;
    g.cancelar("forma");
    expect(g.alternar("forma", "abeja")).toEqual({ ok: false, por: "enfriandose" });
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

describe("T56 (D53): un hechizo con opciones («Rastrear»): cada especie enseña su opción; la hechicera, el hechizo entero", () => {
  const O = (id: string, ensena: string, antes: string, que: "personas" | "animales" | "seres", radioM: number) => ({
    id,
    nombre: `${id} de ${ensena}`,
    corto: id,
    efecto: `rastrea ${que} a ${radioM} m`,
    ensena,
    antes,
    mundo: { tipo: "revelar" as const, que, radioM, segundos: 15 },
    duelo: "presagio" as const,
  });
  const RASTREAR = H("rastrear", 0.3, 20, { opciones: [O("eco", "orcas", "eco-de-orca", "seres", 150), O("bigotes", "morsa", "bigotes-de-morsa", "animales", 30), O("centinela", "avispon", "centinela", "seres", 80)] });
  const CAT2 = [H("talla", 0.2, 6), RASTREAR];

  it("aprender una opción («rastrear:eco») hace conocer el hechizo y solo esa opción", () => {
    const g = new Grimorio(CAT2);
    expect(g.aprender("rastrear:eco")).toBe(true);
    expect(g.aprender("rastrear:eco")).toBe(false);
    expect(g.conoce("rastrear")).toBe(true);
    expect(g.conoce("rastrear:eco")).toBe(true);
    expect(g.conoce("rastrear:bigotes")).toBe(false);
    expect(g.opcionesConocidas("rastrear").map((o) => o.id)).toEqual(["eco"]);
    expect(g.conocidos.map((h) => h.id)).toEqual(["rastrear"]);
    expect(g.aprender("rastrear:nada")).toBe(false);
  });

  it("aprender el hechizo entero («rastrear»): todas sus opciones, como una hechicera", () => {
    const g = new Grimorio(CAT2, { conocidos: ["rastrear:eco"] });
    expect(g.aprender("rastrear")).toBe(true);
    expect(g.opcionesConocidas("rastrear").map((o) => o.id)).toEqual(["eco", "bigotes", "centinela"]);
    expect(g.aprender("rastrear:bigotes")).toBe(false);
    expect(g.snapshot().conocidos).toEqual(["rastrear"]);
  });

  it("el grimorio magnate tiene todas las opciones sin aprenderlas", () => {
    const g = new Grimorio(CAT2);
    g.magnate = true;
    expect(g.opcionesConocidas("rastrear")).toHaveLength(3);
    expect(g.snapshot().conocidos).toEqual([]);
  });

  it("una opción es un hechizo (para el duelo y los textos): el coste, el enfriamiento y la animación del suyo; su efecto, el de la especie", () => {
    const g = new Grimorio(CAT2);
    const v = g.def("rastrear:bigotes")!;
    expect(v).toMatchObject({ id: "rastrear:bigotes", base: "rastrear", opcion: "bigotes", coste: 0.3, enfriamientoS: 20, ensena: "morsa", mundo: { tipo: "revelar", que: "animales", radioM: 30, segundos: 15 } });
    expect(v.nombre).toBe("rastrear · bigotes de morsa");
    // La misma pieza cada vez (quien la guarda, como los encargados, puede compararla).
    expect(g.def("rastrear:bigotes")).toBe(v);
    expect(new Grimorio(CAT2).def("rastrear:bigotes")).toBe(v);
  });

  it("lanzar una opción paga el hechizo y enfría el hechizo entero (es uno solo)", () => {
    const g = new Grimorio(CAT2, { conocidos: ["rastrear"] });
    const r = g.lanzar("rastrear:eco");
    expect(r.ok && r.hechizo.id).toBe("rastrear:eco");
    expect(g.energia).toBeCloseTo(0.7);
    expect(g.falta("rastrear")).toBe(20);
    expect(g.porQueNo("rastrear:bigotes")).toBe("enfriandose");
    expect(g.fraccion("rastrear:centinela")).toBe(1);
  });

  it("lanzarlo sin opción lanza la primera que conoce; una opción que no conoce no se lanza", () => {
    const g = new Grimorio(CAT2, { conocidos: ["rastrear:bigotes"] });
    expect(g.lanzar("rastrear:eco")).toEqual({ ok: false, por: "no-lo-conoce" });
    const r = g.lanzar("rastrear");
    expect(r.ok && r.hechizo.id).toBe("rastrear:bigotes");
  });

  it("una partida con los ids de antes («eco-de-orca», «centinela») carga con los nuevos", () => {
    const g = Grimorio.restore({ conocidos: ["eco-de-orca", "centinela", "talla"] }, CAT2);
    expect(g.opcionesConocidas("rastrear").map((o) => o.id)).toEqual(["eco", "centinela"]);
    expect(g.conoce("talla")).toBe(true);
    expect(g.snapshot().conocidos).toEqual(["talla", "rastrear:eco", "rastrear:centinela"]);
    // Y quien aún pide por el id de antes (una prueba, un recorrido) lo encuentra.
    expect(g.conoce("bigotes-de-morsa")).toBe(false);
    expect(g.aprender("bigotes-de-morsa")).toBe(true);
    expect(g.conoce("rastrear:bigotes")).toBe(true);
    expect(g.def("eco-de-orca")?.id).toBe("rastrear:eco");
  });
});

describe("T56 (D54): la energía mágica, visible: cuánto hay, cuánto falta y cuándo se llena", () => {
  it("lectura: la fracción, el ritmo del cuerpo y los segundos hasta llenarse", async () => {
    const { lecturaEnergia } = await import("./grimorio");
    expect(lecturaEnergia(0.5, 1)).toEqual({ fraccion: 0.5, ritmo: 1, porS: RESERVA.recuperaPorS, llenaEnS: 30 });
    expect(lecturaEnergia(0.5, 2).llenaEnS).toBeCloseTo(15);
    expect(lecturaEnergia(1, 2).llenaEnS).toBe(0);
    expect(lecturaEnergia(0, 0).llenaEnS).toBe(Infinity);
    expect(lecturaEnergia(1.4, 1).fraccion).toBe(1);
  });

  it("el grimorio recuerda el ritmo del último tick; sin energía dice cuánto falta y cuántos segundos para tenerla", () => {
    const g = new Grimorio(CAT, { conocidos: ["centinela"], energia: 0.1 });
    g.tick(0.5, 2);
    expect(g.ritmo).toBe(2);
    expect(g.lectura().llenaEnS).toBeCloseTo((1 - g.energia) / (RESERVA.recuperaPorS * 2));
    expect(g.porQueNo("centinela")).toBe("sin-energia");
    expect(g.faltaEnergia("centinela")).toBeCloseTo(0.3 - g.energia);
    expect(g.esperaEnergia("centinela")).toBeCloseTo((0.3 - g.energia) / (RESERVA.recuperaPorS * 2));
    g.recargar(1);
    expect(g.faltaEnergia("centinela")).toBe(0);
    expect(g.esperaEnergia("centinela")).toBe(0);
  });

  it("el aviso de sin energía, en palabras: cuánto tiene, cuánto cuesta, en cuánto la tendrá y que comer la recarga más deprisa", async () => {
    const { avisoSinEnergia } = await import("./grimorio");
    const t = avisoSinEnergia({ energia: 0.12, coste: 0.3, ritmo: 1 });
    expect(t).toMatch(/12 %/);
    expect(t).toMatch(/30 %/);
    expect(t).toMatch(/11 s/);
    expect(t).toMatch(/com/);
    expect(avisoSinEnergia({ energia: 0.12, coste: 0.3, ritmo: 0.25 })).toMatch(/hambre/);
  });
});

describe("T117 (D155): los hechizos pasivos", () => {
  const P = H("branquias", 0.5, 10, { pasivo: true });
  const E = H("luz", 0.1, 4, { estado: true });
  it("aprendido, un pasivo queda activo para siempre: no se lanza, no gasta energía, no se enfría, no se cancela", () => {
    const g = new Grimorio([P, E]);
    expect(g.activo("branquias")).toBe(false);
    g.aprender("branquias");
    expect(g.activo("branquias")).toBe(true);
    g.energia = 0;
    expect(g.porQueNo("branquias")).toBeUndefined();
    const r = g.alternar("branquias");
    expect(r.ok && !r.cancelado).toBe(true);
    expect(g.lanzar("branquias").ok).toBe(true);
    expect(g.energia).toBe(0);
    expect(g.falta("branquias")).toBe(0);
    expect(g.cancelar("branquias")).toBe(false);
    expect(g.activo("branquias")).toBe(true);
    expect(g.pasivos.map((h) => h.id)).toEqual(["branquias"]);
    expect(g.activos.map((h) => h.id)).toEqual(["branquias"]);
  });
  it("sin aprenderlo no está activo y no se puede usar", () => {
    const g = new Grimorio([P]);
    expect(g.lanzar("branquias")).toEqual({ ok: false, por: "no-lo-conoce" });
    expect(g.pasivos).toEqual([]);
  });
  it("se guarda en la partida: al cargarla sigue activo", () => {
    const g = new Grimorio([P, E]);
    g.aprender("branquias");
    const h = Grimorio.restore(JSON.parse(JSON.stringify(g.snapshot())), [P, E]);
    expect(h.activo("branquias")).toBe(true);
  });
  it("el activo (de estado) sigue encendiéndose y apagándose", () => {
    const g = new Grimorio([P, E]);
    g.aprender("luz");
    g.alternar("luz");
    expect(g.activo("luz")).toBe(true);
    expect(g.alternar("luz")).toMatchObject({ ok: true, cancelado: true });
    expect(g.activo("luz")).toBe(false);
  });
});
