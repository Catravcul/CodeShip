import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { carpetRoute } from "@modules/sanctuary-one/data/alfombras";
import { abrirClaros, icebergEn, icebergs, lugar, ponerIcebergs, suelo } from "../domain/hielo";
import { CLARO_SOLAR, SOLAR } from "../domain/comandante-solar";
import { TerrenoArboles } from "../domain/terreno-arboles";
import { CIELO_POLAR_M, cilindrosTronco, COLOSAL_POLAR, edificiosPolares, giroPolar, huellaPolar, ICEBERGS_APARTADOS, ICEBERGS_POLARES, radioTronco, tempanoColosal, enSitio, SITIOS_POLARES, tiras } from "./polares";
import { ICEBERGS } from "./hinlopen";
import { MEDIDAS_POLARES } from "./polares-pisos";

const O = { charcasLiquidas: false, araosEnCornisa: false, guaridas: false, nidosGaviota: false };

/** Whether (x, z) is inside an outline. */
const dentro = (b: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let d = false;
  for (let i = 0, j = b.length - 1; i < b.length; j = i++) if (b[i]![1] > z !== b[j]![1] > z && x < ((b[j]![0] - b[i]![0]) * (z - b[i]![1])) / (b[j]![1] - b[i]![1]) + b[i]![0]) d = !d;
  return d;
};

