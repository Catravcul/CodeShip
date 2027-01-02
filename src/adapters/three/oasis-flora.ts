import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ARBOL, ISLAS, MIRADOR, REPISAS } from "@modules/oasis/data/oasis";
import { orilla, pozaEn, repartir, ruido, suelo, techo, travertino } from "@modules/oasis/domain/caverna";
import { bajoLaRonda } from "./oasis-roca";
import { detalle } from "./detalle-mundo";
import { conFundido } from "./fundido";
import { chispas, halo, luzEn, materialRoca, RELOJ } from "./oasis-luz";

/**
 * LO QUE CRECE EN EL OASIS (láminas 1000003260 y 1000003258): el gran árbol violeta, los árboles sombrilla, las setas y el
 * micelio que brillan, las flores del mirador, los corales de cristal del fondo y las lámparas de hilos que cuelgan de la
 * bóveda. Real: los hongos bioluminiscentes (más de 100 especies; la luz verdeazul de Mycena chlorophos, hacia 520–530 nm:
 * Desjardin et al. 2008, Photochem. Photobiol. Sci. 7: 170–182) y los hilos pegajosos y luminosos de las larvas
 * Arachnocampa en las cuevas de Waitomo (Meyer-Rochow 2007). Ficción: sus tamaños, los violetas y que den luz a un oasis.
 */
type V = readonly [number, number, number];
const v3 = (p: V): THREE.Vector3 => new THREE.Vector3(...p);
const TAU = Math.PI * 2;
const azar = (i: number, j = 0): number => {
  const s = Math.sin(i * 53.17 + j * 97.31) * 24634.6345;
  return s - Math.floor(s);
};

/** Paints a geometry from one colour at its foot to another at its top (over 1: it glows), ready to merge. */
function pinta(g0: THREE.BufferGeometry, bajo: number, alto: number, luz = 1): THREE.BufferGeometry {
  const g = g0.index ? g0.toNonIndexed() : g0;
  for (const k of Object.keys(g.attributes)) if (k !== "position") g.deleteAttribute(k);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  const p = g.attributes.position as THREE.BufferAttribute;
  const c = new Float32Array(p.count * 3);
  const a = new THREE.Color(bajo);
  const b = new THREE.Color(alto);
  const q = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    q.copy(a).lerp(b, (p.getY(i) - min.y) / (max.y - min.y || 1)).multiplyScalar(luz);
    c.set([q.r, q.g, q.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}
const une = (ps: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(ps)!;
/** A tube through points, thinner to its end. */
function rama(ps: readonly THREE.Vector3[], r0: number, r1: number, lados = 6, n = ps.length * 3): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3([...ps]);
  const g = new THREE.TubeGeometry(c, n, 1, lados, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  const q = new THREE.Vector3();
  const o = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, o);
    const r = r0 + (r1 - r0) * (i / n) ** 0.8;
    for (let j = 0; j <= lados; j++) {
      const k = i * (lados + 1) + j;
      q.fromBufferAttribute(p, k).sub(o).multiplyScalar(r * (1 - 0.2 * (j % 2))).add(o);
      p.setXYZ(k, q.x, q.y, q.z);
    }
  }
  return g;
}
/** A leaf: a folded diamond from `en` along `d`. */
function hoja(en: THREE.Vector3, d: THREE.Vector3, largo: number, ancho: number, cae = 0.3): THREE.BufferGeometry {
  const u = d.clone().normalize();
  const l = new THREE.Vector3().crossVectors(u, new THREE.Vector3(0.05, 1, 0.02)).normalize().multiplyScalar(ancho / 2);
  const m = en.clone().addScaledVector(u, largo * 0.5).add(new THREE.Vector3(0, -cae * largo * 0.15, 0));
  const f = en.clone().addScaledVector(u, largo).add(new THREE.Vector3(0, -cae * largo, 0));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([en, m.clone().add(l), f, en, f, m.clone().sub(l)].flatMap((q) => [q.x, q.y, q.z]), 3));
  return g;
}

/** Vertex colours, both faces, its glow never lost in the fog of a dark cave. */
const materialVivo = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });

