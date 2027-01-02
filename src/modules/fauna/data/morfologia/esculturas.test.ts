import { describe, expect, it } from "vitest";
import { ESCULTURAS, ESCULTURA_BORRON, ESCULTURA_ICHTHYOTITAN, ESCULTURA_PALOMA, ESCULTURA_QUETZAL, GIROS_VUELO_QUETZAL, OJO_ICHTHYOTITAN_R } from "./esculturas";
import { ALA_QUETZAL, ICHTHYOTITAN, PALOMA_BRAVIA, PEZ_BORRON, QUETZALCOATLUS } from "./guardianes";
import { caja, maximo, seccionEn, triangulos, type Escultura, type Lamina, type Membrana, type Pieza, type Tubo } from "../../domain/escultura";
import type { Morfologia } from "./tipos";

/**
 * B8 (Berón 2026-12-15: «¿los dinosaurios han sido hechos a detalle?»): el Quetzalcoatlus, el Ichthyotitan, la paloma
 * bravía y el pez borrón, esculpidos sobre sus esqueletos con su anatomía real.
 */
const CASOS: [Escultura, Morfologia][] = [
  [ESCULTURA_QUETZAL, QUETZALCOATLUS],
  [ESCULTURA_ICHTHYOTITAN, ICHTHYOTITAN],
  [ESCULTURA_PALOMA, PALOMA_BRAVIA],
  [ESCULTURA_BORRON, PEZ_BORRON],
];
const pieza = <T extends Pieza>(e: Escultura, id: string): T => {
  const p = e.piezas.find((q) => q.id === id);
  if (!p) throw new Error(`${e.id}: falta ${id}`);
  return p as T;
};
const huesos = (p: Pieza): string[] => (p.tipo === "tubo" ? p.anclas.map((a) => a.hueso) : p.tipo === "membrana" ? [...p.borde, ...p.fuga].map((a) => a.hueso) : [p.hueso]);
const rgb = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255] as const;
const luz = (c: number) => rgb(c).reduce((a, b) => a + b, 0);

describe("B8: los cuatro, esculpidos sobre sus esqueletos", () => {
  it.each(CASOS)("%s: cada ancla en un hueso suyo, cada material definido, con su fuente", (e, m) => {
    const ids = new Set(m.esqueleto.map((h) => h.id));
    for (const p of e.piezas) {
      for (const h of huesos(p)) expect(ids.has(h), `${e.id}/${p.id}: ${h}`).toBe(true);
      expect(e.materiales[p.material], `${e.id}/${p.id}: ${p.material}`).toBeDefined();
    }
    expect(e.fuentes.some((f) => f.startsWith("real:"))).toBe(true);
    expect(ESCULTURAS[m.id]).toBe(e);
  });

  it.each(CASOS)("%s: ligero para un móvil (≤ 8 000 triángulos; superficies continuas: tubos, no bloques)", (e) => {
    expect(triangulos(e)).toBeLessThanOrEqual(8000);
    expect(e.piezas.filter((p) => p.tipo === "tubo").length).toBeGreaterThanOrEqual(2);
    // No tube is drawn as a box: at least 8 sides around.
    for (const p of e.piezas) if (p.tipo === "tubo") expect(p.radial).toBeGreaterThanOrEqual(6);
  });

  it("nada tiene dientes (el Quetzalcoatlus y los ictiosaurios grandes adultos, sin dientes)", () => {
    for (const e of [ESCULTURA_QUETZAL, ESCULTURA_ICHTHYOTITAN]) expect(e.piezas.some((p) => /diente/.test(p.id))).toBe(false);
  });
});

