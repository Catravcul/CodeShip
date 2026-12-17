import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MACIZO, rejillaMacizo } from "@modules/sanctuary-one/data/macizo";
import { ICE_FACTS } from "@modules/sanctuary-one/data/hielo-glaciar";
import { LOBES, WATER_Y, capOf, isCoast, lobeRadius } from "@modules/sanctuary-one/data/site";
import { hash, lump, noise3, paintIce } from "./s1-hielo";

/**
 * THE POLE FROM ZERO (Berón 2026-12-17 11:25: «en el glacial pedí que se reconstruyera de 0, pero parece que se han
 * conservado casquetes y se ven planos o irreales en comparación a las nuevas estructuras… se puede proceder a poner en
 * el centro las estructuras de las imágenes como las montañas»; docs/design/santuario1.md «El polo de nuevo»):
 * - the mountains of the middle (data/macizo.ts): Spitsbergen's peaks and ridges round the sphere's west, dark layered
 *   rock with snow on its ledges and in its couloirs, a strandflat at their foot, and a glacier coming down in an icefall
 *   to a calving front of blue ice at the polynya; faceted, one draw call;
 * - the caps redrawn: no more stacks of 5 m boxes with a stepped edge, but their real outline (marching squares over
 *   their lobes) with a sculpted edge: a snow cornice, the wave-cut notch at the waterline and the blue ice foot under
 *   the water, and a rim of broken ice (pressure ridges) along it; the coast, the same with a rock and gravel edge;
 * - the catalogue's hummocks and sastrugi sculpted (they were boxes).
 * The floors she walks on are the same (the decks at y = 0): only how they look changes.
 */

const K = ICE_FACTS.colors;
const tmp = new THREE.Color();
const ROCA = new THREE.Color(K.roca);
const ROCA_CLARA = new THREE.Color(0x4a4643);
const NIEVE = new THREE.Color(0xf2f6f9);
const NIEVE_SOMBRA = new THREE.Color(0xd6e4ee);
const HIELO_AZUL = new THREE.Color(0x7fc4de);
const HIELO_HONDO = new THREE.Color(0x2f86ad);
const SUBMARINO = new THREE.Color(0x1d5f73);

// --- The massif ----------------------------------------------------------------------------------------------------

/**
 * Its surface as faceted triangles over its grid (data/macizo.ts `rejillaMacizo`, split as `alturaMacizo` reads it):
 * where she stands is where she is drawn; only its faces too steep to stand on are roughened (broken rock, seracs), and
 * at its coast each cell drops straight into the sea, to its foot 40 m down (its sea cliffs, the glacier's front).
 * Coloured by what a Svalbard mountain shows: snow on what faces up (its ledges, its strandflat, its tops), dark rock
 * in layers on its faces with snow caught in its couloirs (where the slope is hollow), blue ice in the icefall and the
 * front, crevasses across the glacier's flow.
 */
