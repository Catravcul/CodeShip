import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { EsferaPiso } from "@modules/aerial-sanctuary/data/montana";
import { radioCubierta } from "@modules/aerial-sanctuary/data/pisos-esfera";

/**
 * THE FLOORS' CLOUDS, DRAWN (D62, T62; docs/design/nubes.md): the flat top of each floor's cumulus, where she walks round
 * the floor (its `:cubierta-` floors, montana.ts), as one merged mesh of discs (one draw call, ~40 triangles a floor);
 * the cumulus' body under it is a cloud of the sky's (adapters/three/nubes.ts, one draw call with the rest). And the sea
 * drawn as the top of the sea of clouds: a matte cloud white instead of water.
 */
export function buildCimasNube(esferas: readonly EsferaPiso[]): THREE.Mesh {
  const parts = esferas.map((e) => {
    const r = radioCubierta(e.burbuja, e.suelo) + 0.3;
    const g = new THREE.CircleGeometry(r, 40);
    g.rotateX(-Math.PI / 2);
    g.translate(e.burbuja.c.x, e.suelo - 0.05, e.burbuja.c.z);
    return g;
  });
  const geo = parts.length ? mergeGeometries(parts) : new THREE.BufferGeometry();
  for (const g of parts) g.dispose();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xf4f6f9, emissive: 0x3a3f46 }));
  mesh.name = "cimas-nube";
  return mesh;
}

/** The sea of clouds' top seen from above: soft lumps, white on a grey-blue shade, one tile of `TILE_M` m (a canvas). */
const TILE_M = 220;
function lomas(): THREE.CanvasTexture {
  const n = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#cfd8e2";
  g.fillRect(0, 0, n, n);
  // Seeded, so the sea is the same every time; each lump drawn nine times (the tile repeats without seams).
  let a = 6220;
  const r = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 70; i++) {
    const x = r() * n;
    const y = r() * n;
    const rad = 14 + r() * 34;
    const w = 0.55 + 0.45 * r();
    for (const dx of [-n, 0, n])
      for (const dy of [-n, 0, n]) {
        const gr = g.createRadialGradient(x + dx - rad * 0.25, y + dy - rad * 0.25, rad * 0.1, x + dx, y + dy, rad);
        gr.addColorStop(0, `rgba(255,255,255,${w})`);
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr;
        g.fillRect(x + dx - rad, y + dy - rad, 2 * rad, 2 * rad);
      }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  // The sea's plane has its uv in metres (ShapeGeometry): one tile every TILE_M m.
  t.repeat.set(1 / TILE_M, 1 / TILE_M);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The sea drawn as the top of the sea of clouds (its plane keeps its holes over the pools): matte, cloud white, lumpy. */
export function marDeNubes(sea: THREE.Mesh): THREE.Mesh {
  (sea.material as THREE.Material).dispose();
  sea.material = new THREE.MeshLambertMaterial({ color: 0xffffff, map: lomas(), emissive: 0x2c3138 });
  sea.name = "mar-de-nubes";
  return sea;
}
