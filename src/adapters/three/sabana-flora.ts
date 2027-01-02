import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ESPECIES, HIERBA, type Arboles } from "@modules/sabana/domain/flora";
import type { Horneado } from "@modules/sabana/domain/horneado";
import { h01 } from "@modules/sabana/domain/ruido";
import { SAB_MAP } from "@modules/sabana/data/sab-map";
import { VARIANTES, mallaDetalle } from "./sabana-arbol-detalle";
import { GLSL_TRAMA } from "./fundido";
import { SOMBRA_N, glslAltura, glslNube, glslSuelo, uniformesSuelo, type TexturasSabana } from "./sabana-terreno";

/**
 * LA FLORA DE LA SABANA, dibujada: los árboles sembrados por modules/sabana/domain/flora.ts y la hierba.
 *
 * - A unos pasos (un centenar de metros): la malla con detalle de su especie (sabana-arbol-detalle.ts: ramas que se
 *   bifurcan, hojas en «cartas» que el viento mece, dos árboles distintos por especie). El paso a la sencilla es por
 *   tramado (un punto sí y otro no, cada vez más): las dos tienen la misma silueta y no se nota.
 * - Cerca (unos cientos de metros): cada árbol es una malla sencilla de su especie, instanciada (un dibujo por especie).
 * - Lejos: todos los demás son un punto con la silueta de su especie (un solo dibujo para los 20 000). El paso de uno a
 *   otro es por distancia y sin salto: los píxeles de la malla pasan a ser del punto, sin que ninguno cambie de tamaño.
 * - La hierba no está sembrada: es un mismo cuadro de matas que se repite alrededor de la cámara y lee del relieve
 *   horneado su altura, y de las máscaras si ahí hay hierba (no en el cauce, ni en la roca, ni en el suelo desnudo).
 */

// --- The species' meshes: a unit-high tree (the instance scales it), y up, its foot at the origin. ---
function pintar(g: THREE.BufferGeometry, arriba: THREE.Color, abajo: THREE.Color, y0: number, y1: number, hoja = false): THREE.BufferGeometry {
  const p = g.getAttribute("position");
  const c = new Float32Array(p.count * 3);
  // Leaves or wood: the leaves are dappled and ragged at their edge (the material's shader).
  g.setAttribute("aHoja", new THREE.BufferAttribute(new Float32Array(p.count).fill(hoja ? 1 : 0), 1));
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(1, Math.max(0, (p.getY(i) - y0) / (y1 - y0 || 1)));
    c[i * 3] = abajo.r + (arriba.r - abajo.r) * t;
    c[i * 3 + 1] = abajo.g + (arriba.g - abajo.g) * t;
    c[i * 3 + 2] = abajo.b + (arriba.b - abajo.b) * t;
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}
const Y = new THREE.Vector3(0, 1, 0);
function rama(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, col: THREE.Color, lados = 5): THREE.BufferGeometry {
  const l = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(rb, ra, l, lados, 1, true);
  g.translate(0, l / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, b.clone().sub(a).normalize()));
  g.translate(a.x, a.y, a.z);
  return pintar(g, col, col.clone().multiplyScalar(0.8), a.y, b.y);
}
/** A clump of leaves: a lumpy ball, darker underneath. */
function copa(c: THREE.Vector3, r: THREE.Vector3, col: THREE.Color, semilla: number, seg = 7): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, seg + 3, 7);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const k = 0.86 + 0.28 * h01(Math.round(p.getX(i) * 50), Math.round(p.getY(i) * 50) + Math.round(p.getZ(i) * 50) * 131, semilla);
    p.setXYZ(i, p.getX(i) * k * r.x + c.x, p.getY(i) * k * r.y + c.y, p.getZ(i) * k * r.z + c.z);
  }
  g.computeVertexNormals();
  return pintar(g, col, col.clone().multiplyScalar(0.45), c.y - r.y, c.y + r.y * 0.6, true);
}
const hex = (n: number): THREE.Color => new THREE.Color(n);
const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const CORTEZA = hex(0x6b5a48);
const junta = (gs: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const m = mergeGeometries(
    gs.map((g) => {
      const n = g.index ? g.toNonIndexed() : g;
      n.deleteAttribute("uv");
      return n;
    }),
  );
  if (!m) throw new Error("sabana: no se pudo unir la malla de un árbol");
  return m;
};

