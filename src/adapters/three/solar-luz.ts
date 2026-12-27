import * as THREE from "three";

/**
 * LA LUZ DEL COMANDANTE SOLAR: el arcoíris nacarado que comparten la campana, los tentáculos, las flores y los krill de
 * sus láminas, y el material común de todos (brillan solos, de día y de noche, y los tapa la niebla de la escena).
 */
/** From the bell's top to its hem, as in the plate: rose, gold, yellow, green, sky, blue, violet. */
export const ARCOIRIS = [
  [1, 0.5, 0.78],
  [1, 0.68, 0.36],
  [1, 0.9, 0.42],
  [0.42, 0.93, 0.55],
  [0.3, 0.86, 0.95],
  [0.4, 0.56, 1],
  [0.72, 0.46, 1],
] as const;
export const ORO = [1, 0.8, 0.38] as const;

const v3 = (c: readonly number[]): string => `vec3(${c.map((n) => n.toFixed(3)).join(", ")})`;

export const GLSL_LUZ = /* glsl */ `
const vec3 ORO = ${v3(ORO)};
/** The rainbow: 0 … 1 once through its seven colours. */
vec3 arcoiris(float t) {
  float q = clamp(t, 0.0, 1.0) * ${(ARCOIRIS.length - 1).toFixed(1)};
  vec3 c = ${v3(ARCOIRIS[0]!)};
${ARCOIRIS.slice(1).map((c, i) => `  c = mix(c, ${v3(c)}, smoothstep(${i.toFixed(1)}, ${(i + 1).toFixed(1)}, q));`).join("\n")}
  return c;
}
/** The same, round and round. */
vec3 nacar(float t) { float q = fract(t); return arcoiris(q < 0.5 ? q * 2.0 : 2.0 - q * 2.0); }
float azarL(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float ruidoL(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(azarL(i), azarL(i + vec3(1,0,0)), f.x), mix(azarL(i + vec3(0,1,0)), azarL(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(azarL(i + vec3(0,0,1)), azarL(i + vec3(1,0,1)), f.x), mix(azarL(i + vec3(0,1,1)), azarL(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

/** `mueve`: moves `p` (its own space; also has `uT`, `aParte`, `uv`); `pinta`: gives `c` (vec3) and `a` from `vP`, `vUv`, `vParte`, `vN` and `vV` (view space), `uT`. */
export function materialLuz(o: {
  readonly uT: THREE.IUniform<number>;
  readonly mueve?: string;
  readonly pinta: string;
  readonly cabecera?: string;
  readonly uniforms?: Record<string, THREE.IUniform>;
  readonly parte?: boolean;
  readonly lado?: THREE.Side;
  readonly transparente?: boolean;
  readonly suma?: boolean;
  readonly escribe?: boolean;
  /** What moves about (each its own turn, `aFase`, instanced); without it an instance's turn is told by where it stands. */
  readonly fase?: boolean;
  /** A light inside it: `pinta` gets `luz`, how far (own units) the line of sight passes from it, so it shines through what is before it. */
  readonly corazon?: { readonly x: number; readonly y: number; readonly z: number };
}): THREE.ShaderMaterial {
  const parte = o.parte ?? true;
  const h = o.corazon;
  const corazon = h ? "varying vec3 vH; varying float vEsc;" : "";
  return new THREE.ShaderMaterial({
    fog: true,
    side: o.lado ?? THREE.DoubleSide,
    transparent: o.transparente ?? false,
    depthWrite: o.escribe ?? !(o.transparente ?? false),
    blending: o.suma ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uT: o.uT, ...o.uniforms },
    vertexShader: /* glsl */ `
      ${o.fase ? "attribute float aFase;" : ""}
      ${parte ? "attribute vec2 aParte;" : "const vec2 aParte = vec2(0.0);"}
      ${o.cabecera?.includes("aBar") ? "attribute vec3 aBar; varying vec3 vBar;" : ""}
      varying vec3 vP; varying vec2 vUv; varying vec2 vParte; varying vec3 vN; varying vec3 vV; varying float vI; ${corazon}
      uniform float uT;
      #include <fog_pars_vertex>
      ${GLSL_LUZ}
      void main() {
        vec3 p = position; vec3 n = normal; vUv = uv; vParte = aParte; vP = position; vI = 0.0;
        ${o.cabecera?.includes("aBar") ? "vBar = aBar;" : ""}
        #ifdef USE_INSTANCING
          vI = ${o.fase ? "aFase" : "fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.071 + instanceMatrix[3].y * 0.031)"};
        #endif
        ${o.mueve ?? ""}
        vec4 q = vec4(p, 1.0);
        ${h ? `vec4 qh = vec4(${v3([h.x, h.y, h.z])}, 1.0); vEsc = length(modelViewMatrix[0].xyz);` : ""}
        #ifdef USE_INSTANCING
          ${h ? "qh = instanceMatrix * qh; vEsc *= length(instanceMatrix[0].xyz);" : ""}
          q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
        #endif
        vec4 mvPosition = modelViewMatrix * q;
        ${h ? "vH = (modelViewMatrix * qh).xyz;" : ""}
        vN = normalize(normalMatrix * n); vV = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vP; varying vec2 vUv; varying vec2 vParte; varying vec3 vN; varying vec3 vV; varying float vI; ${corazon}
      uniform float uT;
      ${o.cabecera ?? ""}
      #include <fog_pars_fragment>
      ${GLSL_LUZ}
      void main() {
        vec3 c = vec3(1.0); float a = 1.0;
        float cara = abs(dot(normalize(vN), normalize(vV)));
        ${h ? "float luz = length(cross(normalize(vV), vH)) / vEsc;" : ""}
        ${o.pinta}
        gl_FragColor = vec4(c, a);
        ${o.suma ? "#ifdef USE_FOG\n#ifdef FOG_EXP2\n gl_FragColor.a *= exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);\n#endif\n#endif" : "#include <fog_fragment>"}
      }`,
  });
}
