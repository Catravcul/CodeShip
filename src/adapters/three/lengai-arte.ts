import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LENGAI } from "@modules/lengai/data/lengai";
import {
  BAOBAB,
  CHARCA,
  KOPJES,
  MADRIGUERA,
  MEDIO,
  TERMITEROS,
  acacias,
  altoHierba,
  bloques,
  bocasMadriguera,
  cupula,
  fbm,
  h01,
  llano,
  lugar,
  nivelCharca,
  radioKopje,
  ruido,
  uCharca,
  type Kopje,
  type Lugar,
} from "@modules/lengai/domain/terreno";
import { HOGARES_LENGAI } from "@modules/lengai/domain/hogares";
import { dentro, type Ventana } from "@modules/compartimentos/domain/compartimentos";

/**
 * EL DIBUJO DE LA SABANA RECREADA (src/lengai.ts): de `lengai/domain/terreno.ts`, lo que se ve es lo que se pisa. Lo grande
 * se dibuja una vez (el suelo, los kopjes con sus bloques, las acacias, el baobab, la charca, los termiteros, la
 * madriguera, el volcán y las lomas lejanas); lo menudo (la hierba mata a mata, las piedras sueltas, los huesos), solo en
 * la sección donde está ella (compartimentos).
 *
 * Los colores, de las fotos de Berón: la hierba dorada de la seca (verde en las lluvias), el granito rojizo de los kopjes
 * con sus chorreones oscuros, la copa plana verde oliva de las acacias, la corteza gris rosada del baobab, la cima blanca
 * de Ol Doinyo Lengai con la columna de ceniza parda.
 */
const std = (color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
const C = (hex: number) => new THREE.Color(hex);

// ── El suelo ────────────────────────────────────────────────────────────────────────────────────────────────────────────

const SECA: Readonly<Record<Lugar, THREE.Color>> = {
  "hierba-corta": C(0xc2a462),
  "hierba-alta": C(0xd2a44c),
  acacias: C(0xb79656),
  kopje: C(0xa9643f),
  charca: C(0x4b3b28),
  orilla: C(0x6e5538),
  claro: C(0xa8855a),
};
const VERDE: Readonly<Record<Lugar, THREE.Color>> = {
  "hierba-corta": C(0x7f9e48),
  "hierba-alta": C(0x6d9038),
  acacias: C(0x6f8a3e),
  kopje: C(0xa9643f),
  charca: C(0x3f3a26),
  orilla: C(0x58472e),
  claro: C(0x94794f),
};
const TIERRA = C(0x9c7b52);

/** The ground's colour at a point for a season (0 dry, 1 green). */
export function colorSuelo(x: number, z: number, verde: number, charca: number, out = new THREE.Color()): THREE.Color {
  const l = lugar(x, z, { charca });
  out.copy(SECA[l]).lerp(VERDE[l], verde);
  // Patches: bare earth where the grass is grazed down, paler and darker tufts.
  const n = fbm(x * 0.03, z * 0.03);
  if (l === "hierba-corta" || l === "acacias") out.lerp(TIERRA, Math.max(0, n - 0.55) * 1.4);
  out.multiplyScalar(0.88 + 0.24 * ruido(x * 0.11, z * 0.11));
  return out;
}

/** The plain under everything (the rock, the mounds and the trees are their own meshes), with the waterhole's bed. */
function sueloBase(x: number, z: number): number {
  const u = uCharca(x, z);
  return u < 1 ? -CHARCA.hondoM * (1 - u * u) : llano(x, z);
}

/** A tiling close-up of dry grass and earth (strokes of stems, specks of soil), multiplied by the ground's colour. */
function texturaHierba(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const x = cv.getContext("2d")!;
  x.fillStyle = "#d8d0c0";
  x.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) {
    const v = 150 + Math.floor(rnd() * 105);
    x.fillStyle = `rgba(${v},${v - 12},${v - 40},0.35)`;
    x.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 5, 2 + rnd() * 5);
  }
  x.lineWidth = 1.2;
  for (let i = 0; i < 1400; i++) {
    const px = rnd() * 256;
    const py = rnd() * 256;
    const a = -Math.PI / 2 + (rnd() - 0.5) * 1.2;
    const l = 4 + rnd() * 10;
    const v = rnd() < 0.5 ? 255 : 110;
    x.strokeStyle = `rgba(${v},${v - 10},${v - 50},0.32)`;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The far plain's colour (the ground's average with its texture), dry and green. */