function mallaAcacia(): THREE.BufferGeometry {
  const hoja = hex(0x6d7a34);
  const gs = [rama(v(0, 0, 0), v(0.03, 0.5, 0.01), 0.032, 0.022, CORTEZA, 6)];
  const copas: [number, number, number, number][] = [
    [0.02, 0.9, 0.0, 0.34],
    [-0.26, 0.86, 0.14, 0.24],
    [0.27, 0.87, -0.12, 0.26],
    [0.05, 0.85, -0.3, 0.2],
  ];
  copas.forEach(([x, y, z, r], i) => {
    gs.push(rama(v(0.03, 0.5, 0.01), v(x * 0.8, y - 0.03, z * 0.8), 0.016, 0.007, CORTEZA, 4));
    gs.push(copa(v(x, y, z), v(r, 0.075, r), hoja, 20 + i));
  });
  return junta(gs);
}
function mallaRibera(): THREE.BufferGeometry {
  const hoja = hex(0x4f6f2c);
  const gs = [rama(v(0, 0, 0), v(-0.02, 0.4, 0.02), 0.05, 0.036, hex(0x8a7a58), 6)];
  const copas: [number, number, number, number, number][] = [
    [0, 0.74, 0, 0.3, 0.24],
    [-0.24, 0.62, 0.1, 0.22, 0.18],
    [0.23, 0.64, -0.08, 0.24, 0.19],
    [0.04, 0.6, 0.25, 0.2, 0.16],
    [-0.06, 0.63, -0.25, 0.2, 0.17],
  ];
  copas.forEach(([x, y, z, r, ry], i) => {
    gs.push(rama(v(-0.02, 0.4, 0.02), v(x * 0.7, y - ry * 0.5, z * 0.7), 0.024, 0.01, hex(0x8a7a58), 4));
    gs.push(copa(v(x, y, z), v(r, ry, r), hoja, 40 + i));
  });
  return junta(gs);
}
function mallaPalmera(): THREE.BufferGeometry {
  const tronco = hex(0x7a6a55);
  const hoja = hex(0x5f7a2e);
  const gs = [rama(v(0, 0, 0), v(0.04, 0.45, 0), 0.018, 0.015, tronco, 5), rama(v(0.04, 0.45, 0), v(0.1, 0.86, 0.02), 0.015, 0.013, tronco, 5)];
  // Fronds: arched strips out from the crown, drooping at their tips.
  const cima = v(0.1, 0.86, 0.02);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + 0.3;
    const sube = 0.1 + 0.05 * h01(k, 1, 60);
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 4; s++) {
      const t = s / 4;
      pts.push(v(cima.x + Math.cos(a) * 0.34 * t, cima.y + sube * Math.sin(t * Math.PI * 0.9) - 0.16 * t * t, cima.z + Math.sin(a) * 0.34 * t));
    }
    const ancho = 0.05;
    const pos: number[] = [];
    for (let s = 0; s < 4; s++) {
      const w0 = ancho * (1 - s / 4.4);
      const w1 = ancho * (1 - (s + 1) / 4.4);
      const lx = -Math.sin(a);
      const lz = Math.cos(a);
      const p0 = pts[s]!;
      const p1 = pts[s + 1]!;
      pos.push(p0.x - lx * w0, p0.y, p0.z - lz * w0, p0.x + lx * w0, p0.y, p0.z + lz * w0, p1.x + lx * w1, p1.y, p1.z + lz * w1);
      pos.push(p0.x - lx * w0, p0.y, p0.z - lz * w0, p1.x + lx * w1, p1.y, p1.z + lz * w1, p1.x - lx * w1, p1.y, p1.z - lz * w1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    gs.push(pintar(g, hoja, hoja.clone().multiplyScalar(0.7), cima.y - 0.15, cima.y + 0.12, true));
  }
  return junta(gs);
}
function mallaBaobab(): THREE.BufferGeometry {
  const piel = hex(0x8c7d70);
  const hoja = hex(0x66783a);
  const gs = [rama(v(0, 0, 0), v(0, 0.3, 0), 0.2, 0.17, piel, 9), rama(v(0, 0.3, 0), v(0, 0.56, 0), 0.17, 0.1, piel, 9)];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.2;
    const r = 0.26 + 0.1 * h01(k, 2, 70);
    const y = 0.78 + 0.14 * h01(k, 3, 70);
    gs.push(rama(v(Math.cos(a) * 0.06, 0.54, Math.sin(a) * 0.06), v(Math.cos(a) * r, y, Math.sin(a) * r), 0.05, 0.015, piel, 5));
    gs.push(copa(v(Math.cos(a) * r * 1.05, y + 0.04, Math.sin(a) * r * 1.05), v(0.13, 0.07, 0.13), hoja, 70 + k, 6));
  }
  gs.push(copa(v(0, 0.93, 0), v(0.15, 0.07, 0.15), hoja, 79, 6));
  return junta(gs);
}
function mallaEuforbia(): THREE.BufferGeometry {
  const verde = hex(0x5c7a44);
  const gs = [rama(v(0, 0, 0), v(0, 0.38, 0), 0.035, 0.03, hex(0x74684f), 6)];
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2;
    const r = 0.1 + 0.16 * h01(k, 4, 80);
    const codo = v(Math.cos(a) * r, 0.42 + 0.08 * h01(k, 5, 80), Math.sin(a) * r);
    gs.push(rama(v(0, 0.36, 0), codo, 0.022, 0.02, verde, 5));
    gs.push(rama(codo, v(codo.x * 1.12, 0.78 + 0.2 * h01(k, 6, 80), codo.z * 1.12), 0.02, 0.014, verde, 5));
  }
  gs.push(rama(v(0, 0.38, 0), v(0, 1, 0), 0.022, 0.014, verde, 5));
  return junta(gs);
}
function mallaMontano(): THREE.BufferGeometry {
  const hoja = hex(0x3d5a2c);
  const gs = [rama(v(0, 0, 0), v(0, 0.4, 0), 0.035, 0.024, hex(0x5a4a3a), 5)];
  gs.push(copa(v(0, 0.66, 0), v(0.26, 0.33, 0.26), hoja, 90));
  gs.push(copa(v(0.12, 0.5, 0.08), v(0.2, 0.2, 0.2), hoja, 91, 6));
  gs.push(copa(v(-0.13, 0.52, -0.06), v(0.19, 0.19, 0.19), hoja, 92, 6));
  return junta(gs);
}
function mallaArbusto(): THREE.BufferGeometry {
  const hoja = hex(0x6f7a3c);
  return junta([copa(v(0, 0.5, 0), v(0.62, 0.5, 0.62), hoja, 95), copa(v(0.4, 0.36, 0.2), v(0.42, 0.34, 0.42), hoja, 96, 6), copa(v(-0.36, 0.33, -0.25), v(0.4, 0.32, 0.4), hoja, 97, 6)]);
}
const MALLAS: Record<string, () => THREE.BufferGeometry> = { acacia: mallaAcacia, ribera: mallaRibera, palmera: mallaPalmera, baobab: mallaBaobab, euforbia: mallaEuforbia, montano: mallaMontano, arbusto: mallaArbusto };

