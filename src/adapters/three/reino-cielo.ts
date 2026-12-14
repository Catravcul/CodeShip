import * as THREE from "three";
import { MAR_DE_NUBES } from "@modules/aerial-sanctuary/data/reino-nubes";

const f1 = (v: number): string => (Number.isInteger(v) ? `${v}.0` : `${v}`);
/**
 * The sea of clouds' pattern in GLSL (D142, T109: one for both zones, data/reino-nubes.ts `MAR_DE_NUBES`): value noise and
 * its fbm, and `marDeNubes(q)`, the cloud's amount at q (km, over the Earth's surface: (x, R, z) under the plan's x, z).
 */
export const MAR_DE_NUBES_GLSL = /* glsl */ `
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
float detalleNubes(vec3 q) { return fbm(q / ${f1(MAR_DE_NUBES.detalleKm)} + 7.0); }
float marDeNubes(vec3 q) { return fbm(q / ${f1(MAR_DE_NUBES.celdaKm)}) * ${f1(MAR_DE_NUBES.peso)} + detalleNubes(q) * ${f1(1 - MAR_DE_NUBES.peso)}; }
const float BORDE_NUBES = ${f1(MAR_DE_NUBES.borde)};
`;

/**
 * THE KINGDOM'S SKY (D111, T88; Berón 2026-12-12: «vacío alrededor; cielo negro; abajo solo el mar de nubes (~12 km) y,
 * entre sus huecos, el mar y los continentes»): one full-screen pass behind everything (no geometry to sag at 700 km),
 * ray-traced per pixel against the real Earth: its radius, the sea of clouds' top as a sphere 12 km over it with gaps,
 * the sea and the land under it, the thin blue band of the air on the curved horizon, the black sky and the Sun. The
 * camera's height comes from the scene's (aerial-sanctuary/data/reino-nubes.ts `alturaReino`): falling, the sea of
 * clouds comes up. Real geometry; the clouds' and the land's pattern, ours (value noise).
 */
