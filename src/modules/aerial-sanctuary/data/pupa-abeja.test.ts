import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { GIANT, HOLLOW, NAVE, colossalTrees } from "./montana";
import { blockCorners, blockFrame } from "./arboles-colosales";
import { CELL } from "../domain/abeja";
import { troncoDeReposo } from "../domain/abeja-miembro";
import { poseEnPosadero } from "@modules/fauna/domain/posadero";
import { LARGO_ABEJA, PANAL, PUPA_AREA, PUPA_POINT, PUPA_RULES, bajadaAbeja, celdaPlan, hollowObstacles, nubeDeReposo, panalPlan, pupaOfArea, pupaPlan, pupaSolid, reposoDeAbeja, rodeoPanal, suenoEnPanal, type CeldaPanal } from "./pupa-abeja";
import { CENTRO_NUBES, NUBE_ABEJA, RING_NUBES_M } from "./pisos-nube";
import { placeAt, step, type Body, type WalkWorld } from "../domain/walk";
import { shortestWay } from "../domain/route";
import { AGUJERO_NEGRO } from "./centro-galactico";
import { ESFERA } from "./esfera";

function walk(w: WalkWorld, from: Body, to: { x: number; z: number }): Body {
  let b = from;
  for (let i = 0; i < 4000; i++) {
    const d = Math.hypot(to.x - b.x, to.z - b.z);
    if (d < 0.05) break;
    const s = Math.min(0.25, d) / d;
    const next = step(w, b, { dx: (to.x - b.x) * s, dz: (to.z - b.z) * s });
    if (next === b) break;
    b = next;
  }
  return b;
}

// D64 (T65): the bee lives in sanctuary 3, on the clouds; the ship (sanctuary 2) has nothing of her.
const L = buildLayout(1.5, "nubes");
const NAVE_L = buildLayout(1.5);
const area = L.areas.find((a) => a.id === PUPA_AREA)!;
const p = pupaOfArea(area);
/** The comb (D55: off; its plan stays to put it back: PANAL.activo). */
const P = p.panal ?? panalPlan();
const trees = colossalTrees();
/** The middle of the comb's face she leaves by (the south, towards the gates): her trunk is the wall's bark nearest it (D44). */
const cara = { x: P.x, z: P.caja.z0 };
/** Every point of the colossal trees (wood corners; bare since D32) with how far its mass reaches round it. */
const treePts = (only?: string) => {
  const pts: { x: number; y: number; z: number; pad: number }[] = [];
  for (const t of trees) {
    if (only !== undefined && t.id !== only) continue;
    for (const b of t.wood) for (const q of blockCorners(b)) pts.push({ ...q, pad: 0 });
  }
  return pts;
};
/** Plan distance from (x, z) to the comb's box (0 inside). */
const toComb = (x: number, z: number) => Math.hypot(Math.max(P.caja.x0 - x, 0, x - P.caja.x1), Math.max(P.caja.z0 - z, 0, z - P.caja.z1));
/** Hex distance of a cell from its face's middle (rows of a comb whose cells have two vertical walls). */
const hexD = (c: CeldaPanal) => {
  const row = Math.round((P.y - c.y) / (1.5 * P.r));
  const q = Math.round((c.x - P.x) / P.ancho - row / 2);
  return (Math.abs(q) + Math.abs(row) + Math.abs(q + row)) / 2;
};

