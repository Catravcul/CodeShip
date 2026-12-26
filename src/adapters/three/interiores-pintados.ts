import * as THREE from "three";

/**
 * PAINTED ROOMS (Berón 2026-12-21: «¿hay forma de generar el efecto de ver lo que yace dentro de las cúpulas pero sin
 * renderizarlas…? los interiores falsos solo son desde fuera; si entro al árbol, el interior es otra escena»).
 *
 * Seen from outside, a glass room is not drawn: its glass has a shell just inside it («interior» material) on which
 * this shader paints the room's panorama, taken in Blender from an eye inside it (tools/blender/matriz_fundacional.py,
 * mode «interiores»: one row of an equirectangular atlas per room). Each pixel follows the look through the shell to
 * the room's box and reads the panorama towards where it meets it, so the room keeps its depth as one walks round it
 * («interior mapping»). Where the panorama is empty (above the furniture, through the far glass) the shell lets the
 * scene behind show. When one goes into the tree, the building hides the shells and loads the real rooms.
 */
export interface SalaPintada {
  readonly fila: number;
  /** Plan metres: x east, y north, z up. */
  readonly ojo: readonly [number, number, number];
  readonly medio: readonly [number, number, number];
  readonly semi: readonly [number, number, number];
}

/** From the plan (x east, y north, z up) to the model's frame (glTF: y up, the plan's north at −z). */
const aModelo = ([x, y, z]: readonly [number, number, number]) => new THREE.Vector3(x, z, -y);

export function materialInterior(salas: readonly SalaPintada[], mapa: THREE.Texture): THREE.ShaderMaterial {
  const n = salas.length;
  const orden = [...salas].sort((a, b) => a.fila - b.fila);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.generateMipmaps = false; // its rows touch and its empty pixels must stay empty
  mapa.minFilter = THREE.LinearFilter;
  mapa.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.ShaderMaterial({
    name: "interior-pintado",
    side: THREE.DoubleSide,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uMapa: { value: null },
        uOjo: { value: orden.map((s) => aModelo(s.ojo)) },
        uMedio: { value: orden.map((s) => aModelo(s.medio)) },
        uSemi: { value: orden.map((s) => new THREE.Vector3(s.semi[0], s.semi[2], s.semi[1])) },
        uFilas: { value: n },
        uRaizInv: { value: new THREE.Matrix4() },
        uLuz: { value: 1 },
      },
    ]),
    vertexShader: /* glsl */ `
      uniform mat4 uRaizInv;
      varying vec3 vPos;
      #include <fog_pars_vertex>
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vPos = (uRaizInv * w).xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #define N ${n}
      #define PI 3.141592653589793
      uniform sampler2D uMapa;
      uniform vec3 uOjo[N];
      uniform vec3 uMedio[N];
      uniform vec3 uSemi[N];
      uniform float uFilas;
      uniform float uLuz;
      uniform mat4 uRaizInv;
      varying vec3 vPos;
      #include <fog_pars_fragment>
      void main() {
        int k = 0;
        float mejor = 1e9;
        for (int i = 0; i < N; i++) {
          vec3 q = (vPos - uMedio[i]) / uSemi[i];
          float d = dot(q, q);
          if (d < mejor) { mejor = d; k = i; }
        }
        vec3 C = uMedio[k];
        vec3 S = uSemi[k];
        vec3 cam = (uRaizInv * vec4(cameraPosition, 1.0)).xyz;
        vec3 d = normalize(vPos - cam);
        vec3 dd = sign(d) * max(abs(d), vec3(1e-4));
        vec3 t3 = (C + S * sign(dd) - vPos) / dd;
        float t = max(min(min(t3.x, t3.y), t3.z), 0.0);
        vec3 v = normalize(vPos + d * t - uOjo[k]);
        float u = 0.5 - atan(-v.z, v.x) / (2.0 * PI);
        float h = 0.5 + asin(clamp(v.y, -1.0, 1.0)) / PI;
        vec4 c = texture2D(uMapa, vec2(u, 1.0 - (float(k) + 1.0 - clamp(h, 0.004, 0.996)) / uFilas));
        if (c.a < 0.5) discard;
        gl_FragColor = vec4(c.rgb * uLuz, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  mat.uniforms.uMapa!.value = mapa; // after the merge, which would copy it
  return mat;
}
