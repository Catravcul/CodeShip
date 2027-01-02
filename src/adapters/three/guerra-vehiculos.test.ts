import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { ANILLOS, MEDIDAS, RADIO, TALLA_UNIDAD } from "@modules/macrocosmos/data/partida";
import { AVENIDA, VEHICULOS, type TipoVehiculo } from "@modules/macrocosmos/data/turismo";
import { MARCHAS, nave, vehiculo, type FormaVehiculo } from "./guerra-vehiculos";

const talla = (f: FormaVehiculo): THREE.Vector3 => {
  const b = new THREE.Box3();
  for (const g of [f.cuerpo, f.tela]) b.union(new THREE.Box3().setFromBufferAttribute(g.attributes.position as THREE.BufferAttribute));
  expect(b.min.y).toBeGreaterThanOrEqual(-0.01);
  return b.getSize(new THREE.Vector3());
};
// («todo», the open world's, goes on no avenue.)
describe("las formas de los vehículos de los turistas", () => {
  it.each((Object.keys(VEHICULOS) as TipoVehiculo[]).flatMap((t) => MARCHAS.filter((m) => m !== "todo").map((m) => [t, m] as const)))("%s con %s: cabe en su carril y va en la escala de la gente", (t, m) => {
    const s = talla(vehiculo(t, m));
    expect(s.x / 2).toBeLessThan(Math.min(AVENIDA.vuelta - ANILLOS[0][1] - RADIO.apoyo, ANILLOS[1][1] - AVENIDA.ida - RADIO.defensa));
    expect(s.y).toBeGreaterThan(TALLA_UNIDAD.gente * 0.8);
    expect(s.y).toBeLessThan(MEDIDAS.comun.altoM / 2);
  });
  it("la nave cabe en la pista", () => {
    for (const agua of [false, true]) expect(talla(nave(agua)).x).toBeLessThan(MEDIDAS.comun.anchoM);
  });
});
