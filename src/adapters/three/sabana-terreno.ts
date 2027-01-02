import * as THREE from "three";
import { ANDEN, TURISMO } from "@modules/transporte/data/santuarios";
import { PLANTA } from "@modules/transporte/data/terminal";
import { EMPLAZAMIENTOS } from "@modules/sabana/data/sab-map";
import type { Hidro } from "@modules/sabana/domain/hidro";
import { REJILLA_SUELTOS } from "@modules/sabana/domain/sueltos";
import { CANAL, type Horneado } from "@modules/sabana/domain/horneado";
import { detalle } from "./detalle-mundo";
import { h01 } from "@modules/sabana/domain/ruido";

/**
 * EL SUELO DE LA SABANA (SAB-MAP-001): 8 × 8 km que se pisan y ± 16 km que se ven, dibujados con poca malla. La altura no
 * va en la malla sino en una textura (el relieve horneado, modules/sabana/domain/horneado.ts): la malla son anillos
 * cuadrados alrededor de la cámara, cada uno con celdas el doble de grandes que el anterior (3,9 m junto a ella, 250 m
 * en el horizonte), y cada vértice lee su altura de la textura CON LA MISMA interpolación que usa el juego para pisar:
 * lo que se ve es lo que se pisa. Donde un anillo acaba, sus vértices se van juntando de dos en dos hasta caer sobre los
 * del anillo siguiente: no hay grietas ni saltos al andar.
 *
 * El color sale de las máscaras horneadas (humedad, dosel, desnudo, roca), de la pendiente y de un ruido: hierba seca u
 * verde según la estación, suelo desnudo, roca en las paredes. La luz es la de la escena (el sol y el cielo de DayNight).
 */

/** GLSL: the baked ground's height at a point, as `alturaEn` gives it. Needs the uniforms `uAlt` and `uLejos`. */
export function glslAltura(h: Horneado): string {
  const f = (v: number): string => (Number.isInteger(v) ? `${v}.0` : `${v}`);
  return /* glsl */ `
uniform highp usampler2D uAlt;
uniform highp usampler2D uLejos;
float sabBil(highp usampler2D t, vec2 f, float n) {
  f = clamp(f, 0.0, n - 1.0);
  vec2 i = min(floor(f), n - 2.0);
  vec2 u = f - i;
  ivec2 q = ivec2(i);
  float a = float(texelFetch(t, q, 0).r);
  float b = float(texelFetch(t, q + ivec2(1, 0), 0).r);
  float c = float(texelFetch(t, q + ivec2(0, 1), 0).r);
  float d = float(texelFetch(t, q + ivec2(1, 1), 0).r);
  return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
}
float sabAltura(vec2 p) {
  bool dentro = p.x > -${f(h.medio)} && p.x < ${f(h.medio)} && p.y > -${f(h.medio)} && p.y < ${f(h.medio)};
  float v = dentro ? sabBil(uAlt, (p + ${f(h.medio)}) / ${f((2 * h.medio) / (h.n - 1))}, ${f(h.n)}) : sabBil(uLejos, (p + ${f(h.medioLejos)}) / ${f((2 * h.medioLejos) / (h.nLejos - 1))}, ${f(h.nLejos)});
  return ${f(h.base)} + ${f(h.cuanto)} * v;
}
`;
}

/** The textures every part of the savanna reads: heights (exact, for the geometry) and what covers the ground. */
export interface TexturasSabana {
  readonly alt: THREE.DataTexture;
  readonly lejos: THREE.DataTexture;
  /** The normals: flat until the terrain is first drawn, when the graphics card makes them (TerrenoSabana). */
  readonly normal: THREE.Texture;
  readonly normalLejos: THREE.Texture;
  readonly masc: THREE.DataTexture;
  readonly ruido: THREE.DataTexture;
}

function texAlturas(v: Uint16Array, n: number): THREE.DataTexture {
  const t = new THREE.DataTexture(v, n, n, THREE.RedIntegerFormat, THREE.UnsignedShortType);
  t.internalFormat = "R16UI";
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.unpackAlignment = 2;
  t.needsUpdate = true;
  return t;
}