const VERT = /* glsl */ `
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vNdc;
uniform mat4 uProjInv;
uniform mat4 uCamRot;
uniform vec3 uCam;      // km, from the Earth's middle
uniform vec3 uSun;
uniform float uR;       // the Earth's radius, km
uniform float uNubes;   // the sea of clouds' top, km over the sea
uniform float uHuecos;  // how much of it is gap, 0-1

${MAR_DE_NUBES_GLSL}
// The nearest hit of the ray o + t d with the sphere of radius r (t > 0), or -1.
float hit(vec3 o, vec3 d, float r) {
  float b = dot(o, d); float c = dot(o, o) - r * r; float h = b * b - c;
  if (h < 0.0) return -1.0;
  h = sqrt(h);
  float t = -b - h;
  if (t < 0.0) t = -b + h;
  return t > 0.0 ? t : -1.0;
}
void main() {
  vec4 v = uProjInv * vec4(vNdc, 1.0, 1.0);
  vec3 d = normalize((uCamRot * vec4(v.xyz / v.w, 0.0)).xyz);
  vec3 o = uCam;
  float alt = length(o) - uR;
  // The sky: black, with the air's blue band where the ray grazes the Earth's limb.
  float tc = max(0.0, -dot(o, d));
  float graze = length(o + d * tc) - uR;
  vec3 limbo = vec3(0.32, 0.58, 1.0);
  float banda = exp(-max(graze, 0.0) / 9.0) * (0.25 + 0.75 * smoothstep(-0.2, 0.6, dot(normalize(o + d * tc), uSun) + 0.3));
  vec3 col = limbo * banda * 0.9;
  // The Sun: its disc and a glare (above the air there is no scattering: it stands in a black sky).
  float s = dot(d, uSun);
  col += vec3(1.0, 0.98, 0.92) * (smoothstep(0.99985, 0.99992, s) * 6.0 + pow(max(s, 0.0), 900.0) * 0.8);
  float tN = hit(o, d, uR + uNubes);
  float tT = hit(o, d, uR);
  if (tN > 0.0 || tT > 0.0) {
    vec3 surf;
    float t;
    bool nube = false;
    if (tN > 0.0 && alt > uNubes) {
      vec3 p = o + d * tN;
      vec3 q = normalize(p) * uR;
      float m = detalleNubes(q);
      float g = marDeNubes(q);
      if (g > uHuecos + BORDE_NUBES) {
        nube = true;
        t = tN;
        float l = max(dot(normalize(p), uSun), 0.0);
        surf = vec3(0.96, 0.97, 1.0) * (0.55 + 0.5 * l) * (0.85 + 0.3 * m);
      }
    }
    if (!nube) {
      t = tT > 0.0 ? tT : tN;
      vec3 p = o + d * t;
      vec3 q = normalize(p) * uR;
      float tierra = fbm(q / 140.0 + 3.0);
      float l = max(dot(normalize(p), uSun), 0.0);
      vec3 mar = vec3(0.03, 0.14, 0.32) + vec3(0.0, 0.05, 0.08) * fbm(q / 9.0);
      vec3 suelo = mix(vec3(0.22, 0.32, 0.14), vec3(0.45, 0.38, 0.25), fbm(q / 30.0));
      surf = mix(mar, suelo, smoothstep(0.62, 0.64, tierra)) * (0.35 + 0.75 * l);
      // The cloud's shadow-free gap edge: a soft white rim round each gap.
      if (tN > 0.0 && alt > uNubes) {
        vec3 pn = normalize(o + d * tN) * uR;
        float g = marDeNubes(pn);
        surf = mix(surf, vec3(0.85, 0.88, 0.95), smoothstep(uHuecos + BORDE_NUBES - 0.08, uHuecos + BORDE_NUBES, g) * 0.6);
      }
    }
    // The air between: thicker the farther (and lower) it looks.
    float bruma = 1.0 - exp(-t / 380.0);
    col = mix(surf, limbo * 0.75, bruma * 0.8) + col * 0.15;
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export class CieloReino {
  readonly mesh: THREE.Mesh;
  private readonly u: Record<string, THREE.IUniform>;

  constructor(sunDir: THREE.Vector3, o: { readonly nubesKm: number; readonly huecos: number; readonly radioKm?: number }) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.u = {
      uProjInv: { value: new THREE.Matrix4() },
      uCamRot: { value: new THREE.Matrix4() },
      uCam: { value: new THREE.Vector3() },
      uSun: { value: sunDir.clone().normalize() },
      uR: { value: o.radioKm ?? 6371 },
      uNubes: { value: o.nubesKm },
      uHuecos: { value: o.huecos },
    };
    const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, depthTest: false, depthWrite: false });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.name = "reino-cielo";
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1000;
  }

  /** Each frame, before drawing: the camera's view and her height over the sea (m); x, z on the plan (m). */
  update(camera: THREE.PerspectiveCamera, alturaM: number): void {
    camera.updateMatrixWorld();
    (this.u.uProjInv!.value as THREE.Matrix4).copy(camera.projectionMatrixInverse);
    (this.u.uCamRot!.value as THREE.Matrix4).extractRotation(camera.matrixWorld);
    const r = this.u.uR!.value as number;
    (this.u.uCam!.value as THREE.Vector3).set(camera.position.x / 1000, r + Math.max(0.05, alturaM / 1000), camera.position.z / 1000);
  }
}

const VERT_CAPA = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/**
 * The layer's base seen from below (D142, T109; data/reino-nubes.ts `CIELO_ISLA`): the same sea of clouds as from the
 * kingdom (`marDeNubes` over the same plan, x and z in km), its gaps to the deep blue of 12 km; the cloud an altostratus
 * underside: light grey where it is thin (the light comes through, the Sun as through ground glass), darker grey where
 * it is thick, faintly striated along the wind (from the west); brighter overhead than toward the horizon (the CIE
 * overcast sky), and far off, into the horizon's haze.
 */
const FRAG_CAPA = /* glsl */ `
precision highp float;
varying vec3 vW;
uniform vec3 uSun;
uniform float uR;
uniform float uHuecos;
uniform vec3 uHorizonte;
uniform vec2 uNiebla;
${MAR_DE_NUBES_GLSL}
void main() {
  vec3 V = normalize(vW - cameraPosition);
  vec2 km = vW.xz / 1000.0;
  vec3 q = vec3(km.x, uR, km.y);
  float g = marDeNubes(q);
  float umbral = uHuecos + BORDE_NUBES;
  float s = max(dot(V, uSun), 0.0);
  // Through a gap: the sky over 12 km, deep blue, paler toward the Sun.
  vec3 cielo = mix(vec3(0.20, 0.38, 0.72), vec3(0.62, 0.74, 0.92), pow(s, 3.0));
  // The cloud: its optical thickness from how far over the edge it is; striae along the wind.
  float espesor = smoothstep(umbral, umbral + 0.25, g);
  // Its underside is not flat: broad soft bulges (~1 km, the waves of an undulatus) and striae along the wind.
  float bultos = fbm(vec3(km.x * 1.1, 5.0, km.y * 1.1)) - 0.5;
  float estrias = fbm(vec3(km.x * 0.4, 11.0, km.y * 3.0)) - 0.5;
  vec3 claro = vec3(0.88, 0.90, 0.93);
  vec3 oscuro = vec3(0.40, 0.44, 0.50);
  float sombra = clamp(0.15 + espesor * 0.55 + bultos * 1.1 + estrias * 0.5, 0.0, 1.0);
  vec3 nube = mix(claro, oscuro, sombra);
  // The Sun through the thin parts: a diffuse glow, as through ground glass (no halo).
  nube += vec3(1.0, 0.97, 0.90) * (pow(s, 60.0) * 0.8 + pow(s, 8.0) * 0.22) * (1.0 - 0.85 * sombra);
  // The CIE overcast sky: brightest overhead, a third toward the horizon (softened: the eye adapts; nuestro).
  float el = clamp(-V.y, 0.0, 1.0);
  nube *= mix(0.62, 1.0, (1.0 + 2.0 * el) / 3.0 * 1.0);
  vec3 col = mix(cielo, nube, smoothstep(umbral - 0.02, umbral + 0.03, g));
  // Far off, into the haze of the horizon (the scene's fog).
  float d = length(vW.xz - cameraPosition.xz);
  col = mix(col, uHorizonte, smoothstep(uNiebla.x, uNiebla.y, d));
  gl_FragColor = vec4(col, 1.0);
}`;

/** The island's horizon under the layer (D142): the grey of an overcast sky near the horizon (the scene's background and fog). */
export const HORIZONTE_ISLA = 0xa9b2bc;

/**
 * THE LAYER OF CLOUDS OVER THE ISLAND (D112; D142, T109): the underside of the sea of clouds at `base` m of the scene,
 * `lado` m wide round (x, z), drawn by `FRAG_CAPA`; its top (never seen from the island: the door is at the base), white.
 */
export function capaNubesIsla(c: { readonly x: number; readonly z: number; readonly base: number; readonly cima: number; readonly lado: number; readonly huecos: number; readonly sol: THREE.Vector3; readonly niebla?: readonly [number, number] }): THREE.Group {
  const g = new THREE.Group();
  g.name = "capa-nubes-isla";
  const geo = new THREE.PlaneGeometry(c.lado, c.lado);
  geo.rotateX(-Math.PI / 2);
  const base = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      vertexShader: VERT_CAPA,
      fragmentShader: FRAG_CAPA,
      side: THREE.DoubleSide,
      uniforms: {
        uSun: { value: c.sol.clone().normalize() },
        uR: { value: 6371 },
        uHuecos: { value: c.huecos },
        // As written (the shader writes its colour as it is, as the scene's background shows it).
        uHorizonte: { value: new THREE.Color().setHex(HORIZONTE_ISLA, THREE.LinearSRGBColorSpace) },
        uNiebla: { value: new THREE.Vector2(...(c.niebla ?? [1500, 7000])) },
      },
    }),
  );
  base.name = "capa-nubes-base";
  base.position.set(c.x, c.base, c.z);
  base.frustumCulled = false;
  const cima = new THREE.Mesh(geo.clone(), new THREE.MeshLambertMaterial({ color: 0xf4f6f9, emissive: 0x3a3f46 }));
  cima.position.set(c.x, c.cima, c.z);
  cima.frustumCulled = false;
  g.add(base, cima);
  return g;
}
