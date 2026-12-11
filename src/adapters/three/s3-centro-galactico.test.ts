import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { CUERPOS } from "@modules/aerial-sanctuary/data/centro-galactico";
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

  it("cada una, su piel de burbuja de aire (la de los pisos, D60) y sus suelos de cristal de lado a lado, que giran con ella", () => {
    for (const b of CUERPOS) {
      const g = c.root.getObjectByName(`esfera-${b.id}`)!;
      const piel = g.getObjectByName(`vidrio-${b.id}`) as THREE.Mesh;
      expect((piel.material as THREE.ShaderMaterial).name, b.id).toBe("piel-burbuja");
      const suelos = g.getObjectByName(`suelos-${b.id}`) as THREE.Mesh;
      expect(suelos, b.id).toBeDefined();
      expect((suelos.material as THREE.Material).transparent, b.id).toBe(true);
      // In the sphere's group (turning with it), with its statues turned the same way.
      expect(suelos.parent, b.id).toBe(g);
      expect(suelos.rotation.z, b.id).toBe(g.getObjectByName(`estatuas-${b.id}`)!.rotation.z);
    }
  });
});
