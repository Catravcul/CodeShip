import { describe, expect, it } from "vitest";
import { ECONOMIA, SERVICIOS } from "../data/economia";
import { edificio } from "../data/ejercito";
import { HORARIO } from "../data/horario";
import { ANILLOS, PARTIDA, RADIO } from "../data/partida";
import { AVENIDA, INCENDIO, TERMINAL, VEHICULOS } from "../data/turismo";
import { Rival } from "./rival";
import { OBRAS, Partida, esNucleo, radioDe, solidezDe, type EdificioGuerra } from "./partida";
import { rutaA, subidos } from "./visitas";

const una = (santuario = "sabana") => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario, ia: false })), conJefes: false, nacidos: true });
const el = (p: Partida, tipo: string): EdificioGuerra => p.edificios.find((e) => e.bando === 0 && e.tipo === tipo)!;
/** Steps of a tenth until it happens (s). */
function hasta(p: Partida, f: () => boolean, s = 120): number {
  for (let i = 0; i < s * 10; i++) {
    if (f()) return i / 10;
    p.avanza(0.1);
  }
  return Infinity;
}
/** A building of side 0 falls. */
function cae(p: Partida, e: EdificioGuerra): void {
  (p as unknown as { gasta(e: EdificioGuerra, f: number): void }).gasta(e, 1e9);
}
const conTodo = (p: Partida, tipo: string): EdificioGuerra => {
  const b = p.bandos[0]!;
  b.grado = 2;
  Object.assign(b.recursos, { energia: 5000, materiaTecnica: 5000, biomasa: 5000, alimentos: 5000, conocimiento: 500 });
  b.dinero = 1e5;
  expect(p.construir(b, tipo).ok).toBe(true);
  const e = p.edificios.filter((x) => x.bando === 0 && x.tipo === tipo).at(-1)!;
  e.obra = 1;
  e.solidez = solidezDe(e);
  expect(p.contratar(b, e.id).ok).toBe(true);
  return e;
};