// ── The great tree ──────────────────────────────────────────────────────────────────────────────────────────────────
/** An umbrella as wide as it is tall (the plate): a waisted trunk of twisted stems, boughs that fan out, a flat crown in tiers. */
export function granArbol(): THREE.Group {
  const root = new THREE.Group();
  root.name = "gran-arbol";
  const y0 = suelo(ARBOL.x, ARBOL.z)!;
  root.position.set(ARBOL.x, y0, ARBOL.z);
  const H = ARBOL.alto;
  const R = ARBOL.copa;
  const partes: THREE.BufferGeometry[] = [];
  const puntas: THREE.Vector3[] = [];
  const RAMAS = 13;
  for (let i = 0; i < RAMAS; i++) {
    const a = (i / RAMAS) * TAU;
    const en = (r: number, k: number, g: number): THREE.Vector3 => new THREE.Vector3(Math.cos(a + g) * r, H * k, Math.sin(a + g) * r);
    const lejos = R * (0.5 + 0.2 * azar(i, 1));
    const p = [en(19, -0.03, 0), en(12, 0.04, 0.12), en(7.6, 0.17, 0.45), en(7.2, 0.3, 0.8), en(12, 0.44, 1.02), en(lejos * 0.52, 0.6, 1.12), en(lejos, 0.74 + 0.05 * azar(i, 2), 1.15)];
    partes.push(pinta(rama(p, 4.2, 1.5, 7, 28), 0x3a2a6a, 0x9a7cf0, 1.1));
    const fin = p.at(-1)!;
    const s = a + 1.15;
    for (let j = 0; j < 5; j++) {
      const b = s + (j - 2) * 0.42;
      const l = R * (0.2 + 0.2 * azar(i, j + 5));
      const q = fin.clone().add(new THREE.Vector3(Math.cos(b) * l, H * (0.03 + 0.08 * azar(j, i)), Math.sin(b) * l));
      partes.push(pinta(rama([p.at(-2)!.clone().lerp(fin, 0.5), fin.clone().lerp(q, 0.45).add(new THREE.Vector3(0, 3, 0)), q], 1.35, 0.35, 5, 7), 0x7a5ad8, 0xc0a8ff, 1.15));
      puntas.push(q);
    }
    puntas.push(fin);
    // Its roots, over the edge of the plateau's top.
    const e = a + 0.3 * azar(i, 9);
    partes.push(pinta(rama([new THREE.Vector3(Math.cos(e) * 14, 5, Math.sin(e) * 14), new THREE.Vector3(Math.cos(e + 0.1) * 27, 1.8, Math.sin(e + 0.1) * 27), new THREE.Vector3(Math.cos(e - 0.05) * 42, 0.4, Math.sin(e - 0.05) * 42), new THREE.Vector3(Math.cos(e + 0.12) * 58, -2, Math.sin(e + 0.12) * 58)], 2.8, 0.6, 6, 12), 0x2c2148, 0x54428a));
  }
  root.add(new THREE.Mesh(une(partes), materialRoca(THREE.DoubleSide)));
  // The crown: tufts of leaves in flat tiers, deep violet at the skirt and pale blue where the light comes through.
  const mechon = une(Array.from({ length: 10 }, (_, i) => {
    const a = i * 2.4;
    const alto = 1 - (2 * (i + 0.5)) / 10;
    const d = new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - alto * alto), alto * 0.6, Math.sin(a) * Math.sqrt(1 - alto * alto));
    return hoja(d.clone().multiplyScalar(0.15), d, 1, 0.66, 0.3);
  }));
  const blanco = pinta(mechon, 0x8a78cc, 0xffffff);
  const copa: { p: THREE.Vector3; t: number }[] = [];
  for (const q of puntas) for (let k = 0; k < 9; k++) copa.push({ p: q.clone().add(new THREE.Vector3((azar(copa.length, 1) - 0.5) * 30, (azar(copa.length, 2) - 0.3) * 9, (azar(copa.length, 3) - 0.5) * 30)), t: 5.5 + 5 * azar(copa.length, 4) });
  const M = 1500;
  for (let i = 0; i < M; i++) {
    const r = Math.sqrt((i + 0.5) / M);
    const a = i * 2.39996;
    // Clumped: the crown is many flat clouds side by side, with gaps of light between them.
    const nube = ruido(Math.cos(a) * r * 5.5 + 9, Math.sin(a) * r * 5.5 + 9);
    if (nube < 0.32 && r > 0.35) continue;
    const borde = 1 + 0.13 * Math.sin(a * 5) + 0.08 * Math.sin(a * 11);
    copa.push({ p: new THREE.Vector3(Math.cos(a) * r * R * borde, H * (1.0 - 0.27 * r ** 2.2) + 11 * (nube - 0.5) + 2 * azar(i, 12), Math.sin(a) * r * R * borde), t: 6 + 5 * azar(i, 13) });
  }
  const hojas = new THREE.InstancedMesh(blanco, materialVivo(), copa.length);
  const m4 = new THREE.Matrix4();
  const e = new THREE.Euler();
  const c = new THREE.Color();
  copa.forEach((h, i) => {
    m4.compose(h.p, new THREE.Quaternion().setFromEuler(e.set(azar(i, 21) * 0.5, azar(i, 22) * TAU, azar(i, 23) * 0.5)), new THREE.Vector3(h.t, h.t * 0.7, h.t));
    hojas.setMatrixAt(i, m4);
    const k = Math.max(0, Math.min(1, 1 - Math.hypot(h.p.x, h.p.z) / R));
    const v = azar(i, 24);
    c.setHSL(0.775 - 0.17 * k - 0.06 * v, 0.88, 0.38 + 0.14 * k + 0.16 * v * v);
    hojas.setColorAt(i, c);
  });
  root.add(hojas);
  // Threads of light hanging from the crown, its motes, and its glow: blue at the heart, violet round it.
  root.add(hilos(puntas.flatMap((q, i) => [0, 1, 2].map((k) => ({ p: q.clone().add(new THREE.Vector3((azar(i, k) - 0.5) * 22, -2, (azar(k, i) - 0.5) * 22)), l: 9 + 24 * azar(i + 3, k) }))), 0xa895ff));
  root.add(chispas(Array.from({ length: 520 }, (_, i) => {
    const r = Math.sqrt(azar(i, 31)) * R * 1.1;
    return { x: Math.cos(i * 2.4) * r, y: 8 + azar(i, 32) * H * 0.95, z: Math.sin(i * 2.4) * r, c: new THREE.Color().setHSL(0.58 + 0.2 * azar(i, 33), 0.9, 0.62), t: 0.7 + 1.1 * azar(i, 34) };
  }), 0.6, 2.2));
  root.add(halo(0, H * 0.8, 0, 380, 0x7a4dff, 0.4), halo(0, H * 0.6, 12, 150, 0x58a8ff, 0.75), halo(0, H * 0.3, 20, 70, 0xffa04a, 0.35));
  return root;
}