const LEJOS_SECA = C(0xa98e57);
const LEJOS_VERDE = C(0x6b8540);

export interface Suelo {
  readonly mesh: THREE.Mesh;
  readonly lejos: THREE.Mesh;
  estacion(verde: number, charca: number): void;
}
export function sueloArte(): Suelo {
  const paso = 6;
  const n = Math.ceil((2 * MEDIO) / paso) + 1;
  const geo = new THREE.PlaneGeometry(2 * MEDIO, 2 * MEDIO, n - 1, n - 1);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  // Round, not square from the sky: past ~0,93 of the side it sinks under the far plain.
  const borde = (x: number, z: number) => Math.min(1, Math.max(0, (Math.hypot(x, z) - MEDIO * 0.86) / (MEDIO * 0.08)));
  for (let i = 0; i < p.count; i++) p.setY(i, sueloBase(p.getX(i), p.getZ(i)) - 3 * borde(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const col = new THREE.BufferAttribute(new Float32Array(p.count * 3), 3);
  geo.setAttribute("color", col);
  const tex = texturaHierba();
  tex.repeat.set((2 * MEDIO) / 7, (2 * MEDIO) / 7);
  const mesh = new THREE.Mesh(geo, std(0xffffff, { vertexColors: true, roughness: 1, map: tex }));
  mesh.name = "suelo-lengai";
  const c = new THREE.Color();
  // The plain past the piece to the horizon.
  const lejosMat = std(0xffffff, { roughness: 1 });
  const lejos = new THREE.Mesh(new THREE.RingGeometry(MEDIO * 0.9, 12000, 96, 4).rotateX(-Math.PI / 2), lejosMat);
  lejos.position.y = -0.8;
  return {
    mesh,
    lejos,
    estacion(verde, charca) {
      lejosMat.color.copy(LEJOS_SECA).lerp(LEJOS_VERDE, verde);
      for (let i = 0; i < p.count; i++) {
        colorSuelo(p.getX(i), p.getZ(i), verde, charca, c).lerp(LEJOS_SECA.clone().lerp(LEJOS_VERDE, verde), borde(p.getX(i), p.getZ(i)));
        col.setXYZ(i, c.r, c.g, c.b);
      }
      col.needsUpdate = true;
    },
  };
}

/** The plain past the piece to the horizon, and the low hills round it (Berón's photo of the giraffe: blue ridges far). */
export function lejosArte(): THREE.Group {
  const g = new THREE.Group();
  // A ring of low ridges (the Gol mountains to the north, the Ngorongoro highlands to the south-east): 60–380 m.
  const seg = 220;
  const pos: number[] = [];
  const idx: number[] = [];
  const cols: number[] = [];
  const cerca = C(0xa98e57);
  const lejos = C(0x7d8a96);
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const h = 60 + 320 * Math.pow(fbm(Math.cos(a) * 3 + 10, Math.sin(a) * 3 - 4), 2.2) * 2;
    const r0 = 3600;
    const r1 = 5600 + 900 * ruido(a * 3, 2);
    pos.push(Math.cos(a) * r0, -1, Math.sin(a) * r0, Math.cos(a) * r1, h, Math.sin(a) * r1, Math.cos(a) * (r1 + 600), -1, Math.sin(a) * (r1 + 600));
    cols.push(cerca.r, cerca.g, cerca.b, lejos.r, lejos.g, lejos.b, lejos.r, lejos.g, lejos.b);
    if (i < seg) {
      const k = i * 3;
      idx.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, std(0xffffff, { vertexColors: true, roughness: 1 })));
  return g;
}

// ── Ol Doinyo Lengai ────────────────────────────────────────────────────────────────────────────────────────────────────

/** A soft round puff (the ash, the dust), drawn once. */
let puffTex: THREE.CanvasTexture | undefined;
function puff(): THREE.CanvasTexture {
  if (puffTex) return puffTex;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const x = cv.getContext("2d")!;
  const gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.5, "rgba(255,255,255,0.55)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  puffTex = new THREE.CanvasTexture(cv);
  return puffTex;
}

export interface Volcan {
  readonly root: THREE.Group;
  frame(t: number): void;
}
/**
 * The white volcano of Berón's photo: a steep symmetric cone 1 800 m over the plain, its top white (the carbonatite
 * lava whitens in hours), white streaks down its gullies, the brown-grey foot; and the ash column of its 2007–08
 * eruption drifting off (FUENTES_LENGAI.lengai).
 */
export function volcanArte(): Volcan {
  const root = new THREE.Group();
  const { x: vx, z: vz } = LENGAI.volcanEn;
  const H = LENGAI.volcanSobreLlanuraM.value;
  const R = 3000;
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    // Concave flanks, steepest at the top (~40°), a small crater rim.
    prof.push(new THREE.Vector2(170 + (R - 170) * Math.pow(1 - t, 1.7), t * H));
  }
  // The crater: a shallow dip inside the rim.
  prof.push(new THREE.Vector2(110, H - 30));
  const geo = new THREE.LatheGeometry(prof.reverse(), 128);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(p.count * 3);
  const blanco = C(0xfbfaf6);
  const pie = C(0x8d7d68);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y = p.getY(i);
    const a = Math.atan2(z, x);
    // Gullies: radial ribs in and out.
    const surco = Math.sin(a * 46 + Math.sin(a * 7) * 2) * 0.5 + 0.5;
    const r = Math.hypot(x, z);
    p.setX(i, x * (1 - 0.012 * surco * (y / H > 0.05 ? 1 : 0)));
    p.setZ(i, z * (1 - 0.012 * surco * (y / H > 0.05 ? 1 : 0)));
    const t = y / H;
    // White from the top down; the white streams further down the gullies.
    const k = Math.min(1, Math.max(0, (t - 0.16 + surco * 0.22 * (r > 0 ? 1 : 0)) / 0.22));
    c.copy(pie).lerp(blanco, k);
    cols.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const cono = new THREE.Mesh(geo, std(0xffffff, { vertexColors: true, roughness: 1 }));
  cono.position.set(vx, -2, vz);
  root.add(cono);
  // The ash column: puffs rising from the crater, spreading and drifting south-west with the wind.
  const mat = new THREE.SpriteMaterial({ map: puff(), color: 0x8f8378, transparent: true, opacity: 0.5, depthWrite: false });
  const puffs: { s: THREE.Sprite; fase: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Sprite(mat);
    root.add(s);
    puffs.push({ s, fase: i / 26 });
  }
  return {
    root,
    frame(t) {
      for (const q of puffs) {
        const f = (q.fase + t / 240) % 1;
        const alto = H + f * LENGAI.columnaM.value;
        q.s.position.set(vx - f * f * 2600 + Math.sin(q.fase * 40) * 180 * f, alto, vz + f * f * 900 + Math.cos(q.fase * 33) * 150 * f);
        const r = 700 + f * 2200;
        q.s.scale.set(r, r * 0.85, 1);
      }
    },
  };
}

