import { describe, expect, it } from "vitest";
import { buildLayout, SEA_Y } from "./layout";
import { ESFERAS_PISO } from "./pisos-esfera";
import { ALTO_PISOS, CENTRO_NUBES, NUBE_PISO, NUBE_PISTA, NUBES_ESTRUCTURAS, PISOS_NUBE, RING_ESTRUCTURAS_M, RING_NUBES_M, enLasNubes, grosorNubePiso } from "./pisos-nube";
import { BIOME_ISLAND, MOUNTAIN } from "./bioma-island";
import { dropLimit, isHallLake, inHallScene, obstaculosVuelo, perchasEnNubes, recintoVuelo } from "./montana";
import { reachable, shortestWay } from "../domain/route";
import { heightAt } from "../domain/mountain";
import { burbujaDe, caminoDeVuelo } from "../domain/vuelo-esferas";

/** D62 (T62): el santuario 3 sobre las nubes: cada piso sobre su propia nube, sin la nave ni sus compuertas. */
describe("los pisos sobre sus nubes (D62)", () => {
  it("los mismos pisos que las esferas de la nave (el 2 las conserva), cada uno una vez", () => {
    expect(new Set(PISOS_NUBE.map((d) => d.id))).toEqual(new Set(ESFERAS_PISO.map((d) => d.id)));
    expect(new Set(PISOS_NUBE.map((d) => d.id)).size).toBe(PISOS_NUBE.length);
  });

  for (const k of [1, 1.5]) {
    describe(`a escala ${k}`, () => {
      const L = buildLayout(k, "nubes");
      const H = L.hollow;
      const islands = L.islands.filter((i) => i.id !== "entrenamiento");

      it("sin nave: ni lago, ni compuertas, ni túneles, ni árboles colosales en el 3", () => {
        expect(H.escena).toBe("nubes");
        expect(H.gates).toHaveLength(0);
        expect(L.world.waters.some((w) => isHallLake(w.id))).toBe(false);
        expect(L.areas.some((a) => a.id.includes(":compuerta-") || a.id === "entrenamiento:montana" || a.id === "entrenamiento:lago")).toBe(false);
        expect(L.blocks.some((b) => b.look === "compuerta" || b.look === "portal-compuerta" || b.look === "hormigon-tunel")).toBe(false);
        // Nothing of the floors is in the hall's scene any more.
        expect(L.world.floors.filter((f) => f.area.includes(":piso-") && inHallScene(f.x0, f.z0))).toHaveLength(0);
      });

      it("D73: cada piso sobre su propia nube, en la corona alrededor de la cumbre, de 400 a 470 m; sin cristal (ni borde)", () => {
        expect(H.esferas).toHaveLength(PISOS_NUBE.length);
        for (const e of H.esferas) {
          expect(e.suelo, e.def.id).toBeGreaterThanOrEqual(ALTO_PISOS.min);
          expect(e.suelo, e.def.id).toBeLessThanOrEqual(ALTO_PISOS.max);
          expect(Math.hypot(e.burbuja.c.x - CENTRO_NUBES.x, e.burbuja.c.z - CENTRO_NUBES.z), e.def.id).toBeCloseTo(RING_NUBES_M, 3);
          expect(enLasNubes(e.burbuja.c.x, e.burbuja.c.z, e.suelo), e.def.id).toBe(true);
          // Its cloud's top round it, walked on (the floor's area).
          expect(L.world.floors.some((f) => f.id.startsWith(`${e.def.id}:cubierta-`) && Math.abs(f.y - e.suelo) < 0.01), e.def.id).toBe(true);
        }
        // Each cloud its own: no two floors' balls meet.
        for (const a of H.esferas)
          for (const b of H.esferas) {
            if (a === b) continue;
            const d = Math.hypot(a.burbuja.c.x - b.burbuja.c.x, a.burbuja.c.z - b.burbuja.c.z);
            expect(d, `${a.def.id} ${b.def.id}`).toBeGreaterThan(a.burbuja.r + b.burbuja.r);
          }
        // No glass: a hand flight crosses nothing (montana.ts burbujas).
        expect(H.esferas.every((e) => burbujaDe([e.burbuja], { x: e.burbuja.c.x, y: e.suelo + 1, z: e.burbuja.c.z }))).toBe(true);
      });

      it("D73: la corona rodea la cumbre (su centro es la cumbre), bajo ella; cada nube, sobre la ladera sin tocarla; la cima de Ciencias delante del despegue", () => {
        const M = MOUNTAIN.value;
        const summit = heightAt(M, M.peak.x, M.peak.z);
        expect(CENTRO_NUBES).toEqual({ x: BIOME_ISLAND.centre.value.x + M.peak.x, z: BIOME_ISLAND.centre.value.z + M.peak.z });
        const ground = (x: number, z: number) => heightAt(M, x - (CENTRO_NUBES.x - M.peak.x), z - (CENTRO_NUBES.z - M.peak.z));
        for (const e of H.esferas) {
          expect(e.suelo, e.def.id).toBeLessThan(summit);
          // Its body (its deepest, round 1,3 times its top) over the slope under it.
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            expect(ground(e.burbuja.c.x + 1.3 * e.burbuja.r * Math.cos(a), e.burbuja.c.z + 1.3 * e.burbuja.r * Math.sin(a)), e.def.id).toBeLessThan(e.suelo - NUBE_PISO.grosor[1] - 20);
          }
        }
        // All round it: the floors' azimuths cover every quarter.
        const quarters = new Set(H.esferas.map((e) => Math.floor((((Math.atan2(e.burbuja.c.z - CENTRO_NUBES.z, e.burbuja.c.x - CENTRO_NUBES.x) * 180) / Math.PI + 360) % 360) / 90)));
        expect(quarters.size).toBe(4);
        const cima = H.entradas.find((q) => q.id === "ciencias:cima")!;
        const despegue = H.entradas.find((q) => q.id === "entrenamiento:despegue")!;
        expect(Math.hypot(cima.x - despegue.x, cima.z - despegue.z)).toBeLessThan(RING_NUBES_M);
      });

      it("D74: los edificios-árbol desmontados: sin tronco, ascensor, ramas ni pisos vacíos; sus pisos con algo (los dos controles) sobre su nube, sin losa", () => {
        for (const t of ["lanzadera-arbol", "parque-arbol"]) {
          expect(L.lifts.some((q) => q.id === t), t).toBe(false);
          expect(L.areas.some((a) => a.id === `${t}:tronco` || a.id === `${t}:techo` || a.id.startsWith(`${t}:punta-`)), t).toBe(false);
          expect(L.props.some((q) => q.kind === "tree" || q.kind === "lift-shaft")).toBe(false);
          expect(L.world.waters.some((w) => w.id.startsWith(t)), t).toBe(false);
        }
        for (const [area, machine, nube] of [["lanzadera-arbol:piso-1-2", "lanzadera-control", "lanzadera-control"], ["parque-arbol:piso-1-0", "parque-control", "parque-control"]] as const) {
          const m = L.machines.find((q) => q.id === machine)!;
          expect(m.area).toBe(area);
          expect(m.y).toBeCloseTo(NUBES_ESTRUCTURAS[nube].cima, 6);
          expect(L.nubes!.sinLosa).toContain(area);
        }
        // The empty floors (the factory's, the garages', the panels' workshop and the free ones held nothing): gone.
        expect(L.areas.filter((a) => /^(lanzadera|parque)-arbol:piso-/.test(a.id)).map((a) => a.id).sort()).toEqual(["lanzadera-arbol:piso-1-2", "parque-arbol:piso-1-0"]);
        // No parapets on the clouds, nor the crew pad's hull and columns, nor the tidal units in the sea.
        expect(L.blocks.some((q) => q.look === "pretil" || q.look === "columna" || q.look === "plataforma")).toBe(false);
        expect(L.props.some((q) => q.kind === "tidal")).toBe(false);
      });

      it("D74: lo que estaba sobre el mar, cada uno sobre su nube (colosal si es grande) en un segundo anillo alrededor de la cumbre; su cubierta es la cima de la nube", () => {
        const E = L.nubes!.estructuras;
        expect(E.map((e) => e.id).sort()).toEqual(["lanzadera", "lanzadera-control", "muelle", "parque", "parque-control", "pista", "plataforma"]);
        for (const e of E.filter((q) => q.id !== "pista")) {
          expect(Math.hypot(e.x - CENTRO_NUBES.x, e.z - CENTRO_NUBES.z), e.id).toBeCloseTo(RING_ESTRUCTURAS_M, 3);
          // Clear of the floors' crown.
          for (const f of H.esferas) expect(Math.hypot(e.x - f.burbuja.c.x, e.z - f.burbuja.c.z), `${e.id} ${f.def.id}`).toBeGreaterThan(e.r + f.burbuja.r + 40);
          for (const g of E) if (g !== e && g.id !== "pista") expect(Math.hypot(e.x - g.x, e.z - g.z), `${e.id} ${g.id}`).toBeGreaterThan(e.r + g.r + 40);
          // Its deck on the cloud's top, walked on round it.
          for (const d of e.decks) expect(L.world.floors.some((f) => f.area === d && Math.abs(f.y - e.y) < 0.05), d).toBe(true);
          expect(L.world.floors.some((f) => f.id.startsWith(`${e.id}:nube:cubierta-`) && Math.abs(f.y - e.y) < 0.05), e.id).toBe(true);
        }
        // The big ones on colossal clouds (deeper than a floor's cumulus).
        for (const id of ["lanzadera", "parque", "plataforma", "pista"]) {
          const e = E.find((q) => q.id === id)!;
          expect(e.colosal, id).toBe(true);
          expect(e.grosor, id).toBeGreaterThan(NUBE_PISO.grosor[1]);
        }
        // The islands go with them: their rect, deck and pad.
        for (const id of ["lanzadera", "parque", "muelle", "plataforma"] as const) {
          const i = L.islands.find((q) => q.id === id)!;
          const e = E.find((q) => q.id === id)!;
          // D116 (T91): the launch pad's deck stands on its columns, over its cloud, by the height rule.
          if (id === "plataforma") expect(i.deckY, id).toBeGreaterThan(e.y + 100);
          else expect(i.deckY, id).toBeCloseTo(e.y, 6);
          expect(Math.hypot((i.rect.x0 + i.rect.x1) / 2 - e.x, (i.rect.z0 + i.rect.z1) / 2 - e.z), id).toBeLessThan(e.r);
          expect(i.pad.at.y, id).toBeGreaterThan(e.y - 0.01);
        }
        // The Electron on the launch cap (where the trunk was), over 300 m from its control and from every floor.
        const ctl = L.machines.find((q) => q.id === "lanzadera-control")!;
        expect(Math.hypot(L.crown.x - ctl.x, L.crown.z - ctl.z)).toBeGreaterThan(300);
        for (const f of H.esferas) expect(Math.hypot(L.crown.x - f.burbuja.c.x, L.crown.z - f.burbuja.c.z) - f.burbuja.r, f.def.id).toBeGreaterThan(300);
        expect(L.props.find((q) => q.kind === "electron")!.y).toBeGreaterThan(NUBES_ESTRUCTURAS.lanzadera.cima);
      });

      it("D74: la pista de hielo azul y su plataforma con el Il-76MDK, en una nube en rodillo al norte de la cumbre; el glaciar (hielo) se queda en el mar", () => {
        const pista = L.nubes!.estructuras.find((q) => q.id === "pista")!;
        expect(pista.rect!.x1 - pista.rect!.x0).toBeGreaterThan(3000 * k);
        expect(pista.z - CENTRO_NUBES.z).toBeGreaterThan(RING_ESTRUCTURAS_M);
        for (const f of L.world.floors.filter((q) => q.area === "glaciar:pista")) expect(f.y, f.id).toBeCloseTo(NUBE_PISTA.cima, 6);
        expect(L.props.find((q) => q.kind === "il76")!.y).toBeCloseTo(NUBE_PISTA.cima, 6);
        expect(L.machines.find((q) => q.id === "glaciar-avion")!.y).toBeCloseTo(NUBE_PISTA.cima, 6);
        // «Ir» al puesto 6 (Tareas) lleva al punto de su máquina: sube con ella a la nube, no se queda en el hielo (PX-47).
        for (const m of L.machines) {
          const pt = L.graph.points.find((q) => q.id === `m:${m.id}`);
          if (pt) expect(Math.hypot(pt.x - m.x, pt.z - m.z) + Math.abs(pt.y - m.y), m.id).toBeLessThan(40);
        }
        for (const id of ["glaciar:campamento", "glaciar:hielo-azul", "glaciar:supervivencia", "glaciar:helipuerto"]) expect(L.world.floors.find((f) => f.area === id)!.y, id).toBeLessThan(1);
      });

      it("se llega volando desde la explanada de la montaña a cada piso, y se vuelve (Áreas «Ir»)", () => {
        const from = "entrenamiento:helipuerto:centro";
        const seen = reachable(L.graph, from);
        for (const e of H.entradas) expect(seen.has(e.point), e.id).toBe(true);
        const despegue = L.graph.points.find((p) => p.id === "entrenamiento:despegue")!;
        expect(despegue.fly).toBeTruthy();
        for (const a of L.areas.filter((q) => q.id.endsWith(":piso-1") || q.id === "ciencias:cima" || q.id === "astronautas:piso-especial" || ["lanzadera:casquete", "parque:casquete", "muelle:muelle", "plataforma:cubierta", "glaciar:pista", "lanzadera-arbol:piso-1-2", "parque-arbol:piso-1-0", "glaciar:campamento"].includes(q.id))) {
          const w = shortestWay(L.graph, from, a.point);
          expect(w, a.id).toBeDefined();
          expect(w!.some((p) => p.fly), a.id).toBe(true);
        }
      });

      it("el borde de su nube la para como el de una isla (no se cae al mar andando)", () => {
        const e = H.esferas[0]!;
        const at = { x: e.burbuja.c.x, y: e.suelo, z: e.burbuja.c.z, motion: "suelo" as const, area: e.def.id };
        expect(dropLimit(at as never, at as never)).toBeLessThan(e.suelo - SEA_Y);
      });
    });
  }
});

