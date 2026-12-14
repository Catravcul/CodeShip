import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { CAPA_ISLA, LLEGADA, REINO, RETIRADO_S3, alturaReino, areaRetirada, bordeReino, enLaPuerta, mundoDeZona, recintoDeZona, yReino, zonaDeArea } from "./reino-nubes";
import { caminoDeVuelo } from "../domain/vuelo-esferas";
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
    // T108: the island's molino columns and the waterfall's tower are flown to on the island.
    const deIsla = (a: string) => a === "entrenamiento:despegue" || /^(isla-molino|hidraulica):/.test(a);
    for (const e of L.hollow.entradas.filter((q) => q.kind !== "anillo" && !deIsla(q.area))) expect(zonaArea.get(e.area) ?? "reino", e.id).toBe("reino");
    for (const e of L.hollow.entradas.filter((q) => deIsla(q.area))) expect(zonaArea.get(e.area), e.id).toBe("isla");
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

describe("T94 (pendiente de T88): en el reino los vuelos planeados ya no suben a la cota de la cumbre, porque allí no hay montaña", () => {
  const R = recintoDeZona(L.hollow.recinto, "reino");
  const entradas = L.hollow.entradas.filter((e) => (zonaArea.get(e.area) ?? "reino") === "reino" && !areaRetirada(e.area));
  it("el reino vuela sin el suelo de la montaña ni su cota de crucero; la isla sigue con ellos", () => {
    expect(R.suelo).toBeUndefined();
    expect(R.crucero).toBeUndefined();
    expect(recintoDeZona(L.hollow.recinto, "isla")).toBe(L.hollow.recinto);
    expect(L.hollow.recinto.crucero).toBe(570);
  });
  it("entre los sitios del reino, cada vuelo queda bajo los 570 m y rodea lo que no tiene puerta (la esfera de la abeja)", () => {
    const bolas = L.hollow.obstaculos.filter((q) => q.puerta.r <= 0);
    expect(entradas.length).toBeGreaterThan(15);
    for (const a of entradas)
      for (const b of entradas) {
        if (a === b) continue;
        const pts = caminoDeVuelo(a, b, L.hollow.obstaculos, R);
        // (D139: the launch pad's deck went up over the molinos' rotors, 618 m: flights to it end there.)
        expect(Math.max(...pts.map((q) => q.y)), `${a.id} → ${b.id}`).toBeLessThanOrEqual(Math.max(570, a.y, b.y));
        for (const q of pts.slice(1, -1)) expect(q.y, `${a.id} → ${b.id}`).toBeGreaterThan(R.minY);
        const esf = bolas.find((q) => q.id === "esfera-abeja")!;
        for (let i = 1; i < pts.length; i++)
          for (let t = 0; t <= 1; t += 0.05) {
            const p = { x: pts[i - 1]!.x + (pts[i]!.x - pts[i - 1]!.x) * t, y: pts[i - 1]!.y + (pts[i]!.y - pts[i - 1]!.y) * t, z: pts[i - 1]!.z + (pts[i]!.z - pts[i - 1]!.z) * t };
            expect(Math.hypot(p.x - esf.c.x, p.y - esf.c.y, p.z - esf.c.z), `${a.id} → ${b.id}`).toBeGreaterThan(esf.r);
          }
      }
  });
});
