import * as THREE from "three";
import type { Hidro } from "@modules/sabana/domain/hidro";
import type { Rocas } from "@modules/sabana/domain/rocas";
import { AGUJA, TRONCO_CAIDO, perfilTermitero, type Sueltos } from "@modules/sabana/domain/sueltos";
import { CASCADA_ESPUMA_M } from "./sabana-agua";

/**
 * EL DETALLE DE LA SABANA NUEVA (tanda 2): los bloques de granito de los kopjes, los carrizos de las orillas y la bruma
 * al pie de la cascada. Todo en mallas instanciadas (un dibujo por forma), sembrado siempre igual. Los carrizos y la bruma son
 * adorno; las rocas se pisan (dónde está cada una lo dice modules/sabana/domain/rocas.ts).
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
 * The loose rocks (modules/sabana/domain/rocas.ts): the kopjes' granite, grey with a pink cast, and the cliffs' own
 * brown rock fallen at their feet. One drawing per shape; what is drawn is what is stepped on.
 */
export function rocasSabana(r: Rocas): THREE.Group {
  const root = new THREE.Group();
  root.name = "sabana-rocas";
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const FORMAS = 3;
  const puestos: { m: THREE.Matrix4; c: THREE.Color }[][] = Array.from({ length: FORMAS }, () => []);
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  r.lista.forEach((b, i) => {
    e.set(b.rx, b.ry, b.rz);
    q.setFromEuler(e);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(b.x, r.y[i]!, b.z), q, new THREE.Vector3(b.s * b.ex, b.s * b.ey, b.s * b.ez));
    const c = b.de === "kopje" ? new THREE.Color(0.6 * b.tono, 0.53 * b.tono, 0.47 * b.tono) : new THREE.Color(0.52 * b.tono, 0.43 * b.tono, 0.35 * b.tono);
    puestos[b.forma % FORMAS]!.push({ m, c });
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

/** A flat-faced shape from its triangles' corners (each with its own shade, 0 … 1 and over). */
function deCaras(caras: readonly (readonly [number, number, number, number])[]): THREE.BufferGeometry {
  const pos = new Float32Array(caras.length * 3);
  const col = new Float32Array(caras.length * 3);
  caras.forEach(([x, y, z, t], i) => {
    pos.set([x, y, z], i * 3);
    col.set([t, t, t], i * 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * A termite mound, its base of radius 1 and 1 tall: the cone and the spire that are stepped on (domain/sueltos.ts
 * `perfilTermitero`), never wider than them, lumpy, its spire leaning a little.
 */
function monticulo(semilla: number): THREE.BufferGeometry {
  const LADOS = 8;
  // Its rings, from its foot up: how far out (a share of its radius) and how high (a share of its height). The skirt
  // ends at the spire's foot; the spire's side stands straight up to its shoulder (a step: sueltos.ts), then rounds off.
  const qs = [1, 1, 0.68, AGUJA.radio, AGUJA.radio * 0.97, AGUJA.radio * 0.8, AGUJA.radio * 0.45];
  // Its foot goes well into the ground: on the steepest slope it stands on (0,22) its downhill rim is still buried.
  const ys = [-0.17, 0, perfilTermitero(0.68), AGUJA.desde, perfilTermitero(AGUJA.radio * 0.97), perfilTermitero(AGUJA.radio * 0.8), perfilTermitero(AGUJA.radio * 0.45)];
  type P = readonly [number, number, number, number];
  const punto = (k: number, i: number): P => {
    const q = qs[k]!;
    const a = ((i % LADOS) / LADOS) * Math.PI * 2 + Math.max(0, k - 1) * 0.3;
    // Buttresses: every other side stands out, the ones between are washed in (more so low down).
    const r = q * (i % 2 ? 0.98 : Math.min(0.9, 0.56 + 0.1 * Math.max(1, k))) * (0.86 + 0.14 * h01((i % LADOS) + semilla * 7, k < 2 ? 1 : k * 3 + 1));
    const y = ys[k]!;
    // Washed pale by the rain above, darker and damp at its foot.
    return [Math.cos(a) * r, y, Math.sin(a) * r, 0.74 + 0.32 * Math.max(0, y)];
  };
  const caras: P[] = [];
  for (let k = 0; k + 1 < qs.length; k++)
    for (let i = 0; i < LADOS; i++) caras.push(punto(k, i), punto(k + 1, i), punto(k, i + 1), punto(k, i + 1), punto(k + 1, i), punto(k + 1, i + 1));
  const cima: P = [0, 1, 0, 1.06];
  for (let i = 0; i < LADOS; i++) caras.push(punto(qs.length - 1, i), cima, punto(qs.length - 1, i + 1));
  return deCaras(caras);
}

/**
 * A fallen trunk, 1 long (along x) and of radius 1 at its thick end: tapering as it is stepped on (TRONCO_CAIDO.anillos),
 * lying on its underside, its two ends pale from the break; `rama`: with the stump of a bough.
 */
function leno(rama: boolean): THREE.BufferGeometry {
  const LADOS = 9;
  type P = readonly [number, number, number, number];
  // Its rings, from the foot (flaring to its roots) to the thin end: where along it and how thick.
  const anillos = TRONCO_CAIDO.anillos;
  const punto = (k: number, i: number): P => {
    const [x, r] = anillos[k]!;
    const a = ((i % LADOS) / LADOS) * Math.PI * 2;
    // Bark in strips, some fallen off; darker below, where it lies damp. Each ring's underside on the same line.
    return [x, Math.sin(a) * r - (1 - r), Math.cos(a) * r, (0.74 + 0.26 * Math.sin(a)) * (0.8 + 0.4 * h01(i % LADOS, 5))];
  };
  const caras: P[] = [];
  for (let k = 0; k + 1 < anillos.length; k++)
    for (let i = 0; i < LADOS; i++) caras.push(punto(k, i), punto(k + 1, i), punto(k, i + 1), punto(k, i + 1), punto(k + 1, i), punto(k + 1, i + 1));
  for (const k of [0, anillos.length - 1]) {
    const [x, r] = anillos[k]!;
    for (let i = 0; i < LADOS; i++) {
      const a = punto(k, i);
      const b = punto(k, i + 1);
      caras.push([a[0], a[1], a[2], 1.5], [x, r - 1, 0, 1.9], [b[0], b[1], b[2], 1.5]);
    }
  }
  if (rama) {
    // The stump of a bough, up and aside (its width along the trunk is a share of the trunk's length).
    const pie: readonly (readonly [number, number])[] = [
      [0.1, 0.25],
      [0.16, -0.1],
      [0.1, -0.4],
      [0.04, -0.1],
    ];
    const punta: P = [0.16, 1.9, -0.9, 0.95];
    pie.forEach(([x, z], i) => {
      const [x1, z1] = pie[(i + 1) % pie.length]!;
      caras.push([x, 0.3, z, 0.85], punta, [x1, 0.3, z1, 0.85]);
    });
  }
  return deCaras(caras);
}

/**
 * The termite mounds and the fallen trunks (modules/sabana/domain/sueltos.ts): the mounds, the colour of the soil they
 * are built of; the trunks, grey dead wood. What is drawn is what is stepped on. One drawing per shape and per
 * square of the map 2 km wide, so that those behind her or off to the side are not drawn.
 */
const CUADRO_SUELTOS = 2000;
export function sueltosSabana(s: Sueltos, tierra: readonly [number, number]): THREE.Group {
  const root = new THREE.Group();
  root.name = "sabana-sueltos";
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  const formas = [monticulo(1), monticulo(2), monticulo(3), leno(false), leno(true)];
  const puestos = new Map<string, { f: number; l: { m: THREE.Matrix4; c: THREE.Color }[] }>();
  const pon = (f: number, x: number, z: number, m: THREE.Matrix4, c: THREE.Color): void => {
    const k = `${f}:${Math.floor(x / CUADRO_SUELTOS)}:${Math.floor(z / CUADRO_SUELTOS)}`;
    let p = puestos.get(k);
    if (!p) puestos.set(k, (p = { f, l: [] }));
    p.l.push({ m, c });
  };
  const tierra1 = new THREE.Color(tierra[0]);
  const tierra2 = new THREE.Color(tierra[1]);
  // Sun-baked clay is paler and greyer than the soil it was dug from.
  const gris = new THREE.Color(0.5, 0.45, 0.4);
  const giro = new THREE.Quaternion();
  const cuesta = new THREE.Quaternion();
  const Y = new THREE.Vector3(0, 1, 0);
  const Z = new THREE.Vector3(0, 0, 1);
  s.lista.forEach((q, i) => {
    if (q.tipo === "termitero") {
      giro.setFromAxisAngle(Y, q.giro);
      const m = new THREE.Matrix4().compose(new THREE.Vector3(q.x, s.y[i]!, q.z), giro, new THREE.Vector3(q.radio, q.alto, q.radio));
      pon(q.forma % 3, q.x, q.z, m, tierra1.clone().lerp(tierra2, (q.tono - 0.85) / 0.3).lerp(gris, 0.2));
    } else {
      // Its length along (cos, sin) of its turn on the map, and up the slope it lies on.
      giro.setFromAxisAngle(Y, -q.giro).multiply(cuesta.setFromAxisAngle(Z, Math.atan(s.cuesta[i]!)));
      const m = new THREE.Matrix4().compose(new THREE.Vector3(q.x, s.y[i]! + q.radio * TRONCO_CAIDO.sobre, q.z), giro, new THREE.Vector3(q.largo, q.radio, q.radio));
      pon(3 + (q.forma % 2), q.x, q.z, m, new THREE.Color(0.2 * q.tono, 0.155 * q.tono, 0.115 * q.tono));
    }
  });
  for (const { f, l } of puestos.values()) {
    const mesh = new THREE.InstancedMesh(formas[f]!, mat, l.length);
    l.forEach((p, i) => {
      mesh.setMatrixAt(i, p.m);
      mesh.setColorAt(i, p.c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    // Those of a square out of sight are not drawn.
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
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
 * One instanced mesh per water body, so that those out of sight are not drawn. Made a row at a time (`hacer`): the
 * scene lays them after opening, a little each frame (to ask each spot for its shore is dear: a third of a second).
 */
export class CarrizosSabana {
  readonly root = new THREE.Group();
  readonly mat: THREE.MeshLambertMaterial;
  private readonly uT = { value: 0 };
  private readonly seco = new THREE.Color(0x9a9152);
  private readonly verde = new THREE.Color(0x5f7a34);

  constructor(
    private readonly H: Hidro,
    private readonly suelo: (x: number, z: number) => number,
    private readonly o: { readonly paso: number },
  ) {
    this.root.name = "sabana-carrizos";
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.mat.onBeforeCompile = (s) => {
      s.uniforms.uT = this.uT;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uT;")
        // The wind: the tips sway, each clump in its own time.
        .replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fase = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.17;\ntransformed.x += sin(uT * 1.3 + fase) * 0.07 * position.y * position.y;\ntransformed.z += cos(uT * 0.9 + fase * 1.7) * 0.05 * position.y * position.y;\n#endif");
    };
  }

  /** Lays the reeds, one water body after another; it stops after each row of each. */
  *hacer(): Generator<void> {
    const { H, suelo, o } = this;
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
      /** How far a point is from the nearest of its plain circles' edges (inside: under 0). */
      const crudoEn = (px: number, pz: number): number => {
        let m = Infinity;
        for (const [cx, cz, r] of c.circulos) m = Math.min(m, Math.sqrt((px - cx) * (px - cx) + (pz - cz) * (pz - cz)) - r);
        return m;
      };
      for (let z = z0; z <= z1; z += o.paso) {
        yield;
        for (let x = x0; x <= x1; x += o.paso) {
          // First by its plain circles (cheap): far inside the water or far from it there is no shore to look for.
          // (Before its own place within its square is worked out, with that much to spare; then at that place.)
          const antes = crudoEn(x, z);
          if (antes > 70 + o.paso || antes < -dentro - 70 - o.paso) continue;
          const jx = x + (h01(x, z) - 0.5) * o.paso;
          const jz = z + (h01(z, x + 9) - 0.5) * o.paso;
          const crudo = crudoEn(jx, jz);
          if (crudo > 70 || crudo < -dentro - 70) continue;
          // In stands, with open water and bare shore between them (broad patches, by a smooth wave of two turns).
          const mancha = Math.sin(jx * 0.021 + 1.3) * Math.cos(jz * 0.017 - 0.6) + 0.5 * Math.sin((jx + jz) * 0.043);
          if (mancha < (lago ? 0.55 : -0.1)) continue;
          // Then by its true shore (dear: asked last).
          const sd = H.sdf(c, jx, jz);
          if (sd > 2.5 || sd < -dentro) continue;
          const s = suelo(jx, jz);
          const alto = 3 + 2.2 * h01(jx * 0.7, jz * 1.3);
          q.setFromAxisAngle(arriba, h01(jx, jz + 5) * Math.PI * 2);
          ms.push(new THREE.Matrix4().compose(new THREE.Vector3(jx, s - 0.1, jz), q, new THREE.Vector3(alto * 0.9, alto, alto * 0.9)));
        }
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