describe("D103 (T80): los vuelos no rozan el cuerpo de la nube de un piso", () => {
  it("cada nube de piso es un obstáculo sin puerta bajo su burbuja, y ningún vuelo entre sus rellanos la cruza", () => {
    const L = buildLayout(1, "nubes");
    const cuerpos = obstaculosVuelo(L).filter((b) => b.id.startsWith("nube:"));
    expect(cuerpos.length).toBe(L.hollow.esferas.length);
    for (const [i, e] of L.hollow.esferas.entries()) {
      const c = cuerpos[i]!;
      // Su cima justo bajo el piso; tan honda como su cúmulo.
      expect(c.c.y + c.r).toBeLessThan(e.suelo);
      expect(2 * c.r).toBeGreaterThanOrEqual(grosorNubePiso(i) - 1e-9);
    }
    const seg = (p: { x: number; y: number; z: number }, a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => {
      const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
      const l2 = d.x * d.x + d.y * d.y + d.z * d.z || 1;
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z) / l2));
      return Math.hypot(a.x + d.x * t - p.x, a.y + d.y * t - p.y, a.z + d.z * t - p.z);
    };
    // Entre todas las entradas (rellanos, despegue, estructuras) y las perchas de los maestros en las cimas: antes de T80,
    // 143 de 1326 vuelos cruzaban el cuerpo de la nube de otro piso.
    const rellanos = [...L.hollow.entradas, ...perchasEnNubes(L)];
    let malos = 0;
    let n = 0;
    for (let i = 0; i < rellanos.length; i++)
      for (let j = i + 1; j < rellanos.length; j++) {
        const a = rellanos[i]!;
        const b = rellanos[j]!;
        const pts = caminoDeVuelo(a, b, obstaculosVuelo(L), recintoVuelo(L));
        n++;
        for (const c of cuerpos) {
          if (Math.hypot(a.x - c.c.x, a.y - c.c.y, a.z - c.c.z) < c.r + 6 || Math.hypot(b.x - c.c.x, b.y - c.c.y, b.z - c.c.z) < c.r + 6) continue;
          if (pts.some((p, k) => k > 0 && seg(c.c, pts[k - 1]!, p) < c.r - 0.5)) {
            malos++;
            break;
          }
        }
      }
    expect(n).toBeGreaterThan(1000);
    expect(malos).toBe(0);
  });
});
