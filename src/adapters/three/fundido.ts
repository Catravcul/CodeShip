import type * as THREE from "three";

/**
 * PLANTAS QUE NO APARECEN DE GOLPE (docs/design/rendimiento-mundo.md; Berón 2027-01-02: «cuando voy muy rápido o volando es
 * muy notorio como se generan modelos 3d de las plantas»): cada planta cambia de su malla con detalle a la ligera a su
 * propia distancia, no toda su zona a la vez; y el cambio es una trama de píxeles que pasan de una a la otra a lo largo de
 * `banda` m, sin que ninguna se transparente (lo transparente es caro en un móvil). Lo menudo, donde deja de verse, mengua.
 */
/** A screen-door pattern (interleaved gradient noise): which pixels are already the other one's. */
export const GLSL_TRAMA = /* glsl */ `
float tramaDe(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}`;

export interface Fundido {
  /** Which of its two meshes this material draws: the detailed one, the light one; or the only one it has. */
  readonly papel: "cerca" | "lejos" | "unica";
  /** Where it has wholly changed from one to the other, m. GLSL: `fT` is the plant's own size. */
  readonly hasta?: string;
  /** Over how many metres before that it changes. */
  readonly banda?: number;
  /** From here it is not seen, m (each a little sooner or later than the next, shrinking to it). GLSL, as `hasta`. */
  readonly seVe?: string;
}

/** A copy of an instanced material that fades so (its own `onBeforeCompile`, if it has one, runs first). */
export function conFundido<M extends THREE.Material>(de: M, o: Fundido): M {
  const m = de.clone() as M;
  const clave = de.customProgramCacheKey();
  const doble = o.papel !== "unica" && o.hasta !== undefined;
  m.onBeforeCompile = (s, r) => {
    de.onBeforeCompile(s, r);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${doble ? "varying float vFunde;" : ""}`).replace(
      "#include <project_vertex>",
      /* glsl */ `{
        vec3 fO = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
        float fD = distance(fO, cameraPosition);
        float fT = length(instanceMatrix[0].xyz);
        ${
          doble
            ? `float fL = ${o.hasta};
        vFunde = 1.0 - smoothstep(fL - ${(o.banda ?? 30).toFixed(1)}, fL, fD);
        ${o.papel === "cerca" ? "if (vFunde <= 0.0) transformed *= 0.0;" : "if (vFunde >= 1.0) transformed *= 0.0;"}`
            : ""
        }
        ${o.seVe ? `float fV = ${o.seVe} * (0.8 + 0.2 * fract(sin(dot(fO.xz, vec2(12.9898, 78.233))) * 43758.5453));\ntransformed *= 1.0 - smoothstep(fV * 0.75, fV, fD);` : ""}
      }
      #include <project_vertex>`,
    );
    if (!doble) return;
    // (Exactly one of the two at each pixel: never both, never a hole.)
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying float vFunde;\n${GLSL_TRAMA}`)
      .replace("#include <map_fragment>", `if (1.0 - tramaDe(gl_FragCoord.xy) ${o.papel === "cerca" ? ">" : "<="} vFunde) discard;\n#include <map_fragment>`);
  };
  m.customProgramCacheKey = () => `${clave}|fundido|${JSON.stringify(o)}`;
  return m;
}
