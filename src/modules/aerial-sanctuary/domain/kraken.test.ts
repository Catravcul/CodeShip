import { describe, expect, it } from "vitest";
import { MARGEN_KRAKEN, ESTELA_KRAKEN, aprendizDelKraken, largoEnRonda, bolasKraken, cruzaKraken, esquivaKraken, ANACONDA_JUEGO, ARMADURA_KRAKEN, BRAZOS_KRAKEN, BRAZO_PULPO_REAL, CABEZA_KRAKEN, CORAZONES_KRAKEN, CORONA, D164, FORMA_KRAKEN, KRAKEN_T115, LEYENDA_KRAKEN, MENTE_PULPO, MUSCULO_KRAKEN, NERVIOS_KRAKEN, PIEZAS_BRAZO, TALLA_KRAKEN, VEL_KRAKEN, anguloBrazo, avanceKraken, caminar, chorroKraken, distanciaAlKraken, distanciaElipsoide, enRonda, escalaKraken, krakenEnRonda, miradaKraken, placasArmadura, radioKraken, CHORRO_KRAKEN, MODOS_KRAKEN, PULSO_KRAKEN, modoKraken, pulsoKraken, rondaCerrada, recibeEnRonda, VOLTERETA_KRAKEN, relojPulso, volteretaKraken, tallaKraken, tramoKraken, velKraken, type Elipsoide, type KrakenEnNave } from "./kraken";

// D146 (T110): the ship of the 2 is a sphere of 3 075 m. A round for the tests: a wavy loop round the axis, off it.
const E = { x: 0, y: 0, z: 0, r: 3075 };
const R = rondaCerrada(
  Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * 2 * Math.PI;
    return { x: 2000 * Math.cos(a), y: 700 * Math.sin(3 * a), z: 2000 * Math.sin(a) };
  }),
  E,
);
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

