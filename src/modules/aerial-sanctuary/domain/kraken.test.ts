import { describe, expect, it } from "vitest";
import { ANACONDA_JUEGO, BRAZOS_KRAKEN, CONTORNO_LOMO, FORMA_KRAKEN, LEYENDA_KRAKEN, NAVE_KRAKEN, PIEZAS_BRAZO, alturasKraken, TALLA_KRAKEN, caminar, distanciaAlKraken, escalaKraken, krakenEnNave, salidaCangrejo, tallaKraken, tramoKraken } from "./kraken";

const E = { x: 0, y: 0, z: 0, r: 1025 };
// D146 (T110): the ship ×3; the kraken, the same, under its top.
const E3 = { x: 0, y: 0, z: 0, r: 3075 };
const d3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

describe("D133 (T103): el kraken es el de la leyenda (Pontoppidan 1755), no un calamar ni un pulpo", () => {
  it("su leyenda, citada: el lomo de milla y media de contorno, los brazos como mástiles, ficción", () => {
    expect(CONTORNO_LOMO).toBeCloseTo(2414, 0);
    expect(LEYENDA_KRAKEN.brazos).toMatch(/mástiles/);
    expect(LEYENDA_KRAKEN.source).toMatch(/Pontoppidan/);
    expect(LEYENDA_KRAKEN.label).toBe("ficcion");
  });
});

describe("D134 (T103): su tamaño, con la misma medida de referencia que la anaconda del 1", () => {
  it("la anaconda en juego mide ~3,6 km y ~160 m de grueso", () => {
    expect(ANACONDA_JUEGO.largo).toBeGreaterThan(3500);
    expect(ANACONDA_JUEGO.largo).toBeLessThan(3650);
    expect(ANACONDA_JUEGO.grosor).toBeGreaterThan(150);
    expect(ANACONDA_JUEGO.grosor).toBeLessThan(170);
  });
  it("lomo y brazo, tan largos como ella; el brazo en su raíz y el lomo, tan gruesos como ella; el lomo, el óvalo de Pontoppidan", () => {
    const T = TALLA_KRAKEN;
    expect(T.lomo.largo + T.brazo.largo).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(T.brazo.grosor).toBeCloseTo(ANACONDA_JUEGO.grosor, 6);
    expect(T.lomo.alto).toBeCloseTo(ANACONDA_JUEGO.grosor, 6);
    expect(T.contorno).toBeCloseTo(CONTORNO_LOMO, 0);
    expect(T.lomo.largo).toBeGreaterThan(1000);
    expect(T.lomo.ancho / T.lomo.largo).toBeCloseTo(0.4, 9);
  });
  it("la regla sigue a la referencia: si la anaconda creciera, el kraken también", () => {
    const T = tallaKraken({ largo: 4000, grosor: 200 });
    expect(T.total).toBe(4000);
    expect(T.brazo.grosor).toBe(200);
  });
  it("su escala (m por L, el largo del lomo) da sus medidas desde su forma", () => {
    const S = escalaKraken();
    expect(S * (1 + FORMA_KRAKEN.brazo)).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(S * FORMA_KRAKEN.grosor).toBeCloseTo(ANACONDA_JUEGO.grosor, 6);
  });
});