// ── Los kopjes ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const GRANITO = C(0xbb6a3c);
const GRANITO_CLARO = C(0xc98a5e);
const CHORREON = C(0x4b3a30);

function colorGranito(x: number, y: number, z: number, out: THREE.Color): THREE.Color {
  // Lighter on top, dark vertical streaks where the rain runs (Berón's photo of the red rock).
  const veta = Math.pow(ruido(x * 0.35 + z * 0.35, y * 0.04), 3);
  out.copy(GRANITO).lerp(GRANITO_CLARO, Math.min(1, y / 18) * 0.5 + 0.2 * ruido(x * 0.2, z * 0.2));
  return out.lerp(CHORREON, veta * 0.8);
}

function cupulaGeo(k: Kopje): THREE.BufferGeometry {
  const R = k.r * 1.3;
  const paso = Math.max(1.2, k.r / 30);
  const n = Math.ceil((2 * R) / paso);
  const geo = new THREE.PlaneGeometry(2 * R, 2 * R, n, n);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + k.x;
    const z = p.getZ(i) + k.z;
    const d = cupula(k, x, z);
    // Off the dome it sinks a little under the plain (the plain's own mesh shows there).
    p.setX(i, x);
    p.setZ(i, z);
    p.setY(i, d > 0 ? llano(x, z) + d : llano(x, z) - 0.4);
    colorGranito(x, d, z, c);
    cols.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return geo;
}

