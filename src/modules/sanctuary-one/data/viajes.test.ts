import { VARADO } from "./iceberg";
import { describe, expect, it } from "vitest";
import { buildS1Layout, AQUARIUM_AREA, TRUNK_ROOT_Y } from "./layout";
import { model } from "./catalog";
import { GLOBE, globeCell } from "./globo";
import { BASE, WATER_Y, onLand, orillas } from "./site";
import { BUCEO, CANALES, cabeEnTronco, CIMA_AGUA, COMIDA_FAVORITA, COMIDA_MARINA, DEFENSAS_FUENTES, DEFENSAS_S1, SIN_DEFENSA, VELOCIDADES, planViajes } from "./viajes";
import { conductaDe } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { TRAITS } from "./rasgos";

const L = buildS1Layout(1);
const P = planViajes(L.instances, L.towers);
const plans = (tipo: string) => [...P].filter(([, p]) => p.tipo === tipo);

describe("los marinos se pasean por las orillas y suben a la cima bajo el agua (D29, T41)", () => {
  const MARINOS = ["ballena", "orca", "beluga", "foca-anillada", "morsa"];
  // The globe's water, cell by cell (layout.ts makes its boxes of these cells).
  const enGlobo = (x: number, y: number, z: number) => GLOBE.layers.some((l) => l.y0 <= y && l.y1 >= y && l.cells.has(globeCell(x, z).join(",")));
  /** One of each family (its members share its ways). */
  const familias = () => {
    const seen = new Set<unknown>();
    return plans("mar").filter(([, p]) => !seen.has(p.rutas) && !!seen.add(p.rutas));
  };
  const ORILLAS = new Map<number, ReturnType<typeof orillas>>();
  const orillasDe = (deg: number) => (ORILLAS.has(deg) ? ORILLAS.get(deg) : (ORILLAS.set(deg, orillas(deg)), ORILLAS.get(deg)));
  /** Every metre of a way. */
  const tramos = (pts: readonly { x: number; y: number; z: number; modo?: string }[]) =>
    pts.slice(1).flatMap((b, i) => {
      const a = pts[i]!;
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)));
      return Array.from({ length: n }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n, z: a.z + ((b.z - a.z) * k) / n, modo: b.modo }));
    });

  it("hay canales abiertos entre los casquetes hasta el anillo de la anaconda", () => {
    expect(CANALES.length).toBeGreaterThanOrEqual(2);
  });

  it("ningún marino vive en el globo ni pasa por él: su casa, con su cuerpo, queda en el agua junto a la orilla, lejos del hielo y del pie del globo", () => {
    const marinos = L.instances.filter((i) => MARINOS.includes(i.model) && i.wander && !i.wander.climb);
    expect(marinos.some((i) => i.area === AQUARIUM_AREA)).toBe(false);
    expect(new Set(marinos.filter((i) => !/iceberg/.test(i.name ?? "")).map((i) => i.model))).toEqual(new Set(MARINOS));
    for (const i of marinos) {
      if (/iceberg/.test(i.name ?? "")) continue;
      const w = i.wander!;
      const L2 = (model(i.model).size.z * (i.scale ?? 1)) / 2;
      // Its territory and its body: in the sea, neither on the ice nor under the globe's foot, nor far from the shore.
      for (let a = 0; a < 360; a += 15)
        for (const r of [0, w.r + L2]) {
          const x = w.x + r * Math.cos((a * Math.PI) / 180);
          const z = w.z + r * Math.sin((a * Math.PI) / 180);
          expect(onLand(x, z), `${i.name} en el hielo ${Math.round(w.x)},${Math.round(w.z)}`).toBe(false);
          expect(enGlobo(x, -1, z), `${i.name} bajo el globo ${Math.round(w.x)},${Math.round(w.z)}`).toBe(false);
        }
      const deg = (Math.atan2(w.z, w.x) * 180) / Math.PI;
      expect(orillas(deg)!.dentro - Math.hypot(w.x, w.z), i.name).toBeLessThan(65);
    }
  });

  it("cada familia marina va a dos árboles por turnos, paseándose por las orillas de dentro y de fuera, sin pisar hielo ni entrar en el globo, y vuelve a casa", () => {
    const mar = familias();
    expect(new Set(mar.map(([it]) => it.model))).toEqual(new Set(MARINOS));
    for (const [it, p] of mar) {
      // Two trees in turns; the whale (K3), the only tree whose trunk holds it.
      expect(p.rutas.length, it.name).toBe(it.model === "ballena" ? 1 : 2);
      expect(p.horario.vuelve).toBe(true);
      for (const r of p.rutas) {
        const pts = tramos(r.puntos);
        for (const q of pts) {
          expect(enGlobo(q.x, q.y, q.z), `${it.name} en el globo en ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(false);
          if (q.y <= WATER_Y + 0.01) expect(onLand(q.x, q.z), `${it.name} sobre el hielo en ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(false);
        }
        // Along the shores: most of its way in the sea is within 40 m of the ice or the land, on both sides of the caps.
        const sea = pts.filter((q, i) => i % 5 === 0 && q.y <= WATER_Y && q.modo === "nadar");
        const cerca = sea.filter((q) => {
          for (let a = 0; a < 360; a += 30) if (onLand(q.x + 40 * Math.cos(a), q.z + 40 * Math.sin(a))) return true;
          return false;
        });
        expect(cerca.length / sea.length, it.name).toBeGreaterThan(0.6);
        const radio = (q: { x: number; z: number }) => Math.hypot(q.x, q.z);
        const o = (q: { x: number; z: number }) => orillasDe(Math.round((Math.atan2(q.z, q.x) * 180) / Math.PI));
        expect(sea.some((q) => o(q) && radio(q) < o(q)!.dentro), `${it.name}: orilla de dentro`).toBe(true);
        expect(sea.some((q) => o(q) && radio(q) > o(q)!.fuera), `${it.name}: orilla de fuera`).toBe(true);
        expect(r.largo, it.name).toBeGreaterThan(300);
      }
    }
  });

  it("sube por el agua del tronco hasta la cima bajo el agua: pasa bajo el casco de la base, su cuerpo cabe en el tronco y allí le espera su mejor comida", () => {
    // K3: the whale at ×2 (30 m) does not fit the ordinary trunks (30 m) but the crown's tree's (34 m, the Residencia's):
    // it goes up that one; the rest up any. Nobody waits by a base any more (D175's wait).
    const cima = L.towers.find((t) => t.cima)!;
    expect(cabeEnTronco("ballena", L.instances)).toBe(false);
    expect(cabeEnTronco("ballena", L.instances, cima.trunkHalf)).toBe(true);
    for (const m of MARINOS.filter((x) => x !== "ballena")) expect(cabeEnTronco(m, L.instances), m).toBe(true);
    for (const [it, p] of familias().filter(([x]) => x.model === "ballena")) expect(p.destinos, it.name).toEqual([cima.building]);
    for (const [it, p] of familias()) for (const r of p.rutas) expect(r.puntos.some((q) => q.modo === "subir"), it.name).toBe(true);
    for (const [it, p] of familias()) {
      const d = model(it.model).size;
      const L2 = (d.z * (it.scale ?? 1)) / 2;
      p.rutas.forEach((r, k) => {
        const end = r.puntos[r.puntos.length - 1]!;
        const t = L.towers.find((q) => q.building === p.destinos[k])!;
        const TRUNK_HALF = t.trunkHalf;
        const trunk = L.world.waters.find((w) => w.area === `${t.id}:tronco`)!;
        // Under the water at the top, with room for its body all round.
        expect(end.y, it.name).toBeLessThan(trunk.yTop - (d.y * (it.scale ?? 1)) / 2);
        expect(end.y, it.name).toBeGreaterThan(trunk.yTop - CIMA_AGUA.honda);
        expect(Math.hypot(end.x - t.x, end.z - t.z) + L2, it.name).toBeLessThanOrEqual(TRUNK_HALF - 0.5);
        expect(p.superficie![k]).toBeCloseTo(trunk.yTop);
        const food = L.instances.find((q) => q.model === p.comida!.modelo && q.area === `${t.id}:tronco` && Math.hypot(q.x - end.x, q.z - end.z) < 0.01);
        expect(food, `${it.name}: ${p.comida!.que} en ${t.building}`).toBeDefined();
        expect(food!.y).toBeLessThan(end.y);
        // Under the hull and up the trunk: never through the base, always in the trunk's water once above the root.
        for (const q of tramos(r.puntos)) {
          const bajoBase = q.x > t.base.x0 - L2 && q.x < t.base.x1 + L2 && q.z > t.base.z0 - L2 && q.z < t.base.z1 + L2;
          if (bajoBase && q.y > TRUNK_ROOT_Y) expect(Math.hypot(q.x - t.x, q.z - t.z) + L2 <= TRUNK_HALF || q.y < -BASE.hull - (d.y * (it.scale ?? 1)) / 2 - 1, `${it.name} atraviesa la base de ${t.building} en y ${q.y.toFixed(1)}`).toBe(true);
          if (q.y > 0) expect(Math.hypot(q.x - t.x, q.z - t.z) + L2, `${it.name} fuera del tronco`).toBeLessThanOrEqual(TRUNK_HALF);
        }
      });
    }
  });

  it("la mejor comida de cada marino, real y con su fuente; un montón por especie en la cima de cada árbol al que va", () => {
    for (const [id, c] of Object.entries(COMIDA_MARINA)) {
      expect(c.fuente, id).toMatch(/^real/);
      expect(model(c.modelo).group, id).toBe("comida-favorita");
    }
    expect(Object.keys(COMIDA_MARINA).sort()).toEqual([...MARINOS].sort());
  });

  it("cada especie marina respira y bucea como la real, con su fuente; saltan la ballena y la orca (K8: el delfín y el pingüino se guardaron)", () => {
    for (const [id, b] of Object.entries(BUCEO)) {
      expect(b.fuente, id).toMatch(/real|supuesto/);
      expect(b.buceoS).toBeGreaterThan(b.superficieS);
    }
    const saltan = Object.entries(BUCEO).filter(([, b]) => b.saltaCada > 0).map(([id]) => id).sort();
    expect(saltan).toEqual(["ballena", "orca"]);
  });
});