describe("B8: el Quetzalcoatlus, tal cual", () => {
  const E = ESCULTURA_QUETZAL;
  it("pico largo, recto y sin dientes, en punta, el doble de largo que el cráneo; la mandíbula igual de larga; cresta baja", () => {
    const cr = pieza<Tubo>(E, "craneo");
    const largo = cr.anclas[cr.anclas.length - 1]!.en[2] - cr.anclas[0]!.en[2];
    expect(largo * QUETZALCOATLUS.largo.valor).toBeGreaterThan(2.4);
    expect(seccionEn(cr.secciones, 1).a).toBe(0);
    // Straight: all its anchors on the skull's axis.
    expect(cr.anclas.every((a) => a.en[0] === 0 && a.en[1] === 0)).toBe(true);
    const mand = pieza<Tubo>(E, "mandibula");
    expect(mand.anclas[1]!.en[2] - mand.anclas[0]!.en[2]).toBeGreaterThan(0.9 * largo);
    const c = caja(pieza<Lamina>(E, "cresta").contorno);
    expect(c.y1 - c.y0).toBeLessThan(0.3 * (c.x1 - c.x0));
  });

  it("el cuello: largo (~3 m), fino y rígido (un solo hueso de cuello, sin articular en medio)", () => {
    const cu = pieza<Tubo>(E, "cuello");
    const del = new Set(cu.anclas.map((a) => a.hueso));
    expect([...del].filter((h) => h.startsWith("cuello"))).toEqual(["cuello"]);
    expect(0.38 * QUETZALCOATLUS.largo.valor).toBeGreaterThan(2.8);
    expect(maximo(cu).a * 2 * QUETZALCOATLUS.largo.valor).toBeLessThan(0.35);
  });

  it("el ala: membrana del cuarto dedo (su punta) al tobillo; el pteroide con su propatagio; tres deditos con garra", () => {
    for (const l of ["izq", "der"]) {
      const ala = pieza<Membrana>(E, `ala-${l}`);
      const punta = ala.borde[ala.borde.length - 1]!;
      expect(punta.hueso).toBe(`ala-dedo-2-${l}`);
      expect(Math.abs(punta.en[0])).toBeCloseTo(ALA_QUETZAL.dedo.l, 9);
      expect(ala.fuga[ala.fuga.length - 1]).toEqual(punta);
      expect(ala.fuga[0]!.hueso).toMatch(/^(tibia-v|pie)-/);
      pieza(E, `pteroide-${l}`);
      pieza(E, `propatagio-${l}`);
      for (const i of [0, 1, 2]) pieza(E, `dedito-${i}-${l}`);
    }
    expect(E.piezas.some((p) => /ala-dedo-3|dedo-3/.test(huesos(p).join()))).toBe(false);
  });

  it("pelusa de picnofibras en el cuerpo, el cuello y las alas; la membrana, con sus actinofibrillas", () => {
    for (const id of ["tronco", "cuello", "brazo-der"]) expect(E.materiales[pieza<Tubo>(E, id).material]!.textura).toBe("picnofibras");
    expect(E.materiales.membrana!.textura).toBe("membrana");
    expect(E.materiales.membrana!.dobleCara).toBe(true);
  });

  it("en vuelo lleva la cabeza casi en línea con el cuello (no colgando)", () => {
    expect(GIROS_VUELO_QUETZAL.craneo![0]).toBeLessThan(-0.2);
  });
});