function bloqueGeo(r: number, semilla: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, 3);
  const p = g.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    // Rounded by exfoliation: a lumpy sphere, its skin peeling in plates.
    const k = 1 + 0.07 * (ruido(x * 2 + semilla, z * 2 + y) - 0.5) + 0.04 * Math.sin(y * 9 + semilla);
    p.setXYZ(i, x * r * k, y * r * k, z * r * k);
    colorGranito(x * r, (y + 1) * r, z * r, c);
    cols.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}

/** A strangler fig on the rock (bright rounded crown) or a candelabra euphorbia (Berón's photo: trees on the kopje). */
function arbolKopje(tipo: "higuera" | "euforbia", x: number, y: number, z: number, s: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (tipo === "higuera") {
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.6 * s, 4 * s, 7).translate(0, 2 * s, 0), std(0x8a7d6c));
    g.add(tronco);
    const verde = std(0x5d7d2f, { flatShading: true });
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 * s, 1), verde);
      b.position.set(Math.cos(i * 1.1) * 2 * s, 5 * s + (i % 3) * 0.9 * s, Math.sin(i * 1.1) * 2 * s);
      g.add(b);
    }
  } else {
    const verde = std(0x55702f, { roughness: 0.7 });
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.4 * s, 3 * s, 6).translate(0, 1.5 * s, 0), std(0x6e6450)));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const r = (1 + (i % 3)) * 0.6 * s;
      const h = (4 + (i % 4) * 0.8) * s;
      const brazo = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.26 * s, h, 6).translate(0, h / 2, 0), verde);
      brazo.position.set(Math.cos(a) * r, 2.6 * s, Math.sin(a) * r);
      g.add(brazo);
    }
  }
  return g;
}

export function kopjesArte(): THREE.Group {
  const g = new THREE.Group();
  g.name = "kopjes";
  const mat = std(0xffffff, { vertexColors: true, roughness: 0.82 });
  const partes: THREE.BufferGeometry[] = [];
  KOPJES.forEach((k, ki) => {
    partes.push(cupulaGeo(k).toNonIndexed());
    bloques(k).forEach((b, i) => partes.push(bloqueGeo(b.r, ki * 10 + i).translate(b.x, b.y, b.z)));
    // Trees in its cracks, at its foot.
    const n = k.id === "gol" ? 4 : 1;
    for (let i = 0; i < n; i++) {
      const a = k.giro + i * 1.9 + 0.5;
      const R = radioKopje(k, a) * 0.88;
      const x = k.x + Math.cos(a) * R;
      const z = k.z + Math.sin(a) * R;
      g.add(arbolKopje(i % 2 ? "euforbia" : "higuera", x, llano(x, z) + cupula(k, x, z) * 0.9, z, k.id === "gol" ? 2 : 1.6));
    }
  });
  g.add(new THREE.Mesh(mergeGeometries(partes)!, mat));
  return g;
}

// ── Las acacias de parasol ──────────────────────────────────────────────────────────────────────────────────────────────

/** A unit umbrella thorn's wood: a leaning trunk forking into 4 branches that spread to the flat crown (height 1). */
function maderaAcacia(): THREE.BufferGeometry {
  const partes: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.03, 0.045, 0.5, 6).translate(0, 0.25, 0)];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const b = new THREE.CylinderGeometry(0.014, 0.028, 0.5, 5).translate(0, 0.25, 0);
    b.rotateZ(0.75);
    b.rotateY(a);
    b.translate(0, 0.48, 0);
    partes.push(b);
  }
  return mergeGeometries(partes)!;
}
/** Its crown: a flat, ragged umbrella of several thin layers (radius 1, top at 0). */
function copaAcacia(): THREE.BufferGeometry {
  const partes: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.55;
    const s = i === 0 ? 0.75 : 0.5;
    const l = new THREE.SphereGeometry(1, 10, 4);
    l.scale(s, 0.13, s);
    l.translate(Math.cos(a) * r, -0.08 - 0.04 * (i % 2), Math.sin(a) * r);
    partes.push(l);
  }
  const g = mergeGeometries(partes)!;
  g.computeVertexNormals();
  return g;
}