describe.runIf(PANAL.activo)("el panal de la abeja (sin él desde D55; PANAL.activo lo vuelve a poner): un panal real de cera, semitransparente, a 90 m en el centro de la nave y visible desde la entrada (pupa-abeja.md, D3, D13)", () => {
  it("es un panal vertical de dos caras con celdas hexagonales de obrera (dos paredes verticales, subidas 13°), centrado en el eje, con la celda de cría a 90 m", () => {
    // D13 (Berón 2026-12-09): «el panal puede ir a 90m supongo, lo que quiero es que sea visible desde la entrada».
    expect(P.x).toBeCloseTo(HOLLOW.x, 6);
    expect(P.z).toBeCloseTo(HOLLOW.z, 6);
    expect(P.y).toBeCloseTo(GIANT.deckY + PANAL.alto, 6);
    expect(PANAL.alto).toBe(90);
    // The worker cell's proportions (CELL: 0,42 wide, 1,05 deep, tilted up 13°), the bee's length as before.
    expect(P.ancho / p.cell.beeLength).toBeCloseTo(CELL.width, 6);
    expect(P.h / p.cell.beeLength).toBeCloseTo(CELL.depth, 6);
    expect(P.ancho).toBeCloseTo(Math.sqrt(3) * P.r, 6);
    expect(P.tilt).toBe(CELL.tiltRad);
    expect(P.r).toBe(PUPA_RULES.r);
    // Two faces, the same cells on each, rows as PANAL.filas.
    const sur = P.celdas.filter((c) => c.cara === -1);
    const norte = P.celdas.filter((c) => c.cara === 1);
    expect(sur.length).toBe(PANAL.filas.reduce((a, n) => a + n, 0));
    expect(norte.length).toBe(sur.length);
    // A hexagonal lattice: in a row, cells one width apart; rows 1,5 radii apart, offset half a cell (two vertical walls).
    for (const face of [sur, norte]) {
      for (let i = 0; i < face.length; i++)
        for (let j = i + 1; j < face.length; j++) expect(Math.hypot(face[i]!.x - face[j]!.x, face[i]!.y - face[j]!.y)).toBeGreaterThan(P.ancho - 1e-6);
      for (const c of face) expect(face.filter((o) => Math.abs(Math.hypot(o.x - c.x, o.y - c.y) - P.ancho) < 1e-6).length, `${c.x}, ${c.y}`).toBeGreaterThanOrEqual(2);
      const rows = [...new Set(face.map((c) => Math.round(c.y * 1000)))].sort((a, b) => b - a);
      expect(rows.length).toBe(PANAL.filas.length);
    }
    // The box holds every cell (its hexagon's corners, base to mouth, the mouth up by the tilt).
    const lift = P.h * Math.tan(P.tilt);
    for (const c of P.celdas) {
      expect(c.x - P.ancho / 2).toBeGreaterThanOrEqual(P.caja.x0 - 1e-6);
      expect(c.x + P.ancho / 2).toBeLessThanOrEqual(P.caja.x1 + 1e-6);
      expect(c.y - lift / 2 - P.r).toBeGreaterThanOrEqual(P.caja.y0 - 1e-6);
      expect(c.y + lift / 2 + P.r).toBeLessThanOrEqual(P.caja.y1 + 1e-6);
    }
    expect(P.caja.z1 - P.z).toBeCloseTo(PANAL.septo / 2 + P.h, 6);
    expect(P.z - P.caja.z0).toBeCloseTo(PANAL.septo / 2 + P.h, 6);
    // Its solid is the comb's box (one flying stops at it), and the scene reads the same brood cell.
    expect(pupaSolid(p)).toEqual(P.caja);
    expect(panalPlan()).toEqual(P);
    expect(celdaPlan()).toEqual(p.cell);
  });

  it("su celda de cría está en el centro de la cara sur (la de la entrada), con su boca al sur, y su mitad a 90 m", () => {
    const c = p.cell;
    const cria = P.celdas.filter((q) => q.contenido === "cria");
    expect(cria.length).toBe(1);
    expect(cria[0]!.cara).toBe(-1);
    expect(cria[0]!.x).toBeCloseTo(P.x, 6);
    expect(cria[0]!.y).toBeCloseTo(P.y, 6);
    expect(c.nz).toBe(-1);
    expect(c.x).toBeCloseTo(P.x, 6);
    // Its base on the midrib's south side, its middle at 90 m, its mouth at the comb's south face and up by the tilt.
    expect(c.z).toBeCloseTo(P.z - PANAL.septo / 2, 6);
    expect(c.midY).toBeCloseTo(P.y, 6);
    expect(c.y).toBeCloseTo(P.y - (c.h * Math.tan(c.tilt)) / 2, 6);
    expect(c.z - c.h).toBeCloseTo(P.caja.z0, 6);
    expect(c.r).toBe(P.r);
    expect(c.h).toBe(P.h);
  });

  it("lo que guarda cada celda, como en un panal de cría real: la cría en el centro, celdas limpias a su lado, un anillo de polen y la miel arriba y fuera, operculada (Camazine 1991; Winston 1987)", () => {
    const top = Math.max(...P.celdas.map((c) => c.y));
    for (const c of P.celdas) {
      if (c.y > top - 1e-6) expect(c.contenido, `${c.x}, ${c.y}`).toBe("miel");
      // Honey capped with white wax; the brood cell capped from day 8 (its own cap, drawn by the scene); the rest open.
      expect(c.operculada).toBe(c.contenido === "miel");
      if (c.contenido === "polen") expect(c.polen).toBeGreaterThanOrEqual(0);
    }
    for (const cara of [-1, 1] as const) {
      const face = P.celdas.filter((c) => c.cara === cara && c.y < top - 1e-6);
      const ds = (k: CeldaPanal["contenido"]) => face.filter((c) => c.contenido === k).map(hexD);
      expect(Math.max(...ds("vacia"))).toBeLessThan(Math.min(...ds("polen")));
      expect(Math.max(...ds("polen"))).toBeLessThan(Math.min(...ds("miel")));
    }
    expect(P.celdas.filter((c) => c.contenido === "polen").length).toBeGreaterThanOrEqual(4);
  });

  it("no toca nada del campus: con aire alrededor (y nada encima ni debajo: sin tarima en el centro, D34)", () => {
    const box = P.caja;
    const near = (q: { x0: number; x1: number; z0: number; z1: number }, y0: number, y1: number, m: number) => q.x0 < box.x1 + m && q.x1 > box.x0 - m && q.z0 < box.z1 + m && q.z1 > box.z0 - m && y0 < box.y1 + m && y1 > box.y0 - m;
    const own = (q: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }) => q.x0 === box.x0 && q.x1 === box.x1 && q.y0 === box.y0;
    for (const f of L.world.floors) expect(near(f, f.y - 1, f.y + 4, 8), f.id).toBe(false);
    for (const s of L.world.solids) if (!own(s)) expect(near(s, s.y0, s.y1, 8), JSON.stringify(s)).toBe(false);
    // Over the lake, with air under it.
    expect(box.y0 - GIANT.deckY).toBeGreaterThan(20);
  });

  it("se ve desde la entrada: desde el borde del túnel de cada compuerta, la celda de cría y casi toda su cara", () => {
    const tree = trees.flatMap((t) => t.wood.map(blockFrame).map((f, i) => ({ f, b: t.wood[i]! })));
    const isTreeSolid = new Set(trees.flatMap((t) => t.solids.map((s) => JSON.stringify(s))));
    const solids = L.world.solids.filter((s) => !isTreeSolid.has(JSON.stringify(s)) && !(s.x0 === P.caja.x0 && s.x1 === P.caja.x1 && s.y0 === P.caja.y0));
    const inWood = (x: number, y: number, z: number) =>
      tree.some(({ f, b }) => {
        const d = { x: x - f.c.x, y: y - f.c.y, z: z - f.c.z };
        const dot = (a: { x: number; y: number; z: number }) => d.x * a.x + d.y * a.y + d.z * a.z;
        return Math.abs(dot(f.ay)) < f.len / 2 && Math.abs(dot(f.ax)) < b.w / 2 && Math.abs(dot(f.az)) < b.d / 2;
      });
    const blocked = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 2);
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t;
        const z = a.z + (b.z - a.z) * t;
        if (inWood(x, y, z) || solids.some((s) => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1 && z > s.z0 && z < s.z1)) return true;
      }
      return false;
    };
    const lift = P.h * Math.tan(P.tilt);
    const mouths = P.celdas.filter((c) => c.cara === -1).map((c) => ({ c, at: { x: c.x, y: c.y + lift / 2, z: P.caja.z0 - 0.5 } }));
    const seen: Record<string, number> = {};
    for (const g of L.hollow.gates) {
      // At the tunnel's edge over the lake (her eyes 1,6 m over its sill), looking into the hall.
      const eye = { x: g.in.x, y: 1.6, z: HOLLOW.z - 640 + 1 };
      const vis = mouths.filter((m) => !blocked(eye, m.at));
      seen[g.id] = vis.length / mouths.length;
      expect(vis.some((m) => m.c.contenido === "cria"), `la celda de cría desde la compuerta ${g.id}`).toBe(true);
    }
    // 2026-12-09, with T37's cedars (their gap to the south): all of it from each gate (before them, from the south-east
    // the trunk of the tree of Ciencias hid half of it).
    for (const g of L.hollow.gates) expect(seen[g.id], `${g.id}: ${JSON.stringify(seen)}`).toBeGreaterThan(0.9);
  }, 60000);

  it("ni el panal ni el vuelo de la recién nacida a su tronco tocan los árboles colosales; sale por la boca de su celda, rodea el panal y acaba agarrada a la raíz larga de un cedro de la pared (D44), siempre bajando", () => {
    const Lb = p.cell.beeLength;
    const clear = PUPA_RULES.treeClear;
    const pts = treePts();
    expect(pts.length).toBeGreaterThan(1000);
    // The comb: no tree within `clear` of its box (plan), at its heights.
    for (const q of pts) if (q.y + q.pad > P.caja.y0 - clear && q.y - q.pad < P.caja.y1 + clear) expect(toComb(q.x, q.z) - q.pad, `${q.x.toFixed(0)}, ${q.y.toFixed(0)}, ${q.z.toFixed(0)}`).toBeGreaterThan(clear);
    // Her way: from her cell's mouth (her middle 0,6 of her length out, along its tilted axis) to her trunk (T38).
    const t = troncoDeReposo(trees, cara, p.galleryY, Lb)!;
    const fin = poseEnPosadero(t);
    const c = p.cell;
    const s0 = bajadaAbeja(p, 0, fin);
    const out = c.h + 0.6 * Lb;
    expect(s0.x).toBeCloseTo(c.x, 6);
    expect(s0.z).toBeCloseTo(c.z - out, 6);
    expect(s0.y).toBeCloseTo(c.y + out * Math.tan(c.tilt), 6);
    // Heading out of the cell: south.
    expect(Math.cos(s0.ang)).toBeCloseTo(-1, 2);
    const end = bajadaAbeja(p, 1, fin);
    expect(end.x).toBeCloseTo(fin.x, 6);
    expect(end.y).toBeCloseTo(fin.y, 6);
    expect(end.z).toBeCloseTo(fin.z, 6);
    // Her tree: the one whose long root comes down the wall (D44).
    const own = trees.find((q) => q.reposo)!;
    const others = trees.filter((t) => t !== own).flatMap((t) => treePts(t.id));
    const ownWood = own.wood.map((b) => ({ f: blockFrame(b), b }));
    let prev = Infinity;
    for (let i = 0; i <= 200; i++) {
      const f = i / 200;
      const b = bajadaAbeja(p, f, fin);
      // Always down; never into the comb (her body, half her length round her middle, clear of its box in plan).
      expect(b.y, `f ${f}`).toBeLessThanOrEqual(prev + 1e-9);
      prev = b.y;
      expect(toComb(b.x, b.z), `f ${f}`).toBeGreaterThanOrEqual(0.5 * Lb - 1e-6);
      // Her body and wings clear of every other tree.
      let near = Infinity;
      for (const q of others) near = Math.min(near, Math.hypot(q.x - b.x, q.y - b.y, q.z - b.z) - q.pad);
      expect(near - 0.6 * Lb, `f ${f}`).toBeGreaterThan(clear);
      // And her middle never inside the wood of her own tree until her last stretch to its bark (its blocks' corners
      // stand a little proud of the bark she clings to: troncoDeReposo uses the trunk's width).
      if (f < 0.9)
        for (const { f: F, b: w } of ownWood) {
          const d = { x: b.x - F.c.x, y: b.y - F.c.y, z: b.z - F.c.z };
          const dot = (a: { x: number; y: number; z: number }) => d.x * a.x + d.y * a.y + d.z * a.z;
          expect(Math.abs(dot(F.ay)) < F.len / 2 && Math.abs(dot(F.ax)) < w.w / 2 && Math.abs(dot(F.az)) < w.d / 2, `f ${f} en ${w.chain}`).toBe(false);
        }
    }
  });

  it("sin árboles, vuela a agarrarse a la cara sur de su panal (donde duerme): lo rodea y acaba en él", () => {
    const fin = poseEnPosadero(suenoEnPanal(P, 1));
    const end = bajadaAbeja(p, 1);
    expect(end.x).toBeCloseTo(fin.x, 6);
    expect(end.y).toBeCloseTo(fin.y, 6);
    expect(end.z).toBeCloseTo(fin.z, 6);
    // Her feet on the south face, her body out of it, head up; beside the brood cell, not over it.
    expect(fin.z).toBeCloseTo(P.caja.z0, 6);
    expect(Math.abs(fin.x - P.x)).toBeGreaterThan(P.ancho);
    expect(fin.y - 0.5 * p.cell.beeLength).toBeGreaterThan(P.caja.y0 - 1e-6);
    expect(fin.y + 0.5 * p.cell.beeLength).toBeLessThan(P.caja.y1 + 1e-6);
    for (let i = 0; i <= 100; i++) {
      const b = bajadaAbeja(p, i / 100);
      // Round the comb half her length off it; landing, straight in to its south face, never into it.
      if (i <= 80) expect(toComb(b.x, b.z) + 1e-6, `f ${i / 100}`).toBeGreaterThanOrEqual(0.5 * p.cell.beeLength);
      expect(b.z, `f ${i / 100}`).toBeLessThanOrEqual(P.caja.z0 + 1e-6);
    }
  });

  it("una abeja miembro que vuela de un sitio a otro rodea el panal en vez de atravesarlo (de su tronco a dormir en su cara sur, y de vuelta)", () => {
    const Lb = p.cell.beeLength;
    const m = 0.6 * Lb;
    const t = poseEnPosadero(troncoDeReposo(trees, cara, p.galleryY, Lb)!);
    const sleep = poseEnPosadero(suenoEnPanal(P, 1));
    const crosses = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => {
      for (let i = 0; i <= 200; i++) {
        const k = i / 200;
        const x = a.x + (b.x - a.x) * k;
        const y = a.y + (b.y - a.y) * k;
        const z = a.z + (b.z - a.z) * k;
        if (x > P.caja.x0 - m + 1e-3 && x < P.caja.x1 + m - 1e-3 && z > P.caja.z0 - m + 1e-3 && z < P.caja.z1 + m - 1e-3 && y > P.caja.y0 - m && y < P.caja.y1 + m) {
          // Her spot on the comb itself is left and reached straight out of and into its face.
          if (Math.hypot(x - b.x, z - b.z) < m + 0.1 || Math.hypot(x - a.x, z - a.z) < m + 0.1) continue;
          return true;
        }
      }
      return false;
    };
    for (const [from, to] of [[t, sleep], [sleep, t]] as const) {
      // Flying step by step towards what rodeoPanal says, she gets there without going through the comb.
      let at = { x: from.x, y: from.y, z: from.z };
      let n = 0;
      while (Math.hypot(to.x - at.x, to.y - at.y, to.z - at.z) > 0.5 && n++ < 4000) {
        const w = rodeoPanal(P, at, to, m);
        expect(crosses(at, w), `${JSON.stringify(at)} → ${JSON.stringify(w)}`).toBe(false);
        const d = Math.hypot(w.x - at.x, w.y - at.y, w.z - at.z);
        const s = Math.min(1, 5 / d);
        at = { x: at.x + (w.x - at.x) * s, y: at.y + (w.y - at.y) * s, z: at.z + (w.z - at.z) * s };
      }
      expect(n).toBeLessThan(4000);
    }
    // Clear of it, straight to where she goes.
    const far = { x: P.x + 400, y: 50, z: P.z };
    expect(rodeoPanal(P, { x: P.x + 400, y: 50, z: P.z + 300 }, far, m)).toEqual(far);
  });

  it("sin tarima en el centro (D34, Berón 2026-12-09: «no recuerdo haber pedido que den clases en una tarima de la isla»): bajo el panal, solo el lago", () => {
    // Within 200 m of the middle (the deck reached ~150 m; the trees' feet, on their roots, are farther).
    const S = 200;
    const centre = (r: { x0: number; x1: number; z0: number; z1: number }) => Math.hypot(Math.max(r.x0 - HOLLOW.x, 0, HOLLOW.x - r.x1), Math.max(r.z0 - HOLLOW.z, 0, HOLLOW.z - r.z1)) < S;
    expect(L.world.floors.filter((f) => centre(f) && f.y > -5 && f.y < 20).map((f) => f.area)).toEqual([]);
    expect(L.world.solids.filter((q) => centre(q) && q.y1 > -2 && q.y0 < 20).map((q) => JSON.stringify(q))).toEqual([]);
    for (const id of ["entrenamiento:centro", "entrenamiento:pupa-jardin", "entrenamiento:maestros"]) expect(L.areas.some((a) => a.id === id), id).toBe(false);
    expect(L.hollow.entradas.some((st) => Math.hypot(st.x - HOLLOW.x, st.z - HOLLOW.z) < S)).toBe(false);
    // Her plan keeps the middle (the comb's axis) and the lake's level, for the trunk she rests on.
    expect(p.x).toBeCloseTo(HOLLOW.x, 6);
    expect(p.z).toBeCloseTo(HOLLOW.z, 6);
    for (const t of L.hollow.trees) expect(Math.hypot(t.x - p.x, t.z - p.z), t.def.id).toBeGreaterThan(p.gallery.x1 - p.x);
  });

  it("su área en el Mapa es la del panal, y su «Ir» lleva al mirador: el borde del túnel sur, de cara al panal", () => {
    expect(area.centre.x).toBeCloseTo(HOLLOW.x, 6);
    expect(area.centre.z).toBeCloseTo(HOLLOW.z, 6);
    expect(area.centre.y).toBeGreaterThan(P.caja.y0);
    expect(area.point).toBe(PUPA_POINT);
    const m = L.graph.points.find((q) => q.id === PUPA_POINT)!;
    expect(m.z).toBeGreaterThan(HOLLOW.z - NAVE.half);
    expect(m.z).toBeLessThan(HOLLOW.z - NAVE.half + 2);
    expect(Math.abs(m.x - HOLLOW.x)).toBeLessThan(5);
    // From the south tunnel's edge, she walks there without falling into the lake.
    const way = shortestWay(L.graph, "entrenamiento:compuerta-sur:tunel:borde", PUPA_POINT)!;
    expect(way).toBeDefined();
    let b = placeAt(L.world, way[0]!.x, way[0]!.y, way[0]!.z)!;
    for (const q of way.slice(1)) {
      b = walk(L.world, b, q);
      expect(b.motion, q.id).not.toBe("agua");
    }
    expect(Math.hypot(b.x - m.x, b.z - m.z)).toBeLessThan(0.3);
  });

  it("su plan toma el sitio que deja el campus; la celda no depende de él", () => {
    const narrow = pupaPlan([{ x0: HOLLOW.x + 20, x1: HOLLOW.x + 40, z0: HOLLOW.z - 5, z1: HOLLOW.z + 5, y0: 100, y1: 200 }]);
    expect(narrow.gallery.x1).toBeLessThan(HOLLOW.x + 20);
    expect(narrow.cell).toEqual(p.cell);
    expect(hollowObstacles({ floors: [], solids: [] })).toEqual([]);
  });
});

