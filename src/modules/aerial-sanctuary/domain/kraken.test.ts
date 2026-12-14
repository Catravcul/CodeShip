import { describe, expect, it } from "vitest";
import { MARGEN_KRAKEN, bajoKraken, bolasKraken, cruzaKraken, esquivaKraken, ANACONDA_JUEGO, ARMADURA_KRAKEN, BRAZOS_KRAKEN, BRAZO_PULPO_REAL, CABEZA_KRAKEN, FORMA_KRAKEN, LEYENDA_KRAKEN, MENTE_PULPO, NAVE_KRAKEN, PIEZAS_BRAZO, TALLA_KRAKEN, VEL_KRAKEN, alturasKraken, caminar, chorroKraken, distanciaAlKraken, distanciaElipsoide, escalaKraken, krakenEnNave, placasArmadura, salidaCangrejo, tallaKraken, tramoKraken, velKraken, type Elipsoide, type KrakenEnNave } from "./kraken";

// D146 (T110): the ship of the 2 is a sphere of 3 075 m.
const E = { x: 0, y: 0, z: 0, r: 3075 };
const d3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** Points over an ellipsoid's skin. */
const piel = (e: Elipsoide) => {
  const out: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i <= 12; i++)
    for (let j = 0; j < 24; j++) {
      const b = -1 + (2 * i) / 12;
      const a = (j / 24) * 2 * Math.PI;
      const c = Math.sqrt(1 - b * b);
      const l = [Math.cos(a) * c * e.semi[0], b * e.semi[1], Math.sin(a) * c * e.semi[2]];
      out.push({ x: e.c.x + e.ejes[0].x * l[0]! + e.ejes[1].x * l[1]! + e.ejes[2].x * l[2]!, y: e.c.y + e.ejes[0].y * l[0]! + e.ejes[1].y * l[1]! + e.ejes[2].y * l[2]!, z: e.c.z + e.ejes[0].z * l[0]! + e.ejes[1].z * l[1]! + e.ejes[2].z * l[2]! });
    }
  return out;
};
/** Every arm piece, sampled, with its radius. */
const trozos = (K: KrakenEnNave) =>
  K.brazos.flatMap((b) =>
    b.slice(0, -1).flatMap((p, i) => [0, 0.5].map((f) => ({ p: { x: p.x + (b[i + 1]!.x - p.x) * f, y: p.y + (b[i + 1]!.y - p.y) * f, z: p.z + (b[i + 1]!.z - p.z) * f }, r: K.grosor[i]! / 2 }))),
  );

describe("D150 (T115): el kraken es un pulpo gigante de cabeza enorme (su intelecto) y muchos brazos", () => {
  it("más brazos que el pulpo maestro (ocho): catorce", () => {
    expect(BRAZOS_KRAKEN).toBeGreaterThan(8);
    expect(BRAZOS_KRAKEN).toBe(14);
  });
  it("su cabeza (el manto), el doble que la de un pulpo real para sus brazos", () => {
    expect(BRAZO_PULPO_REAL).toBeCloseTo(3, 6);
    expect(CABEZA_KRAKEN).toBe(2);
    expect(TALLA_KRAKEN.brazo.largo / TALLA_KRAKEN.manto.largo).toBeCloseTo(BRAZO_PULPO_REAL / 2, 9);
    // The head dominates: the mantle is wider than any arm is thick many times over, and its eyes are huge.
    expect(TALLA_KRAKEN.manto.ancho).toBeGreaterThan(6 * TALLA_KRAKEN.brazo.grosor);
    expect(TALLA_KRAKEN.ojo).toBeGreaterThan(TALLA_KRAKEN.brazo.grosor * 0.9);
  });
  it("lo real del pulpo, citado: ~500 millones de neuronas, dos tercios en los brazos; aprende mirando; usa herramientas", () => {
    expect(MENTE_PULPO.neuronas).toBe(5e8);
    expect(MENTE_PULPO.enBrazos).toBeCloseTo(2 / 3, 9);
    expect(MENTE_PULPO.cerebro).toMatch(/esófago/);
    expect(MENTE_PULPO.source).toMatch(/Hochner/);
    expect(MENTE_PULPO.source).toMatch(/Fiorito/);
    expect(MENTE_PULPO.source).toMatch(/Finn/);
    expect(MENTE_PULPO.label).toBe("real");
    // The legend stays as its story.
    expect(LEYENDA_KRAKEN.source).toMatch(/Pontoppidan/);
    expect(LEYENDA_KRAKEN.label).toBe("ficcion");
  });
});