export interface Acacias {
  readonly root: THREE.Group;
  estacion(verde: number): void;
}
export function acaciasArte(): Acacias {
  const root = new THREE.Group();
  root.name = "acacias";
  const lista = acacias();
  const madera = new THREE.InstancedMesh(maderaAcacia(), std(0x3d3128), lista.length);
  const copaMat = std(0x4d5a28, { flatShading: true });
  const copa = new THREE.InstancedMesh(copaAcacia(), copaMat, lista.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  lista.forEach((t, i) => {
    const y = llano(t.x, t.z);
    e.set(t.inclina, t.giro, 0);
    q.setFromEuler(e);
    m4.compose(v.set(t.x, y - 0.2, t.z), q, s.set(t.alto, t.alto, t.alto));
    madera.setMatrixAt(i, m4);
    // The crown's centre over where the branches end (the trunk leans): the wood's top turned like it.
    const top = v.set(0, 0.92, 0).applyQuaternion(q).multiplyScalar(t.alto);
    const cx = t.x + top.x;
    const cz = t.z + top.z;
    const cy = y - 0.2 + top.y;
    q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, t.giro);
    m4.compose(v.set(cx, cy, cz), q, s.set(t.copa, t.copa * 0.9, t.copa));
    copa.setMatrixAt(i, m4);
    copa.setColorAt(i, new THREE.Color().setHSL(0.17 + 0.03 * h01(t.x, 1), 0.45, 0.14 + 0.04 * h01(1, t.z)));
  });
  root.add(madera, copa);
  return {
    root,
    estacion(verde) {
      copaMat.color.setRGB(1, 1, 1).lerp(new THREE.Color(1.05, 1.25, 0.95), verde);
    },
  };
}

// ── El baobab ───────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Berón's photo: the huge bottle trunk, grey-pink, bare branches like roots in the air, bark stripped low by elephants. */
export function baobabArte(): THREE.Group {
  const g = new THREE.Group();
  g.position.set(BAOBAB.x, llano(BAOBAB.x, BAOBAB.z) - 0.3, BAOBAB.z);
  const R = BAOBAB.radioTronco;
  const H = BAOBAB.alto * 0.55;
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    prof.push(new THREE.Vector2(R * (1.08 - 0.25 * t + 0.12 * Math.sin(t * Math.PI)) * (t > 0.85 ? 1 - (t - 0.85) * 1.6 : 1), t * H));
  }
  const geo = new THREE.LatheGeometry(prof, 40);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(p.count * 3);
  const corteza = C(0x9b877a);
  const pelada = C(0xc7a98a);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y = p.getY(i);
    const a = Math.atan2(z, x);
    // Deep folds up the trunk.
    const k = 1 + 0.06 * Math.sin(a * 11 + y * 0.05) + 0.04 * Math.sin(a * 23);
    p.setX(i, x * k);
    p.setZ(i, z * k);
    c.copy(corteza).multiplyScalar(0.85 + 0.25 * ruido(a * 6, y * 0.2));
    // The elephants' stripping: a paler, gouged band up to ~3 m (×2) on the waterhole's side.
    if (y < 6 && Math.cos(a - Math.PI * 1.1) > 0.3) c.lerp(pelada, 0.7);
    cols.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const mat = std(0xffffff, { vertexColors: true, roughness: 0.95 });
  g.add(new THREE.Mesh(geo, mat));
  // The crown of bare branches: thick arms up and out, each forking twice.
  const ramas: THREE.BufferGeometry[] = [];
  const rama = (x: number, y: number, z: number, ang: number, sube: number, largo: number, grosor: number, nivel: number): void => {
    const b = new THREE.CylinderGeometry(grosor * 0.6, grosor, largo, 7).translate(0, largo / 2, 0);
    b.rotateZ(sube);
    b.rotateY(ang);
    b.translate(x, y, z);
    ramas.push(b);
    if (nivel >= 2) return;
    // Its tip: the cylinder's axis turned by sube about z, then by ang about y.
    const ex = x - Math.sin(sube) * Math.cos(ang) * largo;
    const ey = y + Math.cos(sube) * largo;
    const ez = z + Math.sin(sube) * Math.sin(ang) * largo;
    for (const d of [-0.5, 0.45]) rama(ex, ey, ez, ang + d, Math.max(0.2, sube - 0.25), largo * 0.6, grosor * 0.55, nivel + 1);
  };
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.2;
    rama(-Math.cos(ang) * R * 0.3, H * 0.97, Math.sin(ang) * R * 0.3, ang, 0.7 + 0.25 * h01(i, 3), 7 + 3 * h01(3, i), 1.1, 0);
  }
  const copa = mergeGeometries(ramas)!;
  g.add(new THREE.Mesh(copa, std(0x8e7c70, { roughness: 0.95 })));
  return g;
}

