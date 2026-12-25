// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: node's zlib, in a test only
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { EMPLAZAMIENTOS, LLEGADA, SAB_MAP } from "../data/sab-map";
import { ESPECIES, sembrar, troncoEn } from "./flora";
import { HABITATS, sitioDe } from "./habitats";
import { CANAL, alturaEn, leerHorneado, mascaraEn, pendienteEn } from "./horneado";
import { hidro } from "./relieve";
import { AGUJA, REJILLA_SUELTOS, TERMITERO, TRONCO_CAIDO, altoSuelto, gruesoTronco, perfilTermitero, ponerSueltos, rejillaSueltos, sueltosDe, type Termitero, type Tronco } from "./sueltos";

const crudo = gunzipSync(readFileSync("public/modelos/sabana-relieve.bin.gz"));
const h = leerHorneado(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength) as ArrayBuffer);
const H = hidro();
const seco = (x: number, z: number): boolean => H.agua(x, z, alturaEn(h, x, z)) === undefined;
const arb = sembrar(h, (x, z, s) => H.agua(x, z, s));
const todos = sueltosDe(h, arb, seco);
// Every standing trunk by squares of 40 m (the test's own, not the code's): [x, z, radius].
const cubos = new Map<string, [number, number, number][]>();
let troncoMayor = 0;
for (let i = 0; i < arb.n; i++) {
  const r = ESPECIES[arb.especie[i]!]!.tronco * arb.alto[i]!;
  if (r <= 0) continue;
  troncoMayor = Math.max(troncoMayor, r);
  const k = `${Math.floor(arb.x[i]! / 40)}:${Math.floor(arb.z[i]! / 40)}`;
  cubos.set(k, [...(cubos.get(k) ?? []), [arb.x[i]!, arb.z[i]!, r]]);
}
/** How far the nearest standing trunk's bark is from a point, m (those within `hasta` of it at least). */
const aTronco = (x: number, z: number, hasta: number): number => {
  expect(hasta + troncoMayor).toBeLessThan(40);
  let m = Infinity;
  for (let dz = -1; dz <= 1; dz++)
    for (let dx = -1; dx <= 1; dx++)
      for (const [tx, tz, r] of cubos.get(`${Math.floor(x / 40) + dx}:${Math.floor(z / 40) + dz}`) ?? []) m = Math.min(m, Math.hypot(tx - x, tz - z) - r);
  return m;
};

describe("los termiteros", () => {
  const t = todos.termiteros;
  it("hay unos cientos repartidos por el pasto, siempre los mismos, en suelo seco y llano", () => {
    expect(sueltosDe(h, arb, seco)).toEqual(todos);
    expect(t.length).toBeGreaterThan(300);
    expect(t.length).toBeLessThan(1600);
    for (const q of t) {
      expect(seco(q.x, q.z)).toBe(true);
      expect(pendienteEn(h, q.x, q.z, 4)).toBeLessThanOrEqual(0.22);
      // Termites do not build where the ground floods, nor on rock.
      expect(mascaraEn(h, q.x, q.z, CANAL.humedad)).toBeLessThanOrEqual(0.45);
      expect(mascaraEn(h, q.x, q.z, CANAL.roca)).toBeLessThanOrEqual(0.3);
    }
  });

  it("guardan sus distancias (los grandes se reparten de forma regular) y tienen la talla real al doble", () => {
    let cerca = Infinity;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) cerca = Math.min(cerca, Math.hypot(t[i]!.x - t[j]!.x, t[i]!.z - t[j]!.z));
    expect(cerca).toBeGreaterThan(50);
    for (const q of t) {
      expect(q.alto).toBeGreaterThanOrEqual(TERMITERO.alto[0] * SAB_MAP.escalaVida - 1e-6);
      expect(q.alto).toBeLessThanOrEqual(TERMITERO.alto[1] * SAB_MAP.escalaVida + 1e-6);
      // As wide as it is tall, more or less (2,4 m of base for 2,1 m of height).
      expect((2 * q.radio) / q.alto).toBeGreaterThan(0.9);
      expect((2 * q.radio) / q.alto).toBeLessThan(1.4);
    }
    // Most are of the usual size, a few much taller.
    const medio = t.map((q) => q.alto).sort((a, b) => a - b)[Math.floor(t.length / 2)]!;
    expect(medio).toBeLessThan(TERMITERO.tipico * SAB_MAP.escalaVida * 1.15);
  });

  it("toda su base cabe: ni un tronco saliendo de ella, ni un borde en el agua", () => {
    for (const q of t) {
      expect(aTronco(q.x, q.z, q.radio), `${q.x},${q.z}`).toBeGreaterThan(q.radio);
      for (let k = 0; k < 8; k++) expect(seco(q.x + Math.cos((k * Math.PI) / 4) * q.radio, q.z + Math.sin((k * Math.PI) / 4) * q.radio)).toBe(true);
    }
  });
});

