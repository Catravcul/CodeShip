import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { EsferaPiso } from "@modules/aerial-sanctuary/data/montana";
import { radioCubierta } from "@modules/aerial-sanctuary/data/pisos-esfera";
import type { NubeEstructura } from "@modules/aerial-sanctuary/data/layout";
import { contornoNube } from "@modules/nubes/domain/nubes";
import { cimaDeNube } from "@modules/aerial-sanctuary/data/pisos-nube";

/** The lumps round the roll cloud's top, m (of the order of its puffs from above: nubes.ts nubeRodillo). */
const LOBULO_RODILLO = 36;

/**
 * THE FLOORS' CLOUDS, DRAWN (D62, T62; docs/design/nubes.md): the flat top of each floor's cumulus, where she walks round
 * the floor (its `:cubierta-` floors, montana.ts), as one merged mesh (one draw call, ~120 triangles a floor; since D105 its edge in lumps, no disc);
 * the cumulus' body under it is a cloud of the sky's (adapters/three/nubes.ts, one draw call with the rest). Since D76
 * (T67) the sea is drawn as water again (T62 drew it as the top of a sea of clouds).
 */
export function buildCimasNube(esferas: readonly EsferaPiso[], otras: readonly NubeEstructura[] = []): THREE.Mesh {
  // D105 (T84): not a disc (a white ring round each floor) but a cloud's top, its edge in round lumps.
  let n = 0;
  const disco = (x: number, y: number, z: number, r: number) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(cimaDeNube({ x: 0, z: 0 }, r, n++).map((p) => new THREE.Vector2(p.x, -p.z))), 2);
    g.rotateX(-Math.PI / 2);
    g.translate(x, y - 0.05, z);
    return g;
  };
  const parts = [
    ...esferas.map((e) => disco(e.burbuja.c.x, e.suelo, e.burbuja.c.z, radioCubierta(e.burbuja, e.suelo) + 0.3)),
    // D74 (T67): the structures' clouds (their decks are not drawn: the cloud's top is their floor) and the runway's roll
    // cloud (a long flat top round the runway, which is drawn: blue ice).
    ...otras.map((e) => {
      if (!e.rect) return disco(e.x, e.y, e.z, e.r + 0.8);
      // D103 (T80): its top in the shape of a cloud (round lumps all round the strip), not a flat rectangle.
      const shape = new THREE.Shape(contornoNube(e.rect, LOBULO_RODILLO).map((p) => new THREE.Vector2(p.x, -p.z)));
      const g = new THREE.ShapeGeometry(shape, 2);
      g.rotateX(-Math.PI / 2);
      g.translate(0, e.y - 0.08, 0);
      return g;
    }),
  ];
  const geo = parts.length ? mergeGeometries(parts) : new THREE.BufferGeometry();
  for (const g of parts) g.dispose();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xf4f6f9, emissive: 0x3a3f46 }));
  mesh.name = "cimas-nube";
  return mesh;
}