/** A flat ground's normal: what the ground reads until the graphics card has made the real ones (`normalesEnGrafica`). */
function normalLlana(): THREE.DataTexture {
  const t = new THREE.DataTexture(new Uint8Array([128, 128]), 1, 1, THREE.RGFormat, THREE.UnsignedByteType);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

/**
 * The ground's normals from its heights: (x, z) of the unit normal, square-rooted (fine steps on the flat), dithered.
 * Made by the graphics card, in one drawing over a square of the grid's own size: by hand, at opening, they were the
 * dearest thing there was (four million square roots; 0.25 s on a laptop, a second on a phone).
 */
function normalesEnGrafica(renderer: THREE.WebGLRenderer, alt: THREE.Texture, n: number, paso: number, cuanto: number): THREE.WebGLRenderTarget {
  const rt = new THREE.WebGLRenderTarget(n, n, { format: THREE.RGFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, colorSpace: THREE.NoColorSpace });
  rt.texture.anisotropy = 4;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uAlt: { value: alt }, uK: { value: cuanto / (2 * paso) }, uN: { value: n } },
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
    vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: /* glsl */ `
      uniform highp usampler2D uAlt;
      uniform float uK;
      uniform int uN;
      float alto(int i, int j) {
        return float(texelFetch(uAlt, ivec2(i, j), 0).r);
      }
      float azar(vec2 p, float s) {
        return fract(sin(dot(p, vec2(12.9898, 78.233)) + s * 37.719) * 43758.5453);
      }
      void main() {
        ivec2 c = ivec2(gl_FragCoord.xy);
        int i0 = max(c.x - 1, 0);
        int i1 = min(c.x + 1, uN - 1);
        int j0 = max(c.y - 1, 0);
        int j1 = min(c.y + 1, uN - 1);
        float sx = (alto(i1, c.y) - alto(i0, c.y)) * uK * (i1 - i0 == 2 ? 1.0 : 2.0);
        float sz = (alto(c.x, j1) - alto(c.x, j0)) * uK * (j1 - j0 == 2 ? 1.0 : 2.0);
        vec2 nn = -vec2(sx, sz) / sqrt(sx * sx + sz * sz + 1.0);
        vec2 e = sign(nn) * sqrt(abs(nn)) * 0.5 + 0.5;
        // Dithered by hand to its 8 bits (the card would round, and the flat would show steps).
        vec2 d = vec2(azar(gl_FragCoord.xy, 5.0), azar(gl_FragCoord.xy, 6.0));
        gl_FragColor = vec4((floor(e * 255.0 + d) + 0.25) / 255.0, 0.0, 1.0);
      }`,
  });
  // One triangle that covers the whole square.
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const malla = new THREE.Mesh(geo, mat);
  malla.frustumCulled = false;
  const escena = new THREE.Scene();
  escena.add(malla);
  const antes = renderer.getRenderTarget();
  const xr = renderer.xr.enabled;
  renderer.xr.enabled = false;
  renderer.setRenderTarget(rt);
  renderer.render(escena, new THREE.Camera());
  renderer.setRenderTarget(antes);
  renderer.xr.enabled = xr;
  geo.dispose();
  mat.dispose();
  return rt;
}

