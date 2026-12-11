import * as THREE from "three";
import { BORDE, pintarMural, type MuralDisc } from "./s3-murales-lienzo";

/**
 * THE MURALS IN RELIEF (D57, T58; docs/design/montana-hueca.md «Los murales en relieve»). Berón (2026-12-11): «se supone
 * que los murales mostraban la perspectiva de frente, de modo que al convertirse en 3D deberían seguir viéndose igual de
 * frente, pero con profundidad». Each mural, painted as it was on the wall (s3-murales-lienzo.ts), is a carved disc: its
 * front a grid pushed out by the painting's heights (the scenes' grounds back, the frame's mouldings forward, the figures
 * standing out, rounded), with the painting on it and a normal map from the same heights (the light picks out every
 * figure's edge); its back, the same mural (readable from behind: it turns with its planet and shows both sides); a thin
 * rim between them. Seen square on, the same picture as the wall's; from the side, its depth.
 *
 * In its own frame: x to the right, y up (its planet's pole), z out of its front; its body's radius `r` m. ONE mesh (one
 * draw call) a mural.
 */

/** Its depth and thickness, in its body's radii (nuestro: a deep relief, as Egypt's sunk reliefs and the Parthenon's frieze). */
export const RELIEVE = { hondo: 0.1, grueso: 0.03 } as const;

/** Its grid: rings and segments (finer for the big ones), and its painting's canvas, px. */
const MALLA = { grande: { anillos: 44, lados: 120, px: 1024 }, chico: { anillos: 30, lados: 84, px: 512 } } as const;

const VS = /* glsl */ `
  attribute vec3 tangent3;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vT;
  varying vec3 vW;
  void main() {
    vUv = uv;
    vN = normalize(mat3(modelMatrix) * normal);
    vT = normalize(mat3(modelMatrix) * tangent3);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

/**
 * Lit as the statues were (T50): the planets by the Sun (their day side) and, for the front, by whoever looks (seen square
 * on, a flat part shows its painted colour); the Sun's, from within (an even warm light). Its colours raw, as painted.
 */
function material(map: THREE.Texture, normalMap: THREE.Texture, sol: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, normalMap: { value: normalMap }, sunPos: { value: new THREE.Vector3() } },
    vertexShader: VS,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform sampler2D normalMap;
      uniform vec3 sunPos;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vT;
      varying vec3 vW;
      void main() {
        vec4 c = texture2D(map, vUv);
        if (c.a < 0.5) discard;
        vec3 N = normalize(vN);
        vec3 T = normalize(vT);
        vec3 B = cross(N, T);
        vec3 m = texture2D(normalMap, vUv).xyz * 2.0 - 1.0;
        vec3 n = normalize(T * m.x + B * m.y + N * m.z);
        vec3 v = normalize(cameraPosition - vW);
        ${sol ? "float l = 0.6 + 0.48 * max(dot(n, v), 0.0);" : "float l = 0.4 + 0.52 * max(dot(n, v), 0.0) + 0.3 * max(dot(n, normalize(sunPos - vW)), 0.0);"}
        gl_FragColor = vec4(c.rgb * min(l, 1.12), 1.0);
      }
    `,
    side: THREE.FrontSide,
  });
}