export function macizoGeometry(): THREE.BufferGeometry {
  const R = rejillaMacizo();
  const { nx, nz, paso: P } = R;
  const at = (i: number, j: number): number => (i < 0 || j < 0 || i >= nx || j >= nz ? NaN : R.h[j * nx + i]!);
  const ice = (i: number, j: number): boolean => R.hielo[j * nx + i] === 1;
  // Per node: where it is drawn (roughened if steep), whether it is ice, how hollow it lies (+: a couloir) and how much
  // snow it holds (by its smooth slope, so the snow lies in coherent patches and streaks, not face by face).
  const node = (i: number, j: number): { x: number; y: number; z: number; ice: boolean; hueco: number; nieve: number; mar: boolean } => {
    let x = R.x0 + i * P, z = R.z0 + j * P;
    const h = at(i, j);
    if (Number.isNaN(h)) return { x, y: -MACIZO.hondo * 0.35, z, ice: false, hueco: 0, nieve: 0, mar: true };
    const n = (a: number, b: number) => (Number.isNaN(at(a, b)) ? h - 3 : at(a, b));
    const gx = (n(i + 1, j) - n(i - 1, j)) / (2 * P), gz = (n(i, j + 1) - n(i, j - 1)) / (2 * P);
    const gx2 = (n(i + 2, j) - n(i - 2, j)) / (4 * P), gz2 = (n(i, j + 2) - n(i, j - 2)) / (4 * P);
    const hueco = (n(i + 2, j) + n(i - 2, j) + n(i, j + 2) + n(i, j - 2)) / 4 - h;
    const ny = 1 / Math.sqrt(1 + (gx2 * gx2 + gz2 * gz2) * 0.7 + (gx * gx + gz * gz) * 0.3);
    const nieve = ny - 0.65 + Math.min(0.16, h / 600) + Math.max(0, hueco) * 0.06 + (noise3(x * 0.045, h * 0.03, z * 0.045, 19) - 0.5) * 0.22;
    let y = h;
    if (Math.hypot(gx, gz) > 0.62) {
      const k = Math.min(1, (Math.hypot(gx, gz) - 0.62) * 1.5);
      y += (noise3(x * 0.3, h * 0.3, z * 0.3, 73) - 0.5) * 3.2 * k;
      x += (noise3(x * 0.25 + 9, h * 0.2, z * 0.25, 75) - 0.5) * 2.4 * k;
      z += (noise3(x * 0.25, h * 0.2 + 9, z * 0.25, 77) - 0.5) * 2.4 * k;
    }
    return { x, y, z, ice: ice(i, j), hueco, nieve, mar: false };
  };
  const nodes: ReturnType<typeof node>[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) nodes.push(node(i, j));
  const N = (i: number, j: number) => nodes[j * nx + i]!;
  const pos: number[] = [];
  const cols: number[] = [];
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nn = new THREE.Vector3();
  const CAPA_OSCURA = new THREE.Color(0x2b2724), CAPA_PARDA = new THREE.Color(0x4d3f35), GRIETA = new THREE.Color(0x5aa8cc);
  const face = (a: (typeof nodes)[0], b: (typeof nodes)[0], c: (typeof nodes)[0]) => {
    e1.set(b.x - a.x, b.y - a.y, b.z - a.z);
    e2.set(c.x - a.x, c.y - a.y, c.z - a.z);
    nn.crossVectors(e1, e2).normalize();
    if (nn.y < 0) {
      [b, c] = [c, b];
      nn.negate();
    }
    const x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3;
    const isIce = [a, b, c].filter((q) => q.ice).length >= 2;
    const hueco = (a.hueco + b.hueco + c.hueco) / 3;
    const jit = (hash(Math.round(x), Math.round(y * 2), Math.round(z), 9) - 0.5) * 0.06;
    const n1 = noise3(x * 0.07, y * 0.05, z * 0.07, 19);
    const nieve = (a.nieve + b.nieve + c.nieve) / 3;
    const costa = a.mar || b.mar || c.mar;
    if (costa && !isIce && Math.max(a.y, b.y, c.y) < 9) {
      // The coast: an ice foot frozen to the strandflat's edge (white over the water, turquoise under it), as the caps'.
      tmp.copy(y > 0 ? NIEVE_SOMBRA : HIELO_AZUL).lerp(SUBMARINO, Math.min(0.8, Math.max(0, -y / 10)));
    } else if (y < -0.4) tmp.copy(isIce ? HIELO_HONDO : ROCA).lerp(isIce ? new THREE.Color(0x0d3341) : SUBMARINO, Math.min(1, -y / 20));
    else if (isIce) {
      // The glacier: snow where it is gentle, crevasses across its flow (blue); its icefall and front, blue ice in steps.
      const along = (x - MACIZO.glaciar.a.x) * 0.6 + (z - MACIZO.glaciar.a.z) * 0.8;
      const grieta = Math.sin(along * 0.5 + noise3(x * 0.1, 0, z * 0.1, 3) * 4) > 0.8;
      if (nn.y > 0.8) tmp.copy(grieta ? GRIETA : NIEVE).lerp(NIEVE_SOMBRA, grieta ? 0 : 0.2 * n1);
      else if (nn.y > 0.5) tmp.copy(NIEVE_SOMBRA).lerp(HIELO_AZUL, grieta ? 0.8 : 0.45);
      else tmp.copy(HIELO_AZUL).lerp(HIELO_HONDO, Math.min(1, 0.25 + (hash(Math.round(y * 1.2), 0, 0, 5) - 0.5) * 0.4 + (y < 6 ? 0.2 : 0)));
    } else if (nieve > 0.1) tmp.copy(NIEVE).lerp(NIEVE_SOMBRA, Math.min(1, (1 - nn.y) * 1.6 + (y < 4 ? 0.2 : 0)));
    else {
      // The rock's layers (flat-lying beds: darker and lighter bands, now and then a brown one).
      const capa = Math.floor(y / 4.5 + noise3(x * 0.02, 0, z * 0.02, 11) * 1.2);
      tmp.copy(capa % 2 ? CAPA_OSCURA : ROCA_CLARA);
      if (capa % 5 === 0) tmp.lerp(CAPA_PARDA, 0.6);
      // The couloirs: snow in the hollows down the faces (the photos' white streaks); a dusting near the snow's edge.
      if (hueco > 0.6) tmp.lerp(NIEVE_SOMBRA, Math.min(0.92, (hueco - 0.6) * 0.5));
      const canal = noise3(x * 0.11, y * 0.012, z * 0.11, 13);
      if (canal > 0.6) tmp.lerp(NIEVE_SOMBRA, Math.min(0.9, (canal - 0.6) * 4));
      if (nieve > -0.06) tmp.lerp(NIEVE_SOMBRA, (nieve + 0.06) * 5);
    }
    tmp.offsetHSL(0, 0, jit);
    for (const q of [a, b, c]) {
      pos.push(q.x, q.y, q.z);
      cols.push(tmp.r, tmp.g, tmp.b);
    }
  };
  for (let j = 0; j + 1 < nz; j++)
    for (let i = 0; i + 1 < nx; i++) {
      const A = N(i, j), B = N(i + 1, j), C = N(i, j + 1), D = N(i + 1, j + 1);
      const land = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)].filter((h) => !Number.isNaN(h)).length;
      if (!land) continue;
      face(A, B, C);
      face(D, C, B);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals();
  g.translate(0, WATER_Y, 0);
  return g;
}