// ── La charca ───────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Charca {
  readonly mesh: THREE.Mesh;
  /** The water mirrors the sky (its colour, each frame). */
  frame(cielo: THREE.Color): void;
  estacion(charca: number): void;
}
export function charcaArte(): Charca {
  const mat = new THREE.MeshStandardMaterial({ color: 0x6f7c80, roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.92 });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.name = "charca";
  const barro = C(0x4c3c2a);
  return {
    mesh,
    frame(cielo) {
      mat.color.copy(cielo).lerp(barro, 0.3);
    },
    estacion(charca) {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        // March out along each ray to this season's shore.
        let r = 0;
        while (r < 200 && uCharca(CHARCA.x + Math.cos(a) * r, CHARCA.z + Math.sin(a) * r) < charca) r += 0.5;
        pts.push(new THREE.Vector2(CHARCA.x + Math.cos(a) * r, -(CHARCA.z + Math.sin(a) * r)));
      }
      mesh.geometry.dispose();
      mesh.geometry = new THREE.ShapeGeometry(new THREE.Shape(pts)).rotateX(-Math.PI / 2);
      mesh.position.y = nivelCharca(charca) + 0.02;
    },
  };
}

// ── Los termiteros y la madriguera ──────────────────────────────────────────────────────────────────────────────────────

function termiteroGeo(alto: number, r: number, semilla: number): THREE.BufferGeometry {
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    prof.push(new THREE.Vector2(Math.max(0.05, r * Math.pow(1 - t, 0.7)), t * alto));
  }
  const partes: THREE.BufferGeometry[] = [new THREE.LatheGeometry(prof.reverse(), 18)];
  // Its chimneys (the vents that cool the nest).
  for (let i = 0; i < 2; i++) {
    const h = alto * (0.5 + 0.2 * h01(semilla, i));
    const c = new THREE.CylinderGeometry(0.12, r * 0.25, h, 7).translate(0, h / 2, 0);
    c.translate(Math.cos(i * 2.5 + semilla) * r * 0.45, 0, Math.sin(i * 2.5 + semilla) * r * 0.45);
    partes.push(c);
  }
  const g = mergeGeometries(partes.map((q) => q.toNonIndexed()))!;
  g.computeVertexNormals();
  return g;
}

export function termiterosArte(): THREE.Group {
  const g = new THREE.Group();
  const mat = std(0xa65e3c, { roughness: 1, flatShading: true });
  TERMITEROS.forEach((t, i) => {
    const m = new THREE.Mesh(termiteroGeo(t.alto, t.r, i), mat);
    m.position.set(t.x, llano(t.x, t.z), t.z);
    g.add(m);
  });
  return g;
}

/** The hyena den: a bare mound of trampled earth with its dark mouths, bones round it. */
export function madrigueraArte(): THREE.Group {
  const g = new THREE.Group();
  const y0 = llano(MADRIGUERA.x, MADRIGUERA.z);
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    prof.push(new THREE.Vector2(MADRIGUERA.r * t, MADRIGUERA.alto * (1 - t)));
  }
  const monte = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), std(0xb09468, { roughness: 1 }));
  monte.position.set(MADRIGUERA.x, y0, MADRIGUERA.z);
  // The bare ring round it, trampled flat.
  const pisado = new THREE.Mesh(new THREE.CircleGeometry(MADRIGUERA.r + 7, 32).rotateX(-Math.PI / 2), std(0xa88d62, { roughness: 1 }));
  pisado.position.set(MADRIGUERA.x, y0 + 0.04, MADRIGUERA.z);
  g.add(pisado, monte);
  const negro = std(0x120c08, { roughness: 1 });
  const borde = std(0x8a6f4c, { roughness: 1 });
  for (const b of bocasMadriguera()) {
    const d = Math.hypot(b.x - MADRIGUERA.x, b.z - MADRIGUERA.z);
    const y = y0 + MADRIGUERA.alto * (1 - d / MADRIGUERA.r);
    // A mouth ~0,5 m wide (an aardvark's hole, enlarged), facing out and down the slope; its dug lip.
    const boca = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), negro);
    boca.scale.set(1, 0.7, 1);
    boca.position.set(b.x, y + 0.2, b.z);
    boca.rotation.set(-0.35, Math.PI / 2 - b.ang, 0, "YXZ");
    const labio = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.14, 6, 14, Math.PI * 1.2), borde);
    labio.position.copy(boca.position);
    labio.rotation.copy(boca.rotation);
    labio.rotateZ(-0.3);
    g.add(boca, labio);
  }
  const hueso = std(0xe9e2cf, { roughness: 0.6 });
  for (let i = 0; i < 9; i++) {
    const a = h01(i, 41) * Math.PI * 2;
    const r = MADRIGUERA.r * 0.8 + h01(41, i) * 8;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.35 + 0.4 * h01(i, i), 5), hueso);
    m.position.set(MADRIGUERA.x + Math.cos(a) * r, y0 + 0.08, MADRIGUERA.z + Math.sin(a) * r);
    m.rotation.set(Math.PI / 2, 0, a);
    g.add(m);
  }
  return g;
}