describe("D134: su tamaño, con la misma medida de referencia que la anaconda del 1", () => {
  it("la anaconda en juego mide ~3,6 km y ~160 m de grueso", () => {
    expect(ANACONDA_JUEGO.largo).toBeGreaterThan(3500);
    expect(ANACONDA_JUEGO.largo).toBeLessThan(3650);
    expect(ANACONDA_JUEGO.grosor).toBeGreaterThan(150);
    expect(ANACONDA_JUEGO.grosor).toBeLessThan(170);
  });
  it("manto, cabeza y brazo, tan largos como ella; el brazo en su raíz, tan grueso como ella", () => {
    const T = TALLA_KRAKEN;
    expect(T.manto.largo + T.cabeza.largo + T.brazo.largo).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(T.total).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(T.brazo.grosor).toBeCloseTo(ANACONDA_JUEGO.grosor, 6);
    expect(T.manto.largo).toBeGreaterThan(1200);
  });
  it("la regla sigue a la referencia: si la anaconda creciera, el kraken también", () => {
    const T = tallaKraken({ largo: 4000, grosor: 200 });
    expect(T.total).toBe(4000);
    expect(T.brazo.grosor).toBe(200);
    expect(T.manto.largo + T.cabeza.largo + T.brazo.largo).toBeCloseTo(4000, 6);
  });
  it("su escala (m por L, el largo del manto) da sus medidas desde su forma", () => {
    const S = escalaKraken();
    expect(S * (1 + FORMA_KRAKEN.cabeza.largo + FORMA_KRAKEN.brazo)).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(S * FORMA_KRAKEN.grosor).toBeCloseTo(ANACONDA_JUEGO.grosor, 6);
  });
});