describe("los edificios polares en el estrecho (plano maestro v04)", () => {
  const EP = edificiosPolares();
  // (the strait as the Terreno Polar has it: two icebergs aside)
  beforeAll(() => ponerIcebergs(ICEBERGS_POLARES));
  afterAll(() => ponerIcebergs());

  it("son los seis de earth/ice, cada uno con su modelo medido", () => {
    expect(SITIOS_POLARES.map((s) => s.id).sort()).toEqual(["ciencias", "convivencia", "cultivo", "entrenamiento", "maestro", "residencias"]);
    for (const s of SITIOS_POLARES) expect(MEDIDAS_POLARES[s.modelo]?.pisos.length, s.modelo).toBeGreaterThan(20);
  });

  it("cada modelo está en public/modelos/polar", async () => {
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { existsSync } = (await import("node:fs")) as { existsSync(p: string): boolean };
    for (const s of [...SITIOS_POLARES, COLOSAL_POLAR]) expect(existsSync(`public/modelos/polar/${s.modelo}.glb.gz`), s.modelo).toBe(true);
  });

  it("cada uno guarda su nodo del plano v04 (cinco, los sitios de los edificios-árbol; el Maestro, el nuevo) y flota a 120 m de él como mucho", () => {
    const nodo = Object.fromEntries(SITIOS_POLARES.map((s) => [s.id, [s.nodo.x, s.nodo.z]]));
    expect(nodo).toEqual({ convivencia: [100, -40], entrenamiento: [300, 50], ciencias: [-50, -230], cultivo: [-260, -130], residencias: [-60, -470], maestro: [-300, -470] });
    const mueve = Object.fromEntries(SITIOS_POLARES.map((s) => [s.id, Math.round(Math.hypot(s.x - s.nodo.x, s.z - s.nodo.z))]));
    expect(mueve).toEqual({ convivencia: 40, entrenamiento: 67, ciencias: 10, cultivo: 45, residencias: 120, maestro: 51 });
  });

  it("sus huellas, con lo que sobresale en lo alto (estandartes, placas), no se tocan: 8 m entre dos edificios y con el colosal, y todas en la calma", () => {
    for (const s of SITIOS_POLARES) {
      const m = MEDIDAS_POLARES[s.modelo]!;
      expect(m.sectores, s.id).toHaveLength(36);
      expect(Math.max(...m.sectores!), s.id).toBeCloseTo(m.radio!, 0);
      // (its farthest piece is past its decks: the clearing, which is its water, does not count it)
      expect(m.radio!, s.id).toBeGreaterThan(Math.max(...m.pisos.flatMap((p) => p.borde.map(([x, z]) => Math.hypot(x, z)))));
      expect(Math.hypot(s.x - LIMITE_POLO.centro.x, s.z - LIMITE_POLO.centro.z) + m.radio!, s.id).toBeLessThan(LIMITE_POLO.radioCalma);
      const g = giroPolar(s);
      for (let a = 0; a < 360; a += 2.5) {
        // a point of its footprint's edge, in the strait
        const r = m.sectores![Math.floor(a / 10)]!;
        const [x, z] = [s.x + Math.sin((a * Math.PI) / 180 + g) * r, s.z + Math.cos((a * Math.PI) / 180 + g) * r];
        for (const o of SITIOS_POLARES) if (o !== s) expect(Math.hypot(x - o.x, z - o.z) - huellaPolar(o, x - o.x, z - o.z), `${s.id} a ${a}° y ${o.id}`).toBeGreaterThan(8);
        expect(Math.hypot(x - COLOSAL_POLAR.x, z - COLOSAL_POLAR.z) - tempanoColosal().r, `${s.id} a ${a}° y el colosal`).toBeGreaterThan(8);
      }
    }
    // its front is the model's +z: towards the colossal
    const s = SITIOS_POLARES[0]!;
    expect(huellaPolar(s, COLOSAL_POLAR.x - s.x, COLOSAL_POLAR.z - s.z)).toBe(Math.max(...[35, 0, 1].map((i) => MEDIDAS_POLARES[s.modelo]!.sectores![i]!)));
  });

  it("solo aquí se apartan cuatro icebergs, enteros y sin tocar a otro: en el polo del dragón siguen donde las fotos", () => {
    expect(Object.keys(ICEBERGS_APARTADOS).sort()).toEqual(["domo-1", "esculpido", "esculpido-2", "torres"]);
    expect(icebergs()).toBe(ICEBERGS_POLARES);
    for (const b of ICEBERGS_POLARES) {
      const era = ICEBERGS.find((q) => q.id === b.id)!;
      const a = ICEBERGS_APARTADOS[b.id];
      expect({ ...b, x: 0, z: 0 }, b.id).toEqual({ ...era, x: 0, z: 0 });
      expect([b.x, b.z], b.id).toEqual(a ? [a.x, a.z] : [era.x, era.z]);
      for (const o of ICEBERGS_POLARES) if (o !== b) expect(Math.hypot(o.x - b.x, o.z - b.z), `${b.id} y ${o.id}`).toBeGreaterThan((o.ancho + b.ancho) * 0.65);
      for (const c of EP.claros) expect(Math.hypot(c.x - b.x, c.z - b.z), `${b.id} en el claro de ${c.x},${c.z}`).toBeGreaterThan(c.r + b.ancho * 0.65);
      expect(Math.hypot(b.x, b.z) + b.ancho * 0.65, b.id).toBeLessThan(LIMITE_POLO.radioCalma);
    }
    expect(icebergEn(285, -470)?.id).toBe("esculpido");
    expect(icebergEn(140, -420)).toBeUndefined();
    ponerIcebergs();
    expect(icebergs()).toBe(ICEBERGS);
    expect(icebergEn(140, -420)?.id).toBe("esculpido");
    ponerIcebergs(ICEBERGS_POLARES);
  });

  it("una tira cubre su contorno: un cuadrado de 10 m son 100 m²", () => {
    const t = tiras([{ x: 0, z: 0 }, { x: 10, z: 0 }, { x: 10, z: 10 }, { x: 0, z: 10 }]);
    expect(t.reduce((s, r) => s + (r.x1 - r.x0) * (r.z1 - r.z0), 0)).toBeCloseTo(100, 5);
  });

  it("cada uno mira al Comandante Solar colosal", () => {
    for (const s of SITIOS_POLARES) {
      const f = enSitio(s, 0, 10);
      expect(Math.hypot(f.x - SOLAR.x, f.z - SOLAR.z), s.id).toBeCloseTo(Math.hypot(s.x - SOLAR.x, s.z - SOLAR.z) - 10, 3);
    }
  });

  it("flotan en agua libre: en su claro no hay tierra, glaciar, acantilado ni iceberg, y no se pisan entre ellos ni al colosal", () => {
    abrirClaros([...EP.claros, CLARO_SOLAR]);
    for (const c of EP.claros) {
      for (let a = 0; a < 360; a += 10)
        for (const k of [0.3, 0.6, 0.9, 1]) {
          const [x, z] = [c.x + Math.sin((a * Math.PI) / 180) * (c.r - 8) * k, c.z + Math.cos((a * Math.PI) / 180) * (c.r - 8) * k];
          expect(["mar", "banquisa"], `${c.x},${c.z} a ${a}° × ${k}: ${lugar(x, z)}`).toContain(lugar(x, z));
          // the sea's bed: no floe there (the colossal's own floe may touch the pack ice to its west: it is walked onto from it)
          if (c.x !== COLOSAL_POLAR.x || c.z !== COLOSAL_POLAR.z) expect(suelo(x, z, O) ?? -99, `${c.x},${c.z} a ${a}° × ${k}`).toBeLessThan(-1);
        }
      for (const d of EP.claros) if (d !== c) expect(Math.hypot(d.x - c.x, d.z - c.z), `${c.x},${c.z} y ${d.x},${d.z}`).toBeGreaterThan(c.r + d.r - 8);
    }
  });

  it("D-TP7: cada edificio es su lámina agrandada entera hasta que su tronco deja 34 m de agua libre, y ningún piso lo pisa: los que lo rodean son anillos", () => {
    // (the plate's water radius, px: 17 m of it is the building's scale; tools/blender/polar_abierto.py `AGUA_LAMINA`)
    const alto = Object.fromEntries(SITIOS_POLARES.map((s) => [s.id, Math.round(MEDIDAS_POLARES[s.modelo]!.alto)]));
    expect(alto).toEqual({ convivencia: 299, entrenamiento: 184, ciencias: 296, cultivo: 298, residencias: 412, maestro: 280 });
    for (const s of SITIOS_POLARES) {
      const m = MEDIDAS_POLARES[s.modelo]!;
      expect(m.tronco.r, s.id).toBe(17);
      // its floors round the axis say their hole: the trunk's outside there (its water and half a metre of wall); it is
      // widest at its foot, as its plate draws it
      const alEje = m.pisos.filter((p) => dentro(p.borde, 0, 0) && p.y > m.tronco.y0 - 1 && p.y < m.tronco.y1 + 1);
      expect(alEje.length, s.id).toBeGreaterThan(0);
      for (const p of alEje) {
        expect(p.hueco, `${s.id} a ${p.y} m`).toBeGreaterThanOrEqual(17.3);
        expect(p.hueco, `${s.id} a ${p.y} m`).toBeLessThan(31);
      }
      for (const f of EP.world.floors.filter((q) => q.id.startsWith(`${s.id}:`))) {
        const [dx, dz] = [Math.max(f.x0 - s.x, 0, s.x - f.x1), Math.max(f.z0 - s.z, 0, s.z - f.z1)];
        // (a floor may meet its wall: never the water she would be in at its height)
        expect(Math.hypot(dx, dz), `${f.id} (${f.area}) a ${f.y} m`).toBeGreaterThan(radioTronco(m, f.y) - 1e-6);
      }
      // …and its water is swum from the sea to its crown: its lumen, round and whole, 17 m and its wall; where the
      // trunk widens (its foot, its crown), wider waters, none more than a metre past the wall
      const cilindros = cilindrosTronco(m);
      expect([cilindros[0]!.y0, cilindros[0]!.y1], s.id).toEqual([-12, m.tronco.y1]);
      expect(cilindros[0]!.r, s.id).toBeGreaterThanOrEqual(17.3);
      expect(cilindros[0]!.r, s.id).toBeLessThan(18.5);
      const aguas = EP.world.waters.filter((w) => w.area === `${s.id}:tronco`);
      const ancho = Math.max(...cilindros.map((c) => c.r));
      for (const w of aguas) expect(Math.hypot(Math.max(s.x - w.x0, w.x1 - s.x), Math.max(s.z - w.z0, w.z1 - s.z)), w.id).toBeLessThan(ancho + 1);
      let y = 0;
      const T = new TerrenoArboles({ suelo: (x, z) => suelo(x, z, O), agua: () => 0, techo: () => undefined }, EP.world, EP.cajas, () => y);
      for (y = 1; y < m.tronco.y1 - 2; y += 7)
        for (let a = 0; a < 16; a++)
          for (const r of [0, 9, 16.9, radioTronco(m, y) - 0.05]) {
            const [x, z] = [s.x + Math.cos((a * Math.PI) / 8) * r, s.z + Math.sin((a * Math.PI) / 8) * r];
            // she floats where she is, at any height of it and out to its wall (beside its lumen, where the trunk
            // narrows over her, the water ends: at most half a metre under her feet)
            const h = T.agua(x, z)!;
            if (r < 17) expect(h, `${s.id} a ${y} m de alto, a ${a}, a ${r.toFixed(1)} m`).toBeCloseTo(Math.min(y + 1.3, m.tronco.y1), 5);
            expect(h, `${s.id} a ${y} m de alto, a ${a}, a ${r.toFixed(1)} m`).toBeGreaterThan(y - 0.51);
          }
      // beside its lumen, at its foot, she rises as far as the trunk is that wide (not only to where its widest step ends)
      const real = (h: number): number => (m.tronco.perfil ?? []).reduce((r, [py, pr]) => (py <= h ? pr : r), m.tronco.perfil?.[0]?.[1] ?? 17.5);
      for (const r of [18.5, 19.5, 21, 23, 25]) {
        let sube = 0;
        for (y = -1; y < m.tronco.y1; y += 0.25) {
          if (T.agua(s.x + r, s.z) !== y + 1.3) break;
          sube = y;
        }
        // (where she stops, the trunk above her is narrower than where she is, or she is at its crown)
        if (sube < m.tronco.y1 - 2) expect(real(sube + 4), `${s.id} a ${r} m del eje: se queda a ${sube} m`).toBeLessThan(r + 1);
        if (r < real(m.tronco.y0 + 1) - 1) expect(sube, `${s.id} a ${r} m del eje`).toBeGreaterThan(m.tronco.y0);
      }
      // in its lumen she is never held by a lower water: up to the crown
      for (y = -1; y < m.tronco.y1 - 1.3; y += 0.25) expect(T.agua(s.x + 12, s.z - 11), `${s.id} a ${y}`).toBeCloseTo(y + 1.3, 5);
    }
  });

  it("una tira no entra en el hueco de su piso", () => {
    const b = [{ x: -10, z: -10 }, { x: 10, z: -10 }, { x: 10, z: 10 }, { x: -10, z: 10 }];
    const t = tiras(b, 1, { x: 0, z: 0, r: 5 });
    for (const q of t) expect(Math.hypot(Math.max(q.x0, 0, -q.x1), Math.max(q.z0, 0, -q.z1))).toBeGreaterThan(5 - 1e-9);
    const area = t.reduce((a, q) => a + (q.x1 - q.x0) * (q.z1 - q.z0), 0);
    expect(area).toBeLessThan(400 - Math.PI * 25);
    expect(area).toBeGreaterThan(400 - Math.PI * 25 - 14); // (what its steps round the circle lose)
    expect(tiras(b, 1).reduce((a, q) => a + (q.x1 - q.x0) * (q.z1 - q.z0), 0)).toBeCloseTo(400, 6);
  });

  it("caben en la calma de la ventisca", () => {
    for (const c of EP.claros) expect(Math.hypot(c.x - LIMITE_POLO.centro.x, c.z - LIMITE_POLO.centro.z) + c.r - 8, `${c.x},${c.z}`).toBeLessThan(LIMITE_POLO.radioCalma);
  });

  it("se sube a bordo por el muelle: del pontón a la cubierta por su torre de escaleras, peldaño a peldaño, sin saltar más de un paso", () => {
    abrirClaros([...EP.claros, CLARO_SOLAR]);
    for (const s of SITIOS_POLARES) {
      let y = 0;
      const T = new TerrenoArboles({ suelo: (x, z) => suelo(x, z, O), agua: () => 0, techo: () => undefined }, EP.world, EP.cajas, () => y);
      const m = MEDIDAS_POLARES[s.modelo]!;
      const muelle = m.pisos.find((p) => p.nombre === "Muelle")!;
      const cubierta = m.pisos.find((p) => p.nombre === "Cubierta")!;
      expect(cubierta.y, s.id).toBeGreaterThan(15); // (a deck of a building this size is this high over the sea)
      // its stairs are people's: steps of 0,32 m, in flights
      const pasos = m.pisos.filter((p) => p.paso && p.y > muelle.y && p.y < cubierta.y).map((p) => p.y).sort((a, b) => a - b);
      for (let i = 1; i < pasos.length; i++) expect(pasos[i]! - pasos[i - 1]!, `${s.id}: peldaño a ${pasos[i]} m`).toBeLessThan(0.45);
      // she walks from the pontoon's middle wherever a step takes her (0,25 m at a time, never more than 0,6 m up or down)
      const c0 = enSitio(s, muelle.borde.reduce((t, q) => t + q[0], 0) / muelle.borde.length, muelle.borde.reduce((t, q) => t + q[1], 0) / muelle.borde.length);
      const P = 0.25;
      const visto = new Map<string, number>();
      const cola: [number, number, number][] = [[0, 0, muelle.y]];
      visto.set("0,0", muelle.y);
      let arriba = muelle.y;
      while (cola.length && arriba < cubierta.y - 0.01) {
        const [i, j, h] = cola.pop()!;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const k = `${i + a},${j + b}`;
          y = h;
          const n = T.suelo(c0.x + (i + a) * P, c0.z + (j + b) * P);
          if (n === undefined || n < 0.2 || Math.abs(n - h) > 0.6 || (visto.get(k) ?? -1) >= n) continue;
          visto.set(k, n);
          cola.push([i + a, j + b, n]);
          arriba = Math.max(arriba, n);
        }
      }
      expect(arriba, s.id).toBeCloseTo(cubierta.y, 1);
    }
  });

  it("cada estación tiene su plataforma sobre su piso, con sitio para estar de pie, y su carril fuera, libre hasta el cielo de las alfombras", () => {
    for (const s of SITIOS_POLARES) {
      const suyas = EP.estaciones.filter((e) => e.tower === s.id);
      expect(suyas.length, s.id).toBeGreaterThan(4);
      expect(suyas.filter((e) => e.kind === "pie").length, s.id).toBe(1);
      expect(suyas.filter((e) => e.kind === "copa").length, s.id).toBe(1);
      expect(new Set(suyas.map((e) => e.id)).size).toBe(suyas.length);
      for (const e of suyas) {
        const sobre = (x: number, z: number) => EP.world.floors.filter((f) => f.y > e.y + 0.5 && x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1).map((f) => f.y);
        expect(EP.world.floors.some((f) => f.area === e.area && Math.abs(f.y - e.y) < 0.01 && e.x >= f.x0 && e.x <= f.x1 && e.z >= f.z0 && e.z <= f.z1), e.id).toBe(true);
        expect(Math.min(Infinity, ...sobre(e.x, e.z)) - e.y, `${e.id}: una losa encima`).toBeGreaterThan(2.5);
        expect(sobre(e.lane.x, e.lane.z), `${e.id}: su carril`).toEqual([]);
        expect(e.lane.hi, e.id).toBe(CIELO_POLAR_M);
        expect(e.lane.lo, e.id).toBeLessThan(e.lane.hi);
        // D-TP7: a ring deck has no floor over its hole, but that is the trunk's water, not sky: no lane goes up it
        for (const q of [e, e.lane]) expect(EP.world.waters.some((w) => w.area === `${s.id}:tronco` && q.x >= w.x0 - 1 && q.x <= w.x1 + 1 && q.z >= w.z0 - 1 && q.z <= w.z1 + 1), `${e.id}: en el tronco`).toBe(false);
        // no other station of the building on the same pad (its window would open instead)
        for (const o of suyas) if (o !== e) expect(Math.abs(o.y - e.y) < 1.3 && Math.hypot(o.x - e.x, o.z - e.z) < 9, `${e.id} y ${o.id}`).toBe(false);
      }
    }
  });

  it("de cualquier estación se vuela a cualquier otra del edificio, y de cubierta a cubierta, sin pasar del cielo de las alfombras ni salir de sus carriles", () => {
    const w = { ...EP.world, towers: EP.torres };
    const pares = SITIOS_POLARES.flatMap((s) => {
      const suyas = EP.estaciones.filter((e) => e.tower === s.id);
      return suyas.flatMap((a) => suyas.filter((b) => b !== a).map((b) => [a, b] as const));
    });
    const pies = EP.estaciones.filter((e) => e.kind === "pie");
    for (const a of pies) for (const b of pies) if (a !== b) pares.push([a, b]);
    for (const [a, b] of pares) {
      const ruta = carpetRoute(w, a, b, CIELO_POLAR_M);
      expect(ruta.length, `${a.id} → ${b.id}`).toBeGreaterThan(1);
      expect(Math.max(...ruta.map((p) => p.y)), `${a.id} → ${b.id}`).toBeLessThanOrEqual(CIELO_POLAR_M + 0.01);
    }
  });

  it("el Comandante Solar colosal está en su nodo, sobre su témpano: se camina, tiene su claro y su estación de alfombras, a la que se vuela desde cada cubierta", () => {
    const m = MEDIDAS_POLARES[COLOSAL_POLAR.modelo]!;
    expect(m.alto).toBeGreaterThan(150); // the study's, at the plates' measure (0,2 m a pixel)
    expect([COLOSAL_POLAR.x, COLOSAL_POLAR.z]).toEqual([SOLAR.x, SOLAR.z]);
    const t = m.pisos[0]!;
    const r = Math.max(...t.borde.map(([x, z]) => Math.hypot(x, z)));
    const T = new TerrenoArboles({ suelo: (x, z) => suelo(x, z, O), agua: () => 0, techo: () => undefined }, EP.world, EP.cajas, () => t.y + 1);
    // across its snow, edge to edge, on one level
    for (let q = -r + 1; q < r - 1; q += 0.5) {
      expect(T.suelo(SOLAR.x + q, SOLAR.z), `x ${q}`).toBeCloseTo(t.y, 2);
      expect(T.suelo(SOLAR.x, SOLAR.z + q), `z ${q}`).toBeCloseTo(t.y, 2);
    }
    expect(EP.claros.some((c) => c.x === SOLAR.x && c.z === SOLAR.z && c.r >= Math.max(r, CLARO_SOLAR.r))).toBe(true);
    const e = EP.estaciones.filter((q) => q.tower === COLOSAL_POLAR.id);
    expect(e.map((q) => [q.kind, q.reach])).toEqual([["pie", "santuario"]]);
    expect(Math.hypot(e[0]!.x - SOLAR.x, e[0]!.z - SOLAR.z)).toBeLessThan(r - 1); // its pad, on the snow
    expect(Math.hypot(e[0]!.lane.x - SOLAR.x, e[0]!.lane.z - SOLAR.z)).toBeGreaterThan(r + 1); // its lane, off it
    expect(EP.areas.some((a) => a.id === e[0]!.area)).toBe(true);
  });

  it("quien nada sube al témpano y a los pontones de los muelles (hasta 0,8 m sobre el mar); quien bucea pasa por debajo", () => {
    const t = tempanoColosal();
    const base = { suelo: (p: number, q: number) => suelo(p, q, O), agua: () => 0, techo: () => undefined };
    const [x, z] = [SOLAR.x + t.r - 20, SOLAR.z]; // (east of it: open sea under it)
    expect(suelo(x, z, O)).toBeLessThan(-1);
    const en = (y: number, salir?: number) => new TerrenoArboles(base, EP.world, EP.cajas, () => y, salir);
    expect(en(-1.3, 0.8).suelo(x, z)).toBe(t.bordo); // floating at the sea's top: the snow is before her
    expect(en(-5, 0.8).suelo(x, z)).toBeLessThan(-1); // diving: under it, to the wombs of the insignias
    expect(en(-1.3).suelo(x, z)).toBeLessThan(-1); // (without it, as in the polo of the dragon: a floor a step over her feet only)
    for (const s of SITIOS_POLARES) {
      const muelles = MEDIDAS_POLARES[s.modelo]!.pisos.filter((p) => p.nombre === "Muelle");
      expect(muelles.length, s.id).toBeGreaterThan(0);
      for (const m of muelles) {
        const c = enSitio(s, m.borde.reduce((n, q) => n + q[0], 0) / m.borde.length, m.borde.reduce((n, q) => n + q[1], 0) / m.borde.length);
        expect(m.y, s.id).toBeLessThanOrEqual(0.8);
        expect(en(-1.3, 0.8).suelo(c.x, c.z), s.id).toBeCloseTo(m.y, 2);
      }
    }
  });

  it("las alfombras rodean al colosal: ninguna ruta entre cubiertas, ni a su témpano, pasa por su cuerpo", () => {
    const w = { ...EP.world, towers: EP.torres };
    const pies = EP.estaciones.filter((e) => e.kind === "pie");
    expect(pies).toHaveLength(7);
    for (const a of pies)
      for (const b of pies) {
        if (a === b) continue;
        const ruta = carpetRoute(w, a, b, CIELO_POLAR_M);
        for (let i = 1; i < ruta.length; i++) {
          const [p, q] = [ruta[i - 1]!, ruta[i]!];
          const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z)));
          for (let k = 0; k <= n; k++) {
            const [px, py, pz] = [p.x + ((q.x - p.x) * k) / n, p.y + ((q.y - p.y) * k) / n, p.z + ((q.z - p.z) * k) / n];
            if (py > 8) expect(Math.max(Math.abs(px - SOLAR.x), Math.abs(pz - SOLAR.z)), `${a.id} → ${b.id}`).toBeGreaterThan(30);
          }
        }
      }
  });

  it("las salas del Centro de Entrenamiento son las de sus fichas", () => {
    const salas = EP.areas.filter((a) => a.id.startsWith("entrenamiento:")).map((a) => a.label).join(" · ");
    for (const n of ["Fuerza", "Cardio", "Calistenia", "Yoga", "Dojo", "Ring", "Vestuarios", "Recuperación"]) expect(salas, n).toContain(n);
  });
});