describe("D64 (T65): los insectos gigantes son del aire: la abeja nace en su nube del santuario 3, reposa y duerme agarrada a su flanco, nunca en el suelo; en el 2 ya no está", () => {
  const N = NUBE_ABEJA;
  const eje = { x: N.x, z: N.z };
  const Lb = p.cell.beeLength;
  const d3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const plano = (a: { x: number; z: number }) => Math.hypot(a.x - eje.x, a.z - eje.z);
  const e = p.cell.eje!;
  const mouth = { x: p.cell.x + e.x * p.cell.h, y: p.cell.y + e.y * p.cell.h, z: p.cell.z + e.z * p.cell.h };
  const esferas = L.hollow.esferas.map((q) => q.burbuja);

  it("en la nave (el santuario 2) no queda nada de ella: ni su área, ni su mirador", () => {
    expect(NAVE_L.areas.some((a) => a.id === PUPA_AREA)).toBe(false);
    expect(NAVE_L.graph.points.some((q) => q.id === PUPA_POINT)).toBe(false);
    expect(PANAL.activo).toBe(false);
  });

  it("su nube: un cúmulo congesto en la corona de nubes alrededor de la cumbre (D73), junto a la cima de Ciencias, más alto que ellos y bajo la cima de la montaña, sin tocar sus nubes", () => {
    expect(Math.hypot(N.x - CENTRO_NUBES.x, N.z - CENTRO_NUBES.z)).toBeCloseTo(RING_NUBES_M, 6);
    expect(N.cima).toBeGreaterThan(Math.max(...L.hollow.esferas.map((q) => q.suelo)));
    expect(N.cima).toBeLessThan(520);
    expect(N.grosor).toBeGreaterThan(2 * N.r);
    for (const q of esferas) expect(plano(q.c) - q.r, q.id).toBeGreaterThan(N.flanco + 2 * Lb);
  });

  it("su celda de cría está dentro de su nube, sin verse, con la boca hacia la cima de Ciencias y arriba; mide lo que el emblema común le da (D128: ~8,3 m)", () => {
    expect(Lb).toBeCloseTo(LARGO_ABEJA, 6);
    expect(Lb).toBeGreaterThan(8);
    expect(Lb).toBeLessThan(9);
    expect(p.cell.cuna?.tipo).toBe("nube");
    expect(plano(p.cell) + p.cell.r).toBeLessThan(N.r);
    expect(plano(mouth) + p.cell.r).toBeLessThan(N.r);
    for (const q of [p.cell, mouth]) {
      expect(q.y).toBeGreaterThan(N.cima - N.grosor);
      expect(q.y).toBeLessThan(N.cima);
    }
    // Its mouth towards the crown's floor (on the plan, within 20°) and up.
    expect(e.y).toBeGreaterThan(0.4);
    const cima = L.hollow.entradas.find((q) => q.id === "ciencias:cima")!;
    expect((cima.x - N.x) * e.x + (cima.z - N.z) * e.z).toBeGreaterThan(0);
    const cimaE = L.hollow.esferas.find((q) => q.def.id === "ciencias:cima")!.burbuja.c;
    expect(((cimaE.x - N.x) * e.x + (cimaE.z - N.z) * e.z) / Math.hypot(cimaE.x - N.x, cimaE.z - N.z) / Math.hypot(e.x, e.z)).toBeGreaterThan(Math.cos((20 * Math.PI) / 180));
  });

  it("sale volando de su nube hasta su sitio en el flanco: fuera de la nube enseguida y sin tocar las nubes de los pisos", () => {
    const fin = poseEnPosadero(reposoDeAbeja(p.cell, 1));
    const end = bajadaAbeja(p, 1, fin);
    expect(d3(end, fin)).toBeLessThan(1e-6);
    expect(d3(bajadaAbeja(p, 0, fin), mouth)).toBeLessThan(Lb);
    for (let i = 1; i <= 200; i++) {
      const f = i / 200;
      const b = bajadaAbeja(p, f, fin);
      if (f >= 0.25) expect(plano(b), `f ${f}`).toBeGreaterThan(N.r);
      expect(b.y, `f ${f}`).toBeGreaterThan(N.cima - N.grosor);
      for (const q of esferas) expect(d3(b, q.c), `${q.id} f ${f}`).toBeGreaterThan(q.r + Lb / 2);
      expect(Number.isFinite(b.ang)).toBe(true);
    }
  });

  it("reposa y duerme agarrada, cabeza arriba, al flanco de su nube: cada abeja en su sitio, mirando hacia fuera, nunca en el suelo", () => {
    const sitios = Array.from({ length: 8 }, (_, i) => reposoDeAbeja(p.cell, i + 1));
    expect(sitios).toEqual(Array.from({ length: 8 }, (_, i) => nubeDeReposo(i + 1)));
    for (const q of sitios) {
      expect(q.superficie).toBe("nube");
      expect(plano(q)).toBeCloseTo(N.flanco, 6);
      expect(q.nx * (q.x - N.x) + q.nz * (q.z - N.z)).toBeCloseTo(N.flanco, 6);
      expect(q.y).toBeGreaterThan(N.cima - N.grosor + Lb / 2);
      expect(q.y).toBeLessThan(N.cima);
      for (const b of esferas) expect(d3(q, b.c), b.id).toBeGreaterThan(b.r + Lb);
    }
    for (let i = 0; i < sitios.length; i++) for (let j = i + 1; j < sitios.length; j++) expect(d3(sitios[i]!, sitios[j]!)).toBeGreaterThan(Lb);
  });

  it("su área en el Mapa es su nube (de donde nace), y su «Ir» lleva al rellano de la cima de Ciencias, de cara a ella", () => {
    expect(area.label).toMatch(/nube/);
    expect(area.desc).not.toMatch(/panal|agujero/);
    expect(area.centre.x).toBeCloseTo(N.x, 6);
    expect(area.centre.z).toBeCloseTo(N.z, 6);
    expect(area.point).toBe(PUPA_POINT);
    expect(shortestWay(L.graph, "entrenamiento:despegue", PUPA_POINT)).toBeDefined();
  });

  it("los vuelos del 3 rodean su nube", () => {
    const o = L.hollow.obstaculos.find((q) => q.id === "nube-abeja")!;
    expect(o).toBeDefined();
    expect(plano(o.c)).toBeLessThan(1e-6);
    expect(o.r).toBeGreaterThan(N.r / 2);
    expect(o.r).toBeLessThan(N.flanco);
  });
});
