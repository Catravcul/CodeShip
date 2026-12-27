import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CAMPANA, CASQUETE, CUELGA, REACTOR, type Tentaculo } from "@modules/polo/domain/comandante-solar";

/**
 * LAS FORMAS DEL COMANDANTE SOLAR DEL POLO, colosal y mini, hechas por código desde sus láminas
 * (docs/design/comandante-solar.md): la campana, la flor, la fresa, el reactor, los tentáculos y el krill. Solo la
 * geometría, con lo que cada punto es en `aParte` y su sitio en `uv`; la luz la ponen comandante-solar.ts y
 * krill-solar.ts, y para la guerra se pintan en los vértices (solar-guerra.ts).
 */
const TAU = Math.PI * 2;
export const PARTE = { petalo: 0, estambre: 1, sepalo: 2, corazon: 3, fresa: 0, hoja: 1, tallo: 2, concha: 0, ojo: 1, pata: 2, antena: 3, cola: 4 } as const;

/** A sheet of points `f(u, v)` (0 … 1 each), with its uv and what it is. */
function lamina(nu: number, nv: number, parte: number, f: (u: number, v: number) => readonly [number, number, number], fase = 0): THREE.BufferGeometry {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
  const uv = new Float32Array((nu + 1) * (nv + 1) * 2);
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const n = j * (nu + 1) + i;
      pos.set(f(i / nu, j / nv), n * 3);
      uv.set([i / nu, j / nv], n * 2);
      if (i < nu && j < nv) idx.push(n, n + nu + 1, n + 1, n + 1, n + nu + 1, n + nu + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return marca(g, parte, fase);
}
/** Says of all its points what they are, and their turn in what moves. */
function marca(g: THREE.BufferGeometry, parte: number, fase = 0): THREE.BufferGeometry {
  const n = g.attributes.position!.count;
  const a = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) a.set([parte, fase], i * 2);
  g.setAttribute("aParte", new THREE.BufferAttribute(a, 2));
  return g;
}
/** Along a curve, round, thinning as `r(v)` says. */
function tubo(curva: THREE.Curve<THREE.Vector3>, n: number, lados: number, r: (v: number) => number, parte: number, fase = 0): THREE.BufferGeometry {
  const m = curva.computeFrenetFrames(n, false);
  const p = Array.from({ length: n + 1 }, (_, j) => curva.getPointAt(j / n));
  return lamina(lados, n, parte, (u, v) => {
    const j = Math.round(v * n);
    const a = u * TAU;
    const R = r(v);
    const [N, B, P] = [m.normals[j]!, m.binormals[j]!, p[j]!];
    return [P.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * R, P.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * R, P.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * R];
  }, fase);
}
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const une = (l: readonly THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const g = mergeGeometries([...l])!;
  for (const q of l) q.dispose();
  return g;
};
const suave = (a: number, b: number, x: number): number => {
  const q = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return q * q * (3 - 2 * q);
};

