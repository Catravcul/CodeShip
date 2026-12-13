import * as THREE from "three";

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

float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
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
      float n = fbm(q / 22.0);
      float m = fbm(q / 4.0 + 7.0);
      float g = n * 0.75 + m * 0.25;
      if (g > uHuecos + 0.18) {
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
        float g = fbm(pn / 22.0) * 0.75 + fbm(pn / 4.0 + 7.0) * 0.25;
        surf = mix(surf, vec3(0.85, 0.88, 0.95), smoothstep(uHuecos + 0.1, uHuecos + 0.18, g) * 0.6);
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

/** A canvas of cloud with round gaps (white where cloud, black in the gaps), for the island's layer (nuestro). */
function capaCanvas(size: number, huecos: number): HTMLCanvasElement | undefined {
  if (typeof document === "undefined") return undefined;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  if (!x) return undefined;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, size, size);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const n = Math.round(60 * huecos);
  for (let i = 0; i < n; i++) {
    const cx = rnd() * size, cy = rnd() * size, r = size * (0.03 + 0.07 * rnd());
    // Tiled: each gap drawn on every side it crosses.
    for (const ox of [-size, 0, size])
      for (const oy of [-size, 0, size]) {
        const gr = x.createRadialGradient(cx + ox, cy + oy, r * 0.4, cx + ox, cy + oy, r);
        gr.addColorStop(0, "rgba(0,0,0,1)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = gr;
        x.beginPath();
        x.arc(cx + ox, cy + oy, r, 0, 2 * Math.PI);
        x.fill();
      }
  }
  return c;
}

/**
 * THE LAYER OF CLOUDS OVER THE ISLAND (D112): the underside of the sea of clouds, flat and grey, with gaps where the sky
 * shows; `base` m over the scene's sea, `lado` m wide round (x, z). Its top too (seen from above, white).
 */
export function capaNubesIsla(c: { readonly x: number; readonly z: number; readonly base: number; readonly cima: number; readonly lado: number; readonly huecos: number }): THREE.Group {
  const g = new THREE.Group();
  g.name = "capa-nubes-isla";
  const cv = capaCanvas(512, c.huecos);
  const alpha = cv ? new THREE.CanvasTexture(cv) : undefined;
  if (alpha) {
    alpha.wrapS = alpha.wrapT = THREE.RepeatWrapping;
    alpha.repeat.set(c.lado / 3000, c.lado / 3000);
  }
  const plano = (y: number, color: number, emissive: number, side: THREE.Side) => {
    const geo = new THREE.PlaneGeometry(c.lado, c.lado);
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, emissive, side, ...(alpha ? { alphaMap: alpha, alphaTest: 0.5 } : {}) }));
    m.position.set(c.x, y, c.z);
    m.frustumCulled = false;
    return m;
  };
  // Its base, grey (lit from above, seen from under it), and its top, white.
  g.add(plano(c.base, 0x9aa3ad, 0x4a5058, THREE.BackSide), plano(c.cima, 0xf4f6f9, 0x3a3f46, THREE.FrontSide));
  return g;
}
