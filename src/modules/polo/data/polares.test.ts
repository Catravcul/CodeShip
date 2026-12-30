import { describe, expect, it } from "vitest";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { carpetRoute } from "@modules/sanctuary-one/data/alfombras";
import { abrirClaros, lugar, suelo } from "../domain/hielo";
import { CLARO_SOLAR, SOLAR } from "../domain/comandante-solar";
import { TerrenoArboles } from "../domain/terreno-arboles";
import { edificiosPolares, enSitio, SITIOS_POLARES, tiras } from "./polares";
import { MEDIDAS_POLARES } from "./polares-pisos";

const O = { charcasLiquidas: false, araosEnCornisa: false, guaridas: false, nidosGaviota: false };

describe("los edificios polares en el estrecho (plano maestro v04)", () => {
  const EP = edificiosPolares();

  it("son los seis de earth/ice, cada uno con su modelo medido", () => {
    expect(SITIOS_POLARES.map((s) => s.id).sort()).toEqual(["ciencias", "convivencia", "cultivo", "entrenamiento", "maestro", "residencias"]);
    for (const s of SITIOS_POLARES) expect(MEDIDAS_POLARES[s.modelo]?.pisos.length, s.modelo).toBeGreaterThan(20);
  });

  it("cada modelo está en public/modelos/polar", async () => {
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { existsSync } = (await import("node:fs")) as { existsSync(p: string): boolean };
    for (const s of SITIOS_POLARES) expect(existsSync(`public/modelos/polar/${s.modelo}.glb.gz`), s.modelo).toBe(true);
  });

  it("están en los nodos del plano v04: cinco, los sitios de los edificios-árbol; el Maestro, en el nuevo", () => {
    const en = Object.fromEntries(SITIOS_POLARES.map((s) => [s.id, [s.x, s.z]]));
    expect(en).toEqual({ convivencia: [100, -40], entrenamiento: [300, 50], ciencias: [-50, -230], cultivo: [-260, -130], residencias: [-60, -470], maestro: [-300, -470] });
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
          expect(suelo(x, z, O) ?? -99, `${c.x},${c.z} a ${a}° × ${k}`).toBeLessThan(-1); // the sea's bed: no floe there
        }
      for (const d of [...EP.claros, CLARO_SOLAR]) if (d !== c) expect(Math.hypot(d.x - c.x, d.z - c.z), `${c.x},${c.z} y ${d.x},${d.z}`).toBeGreaterThan(c.r + d.r - 8);
    }
  });

  it("caben en la calma de la ventisca", () => {
    for (const c of EP.claros) expect(Math.hypot(c.x - LIMITE_POLO.centro.x, c.z - LIMITE_POLO.centro.z) + c.r - 8, `${c.x},${c.z}`).toBeLessThan(LIMITE_POLO.radioCalma);
  });

  it("se sube a bordo por el muelle: del pontón a la cubierta, peldaño a peldaño, sin saltar más de un paso", () => {
    abrirClaros([...EP.claros, CLARO_SOLAR]);
    for (const s of SITIOS_POLARES) {
      let y = 0;
      const T = new TerrenoArboles({ suelo: (x, z) => suelo(x, z, O), agua: () => 0, techo: () => undefined }, EP.world, EP.cajas, () => y);
      const m = MEDIDAS_POLARES[s.modelo]!;
      const muelle = m.pisos.find((p) => p.nombre === "Muelle")!;
      const cubierta = m.pisos.find((p) => p.nombre === "Cubierta")!;
      const medio = (b: readonly (readonly [number, number])[]) => [b.reduce((t, q) => t + q[0], 0) / b.length, b.reduce((t, q) => t + q[1], 0) / b.length] as const;
      const [mx, mz] = medio(muelle.borde);
      const r = Math.hypot(mx, mz);
      y = muelle.y;
      // walking straight in from the pontoon's middle to the deck's edge
      for (let d = r; d > Math.hypot(...medio(cubierta.borde)) + 8; d -= 0.25) {
        const p = enSitio(s, (mx / r) * d, (mz / r) * d);
        const h = T.suelo(p.x, p.z);
        expect(h, `${s.id} a ${d.toFixed(1)} m`).toBeDefined();
        expect(Math.abs(h! - y), `${s.id} a ${d.toFixed(1)} m: de ${y} a ${h}`).toBeLessThan(0.61);
        y = h!;
        if (y === cubierta.y) break;
      }
      expect(y, s.id).toBeCloseTo(cubierta.y, 1);
    }
  });

  it("cada piso con estación tiene su plataforma sobre él y su carril fuera, libre; y de la cubierta se vuela a todos", () => {
    for (const s of SITIOS_POLARES) {
      const suyas = EP.estaciones.filter((e) => e.tower === s.id);
      expect(suyas.length, s.id).toBeGreaterThan(4);
      expect(suyas.filter((e) => e.kind === "pie").length, s.id).toBe(1);
      expect(new Set(suyas.map((e) => e.id)).size).toBe(suyas.length);
      for (const e of suyas) {
        expect(EP.world.floors.some((f) => f.area === e.area && Math.abs(f.y - e.y) < 0.01 && e.x >= f.x0 && e.x <= f.x1 && e.z >= f.z0 && e.z <= f.z1), e.id).toBe(true);
        expect(e.lane.hi, e.id).toBeGreaterThan(e.lane.lo);
      }
      const pie = suyas.find((e) => e.kind === "pie")!;
      for (const e of suyas) if (e !== pie) expect(carpetRoute({ ...EP.world, towers: [] }, pie, e).length, e.id).toBeGreaterThan(1);
    }
  });

  it("las salas del Centro de Entrenamiento son las de sus fichas", () => {
    const salas = EP.areas.filter((a) => a.id.startsWith("entrenamiento:")).map((a) => a.label).join(" · ");
    for (const n of ["Fuerza", "Cardio", "Calistenia", "Yoga", "Dojo", "Ring", "Vestuarios", "Recuperación"]) expect(salas, n).toContain(n);
  });
});