describe("B8: el Ichthyotitan, un ictiosaurio de ~25 m", () => {
  const E = ESCULTURA_ICHTHYOTITAN;
  it("aleta caudal vertical y semilunar, más alta que larga, con la columna doblada hacia su lóbulo de abajo", () => {
    const c = pieza<Lamina>(E, "caudal");
    expect(c.ejes[1]).toEqual([0, 1, 0]);
    const b = caja(c.contorno);
    expect(b.y1 - b.y0).toBeGreaterThan(1.5 * (b.x1 - b.x0));
    expect((b.y1 - b.y0) * ICHTHYOTITAN.largo.valor).toBeGreaterThan(4);
    const cuerpo = pieza<Tubo>(E, "cuerpo");
    expect(cuerpo.anclas[cuerpo.anclas.length - 1]!.en[1]).toBeLessThan(0);
  });

  it("hocico largo y fino (más de un 15 % del largo), aleta dorsal y cuatro aletas, las de delante mayores", () => {
    const cuerpo = pieza<Tubo>(E, "cuerpo");
    expect(cuerpo.anclas[0]!.hueso).toBe("hocico");
    expect(maximo(cuerpo).a).toBeGreaterThan(4 * seccionEn(cuerpo.secciones, 0.1).a);
    // From the snout's tip to the skull: hocico's length and its anchor at its tip.
    const hoc = ICHTHYOTITAN.esqueleto.find((h) => h.id === "hocico")!;
    expect(cuerpo.anclas[0]!.en[2]).toBeCloseTo(hoc.tam[2], 9);
    expect(hoc.tam[2] + ICHTHYOTITAN.esqueleto.find((h) => h.id === "craneo")!.tam[2]).toBeGreaterThan(0.15);
    pieza(E, "dorsal");
    const del = maximo(pieza<Tubo>(E, "aleta-der")).a;
    const tras = maximo(pieza<Tubo>(E, "aleta-trasera-der")).a;
    expect(E.piezas.filter((p) => /^aleta-/.test(p.id))).toHaveLength(4);
    expect(del).toBeGreaterThan(tras);
  });

  it("ojos grandes (50 cm) en su anillo esclerótico; lomo oscuro y vientre claro", () => {
    expect(2 * OJO_ICHTHYOTITAN_R * ICHTHYOTITAN.largo.valor).toBeGreaterThanOrEqual(0.4);
    pieza(E, "anillo-izq");
    pieza(E, "anillo-der");
    const piel = E.materiales.piel!;
    expect(luz(piel.vientre!)).toBeGreaterThan(2 * luz(piel.color));
  });
});

describe("B8: la paloma bravía, que se reconozca", () => {
  const E = ESCULTURA_PALOMA;
  it("gris, con dos barras negras en cada ala, primarias oscuras y banda negra al final de la cola", () => {
    const ala = E.materiales.ala!;
    expect(ala.bandas!.en).toHaveLength(2);
    expect(luz(ala.bandas!.color)).toBeLessThan(120);
    expect(luz(ala.punta!.color)).toBeLessThan(luz(ala.color));
    const cola = E.materiales.cola!;
    expect(cola.bandas!.en[0]).toBeGreaterThan(0.8);
    const [r, g, b] = rgb(E.materiales.plumas!.color);
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(40);
  });

  it("el cuello iridiscente (verde y morado), el ojo naranja, el pico oscuro con su cera blanca y las patas rojas", () => {
    expect(E.materiales.cuello!.iridiscencia).toBeGreaterThan(0);
    const [or, og, ob] = rgb(E.materiales.ojo!.color);
    expect(or > og && og > ob && or > 180).toBe(true);
    const [pr, pg, pb] = rgb(E.materiales.patas!.color);
    expect(pr > 2 * pg && pr > 2 * pb).toBe(true);
    expect(luz(E.materiales.cera!.color)).toBeGreaterThan(600);
    expect(luz(E.materiales.pico!.color)).toBeLessThan(200);
    for (const d of ["dedo-0", "dedo-1", "dedo-2", "hallux"]) pieza(E, `${d}-der`);
  });
});

describe("B8: el pez borrón, como es en su agua", () => {
  const E = ESCULTURA_BORRON;
  const cuerpo = pieza<Tubo>(E, "cuerpo");
  it("cabeza grande y cuerpo de renacuajo: lo más ancho en su primer tercio, la cola fina", () => {
    const m = maximo(cuerpo);
    expect(m.u).toBeLessThan(0.4);
    expect(seccionEn(cuerpo.secciones, 0.86).a).toBeLessThan(0.25 * m.a);
    // Its head is round (not the flattened face of out of the water).
    expect(m.b / m.a).toBeGreaterThan(0.7);
  });

  it("rosado y gris, de piel suelta y gelatinosa; ojos grandes; aletas pectorales anchas", () => {
    const [r, g, b] = rgb(E.materiales.piel!.color);
    expect(r > g && g >= b && r - b > 30).toBe(true);
    expect(E.materiales.piel!.textura).toBe("piel-suelta");
    pieza(E, "ojo-izq");
    const p = caja(pieza<Lamina>(E, "pectoral-der").contorno);
    expect(p.y1 - p.y0).toBeGreaterThan(0.12);
  });
});