describe("donde no hay nada suelto", () => {
  const cosas = [...todos.termiteros.map((q) => ({ x: q.x, z: q.z, r: q.radio })), ...todos.troncos.map((q) => ({ x: q.x, z: q.z, r: q.largo / 2 + q.radio }))];
  it("donde ella aparece al abrir la sabana", () => {
    for (const q of cosas) expect(Math.hypot(q.x - LLEGADA.x, q.z - LLEGADA.z) - q.r).toBeGreaterThan(10);
  });
  it("en los claros de los edificios", () => {
    for (const q of cosas) for (const e of EMPLAZAMIENTOS) expect(Math.hypot(q.x - e.x, q.z - e.z) - q.r).toBeGreaterThanOrEqual(e.claro);
  });
  it("donde se sienta cada familia", () => {
    for (const hab of HABITATS)
      hab.miembros.forEach((_, i) => {
        const p = sitioDe(hab, i);
        for (const q of cosas) expect(Math.hypot(q.x - p.x, q.z - p.z) - q.r, hab.especie).toBeGreaterThan(8);
      });
  });
});

describe("los troncos caídos", () => {
  const t = todos.troncos;
  it("hay uno por cada tantos árboles de tronco, junto a un árbol de su especie, sin pisar otro tronco ni el agua", () => {
    let pueden = 0;
    for (let i = 0; i < arb.n; i++) if (TRONCO_CAIDO.caen.includes(ESPECIES[arb.especie[i]!]!.id)) pueden++;
    expect(t.length).toBeGreaterThan(pueden / TRONCO_CAIDO.unoDe / 3);
    expect(t.length).toBeLessThan((pueden / TRONCO_CAIDO.unoDe) * 1.3);
    for (const q of t) {
      expect(q.largo).toBeLessThanOrEqual(TRONCO_CAIDO.largoMax);
      expect(q.largo).toBeGreaterThan(2);
      const ux = Math.cos(q.giro);
      const uz = Math.sin(q.giro);
      for (const s of [-0.5, -0.25, 0, 0.25, 0.5]) {
        const x = q.x + ux * q.largo * s;
        const z = q.z + uz * q.largo * s;
        expect(seco(x, z)).toBe(true);
        expect(troncoEn(arb, x, z)).toBe(-1);
      }
    }
    // No standing trunk, however thin, anywhere along it (every 10 cm, by all the trees), nor a mound.
    for (const q of t) {
      const ux = Math.cos(q.giro);
      const uz = Math.sin(q.giro);
      for (let s = -q.largo / 2; s <= q.largo / 2; s += 0.1) expect(aTronco(q.x + ux * s, q.z + uz * s, 1), `${q.x},${q.z}`).toBeGreaterThan(q.radio);
      for (const m of todos.termiteros) {
        if (Math.hypot(m.x - q.x, m.z - q.z) > m.radio + q.largo) continue;
        for (let s = -q.largo / 2; s <= q.largo / 2; s += 0.1) expect(Math.hypot(q.x + ux * s - m.x, q.z + uz * s - m.z)).toBeGreaterThan(m.radio + q.radio);
      }
    }
    // A sample: a tree that sheds trunks stands within reach of each.
    for (let k = 0; k < t.length; k += 7) {
      const q = t[k]!;
      let hay = false;
      for (let i = 0; i < arb.n && !hay; i++) hay = TRONCO_CAIDO.caen.includes(ESPECIES[arb.especie[i]!]!.id) && Math.hypot(arb.x[i]! - q.x, arb.z[i]! - q.z) < 25;
      expect(hay, `${q.x},${q.z}`).toBe(true);
    }
  });
});

