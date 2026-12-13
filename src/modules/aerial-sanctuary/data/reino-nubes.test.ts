import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { CAPA_ISLA, LLEGADA, REINO, RETIRADO_S3, alturaReino, areaRetirada, bordeReino, enLaPuerta, mundoDeZona, yReino, zonaDeArea } from "./reino-nubes";
import { floorAt } from "../domain/walk";

const L = buildLayout(1.5, "nubes");
const suelo = (x: number, z: number) => {
  for (const g of L.world.grounds ?? []) {
    const y = g.heightAt(x, z);
    if (y !== undefined) return y;
  }
  return undefined;
};
const zonaArea = new Map(L.areas.map((a) => [a.id, zonaDeArea(a, suelo)]));
const reino = mundoDeZona(L.world, "reino", (a) => zonaArea.get(a), suelo);
const isla = mundoDeZona(L.world, "isla", (a) => zonaArea.get(a), suelo);

describe("el 3 en dos escenas (D110–D112, T88)", () => {
  it("el reino tiene los pisos, la cima, el piso especial, la abeja y las estructuras; la isla, la montaña, el despegue y el glaciar", () => {
    for (const id of ["ciencias:cima", "astronautas:piso-especial", "entrenamiento:pupa", "lanzadera:casquete", "parque:casquete", "plataforma:cubierta"]) expect(zonaArea.get(id), id).toBe("reino");
    for (const id of ["entrenamiento:despegue", "bioma:estacion", "bioma:nieves", "glaciar:campamento"]) expect(zonaArea.get(id), id).toBe("isla");
    for (const e of L.hollow.entradas.filter((q) => q.kind !== "anillo" && q.area !== "entrenamiento:despegue")) expect(zonaArea.get(e.area) ?? "reino", e.id).toBe("reino");
  });
  it("cada zona se anda sola: el reino sin montaña ni mar (bajo él, el vacío); la isla sin los pisos", () => {
    expect(reino.grounds).toBeUndefined();
    expect(reino.waters.some((w) => w.id === "mar")).toBe(false);
    expect(reino.floors.some((f) => f.area === "reino:vacio")).toBe(true);
    expect(isla.waters.some((w) => w.id === "mar")).toBe(true);
    expect(isla.floors.some((f) => L.hollow.s1Floors.has(f.id))).toBe(false);
    expect(reino.floors.filter((f) => L.hollow.s1Floors.has(f.id)).length).toBe([...L.hollow.s1Floors].filter((id) => L.world.floors.some((f) => f.id === id)).length);
  });
  it("sus llegadas tienen suelo en su zona", () => {
    const p = L.graph.points.find((q) => q.id === LLEGADA.reino)!;
    expect(floorAt(reino, p.x, p.y + 0.5, p.z)?.area).not.toBe("reino:vacio");
    const q = L.graph.points.find((x) => x.id === LLEGADA.isla)!;
    expect(floorAt(isla, q.x, q.y + 0.5, q.z) ?? suelo(q.x, q.z)).toBeDefined();
  });
  it("el borde del reino queda bajo su piso más bajo; la altura del reino es real (~40 km)", () => {
    expect(bordeReino(reino)).toBeLessThanOrEqual(300);
    expect(alturaReino(REINO.yBase)).toBe(40000);
    expect(yReino(alturaReino(123))).toBeCloseTo(123, 9);
    expect(REINO.marNubesM.value).toBe(12000);
  });
  it("la puerta: cayendo, al llegar a la cima del mar de nubes; en la isla, al subir a la base de la capa", () => {
    expect(enLaPuerta("reino", { alturaM: 14000, y: 0 })).toBe(false);
    expect(enLaPuerta("reino", { alturaM: 12700, y: 0 })).toBe(true);
    expect(enLaPuerta("isla", { y: CAPA_ISLA.base - 1 })).toBe(false);
    expect(enLaPuerta("isla", { y: CAPA_ISLA.base })).toBe(true);
    expect(CAPA_ISLA.cima * CAPA_ISLA.escala).toBeCloseTo(12000, -2);
  });
  it("D118, D119 (T93): sin helipuertos, muelle de alfombras ni la pista con el Il-76 en ninguna de las dos zonas", () => {
    for (const w of [reino, isla]) expect(w.floors.some((f) => areaRetirada(f.area)), "suelos retirados").toBe(false);
    expect(areaRetirada("glaciar:pista")).toBe(true);
    expect(areaRetirada("entrenamiento:helipuerto")).toBe(true);
    expect(areaRetirada("entrenamiento:despegue")).toBe(false);
    expect(RETIRADO_S3.props).toEqual(expect.arrayContaining(["il76", "helideck", "carpet-pad"]));
  });
});
