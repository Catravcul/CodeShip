import { describe, expect, it } from "vitest";
import { CUIDAR, ELEMENTAL, FUNDIDOS, HECHIZOS, IMPULSO, RASTREAR, TALLA, hechizoQueEnsena } from "./hechizos";
import { TALLA_HUMANA } from "../domain/talla";

describe("el catálogo de hechizos", () => {
  it("cada hechizo con id único, nombre, efecto, coste de la reserva, enfriamiento, animación e inspiración, y es ficción", () => {
    expect(new Set(HECHIZOS.map((h) => h.id)).size).toBe(HECHIZOS.length);
    for (const h of HECHIZOS) {
      expect(h.nombre.length, h.id).toBeGreaterThan(2);
      expect(h.efecto.length, h.id).toBeGreaterThan(10);
      // T117 (D155): un pasivo, gratis y sin enfriamiento (no se lanza).
      expect(h.coste, h.id).toBeGreaterThan(h.pasivo ? -1e-9 : 0);
      expect(h.coste, h.id).toBeLessThanOrEqual(h.pasivo ? 0 : 1);
      expect(h.enfriamientoS, h.id).toBeGreaterThan(h.pasivo ? -1e-9 : 0);
      expect(h.duracionS, h.id).toBeGreaterThan(0);
      expect(h.realidad).toBe("ficcion");
      expect(h.inspiracion).toMatch(/Cold Sanctuary/);
    }
  });
  it("la talla va primero y los 17 insectos enseñan uno cada uno (un hechizo, o su opción de un hechizo compartido)", async () => {
    const { ENCARGADOS } = await import("@modules/aerial-sanctuary/data/encargados");
    expect(HECHIZOS[0]).toBe(TALLA);
    const ensenados = ENCARGADOS.map((e) => hechizoQueEnsena(e.id));
    expect(ensenados.every(Boolean)).toBe(true);
    expect(new Set(ensenados.map((h) => h!.id)).size).toBe(17);
    expect(hechizoQueEnsena("avispon")?.id).toBe("rastrear:centinela");
    expect(hechizoQueEnsena("avispon")?.nombre).toBe("Rastrear · Centinela");
    expect(hechizoQueEnsena("asilido")?.id).toBe("seis-manos");
    expect(hechizoQueEnsena("nadie")).toBeUndefined();
    expect(TALLA_HUMANA.value).toBe(1.85);
  }, 30000);

  it("cada poderoso del santuario 1 enseña el suyo al quedar vinculado (T22): su opción de «Rastrear»", async () => {
    const { PODEROSOS } = await import("@modules/sanctuary-one/data/poderosos");
    for (const p of PODEROSOS) expect(hechizoQueEnsena(p.id)?.santuario, p.id).toBe(1);
    expect(new Set(PODEROSOS.map((p) => hechizoQueEnsena(p.id)!.id)).size).toBe(PODEROSOS.length);
    expect(hechizoQueEnsena("orcas")?.id).toBe("rastrear:eco");
    expect(hechizoQueEnsena("morsa")?.id).toBe("rastrear:bigotes");
  });
});

describe("lo que hace cada hechizo (T31, D10: «los hechizos deben tener efecto»)", () => {
  /** Cada hechizo y cada opción suya, como hechizos. */
  const TODOS = async () => {
    const { variante } = await import("../domain/grimorio");
    return HECHIZOS.flatMap((h) => [h, ...(h.opciones ?? []).map((o) => variante(h, o))]);
  };
  it("todos (y cada opción) tienen un efecto en el mundo y uno en el duelo", async () => {
    for (const h of await TODOS()) {
      expect(h.mundo, h.id).toBeDefined();
      expect(h.duelo, h.id).toBeDefined();
    }
  });
  it("los que duran, duran de 10 s a 1 min; los multiplicadores de su cuerpo, moderados", async () => {
    for (const h of await TODOS()) {
      const m = h.mundo!;
      if (m.tipo === "revelar" || m.tipo === "rumbo" || m.tipo === "cuerpo") {
        expect(m.segundos, h.id).toBeGreaterThanOrEqual(10);
        expect(m.segundos, h.id).toBeLessThanOrEqual(60);
      }
      if (m.tipo === "cuerpo") for (const k of [m.paso ?? 1, m.nado ?? 1]) expect(k, h.id).toBeLessThanOrEqual(2);
    }
  });
  it("los elementales: un hechizo con cuatro opciones, sin un maestro fijo (D1: los enseña cualquiera que los sepa)", () => {
    expect(ELEMENTAL.opciones!.map((o) => o.id)).toEqual(["fuego", "agua", "aire", "tierra"]);
    for (const o of ELEMENTAL.opciones!) expect(o.ensena).toBeUndefined();
  });
});