describe("lo que se pisa de ellos", () => {
  const termitero: Termitero = { tipo: "termitero", x: 100, z: 50, radio: 2, alto: 4, giro: 0, tono: 1, forma: 0 };
  // A log lying along the east–west line, on ground that rises one in ten eastwards.
  const tronco: Tronco = { tipo: "tronco", x: -40, z: 20, largo: 8, radio: 0.5, giro: 0, tono: 1, forma: 0 };
  const s = ponerSueltos([termitero, tronco], (x) => 10 + 0.1 * (x + 40) * (x < 0 ? 1 : 0));

  it("un termitero: su cima en el centro, nada fuera de su base", () => {
    expect(altoSuelto(s, 100, 50)).toBeCloseTo(10 + 4, 5);
    expect(altoSuelto(s, 101.9, 50)!).toBeLessThan(10.5);
    expect(altoSuelto(s, 102.1, 50)).toBeUndefined();
    // Half way out it is still far too high to step onto.
    expect(altoSuelto(s, 101, 50)!).toBeGreaterThan(10 + 0.45);
    // Its spire is a thick finger: a step from the middle it is still most of its height.
    expect(altoSuelto(s, 100.4, 50)!).toBeGreaterThan(10 + 3.2);
  });

  it("la falda se sube, pero el costado de la aguja es un escalón de verdad, por despacio que se llegue", () => {
    // Even on the smallest mound the spire's side is taller than her step (45 cm), with no slope to creep up.
    const salto = perfilTermitero(AGUJA.radio - 1e-9) - perfilTermitero(AGUJA.radio + 1e-9);
    expect(salto * TERMITERO.alto[0] * SAB_MAP.escalaVida).toBeGreaterThan(0.45);
    expect(perfilTermitero(1 - 1e-9)).toBeLessThan(1e-6);
  });

  it("un tronco grueso: su costado es un escalón que la para; uno fino se pisa de un paso", () => {
    // Its flank near its thick end: as far out as it is stepped on there.
    const flanco = (radio: number): number => radio * gruesoTronco(-3.9 / 8) * TRONCO_CAIDO.pisa;
    const pie = (radio: number): number => altoSuelto(ponerSueltos([{ ...tronco, x: 0, z: 0, radio }], () => 0), -3.9, flanco(radio) - 1e-6)!;
    expect(pie(0.5)).toBeGreaterThan(0.45);
    expect(pie(0.15)).toBeLessThan(0.45);
    const r = ponerSueltos([{ ...tronco, x: 0, z: 0, radio: 0.5 }], () => 0);
    expect(altoSuelto(r, -3.9, flanco(0.5) + 1e-6)).toBeUndefined();
  });

  it("un tronco se afina hacia su cabo, y lo que se pisa también", () => {
    expect(gruesoTronco(-0.5)).toBe(1);
    expect(gruesoTronco(0.5)).toBeCloseTo(0.58, 6);
    expect(gruesoTronco(0.07)).toBeCloseTo(0.75, 6);
    const r = ponerSueltos([{ ...tronco, x: 0, z: 0 }], () => 0);
    // Its thin end's back: it lies on its underside, so it is as high as its girth there.
    expect(altoSuelto(r, 3.99, 0)!).toBeCloseTo(0.5 * (TRONCO_CAIDO.sobre - 1 + 2 * gruesoTronco(3.99 / 8)), 5);
    expect(altoSuelto(r, 3.99, 0)!).toBeLessThan(altoSuelto(r, -3.99, 0)! - 0.3);
    // And narrower there.
    expect(altoSuelto(r, 3.9, 0.3)).toBeUndefined();
    expect(altoSuelto(r, -3.9, 0.3)).toBeDefined();
  });

  it("un tronco: su lomo a lo largo, con la cuesta del suelo, y nada más allá de sus cabos ni de su grosor", () => {
    const lomo = (a: number): number => TRONCO_CAIDO.sobre - 1 + 2 * gruesoTronco(a / 8);
    expect(altoSuelto(s, -40, 20)).toBeCloseTo(10 + 0.5 * lomo(0), 5);
    expect(altoSuelto(s, -37, 20)).toBeCloseTo(10.3 + 0.5 * lomo(3), 5);
    expect(altoSuelto(s, -43, 20)).toBeCloseTo(9.7 + 0.5 * lomo(-3), 5);
    expect(altoSuelto(s, -35.9, 20)).toBeUndefined();
    expect(altoSuelto(s, -40, 20.51)).toBeUndefined();
    expect(altoSuelto(s, -40, 20.25)!).toBeLessThan(altoSuelto(s, -40, 20)!);
    // It is its length that runs east–west, not its girth.
    expect(altoSuelto(s, -40, 23)).toBeUndefined();
  });

  it("un tronco girado se pisa a lo largo de su eje", () => {
    const g: Tronco = { ...tronco, x: 0, z: 0, giro: Math.PI / 2 };
    const r = ponerSueltos([g], () => 0);
    expect(altoSuelto(r, 0, 3.5)).toBeDefined();
    expect(altoSuelto(r, 3.5, 0)).toBeUndefined();
  });

  it("suelo desnudo: nada", () => {
    expect(altoSuelto(s, 500, 500)).toBeUndefined();
  });

  it("la rejilla que leen la hierba y el suelo: cada cuadro que pisa uno lo lleva, y los demás van vacíos", () => {
    const { n, datos } = rejillaSueltos(s, 400);
    expect(n).toBe(800 / REJILLA_SUELTOS);
    const en = (x: number, z: number): number[] => {
      const o = (Math.floor((z + 400) / REJILLA_SUELTOS) * n + Math.floor((x + 400) / REJILLA_SUELTOS)) * 4;
      return [...datos.slice(o, o + 4)];
    };
    expect(en(100, 50)).toEqual([100, 50, -1, 2]);
    // The trunk: its turn, and its length (tenths of a metre) with a quarter of its radius.
    expect(en(-40, 20)).toEqual([-40, 20, 0, Math.fround(80 + 0.5 / 4)]);
    expect(en(-37, 20)).toEqual(en(-43, 20));
    expect(en(300, 300)).toEqual([0, 0, 0, 0]);
  });
});