/**
 * The homes the scene builds before its animals (receta, fase 2): the lions' crevice between two boulders with its dark
 * gap and the flattened grass where they lie; the cheetah cubs' flattened form in the tall grass by the termite mound; the
 * elephants' mud wallow at the waterhole.
 */
export function hogaresArte(): THREE.Group {
  const g = new THREE.Group();
  const leon = HOGARES_LENGAI.find((h) => h.especie === "leon")!;
  const yL = llano(leon.x, leon.z) + cupula(KOPJES[0]!, leon.x, leon.z);
  const sombra = std(0x150e09, { roughness: 1 });
  const grieta = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 5), sombra);
  grieta.position.set(leon.x - 3, yL + 1, leon.z - 2);
  grieta.rotation.y = 0.6;
  g.add(grieta);
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(bloqueGeo(3.4, 7 + s), std(0xffffff, { vertexColors: true, roughness: 0.82 }));
    b.position.set(leon.x - 3 + s * 3.4 * Math.cos(0.6), yL + 2, leon.z - 2 - s * 3.4 * Math.sin(0.6));
    g.add(b);
  }
  const aplastada = (x: number, z: number, r: number, color: number) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20).rotateX(-Math.PI / 2), std(color, { roughness: 1 }));
    m.position.set(x, llano(x, z) + 0.05, z);
    g.add(m);
  };
  const gue = HOGARES_LENGAI.find((h) => h.especie === "guepardo")!;
  aplastada(gue.x, gue.z, 2.4, 0xb08a48);
  const ele = HOGARES_LENGAI.find((h) => h.especie === "elefante-africano")!;
  const bano = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), std(0x3e2e1f, { roughness: 0.4 }));
  bano.scale.set(1.3, 1, 0.8);
  bano.position.set(ele.x - 10, llano(ele.x - 10, ele.z) + 0.06, ele.z - 6);
  g.add(bano);
  return g;
}

// ── Lo menudo de cada sección: la hierba, las piedras ───────────────────────────────────────────────────────────────────