/** How many lobes its hem has. */
export const LOBULOS = 8;
/** The bell's cover: a wide dome in eight great petals, ribbed, its hem frilled. uv.y: 0 its top … 1 its hem. */
export function cubierta(nu = 384, nv = 44): THREE.BufferGeometry {
  const H = CAMPANA.cima - CAMPANA.borde;
  return lamina(nu, nv, 0, (u, v) => {
    const a = u * TAU;
    // A cap of a ball, wide and low, that turns down at its hem and just in.
    const f = CASQUETE * v;
    const lobulo = Math.abs(Math.cos((a * LOBULOS) / 2)); // 1 in the middle of a petal, 0 between two
    const borde = suave(0.72, 1, v);
    // Between two petals the cover sinks into a groove, deeper to the hem; along each, fine ribs.
    const surco = 1 - 0.075 * suave(0.2, 1, v) * (1 - lobulo) ** 2.2;
    const costilla = 1 + 0.006 * Math.cos(a * 40) * suave(0.1, 0.6, v);
    const riza = borde * (0.010 * Math.sin(a * 32) + 0.006 * Math.sin(a * 52 + 1.3));
    const labio = suave(0.86, 1, v);
    const r = CAMPANA.r * (Math.sin(f) / Math.sin(CASQUETE)) ** 0.96 * (1 - 0.022 * labio) * surco * costilla * (1 + riza);
    const y = CAMPANA.borde + H * ((Math.cos(f) - Math.cos(CASQUETE)) / (1 - Math.cos(CASQUETE))) ** 0.94 - 4.5 * labio - borde * (5 * lobulo ** 0.7 - 2) + borde * (0.6 * Math.sin(a * 32 + 1) + 0.3 * Math.sin(a * 52));
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  });
}
/** The skirt under it: longer, thinner, more frilled, its petals between the cover's. uv.y as the cover's. */
export function falda(nu = 384, nv = 16): THREE.BufferGeometry {
  return lamina(nu, nv, 0, (u, v) => {
    const a = u * TAU;
    const lobulo = Math.abs(Math.sin((a * LOBULOS) / 2 + 0.2));
    const r = CAMPANA.r * (0.74 + 0.18 * Math.sin(v * 2.1)) * (1 - 0.05 * v * (1 - lobulo) ** 2) * (1 + v * v * (0.02 * Math.sin(a * 32) + 0.012 * Math.sin(a * 56 + 2)));
    const y = CAMPANA.borde + 13 - 17 * v ** 1.25 - v * v * (6.5 * lobulo ** 0.7) + v * v * (0.8 * Math.sin(a * 32 + 1) + 0.5 * Math.sin(a * 56));
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  });
}

/** A petal: its middle line rises `sube` and curls in at its end; `f` its length, `w` half its width. Its foot at the middle. */
function petalo(a: number, f: number, w: number, sube: number, curva: number, nu: number, nv: number, parte: number = PARTE.petalo): THREE.BufferGeometry {
  // The way of its middle line, from its foot out: turning up as it goes.
  const N = 60;
  const paso = f / N;
  const linea = [[0.05, 0]];
  for (let j = 0; j < N; j++) {
    const g = sube + curva * (j / N) ** 1.4;
    linea.push([linea[j]![0]! + Math.cos(g) * paso, linea[j]![1]! + Math.sin(g) * paso]);
  }
  const [sa, ca] = [Math.sin(a), Math.cos(a)];
  // (its rows closer together towards its tip, where it turns round)
  const fila = (v0: number): number => 1 - (1 - v0) ** 1.8;
  const h = lamina(nu, nv, parte, (u, v0) => {
    const v = fila(v0);
    const j = Math.round(v * N);
    const s = u * 2 - 1;
    // Widest past its half, and its tip round with a point.
    const ancho = w * (0.28 + 0.72 * Math.sin(Math.min(1, v * 1.08) * Math.PI * 0.62) ** 0.9) * Math.sqrt(Math.max(0.0004, 1 - Math.max(0, (v - 0.55) / 0.45) ** 2.6));
    const [q, y] = linea[j] as [number, number];
    const g = sube + curva * v ** 1.4;
    // A cup across: its sides higher than its middle.
    const copa = ancho * 0.42 * s * s;
    const r = q - Math.sin(g) * copa;
    const lado = s * ancho;
    return [sa * r + ca * lado, y + Math.cos(g) * copa, ca * r - sa * lado];
  });
  const uv = h.attributes.uv as THREE.BufferAttribute;
  for (let k = 0; k < uv.count; k++) uv.setY(k, fila(uv.getY(k)));
  return h;
}
/** A great flower of light, a lotus one unit of radius: three rounds of petals, its crown of golden threads and its small leaves under it. */
export function flor(fina = true): THREE.BufferGeometry {
  const [nu, nv] = fina ? [10, 17] : [2, 3];
  const l: THREE.BufferGeometry[] = [];
  const ronda = (n: number, giro: number, f: number, w: number, sube: number, curva: number) => {
    for (let i = 0; i < n; i++) l.push(petalo(((i + giro) / n) * TAU, f * (1 - 0.05 * (i % 2)), w, sube + 0.05 * (i % 2), curva, nu, nv));
  };
  ronda(9, 0, 1.05, 0.27, 0.16, 0.42);
  ronda(8, 0.5, 0.94, 0.25, 0.44, 0.4);
  ronda(6, 0.2, 0.7, 0.2, 0.86, 0.3);
  for (let i = 0; i < 10; i++) l.push(petalo((i / 10) * TAU + 0.2, 0.5, 0.14, -0.14, -0.3, fina ? 6 : 2, fina ? 6 : 2, PARTE.sepalo));
  const nE = fina ? 44 : 7;
  for (let i = 0; i < nE; i++) {
    const a = i * 2.39996;
    const q = 0.05 + 0.22 * Math.sqrt(i / nE);
    const alto = 0.8 - 0.26 * (i / nE) + 0.05 * Math.sin(i * 5);
    const c = new THREE.QuadraticBezierCurve3(V(Math.sin(a) * q * 0.5, 0.03, Math.cos(a) * q * 0.5), V(Math.sin(a) * q, alto * 0.6, Math.cos(a) * q), V(Math.sin(a) * q * 1.35, alto, Math.cos(a) * q * 1.35));
    l.push(tubo(c, fina ? 14 : 1, fina ? 6 : 3, (v) => (fina ? 0.0055 + 0.019 * Math.sqrt(Math.max(0, 1 - ((v - 0.93) / 0.07) ** 2)) - 0.005 * suave(0.98, 1, v) : 0.022), PARTE.estambre));
  }
  const g = marca(new THREE.SphereGeometry(0.13, fina ? 16 : 6, fina ? 10 : 4).scale(1, 0.75, 1).translate(0, 0.07, 0), PARTE.corazon);
  l.push(g);
  return une(l);
}