// --- The caps, by their real outline -------------------------------------------------------------------------------

/** How far inside the cap `cap` (x, z) is (m; < 0 outside): the deepest of its lobes. */
function dentro(cap: string, x: number, z: number): number {
  let best = -Infinity;
  LOBES.forEach((l, i) => {
    if (l.r <= 0 || capOf(l) !== cap) return;
    best = Math.max(best, lobeRadius(l, i, x, z) - Math.hypot(x - l.x, z - l.z));
  });
  return best;
}

/** A cap's outline as segments (marching squares, cell `c` m) and its inside as triangles, both at the deck's height. */
function contorno(cap: string, c = 2): { tri: number[]; seg: [number, number, number, number][] } {
  const ls = LOBES.filter((l) => l.r > 0 && capOf(l) === cap);
  const x0 = Math.min(...ls.map((l) => l.x - l.r * 1.3)) - c, x1 = Math.max(...ls.map((l) => l.x + l.r * 1.3)) + c;
  const z0 = Math.min(...ls.map((l) => l.z - l.r * 1.3)) - c, z1 = Math.max(...ls.map((l) => l.z + l.r * 1.3)) + c;
  const nx = Math.ceil((x1 - x0) / c), nz = Math.ceil((z1 - z0) / c);
  const f: number[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) f.push(dentro(cap, x0 + i * c, z0 + j * c));
  const F = (i: number, j: number) => f[j * (nx + 1) + i]!;
  const tri: number[] = [];
  const seg: [number, number, number, number][] = [];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      // Corners anticlockwise from (i, j); each corner and each crossed edge, in order round the cell.
      const cs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] as const;
      const v = cs.map(([a, b]) => F(a, b));
      if (v.every((q) => q < 0)) continue;
      const poly: [number, number][] = [];
      const cross: [number, number][] = [];
      for (let k = 0; k < 4; k++) {
        const [a, b] = cs[k]!;
        const [a2, b2] = cs[(k + 1) % 4]!;
        const p = v[k]!, q = v[(k + 1) % 4]!;
        if (p >= 0) poly.push([x0 + a * c, z0 + b * c]);
        if (p >= 0 !== q >= 0) {
          const t = p / (p - q);
          const pt: [number, number] = [x0 + (a + (a2 - a) * t) * c, z0 + (b + (b2 - b) * t) * c];
          poly.push(pt);
          cross.push(pt);
        }
      }
      // (Wound so it faces up: the corners go anticlockwise on the plan, seen from above they turn the other way.)
      for (let k = 1; k + 1 < poly.length; k++) tri.push(poly[0]![0], poly[0]![1], poly[k + 1]![0], poly[k + 1]![1], poly[k]![0], poly[k]![1]);
      if (cross.length === 2) seg.push([cross[0]![0], cross[0]![1], cross[1]![0], cross[1]![1]]);
      else if (cross.length === 4) seg.push([cross[0]![0], cross[0]![1], cross[1]![0], cross[1]![1]], [cross[2]![0], cross[2]![1], cross[3]![0], cross[3]![1]]);
    }
  return { tri, seg };
}