describe("la Terminal de Vuelo, el edificio 11 (Berón 2027-01-02)", () => {
  it("está en pie y atendida desde el principio, junto al Edificio maestro, en todos los santuarios; no es un núcleo", () => {
    for (const s of ["sabana", "polo-dragon", "reino", "fondo", "oasis"]) {
      const p = una(s);
      const t = el(p, TERMINAL.edificio);
      expect(t.obra, s).toBe(1);
      expect(p.atiende(t)).toBe(true);
      expect(Math.hypot(t.x - p.bandos[0]!.x, t.z - p.bandos[0]!.z)).toBeCloseTo(ANILLOS[0][1]);
      expect(esNucleo(t.tipo)).toBe(false);
    }
    expect(OBRAS).toContain(TERMINAL.edificio);
  });

  it("los turistas llegan en vuelos, pasan la revisión y el transporte de las Residencias los reparte", () => {
    const p = una();
    const t = p.turismo[0]!;
    const b = p.bandos[0]!;
    p.avanza(0.1);
    expect(t.vuelo?.trae).toBe(TERMINAL.vuelo.plazas);
    hasta(p, () => t.enTerminal > 0);
    expect(p.cuentas(b).visitas).toBe(0);
    // Nobody gets on before being looked over.
    expect(t.esperan).toBe(0);
    const bus = t.vehiculos.find((v) => v.tipo === "bus")!;
    hasta(p, () => subidos(bus) > 0);
    expect(subidos(bus)).toBeLessThanOrEqual(VEHICULOS.bus.plazas);
    expect(hasta(p, () => p.cuentas(b).visitas > 0)).toBeLessThan(30);
    // All their places taken in the end, no more come, and the bus is home.
    hasta(p, () => p.cuentas(b).visitas === p.plazasVisita(b, el(p, "residencias")) + p.plazasVisita(b, el(p, "principal")));
    p.avanza(30);
    expect([t.vuelo, t.enCamino, bus.fase]).toEqual([undefined, 0, "casa"]);
  });

  it("al hospital los lleva su ambulancia, y a los demás edificios, no", () => {
    const p = una();
    const h = conTodo(p, "hospital");
    const t = p.turismo[0]!;
    const quienes = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      p.avanza(0.1);
      for (const v of t.vehiculos) for (const x of v.lleva) quienes.add(`${v.tipo}|${p.blanco(x.a)!.e!.tipo === "hospital"}`);
    }
    expect([...quienes].sort()).toEqual(["ambulancia|true", "bus|false"]);
    expect(h.visitas).toBe(p.plazasVisita(p.bandos[0]!, h));
  });

  it("nunca viene ni se queda más gente de la que cabe", () => {
    const p = una();
    const b = p.bandos[0]!;
    for (const k of ["gimnasio", "biblioteca", "residencias"]) conTodo(p, k);
    for (let i = 0; i < 1200; i++) {
      p.avanza(0.1);
      const plazas = p.edificios.filter((e) => e.bando === 0).reduce((s, e) => s + p.plazasVisita(b, e), 0);
      expect(p.cuentas(b).visitas + p.turismo[0]!.enCamino).toBeLessThanOrEqual(plazas);
    }
    for (const e of p.edificios) if (e.bando === 0 && SERVICIOS[e.tipo]) expect(e.visitas, e.tipo).toBe(p.plazasVisita(b, e));
  });

  it("ampliada, trae a más en cada vuelo", () => {
    const p = una();
    for (const k of ["gimnasio", "biblioteca", "convivencia", "residencias"]) conTodo(p, k);
    el(p, TERMINAL.edificio).paso = 3;
    p.avanza(0.1);
    expect(p.turismo[0]!.vuelo!.trae).toBe(TERMINAL.vuelo.plazas * 2);
  });

  it("sin nadie dentro no llegan vuelos; si atacan, los que iban de camino se ponen a salvo y vuelven después", () => {
    const p = una();
    const b = p.bandos[0]!;
    p.sacar(b, el(p, TERMINAL.edificio).id, 9);
    p.avanza(30);
    expect([p.turismo[0]!.enCamino, p.cuentas(b).visitas]).toEqual([0, 0]);
    const q = una();
    const t = q.turismo[0]!;
    hasta(q, () => t.vehiculos.some((v) => subidos(v) > 0));
    el(q, "taller").calma = 0;
    q.avanza(0.2);
    expect(t.enCamino).toBe(0);
    q.avanza(ECONOMIA.calmaS - 1);
    expect(t.vehiculos.every((v) => v.fase === "casa")).toBe(true);
    expect(hasta(q, () => q.cuentas(q.bandos[0]!).visitas > 0)).toBeLessThan(60);
  });

  it("si cae, la partida sigue, pero nada llega de fuera (gente ni compras) hasta volver a levantarla", () => {
    const p = una();
    const b = p.bandos[0]!;
    b.dinero = 1e5;
    cae(p, el(p, TERMINAL.edificio));
    expect(b.fuera).toBe(false);
    p.avanza(ECONOMIA.calmaS + 20);
    expect(p.cuentas(b).visitas).toBe(0);
    p.sacar(b, el(p, "taller").id, 9);
    expect(p.contratar(b, el(p, "taller").id)).toEqual({ ok: false, motivo: "terminal" });
    Object.assign(b.recursos, { energia: 0, materiaTecnica: 0 });
    expect(p.puedeConstruir(b, TERMINAL.edificio).ok).toBe(false);
    // With what is its own it is raised again.
    Object.assign(b.recursos, edificio(TERMINAL.edificio)!.coste);
    expect(p.construir(b, TERMINAL.edificio).ok).toBe(true);
    hasta(p, () => el(p, TERMINAL.edificio).obra >= 1);
    expect(p.contratar(b, el(p, "taller").id).ok).toBe(true);
  });

  it("el rival la vuelve a levantar lo primero, y la mantiene atendida", () => {
    const p = una();
    const b = p.bandos[0]!;
    cae(p, el(p, TERMINAL.edificio));
    Object.assign(b.recursos, { energia: 400, materiaTecnica: 400, biomasa: 400 });
    new Rival(p, b).piensa();
    expect(el(p, TERMINAL.edificio)).toBeDefined();
    expect(p.edificios.filter((e) => e.bando === 0 && e.obra < 1)).toHaveLength(1);
  });
});