/** A strawberry, one unit of half its width, its middle at 0, its leaves up; its stem goes back (-z) to the tentacle it hangs from. */
export function fresa(fina = true): THREE.BufferGeometry {
  const [nu, nv] = fina ? [22, 16] : [7, 5];
  const perfil = (v: number): readonly [number, number] => {
    // From its shoulders down to its point: a round heart.
    const a = v * Math.PI;
    const r = Math.sin(a) ** 0.82 * (1 + 0.24 * Math.cos(a)) * 0.99;
    return [r, 0.95 * Math.cos(a) - 0.36 * suave(0.35, 1, v) + 0.1];
  };
  const l = [
    lamina(nu, nv, PARTE.fresa, (u, v) => {
      const [r, y] = perfil(v);
      const a = u * TAU;
      const q = r * (1 + 0.025 * Math.cos(a * 3 + 1));
      return [Math.sin(a) * q, y, Math.cos(a) * q];
    }),
  ];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.15 * Math.sin(i * 7);
    const f = 1.02 + 0.2 * Math.sin(i * 11);
    // Each leaf goes over its shoulder and turns up at its tip.
    l.push(lamina(fina ? 4 : 1, fina ? 7 : 2, PARTE.hoja, (u, v) => {
      const w = 0.27 * Math.sin(Math.min(1, 0.2 + v * 0.8) * Math.PI) ** 0.75 * (u * 2 - 1);
      const r = 0.06 + f * v;
      const y = 1.07 + 0.2 * Math.sin(v * 2.4) - 0.62 * v * v + (0.5 + 0.3 * Math.sin(i * 5)) * v ** 5 - Math.abs(u * 2 - 1) * 0.07;
      return [Math.sin(a) * r + Math.cos(a) * w, y, Math.cos(a) * r - Math.sin(a) * w];
    }));
  }
  // Up from its leaves, over, and into the tentacle, along it.
  const tallo = new THREE.CatmullRomCurve3([V(0, 1.02, 0), V(0, 1.5, 0), V(0, 1.95, -CUELGA * 0.35), V(0, 2.35, -CUELGA * 0.85), V(0, 2.95, -CUELGA), V(0, 3.7, -CUELGA)]);
  l.push(tubo(tallo, fina ? 18 : 3, fina ? 7 : 3, (v) => (0.085 + 0.05 * suave(0.2, 0.7, v)) * (1 - 0.95 * suave(0.75, 1, v)), PARTE.tallo));
  return une(l);
}