describe("los terrestres viajan entre casquetes e isla y suben a la cima a por su comida favorita (D6)", () => {
  it("cada familia de tierra va a dos árboles por turnos, cruzando casquetes, y su comida le espera arriba", () => {
    const tierra = plans("tierra");
    const species = new Set(tierra.map(([it]) => it.life!.species));
    expect(species).toEqual(new Set(Object.keys(COMIDA_FAVORITA)));
    for (const [it, p] of tierra) {
      expect(p.rutas.length).toBe(2);
      for (const r of p.rutas) {
        const end = r.puntos[r.puntos.length - 1]!;
        const t = L.towers.find((q) => Math.hypot(q.x - end.x, q.z - end.z) < 16)!;
        expect(t, it.name).toBeDefined();
        expect(end.y).toBeCloseTo(t.rootHeight);
        const food = L.instances.find((q) => q.model === p.comida!.modelo && Math.hypot(q.x - end.x, q.z - end.z) < 0.01 && Math.abs(q.y - end.y) < 0.01);
        expect(food, `${it.name}: ${p.comida!.que} en ${t.building}`).toBeDefined();
        if (it.life!.species === "IvoryGull") continue;
        // Walking only on land and ice; a long way (across caps); up its trunk swimming.
        for (const q of r.puntos.slice(1)) if (q.modo === "andar" && q.y === 0) expect(onLand(q.x, q.z) || L.towers.some((tw) => q.x >= tw.base.x0 && q.x <= tw.base.x1 && q.z >= tw.base.z0 && q.z <= tw.base.z1), `${it.name} anda sobre el agua`).toBe(true);
        expect(r.largo).toBeGreaterThan(400);
        expect(r.puntos.some((q) => q.modo === "subir")).toBe(true);
      }
    }
  });

  it("la comida favorita y la velocidad de cada especie llevan su fuente", () => {
    for (const [sp, c] of Object.entries(COMIDA_FAVORITA)) {
      expect(c.fuente, sp).toMatch(/^real/);
      expect(VELOCIDADES[sp], sp).toBeDefined();
    }
  });

  it("la familia va junta, en fila: la madre delante de su cría", () => {
    for (const [it, p] of plans("tierra")) {
      if (it.life!.mother === undefined) continue;
      const m = P.get(L.instances[it.life!.mother]!)!;
      expect(m.rutas).toBe(p.rutas);
      expect(p.retraso).toBeGreaterThan(m.retraso);
    }
  });
});

