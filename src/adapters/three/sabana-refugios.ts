import * as THREE from "three";
import { CUEVA, type Cueva, type Madriguera } from "@modules/sabana/domain/refugios";

/**
 * LOS REFUGIOS DE LA FAUNA, DIBUJADOS (modules/sabana/domain/refugios.ts): las madrigueras de licaones y facóqueros
 * (la tierra sacada en herradura alrededor de la boca, y la boca a oscuras) y lo oscuro de la cueva de la leoparda
 * (su roca la dibujan y la pisan las rocas: sabana-detalle.ts `rocasSabana`).
 */
const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const suave = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * A burrow, its heap of radius 1 and 1 tall, its mouth towards +x: a low mound of the earth thrown out, and in its
 * face the hole, an arch that goes in and down into the dark (the corners of the mound's own skin within the arch,
 * drawn in towards its middle: what joins them to the arch's rim are the hole's walls).
 */
function madriguera(): THREE.BufferGeometry {
  const LADOS = 24;
  const ANILLOS = 6;
  /** Within the arch: this far round from the mouth's line (sides), and from its sill this far up the mound (rings). */
  const BOCA = { lado: 1.5, alto: 2.5 };
  type P = readonly [number, number, number, number];
  const punto = (k: number, i: number): P => {
    const j = ((i % LADOS) + LADOS) % LADOS;
    // From the mouth's line round, in sides (0 at the mouth).
    const tras = Math.min(j, LADOS - j);
    const a = (j / LADOS) * Math.PI * 2;
    const t = k / (ANILLOS - 1);
    // A heap, not a dome: broad at its foot, lumpy; its rim buried (it lies on slopes).
    const r = k === ANILLOS - 1 ? 0 : Math.cos((t * Math.PI) / 2) ** 0.75 * (0.9 + 0.2 * h01(j, k + 5));
    const enBoca = tras <= BOCA.lado + 1;
    // (Its rim is buried, but not before the hole: there it is the sill, on the ground.)
    const y = k === 0 ? (enBoca ? 0.03 : -0.3) : Math.sin((t * Math.PI) / 2) ** 1.15 * (0.88 + 0.24 * h01(j + 3, k));
    // Pale and dry above, damp at its foot.
    const tono = 0.8 + 0.22 * t;
    if (tras > BOCA.lado || k === 0 || k > BOCA.alto) return [Math.cos(a) * r, y, Math.sin(a) * r, k === 0 && enBoca ? 0.6 : tono];
    // The hole: in and down, into the dark.
    const m = 0.8;
    return [Math.cos(a) * r * (1 - m) - 0.1 * m, Math.max(0.04, y * (1 - m) - 0.1), Math.sin(a) * r * (1 - m), 0.025];
  };
  const pos: number[] = [];
  const col: number[] = [];
  for (let k = 0; k + 1 < ANILLOS; k++)
    for (let i = 0; i < LADOS; i++)
      for (const [x, y, z, t] of [punto(k, i), punto(k + 1, i), punto(k, i + 1), punto(k, i + 1), punto(k + 1, i), punto(k + 1, i + 1)]) {
        pos.push(x, y, z);
        col.push(t, t, t);
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(col), 3));
  g.computeVertexNormals();
  return g;
}

/** The dark inside the cave: its floor, its sides, its back and its roof, paler at the mouth and black within. */
function oscuro(c: Cueva, suelo: (x: number, z: number) => number): THREE.BufferGeometry {
  const fx = Math.cos(c.giro);
  const fz = Math.sin(c.giro);
  const medio = CUEVA.ancho / 2 + 0.5;
  const boca = 1.4;
  // (Its back, just before the block that closes it: no rock in the sun shows within.)
  const fondo = boca - CUEVA.hondo;
  const techo = suelo(c.x, c.z) + CUEVA.alto + 0.6;
  type P = readonly [number, number, number, number];
  /** A corner: along the mouth, outwards, and on the floor or at the roof. */
  const p = (lado: number, fuera: number, arriba: boolean): P => {
    const x = c.x - fz * lado + fx * fuera;
    const z = c.z + fx * lado + fz * fuera;
    const enBoca = fuera === boca;
    return [x, arriba ? techo : suelo(x, z) + 0.07, z, enBoca ? (arriba ? 0.05 : 0.1) : 0.008];
  };
  const pos: number[] = [];
  const col: number[] = [];
  const cuadro = (a: P, b: P, d: P, e: P): void => {
    for (const [x, y, z, t] of [a, b, d, a, d, e]) {
      pos.push(x, y, z);
      // The bare earth's own cast, in the dark.
      col.push(t, t * 0.66, t * 0.45);
    }
  };
  cuadro(p(-medio, boca, false), p(medio, boca, false), p(medio, fondo, false), p(-medio, fondo, false));
  cuadro(p(-medio, boca, true), p(medio, boca, true), p(medio, fondo, true), p(-medio, fondo, true));
  cuadro(p(-medio, boca, false), p(-medio, fondo, false), p(-medio, fondo, true), p(-medio, boca, true));
  cuadro(p(medio, boca, false), p(medio, fondo, false), p(medio, fondo, true), p(medio, boca, true));
  cuadro(p(-medio, fondo, false), p(medio, fondo, false), p(medio, fondo, true), p(-medio, fondo, true));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(col), 3));
  return g;
}

/**
 * The burrows, each lying on its slope with its mouth where it opens, the colour of the soil it was dug from; and the
 * cave's dark. `tierra`: the ground's two bare colours.
 */
export function refugiosSabana(ms: readonly Madriguera[], cueva: Cueva, suelo: (x: number, z: number) => number, tierra: readonly [number, number]): THREE.Group {
  const root = new THREE.Group();
  root.name = "sabana-refugios";
  if (ms.length) {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
    const mesh = new THREE.InstancedMesh(madriguera(), mat, ms.length);
    mesh.name = "madrigueras";
    const tierra1 = new THREE.Color(tierra[0]);
    const tierra2 = new THREE.Color(tierra[1]);
    const giro = new THREE.Quaternion();
    const cuesta = new THREE.Quaternion();
    const Y = new THREE.Vector3(0, 1, 0);
    const n = new THREE.Vector3();
    ms.forEach((m, i) => {
      // Lying on its slope (the ground's normal there, across its whole heap).
      n.set(suelo(m.x - m.radio, m.z) - suelo(m.x + m.radio, m.z), 2 * m.radio, suelo(m.x, m.z - m.radio) - suelo(m.x, m.z + m.radio)).normalize();
      cuesta.setFromUnitVectors(Y, n);
      // Its own +x towards where its mouth opens (a turn about the vertical takes +x to (cos, −sin)).
      giro.setFromAxisAngle(Y, -m.giro).premultiply(cuesta);
      mesh.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(m.x, suelo(m.x, m.z), m.z), giro, new THREE.Vector3(m.radio, m.alto, m.radio)));
      mesh.setColorAt(i, tierra1.clone().lerp(tierra2, Math.min(1, Math.max(0, (m.tono - 0.9) / 0.2))));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    // Kilometres apart: never culled as one.
    mesh.frustumCulled = false;
    root.add(mesh);
  }
  const dentro = new THREE.Mesh(oscuro(cueva, suelo), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  dentro.name = "cueva-oscuro";
  root.add(dentro);
  return root;
}