/** The reactor: a ball of triangles, each point knowing how far it is from its triangle's sides (`aBar`), for the lattice. */
export function reactor(detalle = 1, r: number = REACTOR.r): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, detalle * 6 + 5);
  // The lattice is the coarse ball's: which of its triangles each point is in, by its nearest three corners.
  const b = new THREE.IcosahedronGeometry(1, detalle);
  const p = b.attributes.position as THREE.BufferAttribute;
  const q = g.attributes.position as THREE.BufferAttribute;
  const bar = new Float32Array(q.count * 3);
  const [A, B, C, c, o] = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  const W = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] as const;
  const M = new THREE.Matrix3();
  for (let i = 0; i < q.count; i += 3) {
    c.fromBufferAttribute(q, i).add(o.fromBufferAttribute(q, i + 1)).add(o.fromBufferAttribute(q, i + 2)).normalize();
    let mejor = -9;
    for (let k = 0; k < p.count; k += 3) {
      A.fromBufferAttribute(p, k);
      B.fromBufferAttribute(p, k + 1);
      C.fromBufferAttribute(p, k + 2);
      // Its weights on the three corners: all positive only in the triangle it is over.
      M.set(A.x, B.x, C.x, A.y, B.y, C.y, A.z, B.z, C.z).invert();
      const w = o.copy(c).applyMatrix3(M);
      const menor = Math.min(w.x, w.y, w.z);
      if (menor <= mejor) continue;
      mejor = menor;
      for (let j = 0; j < 3; j++) W[j]!.fromBufferAttribute(q, i + j).applyMatrix3(M);
    }
    for (let j = 0; j < 3; j++) W[j]!.toArray(bar, (i + j) * 3);
  }
  g.setAttribute("aBar", new THREE.BufferAttribute(bar, 3));
  b.dispose();
  return g.scale(r, r, r);
}

/** The tentacles, in one piece: straight down, barely waving. uv.y is the height (m); `aParte`: how thick, and its turn. */
export function tentaculos(l: readonly Tentaculo[], lados = 8, paso = 3): THREE.BufferGeometry {
  return une(
    l.map((t, i) => {
      const alto = t.arriba - t.abajo;
      const n = Math.max(2, Math.round(alto / paso));
      const g = lamina(lados, n, t.r, (u, v) => {
        const a = u * TAU;
        const y = t.arriba - alto * v;
        // Wider where it is born from the bell, fine at its end if it hangs loose.
        const r = t.r * (1 + 1.1 * Math.exp(-(t.arriba - y) / 4)) * (t.a === "suelto" ? 1 - 0.8 * suave(0.7, 1, v) : 1);
        return [t.x + Math.sin(a) * r, y, t.z + Math.cos(a) * r];
      }, i * 1.7);
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, alto * uv.getY(k), t.arriba - alto * uv.getY(k));
      return g;
    }),
  );
}

/** The veils of aurora that rise from a flower: sheets `alto` tall, uv.y up. */
export function velos(n = 5, alto = 2.7): THREE.BufferGeometry {
  return une(
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU + 0.4;
      const [nu, nv] = [10, 18];
      return lamina(nu, nv, 0, (u, v) => {
        const b = a + (u - 0.5) * 1.5 * (1 - 0.35 * v);
        const r = 0.5 + 0.26 * Math.sin(v * 3 + i) - 0.12 * v;
        return [Math.sin(b + v * 0.5) * r, 0.12 + v * alto * (0.8 + 0.2 * Math.sin(i * 3)), Math.cos(b + v * 0.5) * r];
      }, i * 1.3);
    }),
  );
}

// ── El mini: un krill de luz ─────────────────────────────────────────────────────────────────────────────────────────
/** Where its heart of light is, in its own space (one unit long, its head to +z). */
export const CORAZON_KRILL = { x: 0, y: 0.005, z: 0.17 } as const;
/** Its back's line: how high the middle of its body is at `z`, and how tall and wide it is there. */
const CUERPO = [
  // z, y, half height, half width
  [0.475, 0.022, 0.005, 0.005],
  [0.44, 0.024, 0.017, 0.016],
  [0.39, 0.024, 0.031, 0.028],
  [0.33, 0.018, 0.05, 0.044],
  [0.26, 0.01, 0.078, 0.06],
  [0.18, 0.004, 0.097, 0.07],
  [0.09, 0.002, 0.104, 0.073],
  [0.0, 0.004, 0.1, 0.07],
] as const;
const mezcla = (a: number, b: number, k: number): number => a + (b - a) * k;