/**
 * Each species' silhouette for its far point, in the point's square (side = `lado` × its height, its foot at the bottom):
 * crown centre and radii, trunk half-width and where it starts under the crown; colour of leaves.
 */
const SILUETA: Record<string, { lado: number; copa: [number, number, number, number]; tronco: number; color: number }> = {
  acacia: { lado: 1.15, copa: [0.5, 0.22, 0.46, 0.1], tronco: 0.03, color: 0x5f6b2e },
  ribera: { lado: 1, copa: [0.5, 0.34, 0.42, 0.3], tronco: 0.05, color: 0x46622a },
  palmera: { lado: 1, copa: [0.56, 0.15, 0.3, 0.13], tronco: 0.018, color: 0x566f2c },
  baobab: { lado: 1, copa: [0.5, 0.16, 0.4, 0.13], tronco: 0.19, color: 0x62733a },
  euforbia: { lado: 1, copa: [0.5, 0.36, 0.27, 0.3], tronco: 0.04, color: 0x54703f },
  montano: { lado: 1, copa: [0.5, 0.42, 0.34, 0.38], tronco: 0.04, color: 0x38532a },
  arbusto: { lado: 1.6, copa: [0.5, 0.7, 0.44, 0.28], tronco: 0, color: 0x66713a },
};

export interface LuzSabana {
  /** The sky's light and the sun's, as the scene's lights give them (linear, already with their intensities). */
  readonly ambiente: THREE.Color;
  readonly sol: THREE.Color;
  readonly dir: THREE.Vector3;
}

/** The detailed tree gives way to the plain one over this many metres, m. */
const BANDA_DET = 18;
/** The detailed trees are set anew when she has moved this far, m; they are set this much past their radius. */
const PASO_DET = 8;
const MARGEN_DET = 12;
/** The far point gives way to the mesh over this many metres (fundido.ts: a pattern of pixels, neither ever shrinks or grows). */
const BANDA_LEJOS = 90;

export class ArbolesSabana {
  readonly root = new THREE.Group();
  private readonly cerca: THREE.InstancedMesh[] = [];
  /** The detailed ones: species × VARIANTES. */
  private readonly detalle: THREE.InstancedMesh[] = [];
  private readonly listas: number[][] = [];
  /** Within this the trees are the detailed meshes now, m (0: none). */
  private readonly uDet = { value: 0 };
  private readonly uT = { value: 0 };
  private readonly detMax: number;
  private ultimoDet = { x: Infinity, z: Infinity };
  /** The detailed meshes still to be made (none is drawn until all are). */
  private readonly pendientes: { readonly mesh: THREE.InstancedMesh; readonly especie: string; readonly variante: number }[] = [];
  get porHacer(): number {
    return this.pendientes.length;
  }
  private readonly puntos: THREE.Points;
  private readonly uCerca = { value: 420 };
  private readonly uCam = { value: new THREE.Vector2() };
  private readonly uVerdor = { value: 0.1 };
  /** Where the clouds' shadows fall (the ground's own uniform, once `nubes` hands it; until then, none). */
  private readonly uNube = { value: new THREE.Vector4(0, 0, 2, 0) };
  private readonly matPuntos: THREE.ShaderMaterial;
  private readonly mats: THREE.Material[] = [];
  private ultimo = { x: Infinity, z: Infinity };
  private verde = 0.1;