/**
 * A living parasol 1 m tall (the plate's): a bone stem that opens into ribs, and over them a shell of panes that holds the
 * light: `centro` where it is brightest, `medio`, and `borde` at the rim.
 */
function paraguas(centro: number, medio: number, borde: number): THREE.BufferGeometry {
  const ps: THREE.BufferGeometry[] = [pinta(rama([v3([0, -0.05, 0]), v3([0.03, 0.2, 0]), v3([0, 0.48, 0]), v3([0, 0.64, 0])], 0.05, 0.035, 7, 8), 0x7a5a40, 0xffd09a, 0.9)];
  const N = 12;
  const R = 0.66;
  const alto = (k: number): number => 0.99 - 0.33 * k ** 2.3;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    const en = (k: number, y: number): THREE.Vector3 => new THREE.Vector3(Math.cos(a) * R * k, y, Math.sin(a) * R * k);
    ps.push(pinta(rama([en(0.03, 0.56), en(0.26, 0.76), en(0.68, alto(0.68) - 0.03), en(1.01, alto(1) - 0.01)], 0.017, 0.006, 4, 8), 0xe0a060, 0xffe8c0, 1.1));
    // Over the shell too, its leads.
    ps.push(pinta(rama([en(0.04, alto(0) + 0.015), en(0.4, alto(0.4) + 0.018), en(0.75, alto(0.75) + 0.018), en(1.01, alto(1) + 0.01)], 0.008, 0.005, 3, 8), 0xffd0a0, 0xfff0d8, 0.9));
  }
  const pos: number[] = [];
  const col: number[] = [];
  const [cc, cm, cb] = [new THREE.Color(centro), new THREE.Color(medio), new THREE.Color(borde)];
  const c = new THREE.Color();
  const K = 8;
  const en = (u: number, w: number): THREE.Vector3 => {
    const a = (u / (N * 2)) * TAU;
    const k = w / K;
    // Between its ribs it sags a little and its rim is scalloped.
    const s = u % 2 ? 1 : 0;
    const r = R * k * (1 - 0.05 * s * k ** 3);
    return new THREE.Vector3(Math.cos(a) * r, alto(k) - 0.012 * s * k, Math.sin(a) * r);
  };
  for (let i = 0; i < N * 2; i++)
    for (let j = 0; j < K; j++) {
      const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]] as const;
      // (each pane its own glint, as leaded glass)
      const vidrio = 0.72 + 0.5 * azar(i, j + 60);
      for (const [u, w] of q) {
        const x = en(u, w);
        const k = w / K;
        if (k < 0.45) c.copy(cc).lerp(cm, k / 0.45);
        else c.copy(cm).lerp(cb, (k - 0.45) / 0.55);
        pos.push(x.x, x.y, x.z);
        col.push(c.r * vidrio, c.g * vidrio, c.b * vidrio);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return une([...ps, g]);
}

/** The parasols of the ledges and the shores, violet, blue or amber, each with its light and its threads. */
export function paraguasOasis(): THREE.Group {
  const root = new THREE.Group();
  root.name = "paraguas";
  const en = [
    ...repartir(76, 301, (x, z, y) => seco(x, z, y) && y > 2 && Math.hypot(x - ARBOL.x, z - ARBOL.z) > 84 && Math.hypot(x - MIRADOR.x, z - MIRADOR.z) > 50 && techo(x, z) - y > 60).map((p) => ({ ...p, t: 14 + 26 * p.k ** 1.6 })),
    // Two by the ledge where she arrives, framing the view (the plate).
    ...[[MIRADOR.x - 34, MIRADOR.z - 2, 27], [MIRADOR.x + 37, MIRADOR.z + 2, 22]].map(([x, z, t]) => ({ x: x!, z: z!, y: suelo(x!, z!)!, k: 0.5, t: t! })),
  ];
  const CLASES = [
    { g: paraguas(0xffc890, 0xc070ff, 0x5a28c8), luz: 0xa860ff },
    { g: paraguas(0xfff4d0, 0xffb055, 0xc85a1c), luz: 0xff9a3c },
    { g: paraguas(0xd8ffff, 0x4fb4ff, 0x2a3fd0), luz: 0x4aa0ff },
  ];
  const m4 = new THREE.Matrix4();
  const c = new THREE.Color();
  const luces: { x: number; y: number; z: number; c: THREE.Color; t: number }[] = [];
  const flecos: { p: THREE.Vector3; l: number }[] = [];
  CLASES.forEach((clase, q) => {
    // (more of the violet ones)
    const suyos = en.filter((_, i) => (i % 6 === 5 ? 0 : i % CLASES.length) === q);
    const m = new THREE.InstancedMesh(clase.g, materialRoca(THREE.DoubleSide), suyos.length);
    suyos.forEach((p, i) => {
      m4.compose(new THREE.Vector3(p.x, p.y - 0.3, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16 * (azar(i, 302) - 0.5), p.k * 50, 0.16 * (azar(i, 303) - 0.5))), new THREE.Vector3(p.t * 1.15, p.t, p.t * 1.15));
      m.setMatrixAt(i, m4);
      luces.push({ x: p.x, y: p.y + p.t * 0.74, z: p.z, c: c.set(clase.luz).clone().multiplyScalar(0.42), t: p.t * 1.9 });
      for (let k = 0; k < 12; k++) flecos.push({ p: new THREE.Vector3(p.x + Math.cos(k * 0.5236) * p.t * 0.72, p.y + p.t * 0.66, p.z + Math.sin(k * 0.5236) * p.t * 0.72), l: p.t * (0.06 + 0.2 * azar(i, k)) });
    });
    m.frustumCulled = false;
    root.add(m);
  });
  root.add(chispas(luces, 0.15), hilos(flecos, 0xc8b0ff, 3));
  return root;
}

