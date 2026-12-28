import * as THREE from "three";
import { ARBOL, COLOSALES, EDIFICIOS, POZAS } from "@modules/oasis/data/oasis";
import { sitioEdificio } from "@modules/oasis/domain/caverna";

/**
 * LA LUZ DEL OASIS (docs/design/oasis.md): bajo tierra no hay sol; alumbran el gran árbol violeta, las terrazas doradas, los
 * edificios de ámbar, los colosales y el agua. Va horneada en los colores de cada vértice (`luzEn`), así que el suelo, la pared
 * y las plantas se pintan sin una sola luz de tiempo real, que es lo que aguanta un móvil.
 */
interface Foco {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly c: THREE.Color;
  /** How far it reaches, m. */
  readonly r: number;
  readonly k: number;
}
const foco = (x: number, y: number, z: number, c: number, r: number, k: number): Foco => ({ x, y, z, c: new THREE.Color(c), r, k });

const FOCOS: readonly Foco[] = [
  foco(ARBOL.x, 118, ARBOL.z, 0x8a5cff, 175, 1.9),
  foco(ARBOL.x, 60, ARBOL.z + 70, 0x5f7dff, 90, 0.9),
  // The vault's own glow (its threads), and the lake's.
  foco(0, 190, 40, 0x4a6ad8, 330, 0.62),
  foco(60, -6, 40, 0x1fc4c0, 150, 0.95),
  foco(COLOSALES[0].x + 22, 62, COLOSALES[0].z, 0xff7a2c, 78, 2.0),
  foco(COLOSALES[1].x, 50, COLOSALES[1].z, 0x2fb8ff, 80, 1.1),
  ...POZAS.map((p) => foco(p.x, p.alto + 5, p.z, 0xffb64a, p.r * 1.05, 0.85)),
  ...EDIFICIOS.map((e) => {
    const s = sitioEdificio(e);
    return foco(s.x * 0.93, s.y + e.talla * 0.42, s.z * 0.93, 0xffa23c, e.talla * 0.72, 1.25);
  }),
];
/** What reaches everywhere: the dark blue of a cave where a little of everything bounces. */
const FONDO = new THREE.Color(0x46587e);

/** The light on a point whose face looks to (nx, ny, nz): it is added to `out` over the cave's own. */
export function luzEn(x: number, y: number, z: number, nx: number, ny: number, nz: number, out = new THREE.Color()): THREE.Color {
  const arriba = 0.62 + 0.38 * ny;
  out.setRGB(FONDO.r * arriba, FONDO.g * arriba, FONDO.b * arriba);
  for (const f of FOCOS) {
    const dx = f.x - x;
    const dy = f.y - y;
    const dz = f.z - z;
    const d = Math.hypot(dx, dy, dz) || 1;
    const q = d / f.r;
    if (q > 5) continue;
    // Soft round the corner: these lights are as big as houses.
    const cara = Math.max(0.12, 0.42 + 0.58 * ((nx * dx + ny * dy + nz * dz) / d));
    const k = (f.k * cara) / (1 + q * q * 1.7);
    out.r += f.c.r * k;
    out.g += f.c.g * k;
    out.b += f.c.b * k;
  }
  return out;
}