  /** `radio`: how far the trees are meshes, m; `cupo`: most meshes of one species at once. */
  constructor(
    private readonly a: Arboles,
    ruido: THREE.Texture,
    o: { readonly radio: number; readonly cupo: number; readonly detalle?: { readonly radio: number; readonly cupo: number } },
  ) {
    this.uCerca.value = o.radio;
    this.detMax = o.detalle?.radio ?? 0;
    const material = (det: boolean): THREE.Material => {
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
      mat.onBeforeCompile = (s) => {
        s.uniforms.uCerca = this.uCerca;
        s.uniforms.uCam = this.uCam;
        s.uniforms.uRuido = { value: ruido };
        s.uniforms.uNube = this.uNube;
        s.uniforms.uDet = this.uDet;
        s.uniforms.uT = this.uT;
        const banda = BANDA_DET.toFixed(1);
        s.vertexShader = s.vertexShader
          .replace(
            "#include <common>",
            `#include <common>\nuniform float uCerca;\nuniform float uDet;\nuniform float uT;\nuniform vec2 uCam;\nuniform sampler2D uRuido;\nattribute float aHoja;\n${det ? "attribute vec3 aCarta;\nvarying vec3 vCarta;\n" : ""}varying float vHoja;\nvarying float vVis;\nvarying float vLejos;\nvarying vec3 vSabP;\nvarying float vSabNube;\n${glslNube()}`,
          )
          .replace(
            "#include <begin_vertex>",
            det
              ? /* glsl */ `#include <begin_vertex>
          float sabD = distance(instanceMatrix[3].xz, uCam);
          // The wind: the whole crown sways (more the higher), and each leaf card trembles on its own.
          float fase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
          transformed.xz += vec2(0.011, 0.006) * position.y * position.y * (sin(uT * 0.9 + fase) + 0.4 * sin(uT * 2.3 + fase * 1.7));
          if (aHoja > 1.5) transformed += 0.0045 * vec3(sin(uT * 2.1 + aCarta.z * 61.0 + fase), sin(uT * 2.7 + aCarta.z * 37.0), cos(uT * 1.7 + aCarta.z * 47.0));
          // Past its radius it is the plain mesh's turn.
          transformed *= step(sabD, uDet);
          vVis = 1.0 - smoothstep(uDet - ${banda}, uDet, sabD);
          vLejos = 0.0;
          vCarta = aCarta;
          vHoja = aHoja;
          vSabP = (instanceMatrix * vec4(position, 1.0)).xyz;
          vSabNube = sabNube(instanceMatrix[3].xz);`
              : // Towards the edge of the near ring its far point takes its pixels, one by one, at its full size; and right by her
                // it is the detailed mesh's turn.
                `#include <begin_vertex>\nfloat sabD = distance(instanceMatrix[3].xz, uCam);\nvLejos = smoothstep(uCerca - ${BANDA_LEJOS.toFixed(1)}, uCerca, sabD);\ntransformed *= step(sabD, uCerca) * step(uDet - ${banda}, sabD);\nvVis = smoothstep(uDet - ${banda}, uDet, sabD);\nvHoja = aHoja;\nvSabP = (instanceMatrix * vec4(position, 1.0)).xyz;\nvSabNube = sabNube(instanceMatrix[3].xz);`,
          );
        s.fragmentShader = s.fragmentShader
          .replace("#include <common>", `#include <common>\nuniform sampler2D uRuido;\n${det ? "varying vec3 vCarta;\n" : ""}varying float vHoja;\nvarying float vVis;\nvarying float vLejos;\nvarying vec3 vSabP;\nvarying float vSabNube;\n${GLSL_TRAMA}`)
          // A leaf card is lit as its crown, whichever way the card itself faces.
          .replace("#include <normal_fragment_begin>", det ? "#include <normal_fragment_begin>\nif (vHoja > 1.5) normal = normalize(vNormal);" : "#include <normal_fragment_begin>")
          .replace(
          "#include <color_fragment>",
          /* glsl */ `#include <color_fragment>
          if (tramaDe(gl_FragCoord.xy) < vLejos) discard;
          // In the band where the detailed tree gives way to the plain one: each pixel is of one or of the other.
          if (vVis < 0.999 && ${det ? "1.0 - tramaDe(gl_FragCoord.xy) > vVis" : "tramaDe(gl_FragCoord.xy) >= vVis"}) discard;
          ${
            det
              ? /* glsl */ `if (vHoja > 1.5) {
            if (vCarta.z >= 0.0) {
              // A leaf card: cut to a ragged tuft of leaves, full in its middle and open to its edge.
              vec2 q = vCarta.xy * 2.0 - 1.0;
              float c1 = texture2D(uRuido, vCarta.xy * 0.23 + vCarta.z * vec2(7.31, 3.17)).r;
              float c2 = texture2D(uRuido, vCarta.xy * 0.71 + vCarta.z * vec2(1.93, 5.41)).g;
              float c3 = texture2D(uRuido, vCarta.xy * 2.3 + vCarta.z * vec2(4.73, 8.19)).b;
              if (c1 * 0.5 + c2 * 0.3 + c3 * 0.2 < 0.15 + 0.78 * dot(q, q)) discard;
              diffuseColor.rgb *= (0.72 + 0.5 * c2) * (0.8 + 0.4 * c3);
            }
            // Seen from underneath or from behind: in the crown's own shade.
            if (dot(normalize(vNormal), normalize(vViewPosition)) < 0.0) diffuseColor.rgb *= 0.62;
          } else `
              : ""
          }if (vHoja > 0.5) {
            // Foliage, not a smooth ball: dappled with light and shade, and ragged where the crown turns away (its edge).
            float n = texture2D(uRuido, vSabP.xz * 0.11 + vSabP.y * vec2(0.083, 0.057)).r;
            float n2 = texture2D(uRuido, vSabP.xy * 0.47 + vSabP.z * vec2(0.31, 0.23)).g;
            float borde = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
            if (n * 0.55 + n2 * 0.45 < borde * 1.3 - 0.52) discard;
            diffuseColor.rgb *= 0.5 + 0.62 * n + 0.42 * n2;
          } else {
            diffuseColor.rgb *= 0.78 + 0.44 * texture2D(uRuido, vec2(vSabP.x + vSabP.z, vSabP.y * 0.35) * 0.9).b;
            ${det ? "// Bark: finer furrows, running up it.\n            diffuseColor.rgb *= 0.8 + 0.4 * texture2D(uRuido, vec2((vSabP.x + vSabP.z) * 2.3, vSabP.y * 0.21)).g;" : ""}
          }
          // Under a cloud the whole tree is in its shade (one reading per tree, at its foot).
          diffuseColor.rgb *= 1.0 - vSabNube;`,
        );
      };
      mat.customProgramCacheKey = () => (det ? "sabana-arbol-detalle" : "sabana-arbol");
      this.mats.push(mat);
      return mat;
    };
    const sencillo = material(false);
    const fino = o.detalle ? material(true) : undefined;
    ESPECIES.forEach((e) => {
      const m = new THREE.InstancedMesh(MALLAS[e.id]!(), sencillo, o.cupo);
      m.count = 0;
      m.frustumCulled = false;
      m.name = `sabana-${e.id}`;
      this.cerca.push(m);
      this.root.add(m);
      if (!fino || !o.detalle) return;
      for (let k = 0; k < VARIANTES; k++) {
        // Its mesh is made later, one each frame after opening (`frame`): together they would hold the opening up.
        const d = new THREE.InstancedMesh(new THREE.BufferGeometry(), fino, o.detalle.cupo);
        d.visible = false;
        this.pendientes.push({ mesh: d, especie: e.id, variante: k });
        d.count = 0;
        d.frustumCulled = false;
        d.name = `sabana-${e.id}-detalle-${k}`;
        this.detalle.push(d);
        this.listas.push([]);
        this.root.add(d);
      }
    });

    // --- The far points: every tree, always; the shader hides the ones that are meshes now. ---
    const pos = new Float32Array(a.n * 3);
    const dat = new Float32Array(a.n * 3);
    for (let i = 0; i < a.n; i++) {
      pos[i * 3] = a.x[i]!;
      pos[i * 3 + 1] = a.y[i]!;
      pos[i * 3 + 2] = a.z[i]!;
      dat[i * 3] = a.alto[i]!;
      dat[i * 3 + 1] = a.especie[i]!;
      dat[i * 3 + 2] = a.tono[i]!;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aDato", new THREE.BufferAttribute(dat, 3));
    const n = ESPECIES.length;
    const sil = ESPECIES.map((e) => SILUETA[e.id]!);
    const f = (x: number): string => x.toFixed(3);
    this.matPuntos = new THREE.ShaderMaterial({
      fog: true,
      uniforms: {
        ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
        uCerca: this.uCerca,
        uCam: this.uCam,
        uVerdor: this.uVerdor,
        uEscala: { value: 800 },
        uAmbiente: { value: new THREE.Color(1, 1, 1) },
        uSol: { value: new THREE.Color(1, 1, 1) },
        uSolY: { value: 1 },
        uColor: { value: sil.map((s) => new THREE.Color(s.color)) },
        uRuido: { value: ruido },
        uNube: this.uNube,
      },
      vertexShader: /* glsl */ `
        attribute vec3 aDato;
        uniform float uCerca;
        uniform vec2 uCam;
        uniform float uEscala;
        uniform sampler2D uRuido;
        varying float vEspecie;
        varying float vTono;
        varying float vK;
        varying float vNube;
        ${glslNube()}
        #include <fog_pars_vertex>
        const float LADO[${n}] = float[${n}](${sil.map((s) => f(s.lado)).join(", ")});
        void main() {
          int e = int(aDato.y + 0.5);
          float lado = aDato.x * LADO[e];
          vEspecie = aDato.y;
          vTono = aDato.z;
          float k = smoothstep(uCerca - ${BANDA_LEJOS.toFixed(1)}, uCerca, distance(position.xz, uCam));
          vK = k;
          vNube = sabNube(position.xz);
          vec4 mvPosition = viewMatrix * vec4(position.x, position.y + lado * 0.5, position.z, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = lado * uEscala / max(1.0, -mvPosition.z);
          if (k <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor[${n}];
        uniform vec3 uAmbiente;
        uniform vec3 uSol;
        uniform float uSolY;
        uniform float uVerdor;
        varying float vEspecie;
        varying float vTono;
        varying float vK;
        varying float vNube;
        #include <common>
        #include <fog_pars_fragment>
        ${GLSL_TRAMA}
        const vec4 COPA[${n}] = vec4[${n}](${sil.map((s) => `vec4(${s.copa.map(f).join(", ")})`).join(", ")});
        const float TRONCO[${n}] = float[${n}](${sil.map((s) => f(s.tronco)).join(", ")});
        void main() {
          // (Every pixel its mesh does not have yet.)
          if (tramaDe(gl_FragCoord.xy) >= vK) discard;
          int e = int(vEspecie + 0.5);
          vec2 p = gl_PointCoord;
          vec4 c = COPA[e];
          vec2 q = (p - c.xy) / c.zw;
          float enCopa = 1.0 - dot(q, q);
          bool tronco = abs(p.x - 0.5) < TRONCO[e] && p.y > c.y;
          if (enCopa < 0.0 && !tronco) discard;
          vec3 hoja = uColor[e] * (0.82 + 0.36 * vTono);
          // The dry season yellows the leaves a little.
          hoja = mix(hoja * vec3(1.12, 1.0, 0.72), hoja, 0.45 + 0.55 * uVerdor);
          // Lit from above: the crown's top catches the sun, its underside is in shade.
          float luz = enCopa >= 0.0 ? 0.55 + 0.6 * clamp(-q.y * 0.6 + 0.4, 0.0, 1.0) : 0.5;
          vec3 base = enCopa >= 0.0 ? hoja : vec3(0.15, 0.12, 0.1);
          vec3 col = base * (uAmbiente + uSol * max(0.2, uSolY) * luz) * 0.3183 * (1.0 - vNube);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    this.puntos = new THREE.Points(g, this.matPuntos);
    this.puntos.frustumCulled = false;
    this.puntos.name = "sabana-arboles-lejos";
    // A point's size is in the drawing's own pixels: read from whoever draws it (its size changes with the device and the load).
    const tam = new THREE.Vector2();
    this.puntos.onBeforeRender = (renderer, _escena, camara) => {
      this.matPuntos.uniforms.uEscala!.value = (renderer.getDrawingBufferSize(tam).y / 2) * camara.projectionMatrix.elements[5]!;
    };
    this.root.add(this.puntos);
  }

  /** The clouds' shadows: the ground's own uniform value (sabana-terreno.ts `nubes` keeps it), shared. */
  nubes(u: THREE.Vector4): void {
    this.uNube.value = u;
  }

  estacion(verde: number): void {
    this.verde = verde;
    this.uVerdor.value = verde;
    this.ultimo = { x: Infinity, z: Infinity };
    this.ultimoDet = { x: Infinity, z: Infinity };
  }

  /** `t`: the scene's clock, s (the wind in the detailed trees). */
  frame(cam: THREE.Vector3, luz: LuzSabana, t = 0): void {
    this.uCam.value.set(cam.x, cam.z);
    this.uT.value = t;
    const p = this.pendientes.shift();
    if (p) {
      p.mesh.geometry = mallaDetalle(p.especie, p.variante);
      p.mesh.visible = true;
    } else if (this.detalle.length && Math.hypot(cam.x - this.ultimoDet.x, cam.z - this.ultimoDet.z) > PASO_DET) this.llenarDetalle(cam.x, cam.z);
    const u = this.matPuntos.uniforms;
    (u.uAmbiente!.value as THREE.Color).copy(luz.ambiente);
    (u.uSol!.value as THREE.Color).copy(luz.sol);
    u.uSolY!.value = luz.dir.y;
    if (Math.hypot(cam.x - this.ultimo.x, cam.z - this.ultimo.z) > 50) this.llenar(cam.x, cam.z);
  }

  /** Fills the near meshes with the trees about a point (a little more than the near radius: she moves before the next fill). */
  private llenar(cx: number, cz: number): void {
    this.ultimo = { x: cx, z: cz };
    const a = this.a;
    const r = this.uCerca.value + 55;
    const sub = SAB_MAP.subcelda;
    const cuenta = this.cerca.map(() => 0);
    for (let f = Math.max(0, Math.floor((cz - r + SAB_MAP.medio) / sub)); f <= Math.min(a.lado - 1, Math.floor((cz + r + SAB_MAP.medio) / sub)); f++)
      for (let c = Math.max(0, Math.floor((cx - r + SAB_MAP.medio) / sub)); c <= Math.min(a.lado - 1, Math.floor((cx + r + SAB_MAP.medio) / sub)); c++) {
        const k = f * a.lado + c;
        for (let i = a.inicio[k]!; i < a.inicio[k + 1]!; i++) {
          if (Math.hypot(a.x[i]! - cx, a.z[i]! - cz) > r) continue;
          const e = a.especie[i]!;
          const mesh = this.cerca[e]!;
          const n = cuenta[e]!;
          if (n >= mesh.instanceMatrix.count) continue;
          this.poner(mesh, n, i);
          cuenta[e] = n + 1;
        }
      }
    this.cerca.forEach((mesh, e) => {
      mesh.count = cuenta[e]!;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }

  private readonly tm = new THREE.Matrix4();
  private readonly tq = new THREE.Quaternion();
  private readonly te = new THREE.Euler();
  private readonly ts = new THREE.Vector3();
  private readonly tp = new THREE.Vector3();
  private readonly tc = new THREE.Color();
  /** Tree `i` as instance `n` of a mesh (the plain one or the detailed: the same place, size and tint). */
  private poner(mesh: THREE.InstancedMesh, n: number, i: number): void {
    const a = this.a;
    const t = a.tono[i]!;
    // Each its own: a little wider or narrower, leaning a little.
    this.tq.setFromEuler(this.te.set((t - 0.5) * 0.12, a.giro[i]!, (h01(i, 3, 31) - 0.5) * 0.12, "YXZ"));
    this.ts.set(a.alto[i]! * (0.85 + 0.3 * h01(i, 1, 31)), a.alto[i]!, a.alto[i]! * (0.85 + 0.3 * h01(i, 2, 31)));
    mesh.setMatrixAt(n, this.tm.compose(this.tp.set(a.x[i]!, a.y[i]! - 0.15, a.z[i]!), this.tq, this.ts));
    // The dry season yellows the leaves a little.
    const k = 0.82 + 0.36 * t;
    const seca = 0.55 * (1 - this.verde);
    mesh.setColorAt(n, this.tc.setRGB(k * (1 + 0.12 * seca), k, k * (1 - 0.28 * seca)));
  }

  /**
   * The detailed trees about a point. If one species has more by her than its meshes hold (the thick of a wood), the
   * detail draws in to the nearest ones of all species: beyond, they are the plain meshes, never missing.
   */
  private llenarDetalle(cx: number, cz: number): void {
    this.ultimoDet = { x: cx, z: cz };
    const a = this.a;
    const r = this.detMax + MARGEN_DET;
    const sub = SAB_MAP.subcelda;
    for (const l of this.listas) l.length = 0;
    for (let f = Math.max(0, Math.floor((cz - r + SAB_MAP.medio) / sub)); f <= Math.min(a.lado - 1, Math.floor((cz + r + SAB_MAP.medio) / sub)); f++)
      for (let c = Math.max(0, Math.floor((cx - r + SAB_MAP.medio) / sub)); c <= Math.min(a.lado - 1, Math.floor((cx + r + SAB_MAP.medio) / sub)); c++) {
        const k = f * a.lado + c;
        for (let i = a.inicio[k]!; i < a.inicio[k + 1]!; i++) if (Math.hypot(a.x[i]! - cx, a.z[i]! - cz) <= r) this.listas[a.especie[i]! * VARIANTES + (h01(i, 5, 31) < 0.5 ? 0 : 1)]!.push(i);
      }
    const d = (i: number): number => Math.hypot(a.x[i]! - cx, a.z[i]! - cz);
    let det = this.detMax;
    this.detalle.forEach((mesh, k) => {
      const l = this.listas[k]!;
      const cupo = mesh.instanceMatrix.count;
      if (l.length > cupo) {
        l.sort((p, q) => d(p) - d(q));
        det = Math.min(det, d(l[cupo]!) - MARGEN_DET);
        l.length = cupo;
      }
      l.forEach((i, n) => this.poner(mesh, n, i));
      mesh.count = l.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
    this.uDet.value = Math.max(0, det);
  }

  /** How many trees are detailed meshes now, and within what radius, m (the live checks). */
  get enDetalle(): { readonly n: number; readonly radio: number; readonly triangulos: number } {
    return { n: this.detalle.reduce((t, m) => t + m.count, 0), radio: this.uDet.value, triangulos: this.detalle.reduce((t, m) => t + (m.count * (m.geometry.getAttribute("position")?.count ?? 0)) / 3, 0) };
  }

  /** How many trees are meshes now (the live checks). */
  get enMalla(): number {
    return this.cerca.reduce((t, m) => t + m.count, 0);
  }

  dispose(): void {
    for (const m of this.cerca) m.geometry.dispose();
    for (const m of this.detalle) m.geometry.dispose();
    for (const m of this.mats) m.dispose();
    this.puntos.geometry.dispose();
    this.matPuntos.dispose();
  }
}

/** Each species' crown: its radius over the tree's height, and how dark its shade (0 … 1). */
const COPA_SOMBRA: Record<string, readonly [number, number]> = { acacia: [0.4, 0.5], ribera: [0.36, 0.62], palmera: [0.26, 0.35], baobab: [0.3, 0.4], euforbia: [0.24, 0.4], montano: [0.27, 0.6], arbusto: [0.62, 0.45] };

/**
 * THE TREES' SHADE on the ground: one soft dark spot under each crown, kept in a texture over the whole map (the ground
 * and the grass read it, moved away from the sun: sabana-terreno.ts `sabSombra`). Without it the trees float.
 */
export function sombrasSabana(a: Arboles): THREE.DataTexture {
  const N = SOMBRA_N;
  const d = new Uint8Array(N * N);
  const px = (2 * SAB_MAP.medio) / (N - 1);
  for (let i = 0; i < a.n; i++) {
    const [kr, fuerza] = COPA_SOMBRA[ESPECIES[a.especie[i]!]!.id]!;
    const r = Math.max(px * 1.1, kr * a.alto[i]!);
    const cx = (a.x[i]! + SAB_MAP.medio) / px;
    const cz = (a.z[i]! + SAB_MAP.medio) / px;
    const rt = r / px;
    for (let v = Math.max(0, Math.floor(cz - rt)); v <= Math.min(N - 1, Math.ceil(cz + rt)); v++)
      for (let u = Math.max(0, Math.floor(cx - rt)); u <= Math.min(N - 1, Math.ceil(cx + rt)); u++) {
        const q = Math.hypot(u - cx, v - cz) / rt;
        if (q >= 1) continue;
        // A small crown covers less than a texel: fainter, not smaller.
        const k = fuerza * (1 - q * q) * Math.min(1, (kr * a.alto[i]!) / (px * 1.1)) * 255;
        const j = v * N + u;
        d[j] = Math.min(235, d[j]! + k * (1 - d[j]! / 255));
      }
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RedFormat, THREE.UnsignedByteType);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/** The grass about the camera. `matas`: how many tufts in its square of `lado` m. */
export class HierbaSabana {
  readonly mesh: THREE.Mesh;
  private readonly mat: THREE.ShaderMaterial;

  constructor(h: Horneado, t: TexturasSabana, comunes: Record<string, THREE.IUniform>, o: { readonly matas: number; readonly lado: number }) {
    // One tuft: six blades fanned out, each a thin triangle, unit high.
    const HOJAS = 6;
    const pos: number[] = [];
    for (let k = 0; k < HOJAS; k++) {
      const a = (k / HOJAS) * Math.PI * 2 + 0.4 * h01(k, 1, 41);
      const r = 0.05 + 0.16 * h01(k, 2, 41);
      const bx = Math.cos(a) * r;
      const bz = Math.sin(a) * r;
      const w = 0.035;
      const alto = 0.6 + 0.4 * h01(k, 3, 41);
      // Leaning outwards at its tip.
      pos.push(bx - Math.sin(a) * w, 0, bz + Math.cos(a) * w, bx + Math.sin(a) * w, 0, bz - Math.cos(a) * w, bx * 2.6, alto, bz * 2.6);
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const sem = new Float32Array(o.matas * 4);
    for (let i = 0; i < o.matas; i++) {
      sem[i * 4] = h01(i, 1, 43) * o.lado;
      sem[i * 4 + 1] = h01(i, 2, 43) * o.lado;
      sem[i * 4 + 2] = h01(i, 3, 43) * Math.PI * 2;
      sem[i * 4 + 3] = 0.45 + 0.75 * h01(i, 4, 43) ** 1.6;
    }
    g.setAttribute("aSem", new THREE.InstancedBufferAttribute(sem, 4));
    g.instanceCount = o.matas;
    const propios = uniformesSuelo(t);
    // The season and the colours are the terrain's own (the same objects: they change together).
    for (const k of Object.keys(propios)) propios[k] = comunes[k] ?? propios[k]!;
    this.mat = new THREE.ShaderMaterial({
      fog: true,
      side: THREE.DoubleSide,
      uniforms: {
        ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
        ...propios,
        uCam: { value: new THREE.Vector2() },
        uT: { value: 0 },
        uAmbiente: { value: new THREE.Color(1, 1, 1) },
        uSol: { value: new THREE.Color(1, 1, 1) },
        uSolY: { value: 1 },
      },
      vertexShader: /* glsl */ `
        ${glslAltura(h)}
        ${glslSuelo(h)}
        attribute vec4 aSem;
        uniform vec2 uCam;
        uniform float uT;
        varying vec3 vColor;
        #include <fog_pars_vertex>
        const float LADO = ${o.lado.toFixed(1)};
        void main() {
          vec2 rel = mod(aSem.xy - uCam + LADO * 0.5, LADO) - LADO * 0.5;
          vec2 w = uCam + rel;
          float d = length(rel);
          vec4 m = sabMascaras(w);
          vec3 n = sabNormal(w);
          // Where there is grass: not on bare ground, rock or steep ground; thinning out to the square's edge.
          float k = (1.0 - smoothstep(LADO * 0.3, LADO * 0.48, d)) * (1.0 - smoothstep(0.3, 0.6, m.b)) * (1.0 - smoothstep(0.35, 0.65, m.a)) * smoothstep(0.78, 0.9, n.y);
          // Nor through a termite mound or a fallen trunk.
          k *= smoothstep(0.95, 1.3, sabSuelto(w));
          // Its zone: a grazed lawn, middling pasture, or a long-grass stand (taller after the rains), broader too.
          vec2 zona = sabZona(w, m);
          float larga = mix(${HIERBA.largaSeca.toFixed(2)}, ${HIERBA.larga.toFixed(2)}, uVerdor) - 1.0;
          float alto = aSem.w * (0.75 + 0.7 * m.r) * (1.0 - ${(1 - HIERBA.corta).toFixed(2)} * zona.x + larga * zona.y) * k;
          float cs = cos(aSem.z);
          float sn = sin(aSem.z);
          vec3 l = vec3(position.x * cs - position.z * sn, position.y, position.x * sn + position.z * cs);
          l.xz *= 1.0 + 0.55 * zona.y;
          vec3 p = vec3(w.x + l.x, sabAltura(w) + l.y * alto, w.y + l.z);
          // The wind: the tips sway.
          float viento = sin(uT * 1.6 + w.x * 0.21 + w.y * 0.17) * 0.5 + sin(uT * 2.9 + w.x * 0.53) * 0.25;
          p.xz += vec2(0.09, 0.05) * viento * position.y * position.y * alto;
          vec4 r2 = texture2D(uRuido, w / 277.0 + 0.37);
          vec4 r3 = texture2D(uRuido, w / 2311.0 + 0.11);
          vec3 punta = sabHierba(w, m, r2, r3) * (0.95 + 0.3 * fract(aSem.z * 7.3));
          vColor = mix(punta * 0.5, punta * 1.12, position.y) * (1.0 - sabSombra(w)) * (1.0 - sabNube(w));
          vec4 mvPosition = viewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          if (k < 0.03) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uAmbiente;
        uniform vec3 uSol;
        uniform float uSolY;
        varying vec3 vColor;
        #include <common>
        #include <fog_pars_fragment>
        void main() {
          gl_FragColor = vec4(vColor * (uAmbiente + uSol * max(0.15, uSolY) * 0.85) * 0.3183, 1.0);
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.name = "sabana-hierba";
  }

  frame(cam: THREE.Vector3, t: number, luz: LuzSabana): void {
    const u = this.mat.uniforms;
    (u.uCam!.value as THREE.Vector2).set(cam.x, cam.z);
    u.uT!.value = t;
    (u.uAmbiente!.value as THREE.Color).copy(luz.ambiente);
    (u.uSol!.value as THREE.Color).copy(luz.sol);
    u.uSolY!.value = luz.dir.y;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}