/** A grass tuft: blades fanning out (height 1, radius ~0,5). */
function mataGeo(): THREE.BufferGeometry {
  const pos: number[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const ox = Math.cos(a) * 0.12;
    const oz = Math.sin(a) * 0.12;
    const tx = Math.cos(a) * 0.45;
    const tz = Math.sin(a) * 0.45;
    const w = 0.05;
    pos.push(ox - w * Math.sin(a), 0, oz + w * Math.cos(a), ox + w * Math.sin(a), 0, oz - w * Math.cos(a), tx, 0.8 + 0.2 * (i % 2), tz);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * The grass round her, tuft by tuft (real height: knee-high on the plain in the rains, waist-high in the tall grass): a
 * patch of ~170 m that is laid again when she has walked ~70 m from its centre (cheap: one instanced mesh).
 */
export class Hierba {
  readonly mesh: THREE.InstancedMesh;
  private cx = Infinity;
  private cz = Infinity;
  private verde = 0;
  private charca = 0.75;
  private static readonly MAX = 30000;
  private static readonly R = 170;
  constructor() {
    this.mesh = new THREE.InstancedMesh(mataGeo(), std(0xffffff, { side: THREE.DoubleSide, roughness: 1 }), Hierba.MAX);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.name = "hierba-lengai";
  }
  estacion(verde: number, charca: number): void {
    this.verde = verde;
    this.charca = charca;
    this.cx = Infinity;
  }
  frame(x: number, z: number): void {
    if (Math.hypot(x - this.cx, z - this.cz) < 70) return;
    this.cx = x;
    this.cz = z;
    const m = this.mesh;
    m.count = 0;
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pv = new THREE.Vector3();
    const s = new THREE.Vector3();
    const c = new THREE.Color();
    const R = Hierba.R;
    // On a fixed world grid (the same tufts each time she comes back), densest near her.
    const paso = 1.9;
    for (let gx = Math.floor((x - R) / paso) * paso; gx < x + R; gx += paso)
      for (let gz = Math.floor((z - R) / paso) * paso; gz < z + R; gz += paso) {
        if (m.count >= Hierba.MAX) break;
        const d = Math.hypot(gx - x, gz - z);
        if (d > R || (d > 70 && h01(gz, gx * 2) > 0.35)) continue;
        const px = gx + (h01(gx, gz) - 0.5) * paso;
        const pz = gz + (h01(gz, gx) - 0.5) * paso;
        const l = lugar(px, pz, { charca: this.charca });
        const alto = altoHierba(l, this.verde);
        if (alto <= 0.05 || (l === "hierba-corta" && h01(px * 3, pz) > 0.55)) continue;
        const k = 0.7 + 0.6 * h01(pz * 2, px);
        q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, h01(px, pz * 5) * 6.28);
        m4.compose(pv.set(px, llano(px, pz) - 0.05, pz), q, s.set(alto * 1.6 * k, alto * k, alto * 1.6 * k));
        m.setMatrixAt(m.count, m4);
        colorSuelo(px, pz, this.verde, this.charca, c).multiplyScalar(1.15 + 0.25 * h01(px, 2));
        m.setColorAt(m.count, c);
        m.count++;
      }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

export function detalleSeccion(v: Ventana, _verde: number, charca: number): THREE.Group {
  const g = new THREE.Group();
  g.name = "detalle-lengai";
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const pv = new THREE.Vector3();
  const s = new THREE.Vector3();
  // Loose stones on the plain and round the kopjes (granite spalls).
  const piedras = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), std(0x9c6a4c, { flatShading: true }), 400);
  piedras.count = 0;
  for (let i = 0; i < 1200 && piedras.count < 400; i++) {
    const px = v.x0 + h01(i, v.x0) * (v.x1 - v.x0);
    const pz = v.z0 + h01(v.z0, i) * (v.z1 - v.z0);
    const cerca = KOPJES.some((k) => Math.hypot(px - k.x, pz - k.z) < k.r * 1.6);
    if (!cerca && h01(px, pz) > 0.15) continue;
    const l = lugar(px, pz, { charca });
    if (l === "charca" || l === "claro") continue;
    const r = 0.15 + 0.6 * h01(pz, px) * (cerca ? 1.4 : 0.6);
    m4.compose(pv.set(px, llano(px, pz) + r * 0.3, pz), q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i), s.set(r, r * 0.6, r));
    piedras.setMatrixAt(piedras.count++, m4);
  }
  g.add(piedras);
  return g;
}

/** The sun's disc and its glow (the photos' big sun on the horizon), placed each frame along the sun's direction. */
export interface DiscoSol {
  readonly root: THREE.Group;
  frame(camara: THREE.Vector3, dir: { x: number; y: number; z: number }, altura: number): void;
}
export function discoSol(): DiscoSol {
  const root = new THREE.Group();
  const disco = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff(), color: 0xfff2c8, transparent: true, depthWrite: false, fog: false }));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff(), color: 0xffa040, transparent: true, opacity: 0.45, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  root.add(halo, disco);
  const D = 9000;
  return {
    root,
    frame(cam, dir, altura) {
      root.visible = altura > -3;
      root.position.set(cam.x + dir.x * D, cam.y + dir.y * D, cam.z + dir.z * D);
      // Bigger and redder by the horizon (the photos' sunsets).
      const bajo = Math.max(0, 1 - Math.max(0, altura) / 12);
      const r = 260 + 260 * bajo;
      disco.scale.set(r, r, 1);
      halo.scale.set(r * 5, r * 5, 1);
      (disco.material as THREE.SpriteMaterial).color.setRGB(1, 0.95 - 0.3 * bajo, 0.8 - 0.55 * bajo);
      (halo.material as THREE.SpriteMaterial).opacity = 0.2 + 0.45 * bajo;
    },
  };
}