describe("lo que encontró el revisor", () => {
  /** A building of that kind by a key place, attended. */
  const enClave = (p: Partida, tipo: string): EdificioGuerra => {
    const e = conTodo(p, tipo);
    const q = p.terreno.puntos[0]!;
    Object.assign(e, p.terreno.pisable(q.x + 37, q.z));
    return e;
  };
  it("un hospital en un punto clave tiene su ambulancia, y los vehículos paran ante los edificios de fuera sin meterse en ellos", () => {
    const p = una();
    const suyos = [enClave(p, "hospital"), enClave(p, "gimnasio")];
    Object.assign(suyos[1]!, { z: suyos[1]!.z + 40 });
    for (let i = 0; i < 2500; i++) {
      p.avanza(0.1);
      for (const v of p.turismo[0]!.vehiculos) for (const e of suyos) expect(Math.hypot(v.x - e.x, v.z - e.z)).toBeGreaterThan(radioDe(e.tipo) + 1);
    }
    for (const e of suyos) expect(e.visitas, e.tipo).toBeGreaterThan(0);
  });
  it("sin Residencias no viene nadie a quien no se pueda llevar", () => {
    const p = una();
    cae(p, el(p, "residencias"));
    p.avanza(60);
    expect(p.turismo[0]!.enCamino).toBe(0);
  });
  it("si atacan con la nave a medio bajar, vuelve a subir desde donde estaba", () => {
    const p = una();
    p.avanza(1);
    const { t } = p.turismo[0]!.vuelo!;
    el(p, "taller").calma = 0;
    p.avanza(0.1);
    const sube = TERMINAL.bajaS + TERMINAL.tierraS;
    expect(((p.turismo[0]!.vuelo!.t - sube) / TERMINAL.subeS)).toBeCloseTo(1 - t / TERMINAL.bajaS, 1);
  });
  it("el rival sin con qué levantarla ahorra para ella: no gasta en otra cosa", () => {
    const p = una();
    const b = p.bandos[0]!;
    cae(p, el(p, TERMINAL.edificio));
    Object.assign(b.recursos, { energia: 150, materiaTecnica: 60, biomasa: 400, conocimiento: 0 });
    b.dinero = 0;
    const otros = p.edificios.map((e) => e.id);
    const r = new Rival(p, b);
    const nuevos = () => p.edificios.filter((e) => e.bando === 0 && !otros.includes(e.id));
    while (p.tiempo < 90 && !nuevos().length) (r.piensa(), p.avanza(0.5));
    expect([nuevos().map((e) => e.tipo), b.investigadas]).toEqual([[TERMINAL.edificio], []]);
  });
});

describe("el rival, sin Terminal ni Taller", () => {
  it("levanta antes el Taller, que le da con qué levantarla", () => {
    const p = una();
    const b = p.bandos[0]!;
    for (const k of [TERMINAL.edificio, "taller"]) cae(p, el(p, k));
    Object.assign(b.recursos, { energia: 300, materiaTecnica: 0, biomasa: 100, conocimiento: 0 });
    b.dinero = 0;
    const r = new Rival(p, b);
    while (p.tiempo < 300 && !p.terminal(b)) (r.piensa(), p.avanza(0.5));
    expect(p.terminal(b)).toBeDefined();
  });
});