describe("D150 (T115), D164: el kraken es un pulpo gigante de cabeza enorme (su intelecto), muchos brazos y sin boca", () => {
  it("más brazos que el pulpo maestro (ocho): catorce", () => {
    expect(BRAZOS_KRAKEN).toBeGreaterThan(8);
    expect(BRAZOS_KRAKEN).toBe(14);
  });
  it("D164: brazos el doble de anchos y 1,6 veces más largos que los de T115 para su cuerpo; su cabeza, aún mayor que la de un pulpo real para sus brazos", () => {
    expect(D164).toEqual({ ancho: 2, largo: 1.6 });
    expect(BRAZO_PULPO_REAL).toBeCloseTo(3, 6);
    expect(KRAKEN_T115.brazo).toBeCloseTo(1.5, 9);
    const T = TALLA_KRAKEN;
    expect(T.brazo.largo / T.manto.largo).toBeCloseTo(1.6 * 1.5, 9);
    const mlT115 = ANACONDA_JUEGO.largo / (1 + 0.3 + 1.5);
    expect(T.brazo.grosor / T.manto.largo).toBeCloseTo((2 * ANACONDA_JUEGO.grosor) / mlT115, 9);
    expect(CABEZA_KRAKEN).toBeGreaterThan(1);
    expect(T.ojo).toBeGreaterThan(T.brazo.grosor * 0.4);
  });
  it("D164: sin boca ni pico; los brazos, todo alrededor y sin hueco, cubren la base de la cabeza hasta su borde", () => {
    expect(FORMA_KRAKEN.boca).toBe(false);
    expect(CORONA.libre).toBe(0);
    expect(CORONA.cerrada).toBe(true);
    // Evenly round: each the same angle from the next, all the way round.
    for (let k = 0; k < BRAZOS_KRAKEN; k++) expect(anguloBrazo((k + 1) % BRAZOS_KRAKEN) - anguloBrazo(k) + (k === BRAZOS_KRAKEN - 1 ? 2 * Math.PI : 0)).toBeCloseTo((2 * Math.PI) / BRAZOS_KRAKEN, 9);
    // Side by side with no gap (their widths cover the ring) and out to the head's rim.
    expect(BRAZOS_KRAKEN * FORMA_KRAKEN.grosor).toBeGreaterThan(2 * Math.PI * CORONA.raiz);
    expect(CORONA.raiz + FORMA_KRAKEN.grosor / 2).toBeCloseTo(FORMA_KRAKEN.cabeza.ancho / 2, 9);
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
  it("D165: cerebros en los brazos (cordón con un ganglio por ventosa), tres corazones en el manto y ninguno en los brazos, músculo de tres fibras; cada dato real con su fuente", () => {
    expect(NERVIOS_KRAKEN.cordon.reality).toBe("real");
    expect(NERVIOS_KRAKEN.cordon.value).toMatch(/ganglio sobre cada ventosa/);
    expect(NERVIOS_KRAKEN.cordon.source).toMatch(/Hochner/);
    expect(NERVIOS_KRAKEN.enBrazos.value).toBeCloseTo(2 / 3, 9);
    expect(NERVIOS_KRAKEN.gangliosPorBrazo.value).toBe(2 * PIEZAS_BRAZO);
    expect(CORAZONES_KRAKEN.branquiales.value).toBe(2);
    expect(CORAZONES_KRAKEN.sistemico.value).toBe(1);
    expect(CORAZONES_KRAKEN.enBrazos.value).toBe(0);
    for (const f of [CORAZONES_KRAKEN.branquiales, CORAZONES_KRAKEN.sistemico, CORAZONES_KRAKEN.latidosMin]) expect([f.reality, f.source]).toEqual(["real", expect.stringMatching(/Wells/)]);
    expect(MUSCULO_KRAKEN.fibras.value).toEqual(["longitudinales", "transversales", "oblicuas"]);
    expect(MUSCULO_KRAKEN.hidrostato.source).toMatch(/Kier/);
    // What is ours, labelled so.
    for (const f of [NERVIOS_KRAKEN.brillan, CORAZONES_KRAKEN.brillan, MUSCULO_KRAKEN.marcado]) expect(f.reality).toBe("ficcion");
  });
});

describe("D134: su tamaño, con la misma medida de referencia que la anaconda del 1", () => {
  it("la anaconda en juego mide ~3,6 km y ~160 m de grueso", () => {
    expect(ANACONDA_JUEGO.largo).toBeGreaterThan(3500);
    expect(ANACONDA_JUEGO.largo).toBeLessThan(3650);
    expect(ANACONDA_JUEGO.grosor).toBeGreaterThan(150);
    expect(ANACONDA_JUEGO.grosor).toBeLessThan(170);
  });
  it("manto, cabeza y brazo, tan largos como ella (D164: se reescala entero)", () => {
    const T = TALLA_KRAKEN;
    expect(T.manto.largo + T.cabeza.largo + T.brazo.largo).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(T.total).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(T.manto.largo).toBeGreaterThan(900);
  });
  it("la regla sigue a la referencia: si la anaconda creciera, el kraken también", () => {
    const T = tallaKraken({ largo: 4000, grosor: 200 });
    expect(T.total).toBe(4000);
    expect(T.brazo.grosor / T.manto.largo).toBeCloseTo(TALLA_KRAKEN.brazo.grosor / TALLA_KRAKEN.manto.largo * (200 / ANACONDA_JUEGO.grosor) * (ANACONDA_JUEGO.largo / 4000), 9);
    expect(T.manto.largo + T.cabeza.largo + T.brazo.largo).toBeCloseTo(4000, 6);
  });
  it("su escala (m por L, el largo del manto) da sus medidas desde su forma", () => {
    const S = escalaKraken();
    expect(S * (1 + FORMA_KRAKEN.cabeza.largo + FORMA_KRAKEN.brazo)).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(S * FORMA_KRAKEN.grosor).toBeCloseTo(TALLA_KRAKEN.brazo.grosor, 6);
  });
});

describe("D166: nada su ronda con el manto por delante y los brazos detrás", () => {
  const muestras = (K: KrakenEnNave) => [...trozos(K), ...[K.manto, K.cabeza].flatMap((e) => piel(e).map((p) => ({ p, r: 0 })))];
  /** How far a point is from the round's line. */
  const alLinea = (p: { x: number; y: number; z: number }) => Math.min(...R.p.map((q) => d3(p, q)));
  it("la ronda: cerrada, cada punto a su paso, con su marco (rumbo, dorso hacia fuera, de lado) en ángulo recto", () => {
    expect(R.largo).toBeGreaterThan(12000);
    for (let i = 0; i < R.p.length; i++) {
      expect(d3(R.p[i]!, R.p[(i + 1) % R.p.length]!)).toBeCloseTo(R.paso, 0);
      const [t, a, b] = [R.t[i]!, R.a[i]!, R.b[i]!];
      expect(Math.abs(t.x * a.x + t.y * a.y + t.z * a.z)).toBeLessThan(1e-6);
      expect(Math.abs(t.x * b.x + t.y * b.y + t.z * b.z)).toBeLessThan(1e-6);
      // Its back away from the ship's middle.
      expect(a.x * R.p[i]!.x + a.y * R.p[i]!.y + a.z * R.p[i]!.z).toBeGreaterThan(0);
    }
    expect(d3(enRonda(R, 0).p, enRonda(R, R.largo).p)).toBeLessThan(1e-6);
  });
  for (const s of [0, 3000, 7777, 12000])
    for (const t of [0, 5, 41]) {
      const K = krakenEnRonda(R, s, t, 1);
      it(`s ${s}, t ${t}: catorce brazos de ${PIEZAS_BRAZO} piezas de su largo; todo él dentro de su radio alrededor de la ronda`, () => {
        expect(K.brazos).toHaveLength(BRAZOS_KRAKEN);
        const l = TALLA_KRAKEN.brazo.largo / PIEZAS_BRAZO;
        for (const b of K.brazos) {
          expect(b).toHaveLength(PIEZAS_BRAZO + 1);
          for (let i = 0; i + 1 < b.length; i++) expect(d3(b[i]!, b[i + 1]!)).toBeCloseTo(l, 3);
        }
        const rad = radioKraken();
        for (const { p, r } of muestras(K)) expect(alLinea(p) + r).toBeLessThan(rad + 25);
      });
    }
  it("el manto delante, la cabeza detrás y los brazos detrás de la cabeza, desde su corona (por su ronda)", () => {
    const s0 = 5000;
    const K = krakenEnRonda(R, s0, 0, 1);
    /** How far behind `s0` along its round a point is (m, by arc). */
    const sDe = (p: { x: number; y: number; z: number }) => R.p.reduce((best, q, i) => (d3(p, q) < d3(p, R.p[best]!) ? i : best), 0) * R.paso;
    const detras = (p: { x: number; y: number; z: number }) => (((s0 - sDe(p)) % R.largo) + R.largo) % R.largo;
    expect(detras(K.manto.c)).toBeLessThan(detras(K.cabeza.c));
    expect(detras(K.cabeza.c)).toBeLessThan(detras(K.corona));
    for (const b of K.brazos) {
      expect(d3(b[0]!, K.corona)).toBeLessThan(TALLA_KRAKEN.cabeza.ancho / 2);
      // Its tip, well behind its crown along the round (by arc).
      expect(detras(b[b.length - 1]!) - detras(K.corona)).toBeGreaterThan(TALLA_KRAKEN.brazo.largo * 0.7);
    }
    // Its suckers face into the bundle.
    for (const [k, b] of K.brazos.entries()) {
      const i = 10;
      const o = K.oral[k]![i]!;
      const g = enRonda(R, sDe(b[i]!));
      expect((g.p.x - b[i]!.x) * o.x + (g.p.y - b[i]!.y) * o.y + (g.p.z - b[i]!.z) * o.z).toBeGreaterThan(-50);
    }
  });
  it("sus ojos, en la piel de la cabeza; sus tres corazones dentro del manto, del lado del vientre", () => {
    const K = krakenEnRonda(R, 2000, 0, 1);
    for (const o of K.ojos) expect(Math.abs(distanciaElipsoide(o, K.cabeza))).toBeLessThan(K.ojoR * 1.5);
    expect(K.corazones.map((c) => c.id)).toEqual(["branquial-izq", "branquial-der", "sistemico"]);
    for (const c of K.corazones) {
      expect(distanciaElipsoide(c.c, K.manto) + c.r).toBeLessThan(0);
      const z = K.manto.ejes[2];
      expect((c.c.x - K.manto.c.x) * z.x + (c.c.y - K.manto.c.y) * z.y + (c.c.z - K.manto.c.z) * z.z).toBeLessThan(0);
    }
  });
  it("se mueve como un pulpo: sus brazos ondulan y exploran con el tiempo; quieto (vivo 0), no; y avanza por su ronda", () => {
    const tips = (K: KrakenEnNave) => K.brazos.map((x) => x[x.length - 1]!);
    const a = krakenEnRonda(R, 1000, 0, 1);
    const b = krakenEnRonda(R, 1000, 5, 1);
    expect(Math.max(...tips(a).map((p, i) => d3(p, tips(b)[i]!)))).toBeGreaterThan(20);
    const c = krakenEnRonda(R, 1000, 0, 0);
    const d = krakenEnRonda(R, 1000, 50, 0);
    for (let i = 0; i < BRAZOS_KRAKEN; i++) expect(d3(tips(c)[i]!, tips(d)[i]!)).toBeLessThan(1e-6);
    expect(d3(krakenEnRonda(R, 1000).manto.c, krakenEnRonda(R, 1000 + avanceKraken(60)).manto.c)).toBeGreaterThan(400);
  });
  it("una cadena puesta a lo largo de una línea: cada pieza de su largo y sus nudos sobre la línea", () => {
    const j = caminar([{ x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, { x: 10, y: 10, z: 0 }], 4, 4);
    expect(j.map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100])).toEqual([[0, 0], [4, 0], [8, 0], [10, 3.46], [10, 7.46]]);
  });
});

describe("T115, D166: su guardia, de pulpo", () => {
  it("guarda la cuna nadando su ronda mientras crece un cangrejo; lo recibe al nacer, quieto junto a él; si no, ronda de día y acecha quieto de noche", () => {
    expect(tramoKraken(3, true)).toMatchObject({ que: "guarda", nada: true });
    // K2: it goes on to the black hole and waits there, day or night, until the newborn is with it.
    expect(tramoKraken(12, false, "va")).toMatchObject({ que: "recibe", nada: true });
    expect(tramoKraken(3, true, "va")).toMatchObject({ que: "recibe", nada: true });
    expect(tramoKraken(12, false, "espera")).toMatchObject({ que: "recibe", nada: false });
    expect(tramoKraken(23, false, "espera").label).toMatch(/[Rr]ecib/);
    expect(tramoKraken(12, false)).toMatchObject({ que: "ronda", nada: true });
    expect(tramoKraken(23, false)).toMatchObject({ que: "acecha", nada: false });
    expect(tramoKraken(2, false).que).toBe("acecha");
    expect(tramoKraken(12, false).vivo).toBeGreaterThan(tramoKraken(2, false).vivo);
    expect(tramoKraken(12, false).label).toMatch(/toda la nave/);
    expect(tramoKraken(12, false).label).toMatch(/manto por delante/);
    expect(tramoKraken(12, false).label).not.toMatch(/de cara|juntos por delante/);
  });
  it("nada a pulsos del sifón y a ratos se impulsa con un chorro más fuerte", () => {
    // Between the strong jets, its speed pulses round VEL_KRAKEN: on average, VEL_KRAKEN.
    // (O10: its rhythm changes over PULSO_KRAKEN.ritmoS: the mean over six of them, whole cycles of both.)
    let m = 0;
    let n = 0;
    for (let t = 0; t < 6 * PULSO_KRAKEN.ritmoS; t += 0.01) {
      if ((t % CHORRO_KRAKEN.cadaS) / CHORRO_KRAKEN.cadaS < CHORRO_KRAKEN.dura) continue;
      m += velKraken(t);
      n++;
    }
    expect(m / n).toBeCloseTo(VEL_KRAKEN, 0);
    const f = CHORRO_KRAKEN.cadaS * CHORRO_KRAKEN.dura;
    expect(velKraken(CHORRO_KRAKEN.cadaS * CHORRO_KRAKEN.dura * 0.5)).toBeGreaterThan(VEL_KRAKEN * 2);
    // It jets while its mantle contracts (and only then).
    for (let t = f; t < f + 2 * PULSO_KRAKEN.periodoS; t += 0.1) expect(chorroKraken(t)).toBe(pulsoKraken(t).expulsa);
  });
});

describe("D151 (T115): la fase 2, su armadura de placas, preparada y apagada", () => {
  it("apagada: no se dibuja", () => {
    expect(ARMADURA_KRAKEN.activa).toBe(false);
  });
  it("sus placas, sobre la piel del manto, por su lomo", () => {
    const K = krakenEnRonda(R, 900);
    const P = placasArmadura(K);
    expect(P).toHaveLength(ARMADURA_KRAKEN.filas * ARMADURA_KRAKEN.porFila);
    const z = K.manto.ejes[2];
    for (const p of P) {
      expect(Math.abs(distanciaElipsoide(p.c, K.manto))).toBeLessThan(5);
      expect((p.c.x - K.manto.c.x) * z.x + (p.c.y - K.manto.c.y) * z.y + (p.c.z - K.manto.c.z) * z.z).toBeGreaterThan(0);
    }
  });
});

describe("T120 (D158): su cuerpo es sólido para la fauna, los maestros y ella", () => {
  const K = krakenEnRonda(R, 4321, 37, 1);
  it("sus bolas lo cubren entero (la fauna se queda fuera de ellas): cada trozo de brazo, su cabeza y su manto", () => {
    const B = bolasKraken(K);
    const dentroDeAlguna = (p: { x: number; y: number; z: number }, r = 0) => B.some((b) => d3(p, b) + r <= b.r + 1e-6);
    for (const t of trozos(K)) expect(dentroDeAlguna(t.p, t.r)).toBe(true);
    for (const p of [...piel(K.manto), ...piel(K.cabeza)]) expect(dentroDeAlguna(p)).toBe(true);
    // Fuera de todas, fuera de él.
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let n = 0; n < 3000; n++) {
      const p = { x: (rnd() * 2 - 1) * 3000, y: (rnd() * 2 - 1) * 3000, z: (rnd() * 2 - 1) * 3000 };
      if (!B.some((b) => d3(p, b) < b.r)) expect(distanciaAlKraken(p, K)).toBeGreaterThan(0);
    }
  });
  it("las rutas lo rodean (D166: esté donde esté): de punta a punta de la nave, ningún tramo a menos del margen de él, con los mismos extremos", () => {
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const punto = () => {
      for (;;) {
        const p = { x: (rnd() * 2 - 1) * 3000, y: (rnd() * 2 - 1) * 3000, z: (rnd() * 2 - 1) * 3000 };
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
  }, 60_000);
  it("una ruta que no lo toca queda igual", () => {
    const w = [{ x: 0, y: -100, z: 0 }, { x: 300, y: 100, z: -300 }];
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

describe("Berón 2026-12-16: se mueve como un pulpo de verdad (antes, D171, nadaba de cara con los brazos juntos delante)", () => {
  const E2 = { x: 0, y: 0, z: 0 };
  // A gentle round (its bends of ~2 km: it jets) and a tight one (bends of a few hundred m: it manoeuvres).
  const R2 = rondaCerrada([{ x: 2000, y: 0, z: 0 }, { x: 0, y: 300, z: 2000 }, { x: -2000, y: 0, z: 0 }, { x: 0, y: -300, z: -2000 }], E2);
  const R3 = rondaCerrada(Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * 2 * Math.PI;
    const r = i % 2 ? 1500 : 2300;
    return { x: r * Math.cos(a), y: 0, z: r * Math.sin(a) };
  }), E2);
  const dotp = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => a.x * b.x + a.y * b.y + a.z * b.z;
  const menos = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
  const ml = TALLA_KRAKEN.manto.largo;
  /** How far behind `s0` along the round `Rx` a point is (m, by arc). */
  const detras = (Rx: typeof R2, s0: number, p: { x: number; y: number; z: number }) => {
    const i = Rx.p.reduce((best, q, j) => (d3(p, q) < d3(p, Rx.p[best]!) ? j : best), 0);
    return (((s0 - i * Rx.paso) % Rx.largo) + Rx.largo) % Rx.largo;
  };
  it("las fuentes reales de cómo se mueve, citadas", () => {
    for (const m of Object.values(MODOS_KRAKEN)) {
      expect(m.reality).toBe("real");
      expect(m.source).toMatch(/\d{4}/);
    }
    expect(MODOS_KRAKEN.chorro.source).toMatch(/Huffard/);
    expect(MODOS_KRAKEN.chorro.source).toMatch(/Anderson/);
    expect(MODOS_KRAKEN.repta.source).toMatch(/Levy|Huffard/);
  });
  it("a chorro: el manto por delante, luego la cabeza y los brazos juntos arrastrados detrás, en estela", () => {
    for (const s of [0, 3000, 7000]) {
      const K = krakenEnRonda(R2, s, 7, 1);
      expect(K.modo).toBe("chorro");
      const r = K.rumbo;
      expect(dotp(menos(K.manto.c, K.cabeza.c), r)).toBeGreaterThan(0);
      expect(dotp(menos(K.cabeza.c, K.corona), r)).toBeGreaterThan(0);
      // Its arms' tips, together, at the end of its body (along its round), near the line: its wake.
      const cola = enRonda(R2, s - largoEnRonda()).p;
      for (const b of K.brazos) {
        const p = b[b.length - 1]!;
        expect(detras(R2, s, p) - detras(R2, s, K.corona)).toBeGreaterThan(TALLA_KRAKEN.brazo.largo * 0.7);
        expect(d3(p, cola)).toBeLessThan(0.45 * ml);
      }
    }
  });
  it("el manto late: se hincha despacio al tomar agua y se contrae deprisa al expulsarla; con cada contracción, un empujón, y luego planea", () => {
    const P = PULSO_KRAKEN.periodoS;
    const t0 = 102 * P; // (between two strong jets)
    let antes = pulsoKraken(t0);
    let toma = 0;
    let expulsa = 0;
    for (let i = 1; i <= 200; i++) {
      const t = t0 + (P * i) / 200;
      const p = pulsoKraken(t);
      if (p.expulsa) {
        expulsa++;
        if (antes.expulsa) expect(p.llena).toBeLessThanOrEqual(antes.llena + 1e-9);
      } else {
        toma++;
        if (!antes.expulsa) expect(p.llena).toBeGreaterThanOrEqual(antes.llena - 1e-9);
      }
      expect(p.llena).toBeGreaterThanOrEqual(0);
      expect(p.llena).toBeLessThanOrEqual(1);
      antes = p;
    }
    expect(expulsa).toBeGreaterThan(0);
    expect(expulsa).toBeLessThan(toma);
    // The push while it contracts, faster than its glide.
    const empuja = Array.from({ length: 50 }, (_, i) => t0 + (P * i) / 50).filter((t) => pulsoKraken(t).expulsa);
    const planea = Array.from({ length: 50 }, (_, i) => t0 + (P * i) / 50).filter((t) => !pulsoKraken(t).expulsa);
    expect(Math.max(...empuja.map(velKraken))).toBeGreaterThan(Math.max(...planea.map(velKraken)));
    // Its mantle swells and shrinks with it, never past its size.
    // (O10: its rhythm changes, so the fullest and emptiest moments of the next few pulses.)
    const ts = Array.from({ length: 600 }, (_, i) => t0 + (3 * P * i) / 600);
    const tLleno = ts.reduce((a, b) => (pulsoKraken(b).llena > pulsoKraken(a).llena ? b : a));
    const tVacio = ts.reduce((a, b) => (pulsoKraken(b).llena < pulsoKraken(a).llena ? b : a));
    const lleno = krakenEnRonda(R2, 1000, tLleno, 1);
    const vacio = krakenEnRonda(R2, 1000, tVacio, 1);
    expect(lleno.llena).toBeGreaterThan(0.9);
    expect(vacio.llena).toBeLessThan(0.1);
    expect(vacio.manto.semi[0]).toBeLessThan(lleno.manto.semi[0] * 0.92);
    expect(lleno.manto.semi[0]).toBeLessThanOrEqual(TALLA_KRAKEN.manto.ancho / 2 + 1e-6);
  });
  it("elige cómo moverse: a chorro deprisa por lo recto, maniobra con el sifón en las curvas cerradas, quieto solo respira", () => {
    expect(modoKraken(1, 5000)).toBe("chorro");
    expect(modoKraken(1, 300)).toBe("sifon");
    expect(modoKraken(0.12, 300)).toBe("quieto");
    expect(modoKraken(0.35, 5000)).toBe("quieto");
    // Still, its mantle only breathes (no jets).
    const q = [0, 1, 2, 3, 4, 5].map((t) => krakenEnRonda(R2, 1000, t, 0.12));
    for (const K of q) expect(K.modo).toBe("quieto");
    const ll = q.map((K) => K.llena);
    expect(Math.max(...ll) - Math.min(...ll)).toBeLessThan(0.5);
  });
  it("en una curva cerrada gira el sifón hacia fuera (el chorro lo empuja hacia dentro) y mira hacia dentro de la curva", () => {
    let vistas = 0;
    for (let s = 0; s < R3.largo; s += 250) {
      const K = krakenEnRonda(R3, s, 7, 1);
      if (K.modo !== "sifon") continue;
      vistas++;
      expect(dotp(K.sifon, K.giro)).toBeLessThan(0);
      const m = miradaKraken(K);
      expect(dotp(m[0], K.giro) + dotp(m[1], K.giro)).toBeGreaterThan(0);
    }
    expect(vistas).toBeGreaterThan(3);
    // Jetting, its siphon points back, along its arms.
    const K = krakenEnRonda(R2, 3000, 7, 1);
    const eje = menos(K.manto.c, K.corona);
    expect(dotp(K.sifon, eje) / Math.hypot(eje.x, eje.y, eje.z)).toBeLessThan(-0.9);
  });
  it("sus ojos miran hacia donde va, por el lado del manto (no se lo tapa), y nunca a la pared de su espalda", () => {
    for (let s = 0; s < R2.largo; s += 500) {
      const K = krakenEnRonda(R2, s, 7, 1);
      for (const [i, m] of miradaKraken(K).entries()) {
        expect(dotp(m, K.rumbo)).toBeGreaterThan(0.6);
        expect(dotp(m, K.dorso)).toBeLessThan(0.4);
        const o = K.ojos[i]!;
        for (let d = K.ojoR * 1.2; d < 3000; d += 25) expect(distanciaElipsoide({ x: o.x + m.x * d, y: o.y + m.y * d, z: o.z + m.z * d }, K.manto), `s ${s} d ${d}`).toBeGreaterThan(0);
      }
    }
  });
  it("se le ve moverse: al menos 25 m/s (su ronda de ~24 km en menos de 20 min)", () => {
    expect(VEL_KRAKEN).toBeGreaterThanOrEqual(25);
    expect(24000 / VEL_KRAKEN / 60).toBeLessThan(20);
  });
});

describe("D172 (T133), K2: el cangrejo herradura, desde que nace, ronda en su estela", () => {
  const largo = 466;
  const ancho = 0.45 * largo;
  it("detrás de él por su ronda: cerca, sin tocarlo nunca (ni con sus ondas), y avanza con él", () => {
    let antes: { x: number; y: number; z: number } | undefined;
    for (let s = 0; s < R.largo; s += R.largo / 23) {
      const K = krakenEnRonda(R, s, s / VEL_KRAKEN, 1);
      const A = aprendizDelKraken(R, s, largo, ancho);
      const d = Math.min(...A.bolas.map((b) => distanciaAlKraken(b, K) - b.r));
      expect(d, `a ${Math.round(s)} m`).toBeGreaterThan(30);
      expect(d, `a ${Math.round(s)} m`).toBeLessThan(1000);
      // Behind it, on its round: at least just behind its mantle's end.
      const minimo = largoEnRonda() + ESTELA_KRAKEN.margen + largo / 2;
      const atras = [0, 25, 50, 100, 200, 400, 800, 1600].map((k) => d3(A.c, enRonda(R, s - minimo - k).p));
      expect(Math.min(...atras), "sobre su ronda, detrás").toBeLessThan(400);
      if (antes) expect(d3(antes, A.c)).toBeGreaterThan(100);
      antes = A.c;
    }
  });
  it("nunca da saltos: mientras el kraken nada 30 m, él nada entre 15 y 45 m", () => {
    let antes = aprendizDelKraken(R, 0, largo, ancho).c;
    for (let s = 30; s < R.largo; s += 30) {
      const c = aprendizDelKraken(R, s, largo, ancho).c;
      const d = d3(antes, c);
      expect(d, `a ${s} m`).toBeGreaterThan(14);
      expect(d, `a ${s} m`).toBeLessThan(46);
      antes = c;
    }
  });
  it("K2: el recién nacido (2,7 m) va donde iría la cabeza del adulto: cerca, sin tocarlo, dentro del sitio del adulto", () => {
    for (let s = 0; s < R.largo; s += R.largo / 17) {
      const K = krakenEnRonda(R, s, s / VEL_KRAKEN, 1);
      const A = aprendizDelKraken(R, s, largo, ancho);
      const c = aprendizDelKraken(R, s, 2.7, 0.45 * 2.7, TALLA_KRAKEN, { largo, ancho });
      const d = Math.min(...c.bolas.map((b) => distanciaAlKraken(b, K) - b.r));
      expect(d, `a ${Math.round(s)} m`).toBeGreaterThan(30);
      expect(d, `a ${Math.round(s)} m`).toBeLessThan(1000);
      for (const b of c.bolas) expect(d3(b, A.bolas[0]!) + b.r).toBeLessThanOrEqual(A.bolas[0]!.r + 1e-6);
    }
  });
  it("K2: dónde de su ronda recibe al que nace: donde su cuerpo pasa más cerca de la cuna", () => {
    const cuna = { x: 2000, y: 0, z: 0 };
    const r = recibeEnRonda(R, cuna, 50);
    expect(r.s).toBeGreaterThanOrEqual(0);
    expect(r.s).toBeLessThan(R.largo);
    for (let s = 0; s < R.largo; s += 200) expect(distanciaAlKraken(cuna, krakenEnRonda(R, s, 0, 1))).toBeGreaterThanOrEqual(r.d - 1e-6);
  });
});

/**
 * O10 (Berón 2026-12-16 19:18: «el baile es mientras se mueven por el mapa rodeando al santuario»): THE KRAKEN DANCES ON
 * ITS ROUND: now and then it rolls right round its round's line (a somersault that runs from its mantle down its arms)
 * and its jet's rhythm quickens and slows. Rolling round its line, nothing of it goes farther from it (its round keeps it
 * clear of the ship).
 */
describe("O10: el kraken baila mientras recorre su ronda", () => {
  const alLinea = (p: { x: number; y: number; z: number }) => Math.min(...R.p.map((q) => d3(p, q)));
  const angDorso = (K: KrakenEnNave, s: number) => {
    const f = enRonda(R, s - TALLA_KRAKEN.manto.largo / 2);
    const a = K.manto.ejes[2];
    return Math.atan2(a.x * f.b.x + a.y * f.b.y + a.z * f.b.z, a.x * f.a.x + a.y * f.a.y + a.z * f.a.z);
  };
  it("da volteretas: a ratos gira entero alrededor de la línea de su ronda, del manto a los brazos, y vuelve a nadar derecho", () => {
    const V = VOLTERETA_KRAKEN;
    expect(V.cadaS).toBeGreaterThan(V.dura);
    expect(volteretaKraken(V.desde + V.dura + 1)).toBe(0);
    expect(volteretaKraken(V.desde - 1)).toBe(0);
    expect(volteretaKraken(V.desde + V.dura / 2)).toBeCloseTo(Math.PI, 5);
    // Swimming as it rolls: its back goes right round (sampled through the roll), its arms after its mantle.
    let s = 3000;
    const vistos = new Set<number>();
    for (let t = V.desde; t <= V.desde + V.dura; t += V.dura / 40) {
      const K = krakenEnRonda(R, s, t, 1);
      vistos.add(Math.round(((angDorso(K, s) + 2 * Math.PI) % (2 * Math.PI)) / (Math.PI / 4)) % 8);
      s += 30 * (V.dura / 40);
    }
    expect(vistos.size, "todo alrededor").toBe(8);
    // Between rolls it swims upright (its back away from the middle).
    expect(Math.abs(angDorso(krakenEnRonda(R, 3000, V.desde + V.dura + 5, 1), 3000))).toBeLessThan(1e-6);
    // Still, no rolls.
    expect(Math.abs(angDorso(krakenEnRonda(R, 3000, V.desde + V.dura / 2, 0.12), 3000))).toBeLessThan(1e-6);
    // Rolling, nothing of it farther from its round's line.
    const rad = radioKraken();
    for (const t of [V.desde + V.dura * 0.3, V.desde + V.dura * 0.5, V.desde + V.dura * 0.8]) {
      const K = krakenEnRonda(R, 7777, t, 1);
      for (const b of bolasKraken(K)) expect(alLinea(b)).toBeLessThan(rad + 25);
    }
  });
  it("cambia el ritmo de su chorro: a ratos late más deprisa y a ratos más despacio, sin saltos", () => {
    const P = PULSO_KRAKEN;
    const chorros = (desde: number) => {
      let n = 0;
      let antes = pulsoKraken(desde).expulsa;
      for (let t = desde; t < desde + 20; t += 0.05) {
        const e = pulsoKraken(t).expulsa;
        if (e && !antes) n++;
        antes = e;
      }
      return n;
    };
    const ns = Array.from({ length: Math.ceil(P.ritmoS / 10) }, (_, i) => chorros(i * 10));
    expect(Math.max(...ns) - Math.min(...ns), `${ns}`).toBeGreaterThanOrEqual(2);
    // Its clock never goes back and the pulse never jumps.
    for (let t = 0; t < 2 * P.ritmoS; t += 0.1) {
      expect(relojPulso(t + 0.1)).toBeGreaterThan(relojPulso(t));
      expect(Math.abs(pulsoKraken(t + 0.1).llena - pulsoKraken(t).llena)).toBeLessThan(0.2);
    }
  });
});
