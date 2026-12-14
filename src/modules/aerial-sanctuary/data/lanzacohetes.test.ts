import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { launchStage } from "./stages";
import { AIRE_DEBAJO_DEL_REINO, DISTANCIA_MINIMA_M, LANZACOHETES, LC39A, LANZAR_DESDE_ARRIBA, PISOS_LANZACOHETES } from "./lanzacohetes";
import { REINO } from "./reino-nubes";
import { ESCALA_MOLINO } from "./molinos-arbol";

describe("el lanzacohetes del 3: un edificio-árbol de agua a escala real (D116, T91)", () => {
  for (const k of [1, 1.5]) {
    const L = buildLayout(k, "nubes");
    const P = L.lanzacohetes!;
    it(`k=${k}: sus columnas son edificios-árbol del santuario 1 (tronco de agua, armazón de madera, ramas a sus puntas) que suben del mar (D144)`, () => {
      expect(P.arbol.towers.length).toBe(LANZACOHETES.columnas);
      for (const t of P.arbol.towers) {
        expect(t.frame.length, t.id).toBeGreaterThan(20);
        expect(t.tips.length, t.id).toBeGreaterThanOrEqual(2);
        // D139 (T106): a tree-building full of floors, all under the deck (and empty at a launch: the 300 m rule).
        expect(t.floors.length, t.id).toBe(PISOS_LANZACOHETES[P.arbol.towers.indexOf(t)]!.length);
        for (const f of t.floors) expect(f.y + P.en.y, `${t.id} ${f.name}`).toBeLessThan(P.cubiertaY - LANZACOHETES.grosor);
        expect(L.world.waters.some((w) => w.area === `${t.id}:tronco`), t.id).toBe(true);
        expect(L.world.waters.filter((w) => w.area.startsWith(`${t.id}:rama`)).length, t.id).toBeGreaterThan(0);
        // D144 (T109): its base is on the sea, 40 km down: in the kingdom its trunk goes down to the cut, with no base.
        expect(L.world.floors.some((f) => f.area === `base:${t.id}`), t.id).toBe(false);
        expect(Math.min(...L.world.waters.filter((w) => w.area === `${t.id}:tronco`).map((w) => w.yBottom)), t.id).toBeLessThanOrEqual(ESCALA_MOLINO.corteReino);
        // Its tips out in the open, not under the deck.
        for (const tip of t.tips) for (const d of P.cubierta) expect(tip.rect.x1 + P.en.x <= d.x0 + 1e-6 || tip.rect.x0 + P.en.x >= d.x1 - 1e-6 || tip.rect.z1 + P.en.z <= d.z0 + 1e-6 || tip.rect.z0 + P.en.z >= d.z1 - 1e-6, t.id).toBe(true);
      }
      expect(P.en.y).toBe(0);
      expect(L.nubes!.estructuras.some((e) => e.id === "plataforma")).toBe(false);
    });
    it(`k=${k}: la regla de altura de Cold Sanctuary: la cubierta, 30 m sobre lo más alto de los pisos`, () => {
      const top = Math.max(...L.world.floors.filter((f) => f.y > 300 && !f.area.startsWith("plataforma:") && !f.area.includes("lanzacohetes") && !f.area.includes("torre-starship") && !f.area.startsWith("recepcion:")).map((f) => f.y));
      expect(P.cubiertaY).toBeGreaterThanOrEqual(top + 30);
      expect(P.altura.why).toMatch(/\+ 30 m/);
      expect(L.islands.find((i) => i.id === "plataforma")!.deckY).toBe(P.cubiertaY);
    });
    it(`k=${k}: a ${DISTANCIA_MINIMA_M} m o más de todos los pisos de los molinos (LaunchHeightRule.MinDistance); los suyos, con el control de misión, se vacían al lanzar`, () => {
      expect(L.machines.find((m) => m.id === "lanzadera-control")?.area).toBe("lanzacohetes-columna-1:piso-1");
      const deck = P.cubierta;
      for (const e of L.hollow.esferas) for (const d of deck) {
        const dx = Math.max(d.x0 - e.burbuja.c.x, 0, e.burbuja.c.x - d.x1);
        const dz = Math.max(d.z0 - e.burbuja.c.z, 0, e.burbuja.c.z - d.z1);
        expect(Math.hypot(dx, dz) - e.burbuja.r, e.def.id).toBeGreaterThan(DISTANCIA_MINIMA_M);
      }
    });
    it(`k=${k}: la 39A a escala real: la torre fija de 105,8 m, el brazo de acceso a 80,8 m, la trinchera de 149 × 17,7 × 12,8 m y el Falcon 9 encima`, () => {
      expect(LC39A.torreM.value).toBeCloseTo(105.8, 1);
      expect(LC39A.brazoM.value).toBeCloseTo(80.8, 1);
      const T = P.trinchera;
      expect(T.z1 - T.z0).toBeCloseTo(LC39A.trinchera.value.largo, 3);
      expect(T.x1 - T.x0).toBeCloseTo(LC39A.trinchera.value.ancho, 3);
      expect(T.y1 - T.y0).toBeCloseTo(LC39A.trinchera.value.hondo, 3);
      const tower = L.props.find((p) => p.kind === "crew-tower")!;
      expect(tower.size?.y).toBeCloseTo(105.8, 1);
      const f9 = L.props.find((p) => p.kind === "falcon9")!;
      expect(f9.y).toBe(P.cohete.y);
      // Over the trench, on its mount; the trench's floor walked.
      expect(f9.x).toBeGreaterThan(T.x0);
      expect(f9.z).toBeGreaterThan(T.z0);
      expect(L.world.floors.some((f) => f.area === "plataforma:trinchera" && Math.abs(f.y - T.y0) < 0.01)).toBe(true);
      // Her launch day: the arm at the real level over the deck, and the arm 25 m long from the tower to the white room.
      const st = launchStage(L)!;
      expect(st.her["brazo-acceso"]!.y - P.cubiertaY).toBeCloseTo(LC39A.brazoM.value, 0);
      expect(L.machines.find((m) => m.id === "plataforma-acceso")!.y).toBe(P.cubiertaY);
      expect(L.areas.find((a) => a.id === "plataforma:cubierta")!.floorY).toBe(P.cubiertaY);
    });
  }
  it("despegar desde 40 km: más del 99 % del aire queda abajo (el Pegasus sale a 11,9 km; los rockoons, a ~21 km)", () => {
    expect(AIRE_DEBAJO_DEL_REINO).toBeGreaterThan(0.99);
    expect(REINO.alturaM.value).toBeGreaterThan(LANZAR_DESDE_ARRIBA.rockoonM.value);
    expect(LANZAR_DESDE_ARRIBA.rockoonM.value).toBeGreaterThan(LANZAR_DESDE_ARRIBA.pegasusM.value);
    expect(LANZAR_DESDE_ARRIBA.aveMasAltaM.value).toBeLessThan(REINO.alturaM.value);
  });
});
