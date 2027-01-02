import { describe, expect, it } from "vitest";
import { placeAt } from "@modules/aerial-sanctuary/domain/walk";
import { CHIPS_INTERES } from "@modules/aerial-sanctuary/domain/area-category";
import { planoDeNodo } from "@modules/tasks/application/plano";
import { buildS1Layout } from "../data/layout";
import { WalkIndex } from "../data/walk-index";
import { areasDelMapaS1, cajaDeArea, chipS1, destinosS1, llegadaS1, planosS1 } from "./mapa-s1";

/** El Mapa del 1 como lo pone la escena (src/sanctuary-one.ts): lugares de interés, sus chips, su llegada y su plano. */
const L = buildS1Layout(1);
const destinos = destinosS1(L);

describe("H2: el Mapa del 1, solo lugares de interés", () => {
  it("fuera los troncos, las bases del tronco y los anillos; dentro cada piso, la cima, los casquetes y el globo", () => {
    const ids = new Set(destinos.map((a) => a.id));
    expect([...ids].filter((id) => /^base:|:anillo$|:tronco$|:punta-/.test(id))).toEqual([]);
    for (const a of areasDelMapaS1(L).filter((q) => /:piso-\d+$|:cima$/.test(q.id))) expect(ids.has(a.id), a.id).toBe(true);
    for (const id of ["mar:globo", "hielo:Centro", "hielo:Glaciar"]) expect(ids.has(id), id).toBe(true);
    expect(destinos.length).toBeLessThan(areasDelMapaS1(L).length);
  });

  it("cada lugar, en un chip de los del 2 y el 3 (chipInteres), por lo que se hace allí", () => {
    for (const a of destinos) expect(CHIPS_INTERES, a.id).toContain(chipS1(a));
    const chip = (id: string) => chipS1(destinos.find((a) => a.id === id)!);
    expect(chip("servicios:piso-1")).toBe("Autocuidado");
    expect(chip("servicios:piso-2")).toBe("Autocuidado");
    expect(chip("ciencias:cima")).toBe("Autocuidado");
    expect(chip("entrenamiento:piso-1")).toBe("Entrenamiento");
    expect(chip("entrenamiento:piso-4")).toBe("Entrenamiento");
    expect(chip("ciencias:piso-1")).toBe("Estudio y ciencia");
    expect(chip("produccion:piso-1")).toBe("Producción y talleres");
    expect(chip("campos:piso-3")).toBe("Producción y talleres");
    expect(chip("mar:globo")).toBe("Criaturas");
    expect(chip("hielo:Norte")).toBe("Exterior");
    expect(chip("hielo:Sur")).toBe("Exterior");
    expect(chip("mar")).toBe("Exterior");
  });
});

describe("A2: cada teletransporte del Mapa del 1 deja de pie sobre un suelo (o nadando en su agua), nunca cayendo", () => {
  const idx = new WalkIndex(L.world);
  it("con el mundo entero y con la rejilla a la altura de la llegada (la que usa la escena)", () => {
    const malos: string[] = [];
    for (const a of areasDelMapaS1(L)) {
      const to = llegadaS1(a);
      for (const [que, w] of [["mundo", L.world], ["rejilla", idx.near(to.x, to.z, to.y)]] as const) {
        const b = placeAt(w, to.x, to.y + 0.01, to.z);
        if (!b) malos.push(`${a.id} (${que}): sin suelo`);
        else if (b.motion === "gravedad" && Math.abs(b.y - to.y) > 1.5) malos.push(`${a.id} (${que}): de ${to.y.toFixed(1)} a ${b.y.toFixed(1)}`);
        else if (b.motion === "agua" && !/^mar/.test(a.id)) malos.push(`${a.id} (${que}): en el agua`);
      }
    }
    expect(malos).toEqual([]);
  });
});

describe("A6 / H7: el plano de cada lugar del Mapa del 1, de sus datos", () => {
  const planos = planosS1(L);
  it("cada lugar tiene su plano, y los pisos y la cima de lo que tienen (no el genérico)", () => {
    for (const a of destinos) {
      const d = planos.get(a.id);
      expect(d, a.id).toBeDefined();
      const p = planoDeNodo({ label: a.label, half: cajaDeArea(L, a).half }, d);
      expect(p.formas.length, a.id).toBeGreaterThan(0);
      if (/:piso-\d+$|:cima$/.test(a.id)) expect(p.generico, a.id).toBe(false);
    }
    expect(destinos.filter((a) => !planoDeNodo({ label: a.label, half: cajaDeArea(L, a).half }, planos.get(a.id)).generico).length).toBeGreaterThan(destinos.length / 2);
  });

  it("un piso lleva su tronco y sus muebles en su huella (casi todos: alguno va en su puente o en el tronco)", () => {
    const d = planos.get("entrenamiento:piso-1")!;
    // El tronco, una franja en la cara de la que nace (no un bloque de 30 m dentro de la losa).
    const tronco = d.cosas.filter((c) => c.tipo === "columna");
    expect(tronco.length).toBe(1);
    expect(Math.min(tronco[0]!.w, tronco[0]!.d)).toBeLessThan(4);
    const muebles = d.cosas.filter((c) => c.tipo === "mueble");
    expect(muebles.length).toBeGreaterThan(20);
    const h = d.huella;
    const dentro = muebles.filter((c) => c.x >= h.x0 && c.x <= h.x1 && c.z >= h.z0 && c.z <= h.z1);
    expect(dentro.length).toBeGreaterThan(muebles.length * 0.9);
  });
});