/** Fine threads of light that sway, each from its point down. */
function hilos(h: readonly { p: THREE.Vector3; l: number }[], color: number, gotas = 5): THREE.LineSegments {
  const pos: number[] = [];
  const k: number[] = [];
  for (const q of h) for (let i = 0; i < gotas; i++) for (const j of [i, i + 1]) {
    pos.push(q.p.x, q.p.y - (q.l * j) / gotas, q.p.z);
    k.push(j / gotas);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aK", new THREE.Float32BufferAttribute(k, 1));
  const o = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uT: RELOJ, uC: { value: new THREE.Color(color) } },
    vertexShader: "attribute float aK; uniform float uT; varying float vK; varying float vL; void main() { vK = aK; vec3 p = position + vec3(sin(uT * 0.7 + position.x + aK * 2.0), 0.0, cos(uT * 0.6 + position.z + aK * 2.0)) * aK * 0.7; vL = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }",
    fragmentShader: "uniform vec3 uC; uniform float uT; varying float vK; varying float vL; void main() { float b = 0.5 + 0.5 * sin(vL * 3.0 + uT); gl_FragColor = vec4(uC * (0.55 + 0.9 * b * b), 0.85 - 0.45 * vK); }",
  }));
  o.renderOrder = 4;
  return o;
}

// ── What grows on the ground ─────────────────────────────────────────────────────────────────────────────────────────
/** (Each has a light version too, `lejos`, for those far away: the same outline and colours in a few faces.) */
/** An umbrella tree 1 m tall: a leaning trunk that forks into a flat crown of clumps (the islands of the plate). */
function sombrilla(copaBaja: number, copaAlta: number, lejos: boolean): THREE.BufferGeometry {
  const ps: THREE.BufferGeometry[] = [pinta(rama([v3([0, -0.05, 0]), v3([0.04, 0.3, 0.02]), v3([-0.02, 0.62, 0])], 0.055, 0.03, lejos ? 3 : 6, lejos ? 2 : 6), 0x4a3a34, 0x8a6a4a)];
  const bolas = lejos ? 9 : 26;
  for (let i = 0; i < (lejos ? 0 : 6); i++) {
    const a = (i / 6) * TAU;
    const f: V = [Math.cos(a) * 0.32, 0.84 + 0.04 * (i % 2), Math.sin(a) * 0.32];
    ps.push(pinta(rama([v3([-0.02, 0.58, 0]), v3([f[0] * 0.45, 0.74, f[2] * 0.45]), v3(f)], 0.024, 0.009, 4, 5), 0x7a5a40, 0x8a6a4a));
  }
  for (let i = 0; i < bolas; i++) {
    const r = Math.sqrt((i + 0.5) / bolas) * (lejos ? 0.44 : 0.5);
    const a = i * 2.39996;
    const b = new THREE.IcosahedronGeometry(lejos ? 0.21 : 0.13, 0).scale(1.15, 0.5, 1.15).rotateY(i).translate(Math.cos(a) * r, 0.94 - 0.24 * r * r, Math.sin(a) * r);
    ps.push(pinta(b, copaBaja, copaAlta));
  }
  return une(ps);
}
/** A mushroom 1 m tall: a bent stem, a cap with its skirt; the gills under it give the light. */
function seta(lejos: boolean, pie: number, sombrero: number, laminas: number, ancho = 0.42, plano = 0.5): THREE.BufferGeometry {
  const gajos = lejos ? 5 : 11;
  const perfil = (lejos ? [0, 0.7, 1] : [0, 0.35, 0.7, 0.94, 1]).map((k) => new THREE.Vector2(ancho * k, 1 - plano * ancho * k ** 2.4));
  const bajo = [new THREE.Vector2(ancho, 1 - plano * ancho), new THREE.Vector2(0.05, 0.95 - plano * ancho * 0.35)];
  return une([
    pinta(rama([v3([0, -0.05, 0]), v3([0.05, 0.45, 0]), v3([0, 0.92, 0])], 0.06, 0.04, lejos ? 3 : 6, lejos ? 1 : 5), pie, laminas, 0.9),
    pinta(new THREE.LatheGeometry(perfil, gajos), sombrero, sombrero, 1),
    pinta(new THREE.LatheGeometry(bajo, gajos), laminas, laminas, 1.25),
  ]);
}
const corro = (g: THREE.BufferGeometry, n: number, r: number): THREE.BufferGeometry =>
  une(Array.from({ length: n }, (_, i) => {
    const k = 0.45 + 0.55 * azar(i, 41);
    return g.clone().scale(k, k, k).rotateY(i * 2).rotateX(0.15 * (azar(i, 42) - 0.5)).translate(Math.cos(i * 2.4) * r * Math.sqrt(i / n), 0, Math.sin(i * 2.4) * r * Math.sqrt(i / n));
  }));