/** A tileable noise, four different channels (the ground's mottling at several sizes). */
function texRuido(): THREE.DataTexture {
  const N = 256;
  const d = new Uint8Array(N * N * 4);
  // Each layer's lattice, worked out once (not at each of the sixteen readings a texel makes of it).
  const redes = new Map<number, Float32Array>();
  const red = (c: number, celdas: number): Float32Array => {
    let r = redes.get(c * 1000 + celdas);
    if (!r) {
      r = new Float32Array(celdas * celdas);
      for (let b = 0; b < celdas; b++) for (let a = 0; a < celdas; a++) r[b * celdas + a] = h01(a, b, c * 97 + celdas);
      redes.set(c * 1000 + celdas, r);
    }
    return r;
  };
  const capa = (c: number, celdas: number, x: number, y: number): number => {
    const r = red(c, celdas);
    const fx = (x / N) * celdas;
    const fy = (y / N) * celdas;
    const i = Math.floor(fx);
    const j = Math.floor(fy);
    const u = fx - i;
    const w = fy - j;
    const su = u * u * (3 - 2 * u);
    const sw = w * w * (3 - 2 * w);
    const g = (a: number, b: number): number => r[(b % celdas) * celdas + (a % celdas)]!;
    return g(i, j) * (1 - su) * (1 - sw) + g(i + 1, j) * su * (1 - sw) + g(i, j + 1) * (1 - su) * sw + g(i + 1, j + 1) * su * sw;
  };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      for (let c = 0; c < 4; c++) {
        const v = 0.5 * capa(c, 8, x, y) + 0.27 * capa(c, 24, x, y) + 0.15 * capa(c, 64, x, y) + 0.08 * capa(c, 128, x, y);
        d[(y * N + x) * 4 + c] = Math.max(0, Math.min(255, Math.round((0.5 + (v - 0.5) * 1.7) * 255)));
      }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** How far from a shore the water's level is asked of the hydrology, m (two rings of texels more are filled from it). */
const MOJA_M = 40;
/** A texel with no water near: a level far under any ground. */
const SIN_AGUA = -1000;
/** How far a dry pan's water «drops» (uAguaBaja.z): under any ground of its shore. */
export const BAJA_SECA = 60;
/** One point of the water levels' texture for every so many of the masks' lattice (4: one every 31 m, 257 a side). */
const CADA = 4;
export const ladoNivel = (h: Horneado): number => (h.nMasc - 1) / CADA + 1;

/**
 * The water's level near each point of the map (what wets the shores). R: the level at full of the water that holds all
 * year; G and B: how much of the season's drop it takes (of the lake's, of the rivers'); A: the level of the water that
 * holds only in the rains. Each channel is a thing that can be read between two texels (no codes): the ground under
 * the higher of the two levels, or just over it, is wet, and with the season the band moves with the water, with no new
 * texture. A level is smooth (flat on a lake, a gentle ramp along a river), so a coarse lattice holds it well; the
 * ground's own height is what draws the shore's line. Only where the baked wetness says there is water near is the
 * hydrology asked. (The rains' waters are taken at full: when they hold, nothing has dropped.)
 */
export function texNivelAgua(H: Hidro, h: Horneado): THREE.DataTexture {
  const g = nivelAguaPorPartes(H, h);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}
/** The same, a row at a time (it stops after each): the scene makes it after opening, a little each frame. */
export function* nivelAguaPorPartes(H: Hidro, h: Horneado): Generator<void, THREE.DataTexture> {
  const n = ladoNivel(h);
  const paso = (2 * h.medio) / (n - 1);
  // Four planes: the year-round level, its two drops, the seasonal level.
  let v = [new Float32Array(n * n).fill(SIN_AGUA), new Float32Array(n * n), new Float32Array(n * n), new Float32Array(n * n).fill(SIN_AGUA)] as const;
  for (let j = 0; j < n; j++) {
    yield;
    for (let i = 0; i < n; i++) {
      // Under a quarter of the wetness there is no water within reach (hidro.ts `humedad`).
      if (h.masc[(j * CADA * h.nMasc + i * CADA) * 4 + CANAL.humedad]! < 56) continue;
      const k = j * n + i;
      const x = -h.medio + i * paso;
      const z = -h.medio + j * paso;
      const { fija, temporal } = H.nivelesCerca(x, z, MOJA_M);
      if (fija) {
        v[0][k] = fija.nivel;
        v[1][k] = fija.kLago;
        v[2][k] = fija.kRio;
      }
      if (temporal) v[3][k] = temporal.nivel;
    }
  }
  // Two rings more, each from its neighbours that know (their mean, level and drops alike): between a texel that knows
  // and one that does not the sampler gives a level far too low, which wets nothing, and so the band has its four.
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    const antes = v;
    v = [antes[0].slice(), antes[1].slice(), antes[2].slice(), antes[3].slice()] as const;
    for (let j = 1; j < n - 1; j++)
      for (let i = 1; i < n - 1; i++) {
        const k = j * n + i;
        for (const [nivel, ...suyos] of [[0, 1, 2], [3]] as const) {
          if (antes[nivel][k]! > SIN_AGUA) continue;
          let cuantos = 0;
          let suma = 0;
          const mas = [0, 0];
          for (let dj = -1; dj <= 1; dj++)
            for (let di = -1; di <= 1; di++) {
              const q = k + dj * n + di;
              if (antes[nivel][q]! <= SIN_AGUA) continue;
              cuantos++;
              suma += antes[nivel][q]!;
              suyos.forEach((c, s) => (mas[s]! += antes[c][q]!));
            }
          if (!cuantos) continue;
          v[nivel][k] = suma / cuantos;
          suyos.forEach((c, s) => (v[c][k] = mas[s]! / cuantos));
        }
        if (i === n - 2 && j % 8 === 0) yield;
      }
  }
  const d = new Uint16Array(n * n * 4);
  for (let k = 0; k < n * n; k++) for (let c = 0; c < 4; c++) d[k * 4 + c] = THREE.DataUtils.toHalfFloat(v[c]![k]!);
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType);
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/**
 * The clouds are one layer `alto` m up, the same for the sky that shows them and the ground they shade: `k`, noise
 * turns per metre of it; `vx`, `vz`, its drift, turns per second (some 20 m/s: a fresh trade wind).
 */
export const NUBES = { alto: 1000, k: 0.045 / 1000, vx: 0.0008, vz: 0.0003 } as const;

/**
 * GLSL: how much of the light a cloud takes at a point of the map (0 … 1): the sky's own clouds, thrown down along the
 * sun. For the ground, the grass and the trees alike. Needs `uRuido` declared; `uNube`: xy, where the layer is now
 * (its drift and the sun's slant); z, the cut; w, how dark.
 */