describe("T103: dónde vive en la nave del 2 (esfera de 1 025 m) sin atravesar nada", () => {
  for (const yaw of [0, 0.7, 2.1, 4]) {
    const K = krakenEnNave(E, yaw);
    it(`yaw ${yaw}: diez brazos de veinticuatro piezas, cada pieza de su largo, de la raíz a la pared`, () => {
      expect(K.brazos).toHaveLength(BRAZOS_KRAKEN);
      const l = (FORMA_KRAKEN.brazo * escalaKraken()) / PIEZAS_BRAZO;
      for (const b of K.brazos) {
        expect(b).toHaveLength(PIEZAS_BRAZO + 1);
        for (let i = 0; i + 1 < b.length; i++) expect(d3(b[i]!, b[i + 1]!)).toBeCloseTo(l, 3);
      }
    });
    it(`yaw ${yaw}: todo dentro de la esfera y por encima de la franja del ecuador (pisos, Sol, planetas, compuertas)`, () => {
      for (const b of K.brazos)
        for (let i = 0; i + 1 < b.length; i++)
          for (const f of [0, 0.5, 1]) {
            const p = { x: b[i]!.x + (b[i + 1]!.x - b[i]!.x) * f, y: b[i]!.y + (b[i + 1]!.y - b[i]!.y) * f, z: b[i]!.z + (b[i + 1]!.z - b[i]!.z) * f };
            const r = K.grosor[i]! / 2;
            expect(d3(p, E) + r).toBeLessThan(E.r - 5);
            expect(p.y - r).toBeGreaterThan(60);
          }
      // Its back, inside, under the hatch, with room over it.
      const s = K.semi;
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * 2 * Math.PI;
        for (const [ex, ey] of [[1, 0], [0.7, 0.7], [0.3, 0.95]] as const) {
          const p = { x: Math.cos(a) * s.x * ex, y: K.lomo.y + s.y * ey, z: Math.sin(a) * s.z * ex };
          expect(d3(p, E)).toBeLessThan(E.r - 10);
        }
      }
      expect(K.lomo.y + s.y).toBeLessThan(E.r - 180);
    });
    it(`yaw ${yaw}: la salida del cangrejo (143 m) pasa libre entre dos brazos, sobre el lomo, a la compuerta`, () => {
      const camino = salidaCangrejo(E, yaw, { x: 0, y: -832, z: 0 }, { x: 0, y: E.r - 40, z: 0 });
      for (let j = 1; j < camino.length; j++)
        for (let f = 0; f <= 1; f += 0.02) {
          const a = camino[j - 1]!;
          const b = camino[j]!;
          const p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f };
          expect(distanciaAlKraken(p, K), `${j} ${f}`).toBeGreaterThan(143 / 2 + 5);
          if (j < camino.length - 1) expect(d3(p, E)).toBeLessThan(E.r - 143 / 2 + 35);
        }
    });
  }
  it("girar todo alrededor del eje no cambia lo que alcanza (los brazos van a las mismas alturas)", () => {
    const a = krakenEnNave(E, 0);
    const b = krakenEnNave(E, 1.3);
    for (let k = 0; k < BRAZOS_KRAKEN; k++)
      for (let i = 0; i < a.brazos[k]!.length; i++) {
        expect(b.brazos[k]![i]!.y).toBeCloseTo(a.brazos[k]![i]!.y, 6);
        expect(d3(b.brazos[k]![i]!, E)).toBeCloseTo(d3(a.brazos[k]![i]!, E), 6);
      }
  });
  it("sus brazos llegan a la pared y bajan por ella (en la nave de 1 025 m y en la de ×3, D146)", () => {
    expect(alturasKraken(1025)).toEqual({ lomoY: 740, paredY: 500, fondoY: 130 });
    for (const S of [E, E3]) {
      const K = krakenEnNave(S, 0);
      for (const b of K.brazos) {
        const tip = b[b.length - 1]!;
        expect(d3(tip, S)).toBeGreaterThan(S.r - NAVE_KRAKEN.pared - 100);
        expect(d3(tip, S)).toBeLessThan(S.r);
        expect(tip.y).toBeLessThan(alturasKraken(S.r).paredY);
      }
    }
  });
  it("una cadena puesta a lo largo de una línea: cada pieza de su largo y sus nudos sobre la línea", () => {
    const j = caminar([{ x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, { x: 10, y: 10, z: 0 }], 4, 4);
    expect(j.map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100])).toEqual([[0, 0], [4, 0], [8, 0], [10, 3.46], [10, 7.46]]);
  });
});

describe("T103: su guardia", () => {
  it("guarda mientras crece un cangrejo; le deja pasar al salir; si no, ronda de día y acecha de noche", () => {
    expect(tramoKraken(3, true).que).toBe("guarda");
    expect(tramoKraken(12, false, true).que).toBe("deja-pasar");
    expect(tramoKraken(12, false).que).toBe("ronda");
    expect(tramoKraken(23, false).que).toBe("acecha");
    expect(tramoKraken(2, false).que).toBe("acecha");
  });
});