describe("T115: agarrado a la cúpula de la nave del 2 (3 075 m) sin atravesar nada, se mueva como se mueva", () => {
  for (const yaw of [0, 0.7, 2.1, 4])
    for (const t of [0, 3.5, 7, 41, 66]) {
      const K = krakenEnNave(E, yaw, t, 1);
      it(`yaw ${yaw}, t ${t}: catorce brazos de ${PIEZAS_BRAZO} piezas de su largo; todo dentro, por encima de los planetas, lejos del eje y de la compuerta`, () => {
        expect(K.brazos).toHaveLength(BRAZOS_KRAKEN);
        const l = TALLA_KRAKEN.brazo.largo / PIEZAS_BRAZO;
        for (const b of K.brazos) {
          expect(b).toHaveLength(PIEZAS_BRAZO + 1);
          for (let i = 0; i + 1 < b.length; i++) expect(d3(b[i]!, b[i + 1]!)).toBeCloseTo(l, 3);
        }
        const cosas = [...trozos(K), ...[K.manto, K.cabeza].flatMap((e) => piel(e).map((p) => ({ p, r: 0 })))];
        const techo = { x: 0, y: E.r, z: 0 };
        for (const { p, r } of cosas) {
          expect(d3(p, E) + r).toBeLessThan(E.r - 5);
          expect(p.y - r).toBeGreaterThan(NAVE_KRAKEN.suelo);
          expect(Math.hypot(p.x, p.z) - r).toBeGreaterThan(NAVE_KRAKEN.eje);
          expect(d3(p, techo) - r).toBeGreaterThan(300);
        }
      });
      it(`yaw ${yaw}, t ${t}: la salida del cangrejo (143 m) sube por el eje libre de él`, () => {
        const camino = salidaCangrejo(E, yaw, { x: 0, y: -2900, z: 0 }, { x: 0, y: E.r - 40, z: 0 });
        for (let j = 1; j < camino.length; j++)
          for (let f = 0; f <= 1; f += 0.02) {
            const a = camino[j - 1]!;
            const b = camino[j]!;
            const p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f };
            expect(distanciaAlKraken(p, K), `${j} ${f}`).toBeGreaterThan(143 / 2 + 5);
          }
      });
    }
  it("sus brazos van por la pared (se agarra a ella) y sus puntas se alzan al enroscarse", () => {
    const K = krakenEnNave(E, 0);
    for (const b of K.brazos) {
      expect(d3(b[4]!, E)).toBeGreaterThan(E.r - NAVE_KRAKEN.pared - TALLA_KRAKEN.brazo.grosor);
      const tip = b[b.length - 1]!;
      expect(d3(tip, E)).toBeLessThan(E.r - NAVE_KRAKEN.pared);
    }
  });
  it("su cabeza y su manto, abombados hacia dentro, con los ojos delante; el manto más alto que su boca", () => {
    const K = krakenEnNave(E, 1);
    const A = alturasKraken(E.r);
    expect(A.mantoY).toBeGreaterThan(A.bocaY);
    expect(A.bocaY).toBeGreaterThan(NAVE_KRAKEN.suelo);
    expect(K.manto.c.y).toBeCloseTo(A.mantoY, 6);
    // Its eyes, out of the head's skin a little, nearer the middle than the head's own middle.
    for (const o of K.ojos) {
      expect(Math.abs(distanciaElipsoide(o, K.cabeza))).toBeLessThan(K.ojoR * 1.5);
      expect(d3(o, E)).toBeLessThan(d3(K.cabeza.c, E));
    }
  });
  it("se mueve como un pulpo: sus brazos ondulan y exploran con el tiempo; quieto (vivo 0), no", () => {
    const a = krakenEnNave(E, 0, 0, 1);
    const b = krakenEnNave(E, 0, 5, 1);
    const tips = (K: KrakenEnNave) => K.brazos.map((x) => x[x.length - 1]!);
    expect(Math.max(...tips(a).map((p, i) => d3(p, tips(b)[i]!)))).toBeGreaterThan(30);
    const c = krakenEnNave(E, 0, 0, 0);
    const d = krakenEnNave(E, 0, 50, 0);
    for (let i = 0; i < BRAZOS_KRAKEN; i++) expect(d3(tips(c)[i]!, tips(d)[i]!)).toBeLessThan(1e-6);
  });
  it("girar todo alrededor del eje no cambia lo que alcanza (los brazos van a las mismas alturas)", () => {
    const a = krakenEnNave(E, 0, 3);
    const b = krakenEnNave(E, 1.3, 3);
    for (let k = 0; k < BRAZOS_KRAKEN; k++)
      for (let i = 0; i < a.brazos[k]!.length; i++) {
        expect(b.brazos[k]![i]!.y).toBeCloseTo(a.brazos[k]![i]!.y, 6);
        expect(d3(b.brazos[k]![i]!, E)).toBeCloseTo(d3(a.brazos[k]![i]!, E), 6);
      }
  });
  it("una cadena puesta a lo largo de una línea: cada pieza de su largo y sus nudos sobre la línea", () => {
    const j = caminar([{ x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, { x: 10, y: 10, z: 0 }], 4, 4);
    expect(j.map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100])).toEqual([[0, 0], [4, 0], [8, 0], [10, 3.46], [10, 7.46]]);
  });
});

describe("T115: su guardia, de pulpo", () => {
  it("guarda mientras crece un cangrejo; le deja pasar al salir; si no, ronda de día y acecha de noche", () => {
    expect(tramoKraken(3, true).que).toBe("guarda");
    expect(tramoKraken(12, false, true).que).toBe("deja-pasar");
    expect(tramoKraken(12, false).que).toBe("ronda");
    expect(tramoKraken(23, false).que).toBe("acecha");
    expect(tramoKraken(2, false).que).toBe("acecha");
    expect(tramoKraken(12, false).vivo).toBeGreaterThan(tramoKraken(2, false).vivo);
  });
  it("repta despacio y a ratos se impulsa con un chorro del sifón", () => {
    expect(velKraken(10)).toBe(VEL_KRAKEN);
    expect(chorroKraken(10)).toBe(false);
    expect(chorroKraken(3)).toBe(true);
    expect(velKraken(3)).toBeGreaterThan(VEL_KRAKEN * 2);
  });
});

describe("D151 (T115): la fase 2, su armadura de placas, preparada y apagada", () => {
  it("apagada: no se dibuja", () => {
    expect(ARMADURA_KRAKEN.activa).toBe(false);
  });
  it("sus placas, sobre la piel del manto (por su cara de dentro) y dentro de la nave", () => {
    const K = krakenEnNave(E, 0.5);
    const P = placasArmadura(K);
    expect(P).toHaveLength(ARMADURA_KRAKEN.filas * ARMADURA_KRAKEN.porFila);
    for (const p of P) {
      expect(Math.abs(distanciaElipsoide(p.c, K.manto))).toBeLessThan(5);
      expect(d3(p.c, E)).toBeLessThan(d3(K.manto.c, E) + 5);
      expect(d3(p.c, E) + p.semi[2]).toBeLessThan(E.r);
    }
  });
});