export const glslNube = (): string => /* glsl */ `
uniform vec4 uNube;
float sabNube(vec2 p) {
  ${detalle().sombras ? "" : "return 0.0;"}
  vec2 w = p * ${NUBES.k} + uNube.xy;
  float n = texture2D(uRuido, w).r * 0.58 + texture2D(uRuido, w * 3.1 + 0.37).g * 0.28 + texture2D(uRuido, w * 8.3 + 0.11).b * 0.14;
  // A cloud's edge is soft on the ground (the sun is a disc), but it is an edge.
  return smoothstep(uNube.z + 0.01, uNube.z + 0.1, n) * uNube.w;
}
`;

/**
 * A lit material of three's own (Lambert, Standard, Phong) darkens under the clouds like the ground: by where its object
 * (or its instance) stands, the whole of it alike, as a tree does. Its own `onBeforeCompile`, if it has one, runs first.
 * `comunes`: the terrain's uniforms (their noise and their clouds: the same objects, so they move together).
 */
export function conNubes<M extends THREE.Material>(mat: M, comunes: Record<string, THREE.IUniform>): M {
  const antes = mat.onBeforeCompile;
  const clave = mat.customProgramCacheKey();
  mat.onBeforeCompile = (s, r) => {
    antes.call(mat, s, r);
    s.uniforms.uNube = comunes.uNube!;
    const suyo = s.vertexShader.includes("uniform sampler2D uRuido;");
    if (!suyo) s.uniforms.uRuido = comunes.uRuido!;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\n${suyo ? "" : "uniform sampler2D uRuido;"}\nvarying float vSabNube;\n${glslNube()}`)
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n{\nvec4 sabO = vec4(0.0, 0.0, 0.0, 1.0);\n#ifdef USE_INSTANCING\nsabO = instanceMatrix * sabO;\n#endif\nvSabNube = sabNube((modelMatrix * sabO).xz);\n}",
      );
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vSabNube;").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - vSabNube;");
  };
  mat.customProgramCacheKey = () => `sab-nube|${clave}`;
  mat.needsUpdate = true;
  return mat;
}

export function texturasSabana(h: Horneado): TexturasSabana {
  const masc = new THREE.DataTexture(h.masc, h.nMasc, h.nMasc, THREE.RGBAFormat, THREE.UnsignedByteType);
  masc.minFilter = THREE.LinearMipmapLinearFilter;
  masc.magFilter = THREE.LinearFilter;
  masc.generateMipmaps = true;
  masc.needsUpdate = true;
  return {
    alt: texAlturas(h.alt, h.n),
    lejos: texAlturas(h.lejos, h.nLejos),
    normal: normalLlana(),
    normalLejos: normalLlana(),
    masc,
    ruido: texRuido(),
  };
}

/** GLSL: the ground's world normal and its colour (what the terrain paints; the grass reads the same colour at its foot). */
export function glslSuelo(h: Horneado): string {
  const f = (v: number): string => (Number.isInteger(v) ? `${v}.0` : `${v}`);
  // The clearing of each building that stands: its grass is kept short (its door's ring is on the ground).
  const T = TURISMO.sabana.terminal;
  const claros = [...EMPLAZAMIENTOS.filter((e) => e.hecho && !e.enLago), { x: T.x, z: T.z, claro: PLANTA.r * T.k * 1.5 }, ...TURISMO.sabana.paradas.map((p) => ({ x: p.x, z: p.z, claro: (ANDEN.r + 2.5) / 0.7 }))]
    .map((e) => `  claro = max(claro, 1.0 - smoothstep(${f(e.claro * 0.7)}, ${f(e.claro)}, distance(p, vec2(${f(e.x)}, ${f(e.z)}))));`)
    .join("\n");
  return /* glsl */ `
uniform sampler2D uNorm;
uniform sampler2D uNormLejos;
uniform sampler2D uMasc;
uniform sampler2D uRuido;
uniform float uVerdor;
uniform vec3 uSeca1;
uniform vec3 uSeca2;
uniform vec3 uVerde1;
uniform vec3 uVerde2;
uniform vec3 uSuelo1;
uniform vec3 uSuelo2;
uniform vec3 uBarro;
uniform vec3 uRoca1;
uniform vec3 uRoca2;
uniform vec3 uDosel;
uniform sampler2D uSombra;
uniform sampler2D uSueltos;
uniform vec3 uSombraSol;
uniform sampler2D uAguaNivel;
uniform vec3 uAguaBaja;
/** UV of a point on the map's linear textures of side n (its normals, its masks). */
vec2 sabUv(vec2 p, float medio, float n) {
  return ((p + medio) / (2.0 * medio) * (n - 1.0) + 0.5) / n;
}
vec3 sabNormal(vec2 p) {
  vec2 a = texture2D(uNorm, sabUv(p, ${f(h.medio)}, ${f(h.n)})).rg;
  vec2 b = texture2D(uNormLejos, sabUv(p, ${f(h.medioLejos)}, ${f(h.nLejos)})).rg;
  float dentro = clamp((${f(h.medio)} - max(abs(p.x), abs(p.y))) / 24.0, 0.0, 1.0);
  vec2 e = mix(b, a, dentro) * 2.0 - 1.0;
  e *= abs(e);
  return normalize(vec3(e.x, sqrt(max(0.0, 1.0 - dot(e, e))), e.y));
}
/** humedad, dosel, desnudo, roca. Off the map: open dry grass. */
vec4 sabMascaras(vec2 p) {
  vec4 m = texture2D(uMasc, sabUv(p, ${f(h.medio)}, ${f(h.nMasc)}));
  float fuera = clamp((max(abs(p.x), abs(p.y)) - ${f(h.medio)}) / 300.0 + 1.0, 0.0, 1.0);
  return mix(m, vec4(0.06, 0.05, 0.08, 0.0), fuera);
}
/**
 * How far a point is from the mound or the fallen trunk of its square, in radii of it (under 1: under it; 99: none).
 * One square of the grid holds one of them: its middle and, a mound, −1 and its radius; a trunk, its turn and its
 * length (tenths of a metre) with a quarter of its radius.
 */
float sabSuelto(vec2 p) {
  vec4 s = texture2D(uSueltos, (floor((p + ${f(h.medio)}) / ${f(REJILLA_SUELTOS)}) + 0.5) / ${f(Math.ceil((2 * h.medio) / REJILLA_SUELTOS))});
  if (s.a <= 0.0) return 99.0;
  vec2 d = p - s.xy;
  if (s.b < 0.0) return length(d) / s.a;
  vec2 u = vec2(cos(s.b), sin(s.b));
  float largo = floor(s.a) / 10.0;
  return length(vec2(max(abs(dot(d, u)) - largo * 0.5, 0.0), d.x * u.y - d.y * u.x)) / (fract(s.a) * 4.0);
}
/** How much of the light the trees' crowns take from the ground here (0 … 1): each tree's shade, thrown away from the sun. */
float sabSombra(vec2 p) {
  ${detalle().sombras ? "" : "return 0.0;"}
  return texture2D(uSombra, sabUv(p + uSombraSol.xy, ${f(h.medio)}, ${f(SOMBRA_N)})).r * uSombraSol.z;
}
/** 0 … 1: how wet the ground is at a point by the water beside it: under its level, or up to half a metre over it. */
float sabMojado(vec3 p) {
  vec4 a = texture2D(uAguaNivel, sabUv(p.xz, ${f(h.medio)}, ${f(ladoNivel(h))}));
  // The higher of the year-round water (less the season's drop) and the rains' (gone when the pans are dry).
  float sobre = p.y - max(a.r - uAguaBaja.x * a.g - uAguaBaja.y * a.b, a.a - uAguaBaja.z);
  // Only on the map: past its edge the texture's last texels would run on to the horizon.
  float dentro = clamp((${f(h.medio)} - max(abs(p.x), abs(p.z))) / 24.0, 0.0, 1.0);
  return smoothstep(0.5, 0.04, sobre) * smoothstep(-2.5, -1.2, sobre) * dentro;
}
${glslNube()}
/**
 * The grass's zone at a point (domain/flora.ts HIERBA): x, how much of a short-grass plain, grazed to a lawn; y, how
 * much of a long-grass stand. A slow noise; shorter on dry, bare ground, longer on the wet.
 */
vec2 sabZona(vec2 p, vec4 m) {
  float n = texture2D(uRuido, p / 2050.0 + 0.71).b + (m.r - 0.25) * 0.3 - m.b * 0.4;
  float claro = 0.0;
${claros}
  return vec2(max(1.0 - smoothstep(0.36, 0.45, n), claro), smoothstep(0.53, 0.63, n) * (1.0 - claro));
}
/** The grass's colour at a point (dry gold to green with the season and the wet), without the ground's fine mottling. */
vec3 sabHierba(vec2 p, vec4 m, vec4 r2, vec4 r3) {
  vec3 seca = mix(uSeca1, uSeca2, r2.r);
  vec3 verde = mix(uVerde1, uVerde2, r2.g);
  // The zones read from afar: the long grass dries to a red straw (Themeda is the red oat grass), the grazed lawn is paler.
  vec2 zona = sabZona(p, m);
  seca = mix(seca, seca * vec3(1.0, 0.84, 0.64), zona.y * 0.6) * (1.0 + 0.07 * zona.x);
  verde *= 1.0 - 0.1 * zona.y + 0.06 * zona.x;
  float kv = clamp(uVerdor * (0.75 + 0.5 * r3.g) + m.r * (0.55 + 0.4 * uVerdor) + (r3.r - 0.5) * 0.22, 0.0, 1.0);
  return mix(seca, verde, kv);
}
vec3 sabColor(vec3 p, vec3 n, float lejos, out vec4 m) {
  m = sabMascaras(p.xz);
  vec4 r1 = texture2D(uRuido, p.xz / 23.0);
  vec4 r2 = texture2D(uRuido, p.xz / 277.0 + 0.37);
  vec4 r3 = texture2D(uRuido, p.xz / 2311.0 + 0.11);
  float pend = 1.0 - n.y;
  vec3 hierba = sabHierba(p.xz, m, r2, r3) * (0.86 + 0.28 * r1.r);
  vec3 suelo = mix(uSuelo1, uSuelo2, r2.b) * (0.84 + 0.32 * r1.g);
  // Wet bare ground is mud: darker.
  suelo = mix(suelo, uBarro, smoothstep(0.45, 0.9, m.r) * 0.8);
  float kDes = smoothstep(0.34, 0.66, m.b + (r1.b - 0.5) * 0.45 + (r2.a - 0.5) * 0.25 + pend * 1.2);
  // At the foot of a mound, and under a fallen trunk, the earth is bare (washed off it, or shaded dead).
  float suelto = sabSuelto(p.xz);
  kDes = max(kDes, 1.0 - smoothstep(1.0, 1.45 + 0.3 * r1.b, suelto));
  vec3 c = mix(hierba, suelo, kDes);
  // From afar the woods read as a darker cover (near, each tree is drawn).
  c = mix(c, uDosel * (0.8 + 0.4 * r2.g), m.g * 0.5 * lejos);
  float kRoca = smoothstep(0.32, 0.68, max(m.a, smoothstep(0.2, 0.46, pend)) + (r1.a - 0.5) * 0.4);
  vec3 roca = mix(uRoca1, uRoca2, r2.r) * (0.72 + 0.56 * r1.a);
  // Strata: the layers of the mesas' walls.
  roca *= 0.88 + 0.24 * smoothstep(0.35, 0.65, fract(p.y * 0.11 + r2.g * 0.6));
  vec3 fin = mix(c, roca, kRoca);
  // The shore: wet ground is darker and muddier, grass and rock alike.
  float moj = sabMojado(p) * (1.0 - 0.6 * lejos);
  fin = mix(fin, fin * 0.42 + uBarro * 0.2, moj);
  return fin * (1.0 - sabSombra(p.xz)) * (1.0 - sabNube(p.xz));
}
`;
}

/** Side of the trees' shade texture (texels over the 8 km: ~3,9 m each). */
export const SOMBRA_N = 2048;

/** The ground's colours (sRGB hex): dry grass, green grass, bare soil, mud, rock, far woods. */
export const COLORES_SUELO = {
  uSeca1: 0xc2a25a,
  uSeca2: 0xa98a4c,
  uVerde1: 0x5c7234,
  uVerde2: 0x48612c,
  uSuelo1: 0xa4764b,
  uSuelo2: 0x8a5f3c,
  uBarro: 0x4f4032,
  uRoca1: 0x9a8166,
  uRoca2: 0x7b6a5c,
  uDosel: 0x4d5f2c,
} as const;

/** Until the scene hands the water's levels: no water anywhere. */
function sinAgua(): THREE.DataTexture {
  const no = THREE.DataUtils.toHalfFloat(SIN_AGUA);
  const t = new THREE.DataTexture(new Uint16Array([no, 0, 0, no]), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType);
  t.needsUpdate = true;
  return t;
}

/** The uniforms the ground's colour needs (shared by the terrain and the grass). */
let vacio: THREE.DataTexture | undefined;
/** No mound or trunk anywhere: one empty square. */
function sinSueltos(): THREE.DataTexture {
  if (!vacio) {
    vacio = new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType);
    vacio.needsUpdate = true;
  }
  return vacio;
}

/** The loose things' grid (modules/sabana/domain/sueltos.ts rejillaSueltos) as a texture: read square by square, never blended. */
export function texSueltos(r: { readonly n: number; readonly datos: Float32Array }): THREE.DataTexture {
  const t = new THREE.DataTexture(r.datos, r.n, r.n, THREE.RGBAFormat, THREE.FloatType);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

export function uniformesSuelo(t: TexturasSabana): Record<string, THREE.IUniform> {
  const u: Record<string, THREE.IUniform> = {
    uAlt: { value: t.alt },
    uLejos: { value: t.lejos },
    uNorm: { value: t.normal },
    uNormLejos: { value: t.normalLejos },
    uMasc: { value: t.masc },
    uRuido: { value: t.ruido },
    uVerdor: { value: 0.1 },
    uSombra: { value: null },
    // Nothing loose until the scene lays them (texSueltos).
    uSueltos: { value: sinSueltos() },
    uSombraSol: { value: new THREE.Vector3() },
    uAguaNivel: { value: sinAgua() },
    uAguaBaja: { value: new THREE.Vector3(0, 0, 0) },
    // No cloud until the scene says where they are (z: the cut, over any noise).
    uNube: { value: new THREE.Vector4(0, 0, 2, 0) },
  };
  for (const [k, v] of Object.entries(COLORES_SUELO)) u[k] = { value: new THREE.Color(v) };
  return u;
}

export class TerrenoSabana {
  readonly root = new THREE.Group();
  /** Shared by every ring (and handed to the water and the grass): the textures and the season. */
  readonly comunes: Record<string, THREE.IUniform>;
  private readonly niveles: { readonly celda: number; readonly u: { uNivel: THREE.IUniform<THREE.Vector3>; uHueco: THREE.IUniform<THREE.Vector4>; uCam: THREE.IUniform<THREE.Vector2> } }[] = [];
  private readonly medio: number;
  private readonly geo: THREE.BufferGeometry;
  private readonly mats: THREE.Material[] = [];

  /** `celdas`: cells per side of each ring (a multiple of 4); `niveles`: how many rings. */
  constructor(h: Horneado, t: TexturasSabana, o: { readonly celdas: number; readonly niveles: number }) {
    const M = o.celdas;
    this.medio = M / 2;
    this.comunes = uniformesSuelo(t);
    // One grid for every ring: its vertices are cell indices; the shader puts them in the world.
    const pos = new Float32Array((M + 1) * (M + 1) * 3);
    const nor = new Float32Array((M + 1) * (M + 1) * 3);
    for (let j = 0; j <= M; j++)
      for (let i = 0; i <= M; i++) {
        const k = (j * (M + 1) + i) * 3;
        pos[k] = i - M / 2;
        pos[k + 2] = j - M / 2;
        nor[k + 1] = 1;
      }
    const idx = new Uint32Array(M * M * 6);
    let q = 0;
    for (let j = 0; j < M; j++)
      for (let i = 0; i < M; i++) {
        const a = j * (M + 1) + i;
        idx[q++] = a;
        idx[q++] = a + M + 1;
        idx[q++] = a + M + 2;
        idx[q++] = a;
        idx[q++] = a + M + 2;
        idx[q++] = a + 1;
      }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    this.geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const celda0 = (2 * h.medio) / (h.n - 1);
    const altura = glslAltura(h);
    const suelo = glslSuelo(h);
    for (let l = 0; l < o.niveles; l++) {
      const u = { uNivel: { value: new THREE.Vector3(0, 0, celda0 * 2 ** l) }, uHueco: { value: new THREE.Vector4(1, 1, -1, -1) }, uCam: { value: new THREE.Vector2() } };
      const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      mat.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, this.comunes, u, { uMorfo: { value: new THREE.Vector2(M * 0.3, M / 2 - 4) } });
        s.vertexShader = s.vertexShader
          .replace("#include <common>", `#include <common>\nuniform vec3 uNivel;\nuniform vec2 uCam;\nuniform vec2 uMorfo;\nvarying vec3 vSabW;\n${altura}`)
          .replace(
            "#include <begin_vertex>",
            /* glsl */ `
            vec2 pW = uNivel.xy + position.xz * uNivel.z;
            float dC = max(abs(pW.x - uCam.x), abs(pW.y - uCam.y)) / uNivel.z;
            float kM = clamp((dC - uMorfo.x) / (uMorfo.y - uMorfo.x), 0.0, 1.0);
            pW -= fract(position.xz * 0.5) * 2.0 * uNivel.z * kM;
            vec3 transformed = vec3(pW.x, sabAltura(pW), pW.y);
            vSabW = transformed;`,
          );
        s.fragmentShader = s.fragmentShader
          .replace("#include <common>", `#include <common>\nuniform vec4 uHueco;\nvarying vec3 vSabW;\n${suelo}`)
          .replace(
            "#include <map_fragment>",
            /* glsl */ `
            if (vSabW.x > uHueco.x && vSabW.x < uHueco.z && vSabW.z > uHueco.y && vSabW.z < uHueco.w) discard;
            vec3 sabN = sabNormal(vSabW.xz);
            float sabLejos = smoothstep(180.0, 900.0, length(vViewPosition));
            vec4 sabM;
            diffuseColor.rgb = sabColor(vSabW, sabN, sabLejos, sabM);
            // Near, the ground's grain tilts the light a little (it is not a billiard table).
            vec4 sabG = texture2D(uRuido, vSabW.xz / 5.3);
            sabN = normalize(sabN + vec3(sabG.r - 0.5, 0.0, sabG.g - 0.5) * 0.35 * (1.0 - sabLejos));`,
          )
          .replace("#include <normal_fragment_begin>", "vec3 normal = normalize((viewMatrix * vec4(sabN, 0.0)).xyz);\nvec3 nonPerturbedNormal = normal;");
      };
      mat.customProgramCacheKey = () => "sabana-terreno";
      this.mats.push(mat);
      const mesh = new THREE.Mesh(this.geo, mat);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.name = `sabana-terreno-${l}`;
      if (l === 0) mesh.onBeforeRender = (renderer) => this.hacerNormales(renderer, h);
      // The nearest ring first: it hides most of the others.
      mesh.renderOrder = -5 + l * 0.01;
      this.root.add(mesh);
      this.niveles.push({ celda: celda0 * 2 ** l, u });
    }
  }

  private readonly normales: THREE.WebGLRenderTarget[] = [];
  /** The ground's normals, made by the graphics card the first time the ground is drawn (and read by all from then on). */
  private hacerNormales(renderer: THREE.WebGLRenderer, h: Horneado): void {
    if (this.normales.length) return;
    if (!this.lienzo) {
      // They live in the graphics card alone: if its context is lost and comes back (a phone's tab left in the
      // background), they are made again at the next drawing.
      this.lienzo = renderer.domElement;
      this.lienzo.addEventListener("webglcontextrestored", this.olvidarNormales);
    }
    const t0 = performance.now();
    this.normales.push(
      normalesEnGrafica(renderer, this.comunes.uAlt!.value as THREE.Texture, h.n, (2 * h.medio) / (h.n - 1), h.cuanto),
      normalesEnGrafica(renderer, this.comunes.uLejos!.value as THREE.Texture, h.nLejos, (2 * h.medioLejos) / (h.nLejos - 1), h.cuanto),
    );
    (this.comunes.uNorm!.value as THREE.Texture).dispose();
    (this.comunes.uNormLejos!.value as THREE.Texture).dispose();
    this.comunes.uNorm!.value = this.normales[0]!.texture;
    this.comunes.uNormLejos!.value = this.normales[1]!.texture;
    this.msNormales = Math.round(performance.now() - t0);
  }
  private lienzo: HTMLCanvasElement | undefined;
  private readonly olvidarNormales = (): void => {
    for (const r of this.normales) r.dispose();
    this.normales.length = 0;
  };
  /** How long the normals took the graphics card to be asked for, ms (the live checks; undefined: not yet made). */
  msNormales: number | undefined;

  /** Centres the rings on the camera (each on its own lattice, so that their vertices never slide over the ground). */
  frame(cam: THREE.Vector3): void {
    let antes: { x: number; z: number; r: number } | undefined;
    for (const n of this.niveles) {
      const salto = n.celda * 2;
      const x = Math.round(cam.x / salto) * salto;
      const z = Math.round(cam.z / salto) * salto;
      n.u.uNivel.value.set(x, z, n.celda);
      n.u.uCam.value.set(cam.x, cam.z);
      if (antes) n.u.uHueco.value.set(antes.x - antes.r, antes.z - antes.r, antes.x + antes.r, antes.z + antes.r);
      // What this ring covers, less half a cell of the next (both draw that strip, and there they are the same surface).
      antes = { x, z, r: this.medio * n.celda - n.celda };
    }
  }

  estacion(verde: number): void {
    this.comunes.uVerdor!.value = verde;
  }

  /** The water's levels near each point (`texNivelAgua`): what wets the shores. */
  aguas(t: THREE.Texture): void {
    this.comunes.uAguaNivel!.value = t;
  }

  /** The season's water: how far the lake and the rivers stand under their full level, and whether the pans hold any. */
  nivel(e: { readonly bajaLago: number; readonly bajaRio: number; readonly charcas: boolean }): void {
    (this.comunes.uAguaBaja!.value as THREE.Vector3).set(e.bajaLago, e.bajaRio, e.charcas ? 0 : BAJA_SECA);
  }

  /**
   * Where the clouds' shadows fall now: `sol`, towards the sun; `t`, s; `nubes`, 0 clear … 1 overcast; `dia`, 0 night … 1.
   * The same layer and drift as the sky's (sabana-cielo.ts), so that a cloud and its shadow go together.
   */
  nubes(sol: { readonly x: number; readonly y: number; readonly z: number }, t: number, nubes: number, dia: number): void {
    const y = Math.max(0.2, sol.y);
    const k = NUBES.alto * NUBES.k;
    // Gone as the sun goes down: a low sun's shadows are long and faint, and at night there are none.
    const fuerza = 0.5 * dia * Math.min(1, Math.max(0, (sol.y - 0.1) / 0.2));
    (this.comunes.uNube!.value as THREE.Vector4).set((sol.x / y) * k + t * NUBES.vx, (sol.z / y) * k + t * NUBES.vz, 0.74 - 0.3 * nubes, fuerza);
  }

  dispose(): void {
    this.geo.dispose();
    for (const m of this.mats) m.dispose();
    for (const r of this.normales) r.dispose();
    this.lienzo?.removeEventListener("webglcontextrestored", this.olvidarNormales);
  }
}