describe("el grimorio magnate: todos los hechizos que existen (D35)", () => {
  it("volar es un hechizo del catálogo, con su efecto de despegar y aterrizar", async () => {
    const { VOLAR } = await import("./hechizos");
    expect(HECHIZOS).toContain(VOLAR);
    expect(VOLAR.mundo).toEqual({ tipo: "volar" });
    expect(VOLAR.inspiracion).toMatch(/levitación/);
  });

  it("todo hechizo que exporta el catálogo, suelto o en lista, está en HECHIZOS (uno nuevo entra solo)", async () => {
    const mod = (await import("./hechizos")) as Record<string, unknown>;
    const esHechizo = (v: unknown): v is { id: string } => !!v && typeof v === "object" && typeof (v as { id?: unknown }).id === "string" && "coste" in (v as object);
    const ids = new Set(HECHIZOS.map((h) => h.id));
    let vistos = 0;
    for (const [k, v] of Object.entries(mod)) {
      for (const h of Array.isArray(v) ? v : [v]) {
        if (!esHechizo(h)) continue;
        vistos++;
        expect(ids.has(h.id), `${k}: ${h.id}`).toBe(true);
      }
    }
    expect(vistos).toBeGreaterThanOrEqual(HECHIZOS.length);
  });

  it("los de los 17 insectos encargados, los 6 poderosos y los cuatro elementales están todos (hechizos u opciones)", async () => {
    const { ENCARGADOS } = await import("@modules/aerial-sanctuary/data/encargados");
    const { PODEROSOS } = await import("@modules/sanctuary-one/data/poderosos");
    const { ELEMENTOS, ELEMENTALES } = await import("../domain/elementales");
    const { Grimorio } = await import("../domain/grimorio");
    const g = new Grimorio(HECHIZOS);
    for (const e of ENCARGADOS) expect(g.def(e.hechizo.id), e.id).toBe(e.hechizo);
    for (const p of PODEROSOS) expect(hechizoQueEnsena(p.id), p.id).toBeDefined();
    for (const e of ELEMENTOS) expect(g.def(ELEMENTALES[e].hechizo)?.mundo, e).toEqual({ tipo: "elemental", elemento: e });
  });

  // (the wars' are of another kind, with a catalogue of their own: macrocosmos/data/hechizos.ts)
  it("ningún hechizo se define fuera del catálogo (src/modules/magia/data/hechizos.ts)", async () => {
    type Fs = { readdirSync(d: string): string[]; readFileSync(p: string, e: string): string; statSync(p: string): { isDirectory(): boolean } };
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { readdirSync, readFileSync, statSync } = (await import("node:fs")) as Fs;
    const join = (...p: string[]) => p.join("/");
    const cwd = (globalThis as unknown as { process: { cwd(): string } }).process.cwd();
    const fuera: string[] = [];
    const recorre = (dir: string): void => {
      for (const n of readdirSync(dir)) {
        const p = join(dir, n);
        if (statSync(p).isDirectory()) recorre(p);
        else if (/\.ts$/.test(n) && !/\.test\.ts$/.test(n) && !/(magia|macrocosmos)\/data\/hechizos\.ts$/.test(p)) {
          const t = readFileSync(p, "utf8");
          if (/:\s*(readonly\s+)?Hechizo(\[\])?\s*=|as\s+Hechizo\b|satisfies\s+Hechizo\b/.test(t)) fuera.push(p);
        }
      }
    };
    recorre(join(cwd, "src"));
    expect(fuera).toEqual([]);
  });

  it("T44, T54 (D49): la forma humana de los maestros (D7) es el «Cambio de forma», un hechizo del catálogo, del santuario 3; la saben los maestros y la abeja hechicera", async () => {
    const { CAMBIO_DE_FORMA, FORMA_HUMANA } = await import("./hechizos");
    expect(HECHIZOS).toContain(CAMBIO_DE_FORMA);
    expect(FORMA_HUMANA).toBe(CAMBIO_DE_FORMA);
    expect(CAMBIO_DE_FORMA.id).toBe("cambio-de-forma");
    expect(CAMBIO_DE_FORMA.nombre).toBe("Cambio de forma");
    expect(CAMBIO_DE_FORMA.santuario).toBe(3);
    expect(CAMBIO_DE_FORMA.duracionS).toBe(1.5);
  });

  it("T54 (D49): Volar, Talla, Cambio de forma (y desde T105 la Luz; D10, la Ecovisión) son los hechizos de estado (sin límite de tiempo); los demás, de un momento", () => {
    expect(HECHIZOS.filter((h) => h.estado).map((h) => h.id)).toEqual(["talla", "volar", "cambio-de-forma", "luz", "ecovision"]);
    // T117 (D155): Abismo, pasivo (aprendido, siempre activo).
    expect(HECHIZOS.filter((h) => h.pasivo).map((h) => h.id)).toEqual(["abismo"]);
  });

  it("el grimorio magnate los tiene todos (14 hoy, de los 30 de antes; T82: más «Nutrir»; T105: «Abismo» y «Luz»; D10: «Ecovisión»), enteros: con todas sus opciones", async () => {
    const { Grimorio } = await import("../domain/grimorio");
    const g = new Grimorio(HECHIZOS);
    g.magnate = true;
    expect(g.conocidos).toEqual([...HECHIZOS]);
    expect(HECHIZOS.length).toBe(14);
    for (const h of HECHIZOS) expect(g.opcionesConocidas(h.id), h.id).toEqual(h.opciones ?? []);
  });
});