export const RUIDO_GLSL = /* glsl */ `
  float oAzar(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float oRuido(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(oAzar(i), oAzar(i + vec3(1,0,0)), f.x), mix(oAzar(i + vec3(0,1,0)), oAzar(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(oAzar(i + vec3(0,0,1)), oAzar(i + vec3(1,0,1)), f.x), mix(oAzar(i + vec3(0,1,1)), oAzar(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;

/** The clock the oasis' shaders share. */
export const RELOJ = { value: 0 };

/** The rock: its baked colours, with a grain up close, and the web of light the water throws on what is under it. */
export function materialRoca(lado: THREE.Side = THREE.FrontSide): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: lado });
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = RELOJ;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundo;").replace("#include <begin_vertex>", `#include <begin_vertex>
    vec4 oEn = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      oEn = instanceMatrix * oEn;
    #endif
    vMundo = (modelMatrix * oEn).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vMundo; uniform float uT;\n${RUIDO_GLSL}`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        float dCam = distance(vMundo, cameraPosition);
        float fino = exp(-dCam * 0.035);
        float grano = oRuido(vMundo * 0.42) * 0.55 + oRuido(vMundo * 2.1) * 0.45;
        float menudo = oRuido(vMundo * 9.0) * 0.6 + oRuido(vMundo * 23.0) * 0.4;
        diffuseColor.rgb *= (0.5 + grano) * mix(1.0, 0.45 + 1.1 * menudo, 0.8 * fino);
        // Wet stone: a glint here and there.
        #ifndef USE_INSTANCING
        diffuseColor.rgb += vec3(0.5, 0.6, 0.9) * pow(menudo * oRuido(vMundo * 5.0 + 9.0), 6.0) * 2.0 * fino;
        #endif
        if (vMundo.y < 0.0) {
          vec2 q = vMundo.xz * 0.33;
          float a = abs(sin(q.x + 1.6 * sin(q.y * 0.8 + uT * 0.5)) + sin(q.y * 1.2 - 1.4 * sin(q.x * 0.7 - uT * 0.4)));
          diffuseColor.rgb += vec3(0.10, 0.42, 0.40) * pow(max(0.0, 1.0 - a), 3.0) * exp(vMundo.y * 0.09);
        }`,
      );
  };
  m.customProgramCacheKey = () => "oasis-roca";
  return m;
}

/** A soft round spot, for halos, motes and steam (one texture for all). */
let mancha: THREE.Texture | undefined;
export function texturaHalo(): THREE.Texture {
  if (mancha) return mancha;
  const n = 64;
  const d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const r = Math.min(1, Math.hypot(i - n / 2 + 0.5, j - n / 2 + 0.5) / (n / 2));
      const a = (1 - r) ** 2 * (1 + 2 * r) * (1 - r);
      d.set([255, 255, 255, Math.round(a * 255)], (j * n + i) * 4);
    }
  mancha = new THREE.DataTexture(d, n, n);
  mancha.magFilter = mancha.minFilter = THREE.LinearFilter;
  mancha.needsUpdate = true;
  return mancha;
}

export function halo(x: number, y: number, z: number, talla: number, color: number, fuerza: number): THREE.Sprite {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color, opacity: fuerza, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  s.position.set(x, y, z);
  s.scale.setScalar(talla);
  return s;
}

/** Points of light that twinkle: each its place, colour and size (m). */
export function chispas(p: readonly { x: number; y: number; z: number; c: THREE.Color; t: number }[], late = 0.45, sube = 0): THREE.Points {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p.flatMap((q) => [q.x, q.y, q.z]), 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(p.flatMap((q) => [q.c.r, q.c.g, q.c.b]), 3));
  g.setAttribute("aTalla", new THREE.Float32BufferAttribute(p.map((q) => q.t), 1));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uT: RELOJ, uMapa: { value: texturaHalo() } },
    vertexShader: /* glsl */ `
      uniform float uT; attribute float aTalla; attribute vec3 color; varying vec3 vC;
      void main() {
        float f = fract(sin(dot(position.xz, vec2(12.9, 78.2))) * 43758.5);
        vec3 p = position + vec3(sin(uT * 0.3 + f * 40.0), sin(uT * 0.23 + f * 90.0), cos(uT * 0.27 + f * 60.0)) * ${sube.toFixed(2)};
        vec4 v = modelViewMatrix * vec4(p, 1.0);
        vC = color * (${(1 - late).toFixed(2)} + ${late.toFixed(2)} * sin(uT * (0.6 + f) + f * 50.0));
        gl_PointSize = clamp(aTalla * projectionMatrix[1][1] * 460.0 / -v.z, 1.5, 90.0);
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: "uniform sampler2D uMapa; varying vec3 vC; void main() { float a = texture2D(uMapa, gl_PointCoord).a; gl_FragColor = vec4(vC * (a + 0.8 * a * a * a), a); }",
  });
  const o = new THREE.Points(g, m);
  o.renderOrder = 4;
  return o;
}
