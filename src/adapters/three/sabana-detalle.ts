import * as THREE from "three";
import type { Hidro } from "@modules/sabana/domain/hidro";
import { KOPJES } from "@modules/sabana/domain/relieve";
import { CASCADA_ESPUMA_M } from "./sabana-agua";

/**
 * EL DETALLE DE LA SABANA NUEVA (tanda 2): los bloques de granito de los kopjes, los carrizos de las orillas y la bruma
 * al pie de la cascada. Todo en mallas instanciadas (un dibujo por forma), sembrado siempre igual. Es adorno: no se pisa
 * ni estorba (los bloques van medio enterrados en el cerro que ya hace el relieve, relieve.ts `enKopje`).
 */

/** A cheap hash, 0 … 1. */
const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** A boulder: a ball pushed in and out by its own noise, with flat faces. */
function bloque(semilla: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    // The same push for the copies of a corner that its faces share: no cracks.
    const k = 0.78 + 0.34 * h01(Math.round(x * 97) + semilla * 13, Math.round(y * 89) + Math.round(z * 83) * 7);
    p.setXYZ(i, x * k, y * k * 0.82, z * k);
    // Lighter where the sun and the rain wash it, darker below.
    const t = 0.72 + 0.28 * Math.max(0, y);
    col[i * 3] = t;
    col[i * 3 + 1] = t;
    col[i * 3 + 2] = t;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * The kopjes' granite: big rounded blocks piled at the top of each, smaller ones down its flanks and loose at its foot
 * (Wikipedia: Kopje / Inselberg; the Serengeti's are of weathered granite, grey with a pink cast).
 */
export function rocasSabana(suelo: (x: number, z: number) => number): THREE.Group {
  const root = new THREE.Group();
  root.name = "sabana-rocas";
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const FORMAS = 3;
  const puestos: { m: THREE.Matrix4; c: THREE.Color }[][] = Array.from({ length: FORMAS }, () => []);
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  KOPJES.forEach((k, ki) => {
    const n = Math.round(34 + k.r * 0.7);
    for (let i = 0; i < n; i++) {
      const u = h01(i, ki * 7 + 1);
      const v = h01(i * 3 + 2, ki * 5 + 3);
      // Two in three on the hill, the bigger the higher; the rest loose round its foot.
      const suelta = i % 3 === 2;
      const d = suelta ? k.r * (0.85 + 0.6 * u) : k.r * 0.8 * Math.sqrt(u);
      const a = v * Math.PI * 2;
      const x = k.x + Math.cos(a) * d;
      const z = k.z + Math.sin(a) * d;
      const alto = 1 - Math.min(1, d / k.r);
      const s = suelta ? 0.5 + 1.6 * h01(i, ki + 40) : 1.6 + (2.2 + 5.5 * alto) * h01(i + 9, ki + 20);
      e.set((h01(i, ki + 60) - 0.5) * 0.7, h01(i, ki + 61) * Math.PI * 2, (h01(i, ki + 62) - 0.5) * 0.7);
      q.setFromEuler(e);
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, suelo(x, z) + s * (suelta ? 0.15 : 0.22), z), q, new THREE.Vector3(s * (0.85 + 0.5 * h01(i, ki + 70)), s * (0.7 + 0.45 * h01(i, ki + 71)), s * (0.85 + 0.5 * h01(i, ki + 72))));
      const t = 0.85 + 0.25 * h01(i, ki + 80);
      puestos[(i + ki) % FORMAS]!.push({ m, c: new THREE.Color(0.6 * t, 0.53 * t, 0.47 * t) });
    }
  });
  puestos.forEach((ps, f) => {
    const mesh = new THREE.InstancedMesh(bloque(f + 1), mat, ps.length);
    ps.forEach((p, i) => {
      mesh.setMatrixAt(i, p.m);
      mesh.setColorAt(i, p.c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    // They are spread over the whole map: never culled as one.
    mesh.frustumCulled = false;
    root.add(mesh);
  });
  return root;
}

/** A clump of reeds: blades leaning out from one foot, 1 m tall (the instance gives it its height). */
function mata(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const N = 6;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + 0.4 * h01(i, 3);
    const inc = 0.1 + 0.22 * h01(i, 5);
    const alto = 0.7 + 0.3 * h01(i, 7);
    const w = 0.035;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    // A blade: a thin triangle from two points at the foot to its tip, leaning outwards.
    const pie = 0.06 * (i % 3);
    pos.push(dx * pie - dz * w, 0, dz * pie + dx * w, dx * pie + dz * w, 0, dz * pie - dx * w, dx * (pie + inc), alto, dz * (pie + inc));
    col.push(0.55, 0.6, 0.4, 0.55, 0.6, 0.4, 1, 1, 0.8);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * The reeds of the shores: stands of papyrus and bulrush in the marshes' shallows and, here and there, on the lake's
 * shore (Wikipedia: Cyperus papyrus, 4–5 m tall in East Africa's swamps; Typha, 1.5–3 m; drawn 3–5 m, as they are).
 * One instanced mesh per water body, so that those out of sight are not drawn.
 */
export class CarrizosSabana {
  readonly root = new THREE.Group();
  private readonly mat: THREE.MeshLambertMaterial;
  private readonly uT = { value: 0 };
  private readonly seco = new THREE.Color(0x9a9152);
  private readonly verde = new THREE.Color(0x5f7a34);

  constructor(H: Hidro, suelo: (x: number, z: number) => number, o: { readonly paso: number }) {
    this.root.name = "sabana-carrizos";
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.mat.onBeforeCompile = (s) => {
      s.uniforms.uT = this.uT;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uT;")
        // The wind: the tips sway, each clump in its own time.
        .replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fase = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.17;\ntransformed.x += sin(uT * 1.3 + fase) * 0.07 * position.y * position.y;\ntransformed.z += cos(uT * 0.9 + fase * 1.7) * 0.05 * position.y * position.y;\n#endif");
    };
    const geo = mata();
    const q = new THREE.Quaternion();
    const arriba = new THREE.Vector3(0, 1, 0);
    for (const c of H.cuerpos) {
      if (c.tipo === "charca") continue;
      const lago = c.tipo === "lago";
      // How far into the water they grow, and how far up the bank, m.
      const dentro = lago ? 9 : 34;
      const ms: THREE.Matrix4[] = [];
      let x0 = Infinity;
      let x1 = -Infinity;
      let z0 = Infinity;
      let z1 = -Infinity;
      for (const [x, z, r] of c.circulos) {
        x0 = Math.min(x0, x - r - 40);
        x1 = Math.max(x1, x + r + 40);
        z0 = Math.min(z0, z - r - 40);
        z1 = Math.max(z1, z + r + 40);
      }
      for (let z = z0; z <= z1; z += o.paso)
        for (let x = x0; x <= x1; x += o.paso) {
          const jx = x + (h01(x, z) - 0.5) * o.paso;
          const jz = z + (h01(z, x + 9) - 0.5) * o.paso;
          // First by its plain circles (cheap): far inside the water or far from it there is no shore to look for.
          let crudo = Infinity;
          for (const [cx, cz, r] of c.circulos) crudo = Math.min(crudo, Math.hypot(jx - cx, jz - cz) - r);
          if (crudo > 70 || crudo < -dentro - 70) continue;
          const sd = H.sdf(c, jx, jz);
          if (sd > 2.5 || sd < -dentro) continue;
          // In stands, with open water and bare shore between them (broad patches, by a smooth wave of two turns).
          const mancha = Math.sin(jx * 0.021 + 1.3) * Math.cos(jz * 0.017 - 0.6) + 0.5 * Math.sin((jx + jz) * 0.043);
          if (mancha < (lago ? 0.55 : -0.1)) continue;
          const s = suelo(jx, jz);
          const alto = 3 + 2.2 * h01(jx * 0.7, jz * 1.3);
          q.setFromAxisAngle(arriba, h01(jx, jz + 5) * Math.PI * 2);
          ms.push(new THREE.Matrix4().compose(new THREE.Vector3(jx, s - 0.1, jz), q, new THREE.Vector3(alto * 0.9, alto, alto * 0.9)));
        }
      if (!ms.length) continue;
      const mesh = new THREE.InstancedMesh(geo, this.mat, ms.length);
      ms.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.name = `carrizos-${c.id}`;
      this.root.add(mesh);
    }
  }

  /** How many clumps there are (the live checks). */
  get matas(): number {
    return this.root.children.reduce((n, m) => n + (m as THREE.InstancedMesh).count, 0);
  }

  /** 0 the dry season's straw … 1 the green of the rains. */
  estacion(verde: number): void {
    this.mat.color.copy(this.seco).lerp(this.verde, 0.35 + 0.65 * verde);
  }

  frame(t: number): void {
    this.uT.value = t;
  }
}

/** The mist at the waterfall's foot: soft puffs rising and thinning, where its foam is (sabana-agua.ts). */
export class BrumaCascada {
  readonly puntos: THREE.Points;
  private readonly mat: THREE.ShaderMaterial;

  constructor(poza: readonly [number, number], y: number) {
    const N = 26;
    const pos = new Float32Array(N * 3);
    const fase = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = h01(i, 1) * Math.PI * 2;
      const d = Math.sqrt(h01(i, 2)) * CASCADA_ESPUMA_M * 0.7;
      pos[i * 3] = poza[0] + Math.cos(a) * d;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = poza[1] + Math.sin(a) * d;
      fase[i] = h01(i, 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aFase", new THREE.BufferAttribute(fase, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(poza[0], y + 10, poza[1]), 60);
    this.mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: { value: 0 }, uLuz: { value: 1 }, uEscala: { value: 600 } },
      vertexShader: /* glsl */ `
        attribute float aFase;
        uniform float uT;
        uniform float uEscala;
        varying float vVida;
        void main() {
          // Each puff rises some 16 m in 7 s, growing, then starts again.
          float v = fract(uT / 7.0 + aFase);
          vVida = v;
          vec3 p = position + vec3(sin(aFase * 40.0 + uT * 0.3) * 2.0 * v, 1.0 + 16.0 * v, cos(aFase * 31.0) * 2.0 * v);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uEscala * (5.0 + 9.0 * v) / max(1.0, -mv.z);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uLuz;
        varying float vVida;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = smoothstep(1.0, 0.0, d);
          gl_FragColor = vec4(vec3(0.93, 0.95, 0.96) * uLuz, a * a * 0.2 * sin(vVida * 3.14159));
          #include <colorspace_fragment>
        }`,
    });
    this.puntos = new THREE.Points(g, this.mat);
    this.puntos.name = "sabana-bruma";
    this.puntos.renderOrder = 3;
    this.puntos.onBeforeRender = (r) => {
      // A point's size in pixels for its size in metres: by the drawing buffer's height and the camera's field.
      this.mat.uniforms.uEscala!.value = r.getDrawingBufferSize(new THREE.Vector2()).y * 0.8;
    };
  }

  frame(t: number, luz: number): void {
    this.mat.uniforms.uT!.value = t;
    this.mat.uniforms.uLuz!.value = 0.08 + 0.92 * luz;
  }
}