describe("T56 (D53): el mínimo de hechizos: los que compartían base, fundidos en uno con su selector", () => {
  it("de 30 a 10: Rastrear (10 opciones), Impulso (6), Cuidar (4) y Elemental (4); los 24 de antes, opciones con su id de antes", () => {
    // D81: más las de los 14 maestros del santuario 1 (4 en Rastrear, 5 en Impulso, 5 en Cuidar), sin id de antes.
    // T72 (D86) y T75 (D94): y las de los 14 maestros del santuario 2 (3 en Rastrear, 2 en Impulso, 9 en Cuidar).
    // 2026-12-26: y las de los maestros de la fauna de la sabana y del polo (10, 7 y 5; modules/maestros/data).
    expect(RASTREAR.opciones).toHaveLength(10 + 4 + 3 + 10 + 2 + 3);
    expect(IMPULSO.opciones).toHaveLength(6 + 5 + 2 + 7 + 1 + 3);
    expect(CUIDAR.opciones).toHaveLength(4 + 5 + 9 + 5 + 3 + 4);
    expect([...RASTREAR.opciones!, ...IMPULSO.opciones!, ...CUIDAR.opciones!].filter((o) => !o.antes)).toHaveLength(14 + 14 + 22 + 6 + 10);
    expect(ELEMENTAL.opciones).toHaveLength(4);
    expect(Object.keys(FUNDIDOS)).toHaveLength(24);
    // T82: «Nutrir» es nuevo (no era uno de los 30).
    expect(HECHIZOS.length - 4 + Object.keys(FUNDIDOS).length - 4).toBe(30); // sin Nutrir (T82), Abismo ni Luz (T105) ni la Ecovisión (D10)
    expect(FUNDIDOS["eco-de-orca"]).toBe("rastrear:eco");
    expect(FUNDIDOS["bigotes-de-morsa"]).toBe("rastrear:bigotes");
    expect(FUNDIDOS.fuego).toBe("elemental:fuego");
  });

  it("cada opción comparte la base de su hechizo: el mismo tipo de efecto en el mundo; su nombre corto cabe en el selector y dice qué hace", () => {
    for (const h of HECHIZOS) {
      for (const o of h.opciones ?? []) {
        expect(o.mundo?.tipo, `${h.id}:${o.id}`).toBe(h.mundo?.tipo);
        expect(o.corto.length, o.id).toBeLessThanOrEqual(9);
        expect(o.nota?.length ?? 0, o.id).toBeGreaterThan(1);
      }
      expect(new Set((h.opciones ?? []).map((o) => o.id)).size).toBe(h.opciones?.length ?? 0);
    }
    // Rastrear: el filtro (integrantes, animales, todos) y el alcance de cada uno.
    expect(RASTREAR.opciones!.find((o) => o.id === "bigotes")?.nota).toBe("animales\u00a0· 30\u00a0m");
    expect(RASTREAR.opciones!.find((o) => o.id === "canto")?.nota).toBe("integrantes\u00a0· 2\u00a0km");
  });

  it("una partida con los 30 ids de antes carga con los 10 de ahora", async () => {
    const { Grimorio } = await import("../domain/grimorio");
    const viejos = ["talla", "volar", "forma-humana", ...Object.keys(FUNDIDOS), "aire-de-las-cumbres", "rumbo-de-la-danza", "seis-manos"];
    expect(viejos).toHaveLength(30);
    const g = Grimorio.restore({ conocidos: viejos }, HECHIZOS);
    expect(g.conocidos).toEqual(HECHIZOS.filter((h) => !["nutrir", "abismo", "luz", "ecovision"].includes(h.id)));
    // Las de antes; las nuevas de los maestros del 1 (D81) no estaban.
    for (const h of HECHIZOS) expect(g.opcionesConocidas(h.id), h.id).toEqual((h.opciones ?? []).filter((o) => o.antes));
  });
});

