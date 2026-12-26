import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { buildLayout } from "./layout";
import { mundoDeZona, recintoDeZona, zonaDeArea, zonaDePunto } from "./reino-nubes";
import { buildMolinos } from "./molinos-arbol";
import { conRamas, ramasDelReino } from "./columnas-reino";
import { obstaculosVuelo } from "./montana";
import { cajasDelReino } from "./vuelo-reino";
import { caminoDeVuelo } from "../domain/vuelo-esferas";
import { cruza } from "../domain/vuelo-cajas";
import { placeAt } from "../domain/walk";
import { mapaDelNivel } from "../application/ligado-s23";
import { inHallScene } from "./montana";

describe("los vuelos del reino rodean troncos y sólidos (T121, D158)", () => {
  const L = buildLayout(WORLD_SCALE, "nubes");
  const suelo = () => undefined;
  const za = new Map(L.areas.map((a) => [a.id, zonaDeArea(a, suelo)]));
  const W = mundoDeZona(L.world, "reino", (a) => za.get(a), suelo);
  const ramas = ramasDelReino(W);
  conRamas(W, ramas);
  const K = cajasDelReino(W, buildMolinos("reino", WORLD_SCALE).mecanismos);
  const R = { ...recintoDeZona(L.hollow.recinto, "reino"), cajas: K };
  const byPoint = new Map(L.graph.points.map((p) => [p.id, p]));
  // Every place one flies from in the kingdom (each floor's landing, a ring's, a platform's): a way to a site of the Mapa
  // walks on its floor and flies between two of these (src/aerial-sanctuary.ts frameRoute), so these are all its flights.
  const sitios = L.graph.points.filter((p) => p.fly && zonaDePunto(p, suelo) === "reino");
  const mapa = mapaDelNivel(L, 3, inHallScene).filter((a) => zonaDePunto(a.centre, suelo) === "reino");
  const troncos = W.waters.filter((w) => w.area.endsWith(":tronco"));

  it("hay sitios del reino entre los que volar, y cada sitio del Mapa del reino se alcanza desde uno", () => {
    expect(sitios.length).toBeGreaterThan(40);
    expect(mapa.filter((a) => !byPoint.get(a.point))).toEqual([]);
  });

  it("ningún vuelo entre dos sitios del Mapa del reino cruza un sólido o un tronco de agua", () => {
    const malos: string[] = [];
    for (const a of sitios)
      for (const b of sitios) {
        if (a === b) continue;
        const w = caminoDeVuelo(a, b, obstaculosVuelo(L), R);
        for (let i = 1; i < w.length; i++) {
          const p = { ...w[i - 1]!, y: w[i - 1]!.y + 1 };
          const q = { ...w[i]!, y: w[i]!.y + 1 };
          const t = troncos.find((t) => cruza(p, q, { x0: t.x0, x1: t.x1, z0: t.z0, z1: t.z1, y0: t.yBottom, y1: t.yTop }));
          if (t || K.choca(w[i - 1]!, w[i]!)) {
            malos.push(`${a.id} → ${b.id}${t ? ` (${t.area})` : ""}`);
            break;
          }
        }
      }
    expect(malos.length, malos.slice(0, 12).join("\n")).toBe(0);
  }, 120000);

  it("en cada tronco de agua del reino se entra por una puerta y se nada, del techo al corte (T121)", () => {
    const sinPuerta: string[] = [];
    for (const t of troncos) {
      const cx = (t.x0 + t.x1) / 2;
      const cz = (t.z0 + t.z1) / 2;
      const h = (t.x1 - t.x0) / 2;
      const cerca = W.solids.filter((s) => s.x1 > t.x0 - 6 && s.x0 < t.x1 + 6 && s.z1 > t.z0 - 6 && s.z0 < t.z1 + 6);
      let puerta = false;
      for (let y = t.yBottom + 1; y < t.yTop - 1 && !puerta; y += 1)
        for (let u = -h + 1; u < h - 1 && !puerta; u += 1)
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
            const fuera = { x: cx + dx * (h + 5) + dz * u, y, z: cz + dz * (h + 5) + dx * u };
            const dentro = { x: cx + dx * (h - 3) + dz * u, y, z: cz + dz * (h - 3) + dx * u };
            if (!cerca.some((s) => cruza(fuera, dentro, s))) {
              puerta = true;
              break;
            }
          }
      const arriba = placeAt(W, cx, t.yTop - 2, cz);
      const abajo = placeAt(W, cx, t.yBottom + 1, cz);
      if (!puerta || arriba?.motion !== "agua" || abajo?.motion !== "agua") sinPuerta.push(`${t.area}${puerta ? "" : " sin puerta"}`);
    }
    expect(sinPuerta).toEqual([]);
  });

  it("las columnas desnudas bajo sus pisos llevan ramas de frutales, que se nadan desde el tronco y se pisan en su punta (T121)", () => {
    for (const id of ["lanzacohetes-columna-1", "lanzacohetes-columna-2", "torre-starship-columna-1", "torre-starship-columna-2"]) expect(ramas.filter((r) => r.id.startsWith(`${id}:`)).length, id).toBeGreaterThanOrEqual(4);
    for (const r of ramas) {
      const t = troncos.find((q) => r.id.startsWith(q.area.replace(":tronco", ":")))!;
      const c = { x: (t.x0 + t.x1) / 2, y: r.tubo.yBottom + 4, z: (t.z0 + t.z1) / 2 };
      const fuera = { x: c.x + r.n.x * 26, y: c.y, z: c.z + r.n.z * 26 };
      expect(W.solids.some((s) => cruza(c, fuera, s)), `${r.id}: del tronco a la rama`).toBe(false);
      expect(placeAt(W, fuera.x, fuera.y, fuera.z)?.motion, r.id).toBe("agua");
      const p = r.punta[0]!;
      expect(placeAt(W, (p.x0 + p.x1) / 2, p.y, (p.z0 + p.z1) / 2)?.area, r.id).toBe(p.area);
    }
  });
});
