import * as THREE from "three";
import { buildS1Scene } from "./s1-models";
import { MOLINO, type Mecanismo, type Molinos } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { HIDRAULICA, PELTON } from "@modules/aerial-sanctuary/data/hidraulica-s3";
import type { TowersLayout } from "@modules/sanctuary-one/data/layout";
import type { RamaBajo } from "@modules/aerial-sanctuary/data/columnas-reino";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The molinos-árbol (T90) and the hydraulics (T92) of the 3 drawn (docs/design/molinos-arbol.md). The tree-buildings are
 * sanctuary 1's, drawn by its own code (`buildS1Scene`); this file adds what sanctuary 1 has not: the mechanism's section
 * with the Dongfang's rotor (island), the column coming up from the dark (kingdom), and the fall of water with its catch
 * basin, penstock and powerhouse with its Peltons (island).
 */
const mat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0.1, ...o });
const BLANCO = 0xeef1f3;
const ACERO = 0x8a9099;
const MADERA = 0x6b4526;

/** Sanctuary 1's drawing of these trees, without its sea. */
function arboles(T: TowersLayout): THREE.Group {
  const g = buildS1Scene({ world: T.world, instances: T.instances, towers: T.towers, areas: T.areas, walls: T.walls }, { globe: false, merge: true }).root;
  for (const n of ["mar", "mar-desde-abajo", "globo-ballenas"]) g.getObjectByName(n)?.removeFromParent();
  return g;
}

/** A blade of `len` m: a flat planform, wide near the root, thin to the tip; the last 12 % red (ICAO marking). */
function pala(len: number): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  const root = 2.6;
  const chord = 6.5;
  s.moveTo(-root, 0);
  s.lineTo(-chord * 0.45, len * 0.18);
  s.lineTo(-0.7, len * 0.88);
  s.lineTo(0.7, len * 0.88);
  s.lineTo(chord * 0.55, len * 0.18);
  s.lineTo(root, 0);
  s.closePath();
  // Lit a little from within (emissive): white against the clouds' grey underside, seen from kilometres off.
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false }), mat(BLANCO, { side: THREE.DoubleSide, emissive: 0x9a9a9a }));
  const t = new THREE.Shape();
  t.moveTo(-0.7, len * 0.88);
  t.lineTo(-0.25, len);
  t.lineTo(0.25, len);
  t.lineTo(0.7, len * 0.88);
  t.closePath();
  const tip = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: 1.0, bevelEnabled: false }), mat(0xc8322a, { emissive: 0x501010 }));
  g.add(body, tip);
  return g;
}