/** The heights' normal map (tangent space: x right, y up, z out), for heights `hondo` m deep over a canvas `ancho` m wide. */
function normalesDe(alto: ImageData, ancho: number, hondo: number): HTMLCanvasElement {
  const w = alto.width;
  const h = alto.height;
  const a = alto.data;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const g = out.getContext("2d")!;
  const img = g.createImageData(w, h);
  const d = img.data;
  const at = (x: number, y: number) => a[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4]! / 255;
  // Metres of height per grey step over metres per pixel.
  const k = hondo / (ancho / w) / 2;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * k;
      // Canvas y goes down; the mural's up is −y.
      const dy = (at(x, y - 1) - at(x, y + 1)) * k;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      d[i] = (0.5 - (0.5 * dx) / l) * 255;
      d[i + 1] = (0.5 - (0.5 * dy) / l) * 255;
      d[i + 2] = (0.5 + 0.5 / l) * 255;
      d[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return out;
}

/** Bilinear height (0–1) at canvas coordinates u, v (0–1, v up). */
function altura(alto: ImageData, u: number, v: number): number {
  const w = alto.width;
  const x = Math.min(w - 1.001, Math.max(0, u * w - 0.5));
  const y = Math.min(w - 1.001, Math.max(0, (1 - v) * w - 0.5));
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const p = (i: number, j: number) => alto.data[(j * w + i) * 4]! / 255;
  return (p(x0, y0) * (1 - fx) + p(x0 + 1, y0) * fx) * (1 - fy) + (p(x0, y0 + 1) * (1 - fx) + p(x0 + 1, y0 + 1) * fx) * fy;
}

/**
 * The relief's geometry (pure but for the heights): the front grid (rings round the middle out to the painted edge,
 * Saturn's an ellipse for its rings), the back the same mirrored, and the rim. `alto(u, v)` the painting's height 0–1.
 */
export function relieveGeo(r: number, sx: number, alto: (u: number, v: number) => number, anillos: number, lados: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const nor: number[] = [];
  const tan: number[] = [];
  const idx: number[] = [];
  const H = r * BORDE * sx;
  const D = RELIEVE.hondo * r;
  const t = (RELIEVE.grueso * r) / 2;
  const vert = (x: number, y: number, z: number, u: number, v: number, n: readonly number[], tg: readonly number[]) => {
    pos.push(x, y, z);
    uv.push(u, v);
    nor.push(...n);
    tan.push(...tg);
    return pos.length / 3 - 1;
  };
  const rims: number[][] = [];
  for (const side of [1, -1]) {
    const n = [0, 0, side];
    const tg = [side, 0, 0];
    const at = (x: number, y: number) => {
      // Seen from its side, the painting reads the right way: the back's u mirrored.
      const u = 0.5 + (side * x) / (2 * H);
      const v = 0.5 + y / (2 * H);
      return vert(x, y, side * (t + D * alto(u, v)), u, v, n, tg);
    };
    const mid = at(0, 0);
    let last: number[] = [];
    for (let i = 1; i <= anillos; i++) {
      const f = (i / anillos) * BORDE;
      const ring = Array.from({ length: lados }, (_, j) => {
        const a = (j * 2 * Math.PI) / lados;
        return at(Math.sin(a) * f * r * sx, Math.cos(a) * f * r);
      });
      for (let j = 0; j < lados; j++) {
        const j1 = (j + 1) % lados;
        const tri = (a: number, b: number, c: number) => (side > 0 ? idx.push(a, b, c) : idx.push(a, c, b));
        // Wound counter-clockwise seen from its side (the front from +z).
        if (i === 1) tri(mid, ring[j1]!, ring[j]!);
        else {
          tri(last[j]!, ring[j1]!, ring[j]!);
          tri(last[j]!, last[j1]!, ring[j1]!);
        }
      }
      last = ring;
    }
    rims.push(last);
  }
  // The rim: the frame's colour (just inside the painted edge), out from the disc's edge.
  if (sx === 1) {
    const [f, b] = rims as [number[], number[]];
    const k = 0.985 / BORDE;
    const ring = f.map((i, j) => {
      const x = pos[i * 3]!;
      const y = pos[i * 3 + 1]!;
      const l = Math.hypot(x, y) || 1;
      const u = 0.5 + (x * k) / (2 * H);
      const v = 0.5 + (y * k) / (2 * H);
      const n = [x / l, y / l, 0];
      return [vert(x, y, pos[i * 3 + 2]!, u, v, n, [0, 0, 1]), vert(x, y, pos[b[j]! * 3 + 2]!, u, v, n, [0, 0, 1])] as const;
    });
    for (let j = 0; j < ring.length; j++) {
      const [a0, a1] = ring[j]!;
      const [b0, b1] = ring[(j + 1) % ring.length]!;
      idx.push(a0, b0, a1, b0, b1, a1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("tangent3", new THREE.Float32BufferAttribute(tan, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

/** A mural carved in relief, its body `r` m (null without a canvas: tests, the server). */
export function muralEnRelieve(d: MuralDisc, r: number): THREE.Mesh | null {
  const big = ["sol", "jupiter", "saturno"].includes(d.id);
  const M = big ? MALLA.grande : MALLA.chico;
  const p = pintarMural(d, M.px);
  if (!p) return null;
  const alto = p.alto.getContext("2d")!.getImageData(0, 0, M.px, M.px);
  const H = r * BORDE * d.sx;
  const geo = relieveGeo(r, d.sx, (u, v) => altura(alto, u, v), M.anillos, M.lados);
  const tex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const mesh = new THREE.Mesh(geo, material(tex(p.color), tex(normalesDe(alto, 2 * H, RELIEVE.hondo * r)), d.id === "sol"));
  mesh.name = `mural-${d.id}`;
  return mesh;
}