describe("el camión de bomberos, de Gestión hídrica", () => {
  const quema = (p: Partida, e: EdificioGuerra): void => {
    (p as unknown as { gasta(e: EdificioGuerra, f: number): void }).gasta(e, e.solidez * 0.8);
  };
  const camion = (p: Partida) => p.turismo[0]!.vehiculos.find((v) => v.tipo === "bomberos");

  it("un edificio que arde queda a media solidez; y el camión vuelve a casa", () => {
    const p = una();
    expect(camion(p)).toBeUndefined();
    conTodo(p, "depuradora");
    const e = conTodo(p, "biblioteca");
    p.avanza(0.1);
    quema(p, e);
    expect(p.arde(e)).toBe(true);
    // Not while it is being struck.
    p.avanza(1);
    expect(camion(p)!.fase).toBe("casa");
    expect(hasta(p, () => !!camion(p)!.fuego?.echa)).toBeLessThan(60);
    expect(Math.hypot(camion(p)!.x - e.x, camion(p)!.z - e.z)).toBeLessThan(40);
    const antes = e.solidez;
    p.avanza(1);
    expect(e.solidez - antes).toBeGreaterThanOrEqual(INCENDIO.apagaS * 0.99);
    expect(hasta(p, () => !p.arde(e))).toBeLessThan(60);
    expect(hasta(p, () => camion(p)!.fase === "casa")).toBeLessThan(60);
    expect(camion(p)!.fuego).toBeUndefined();
  });

  it("uno endurecido se apaga en lo mismo", () => {
    const p = una();
    conTodo(p, "depuradora");
    const e = conTodo(p, "biblioteca");
    e.dureza = 5;
    e.solidez = solidezDe(e);
    p.avanza(0.1);
    quema(p, e);
    hasta(p, () => !!camion(p)!.fuego?.echa);
    expect(hasta(p, () => !p.arde(e))).toBeLessThan(60);
  });

  it("el rival mete a alguien en Gestión hídrica mientras algo suyo arde, y su camión sale", () => {
    const p = una();
    conTodo(p, "depuradora").contratados = 0;
    const e = conTodo(p, "biblioteca");
    const r = new Rival(p, p.bandos[0]!);
    p.avanza(0.1);
    quema(p, e);
    // (Nothing to mend it by hand with.)
    expect(hasta(p, () => {
      Object.assign(p.bandos[0]!.recursos, { energia: 0, materiaTecnica: 0, biomasa: 0 });
      r.piensa();
      return !!camion(p)?.fuego;
    })).toBeLessThan(60);
  });

  it("mientras golpean el santuario no sale, y sin nadie en Gestión hídrica tampoco", () => {
    const p = una();
    const d = conTodo(p, "depuradora");
    const e = conTodo(p, "biblioteca");
    p.avanza(0.1);
    quema(p, e);
    for (let i = 0; i < 300; i++) {
      el(p, "principal").calma = 0;
      p.avanza(0.1);
      expect(camion(p)!.fase).toBe("casa");
    }
    d.contratados = 0;
    expect(p.atiende(d)).toBe(false);
    for (let i = 0; i < 200; i++) {
      p.avanza(0.1);
      expect(camion(p)!.fase).toBe("casa");
    }
  });
});

describe("los vehículos", () => {
  it("van por la avenida, entre los dos anillos de solares, sin atravesar ningún edificio de la base", () => {
    const p = una();
    for (const k of ["gimnasio", "biblioteca", "residencias", "campos", "hospital"]) conTodo(p, k);
    const suyos = p.edificios.filter((e) => e.bando === 0);
    for (let i = 0; i < 1500; i++) {
      p.avanza(0.1);
      for (const v of p.turismo[0]!.vehiculos) if (v.fase !== "casa")
        for (const e of suyos) expect(Math.hypot(v.x - e.x, v.z - e.z), `${v.tipo} en ${e.tipo}`).toBeGreaterThan(radioDe(e.tipo) + 1.8);
    }
    for (const r of Object.values(AVENIDA)) {
      expect(r - ANILLOS[0][1]).toBeGreaterThan(RADIO.apoyo + 2);
      expect(ANILLOS[1][1] - r).toBeGreaterThan(RADIO.defensa + 2);
    }
  });

  it("a un edificio de un punto clave salen por un hueco entre los solares, y vuelven", () => {
    const p = una();
    const { terreno: t } = p;
    const c = p.bandos[0]!;
    const q = t.puntos[0]!;
    const de = { x: c.x + AVENIDA.ida, z: c.z };
    const a = t.pisable(q.x + 37, q.z);
    for (const via of [rutaA(t, c, de, a), rutaA(t, c, a, de)]) {
      const fin = via.at(-1)!;
      const meta = via[0] && Math.hypot(via.at(-1)!.x - a.x, via.at(-1)!.z - a.z) < 1 ? a : de;
      expect(Math.hypot(fin.x - meta.x, fin.z - meta.z)).toBeLessThan(AVENIDA.ida - AVENIDA.vuelta + 0.5);
      for (let i = 1; i < via.length; i++) for (let k = 0; k <= 8; k++) {
        const [x, z] = [via[i - 1]!.x + ((via[i]!.x - via[i - 1]!.x) * k) / 8, via[i - 1]!.z + ((via[i]!.z - via[i - 1]!.z) * k) / 8];
        for (let s = 0; s < PARTIDA.inicio.edificios.length + 12 && s < 17; s++) {
          const solar = p.solar(c, s);
          expect(Math.hypot(x - solar.x, z - solar.z)).toBeGreaterThan(RADIO.apoyo + 1);
        }
      }
    }
  });
});