/** The mechanism's section of one molino: nacelle (open on one side), drive, its yoke to the trunk, the deck round it, the rotor. */
function mecanismo(m: Mecanismo, conRellano = true): { group: THREE.Group; rotor: THREE.Group } {
  const g = new THREE.Group();
  const q = m.gondola;
  const L = q.x1 - q.x0;
  const W = q.z1 - q.z0;
  const H = q.y1 - q.y0;
  const cx = (q.x0 + q.x1) / 2;
  const cz = (q.z0 + q.z1) / 2;
  const cy = (q.y0 + q.y1) / 2;
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: THREE.Material) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), c);
    b.position.set(x, y, z);
    g.add(b);
    return b;
  };
  // The nacelle's shell: floor, roof, the far side and the back; its north side open to show the drive (towards the island from the south one; nuestro).
  const shell = mat(BLANCO);
  box(L, 0.6, W, cx, q.y0 + 0.3, cz, shell);
  box(L, 0.6, W, cx, q.y1 - 0.3, cz, shell);
  box(L, H, 0.6, cx, cy, q.z0 + 0.3, shell);
  box(0.6, H, W, q.x1 - 0.3, cy, cz, shell);
  // The semi-direct drive along the axis (Dongfang: shaft, gearbox and generator in one unit): main bearing, shaft,
  // a one-stage gearbox and the permanent-magnet generator, from the hub inwards.
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, L - 2, 16), mat(ACERO, { metalness: 0.6, roughness: 0.4 }));
  eje.rotation.z = Math.PI / 2;
  eje.position.set(cx, cy, cz);
  g.add(eje);
  const pieza = (r: number, len: number, x: number, c: number) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24), mat(c, { metalness: 0.4, roughness: 0.5 }));
    p.rotation.z = Math.PI / 2;
    p.position.set(x, cy, cz);
    g.add(p);
  };
  pieza(3.2, 3, q.x0 + 3, 0x3a3f46); // main bearing
  pieza(4.6, 7, q.x0 + 11, 0x2d5aa0); // gearbox
  pieza(5.6, 8, q.x0 + 21, 0x3c8a5a); // generator
  // The boom: a steel box girder from the trunk's face to the nacelle (D139: the nacelle at the hub, 64 m out).
  const face = m.tronco.x - m.tronco.half;
  if (face - q.x1 > 0.5) box(face - q.x1, 5, 5, (face + q.x1) / 2, cy, cz, mat(ACERO, { metalness: 0.5 }));
  // The yoke: two steel struts from the trunk's face, 30 m down, to under the nacelle (as the floors' braces).
  for (const dz of [-W / 3, W / 3]) {
    const foot = new THREE.Vector3(face, q.y0 - 30, cz + dz);
    const head = new THREE.Vector3(q.x0 + 4, q.y0, cz + dz);
    const d = head.clone().sub(foot);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, d.length(), 8), mat(ACERO, { metalness: 0.5 }));
    s.position.copy(foot.clone().add(head).multiplyScalar(0.5));
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.add(s);
  }
  // The section's deck round the trunk, under the nacelle (wood, like the floors' rings): the mechanism's level (on the
  // island; in the kingdom its floors are there).
  const h = m.tronco.half;
  const wood = mat(MADERA, { roughness: 0.9 });
  if (conRellano) for (const [w, d, x, z] of [[2 * h + 16, 8, 0, h + 4], [2 * h + 16, 8, 0, -h - 4], [8, 2 * h, h + 4, 0], [8, 2 * h, -h - 4, 0]] as const)
    box(w, 0.8, d, m.tronco.x + x, q.y0 - 1, m.tronco.z + z, wood);
  // The rotor: spinner and three blades of 153 m; its plane faces the wind (west), turning round the axis.
  const rotor = new THREE.Group();
  rotor.position.set(m.hub.x, m.hub.y, m.hub.z);
  const cono = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 12), mat(BLANCO));
  cono.scale.set(1.4, 1, 1);
  rotor.add(cono);
  const len = MOLINO.palaM.value;
  for (let i = 0; i < 3; i++) {
    const b = pala(len);
    // The blade in the y–z plane: its planform's x along z, its length out from the hub.
    b.rotation.y = Math.PI / 2;
    const arm = new THREE.Group();
    arm.add(b);
    b.position.y = m.rotorR - len;
    arm.rotation.x = (i * 2 * Math.PI) / 3;
    rotor.add(arm);
  }
  g.add(rotor);
  return { group: g, rotor };
}

/** In the kingdom: the column under the cut, fading into the dark below (40 km of it are not drawn). */
function columnaBajo(x: number, z: number, half: number, desde: number, largo: number): THREE.Mesh {
  const geo = new THREE.BoxGeometry(2 * half, largo, 2 * half);
  geo.translate(x, desde - largo / 2, z);
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { top: { value: desde }, len: { value: largo } },
    vertexShader: "varying float vY; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vY = w.y; vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader:
      "uniform float top; uniform float len; varying float vY; varying vec3 vP; void main(){ float f = clamp((vY - (top - len)) / len, 0.0, 1.0); float grid = step(0.92, fract(vY / 16.0)); vec3 agua = vec3(0.35, 0.62, 0.78); vec3 madera = vec3(0.42, 0.27, 0.15); gl_FragColor = vec4(mix(agua, madera, grid), (0.75 + 0.2 * grid) * pow(f, 1.6)); }",
  });
  const mesh = new THREE.Mesh(geo, m);
  mesh.name = "molino-columna-bajo";
  return mesh;
}

/**
 * T121 (D158): the orchard branches of the kingdom's bare columns (data/columnas-reino.ts `ramasBajo`), as sanctuary 1's:
 * the tube and the tip's column of water in their acrylic, a wooden ring at their edges, the tip's deck of planks and its
 * fruit trees in pots. Merged: one mesh per material for all of them.
 */