function helecho(bajo: number, alto: number, n = 9, cae = 0.55): THREE.BufferGeometry {
  return une(Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + azar(i, 51) * 0.4;
    return pinta(hoja(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a), 0.9 + 0.7 * azar(i, 52), Math.sin(a)), 1, 0.2, cae), bajo, alto);
  }));
}
function flor(lejos: boolean, petalo: number, centro: number): THREE.BufferGeometry {
  return une([
    ...(lejos ? [] : [pinta(rama([v3([0, 0, 0]), v3([0.04, 0.35, 0]), v3([0, 0.72, 0])], 0.018, 0.012, 4, 3), 0x3c6a34, 0x6a9a4a)]),
    ...Array.from({ length: 6 }, (_, i) => pinta(hoja(new THREE.Vector3(0, 0.72, 0), new THREE.Vector3(Math.cos((i / 6) * TAU), 0.75, Math.sin((i / 6) * TAU)), 0.42, 0.24, 0.25), petalo, petalo)),
    ...(lejos ? [] : [pinta(new THREE.IcosahedronGeometry(0.07, 0).translate(0, 0.8, 0), centro, centro, 1.3)]),
    ...[0, 1, 2].map((i) => pinta(hoja(new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(Math.cos(i * 2.1), 0.6, Math.sin(i * 2.1)), 0.45, 0.13, 0.4), 0x2f5a30, 0x6aa04a)),
  ]);
}
/** A branching crystal, as a coral (by the eastern wall and under the water). */
function coral(lejos: boolean, bajo: number, alto: number, luz = 1): THREE.BufferGeometry {
  const ps: THREE.BufferGeometry[] = [];
  const crece = (p: THREE.Vector3, d: THREE.Vector3, l: number, r: number, n: number, s: number): void => {
    const q = p.clone().addScaledVector(d, l);
    ps.push(rama([p, p.clone().lerp(q, 0.5).add(new THREE.Vector3(0.02, 0, 0.02)), q], r, r * 0.6, lejos ? 3 : 4, lejos ? 1 : 2));
    if (n) for (let i = 0; i < 3; i++) crece(q, d.clone().add(new THREE.Vector3(azar(s, i) - 0.5, 0.25 * azar(s, i + 5), azar(s, i + 9) - 0.5).multiplyScalar(1.7)).normalize(), l * 0.72, r * 0.6, n - 1, s * 3 + i + 1);
  };
  for (let i = 0; i < 3; i++) crece(new THREE.Vector3(0, -0.03, 0), new THREE.Vector3(Math.cos(i * 2.1) * 0.55, 1, Math.sin(i * 2.1) * 0.55).normalize(), 0.36, 0.042, lejos ? 1 : 2, i + 1);
  return pinta(une(ps.map((g) => (g.index ? g.toNonIndexed() : g))), bajo, alto, luz);
}

interface Siembra {
  /** Its shape near her, and the light one of far away. */
  readonly g: (lejos: boolean) => THREE.BufferGeometry;
  readonly n: number;
  readonly semilla: number;
  readonly talla: readonly [number, number];
  readonly vale: (x: number, z: number, y: number) => boolean;
  /** More of them in some places (the islands, the ledge where she arrives). */
  readonly ademas?: { readonly n: number; readonly zonas: readonly { readonly x: number; readonly z: number; readonly r: number }[]; readonly vale?: (x: number, z: number, y: number) => boolean };
  /** How much of its own light it gives (0: only what falls on it). */
  readonly brilla: number;
}
const seco = (x: number, z: number, y: number): boolean => y > 0.4 && !pozaEn(x, z) && travertino(x, z).falda < 0.25;
const mata = (x: number, z: number, e: number, k: number): boolean => ruido(x / e, z / e + e) > k;

