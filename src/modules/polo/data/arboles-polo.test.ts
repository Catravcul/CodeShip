import { describe, expect, it } from "vitest";
import { arbolesPolo, ARBOLES_POLO } from "./arboles-polo";
import { hogaresPolo } from "../domain/hogares";
import { abrirClaros, lugar, tempanos, icebergEn, tierraEn, enBanquisa } from "../domain/hielo";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { carpetRoute } from "@modules/sanctuary-one/data/alfombras";
import { TerrenoArboles } from "../domain/terreno-arboles";

/**
 * Berón 2026-12-18: «los edificios-árbol… tienen la base en el agua, entonces debes buscar o crear espacios para
 * colocarlos; ¿podrías crearlos ya como compartimentos?… cubrir con cristal dejando una puerta para que las alfombras
 * voladoras puedan salir de un piso a otro».
 */
describe("los edificios-árbol en el polo del dragón", () => {
  const A = arbolesPolo();

  it("cada árbol del 1 está, con su base en agua libre: ni banquisa, ni iceberg, ni tierra bajo su base", () => {
    expect(A.TL.towers.map((t) => t.id).sort()).toEqual(ARBOLES_POLO.map((t) => t.id).sort());
    for (const t of A.TL.towers)
      for (let x = t.base.x0; x <= t.base.x1; x += 4)
        for (let z = t.base.z0; z <= t.base.z1; z += 4) {
          expect(tierraEn(x, z), `${t.id} ${x},${z}`).toBeUndefined();
          expect(icebergEn(x, z), `${t.id} ${x},${z}`).toBeUndefined();
          expect(enBanquisa(x, z), `${t.id} ${x},${z}`).toBe(false);
        }
  });

  it("su claro no deja ningún témpano bajo la base (y el polo de Hinlopen no tiene claros)", () => {
    abrirClaros(A.claros);
    for (const t of A.TL.towers)
      for (const f of tempanos()) expect(Math.hypot(f.x - t.x, f.z - t.z) - f.r * 1.2, t.id).toBeGreaterThan(Math.hypot(t.base.x1 - t.x, t.base.z1 - t.z));
    abrirClaros([]);
    const sin = tempanos().length;
    abrirClaros(A.claros);
    expect(tempanos().length).toBeLessThan(sin);
    expect(lugar(A.TL.towers[0]!.x, A.TL.towers[0]!.z)).toBe("mar");
  });

  it("lejos de los hogares de la fauna y entero dentro de la calma de la ventisca, separados entre sí", () => {
    for (const c of A.cajas) {
      const cx = (c.x0 + c.x1) / 2;
      const cz = (c.z0 + c.z1) / 2;
      for (const h of hogaresPolo()) expect(Math.hypot(h.x - cx, h.z - cz), `${c.id} / ${h.especie}`).toBeGreaterThan(150);
      for (const [x, z] of [[c.x0, c.z0], [c.x1, c.z0], [c.x0, c.z1], [c.x1, c.z1]] as const) expect(Math.hypot(x - LIMITE_POLO.centro.x, z - LIMITE_POLO.centro.z), c.id).toBeLessThan(LIMITE_POLO.radioCalma);
    }
    for (const a of A.cajas) for (const b of A.cajas) if (a !== b) expect(a.x1 < b.x0 || b.x1 < a.x0 || a.z1 < b.z0 || b.z1 < a.z0, `${a.id}/${b.id}`).toBe(true);
  });

  it("cada piso es un compartimento de cristal con techo y una puerta por cada estación de alfombras del piso", () => {
    const pisos = A.TL.towers.flatMap((t) => t.floors);
    expect(A.cuartos.length).toBe(pisos.length);
    for (const c of A.cuartos) {
      expect(c.paredes.length, c.id).toBeGreaterThan(4);
      expect(c.y1 - c.y0, c.id).toBeGreaterThanOrEqual(6);
      const suyas = A.estaciones.filter((s) => s.kind === "piso" && (s.area === c.id || s.area.startsWith(`${c.id}:`)));
      expect(suyas.length, c.id).toBeGreaterThan(0);
      expect(c.puertas.map((p) => p.estacion).sort(), c.id).toEqual(suyas.map((s) => s.id).sort());
    }
  });

  it("las alfombras salen por la puerta: su vuelo entre los pisos de un árbol no atraviesa ningún cristal", () => {
    const cristal = A.cuartos.flatMap((c) => [...c.paredes, c.techo]);
    const choca = (x: number, y: number, z: number) => cristal.find((s) => x > s.x0 - 0.3 && x < s.x1 + 0.3 && z > s.z0 - 0.3 && z < s.z1 + 0.3 && y + 1.6 > s.y0 && y < s.y1);
    for (const t of A.TL.towers) {
      const st = A.estaciones.filter((s) => s.tower === t.id);
      for (const a of st)
        for (const b of st) {
          if (a === b || a.kind !== "piso" && b.kind !== "piso") continue;
          const way = carpetRoute({ ...A.world, towers: A.TL.towers }, a, b);
          expect(way.length, `${a.id} → ${b.id}`).toBeGreaterThan(1);
          for (let i = 1; i < way.length; i++) {
            const p = way[i - 1]!;
            const q = way[i]!;
            const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) / 0.5);
            for (let k = 0; k <= n; k++) {
              const f = k / Math.max(1, n);
              const hit = choca(p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f, p.z + (q.z - p.z) * f);
              expect(hit, `${a.id} → ${b.id}`).toBeUndefined();
            }
          }
        }
    }
  });

  it("dentro se anda hasta el rellano de la estación por la puerta; el cristal para en el resto de la pared", () => {
    let y = 0;
    const base = { suelo: () => -40, agua: () => 0, techo: () => undefined };
    const T = new TerrenoArboles(base, A.world, A.cajas, () => y);
    for (const c of A.cuartos) {
      for (const p of c.puertas) {
        const st = A.estaciones.find((s) => s.id === p.estacion)!;
        y = st.y;
        // Just inside and just outside the door, at its middle: walkable or open (no wall).
        const u = (p.desde + p.hasta) / 2;
        const dentro = p.pared === "x" ? { x: p.en - p.fuera.x * 0.6, z: u } : { x: u, z: p.en - p.fuera.z * 0.6 };
        const fuera = p.pared === "x" ? { x: p.en + p.fuera.x * 0.6, z: u } : { x: u, z: p.en + p.fuera.z * 0.6 };
        expect(T.pared(dentro.x, y, dentro.z), `${p.estacion} dentro`).toBe(false);
        expect(T.pared(fuera.x, y, fuera.z), `${p.estacion} fuera`).toBe(false);
        // Beside the door, the glass.
        const lado = p.pared === "x" ? { x: p.en - p.fuera.x * 0.1, z: p.desde - 1.5 } : { x: p.desde - 1.5, z: p.en - p.fuera.z * 0.1 };
        const enCaja = lado.x > c.caja.x0 + 0.5 && lado.x < c.caja.x1 - 0.5 || lado.z > c.caja.z0 + 0.5 && lado.z < c.caja.z1 - 0.5;
        if (enCaja && !(p.pared === c.ladoTronco.pared && p.en === c.ladoTronco.en)) expect(T.pared(lado.x, y, lado.z), `${p.estacion} junto a la puerta`).toBe(true);
      }
      // The floor under her feet inside.
      y = c.y0;
      const mx = (c.caja.x0 + c.caja.x1) / 2;
      const mz = (c.caja.z0 + c.caja.z1) / 2;
      expect(T.techo(mx, mz), c.id).toBeLessThanOrEqual(c.y1);
    }
  });

  it("quien bucea en el mar sigue buceando bajo un tronco, y un témpano no levanta su cámara", () => {
    let y = 0;
    const T = new TerrenoArboles({ suelo: () => 0.5, agua: () => 0, techo: () => undefined }, A.world, A.cajas, () => y);
    const hondas = A.world.waters.filter((w) => w.yBottom < -4 && w.yTop > 2);
    expect(hondas.length).toBeGreaterThan(0);
    for (const w of hondas) {
      const [x, z] = [(w.x0 + w.x1) / 2, (w.z0 + w.z1) / 2];
      for (y = w.yBottom - 0.5; y < -1.6; y += 0.5) {
        expect(T.buceo(x, z), `a ${y} m`).toBe(true);
        expect(T.agua(x, z)).toBe(0);
      }
      // At the top of the sea and over it, the trunk's own water: she floats where she is.
      y = 5;
      expect(T.buceo(x, z)).toBe(false);
      expect(T.agua(x, z)).toBeCloseTo(6.3);
    }
    y = -20;
    expect(T.sueloCamara(-50, 36)).toBeUndefined();
    y = 1;
    expect(T.sueloCamara(-50, 36)).toBe(0.5);
  });
});