function ramas(rs: readonly RamaBajo[]): THREE.Group {
  const g = new THREE.Group();
  g.name = "ramas-bajo";
  const agua: THREE.BufferGeometry[] = [];
  const madera: THREE.BufferGeometry[] = [];
  const maceta: THREE.BufferGeometry[] = [];
  const copa: THREE.BufferGeometry[] = [];
  const caja = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return b;
  };
  for (const r of rs) {
    for (const w of [r.tubo, r.columna]) {
      agua.push(caja(w.x0, w.x1, w.yBottom, w.yTop, w.z0, w.z1));
      // Its frame: the four long edges.
      const e = 0.35;
      for (const [x, z] of [[w.x0, w.z0], [w.x1, w.z0], [w.x0, w.z1], [w.x1, w.z1]] as const) {
        if (w === r.columna) madera.push(caja(x - e, x + e, w.yBottom, w.yTop, z - e, z + e));
        else for (const y of [w.yBottom, w.yTop]) madera.push(r.n.x ? caja(w.x0, w.x1, y - e, y + e, z - e, z + e) : caja(x - e, x + e, y - e, y + e, w.z0, w.z1));
      }
    }
    for (const f of r.punta) madera.push(caja(f.x0, f.x1, f.y - 0.4, f.y, f.z0, f.z1));
    // The fruit trees in pots round the column (orchardTip's, simplified): every 4 m round the tip's edge.
    const c = r.centro;
    for (let a = 0; a < 2 * Math.PI - 1e-6; a += Math.PI / 6) {
      const x = c.x + Math.cos(a) * 8;
      const z = c.z + Math.sin(a) * 8;
      const m = new THREE.CylinderGeometry(0.7, 0.55, 1, 8);
      m.translate(x, c.y + 0.5, z);
      maceta.push(m);
      const t = new THREE.SphereGeometry(1.4, 8, 6);
      t.translate(x, c.y + 3, z);
      copa.push(t);
      maceta.push(caja(x - 0.15, x + 0.15, c.y + 1, c.y + 2, z - 0.15, z + 0.15));
    }
  }
  const add = (geos: THREE.BufferGeometry[], m: THREE.Material, name: string) => {
    if (!geos.length) return;
    const mesh = new THREE.Mesh(mergeGeometries(geos.map((q) => q.toNonIndexed())), m);
    mesh.name = name;
    g.add(mesh);
  };
  add(agua, mat(0x2f8fbf, { transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), "ramas-agua");
  add(madera, mat(MADERA), "ramas-madera");
  add(maceta, mat(0x8a5a3c), "ramas-macetas");
  add(copa, mat(0x3f7f3a), "ramas-frutales");
  return g;
}

/** The fall of water from the clouds into the basin: a column whose streaks run down, and its spray. FICCIÓN (molinos-arbol.md). */
function caida(): { group: THREE.Group; material: THREE.ShaderMaterial } {
  const H = HIDRAULICA;
  const g = new THREE.Group();
  const largo = H.caidaDesde - H.vasoY;
  const geo = new THREE.CylinderGeometry(H.caidaR * 0.8, H.caidaR * 1.3, largo, 24, 1, true);
  geo.translate(H.x, H.vasoY + largo / 2, H.z);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { t: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader:
      "uniform float t; varying vec2 vUv; float h(float n){ return fract(sin(n) * 43758.5453); } void main(){ float col = floor(vUv.x * 48.0); float s = fract(vUv.y * 9.0 + t * (0.6 + 0.5 * h(col))); float streak = smoothstep(0.0, 0.5, s) * (0.55 + 0.45 * h(col + 3.0)); vec3 c = mix(vec3(0.70, 0.84, 0.95), vec3(1.0), streak); gl_FragColor = vec4(c, 0.55 + 0.35 * streak); }",
  });
  const m = new THREE.Mesh(geo, material);
  m.name = "hidraulica-caida";
  g.add(m);
  // The spray where it lands in the basin.
  const bruma = mat(0xffffff, { transparent: true, opacity: 0.45, depthWrite: false, roughness: 1 });
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(H.caidaR * (1.6 + 0.5 * i), 14, 10), bruma);
    b.scale.y = 0.5;
    b.position.set(H.x + (i % 2 ? 4 : -4), H.vasoY + 3 + i * 2.5, H.z + (i % 3) - 1);
    g.add(b);
  }
  return { group: g, material };
}