const CERCA = [{ x: MIRADOR.x, z: MIRADOR.z, r: MIRADOR.r + 6 }, ...ISLAS.map((i) => ({ x: i.x, z: i.z, r: i.r })), { x: ARBOL.x, z: ARBOL.z, r: ARBOL.r }];
/** Everything that grows, drawn at the oasis' size (fiction). */
function siembras(): readonly Siembra[] {
  const lejosArbol = (x: number, z: number): boolean => Math.hypot(x - ARBOL.x, z - ARBOL.z) > 34;
  return [
    { g: (l) => sombrilla(0x2f5a34, 0x9acc5a, l), n: 0, semilla: 61, talla: [9, 24], brilla: 0.14, vale: (_x, _z, y) => y > 1.2, ademas: { n: 24, zonas: ISLAS.map((i) => ({ ...i, r: i.r * 0.8 })) } },
    { g: (l) => sombrilla(0x24483a, 0x6fae5a, l), n: 150, semilla: 62, talla: [8, 20], brilla: 0.12, vale: (x, z, y) => seco(x, z, y) && lejosArbol(x, z) && mata(x, z, 70, 0.52) && Math.hypot(x - MIRADOR.x, z - MIRADOR.z) > 60, ademas: { n: 60, zonas: REPISAS, vale: seco } },
    { g: (l) => seta(l, 0x6a4f9a, 0x7a3fd0, 0xe39bff), n: 170, semilla: 63, talla: [2.5, 8.5], brilla: 0.75, vale: (x, z, y) => seco(x, z, y) && mata(x, z, 38, 0.55), ademas: { n: 26, zonas: CERCA, vale: (x, z, y) => seco(x, z, y) && Math.hypot(x - MIRADOR.x, z - MIRADOR.z + 34) > 7 } },
    { g: (l) => corro(seta(l, 0x2fa8b0, 0x35d6e0, 0xa8fff4, 0.3, 0.9), l ? 3 : 7, 0.9), n: 520, semilla: 64, talla: [0.5, 1.5], brilla: 0.95, vale: (x, z, y) => seco(x, z, y) && mata(x, z, 22, 0.5), ademas: { n: 190, zonas: CERCA, vale: seco } },
    { g: (l) => corro(seta(l, 0xb98a2e, 0xffb52e, 0xffe08a, 0.34, 0.7), l ? 3 : 6, 0.8), n: 300, semilla: 65, talla: [0.35, 0.9], brilla: 0.8, vale: (x, z, y) => seco(x, z, y) && mata(x + 90, z, 26, 0.55), ademas: { n: 90, zonas: CERCA, vale: seco } },
    { g: (l) => helecho(0x1f4a3a, 0x7ad06a), n: 1500, semilla: 66, talla: [0.8, 2.6], brilla: 0.12, vale: (x, z, y) => seco(x, z, y) && mata(x, z, 17, 0.4), ademas: { n: 420, zonas: CERCA, vale: seco } },
    { g: (l) => helecho(0x4a2a70, 0xd884ff, 8, 0.25), n: 620, semilla: 67, talla: [0.6, 2], brilla: 0.45, vale: (x, z, y) => seco(x, z, y) && mata(x - 60, z, 19, 0.5), ademas: { n: 200, zonas: CERCA, vale: seco } },
    { g: (l) => flor(l, 0xff78c8, 0xffe07a), n: 620, semilla: 68, talla: [0.6, 1.5], brilla: 0.45, vale: (x, z, y) => seco(x, z, y) && mata(x, z - 80, 24, 0.52), ademas: { n: 240, zonas: CERCA, vale: seco } },
    { g: (l) => flor(l, 0xa884ff, 0xbff8ff), n: 620, semilla: 69, talla: [0.6, 1.6], brilla: 0.55, vale: (x, z, y) => seco(x, z, y) && mata(x + 40, z + 60, 24, 0.52), ademas: { n: 240, zonas: CERCA, vale: seco } },
    { g: (l) => coral(l, 0x4a2f9a, 0xc78bff, 1.1), n: 150, semilla: 70, talla: [3, 9], brilla: 0.6, vale: (x, z, y) => seco(x, z, y) && x > 230 && mata(x, z, 30, 0.42) },
    { g: (l) => helecho(0x2c4a1c, 0xa8cc50, 7, 0.7), n: 5200, semilla: 75, talla: [0.35, 1.1], brilla: 0.1, vale: (x, z, y) => seco(x, z, y) && (mata(x, z, 9, 0.35) || Math.hypot(x - MIRADOR.x, z - MIRADOR.z) < 60), ademas: { n: 2600, zonas: CERCA, vale: seco } },
    { g: (l) => corro(seta(l, 0x9a5ad0, 0xc46cff, 0xffc0ff, 0.5, 0.35), l ? 3 : 6, 0.9), n: 420, semilla: 76, talla: [0.9, 2.6], brilla: 0.85, vale: (x, z, y) => seco(x, z, y) && mata(x + 10, z - 30, 16, 0.55), ademas: { n: 150, zonas: CERCA, vale: seco } },
    // Under the water.
    { g: (l) => corro(seta(l, 0x4ad8f0, 0x9ffcff, 0xd8ffff, 0.13, 0.6).scale(0.5, 1, 0.5), l ? 5 : 11, 0.55), n: 620, semilla: 77, talla: [0.9, 2.6], brilla: 1, vale: (x, z, y) => y < -2 && orilla(x, z) < 0.97 && mata(x, z + 20, 15, 0.45) },
    { g: (l) => coral(l, 0x1a6a80, 0x8ffff0, 1.1), n: 170, semilla: 71, talla: [1.6, 5], brilla: 0.75, vale: (x, z, y) => y < -4 && orilla(x, z) < 0.95 && mata(x, z, 24, 0.42) },
    { g: (l) => corro(seta(l, 0x2a90a8, 0x3fe0ff, 0xc8ffff, 0.32, 0.9), l ? 4 : 8, 1), n: 420, semilla: 72, talla: [0.5, 1.4], brilla: 1, vale: (x, z, y) => y < -2.5 && orilla(x, z) < 0.97 && mata(x, z, 18, 0.42) },
    { g: (l) => helecho(0x0f5a5a, 0x5fe8c0, 7, -0.15), n: 700, semilla: 73, talla: [1, 3.8], brilla: 0.35, vale: (x, z, y) => y < -3 && orilla(x, z) < 0.96 && mata(x + 30, z, 21, 0.42) },
    { g: (l) => corro(pinta(new THREE.IcosahedronGeometry(0.3, l ? 0 : 2).translate(0, 0.25, 0), 0xffb45a, 0xfff0c0, 1.1), l ? 3 : 7, 0.8), n: 120, semilla: 74, talla: [0.5, 1.5], brilla: 0.85, vale: (x, z, y) => y < -5 && mata(x, z + 50, 27, 0.5) },
  ];
}

