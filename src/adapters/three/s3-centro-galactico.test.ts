import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { AGUJERO_NEGRO_VELO, CUERPOS, giroEn } from "@modules/aerial-sanctuary/data/centro-galactico";
import { CentroGalactico } from "./s3-centro-galactico";

describe("D95, D96 (T76): las esferas del sistema solar", () => {
  const c = new CentroGalactico();
  it("sin aros dorados que las sigan (las marcas de los miradores, fuera)", () => {
    const gold: string[] = [];
    c.root.traverse((o) => {
      if (o.name.startsWith("mirador-")) gold.push(o.name);
      if (o instanceof THREE.Mesh && o.geometry instanceof THREE.TorusGeometry) gold.push(o.name || "toro");
    });
    expect(gold).toEqual([]);
  });

  it("D126 (T98): cada una, solo su piel de burbuja de aire (la de los pisos, D60): sin estatuas ni suelos de cristal", () => {
    for (const b of CUERPOS) {
      const g = c.root.getObjectByName(`esfera-${b.id}`)!;
      const piel = g.getObjectByName(`vidrio-${b.id}`) as THREE.Mesh;
      expect((piel.material as THREE.ShaderMaterial).name, b.id).toBe("piel-burbuja");
      expect(g.getObjectByName(`suelos-${b.id}`), b.id).toBeUndefined();
      expect(g.getObjectByName(`estatuas-${b.id}`), b.id).toBeUndefined();
    }
  });

  it("D126: el agujero negro, un velo oscuro transparente que no tapa lo de dentro; su anillo y su disco giran con el sistema (desde T131, una vuelta en 6 h)", () => {
    const s = c.root.getObjectByName("sgra-sombra") as THREE.Mesh;
    const m = s.material as THREE.MeshBasicMaterial;
    expect(m.transparent).toBe(true);
    expect(m.opacity).toBe(AGUJERO_NEGRO_VELO.opacidad);
    expect(m.depthWrite).toBe(false);
    const disco = c.root.getObjectByName("sgra-disco") as THREE.Mesh;
    const t0 = (disco.material as THREE.ShaderMaterial).uniforms.time!.value;
    c.update(120);
    expect((disco.material as THREE.ShaderMaterial).uniforms.time!.value).toBeCloseTo(t0 + giroEn(120) - giroEn(0), 9);
  });
});
