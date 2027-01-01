import * as THREE from "three";

/** What everything of the open-world clouds shares (docs/design/nubes-abierto.md): its sun, its haze, its clock and its painted textures. */
export const SOL = new THREE.Vector3(0.5, 0.74, 0.45).normalize();
export const CALIMA = 0xbcd8f2;
export const DENSIDAD = 0.00017;
/** Seconds, for what moves by itself (water, leaves, clouds). */
export const RELOJ = { value: 0 };

export const azar = (i: number, j = 0): number => {
  const s = Math.sin(i * 53.17 + j * 97.31 + 3.1) * 24634.6345;
  return s - Math.floor(s);
};

let trama: THREE.DataTexture | undefined;
/** Tiling noise: red, clouds (soft, five octaves); green, fine grain; blue, blades of grass and streaks. */
export function tramaRuido(): THREE.DataTexture {
  if (trama) return trama;
  const N = 256;
  const d = new Uint8Array(N * N * 4);
  const red = (f: number, k: number): ((x: number, y: number) => number) => {
    const g = Array.from({ length: f * f }, (_, i) => azar(i, k));
    return (x, y) => {
      const [p, q] = [(x / N) * f, (y / N) * f];
      const [i, j] = [Math.floor(p), Math.floor(q)];
      const s = (p - i) ** 2 * (3 - 2 * (p - i));
      const t = (q - j) ** 2 * (3 - 2 * (q - j));
      const en = (a: number, b: number): number => g[(b % f) * f + (a % f)]!;
      return (en(i, j) * (1 - s) + en(i + 1, j) * s) * (1 - t) + (en(i, j + 1) * (1 - s) + en(i + 1, j + 1) * s) * t;
    };
  };
  const nubes = [4, 8, 16, 32, 64].map((f, k) => ({ r: red(f, k), a: 0.5 ** k }));
  const suma = nubes.reduce((a, o) => a + o.a, 0);
  const fino = [red(64, 9), red(128, 10)];
  const hoja = [red(128, 12), red(32, 13)];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4;
      d[k] = (nubes.reduce((a, o) => a + o.r(x, y) * o.a, 0) / suma) * 255;
      d[k + 1] = (fino[0]!(x, y) * 0.5 + fino[1]!(x, y) * 0.5) * 255;
      d[k + 2] = (hoja[0]!(x, (y * 1) % N) * 0.6 + hoja[1]!(x, y) * 0.4) * 255;
      d[k + 3] = 255;
    }
  trama = new THREE.DataTexture(d, N, N);
  trama.wrapS = trama.wrapT = THREE.RepeatWrapping;
  trama.magFilter = THREE.LinearFilter;
  trama.minFilter = THREE.LinearMipmapLinearFilter;
  trama.generateMipmaps = true;
  trama.anisotropy = 4;
  trama.needsUpdate = true;
  return trama;
}

/** A material lit by the scene whose colours are broken up close by the noise: on the flat from above, on the walls from their sides. */
export function materialSuelo(o: { readonly caras?: THREE.Side; readonly fuerza?: number } = {}): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: o.caras ?? THREE.FrontSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.trama = { value: tramaRuido() };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundo; varying vec3 vCara;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMundo = (modelMatrix * vec4(position, 1.0)).xyz; vCara = mat3(modelMatrix) * normal;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundo; varying vec3 vCara; uniform sampler2D trama;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 w = abs(normalize(vCara));
          float pared = smoothstep(0.45, 0.8, 1.0 - w.y);
          vec2 lado = (w.x > w.z ? vMundo.zy : vMundo.xy);
          vec3 a = texture2D(trama, vMundo.xz * 0.21).rgb;
          vec3 b = texture2D(trama, vMundo.xz * 0.027).rgb;
          vec3 c = texture2D(trama, lado * vec2(0.03, 0.11)).rgb;
          vec3 d = texture2D(trama, lado * vec2(0.16, 0.3)).rgb;
          float llano = 0.62 + 0.42 * a.b + 0.3 * b.r;
          float roca = 0.62 + 0.62 * c.r + 0.42 * d.g;
          diffuseColor.rgb *= mix(1.0, mix(llano, roca, pared), ${(o.fuerza ?? 1).toFixed(2)});
        }`,
      );
  };
  m.customProgramCacheKey = () => `nubes-suelo-${o.fuerza ?? 1}`;
  return m;
}

/** A canvas to paint a texture on, with its mipmaps. */
export function pintada(w: number, h: number, pinta: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  [c.width, c.height] = [w, h];
  pinta(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