export function krill(fina = true): THREE.BufferGeometry {
  const l: THREE.BufferGeometry[] = [];
  const nu = fina ? 20 : 6;
  // The carapace, from the point of its snout back.
  const nv = fina ? 24 : 4;
  l.push(
    lamina(nu, nv, PARTE.concha, (u, v) => {
      const q = v * (CUERPO.length - 1);
      const i = Math.min(CUERPO.length - 2, Math.floor(q));
      const en = (c: 0 | 1 | 2 | 3): number => {
        const [a0, b0, c0, d0] = [CUERPO[Math.max(0, i - 1)]![c], CUERPO[i]![c], CUERPO[i + 1]![c], CUERPO[Math.min(CUERPO.length - 1, i + 2)]![c]];
        const x = q - i;
        return 0.5 * (2 * b0 + (c0 - a0) * x + (2 * a0 - 5 * b0 + 4 * c0 - d0) * x * x + (3 * b0 - a0 - 3 * c0 + d0) * x * x * x);
      };
      const a = u * TAU;
      // Its belly flatter than its back.
      const s = Math.cos(a);
      return [Math.sin(a) * en(3), en(1) + s * en(2) * (s < 0 ? 0.9 : 1), en(0) + 0.018 * suave(0.8, 1, v) * (s * s - 0.7)];
    }, 0),
  );
  // Its six rings, each coming out from under the one before it, bending down to its tail.
  let [z, y, g] = [0.03, 0.004, 0.06];
  const largos = [0.105, 0.09, 0.085, 0.08, 0.075, 0.09];
  largos.forEach((f, i) => {
    const h0 = 0.104 * (1 - i * 0.118);
    const h1 = h0 * (i === 5 ? 0.5 : 0.93);
    const [z0, y0, g0] = [z, y, g];
    l.push(
      lamina(nu, fina ? 7 : 1, PARTE.concha, (u, v) => {
        const a = u * TAU;
        const h = mezcla(h0 * 0.94, h1, v) + 0.014 * Math.sin(v * Math.PI) * h0 * 6;
        const c = Math.cos(a) * h * (Math.cos(a) < 0 ? 0.86 : 1);
        // Its edge slants: the side plates reach farther back than the belly.
        const d = f * 1.34 * v - 0.03 * v * (Math.cos(a) ** 2 - 0.4) * (h0 / 0.1);
        return [Math.sin(a) * h * 0.72, y0 - Math.sin(g0) * d + Math.cos(g0) * c, z0 - Math.cos(g0) * d - Math.sin(g0) * c];
      }, 1 + i),
    );
    z -= Math.cos(g) * f;
    y -= Math.sin(g) * f;
    g += 0.085;
  });
  // Its tail: five blades, open like a fan.
  const hoja = (abre: number, largo: number, ancho: number, cae: number): void => {
    l.push(
      lamina(fina ? 8 : 1, fina ? 18 : 2, PARTE.cola, (u, v0) => {
        const v = fina ? 1 - (1 - v0) ** 1.9 : v0;
        // Narrow at its foot, wide past its half, its end round.
        const w = ancho * (0.22 + 0.78 * suave(0, 0.62, v)) * Math.sqrt(Math.max(fina ? 0 : 0.2, 1 - Math.max(0, (v - 0.72) / 0.28) ** 2)) * (u * 2 - 1);
        const d = largo * v;
        const gg = g + cae;
        // (each blade leans on its side, the more the farther out: it is seen from the side too)
        const ladea = Math.sign(abre) * Math.min(0.85, Math.abs(abre) * 2.4);
        const fuera = Math.sin(abre) * d + Math.cos(abre) * Math.cos(ladea) * w;
        const atras = Math.cos(abre) * d - Math.sin(abre) * w;
        return [fuera, y - Math.sin(gg) * atras - Math.sin(ladea) * w + 0.008 * (1 - (u * 2 - 1) ** 2), z - Math.cos(gg) * atras];
      }, 7),
    );
  };
  hoja(0, 0.23, 0.042, 0.3);
  for (const s of [1, -1]) {
    hoja(s * 0.3, 0.29, 0.053, 0.02);
    hoja(s * 0.58, 0.28, 0.056, 0.62);
  }
  // Its legs: seven pairs, each with its knee, reaching down and back.
  for (let i = 0; i < 7; i++)
    for (const s of [1, -1]) {
      const z0 = 0.262 - i * 0.047;
      const cadera = V(s * 0.03, -0.072, z0);
      const abre = 0.118 + 0.014 * Math.sin(i * 1.3);
      const rodilla = V(s * abre, -0.128, z0 + 0.052 - i * 0.02);
      const pie = V(s * (abre + 0.05), -0.3 + 0.01 * Math.abs(i - 3), z0 + 0.07 - i * 0.043);
      const c = new THREE.CatmullRomCurve3([cadera, rodilla, rodilla.clone().lerp(pie, 0.5).add(V(s * 0.03, 0.006, 0.006)), pie]);
      l.push(tubo(c, fina ? 26 : 2, fina ? 8 : 3, (v) => (fina ? 1 : 1.5) * (0.0008 + 0.0145 * (1 - v) ** 0.62 + 0.0035 * Math.exp(-(((v - 0.33) / 0.05) ** 2)) - 0.004 * Math.exp(-(((v - 0.42) / 0.05) ** 2))), PARTE.pata, i + (s > 0 ? 0 : 0.5)));
    }
  // Its swimmerets, under its rings.
  for (let i = 0; i < 4; i++)
    for (const s of [1, -1]) {
      const z0 = -0.075 - i * 0.08;
      const y0 = -0.088 - i * 0.008;
      l.push(tubo(new THREE.QuadraticBezierCurve3(V(s * 0.03, y0 + 0.012, z0), V(s * 0.045, y0 - 0.03, z0 - 0.005), V(s * 0.045, y0 - 0.065 + i * 0.006, z0 - 0.05)), fina ? 10 : 1, fina ? 6 : 3, (v) => 0.0006 + 0.0095 * (1 - v) ** 0.7, PARTE.pata, 8 + i));
    }
  // Its four long feelers, up from its snout and back over it.
  for (const s of [1, -1]) {
    const an = (p: readonly THREE.Vector3[], r: number) => l.push(tubo(new THREE.CatmullRomCurve3([...p]), fina ? 60 : 5, fina ? 6 : 3, (v) => (fina ? 1 : 1.6) * r * (1 - 0.9 * v), PARTE.antena, s));
    an([V(s * 0.01, 0.018, 0.45), V(s * 0.05, 0.09, 0.485), V(s * 0.15, 0.17, 0.41), V(s * 0.31, 0.2, 0.2), V(s * 0.44, 0.15, -0.03), V(s * 0.52, 0.05, -0.22)], 0.0068);
    an([V(s * 0.01, 0.02, 0.455), V(s * 0.03, 0.12, 0.49), V(s * 0.09, 0.215, 0.43), V(s * 0.2, 0.268, 0.24), V(s * 0.31, 0.255, 0.02), V(s * 0.4, 0.19, -0.2)], 0.006);
  }
  // Its jaw, under its snout.
  l.push(
    lamina(fina ? 14 : 4, fina ? 10 : 2, PARTE.concha, (u, v) => {
      const a = u * TAU;
      const r = Math.sqrt(Math.max(0, 1 - (1 - v) ** 2)) * 0.028 * (1 + 0.5 * v);
      return [Math.sin(a) * r * 1.1, -0.036 - 0.012 * v + Math.cos(a) * r * 0.62, 0.392 - 0.13 * v];
    }, 8),
  );
  // Its eyes, two suns.
  for (const s of [1, -1]) l.push(marca(new THREE.SphereGeometry(0.027, fina ? 18 : 6, fina ? 14 : 4).translate(s * 0.04, 0.05, 0.335), PARTE.ojo, s));
  return une(l);
}
