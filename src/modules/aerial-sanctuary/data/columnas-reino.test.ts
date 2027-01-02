import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { CAPA_ISLA, mundoDeZona, zonaDeArea } from "./reino-nubes";
import { ESCALA_MOLINO, buildMolinos } from "./molinos-arbol";
import { columnasIsla } from "./columnas-reino";
import type { Floor, Water } from "../domain/walk";

/**
 * D144 (T109; Berón 2026-12-14: «todos los edifico-arbol deben ir desde el mar que es donde está su base… el lanza-cohetes
 * flotaba en el aire, además de haber pisos sueltos flotando»): nothing of the kingdom floats. Every floor of the kingdom
 * is in a tree-building whose column of water goes on down to the kingdom's lower edge (and, drawn, into the dark), and
 * on the island each of those columns comes up from the sea and goes into the clouds.
 */
const K = 1.5;
const L = buildLayout(K, "nubes");
const suelo = (x: number, z: number) => {
  for (const g of L.world.grounds ?? []) {
    const y = g.heightAt(x, z);
    if (y !== undefined) return y;
  }
  return undefined;
};
const zona = new Map(L.areas.map((a) => [a.id, zonaDeArea(a, suelo)]));
const reino = mundoDeZona(L.world, "reino", (a) => zona.get(a), suelo);
const tree = (area: string) => area.split(":")[0]!;
/** The kingdom's columns: its trunks that go down to the cut (under it, the column is drawn into the dark). */
const columnas = reino.waters.filter((w) => w.area.endsWith(":tronco") && w.yBottom <= ESCALA_MOLINO.corteReino + 0.01);
/** Their pieces: each column's trunk and branches (a tip hangs from its branch). */
const piezas = reino.waters.filter((w) => columnas.some((c) => tree(c.area) === tree(w.area)));
type Caja = { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
const hueco = (a: Caja, b: Caja) => Math.hypot(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.z0 - b.z1, b.z0 - a.z1));

describe("D144 (T109): todo edificio-árbol del reino nace del mar; nada flota", () => {
  it("hay columnas: los 7 molinos, las 2 del lanzacohetes, las 2 de la torre de la Starship y las de los 2 casquetes", () => {
    const ids = new Set(columnas.map((c) => tree(c.area)));
    for (const id of ["ciencias", "servicios", "entrenamiento", "campos", "molino-1", "produccion", "molino-2", "lanzacohetes-columna-1", "lanzacohetes-columna-2", "torre-starship-columna-1", "torre-starship-columna-2", "lanzadera-columna", "parque-columna"]) expect(ids.has(id), id).toBe(true);
  });

  it("ningún suelo del reino sin su columna hasta el borde inferior: cada uno pegado a un tronco (o a su rama) o encima de él", () => {
    const porArea = new Map<string, Floor[]>();
    for (const f of reino.floors) if (f.area !== "reino:vacio") porArea.set(f.area, [...(porArea.get(f.area) ?? []), f]);
    const areas = [...porArea].map(([area, fs]) => ({ area, fs, y0: Math.min(...fs.map((f) => f.y)) }));
    // Held: a trunk (or a branch of it) beside it within a few metres (its braces), from under it up to it or nearly
    // (a deck lies over the roof of its trunks: the launch pad's 14 m of deck)…
    const sostiene = (f: Floor, y0: number) => (w: Water) => hueco(f, w) <= 6 && w.yBottom < y0 && w.yTop >= y0 - 30;
    const sujetos = new Set(areas.filter((a) => a.fs.some((f) => piezas.some(sostiene(f, a.y0)))).map((a) => a.area));
    // …or one deck with a held one (a room of the special floor inside its platform of steel), at its level.
    for (let cambia = true; cambia; ) {
      cambia = false;
      for (const a of areas)
        if (!sujetos.has(a.area) && a.fs.some((f) => reino.floors.some((g) => sujetos.has(g.area) && Math.abs(g.y - f.y) < 0.5 && hueco(f, g) < 0.5))) {
          sujetos.add(a.area);
          cambia = true;
        }
    }
    expect(areas.filter((a) => !sujetos.has(a.area)).map((a) => `${a.area} (${Math.round(a.y0)} m)`)).toEqual([]);
  });

  it("nada en el reino se queda en su base ni en la cima de una nube: sin bases negras, pies ni cubiertas de nube", () => {
    expect(reino.floors.filter((f) => /^base:/.test(f.area) || /:pie$/.test(f.area) || f.id.includes(":nube:cubierta-")).map((f) => f.id)).toEqual([]);
    for (const c of columnas) expect(c.yBottom, c.area).toBeLessThanOrEqual(ESCALA_MOLINO.corteReino);
  });

  it("en la isla, cada columna del reino sube del mar (sin tierra bajo ella) hasta perderse en las nubes", () => {
    const M = buildMolinos("isla", K, columnasIsla(K));
    const isla = M.torres.world.waters.filter((w) => w.area.endsWith(":tronco"));
    for (const c of columnas) {
      const cx = (c.x0 + c.x1) / 2;
      const cz = (c.z0 + c.z1) / 2;
      const t = isla.find((w) => Math.hypot((w.x0 + w.x1) / 2 - cx, (w.z0 + w.z1) / 2 - cz) < 1);
      expect(t, tree(c.area)).toBeDefined();
      expect(t!.yTop, tree(c.area)).toBeGreaterThan(CAPA_ISLA.cima);
      expect(t!.yBottom, tree(c.area)).toBeLessThanOrEqual(1);
      for (const [x, z] of [[t!.x0, t!.z0], [t!.x1, t!.z0], [t!.x0, t!.z1], [t!.x1, t!.z1], [cx, cz]] as const) expect(suelo(x, z), `${tree(c.area)}: tierra bajo su base`).toBeUndefined();
    }
  });
});