/** A Pelton wheel on its vertical shaft (as Bieudron's): the runner with its buckets, the nozzles round it and the generator over it. */
function pelton(x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const r = 2.6;
  const rueda = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.75, 0.8, 24), mat(0x9aa3ad, { metalness: 0.7, roughness: 0.3 }));
  g.add(rueda);
  const cuchara = mat(0xb9c0c8, { metalness: 0.8, roughness: 0.25 });
  for (let i = 0; i < 22; i++) {
    const a = (i * 2 * Math.PI) / 22;
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), cuchara);
    c.scale.set(1, 0.9, 1.4);
    c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    g.add(c);
  }
  // The five nozzles (Bieudron: five jets) on the ring main.
  for (let i = 0; i < PELTON.chorros.value; i++) {
    const a = (i * 2 * Math.PI) / PELTON.chorros.value;
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 1.6, 10), mat(0x4a4f57, { metalness: 0.6 }));
    n.rotation.z = Math.PI / 2;
    n.rotation.y = -a;
    n.position.set(Math.cos(a) * (r + 1.6), 0, Math.sin(a) * (r + 1.6));
    g.add(n);
  }
  const anillo = new THREE.Mesh(new THREE.TorusGeometry(r + 2.4, 0.4, 8, 32), mat(0x2f5a8a, { metalness: 0.5 }));
  anillo.rotation.x = Math.PI / 2;
  g.add(anillo);
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 5, 10), mat(ACERO, { metalness: 0.6 }));
  eje.position.y = 2.5;
  g.add(eje);
  const gen = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 4, 24), mat(0x3c8a5a, { metalness: 0.3 }));
  gen.position.y = 6.5;
  g.add(gen);
  g.position.set(x, y, z);
  return g;
}

/** The catch structure: the basin on top of its trunk, the penstock down it, the powerhouse at sea with its Peltons. */
function recogida(): THREE.Group {
  const H = HIDRAULICA;
  const g = new THREE.Group();
  g.name = "hidraulica";
  const hormigon = mat(0xb8b2a6, { roughness: 0.95 });
  // The basin: a round concrete vessel on the trunk's top, its water inside.
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(H.vasoR, H.vasoR - 4, 10, 40, 1, true), mat(0xb8b2a6, { roughness: 0.95, side: THREE.DoubleSide }));
  vaso.position.set(H.x, H.vasoY - 4, H.z);
  const fondo = new THREE.Mesh(new THREE.CylinderGeometry(H.vasoR - 4, H.vasoR - 4, 1, 40), hormigon);
  fondo.position.set(H.x, H.vasoY - 9, H.z);
  const agua = new THREE.Mesh(new THREE.CircleGeometry(H.vasoR - 1, 40), mat(0x3d7fa6, { transparent: true, opacity: 0.85, roughness: 0.2 }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(H.x, H.vasoY - 2, H.z);
  g.add(vaso, fondo, agua);
  // The penstock: from the basin's floor down the tower's east face, then along the platform into the powerhouse.
  const c = H.casa;
  const px = H.x + H.torreHalf + 4;
  const tubo = mat(0x4e5560, { metalness: 0.6, roughness: 0.4 });
  const bajada = new THREE.Mesh(new THREE.CylinderGeometry(H.tuberiaD / 2, H.tuberiaD / 2, H.vasoY - 12, 14), tubo);
  bajada.position.set(px, (H.vasoY - 12) / 2 + 3, H.z);
  const codo = new THREE.Mesh(new THREE.CylinderGeometry(H.tuberiaD / 2, H.tuberiaD / 2, H.x + c.dx - c.largo / 2 - px, 14), tubo);
  codo.rotation.z = Math.PI / 2;
  codo.position.set((px + H.x + c.dx - c.largo / 2) / 2, 3, H.z);
  g.add(bajada, codo);
  // Anchor blocks along the drop, every 40 m (as on a real penstock).
  for (let y = 20; y < H.vasoY - 12; y += 40) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 3), hormigon);
    a.position.set(px, y, H.z);
    g.add(a);
  }
  // The powerhouse: its platform on the sea, three walls and a roof; its south side open to see the Peltons.
  const cx = H.x + c.dx;
  const plat = new THREE.Mesh(new THREE.BoxGeometry(c.largo + 16, 4, c.ancho + 16), mat(0x3a3a3e, { roughness: 0.95 }));
  plat.position.set(cx, c.plataforma - 2, H.z);
  g.add(plat);
  const pared = mat(0xd8cdb8, { roughness: 0.9 });
  const muro = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, c.alto, d), pared);
    m.position.set(x, c.plataforma + c.alto / 2, z);
    g.add(m);
  };
  muro(c.largo, 0.8, cx, H.z + c.ancho / 2);
  muro(0.8, c.ancho, cx - c.largo / 2, H.z);
  muro(0.8, c.ancho, cx + c.largo / 2, H.z);
  const tejado = new THREE.Mesh(new THREE.BoxGeometry(c.largo + 2, 0.8, c.ancho + 2), mat(0x7a3b2a, { roughness: 0.8 }));
  tejado.position.set(cx, c.plataforma + c.alto, H.z);
  g.add(tejado);
  // The Peltons in a row (one per molino), with the manifold from the penstock.
  const n = PELTON.unidades.value;
  for (let i = 0; i < n; i++) g.add(pelton(cx - c.largo / 4 + (i * c.largo) / 2 / Math.max(1, n - 1), c.plataforma + 2, H.z));
  const colector = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, c.largo * 0.7, 10), tubo);
  colector.rotation.z = Math.PI / 2;
  colector.position.set(cx, c.plataforma + 2, H.z + 6);
  g.add(colector);
  // The tailrace: the water back to the sea, white where it falls out under the platform.
  const desague = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 14), mat(0xe8f4fa, { transparent: true, opacity: 0.7 }));
  desague.position.set(cx + c.largo / 2 + 10, 0.1, H.z);
  g.add(desague);
  return g;
}