/** Up to where each is drawn with all its detail, m, and how many times its size away the small ones are still seen. */
const DETALLE_M = 75;
const SE_VE = 150;
/** Each changes from one to the other over this many metres (fundido.ts). */
const BANDA_M = 25;
/** How far she goes before what is near her is worked out again, m. */
const PASO_M = 8;

/** One kind's plants: those near her in detail, the others in their light shape, and the small ones far away not at all. */
class Mata {
  readonly cerca: THREE.InstancedMesh;
  readonly lejos: THREE.InstancedMesh;
  constructor(s: Siembra, mat: readonly [THREE.Material, THREE.Material], private readonly p: Float32Array, private readonly m: Float32Array, private readonly c: Float32Array) {
    const n = p.length / 4;
    const malla = (lejos: boolean): THREE.InstancedMesh => {
      const o = new THREE.InstancedMesh(s.g(lejos), mat[lejos ? 1 : 0], Math.max(1, n));
      o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 3), 3);
      o.frustumCulled = false;
      return o;
    };
    this.cerca = malla(false);
    this.lejos = malla(true);
  }
  reparte(o: { readonly x: number; readonly y: number; readonly z: number }): void {
    const n = [0, 0];
    const mallas = [this.cerca, this.lejos];
    const det = detalle().plantas;
    for (let i = 0; i < this.p.length / 4; i++) {
      const t = this.p[i * 4 + 3]!;
      const d = Math.hypot(this.p[i * 4]! - o.x, this.p[i * 4 + 1]! - o.y, this.p[i * 4 + 2]! - o.z);
      // (With what she can go before this is worked out again: the edge of each is its material's.)
      if (d > t * SE_VE * det + PASO_M) continue;
      const hasta = (DETALLE_M + t * 4) * det;
      for (const q of [0, 1] as const) {
        if (q ? d < hasta - BANDA_M - PASO_M : d > hasta + PASO_M) continue;
        const k = n[q]!++;
        mallas[q]!.instanceMatrix.array.set(this.m.subarray(i * 16, i * 16 + 16), k * 16);
        mallas[q]!.instanceColor!.array.set(this.c.subarray(i * 3, i * 3 + 3), k * 3);
      }
    }
    mallas.forEach((g, q) => {
      g.count = n[q]!;
      g.visible = g.count > 0;
      g.instanceMatrix.clearUpdateRanges();
      g.instanceMatrix.addUpdateRange(0, g.count * 16);
      g.instanceMatrix.needsUpdate = true;
      g.instanceColor!.clearUpdateRanges();
      g.instanceColor!.addUpdateRange(0, g.count * 3);
      g.instanceColor!.needsUpdate = true;
    });
  }
}

export interface FloraOasis {
  readonly root: THREE.Group;
  /** What is in detail and what is not, from where it is seen. */
  update(o: { readonly x: number; readonly y: number; readonly z: number }): void;
}

export function floraOasis(): FloraOasis {
  const root = new THREE.Group();
  root.name = "flora";
  const roca = materialRoca(THREE.DoubleSide);
  const k = detalle().plantas;
  const funde = (papel: "cerca" | "lejos"): THREE.Material => conFundido(roca, { papel, hasta: `(${DETALLE_M.toFixed(1)} + fT * 4.0) * ${k.toFixed(2)}`, banda: BANDA_M, seVe: `fT * ${(SE_VE * k).toFixed(1)}` });
  const mat = [funde("cerca"), funde("lejos")] as const;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const Y = new THREE.Vector3(0, 1, 0);
  const l = new THREE.Color();
  const matas = siembras().map((s) => {
    const en = [...repartir(s.n, s.semilla, s.vale), ...(s.ademas ? repartir(s.ademas.n, s.semilla + 200, s.ademas.vale ?? s.vale, s.ademas.zonas) : [])];
    const [ps, ms, cs] = [new Float32Array(en.length * 4), new Float32Array(en.length * 16), new Float32Array(en.length * 3)];
    en.forEach((p, i) => {
      const t = s.talla[0] + (s.talla[1] - s.talla[0]) * p.k ** 1.8;
      m4.compose(new THREE.Vector3(p.x, p.y - 0.05, p.z), q.setFromAxisAngle(Y, p.k * 61), new THREE.Vector3(t, t * (0.85 + 0.3 * azar(i, s.semilla)), t));
      m4.toArray(ms, i * 16);
      luzEn(p.x, p.y + t * 0.6, p.z, 0, 0.6, 0, l);
      const b = s.brilla;
      l.setRGB(l.r * (1 - b) * 1.35 + b, l.g * (1 - b) * 1.35 + b, l.b * (1 - b) * 1.35 + b).toArray(cs, i * 3);
      ps.set([p.x, p.y, p.z, t], i * 4);
    });
    const m = new Mata(s, mat, ps, ms, cs);
    root.add(m.cerca, m.lejos);
    return m;
  });
  root.add(alfombra());
  const en = new THREE.Vector3(Infinity, 0, 0);
  return {
    root,
    update(o) {
      if (Math.hypot(o.x - en.x, o.y - en.y, o.z - en.z) < PASO_M) return;
      en.set(o.x, o.y, o.z);
      for (const m of matas) m.reparte(o);
    },
  };
}

