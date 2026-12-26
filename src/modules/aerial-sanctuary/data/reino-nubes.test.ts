import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { CAPA_ISLA, LLEGADA, REINO, RETIRADO_S3, ajustarFondo, alturaReino, areaRetirada, mundoDeZona, recintoDeZona, yReino, zonaDeArea, zonaDePunto } from "./reino-nubes";
import { UMBRAL_ZONAS, corteColumnas, cumbre, fondoReino, puertaZona, sueloMasBajo, umbralBajada, umbralSubida } from "../domain/umbral-zonas";
import { buildMolinos } from "./molinos-arbol";
import { buildHidraulica } from "./hidraulica-s3";
import { columnasIsla } from "./columnas-reino";
import { CENTRO_NUBES } from "./pisos-nube";
import type { WalkWorld } from "../domain/walk";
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
  it("la altura del reino es real (~40 km)", () => {
    expect(alturaReino(REINO.yBase)).toBe(40000);
    expect(yReino(alturaReino(123))).toBeCloseTo(123, 9);
    expect(REINO.marNubesM.value).toBe(12000);
    expect(CAPA_ISLA.cima * CAPA_ISLA.escala).toBeCloseTo(12000, -2);
  });
  it("D156 (T118): bajo todo piso del reino se ofrece bajar a la isla; las columnas no cuentan; el vacío, más abajo", () => {
    const u = umbralBajada(reino);
    // The columns go down to the cut, under every floor: not floors.
    expect(corteColumnas(reino)).toBeLessThan(sueloMasBajo(reino));
    for (const f of reino.floors) if (f.area !== "reino:vacio" && !f.area.endsWith(":tronco") && f.y > corteColumnas(reino) + 0.5) expect(f.y, f.id).toBeGreaterThan(u);
    // The lowest of the caps, decks and solids over the cut (T121: the branches and struts under them) sets it.
    expect(sueloMasBajo(reino)).toBe(Math.min(...reino.floors.filter((f) => /casquete|cubierta|piso|cima|plataforma|rama-/.test(f.area)).map((f) => f.y), ...reino.solids.filter((q) => q.y0 > corteColumnas(reino) + 0.5).map((q) => q.y0)));
    expect(puertaZona("reino", u - 1, u)).toBe("isla");
    expect(puertaZona("reino", u + 1, u)).toBeUndefined();
    expect(reino.floors.find((f) => f.area === "reino:vacio")!.y).toBe(fondoReino(u));
    // A new, lower floor (over the columns' cut) moves it (and the void) by itself.
    const w: WalkWorld = { floors: [...reino.floors], waters: reino.waters, solids: reino.solids };
    (w.floors as typeof reino.floors[number][]).push({ id: "nuevo", area: "nuevo:piso", y: u, x0: 0, x1: 10, z0: 0, z1: 10 });
    expect(ajustarFondo(w)).toBe(u - UMBRAL_ZONAS.margenM);
    expect(w.floors.find((f) => f.area === "reino:vacio")!.y).toBe(fondoReino(u - UMBRAL_ZONAS.margenM));
  });
  it("D156 (T118): en la isla, sobre techos, molinos, torres, máquinas, sitios del Mapa y la cumbre se ofrece subir; bajo la capa de nubes", () => {
    const M = buildMolinos("isla", 1.5, columnasIsla(1.5));
    const H = buildHidraulica(1.5);
    const w: WalkWorld = { floors: [...isla.floors, ...M.torres.world.floors, ...H.torre.world.floors, ...H.suelos], waters: [...isla.waters, ...M.torres.world.waters], solids: [...isla.solids, ...M.torres.world.solids, ...H.torre.world.solids, ...H.solidos, ...M.mecanismos.map((m) => m.gondola)], grounds: isla.grounds! };
    const puntos = L.graph.points.filter((p) => zonaDePunto(p, suelo) === "isla" && !areaRetirada(p.id));
    const top = cumbre(w, CENTRO_NUBES);
    expect(top).toBeGreaterThan(500);
    const u = umbralSubida(w, { capa: CAPA_ISLA.base, cumbre: top, puntos });
    expect(u).toBeGreaterThan(top);
    for (const g of M.mecanismos) expect(u, "góndola").toBeGreaterThan(g.gondola.y1);
    for (const p of puntos) expect(u, p.id).toBeGreaterThan(p.y);
    // Reachable: under the layer's base, her roof flying.
    expect(u).toBeLessThan(CAPA_ISLA.base - UMBRAL_ZONAS.llegadaM);
    expect(puertaZona("isla", u + 1, u)).toBe("reino");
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