describe("T120 (D158): su cuerpo es sólido para la fauna, los maestros y ella", () => {
  const K = krakenEnNave(E, Math.PI / 2, 37, 1);
  it("sus bolas lo cubren entero (la fauna se queda fuera de ellas): cada trozo de brazo, su cabeza y su manto", () => {
    const B = bolasKraken(K);
    const dentroDeAlguna = (p: { x: number; y: number; z: number }, r = 0) => B.some((b) => d3(p, b) + r <= b.r + 1e-6);
    for (const t of trozos(K)) expect(dentroDeAlguna(t.p, t.r)).toBe(true);
    for (const p of [...piel(K.manto), ...piel(K.cabeza)]) expect(dentroDeAlguna(p)).toBe(true);
    // Fuera de todas, fuera de él.
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let n = 0; n < 3000; n++) {
      const p = { x: (rnd() * 2 - 1) * 3000, y: 800 + rnd() * 2275, z: (rnd() * 2 - 1) * 3000 };
      if (!B.some((b) => d3(p, b) < b.r)) expect(distanciaAlKraken(p, K)).toBeGreaterThan(0);
    }
  });
  it("todo él queda por encima de bajoKraken", () => {
    const y = bajoKraken(K);
    expect(y).toBeGreaterThan(NAVE_KRAKEN.suelo - 200);
    for (const t of trozos(K)) expect(t.p.y - t.r).toBeGreaterThanOrEqual(y - 1e-6);
  });
  it("las rutas lo rodean: de punta a punta de la cúpula, ningún tramo a menos del margen de él, con los mismos extremos", () => {
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const punto = () => {
      for (;;) {
        const p = { x: (rnd() * 2 - 1) * 3000, y: 900 + rnd() * 2100, z: (rnd() * 2 - 1) * 3000 };
        if (Math.hypot(p.x, p.y, p.z) < E.r - 100 && distanciaAlKraken(p, K) > 2 * MARGEN_KRAKEN) return p;
      }
    };
    let cruzaban = 0;
    for (let n = 0; n < 300; n++) {
      const a = punto();
      const b = punto();
      if (cruzaKraken(a, b, K, MARGEN_KRAKEN)) cruzaban++;
      const w = esquivaKraken([a, b], E, K);
      expect(w[0]).toEqual(a);
      expect(w[w.length - 1]).toEqual(b);
      for (let i = 1; i < w.length; i++) expect(cruzaKraken(w[i - 1]!, w[i]!, K, MARGEN_KRAKEN * 0.99), `${n}: ${JSON.stringify(w)}`).toBe(false);
      for (const p of w) expect(Math.hypot(p.x, p.y, p.z)).toBeLessThan(E.r);
    }
    // Sí había rutas que lo atravesaban (las de Berón).
    expect(cruzaban).toBeGreaterThan(0);
  });
  it("una ruta que no lo toca queda igual", () => {
    const w = [{ x: 0, y: -500, z: 0 }, { x: 800, y: 200, z: -300 }];
    expect(esquivaKraken(w, E, K)).toEqual(w);
  });
});

describe("D1: no se atraviesa al kraken volando", () => {
  it("un punto dentro de una de sus bolas sale a su piel (más el margen); uno fuera, igual", async () => {
    const { fueraDeBolas } = await import("./kraken");
    const bolas = [{ x: 0, y: 0, z: 0, r: 10 }];
    const q = fueraDeBolas({ x: 3, y: 0, z: 4 }, bolas, 1);
    expect(Math.hypot(q.x, q.y, q.z)).toBeCloseTo(11);
    expect(q.x / q.z).toBeCloseTo(3 / 4);
    expect(fueraDeBolas({ x: 20, y: 0, z: 0 }, bolas)).toEqual({ x: 20, y: 0, z: 0 });
    expect(fueraDeBolas({ x: 0, y: 0, z: 0 }, bolas, 1).y).toBeCloseTo(11);
  });
});