/**
 * The edge's profile, from the deck down (out: m outward from the outline; y: m over the water): the snow cornice
 * rounding over, the wave-cut notch at the waterline, and the ice foot sticking out under the water (the turquoise of
 * the photos). The coast: a low cut bank of gravel and rock.
 */
const PERFIL_HIELO: readonly (readonly [number, number])[] = [[-0.6, 0.25], [0.1, 0.22], [0.3, 0.05], [0.05, -0.1], [-0.25, -0.3], [0.2, -0.75], [0.9, -1.6], [1.8, -2.3]];
const PERFIL_COSTA: readonly (readonly [number, number])[] = [[-0.5, 0.25], [0.15, 0.1], [0.5, -0.4], [1.2, -1.4], [2.4, -3]];

/** Every cap redrawn: the ice ones (snow over a sculpted edge) and the coast (tundra over a rock and gravel bank). */
export function casquetesGeometry(): { hielo: THREE.BufferGeometry; costa: THREE.BufferGeometry; borde: { x: number; z: number; rot: number; costa: boolean }[] } {
  const hielo: number[] = [];
  const hieloCol: number[] = [];
  const costa: number[] = [];
  const costaCol: number[] = [];
  const bordeHielo: THREE.BufferGeometry[] = [];
  const borde: { x: number; z: number; rot: number; costa: boolean }[] = [];
  const tundra = new THREE.Color(0x7d7a62), musgo = new THREE.Color(0x6b7a4a), grava = new THREE.Color(0x6a655c), rocaC = new THREE.Color(0x4a453c);
  for (const cap of new Set(LOBES.filter((l) => l.r > 0).map(capOf))) {
    const esCosta = LOBES.some((l) => l.r > 0 && capOf(l) === cap && isCoast(l));
    const { tri, seg } = contorno(cap);
    const P = esCosta ? costa : hielo;
    const C = esCosta ? costaCol : hieloCol;
    // The top: snow with the faint ripples of the wind (sastrugi in their thousands), or the tundra's patches; at the deck.
    for (let k = 0; k < tri.length; k += 2) {
      const x = tri[k]!, z = tri[k + 1]!;
      P.push(x, 0.25, z);
      if (esCosta) tmp.copy(tundra).lerp(musgo, noise3(x * 0.08, 0, z * 0.08, 21)).lerp(grava, Math.max(0, noise3(x * 0.2, 1, z * 0.2, 23) - 0.6) * 1.5);
      else tmp.copy(NIEVE).lerp(NIEVE_SOMBRA, Math.max(0, Math.sin((x * 0.6 + z * 0.35) + noise3(x * 0.05, 0, z * 0.05, 25) * 6)) * 0.35);
      C.push(tmp.r, tmp.g, tmp.b);
    }
    // The edge: the profile swept along each segment of the outline (outward: away from the cap).
    const wall: number[] = [];
    const prof = esCosta ? PERFIL_COSTA : PERFIL_HIELO;
    for (const [ax, az, bx, bz] of seg) {
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      let nx = bz - az, nz = -(bx - ax);
      const l = Math.hypot(nx, nz) || 1;
      nx /= l;
      nz /= l;
      if (dentro(cap, mx + nx, mz + nz) > dentro(cap, mx - nx, mz - nz)) (nx = -nx), (nz = -nz);
      // A little wobble per point so the edge is not a ruler (by position: neighbouring segments agree).
      const w = (x: number, z: number) => (noise3(x * 0.15, 0, z * 0.15, 31) - 0.5) * 0.9;
      for (let k = 0; k + 1 < prof.length; k++) {
        const [o0, y0] = prof[k]!, [o1, y1] = prof[k + 1]!;
        const wa = w(ax, az), wb = w(bx, bz);
        const A = [ax + nx * (o0 + wa * (k ? 1 : 0)), y0, az + nz * (o0 + wa * (k ? 1 : 0))];
        const B = [bx + nx * (o0 + wb * (k ? 1 : 0)), y0, bz + nz * (o0 + wb * (k ? 1 : 0))];
        const A2 = [ax + nx * (o1 + wa), y1, az + nz * (o1 + wa)];
        const B2 = [bx + nx * (o1 + wb), y1, bz + nz * (o1 + wb)];
        wall.push(...A, ...A2, ...B, ...B, ...A2, ...B2);
      }
      // Every ~6 m along the outline, a pile of broken ice (or a boulder on the coast) on the rim.
      if (hash(Math.round(mx * 0.5), 0, Math.round(mz * 0.5), esCosta ? 41 : 43) < 0.33) borde.push({ x: mx + nx * 0.3, z: mz + nz * 0.3, rot: Math.atan2(nx, nz), costa: esCosta });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(wall, 3));
    if (esCosta) {
      for (let k = 0; k < wall.length; k += 9) {
        const y = (wall[k + 1]! + wall[k + 4]! + wall[k + 7]!) / 3;
        tmp.copy(y > 0.05 ? tundra : y > -0.4 ? grava : rocaC).offsetHSL(0, 0, (hash(Math.round(wall[k]!), 0, Math.round(wall[k + 2]!), 3) - 0.5) * 0.08);
        if (y < -0.3) tmp.lerp(SUBMARINO, Math.min(0.7, -y * 0.3));
        for (let q = 0; q < 3; q++) costaCol.push(tmp.r, tmp.g, tmp.b);
      }
      costa.push(...wall);
      g.dispose();
    } else {
      paintIce(g, 0.25, undefined, cap.length, 0.15);
      bordeHielo.push(g);
    }
  }
  const make = (p: number[], c: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    return g;
  };
  const top = make(hielo, hieloCol);
  const ice = mergeGeometries([top, ...bordeHielo]);
  top.dispose();
  for (const g of bordeHielo) g.dispose();
  ice.computeVertexNormals();
  const coast = make(costa, costaCol);
  coast.computeVertexNormals();
  ice.translate(0, WATER_Y, 0);
  coast.translate(0, WATER_Y, 0);
  return { hielo: ice, costa: coast, borde };
}

