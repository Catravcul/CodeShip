import { describe, expect, it } from "vitest";
import { arbolesPolo } from "@modules/polo/data/arboles-polo";
import { ICEBERGS_POLARES, edificiosPolares } from "@modules/polo/data/polares";
import { dondeFuera } from "@modules/polo/domain/hogares";
import { apartar, hogaresPolo } from "@modules/polo/domain/hogares";
import { TRATOS_POLO } from "@modules/polo/data/tratos-polo";
import { SOLAR } from "@modules/polo/domain/comandante-solar";
import { lugar, ponerIcebergs } from "@modules/polo/domain/hielo";
import { corners } from "@modules/nubes-abierto/domain/modelo.test-util";
import { Solidos } from "@modules/nubes-abierto/domain/solidos";
import { NODOS, PARADA_ISLA, giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { altura as alturaNubes } from "@modules/nubes-abierto/domain/terreno";
import { agua as aguaOasis, suelo as sueloOasis, techo as techoOasis } from "@modules/oasis/domain/caverna";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { buildMolinos } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { sueloFondo } from "@modules/aerial-sanctuary/domain/terreno-fosa";
import { altura as alturaSabana } from "@modules/sabana/domain/relieve";
import { ESCENARIOS } from "@modules/levels/data/escenarios";
import { WORLD_SCALE } from "@core/scale";
import { PASO, dondeVaEn, type QuienVa } from "../domain/horario";
import { ANDEN, PARADAS_NUBES, SIN_TURISMO, TURISMO, orillasTurismo, paradasNubes, type IdTurismo, type ParadaTurismo, type SitioTurismo } from "../data/santuarios";
import { PLANTA } from "../data/terminal";
import { enTerminal, planTurismo } from "./plan";
import { POR_PARADA, Turistas } from "./turistas";

const S3 = buildLayout(WORLD_SCALE, "nubes");
const MONTANA = S3.world.grounds![0]!;
/** The ground each one stands on, and its roof if it has one. */
const SUELOS: Readonly<Record<IdTurismo, { readonly suelo: (x: number, z: number) => number; readonly techo?: (x: number, z: number) => number; readonly paradas?: readonly ParadaTurismo[] }>> = {
  sabana: { suelo: alturaSabana },
  "polo-dragon": { suelo: () => 0 },
  "terreno-polar": { suelo: () => 0 },
  nubes: { suelo: (x, z) => alturaNubes(x, z), paradas: paradasNubes(NODOS, giroDe) },
  oasis: { suelo: (x, z) => sueloOasis(x, z) ?? 999, techo: techoOasis },
  fondo: { suelo: sueloFondo },
  reino: { suelo: () => 0 },
  isla: { suelo: (x, z) => MONTANA.heightAt(x, z) ?? -9 },
};
const PLANES = (Object.keys(TURISMO) as IdTurismo[]).map((id) => [id, planTurismo(TURISMO[id] as SitioTurismo, SUELOS[id].suelo, SUELOS[id].paradas)] as const);

describe("la Terminal, los vehículos y los turistas en cada mundo abierto (Berón 2027-01-02)", () => {
  it("todos los del menú los tienen, o está dicho por qué no", () => {
    for (const e of ESCENARIOS) expect(e.id in TURISMO || e.id in SIN_TURISMO || e.id === "earth-medium", e.id).toBe(true);
  });
  it.each(PLANES)("%s: cada uno acaba su ronda antes de empezar otra, sin saltos", (_, p) => {
    const { cada, lineas } = p.horario;
    for (const q of Object.keys(lineas) as QuienVa[]) {
      const ws = lineas[q];
      expect(ws.at(-1)!.desde + ws.at(-1)!.dura, q).toBeLessThan(ws[0]!.desde + cada);
      for (let t = 0; t < cada; t += 0.1) {
        const [a, b] = [dondeVaEn(p.horario, q, t), dondeVaEn(p.horario, q, t + 0.1)];
        if (!a || !b) continue;
        expect(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), `${q} a los ${t.toFixed(1)} s`).toBeLessThan(PASO.nave * 0.2);
        expect(Math.abs(Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw))), `giro de ${q} a los ${t.toFixed(1)} s`).toBeLessThan(0.3);
      }
    }
  });
  it.each(PLANES)("%s: con la nave en la pista, los tres vehículos la esperan en la Terminal", (_, p) => {
    for (const t of [p.horario.nave.llega + 1, p.horario.nave.sale - 1]) {
      expect(dondeVaEn(p.horario, "nave", t)!.vuela).toBe(false);
      for (const q of ["bus", "ambulancia", "bomberos"] as const) {
        const v = dondeVaEn(p.horario, q, t)!;
        expect(v.vuela, q).toBe(false);
        expect(Math.hypot(v.x - p.sitio.terminal.x, v.z - p.sitio.terminal.z), q).toBeLessThan(PLANTA.r * p.sitio.terminal.k);
      }
    }
  });
  it.each(PLANES)("%s: ningún vehículo pasa por donde está otro", (_, p) => {
    const qs = Object.keys(p.horario.lineas) as QuienVa[];
    for (let t = 0; t < p.horario.cada; t += 0.25) {
      const en = qs.flatMap((q) => dondeVaEn(p.horario, q, t) ?? []);
      en.forEach((a, i) => en.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), `a los ${t} s`).toBeGreaterThan(8)));
    }
  });
  it.each(PLANES)("%s: los turistas suben al bus antes de que salga y a la nave antes de que despegue, y se les ve en las paradas", (_, p) => {
    const g = new Turistas({ terminal: p.sitio.terminal, y: p.y, cada: p.horario.cada, nave: p.horario.nave, bus: p.bus, corro: ANDEN.r - 2 });
    expect(g.suben).toBeLessThan(p.bus[0]!.sale);
    expect(g.embarcan).toBeLessThan(p.horario.nave.sale);
    for (const e of p.bus.slice(1, -1)) {
      const n = Array.from({ length: g.cuantos }, (_, j) => ({ j, w: g.en(j, e.sale + 5) })).filter(({ w }) => w && Math.hypot(w.x - e.parada.x, w.z - e.parada.z) < ANDEN.r);
      expect(new Set(n.map(({ j }) => g.cara(j, 4))).size, e.parada.nombre).toBe(POR_PARADA);
      expect(n.length, e.parada.nombre).toBe(POR_PARADA);
    }
  });
  it.each(PLANES)("%s: nadie atraviesa el suelo ni el techo, y las paradas y la Terminal caben en su sitio", (id, p) => {
    const { suelo, techo } = SUELOS[id];
    const agua = id === "oasis" ? aguaOasis : undefined;
    const llano = (x: number, z: number, r: number): number => {
      const ys = Array.from({ length: 33 }, (_, k) => suelo(x + Math.cos(k * 0.393) * r * (k > 15 ? 1 : 0.5), z + Math.sin(k * 0.393) * r * (k > 15 ? 1 : 0.5)));
      return Math.max(...ys) - Math.min(...ys);
    };
    if (id !== "nubes") for (const q of p.paradas) {
      expect(llano(q.x, q.z, ANDEN.r), q.nombre).toBeLessThan(1);
      expect(agua?.(q.x, q.z), q.nombre).toBeUndefined();
    }
    const { terminal: T } = p.sitio;
    const c = enTerminal(T, 0, { ...PLANTA, y: 0 });
    if (T.base === "tierra") expect(llano(c.x, c.z, PLANTA.r * T.k)).toBeLessThan(3.2);
    for (const q of Object.keys(p.horario.lineas) as QuienVa[]) for (let t = 0; t < p.horario.cada; t += 0.5) {
      const v = dondeVaEn(p.horario, q, t);
      if (!v?.vuela || (q === "nave" && v.y < 0)) continue;
      if (Math.hypot(v.x - c.x, v.z - c.z) > PLANTA.r * T.k) expect(v.y, `${q} a los ${t} s`).toBeGreaterThan(suelo(v.x, v.z) - 0.6);
      if (techo) expect(v.y + 6, `${q} a los ${t} s`).toBeLessThan(techo(v.x, v.z));
    }
  });
  it.each(PLANES.filter(([id]) => id === "reino" || id === "isla"))("%s: nadie roza lo construido, ni la Terminal cae sobre ello", (id, p) => {
    type Caja = { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number; readonly y0: number; readonly y1: number };
    const todo: Caja[] = [...S3.world.solids, ...S3.world.floors.map((f) => ({ ...f, y0: f.y - 0.5, y1: f.y }))];
const M = buildMolinos(id as "reino" | "isla", WORLD_SCALE);
    const cajas = [...todo.filter((c) => (id === "reino" ? c.y1 > 300 : c.y0 < 300)), ...M.torres.world.solids, ...M.mecanismos.map((m) => m.gondola)];
    const mal = new Set<string>();
    const mira = (que: string, x: number, y: number, z: number, r: number): void => {
      for (const c of cajas) if (x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1 && y + 4 > c.y0 && y + 0.2 < c.y1) return void mal.add(`${que}, con lo de ${c.x0.toFixed(0)}..${c.x1.toFixed(0)}, ${c.y0.toFixed(0)}..${c.y1.toFixed(0)}, ${c.z0.toFixed(0)}..${c.z1.toFixed(0)}`);
      for (const m of M.mecanismos) if (Math.abs(x - m.hub.x) < 8 + r && Math.hypot(y - m.hub.y, z - m.hub.z) < m.rotorR + 6) mal.add(`${que}, con el rotor de ${m.building}`);
    };
    for (const q of Object.keys(p.horario.lineas) as QuienVa[]) for (let t = 0; t < p.horario.cada; t += 0.25) {
      const v = dondeVaEn(p.horario, q, t);
      if (v) mira(`${q} a los ${t} s, a ${v.y.toFixed(0)} m`, v.x, v.y, v.z, q === "nave" ? 8 : 3);
    }
    const { terminal: T } = p.sitio;
    for (let a = 0; a < 24; a++) for (const e of [0, 0.5, 1]) for (const y of id === "reino" ? [-30, 0, 20, 40] : [0, 20, 40]) mira("la Terminal", T.x + Math.cos(a) * PLANTA.r * T.k * e, p.y + y, T.z + Math.sin(a) * PLANTA.r * T.k * e, 3);
    expect([...mal].slice(0, 12).join("; ")).toBe("");
    if (id === "reino") for (const q of p.paradas) expect(S3.world.floors.some((f) => q.x - ANDEN.r > f.x0 && q.x + ANDEN.r < f.x1 && q.z - ANDEN.r > f.z0 && q.z + ANDEN.r < f.z1 && Math.abs(f.y + ANDEN.alto - q.y) < 0.1), q.nombre).toBe(true);
  });
  it.each(PLANES.filter(([id]) => id === "polo-dragon" || id === "terreno-polar"))("%s: nadie roza sus edificios, y todo flota en agua libre de icebergs", (id, p) => {
    const { world } = id === "polo-dragon" ? arbolesPolo() : edificiosPolares();
    const cajas = [...world.solids, ...world.floors.map((f) => ({ ...f, y0: f.y - 0.5, y1: f.y })), ...world.waters.map((w) => ({ ...w, y0: w.yBottom, y1: w.yTop }))];
    const mal = new Set<string>();
    const mira = (que: string, v: { readonly x: number; readonly y: number; readonly z: number }, r: number): void => {
      if (Math.hypot(v.x - SOLAR.x, v.z - SOLAR.z) < 60 + r && v.y < 200) mal.add(`${que}, con el Comandante Solar`);
      const c = cajas.find((q) => v.x + r > q.x0 && v.x - r < q.x1 && v.z + r > q.z0 && v.z - r < q.z1 && v.y + 4 > q.y0 && v.y + 0.2 < q.y1);
      if (c) mal.add(`${que}, con lo de ${c.x0.toFixed(0)}, ${c.y0.toFixed(0)}..${c.y1.toFixed(0)}, ${c.z0.toFixed(0)}`);
    };
    for (const q of Object.keys(p.horario.lineas) as QuienVa[]) for (let t = 0; t < p.horario.cada; t += 0.5) {
      const v = dondeVaEn(p.horario, q, t);
      if (v) mira(`${q} a los ${t} s, a ${v.y.toFixed(0)} m`, v, q === "nave" ? 8 : 3);
    }
    ponerIcebergs(id === "terreno-polar" ? ICEBERGS_POLARES : undefined);
    const { terminal: T } = p.sitio;
    for (const [que, c, r] of [["la Terminal", enTerminal(T, 0, { ...PLANTA, y: 0 }), PLANTA.r * T.k] as const, ...p.paradas.map((q) => [q.nombre, q, ANDEN.r] as const)])
      for (let a = 0; a < 16; a++) for (const e of [0, 0.5, 1]) {
        const [x, z] = [c.x + Math.cos(a * 0.393) * r * e, c.z + Math.sin(a * 0.393) * r * e];
        if (!["mar", "tempano"].includes(lugar(x, z))) mal.add(`${que}: ${lugar(x, z)}`);
        mira(que, { x, y: 0.5, z }, 1);
      }
    ponerIcebergs(undefined);
    expect([...mal].slice(0, 6)).toEqual([]);
  });
  const nubes = PLANES.find(([id]) => id === "nubes")![1];
  for (const n of NODOS)
    it(`nubes, ${n.nombre}: nadie atraviesa su edificio y se para en suelo libre`, () => {
      const s = new Solidos(corners(`nubes-${n.id}`, ["", "-vidrio", "-mini", "-tela"].map((k) => `nubes-${n.id}${k}`), "nubes"), undefined, 92);
      const mal = new Set<string>();
      const q = PARADAS_NUBES[n.id];
      const u = PARADA_ISLA[n.id]!;
      if (q) {
        for (let k = 0; k < 24; k++) for (const r of [2, 4]) {
          const t = s.tramos(q.x + Math.cos(k * 0.262) * r, q.z + Math.sin(k * 0.262) * r).at(-1);
          if (t === undefined || Math.abs(t - q.y) > 0.5) mal.add(`su sitio: ${t}`);
        }
        if (Math.hypot(q.x - u.x, q.z - u.z) < ANDEN.r + 2) mal.add("en la parada de las alfombras");
      }
      const [c, e] = [Math.cos(giroDe(n)), Math.sin(giroDe(n))];
      for (const quien of Object.keys(nubes.horario.lineas) as QuienVa[]) for (let t = 0; t < nubes.horario.cada; t += 0.25) {
        const p = dondeVaEn(nubes.horario, quien, t);
        if (!p?.vuela || Math.hypot(p.x - n.x, p.z - n.z) > 95) continue;
        const [a, b] = [p.x - n.x, p.z - n.z];
        for (const [i, j] of [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]] as const) {
          const v = s.tramos(a * c - b * e + i, a * e + b * c + j);
          for (let k = 0; k < v.length; k += 2) if (v[k]! < p.y - n.y + 4 && v[k + 1]! > p.y - n.y + 0.6) mal.add(`${quien} a los ${t} s, a ${(p.y - n.y).toFixed(0)} m`);
        }
      }
      expect([...mal].slice(0, 6).join("; ")).toBe("");
    });
  it.each(["polo-dragon", "terreno-polar"] as const)("%s: el oso nómada no se acerca a la Terminal ni a las paradas a menos de lo que ataca", (id) => {
    const evita = [...(id === "terreno-polar" ? edificiosPolares().claros : []), ...orillasTurismo(TURISMO[id])];
    for (const h of hogaresPolo()) for (const f of h.fuera) if (f.modo === "nomada") for (let t = 0; t < 120; t += 0.1) {
      const p = apartar(dondeFuera(f, t), 0, evita);
      const d = Math.min(...TURISMO[id].paradas.map((q) => Math.hypot(p.x - q.x, p.z - q.z) - ANDEN.r), Math.hypot(p.x - TURISMO[id].terminal.x, p.z - TURISMO[id].terminal.z) - PLANTA.r * TURISMO[id].terminal.k);
      expect(d, `${h.especie} a los ${t} min`).toBeGreaterThan(TRATOS_POLO["oso-polar"]!.ataqueM);
    }
  });
});