describe("el iceberg varado, habitado y con rutinas (pendiente de T30)", () => {
  it("sus araos bajan la rampa, se tiran al agua y vuelven; sus focas anilladas salen a descansar al pie de hielo (K8)", () => {
    const ib = plans("iceberg");
    const pen = ib.filter(([it]) => it.model === "arao");
    expect(pen.length).toBeGreaterThan(8);
    for (const [, p] of pen) {
      const pts = p.rutas[0]!.puntos;
      expect(pts.some((q) => q.modo === "nadar")).toBe(true);
      // From its top down into the water (K9: an ice island, 5,5 m out of the water; it was 32 m).
      expect(Math.max(...pts.map((q) => q.y)) - Math.min(...pts.map((q) => q.y))).toBeGreaterThan(VARADO.freeboard);
    }
    expect(ib.filter(([it]) => it.model === "foca-anillada").length).toBe(2);
  });
});

describe("las madres defienden a sus crías como las reales (D10)", () => {
  it("cada defensa con su fuente y su conducta de la galería; las que no defienden, dichas", () => {
    for (const sp of Object.keys(DEFENSAS_S1)) {
      const f = DEFENSAS_FUENTES[sp]!;
      expect(f.fuente, sp).toMatch(/^real/);
      const [especie, id] = f.conducta.split(":");
      expect(conductaDe(especie!, id!), f.conducta).toBeDefined();
    }
    for (const sp of Object.keys(TRAITS)) if (sp !== "Humano") expect(sp in DEFENSAS_S1 || (SIN_DEFENSA as readonly string[]).includes(sp), sp).toBe(true);
  });
});
