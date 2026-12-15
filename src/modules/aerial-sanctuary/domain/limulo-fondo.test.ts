import { describe, expect, it } from "vitest";
import { CICLO_LIMULO_S, ETOGRAMA_LIMULO_FONDO, RECORRIDO_LIMULO, limuloEn } from "./limulo-fondo";

/**
 * D9 (T128): el cangrejo herradura adulto del fondo de la fosa tiene conductas, como los demás animales: ara el
 * sedimento buscando comida, come triturando con las patas, se entierra y descansa medio enterrado, y, para volver
 * (466 m en una cuenca de 280 m de ancho: no cabe dar la vuelta andando), nada boca arriba por encima de las paredes.
 */
const L = RECORRIDO_LIMULO.largo;
const pasos = (n: number, f: (t: number) => void): void => {
  for (let i = 0; i < n; i++) f((i / n) * CICLO_LIMULO_S);
};

describe("D9: las conductas del cangrejo herradura adulto del fondo", () => {
  it("su etograma: cada acto con su nombre, su gesto y su fuente; los reales, con una fuente de verdad", () => {
    const ids = ETOGRAMA_LIMULO_FONDO.map((a) => a.id);
    for (const id of ["arar", "comer", "enterrarse", "enterrado", "desenterrarse", "nadar", "enderezarse"]) expect(ids).toContain(id);
    for (const a of ETOGRAMA_LIMULO_FONDO) {
      expect(a.s, a.id).toBeGreaterThan(0);
      expect(a.que.length, a.id).toBeGreaterThan(30);
      expect(a.fuente.source.length, a.id).toBeGreaterThan(10);
      if (a.fuente.reality === "real") expect(a.fuente.source, a.id).toMatch(/Wikipedia|\d{4}/);
    }
    expect(CICLO_LIMULO_S).toBeCloseTo(ETOGRAMA_LIMULO_FONDO.reduce((s, a) => s + a.s, 0));
  });

  it("cada acto, a su tiempo y con su gesto: anda arando, para a comer, se entierra, descansa, sale y nada", () => {
    const vistos = new Set<string>();
    pasos(2000, (t) => {
      const e = limuloEn(t);
      vistos.add(e.acto);
      if (e.acto === "comer") expect(e.gesto).toBe("comer");
      if (e.acto === "arar" || e.acto === "nadar") expect(e.gesto).toBe("andar");
    });
    expect(vistos).toEqual(new Set(ETOGRAMA_LIMULO_FONDO.map((a) => a.id)));
  });

  it("solo se mueve arando o nadando; arando avanza despacio y de frente (≤ 0,1 largos por segundo)", () => {
    const dt = 0.05;
    pasos(3000, (t) => {
      const a = limuloEn(t);
      const b = limuloEn(t + dt);
      if (a.acto !== b.acto) return;
      const d = Math.hypot(b.x - a.x, b.z - a.z);
      if (a.acto === "arar") {
        expect(d / dt).toBeLessThanOrEqual(0.1 * L);
        // De frente: lo que avanza va hacia donde mira.
        if (d > 1e-6) expect(((b.x - a.x) * Math.sin(a.rumbo) + (b.z - a.z) * Math.cos(a.rumbo)) / d).toBeGreaterThan(0.95);
      } else if (a.acto !== "nadar") expect(d).toBeLessThan(1e-9);
      // Sin saltos de rumbo ni de sitio.
      expect(Math.abs(b.rumbo - a.rumbo)).toBeLessThan(0.05);
      expect(Math.abs(b.alto - a.alto)).toBeLessThan(10 * dt + 1e-9);
    });
  });

  it("se entierra poco a poco, descansa medio enterrado y sale; en el fondo, hundido nada más que enterrándose", () => {
    let maxEnt = 0;
    pasos(3000, (t) => {
      const e = limuloEn(t);
      if (e.acto === "arar" || e.acto === "comer") expect(e.hundido).toBeCloseTo(RECORRIDO_LIMULO.hundidoAndando);
      if (e.acto === "enterrado") maxEnt = Math.max(maxEnt, e.hundido);
      expect(e.hundido).toBeLessThanOrEqual(RECORRIDO_LIMULO.hundidoMax + 1e-9);
    });
    expect(maxEnt).toBeCloseTo(RECORRIDO_LIMULO.hundidoMax);
  });

  it("nadando sube por encima de las paredes, se pone boca arriba y vuelve al sitio de partida mirando igual", () => {
    let alto = 0;
    let boca = 0;
    pasos(4000, (t) => {
      const e = limuloEn(t);
      if (e.acto !== "nadar") expect(e.alto).toBe(0);
      alto = Math.max(alto, e.alto);
      boca = Math.max(boca, e.vuelta);
    });
    expect(alto).toBeCloseTo(RECORRIDO_LIMULO.altoNado);
    expect(boca).toBeCloseTo(Math.PI);
    const ini = limuloEn(0);
    const fin = limuloEn(CICLO_LIMULO_S - 1e-6);
    expect(Math.hypot(fin.x - ini.x, fin.z - ini.z)).toBeLessThan(0.5);
    const d = fin.rumbo - ini.rumbo;
    expect(Math.abs(Math.atan2(Math.sin(d), Math.cos(d)))).toBeLessThan(0.05);
  });

  it("se posa boca arriba y se endereza con el telson, en el sitio, poco a poco hasta quedar del derecho", () => {
    const nadar = ETOGRAMA_LIMULO_FONDO.find((a) => a.id === "nadar")!;
    const end = ETOGRAMA_LIMULO_FONDO.find((a) => a.id === "enderezarse")!;
    expect(end.fuente.reality).toBe("real");
    expect(end.fuente.source).toMatch(/telson/i);
    const t0 = ETOGRAMA_LIMULO_FONDO.slice(0, ETOGRAMA_LIMULO_FONDO.indexOf(end)).reduce((s, a) => s + a.s, 0);
    // Al acabar de nadar ya está en el fondo, boca arriba.
    const posado = limuloEn(t0 - 1e-6);
    expect(posado.acto).toBe("nadar");
    expect(posado.alto).toBeCloseTo(0);
    expect(posado.vuelta).toBeCloseTo(Math.PI, 2);
    expect(nadar.s).toBeGreaterThan(0);
    let antes = Math.PI + 1e-9;
    const ini = limuloEn(t0 + 1e-6);
    for (let i = 0; i <= 50; i++) {
      const e = limuloEn(t0 + (end.s * i) / 50.0001);
      expect(e.acto).toBe("enderezarse");
      expect(e.alto).toBe(0);
      expect(e.vuelta).toBeLessThanOrEqual(antes);
      expect(Math.hypot(e.x - ini.x, e.z - ini.z)).toBeLessThan(1e-9);
      antes = e.vuelta;
    }
    expect(limuloEn(t0 + end.s - 1e-6).vuelta).toBeLessThan(0.01);
  });

  it("J1 (D170, «un cubo gigante sobre la compuerta»): en el fondo, nada de él sobre la compuerta, la cabeza a ≥ 80 m y la cola al pie de la pared del oeste", () => {
    pasos(3000, (t) => {
      const e = limuloEn(t);
      if (e.alto > 0) return;
      const cx = e.x + 0.5 * L * Math.sin(e.rumbo);
      const cz = e.z + 0.5 * L * Math.cos(e.rumbo);
      expect(Math.hypot(cx, cz)).toBeGreaterThanOrEqual(80);
      // Its body (the carapace, 0,62 L wide) never reaches over the hatch (r 11 m, at 0,0): from its axis, more than half
      // its width and the hatch's radius.
      const ux = Math.sin(e.rumbo);
      const uz = Math.cos(e.rumbo);
      const along = Math.max(-0.5 * L, Math.min(0.5 * L, -e.x * ux - e.z * uz));
      const d = Math.hypot(e.x + along * ux, e.z + along * uz);
      expect(d).toBeGreaterThan(0.31 * L + 11);
      // La cola, como mucho al pie de la pared del oeste (la cuenca acaba en x = −420; la pared sube despacio).
      expect(e.x - 0.5 * L * Math.sin(e.rumbo)).toBeGreaterThan(-620);
      // Contra la pared exterior, en su primera terraza (J1).
      expect(Math.abs(e.z)).toBeLessThan(200);
    });
  });
});