/** Roots and mycelium that glow like embers across the ledge where she arrives, and the vines that hang over its edge. */
function alfombra(): THREE.Mesh {
  const ps: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + azar(i, 81) * 0.4;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k < 7; k++) {
      const r = 13 + k * 7;
      const b = a + 0.35 * Math.sin(k * 1.3 + i);
      const x = MIRADOR.x + Math.cos(b) * r;
      const z = MIRADOR.z + Math.sin(b) * r;
      pts.push(new THREE.Vector3(x, (suelo(x, z) ?? 0) + 0.1, z));
    }
    ps.push(pinta(rama(pts, i % 3 ? 0.42 : 0.14, 0.07, 5, 24), i % 3 ? 0x3c2618 : 0xff8a2c, i % 3 ? 0x5a3a22 : 0xffc860));
  }
  return new THREE.Mesh(une(ps), materialRoca(THREE.DoubleSide));
}

// ── What hangs from the vault ────────────────────────────────────────────────────────────────────────────────────────
export function lamparasOasis(): THREE.Group {
  const root = new THREE.Group();
  root.name = "lamparas";
  // Bells like jellyfish, blue and violet, on long threads.
  const campana = pinta(new THREE.LatheGeometry([[0.02, 0.62], [0.3, 0.55], [0.47, 0.3], [0.5, 0.05], [0.42, -0.06], [0.3, 0.04]].map(([x, y]) => new THREE.Vector2(x, y)), 12), 0xbfe0ff, 0x6a5cff, 1.1);
  const sitios = repartir(74, 91, (x, z, y) => Math.hypot(x, z) < 520 && techo(x, z) - y > 60 && Math.hypot(x - ARBOL.x, z - ARBOL.z) > 130);
  const m = new THREE.InstancedMesh(campana, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.82, depthWrite: false }), sitios.length);
  const m4 = new THREE.Matrix4();
  const c = new THREE.Color();
  const cuerdas: { p: THREE.Vector3; l: number }[] = [];
  const flecos: { p: THREE.Vector3; l: number }[] = [];
  const luces: { x: number; y: number; z: number; c: THREE.Color; t: number }[] = [];
  sitios.forEach((s, i) => {
    const t = 5 + 8 * s.k;
    const top = techo(s.x, s.z);
    // (under the dragon's way, high up)
    const l = bajoLaRonda(s.x, s.z) ? 12 : 14 + 75 * azar(i, 92);
    const y = top - l;
    m4.compose(new THREE.Vector3(s.x, y, s.z), new THREE.Quaternion(), new THREE.Vector3(t, t, t));
    m.setMatrixAt(i, m4);
    c.setHSL(0.55 + 0.23 * azar(i, 93), 0.9, 0.66);
    m.setColorAt(i, c);
    cuerdas.push({ p: new THREE.Vector3(s.x, top, s.z), l: l - t * 0.6 });
    for (let k = 0; k < 9; k++) flecos.push({ p: new THREE.Vector3(s.x + Math.cos(k * 0.7) * t * 0.38, y, s.z + Math.sin(k * 0.7) * t * 0.38), l: t * (0.8 + 1.7 * azar(i, k)) });
    luces.push({ x: s.x, y: y + t * 0.2, z: s.z, c: c.clone().multiplyScalar(0.55), t: t * 2.6 });
  });
  m.frustumCulled = false;
  m.renderOrder = 3;
  root.add(m, hilos(cuerdas, 0x3a4a8a, 2), hilos(flecos, 0x8fb4ff, 4), chispas(luces, 0.25));
  // The threads of the glow-worms: a sky of small blue stars on the vault, thicker in some places than others.
  root.add(chispas(repartir(1500, 95, (x, z) => ruido(x / 60, z / 60 + 3) > 0.38).map((s, i) => ({ x: s.x, y: techo(s.x, s.z) - 3 - 9 * azar(i, 96), z: s.z, c: new THREE.Color().setHSL(0.5 + 0.2 * azar(i, 97) ** 2, 0.95, 0.35 + 0.25 * s.k), t: 0.9 + 1.5 * s.k })), 0.35));
  // Lanterns along the brinks of the ledges, amber (who lives there, seen from afar).
  root.add(chispas(repartir(900, 97, (x, z, y) => {
    if (y < 4 || pozaEn(x, z) || travertino(x, z).falda > 0.1) return false;
    const cae = [[6, 0], [-6, 0], [0, 6], [0, -6]].some(([dx, dz]) => y - (suelo(x + dx!, z + dz!) ?? y) > 3.5);
    return cae;
  }).map((s) => ({ x: s.x, y: s.y + 1.2, z: s.z, c: new THREE.Color().setHSL(0.085 + 0.03 * s.k, 1, 0.55), t: 0.9 + 0.8 * s.k })), 0.3));
  // Motes in the air, everywhere she goes.
  root.add(chispas(repartir(900, 98, () => true).map((s, i) => ({ x: s.x, y: Math.max(0, s.y) + 1 + 38 * azar(i, 99) ** 2, z: s.z, c: new THREE.Color().setHSL([0.12, 0.5, 0.75][i % 3]!, 0.9, 0.55), t: 0.18 + 0.3 * s.k })), 0.7, 3));
  return root;
}
