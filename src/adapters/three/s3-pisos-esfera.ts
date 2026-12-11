import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { EsferaPiso } from "@modules/aerial-sanctuary/data/montana";
import { radioCubierta } from "@modules/aerial-sanctuary/data/pisos-esfera";

/**
 * THE FLOORS' GLASS SPHERES, drawn (D43, T51; data/pisos-esfera.ts; docs/design/montana-hueca.md «Los pisos en esferas»):
 * each sphere a shell of clear glass, brighter at its rim (a fresnel, so a bubble reads against space from afar), open at
 * its door; the door a ring of warm light, where one flies in; inside, its floor of glass round the floor it holds, with a
 * thin rim. Three draw calls for all of them (merged shells, doors and floors), transparent and unshadowed.
 */

/** The shell's mesh (nuestro): enough for a smooth outline from the floors, few triangles for the phone. */
export const PISO_MESH = { segs: 40, rows: 24 } as const;

/** A sphere's shell without its door: the triangles whose middle is within the door's round, out. */
export function shellGeometry(e: EsferaPiso): THREE.BufferGeometry {
  const b = e.burbuja;
  const g = new THREE.SphereGeometry(b.r, PISO_MESH.segs, PISO_MESH.rows).toNonIndexed();
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const door = new THREE.Vector3(b.puerta.c.x - b.c.x, b.puerta.c.y - b.c.y, b.puerta.c.z - b.c.z);
  const keep: number[] = [];
  const nrm: number[] = [];
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < pos.count; i += 3) {
    for (let k = 0; k < 3; k++) v[k]!.fromBufferAttribute(pos, i + k);
    const m = v[0]!.clone().add(v[1]!).add(v[2]!).multiplyScalar(1 / 3);
    if (m.distanceTo(door) < b.puerta.r) continue;
    for (const p of v) {
      keep.push(p.x + b.c.x, p.y + b.c.y, p.z + b.c.z);
      const n = p.clone().normalize();
      nrm.push(n.x, n.y, n.z);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(keep, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  g.dispose();
  return out;
}

/** Glass: clear in its middle, brighter towards its rim as seen (a fresnel), so its round reads. */
function glassMaterial(color: number, base: number, rim: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, base: { value: base }, rim: { value: rim } },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform float base;
      uniform float rim;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        gl_FragColor = vec4(color, base + rim * f * f * f);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** All the spheres of the hall: their shells, their doors' rings and their floors of glass. */
export function buildPisosEsfera(esferas: readonly EsferaPiso[]): THREE.Group {
  const g = new THREE.Group();
  g.name = "pisos-esfera";
  if (!esferas.length) return g;
  const shells = mergeGeometries(esferas.map(shellGeometry));
  const shell = new THREE.Mesh(shells, glassMaterial(0xd8f2ff, 0.07, 0.9));
  shell.name = "esferas-cristal";
  shell.renderOrder = 2;
  // The doors: a ring of warm light round each opening, facing out; the floors' rims, thin rings of glass.
  const rings: THREE.BufferGeometry[] = [];
  const decks: THREE.BufferGeometry[] = [];
  const edges: THREE.BufferGeometry[] = [];
  for (const e of esferas) {
    const b = e.burbuja;
    const t = new THREE.TorusGeometry(b.puerta.r, Math.max(0.35, b.puerta.r * 0.05), 8, 40);
    t.lookAt(new THREE.Vector3(b.puerta.out.x, 0, b.puerta.out.z));
    t.translate(b.puerta.c.x, b.puerta.c.y, b.puerta.c.z);
    rings.push(t);
    const R = radioCubierta(b, e.suelo);
    const d = new THREE.CircleGeometry(R, 48);
    d.rotateX(-Math.PI / 2);
    d.translate(b.c.x, e.suelo - 0.12, b.c.z);
    decks.push(d);
    const r = new THREE.TorusGeometry(R, 0.25, 6, 64);
    r.rotateX(Math.PI / 2);
    r.translate(b.c.x, e.suelo + 0.1, b.c.z);
    edges.push(r);
  }
  const door = new THREE.Mesh(mergeGeometries(rings), new THREE.MeshStandardMaterial({ color: 0xffd889, emissive: 0xffc860, emissiveIntensity: 1.4, roughness: 0.4 }));
  door.name = "esferas-puertas";
  const deck = new THREE.Mesh(mergeGeometries(decks), new THREE.MeshStandardMaterial({ color: 0xbfe2f2, transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  deck.name = "esferas-suelo-cristal";
  deck.renderOrder = 1;
  const edge = new THREE.Mesh(mergeGeometries(edges), new THREE.MeshStandardMaterial({ color: 0xe8f8ff, transparent: true, opacity: 0.6, roughness: 0.1 }));
  edge.name = "esferas-borde";
  g.add(deck, edge, shell, door);
  return g;
}