/** A pressure ridge's pile of broken blocks (~2,6 × 1,1 × 2,2 m, the catalogue's hummock), sculpted. */
export function hummockGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const blocks = [[0, 0.35, 0, 2.4, 0.8, 2], [0.4, 0.8, 0.2, 1.4, 0.7, 1.1], [-0.6, 0.6, -0.5, 1, 0.8, 0.9], [0.2, 1, -0.3, 0.8, 0.5, 0.7], [-0.3, 0.3, 0.7, 1.1, 0.5, 0.8]];
  blocks.forEach(([x, y, z, sx, sy, sz], i) => {
    const g = lump(51 + i);
    g.scale(sx!, sy!, sz!);
    g.rotateY(i * 1.3);
    g.rotateZ((i % 2 ? 1 : -1) * 0.25);
    g.translate(x!, y!, z!);
    parts.push(g);
  });
  const out = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return out;
}

/** A sastruga: a wind-cut ridge of snow (~0,9 × 0,3 × 4,2 m), its upwind end blunt and its downwind tail sharp. */
export function sastrugiGeometry(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(0.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    // Long along z, a sharp overhanging lip on the windward (+z) end, tapering downwind.
    const t = z + 0.5;
    p.setXYZ(i, x * (0.6 + 0.4 * t) * 1.8, y * 0.6 * (0.5 + 0.5 * t), z * 4.2);
  }
  g.deleteAttribute("uv");
  const c: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    tmp.copy(NIEVE).lerp(NIEVE_SOMBRA, hash(i, 0, 0, 61) * 0.5);
    for (let k = 0; k < 3; k++) c.push(tmp.r, tmp.g, tmp.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}

export interface PoloS1 {
  readonly root: THREE.Group;
}

/** The pole redrawn (one call, after buildS1Scene and hieloS1): hides the old caps' boxes and adds the new ones and the massif. */
export function poloS1(world: { readonly root: THREE.Object3D; readonly meshes: ReadonlyMap<string, THREE.InstancedMesh> }, iceMat: THREE.Material): PoloS1 {
  const root = new THREE.Group();
  root.name = "polo-de-nuevo";
  for (const n of ["nieve", "hielo", "tierra"]) {
    const o = world.root.getObjectByName(n);
    if (o) o.visible = false;
  }
  const C = casquetesGeometry();
  // Both faces: the outline's segments come in either order, so its edge's wall may face either way.
  const capMat = (iceMat as THREE.MeshLambertMaterial).clone();
  capMat.side = THREE.DoubleSide;
  const ice = new THREE.Mesh(C.hielo, capMat);
  ice.name = "casquetes-esculpidos";
  root.add(ice);
  const coast = new THREE.Mesh(C.costa, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  coast.name = "costa-esculpida";
  root.add(coast);
  // The rim's broken ice and boulders: one InstancedMesh each.
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (const costa of [false, true]) {
    const es = C.borde.filter((b) => b.costa === costa);
    if (!es.length) continue;
    const mesh = new THREE.InstancedMesh(lump(costa ? 81 : 83), costa ? new THREE.MeshLambertMaterial({ color: 0x5a554c }) : iceMat, es.length);
    es.forEach((b, i) => {
      const s = 0.8 + hash(Math.round(b.x), 0, Math.round(b.z), 7) * 1.6;
      q.setFromAxisAngle(up, b.rot + hash(Math.round(b.x), 1, Math.round(b.z), 7));
      m4.compose(new THREE.Vector3(b.x, WATER_Y + 0.25 + s * 0.15, b.z), q, new THREE.Vector3(s * 1.6, s * (costa ? 0.6 : 0.9), s * 1.2));
      mesh.setMatrixAt(i, m4);
    });
    mesh.name = costa ? "costa-cantos" : "casquetes-crestas";
    root.add(mesh);
  }
  // The catalogue's hummocks and sastrugi, sculpted (their InstancedMesh keeps its matrices).
  const swap = (id: string, geo: THREE.BufferGeometry, mat?: THREE.Material) => {
    const mesh = world.meshes.get(`${id}|`);
    if (!mesh) return geo.dispose();
    mesh.geometry.dispose();
    mesh.geometry = geo;
    if (mat) mesh.material = mat;
  };
  swap("hummock", hummockGeometry(), iceMat);
  swap("sastrugi", sastrugiGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }));
  // The massif of the middle.
  const mz = new THREE.Mesh(macizoGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }));
  mz.name = "macizo-del-centro";
  root.add(mz);
  return { root };
}