describe("T105 (D137): Abismo y Luz, para salir nadando al fondo", () => {
  it("son del catálogo, de estado, del santuario 2, ficción; contrarrestan los peligros reales del fondo", async () => {
    const { ABISMO, LUZ } = await import("./hechizos");
    const { peligrosDelAgua } = await import("../domain/abismo");
    expect(HECHIZOS).toContain(ABISMO);
    expect(HECHIZOS).toContain(LUZ);
    // T117 (D155): Abismo es pasivo (respirar el agua y aguantar la presión, para siempre una vez aprendido, gratis);
    // la Luz, activa (de estado: se enciende y se apaga).
    expect(ABISMO.pasivo).toBe(true);
    expect(ABISMO.estado).toBeUndefined();
    expect(ABISMO.coste).toBe(0);
    expect(ABISMO.enfriamientoS).toBe(0);
    expect(LUZ.estado).toBe(true);
    for (const h of [ABISMO, LUZ]) {
      expect(h.santuario).toBe(2);
      expect(h.realidad).toBe("ficcion");
    }
    expect(ABISMO.mundo).toEqual({ tipo: "abismo" });
    // D10 (2026-12-15): de sus ojos, con los focos del submarino (×1, 60 m).
    expect(LUZ.mundo).toEqual({ tipo: "luz", radioM: 60, intensidad: 1 });
    const ids = new Set(HECHIZOS.map((h) => h.id));
    for (const p of peligrosDelAgua({ profM: 7434, aguaC: -0.05 })) expect(ids.has(p.hechizo), p.id).toBe(true);
    expect(ABISMO.efecto).toMatch(/744 bar/);
  });
});

describe("D10 (Berón 2026-12-15 00:19): la Luz de los ojos y la Ecovisión", () => {
  it("la Ecovisión es del grimorio del santuario 2: de estado, ficción, con la ecolocalización real como inspiración", async () => {
    const { ECOVISION } = await import("./hechizos");
    expect(HECHIZOS).toContain(ECOVISION);
    expect(ECOVISION.santuario).toBe(2);
    expect(ECOVISION.estado).toBe(true);
    expect(ECOVISION.realidad).toBe("ficcion");
    expect(ECOVISION.mundo).toEqual({ tipo: "eco", alcanceM: 150, intensidad: 1 });
    expect(ECOVISION.inspiracion).toMatch(/cachalote/);
    expect(ECOVISION.inspiracion).toMatch(/delfín/);
    expect(ECOVISION.efecto).toMatch(/fondo y los animales/);
  });

  it("la Luz sale de sus ojos", async () => {
    const { LUZ } = await import("./hechizos");
    expect(LUZ.efecto).toMatch(/ojos/);
    expect(LUZ.efecto).toMatch(/submarino/);
  });
});
