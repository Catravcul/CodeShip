import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Elemento } from "@modules/poderes/domain/poder";

/**
 * THE GHOSTS OF THE SURROUNDINGS, MODELLED IN CODE (poder-guardian.ts draws them): one unit tall or across, their foot on y = 0,
 * x along the guardian's body. Each vertex's `aC` says how the light draws it, it is not a colour:
 * x how far it is from what is manifested (0) to what dissolves into smoke (1); y a drawn line; z its hue in the rainbow
 * (0: the guardian's own light); w where it is along what flows (0: it is still).
 */
interface Punto {
  readonly p: readonly [number, number, number];
  readonly r: number;
  readonly g?: number;
  readonly z?: number;
  readonly w?: number;
}
const TAU = Math.PI * 2;
const { sin, cos, abs, min, max, hypot, pow, exp } = Math;
const entre = (x: number, a = 0, b = 1): number => min(b, max(a, x));
const paso = (a: number, b: number, x: number): number => {
  const k = entre((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const azar = (n: number): number => {
  const s = sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
/** A bump that is 1 on the crest of a wave and thin round it. */
const cresta = (x: number, fino = 10): number => pow(0.5 + 0.5 * cos(x), fino);

/** A sheet of nu × nv quads through `f` (u, v in 0…1); `gira`: it closes on itself along u. */
function lamina(nu: number, nv: number, f: (u: number, v: number) => Punto, gira = false): THREE.BufferGeometry {
  const pos: number[] = [];
  const ac: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const q = f(i / nu, j / nv);
      pos.push(...q.p);
      ac.push(entre(q.r), entre(q.g ?? 0), q.z ?? 0, q.w ?? 0);
      if (i === nu || j === nv) continue;
      const a = j * (nu + 1) + i;
      const b = a + nu + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aC", new THREE.Float32BufferAttribute(ac, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (gira) {
    // The seam, smooth.
    const n = g.getAttribute("normal") as THREE.BufferAttribute;
    for (let j = 0; j <= nv; j++) {
      const [a, b] = [j * (nu + 1), j * (nu + 1) + nu];
      const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return g;
}
const une = (...g: readonly THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries([...g])!;
/** The same with its faces flat, each with its own edges: ice and crystal. */
function tallada(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = g.toNonIndexed();
  p.computeVertexNormals();
  p.setIndex([...Array(p.getAttribute("position").count).keys()]);
  return p;
}

type V3 = readonly [number, number, number];
/** A tube through `c`, as thick as `r` says along it. */
function tubo(c: (v: number) => V3, r: (v: number) => number, que: (u: number, v: number) => Omit<Punto, "p">, nu = 10, nv = 12): THREE.BufferGeometry {
  return lamina(nu, nv, (u, v) => {
    const [a, b] = [c(max(0, v - 0.01)), c(min(1, v + 0.01))];
    const t = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const x = new THREE.Vector3(1, 0, 0.001).addScaledVector(t, -t.x).normalize();
    const z = new THREE.Vector3().crossVectors(x, t);
    const [o, k] = [c(v), r(v)];
    const [s, d] = [sin(u * TAU) * k, cos(u * TAU) * k];
    return { p: [o[0] + x.x * d + z.x * s, o[1] + x.y * d + z.y * s, o[2] + x.z * d + z.z * s], ...que(u, v) };
  }, true);
}
/** A ball of radii `r` at `c`, uneven by `b`. */
function bola(c: V3, r: V3, b: number, sem: number, que: (y: number) => Omit<Punto, "p">, nu = 18, nv = 12): THREE.BufferGeometry {
  return lamina(nu, nv, (u, v) => {
    const [a, h] = [u * TAU, v * Math.PI];
    const [x, y, z] = [cos(a) * sin(h), -cos(h), -sin(a) * sin(h)];
    const k = 1 + b * (sin(x * 4.1 + sem) * cos(z * 3.7 + sem * 1.3) + 0.6 * sin(y * 5.3 + x * 3.1 + sem * 2));
    const p: V3 = [c[0] + x * r[0] * k, c[1] + y * r[1] * k, c[2] + z * r[2] * k];
    return { p, ...que(p[1]) };
  }, true);
}

/** A mountain's skin: ridges that run down from its peak, wider and wider. */
function ladera(alto: number, ancho: number, lomos: number, sem: number, cima = 0, x0 = 0, z0 = 0, desvanece = 1): THREE.BufferGeometry {
  return lamina(52, 18, (u, v) => {
    const a = u * TAU;
    const baja = 1 - v;
    const l = a * lomos + 1.6 * sin(v * 5 + sem) + sem;
    const lomo = 0.5 + 0.5 * cos(l) + 0.35 * cos(a * (lomos * 2 + 1) + sem * 3 + v * 7);
    const r = ancho * (cima + (1 - cima) * pow(baja, 1.15)) * (1 + 0.42 * (lomo - 0.6) * paso(0, 0.35, baja));
    const y = alto * (v + 0.05 * (lomo - 0.5) * baja * v * 4 - (cima && v === 1 ? 0.07 : 0));
    // The snow's edge, zigzagging, and the spines of its ridges.
    const nieve = cresta((v - 0.62 - 0.07 * sin(l * 2)) * 9, 40) * (cima ? 0 : 1);
    return { p: [x0 + cos(a) * r, y, z0 - sin(a) * r], r: baja * desvanece, g: max(cresta(l, 14) * paso(0.02, 0.2, baja) * 0.9, nieve) };
  }, true);
}

/** A column of smoke or steam from `c`, up and leaning. */
const humo = (c: V3, alto: number, r0: number, r1: number, sem: number): THREE.BufferGeometry =>
  une(...Array.from({ length: 7 }, (_, i) => {
    // Puff over puff, each bigger and fainter.
    const v = i / 6;
    const r = r0 + (r1 - r0) * v;
    return bola([c[0] + 0.3 * alto * v * v + 0.35 * r * sin(i * 2.4 + sem), c[1] + alto * v, c[2] + 0.35 * r * cos(i * 2.1 + sem)], [r * 1.1, r * 0.9, r], 0.1, i * 1.9 + sem, () => ({ r: 0.1 + 0.55 * v }), 12, 8);
  }));

/** Water's flat face, with its rings. */
function agua(rx: number, rz: number, y: number): THREE.BufferGeometry {
  return lamina(44, 12, (u, v) => {
    const a = u * TAU;
    const orilla = 1 + 0.12 * sin(a * 3 + 1) + 0.06 * sin(a * 5);
    return { p: [cos(a) * rx * v * orilla, y + 0.006 * cos(v * 26), -sin(a) * rz * v * orilla], r: 0.05 + 0.2 * v, g: max(cresta(v * 26, 8) * 0.7, v > 0.97 ? 1 : 0), w: 0.02 + v };
  }, true);
}
const piedra = (c: V3, r: number, sem: number, r0 = 0): THREE.BufferGeometry => bola(c, [r * (1 + 0.3 * azar(sem)), r * (0.7 + 0.3 * azar(sem + 1)), r * (0.9 + 0.3 * azar(sem + 2))], 0.12, sem * 3.3, (y) => ({ r: r0 || entre(0.75 - y * 0.9) }), 14, 9);

/** A prism that ends in a point, leaning towards (dx, dz). */
function cristal(c: V3, alto: number, r: number, dx: number, dz: number, r0 = 0): THREE.BufferGeometry {
  const g = lamina(6, 3, (u, v) => {
    const a = u * TAU;
    const k = [1, 1, 0.94, 0][Math.round(v * 3)]! * r;
    const h = [0, 0.4, 0.76, 1][Math.round(v * 3)]!;
    return { p: [c[0] + cos(a) * k + dx * h * alto, c[1] + h * alto, c[2] - sin(a) * k + dz * h * alto], r: r0 || 0.8 * (1 - h) };
  });
  return tallada(g);
}

const FORMAS: Readonly<Record<Elemento, () => THREE.BufferGeometry>> = {
  tornado: () => {
    const eje = (v: number): V3 => [0.13 * sin(v * 3.4) * (1 - v * 0.5), v, 0.06 * sin(v * 4.6 + 1)];
    const r = (v: number): number => 0.025 + 0.38 * pow(v, 1.9);
    const capa = (k: number, sem: number, r0: number): THREE.BufferGeometry =>
      lamina(36, 34, (u, v) => {
        const a = u * TAU;
        const [x, y, z] = eje(v);
        const q = r(v) * k * (1 + 0.07 * sin(v * 34 + a * 2 + sem));
        return { p: [x + cos(a) * q, y, z - sin(a) * q], r: r0 + 0.72 * pow(v, 1.6), g: cresta(a + v * 26 + sem, 7) * 0.8, w: 0.02 + v };
      }, true);
    // What it lifts from the ground, round its foot.
    const polvo = bola([0, 0.05, 0], [0.2, 0.07, 0.2], 0.2, 4, (y) => ({ r: 0.3 + y * 2 }));
    return une(capa(1, 0, 0), capa(1.28, 2, 0.35), polvo);
  },
  acacia: () => {
    const rama = (x: number, y: number, z: number, y0: number, r: number): THREE.BufferGeometry => tubo((v) => [x * v * v, y0 + (y - y0) * v, z * v * v], (v) => r * (1 - 0.6 * v), (u, v) => ({ r: 0.75 - 0.6 * (y0 + (y - y0) * v), g: cresta(u * TAU * 3, 6) * 0.5 }));
    const copa = (x: number, y: number, z: number, r: number, s: number): THREE.BufferGeometry =>
      lamina(34, 12, (u, v) => {
        const [a, h] = [u * TAU, v * Math.PI];
        const q = r * sin(h) * (1 + 0.1 * sin(a * 7 + s) + 0.05 * sin(a * 13));
        // Flat on top, its underside ragged: an umbrella.
        return { p: [x + cos(a) * q, y - cos(h) * (h > Math.PI / 2 ? 0.07 : 0.045) + 0.016 * sin(a * 9 + v * 11 + s), z - sin(a) * q], r: 0.08 + (v < 0.4 ? 0.12 : 0), g: cresta(a * 9 + v * 6, 5) * cresta(v * 15, 2) * 0.7 };
      }, true);
    return une(rama(0.05, 0.6, 0, 0, 0.05), rama(0.36, 0.8, 0.08, 0.3, 0.028), rama(-0.34, 0.86, -0.06, 0.34, 0.028), rama(0.03, 0.94, -0.16, 0.45, 0.024), copa(0.34, 0.82, 0.08, 0.3, 0), copa(-0.32, 0.88, -0.06, 0.32, 2), copa(0.02, 0.96, -0.14, 0.3, 4));
  },
  kopje: () => une(...([[0, 0.2, 0, 0.27], [0.32, 0.14, 0.08, 0.2], [-0.31, 0.16, 0.02, 0.21], [0.12, 0.17, 0.3, 0.17], [-0.12, 0.15, -0.28, 0.18], [-0.12, 0.5, 0.02, 0.21], [0.17, 0.47, 0.02, 0.16], [-0.02, 0.8, 0, 0.17]] as const).map(([x, y, z, r], i) => piedra([x, y, z], r, i + 1))),
  volcan: () => une(ladera(0.66, 0.62, 7, 1, 0.17), humo([0, 0.6, 0], 0.5, 0.08, 0.2, 1), bola([0, 0.6, 0], [0.09, 0.03, 0.09], 0, 0, () => ({ r: 0.02, g: 1 })),
    // Its lava, down two of its ridges.
    ...[0.5, 3.6].map((a) => tubo((v) => { const q = 0.11 + 0.36 * v; const b = a + 0.25 * sin(v * 6); return [cos(b) * q, 0.63 * (1 - v * 0.82) + 0.03, sin(b) * q]; }, (v) => 0.018 * (1 - 0.5 * v), (_u, v) => ({ r: v * 0.5, g: 1, w: 0.02 + v }), 6, 16))),
  laguna: () => une(agua(0.5, 0.36, 0.08), ...Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU + azar(i) * 0.3; return piedra([cos(a) * 0.55, 0.07, -sin(a) * 0.41], 0.05 + 0.04 * azar(i + 20), i + 9, 0.25); }),
    // The reeds of its shore.
    ...Array.from({ length: 12 }, (_, i) => { const a = 0.4 + (i % 2) * 2.6 + azar(i) * 0.8; const [x, z, h] = [cos(a) * 0.5, -sin(a) * 0.37, 0.2 + 0.2 * azar(i + 5)]; return tubo((v) => [x + (azar(i + 7) - 0.5) * 0.2 * v * v, 0.06 + h * v, z], (v) => 0.009 * (1 - v * 0.8), (_u, v) => ({ r: 0.5 - 0.4 * v, g: 0.6 }), 4, 5); })),
  iceberg: () => {
    const g = lamina(9, 6, (u, v) => {
      const [i, j] = [Math.round(u * 9) % 9, Math.round(v * 6)];
      const a = ((i + 0.4 * azar(i * 7 + j)) / 9) * TAU;
      // Its tip over the water line and, under it, what is not seen of it.
      const q = [0.02, 0.3, 0.46, 0.5, 0.36, 0.2, 0][j]! * (0.78 + 0.44 * azar(i * 3 + j * 11));
      const y = [0, 0.14, 0.34, 0.5, 0.72, 0.9, 1][j]! + (j && j < 6 ? 0.1 * (azar(i + j * 17) - 0.5) : 0);
      return { p: [cos(a) * q + (j === 6 ? 0.08 : 0), y, -sin(a) * q * 0.8], r: 1 - y };
    });
    const mar = lamina(40, 3, (u, v) => { const a = u * TAU; const q = 0.52 + 0.2 * v; return { p: [cos(a) * q, 0.45 + 0.01 * sin(a * 6), -sin(a) * q * 0.8], r: 0.2 + 0.4 * v, g: v < 0.1 ? 0.8 : 0, w: 0.02 + v }; }, true);
    return une(tallada(g), mar);
  },
  montana: () => une(ladera(1, 0.5, 5, 0.6), ladera(0.66, 0.36, 5, 2.2, 0, 0.4, 0.06), ladera(0.56, 0.34, 4, 4, 0, -0.4, 0.02)),
  aurora: () => une(...[0, 1, 2].map((k) => lamina(90, 8, (u, v) => {
    const x = (u - 0.5) * 1.7;
    const pliegue = 0.13 * sin(x * 5 + k * 2) + 0.05 * sin(x * 13 + k);
    // Its rays, side by side, each as tall as it wants.
    const alto = (0.45 + 0.3 * abs(sin(x * 9 + k * 1.7)) + 0.16 * sin(x * 31 + k)) * (1 - 1.1 * pow(abs(u - 0.5) * 2, 4));
    return { p: [x, 0.12 * k + 0.1 * sin(x * 3 + k) + v * alto, pliegue + (k - 1) * 0.16], r: max(v * 0.95, pow(abs(u - 0.5) * 2, 3) * 0.9), g: max(cresta(x * 44 + k, 3) * 0.7, v < 0.06 ? 1 : 0), z: 0.42 + 0.4 * v * v };
  }))),
  parhelio: () => {
    const aro = (r: number, w: number, r0: number): THREE.BufferGeometry => lamina(72, 5, (u, v) => { const a = u * TAU; const q = r + w * v; return { p: [cos(a) * q, 0.5 + sin(a) * q, 0], r: r0 + 0.25 * abs(sin(a)), g: v < 0.1 ? 0.8 : 0, z: 0.02 + 0.6 * v }; });
    const sol = (x: number, r: number): THREE.BufferGeometry => bola([x, 0.5, 0], [r, r, r * 0.3], 0, 0, () => ({ r: 0.05, g: 0.9 }));
    // The ring of 22° with its two false suns, the line through them and the arc that rests on top.
    const linea = lamina(40, 2, (u, v) => ({ p: [(u - 0.5) * 1.5, 0.5 + 0.012 * (v - 0.5), 0], r: abs(u - 0.5) * 1.7, g: 0.8 }));
    const arco = lamina(40, 3, (u, v) => { const a = (u - 0.5) * 1.5; return { p: [sin(a) * 0.42, 1.36 - cos(a) * (0.44 + 0.05 * v), 0], r: abs(u - 0.5) * 1.8, g: v < 0.1 ? 0.7 : 0, z: 0.02 + 0.6 * v }; });
    return une(aro(0.38, 0.07, 0.05), sol(0, 0.09), sol(-0.415, 0.055), sol(0.415, 0.055), linea, arco);
  },
  remolino: () => une(...[1, 1.25].map((k, n) => lamina(48, 26, (u, v) => {
    // The mouth of a whirlpool: nearly flat at its edge, a throat in the middle.
    const a = u * TAU;
    const q = (0.03 + 0.5 * v) * (n ? 1 + 0.05 * sin(a * 3) : 1);
    return { p: [cos(a) * q, (0.62 - 0.6 * exp(-v * 4.2)) * k - n * 0.13 + 0.015 * sin(a * 2 + v * 20), -sin(a) * q], r: n * 0.4 + 0.6 * pow(v, 3), g: cresta(a * 2 - 9 * Math.log(0.08 + v), 6) * 0.95, w: 1.02 - v };
  }, true))),
  "agujero-negro": () => {
    const disco = lamina(80, 14, (u, v) => { const a = u * TAU; const q = 0.23 + 0.32 * v; return { p: [cos(a) * q, 0.5 + 0.12 * cos(a) * q, -sin(a) * q], r: 0.02 + 0.85 * v * v, g: cresta(v * 40 + 0.8 * sin(a * 2), 4) * 0.8, w: 1.02 - v }; });
    // Its far side, bent by it over and under the shadow (as gravity does with the light of the disk).
    const lente = lamina(72, 5, (u, v) => { const a = u * TAU; const q = 0.2 + 0.075 * v; return { p: [cos(a) * q, 0.5 + sin(a) * q, 0.02], r: 0.05 + 0.6 * v, g: v < 0.25 ? 1 : 0, w: 0.02 + u }; });
    return une(disco, lente, bola([0, 0.5, 0], [0.17, 0.17, 0.17], 0, 0, () => ({ r: 0.01 }), 28, 18));
  },
  arbol: () => {
    const rama = (x: number, y: number, z: number, y0: number, r: number): THREE.BufferGeometry => tubo((v) => [x * v * v, y0 + (y - y0) * v, z * v * v], (v) => r * (1 - 0.62 * v), (u, v) => ({ r: 0.5 - 0.4 * (y0 + (y - y0) * v), g: cresta(u * TAU * 3 + v * 4, 5) * 0.7 }), 10, 10);
    const raiz = (a: number, l: number): THREE.BufferGeometry => tubo((v) => [cos(a) * l * v, 0.14 * pow(1 - v, 2) - 0.12 * v, sin(a) * l * v], (v) => 0.05 * (1 - v * 0.85), (_u, v) => ({ r: 0.35 + 0.6 * v, g: 0.3 }), 8, 8);
    const copa = ([x, y, z, r]: readonly [number, number, number, number], i: number): THREE.BufferGeometry => bola([x, y, z], [r * 1.15, r * 0.8, r], 0.13, i * 2.1, () => ({ r: 0.1, g: 0 }), 20, 12);
    return une(rama(0.03, 0.72, 0, 0, 0.075), rama(0.3, 0.66, 0.1, 0.32, 0.035), rama(-0.3, 0.7, -0.05, 0.36, 0.035), rama(0.05, 0.78, -0.26, 0.4, 0.03), ...[0.3, 1.5, 2.7, 3.9, 5.1].map((a, i) => raiz(a, 0.3 + 0.08 * (i % 2))), ...([[0, 0.86, 0, 0.2], [0.3, 0.74, 0.1, 0.19], [-0.31, 0.77, -0.04, 0.2], [0.06, 0.8, -0.26, 0.18], [-0.08, 0.76, 0.24, 0.18], [0.16, 0.92, 0.02, 0.14]] as const).map(copa));
  },
  ola: () => une(...[0, 1].map((k) => lamina(44, 26, (u, v) => {
    // A breaker seen from the side: it rises from the sea, leans over and curls into its own barrel.
    const x = (u - 0.5) * 1.5;
    const alto = pow(cos((u - 0.5) * Math.PI), 0.7) * (0.9 + 0.1 * sin(x * 7));
    const a = v < 0.5 ? 0 : (v - 0.5) * 2;
    const giro = a * 4.1;
    const y = v < 0.5 ? 0.7 * pow(v * 2, 1.7) : 0.7 + 0.24 * sin(giro) * (1 - 0.35 * a) - 0.05 * a;
    const z = v < 0.5 ? -0.5 + 0.5 * v * 2 : 0.24 * (1 - cos(giro)) * (1 - 0.35 * a);
    return { p: [x, (y + k * 0.035) * alto, (z - k * 0.05) * (0.5 + 0.5 * alto)], r: max(0.75 * (1 - paso(0, 0.5, v)), pow(abs(u - 0.5) * 2, 3)), g: max(cresta(x * 26 + v * 5 + 2 * sin(x * 5), 7) * 0.6 * paso(0.15, 0.6, v), v > 0.95 ? 1 : 0) };
  })), ...Array.from({ length: 9 }, (_, i) => bola([(azar(i) - 0.5) * 1.1, 0.45 + 0.35 * azar(i + 3), 0.42 + 0.2 * azar(i + 6)], [0.02, 0.02, 0.02], 0, 0, () => ({ r: 0.15, g: 0.7 }), 8, 6))),
  chimeneas: () => {
    const una = (x: number, z: number, h: number, r: number, s: number): readonly THREE.BufferGeometry[] => [
      tubo((v) => [x + 0.03 * sin(v * 8 + s), h * v, z + 0.02 * sin(v * 6 + s * 2)], (v) => r * (1 - 0.55 * v) * (1 + 0.2 * sin(v * 23 + s) + 0.1 * sin(v * 41)), (u, v) => ({ r: 0.7 - 0.6 * v * h * 1.4, g: max(cresta(v * 23 + s + sin(u * TAU * 2), 5) * 0.6, v > 0.96 ? 1 : 0) }), 12, 20),
      humo([x + 0.03 * sin(8 + s), h, z], 0.42, r * 0.45, 0.12, s),
    ];
    return une(...una(0, 0, 0.58, 0.12, 1), ...una(0.26, 0.08, 0.4, 0.09, 3), ...una(-0.25, 0.05, 0.46, 0.095, 5), piedra([0.12, 0.03, 0.18], 0.09, 3, 0.45), piedra([-0.12, 0.03, 0.16], 0.08, 5, 0.45));
  },
  corriente: () => une(...[0, 1, 2, 3].map((k) => lamina(64, 4, (u, v) => {
    // Ribbons of water that go together, twisting about each other.
    const a = u * 7 + (k * TAU) / 4;
    const q = 0.12 + 0.05 * sin(u * 9 + k);
    const w = 0.09 * sin(Math.PI * entre(u, 0.02, 0.98)) * (v - 0.5) * 2;
    return { p: [(u - 0.5) * 1.6, 0.5 + 0.14 * sin(u * 5) + sin(a) * q + w * cos(a * 0.7), cos(a) * q + w * sin(a * 0.7)], r: pow(abs(u - 0.5) * 2, 2) * 0.9, g: abs(v - 0.5) > 0.4 ? 0.9 : 0, w: 0.02 + u * 1.6 };
  }))),
  nube: () => une(...([[0, 0.42, 0, 0.3], [0.32, 0.36, 0.05, 0.24], [-0.33, 0.35, 0.02, 0.25], [0.58, 0.28, 0, 0.16], [-0.58, 0.27, 0.02, 0.17], [0.13, 0.62, -0.02, 0.22], [-0.17, 0.58, 0.04, 0.2], [0.05, 0.32, 0.24, 0.2], [-0.02, 0.33, -0.24, 0.21]] as const).map(([x, y, z, r], i) => bola([x, y, z], [r, r * 0.86, r * 0.9], 0.09, i * 1.7, (h) => ({ r: entre(0.62 - h * 0.9) }), 20, 14))),
  arcoiris: () => une(
    ...[-0.022, 0.022].map((z) => lamina(64, 14, (u, v) => { const a = Math.PI * (0.02 + 0.96 * u); const q = 0.62 + 0.2 * v; return { p: [cos(a) * q, sin(a) * q * 1.05, z], r: pow(abs(u - 0.5) * 2, 5) * 0.8, g: v < 0.04 || v > 0.96 ? 0.55 : 0, z: 0.78 - 0.76 * v }; })),
    // The clouds it is born from.
    ...[-0.72, 0.72].flatMap((x, k) => ([[0, 0.05, 0.15], [0.14, 0.02, 0.11], [-0.14, 0.02, 0.11]] as const).map(([dx, y, r], i) => bola([x + dx, y, 0], [r, r * 0.75, r * 0.8], 0.09, i + k * 3, (h) => ({ r: entre(0.5 - h * 2) }), 14, 10))),
  ),
  rio: () => {
    const eje = (u: number): V3 => [(u - 0.5) * 1.7, 0.55 - 0.45 * u, 0.24 * sin(u * 9) * (0.5 + u * 0.7)];
    return une(...[0, 1].map((k) => lamina(80, 6, (u, v) => {
      const [x, y, z] = eje(u);
      const w = (0.05 + 0.13 * u) * (k ? 1.35 : 1) * (v - 0.5) * 2;
      return { p: [x + w * 0.35 * cos(u * 9), y - k * 0.05 + 0.012 * sin(v * 9 + u * 40), z + w], r: max(pow(abs(u - 0.5) * 2, 3), k * 0.45), g: max(abs(v - 0.5) > 0.42 ? 1 : 0, cresta(v * 19 + 1.5 * sin(u * 22), 5) * 0.5), w: 0.02 + u * 2 };
    })), ...[0.2, 0.42, 0.63, 0.8].map((u, i) => { const [x, y, z] = eje(u); return piedra([x, y + 0.01, z + (i % 2 ? 0.13 : -0.13)], 0.045, i + 2, 0.2); }));
  },
  cascada: () => {
    const cae = (k: number): THREE.BufferGeometry => lamina(30, 28, (u, v) => {
      const x = (u - 0.5) * (0.42 + 0.14 * v) * (1 - 0.12 * k);
      const labio = min(1, v * 5);
      return { p: [x, 0.95 - 0.05 * labio * labio - 0.82 * max(0, v - 0.12), -0.16 + 0.2 * labio + 0.05 * v + 0.012 * sin(x * 60 + v * 4) + k * 0.05], r: 0.06 + 0.3 * v * v + k * 0.25, g: cresta(x * 62 + 2 * sin(v * 5), 3) * 0.75, w: 0.02 + v * 1.4 };
    });
    // The rock it falls from, on its two sides, and the spray at its foot.
    const roca = [-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => piedra([s * (0.32 + 0.05 * azar(i)), 0.16 + 0.24 * i, -0.08], 0.15, i + 4 + s, 0.35)));
    return une(cae(0), cae(1), ...roca, ...[0, 1, 2, 3, 4].map((i) => bola([(i - 2) * 0.14, 0.09, 0.12], [0.12, 0.08, 0.1], 0.2, i, (y) => ({ r: 0.35 + y * 2.4 }), 12, 8)), agua(0.42, 0.26, 0.03));
  },
  estalactitas: () => {
    const cono = (x: number, z: number, l: number, r: number, baja: boolean, s: number): THREE.BufferGeometry =>
      tubo((v) => [x + 0.01 * sin(v * 9 + s), baja ? 0.94 - l * v : 0.05 + l * v, z], (v) => r * pow(1 - v, 0.8) * (1 + 0.13 * sin(v * 24 + s)) + 0.002, (u, v) => ({ r: 0.72 * (1 - v), g: max(cresta(v * 24 + s, 5) * 0.55, cresta(u * TAU * 3, 7) * 0.4) }), 12, 20);
    const techo = lamina(40, 4, (u, v) => { const a = u * TAU; const q = 0.55 * v * (1 + 0.12 * sin(a * 5)); return { p: [cos(a) * q, 0.95 + 0.03 * cos(a * 4 + v * 5), -sin(a) * q * 0.6], r: 0.45 + 0.5 * v }; }, true);
    return une(techo, ...([[0, 0, 0.62, 0.1], [0.24, 0.07, 0.42, 0.075], [-0.23, 0.05, 0.5, 0.08], [0.4, -0.05, 0.27, 0.055], [-0.41, -0.03, 0.31, 0.06], [0.1, -0.17, 0.35, 0.06], [-0.1, 0.18, 0.28, 0.055]] as const).map(([x, z, l, r], i) => cono(x, z, l, r, true, i)), ...([[0.02, 0, 0.24, 0.1], [0.25, 0.06, 0.32, 0.09], [-0.22, 0.05, 0.27, 0.085]] as const).map(([x, z, l, r], i) => cono(x, z, l, r, false, i + 9)));
  },
  cristales: () => une(...([[0, 0, 0.98, 0.12, 0.03, 0], [0.17, 0.05, 0.72, 0.09, 0.3, 0.06], [-0.18, 0.04, 0.78, 0.095, -0.28, 0.05], [0.05, -0.16, 0.6, 0.08, 0.1, -0.36], [-0.05, 0.18, 0.5, 0.075, -0.08, 0.42], [0.3, -0.03, 0.42, 0.06, 0.6, -0.05], [-0.31, -0.02, 0.45, 0.065, -0.6, -0.08]] as const).map(([x, z, h, r, dx, dz]) => cristal([x, 0, z], h, r, dx, dz)), piedra([0, 0, 0], 0.24, 2, 0.5)),
};

const hechas = new Map<Elemento, THREE.BufferGeometry>();
/** The shape of that ghost, made once. */
export function formaFantasma(e: Elemento): THREE.BufferGeometry {
  let g = hechas.get(e);
  if (!g) hechas.set(e, (g = FORMAS[e]()));
  return g;
}

/** Several ghosts in one mesh: `aI` says which one each vertex is of. */
export function juntaFantasmas(es: readonly Elemento[]): THREE.BufferGeometry {
  return mergeGeometries(es.map((e, i) => {
    const g = formaFantasma(e).clone();
    g.setAttribute("aI", new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute("position").count).fill(i), 1));
    return g;
  }))!;
}
