import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { EsferaPiso } from "@modules/aerial-sanctuary/data/montana";
import { radioCubierta, sinBurbujaPropia } from "@modules/aerial-sanctuary/data/pisos-esfera";

/**
 * THE FLOORS' SPHERES, drawn (D43, T51; data/pisos-esfera.ts; docs/design/montana-hueca.md «Los pisos en esferas»). Since
 * D59 and D60 (T60) each is a BUBBLE OF AIR in the ship's water, no glass and no door: its skin is a water surface, seen
 * from outside (in the water) as a silver mirror at its rim, where the light is wholly reflected, and from inside (in
 * the air) as the water beyond it, blue-green, brighter at its rim; a slow ripple runs on it. Inside, its floor of glass
 * with a thin rim. Three draw calls for all of them (merged skins, floors, rims), transparent and unshadowed; the skin's
 * shader (`pielBurbuja`) is cheap enough for the phone (no reflection map: a fresnel and a ripple), and serves any
 * bubble (the solar system's: its drawing, adapters/three/s3-centro-galactico.ts, may take it).
 */

/** The skin's mesh (nuestro): enough for a smooth outline from the floors, few triangles for the phone. */
export const PISO_MESH = { segs: 40, rows: 24 } as const;

/** A bubble's skin: a whole sphere (no door since D59), each vertex with its bubble (middle and radius) for the shader. */
export function shellGeometry(e: EsferaPiso): THREE.BufferGeometry {
  const b = e.burbuja;
  const g = new THREE.SphereGeometry(b.r, PISO_MESH.segs, PISO_MESH.rows);
  g.translate(b.c.x, b.c.y, b.c.z);
  const n = (g.getAttribute("position") as THREE.BufferAttribute).count;
  const bola = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) bola.set([b.c.x, b.c.y, b.c.z, b.r], i * 4);
  g.setAttribute("bola", new THREE.BufferAttribute(bola, 4));
  g.deleteAttribute("uv");
  return g;
}

/**
 * The skin of a bubble of air in water (D60): seen from the water (the eye out of its ball, `bola`: middle and radius per
 * vertex) a silvery mirror towards its rim (total internal reflection) over a faint clear middle; seen from inside, the
 * water beyond it, blue-green, brighter at its rim. `time` moves its ripple (aerial-sanctuary.ts sets it).
 */
export function pielBurbuja(movil = false): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    // `movil` (T76: the solar system's, which go round): a unit sphere scaled to its radius, its ball from its own matrix.
    vertexShader: `
      ${movil ? "" : "attribute vec4 bola;"}
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      varying float vIn;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - w.xyz);
        vP = w.xyz;
        ${movil ? "vec4 bola = vec4((modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, length(modelMatrix[0].xyz));" : ""}
        vIn = step(distance(cameraPosition, bola.xyz), bola.w);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform float time;
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      varying float vIn;
      void main() {
        vec3 n = normalize(vN);
        // A slow ripple on the skin (two crossing waves), only in how it catches the light.
        float r = sin(vP.x * 0.21 + time * 0.9) * sin(vP.z * 0.17 - time * 0.7) + 0.5 * sin(vP.y * 0.33 + time * 1.3);
        float f = 1.0 - abs(dot(n, normalize(vV)));
        f = clamp(f + 0.06 * r, 0.0, 1.0);
        vec3 silver = vec3(0.86, 0.95, 1.0);
        vec3 water = vec3(0.16, 0.55, 0.66);
        vec4 outside = vec4(mix(vec3(0.7, 0.88, 0.95), silver, f), 0.06 + 0.9 * f * f * f);
        vec4 inside = vec4(mix(water, vec3(0.62, 0.9, 0.95), f * f), 0.34 + 0.5 * f * f + 0.05 * r);
        gl_FragColor = mix(outside, inside, vIn);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  m.name = "piel-burbuja";
  return m;
}

/**
 * All the floors' glass and the bubbles of those that have their own (D60: no doors). D95, D126 (T98): a floor in a
 * sphere of the solar system has no bubble of its own (no skin), but its glass round it is its own (no terraces), drawn
 * here as the others'.
 */
export function buildPisosEsfera(todas: readonly EsferaPiso[]): THREE.Group {
  const g = new THREE.Group();
  g.name = "pisos-esfera";
  if (!todas.length) return g;
  const propias = todas.filter((e) => !sinBurbujaPropia(e.def));
  if (propias.length) {
    const shell = new THREE.Mesh(mergeGeometries(propias.map(shellGeometry)), pielBurbuja());
    shell.name = "esferas-piel";
    shell.renderOrder = 2;
    g.add(shell);
  }
  // The floors' glass and their rims, thin rings of glass.
  const decks: THREE.BufferGeometry[] = [];
  const edges: THREE.BufferGeometry[] = [];
  for (const e of todas) {
    const b = e.burbuja;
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
  const deck = new THREE.Mesh(mergeGeometries(decks), new THREE.MeshStandardMaterial({ color: 0xbfe2f2, transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  deck.name = "esferas-suelo-cristal";
  deck.renderOrder = 1;
  const edge = new THREE.Mesh(mergeGeometries(edges), new THREE.MeshStandardMaterial({ color: 0xe8f8ff, transparent: true, opacity: 0.6, roughness: 0.1 }));
  edge.name = "esferas-borde";
  g.add(deck, edge);
  return g;
}