/** What the scene keeps of them: the root to add, and what moves each frame. */
export interface MolinosVista {
  readonly root: THREE.Group;
  /** What was drawn (D143: the dragon's round on the island is computed from it). */
  readonly molinos: Molinos;
  update(dt: number): void;
}

/** A column of the kingdom that goes on down under the cut (its trunk's middle and outer half side). */
export interface ColumnaBajo {
  readonly x: number;
  readonly z: number;
  readonly half: number;
}

/** A deck held by its column (D144): its trunk's middle and outer half side, its top and how far out its struts reach. */
export interface CasqueteSobreColumna {
  readonly x: number;
  readonly z: number;
  readonly half: number;
  readonly techo: number;
  readonly medio: number;
}

/** Four struts of the trees' wood from the trunk's faces, down its side, out to under the deck (nuestro, as the floors' braces). */
function puntales(c: CasqueteSobreColumna): THREE.Group {
  const g = new THREE.Group();
  g.name = "casquete-puntales";
  const wood = mat(MADERA, { roughness: 0.9 });
  const out = Math.min(c.medio * 0.75, 90);
  const drop = out * 0.9;
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    const foot = new THREE.Vector3(c.x + nx * c.half, c.techo - drop, c.z + nz * c.half);
    const head = new THREE.Vector3(c.x + nx * out, c.techo - 1.2, c.z + nz * out);
    const d = head.clone().sub(foot);
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.4, d.length(), 2.4), wood);
    s.position.copy(foot.clone().add(head).multiplyScalar(0.5));
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.add(s);
    // Its beam under the deck, from the trunk to the strut's head.
    const beam = new THREE.Mesh(new THREE.BoxGeometry(nx ? out : 2, 2, nz ? out : 2), wood);
    beam.position.set(c.x + (nx * out) / 2, c.techo - 1.2, c.z + (nz * out) / 2);
    g.add(beam);
  }
  return g;
}

/**
 * `bajo` (D144, T109): every column of the kingdom that reaches the cut (the molinos', the launch pad's, the Starship
 * tower's, the caps'), drawn on down fading into the dark; `casquetes`, the caps' trees (sanctuary 1's code) and their struts.
 */
export function buildMolinosVista(M: Molinos, hidraulica?: TowersLayout, extra: { readonly bajo?: readonly ColumnaBajo[]; readonly arboles?: TowersLayout; readonly casquetes?: readonly CasqueteSobreColumna[]; readonly ramas?: readonly RamaBajo[] } = {}): MolinosVista {
  const root = new THREE.Group();
  root.name = "molinos-arbol";
  root.add(arboles(M.torres));
  if (extra.arboles) root.add(arboles(extra.arboles));
  for (const c of extra.casquetes ?? []) root.add(puntales(c));
  if (extra.ramas?.length) root.add(ramas(extra.ramas));
  const rotors: THREE.Group[] = [];
  // D139 (T106): in the kingdom too, every molino's mechanism and rotor on its west face (the trees are the layout's).
  for (const m of M.mecanismos) {
    const s = mecanismo(m, M.zona === "isla");
    root.add(s.group);
    rotors.push(s.rotor);
  }
  // D144 (T109): under the cut, every column goes on down into the dark (its base is on the sea, 40 km down).
  if (M.zona === "reino") for (const c of extra.bajo ?? []) root.add(columnaBajo(c.x, c.z, c.half, M.corte, 5200));
  let fall: THREE.ShaderMaterial | undefined;
  if (hidraulica) {
    root.add(arboles(hidraulica), recogida());
    const c = caida();
    root.add(c.group);
    fall = c.material;
  }
  // The rotor's speed at full power: the tip at its speed (ω = v / R; ~5,5 rpm).
  const w = MOLINO.puntaMs.value / (MOLINO.rotor.value.rotorM / 2);
  return {
    root,
    molinos: M,
    update(dt: number) {
      for (const r of rotors) r.rotation.x += w * dt;
      if (fall) fall.uniforms.t!.value += dt;
    },
  };
}
