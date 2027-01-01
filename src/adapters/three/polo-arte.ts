import { HINLOPEN } from "@modules/polo/data/hinlopen";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FLORA_POLO, FUERA_POLO, type Iceberg, type PlantaPolo } from "@modules/polo/data/hinlopen";
import { centroFamilia, hogarDe, tempanoMorsas } from "@modules/polo/domain/hogares";
import { alturaNunatak, alturaVentisquero, CONO_M, guaridaOso, guaridasFoca, HUECO_M, LAIR, madriguerasZorro, nidosGaviota, NUNATAK, respiraderos, ventisquero } from "@modules/polo/domain/habitats";
import {
  ALTO_ALKEFJELLET,
  ARCO_LUZ,
  BORDO_BANQUISA,
  MEDIO,
  PEDRERA_M,
  TORELLNESET,
  alturaIceberg,
  bordeAlkefjellet,
  charca,
  cresta,
  enBanquisa,
  frenteGlaciar,
  h01,
  icebergs,
  ruido,
  tempanos,
  tierraEn,
  type Tempano,
} from "@modules/polo/domain/hielo";
import { dentro, type Ventana } from "@modules/compartimentos/domain/compartimentos";

/**
 * EL DIBUJO DEL POLO (src/polo.ts): lo grande, una vez (el mar, los témpanos, la banquisa, los icebergs, el acantilado,
 * el frente del casquete, la playa y las montañas de lejos), y lo menudo de cada sección (las crestas de presión, el
 * hielo triturado al pie del frente, los troncos de la playa, la colonia de araos). Del suelo de `polo/domain/hielo.ts`:
 * lo que se ve es lo que se pisa.
 *
 * Los colores, de las fotos de Berón: el hielo glaciar azul (absorbe el rojo; más azul cuanto más denso y más hondo), la
 * nieve blanca de los techos, el pie turquesa de los icebergs bajo el agua, el agua azul oscura y quieta, la dolerita casi
 * negra con nieve en las grietas.
 */
const std = (color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });

const NIEVE = new THREE.Color(0xf4f8fb);
const HIELO_AZUL = new THREE.Color(0x7cc4e4);
const HIELO_HONDO = new THREE.Color(0x2b8fc0);
const TURQUESA = new THREE.Color(0x5fd6d8);

/** A heightfield over a box, keeping only the triangles where `alto` is defined (the rest: nothing). */
function campo(
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  paso: number,
  alto: (x: number, z: number) => number | undefined,
  color: (x: number, z: number, y: number, pendiente: number) => THREE.Color,
  fuera = -3,
): THREE.BufferGeometry {
  const nx = Math.ceil((x1 - x0) / paso) + 1;
  const nz = Math.ceil((z1 - z0) / paso) + 1;
  const pos = new Float32Array(nx * nz * 3);
  const dentro_ = new Uint8Array(nx * nz);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = x0 + i * paso;
      const z = z0 + j * paso;
      const h = alto(x, z);
      dentro_[i * nz + j] = h === undefined ? 0 : 1;
      pos.set([x, h ?? fuera, z], (i * nz + j) * 3);
    }
  const idx: number[] = [];
  for (let i = 0; i < nx - 1; i++)
    for (let j = 0; j < nz - 1; j++) {
      const a = i * nz + j;
      const b = (i + 1) * nz + j;
      const c = i * nz + j + 1;
      const d = (i + 1) * nz + j + 1;
      // A cell is drawn if any corner is inside: its outer corners drop under the water (a wall down to it).
      if (dentro_[a]! + dentro_[b]! + dentro_[c]! + dentro_[d]! === 0) continue;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute;
  const col = new Float32Array(nx * nz * 3);
  for (let k = 0; k < nx * nz; k++) {
    const c = color(pos[k * 3]!, pos[k * 3 + 2]!, pos[k * 3 + 1]!, 1 - n.getY(k));
    col.set([c.r, c.g, c.b], k * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

// ── El mar ───────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** A tiling normal map of small ripples (drawn once on a canvas). */
function ondas(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(S, S);
  const h = (x: number, y: number) => {
    let v = 0;
    for (let k = 1; k <= 4; k++) v += Math.sin(((x * (k + 1)) / S) * Math.PI * 2 + k * 1.7 + Math.sin(((y * k) / S) * Math.PI * 2) * 1.3) / k;
    for (let k = 1; k <= 3; k++) v += Math.sin(((y * (k + 2)) / S) * Math.PI * 2 + k + Math.sin(((x * k) / S) * Math.PI * 2)) / (k + 1);
    return v;
  };
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = h(x + 1, y) - h(x - 1, y);
      const dy = h(x, y + 1) - h(x, y - 1);
      const i = (y * S + x) * 4;
      img.data[i] = 128 + dx * 40;
      img.data[i + 1] = 128 + dy * 40;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(900, 900);
  return t;
}

export interface Mar {
  readonly root: THREE.Group;
  readonly material: THREE.MeshStandardMaterial;
  frame(t: number): void;
}

/** The sea: deep blue, calm, a little see-through (the bergs' turquoise feet show under it) and with fine ripples. */
export function mar(): Mar {
  const root = new THREE.Group();
  const normal = ondas();
  const material = new THREE.MeshStandardMaterial({ color: 0x1a557a, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.82, normalMap: normal, normalScale: new THREE.Vector2(0.25, 0.25) });
  const g = new THREE.CircleGeometry(9000, 96);
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, material);
  m.name = "mar";
  m.renderOrder = 1;
  root.add(m);
  // The sea bed: dark, so the water reads deep where nothing lies under it.
  const fondo = new THREE.Mesh(new THREE.CircleGeometry(9000, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x031522 }));
  fondo.position.y = HINLOPEN.fondoM;
  root.add(fondo);
  return {
    root,
    material,
    frame(t) {
      normal.offset.set(t * 0.0012, t * 0.0007);
    },
  };
}

// ── Los témpanos ─────────────────────────────────────────────────────────────────────────────────────────────────────────

function tempanoGeo(t: Tempano): THREE.BufferGeometry {
  const n = t.radios.length;
  const sh = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const a = t.giro + (i / n) * Math.PI * 2;
    const r = t.radios[i]!;
    if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  sh.closePath();
  const grosor = t.bordo * 6;
  const g = new THREE.ExtrudeGeometry(sh, { depth: grosor, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.35, bevelSegments: 2, curveSegments: 1 });
  // Extruded along +z: lay it flat with its top at the freeboard.
  g.rotateX(Math.PI / 2);
  g.translate(t.x, t.bordo, t.z);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    // Snow on top (a little dirty-blue in places), blue-white sides, turquoise under the water.
    if (y > t.bordo - 0.05) c.copy(NIEVE).lerp(HIELO_AZUL, 0.08 * ruido(p.getX(i) * 0.3, p.getZ(i) * 0.3));
    else if (y > 0) c.copy(HIELO_AZUL).lerp(NIEVE, 0.45);
    else c.copy(TURQUESA).lerp(HIELO_HONDO, Math.min(1, -y / grosor));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.deleteAttribute("uv");
  return g;
}

/** Every drifting floe, one mesh. */
export function tempanosArte(): THREE.Mesh {
  const geos = tempanos().map(tempanoGeo);
  const m = new THREE.Mesh(mergeGeometries(geos)!, std(0xffffff, { vertexColors: true, roughness: 0.75, emissive: 0x0b2a3a, emissiveIntensity: 0.25 }));
  geos.forEach((g) => g.dispose());
  m.name = "tempanos";
  return m;
}

/** Past the piece, the drift ice thins out to the horizon (flat floes only seen from afar). */
export function tempanosLejos(): THREE.InstancedMesh {
  const N = 1400;
  const geo = new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xe8f1f6 }), N);
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const v = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  let k = 0;
  for (let i = 0; i < N * 3 && k < N; i++) {
    const a = h01(i, 2) * Math.PI * 2;
    const r = MEDIO + 30 + h01(2, i) ** 0.7 * 3500;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    // Not over Nordaustlandet's cap (east) nor Spitsbergen's coast (west, far).
    if (x > 650 || x < -2500 || enBanquisa(x, z)) continue;
    const d = 3 + 30 * h01(i, 9) ** 2.2;
    q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, h01(i, 5) * 6);
    m4.compose(v.set(x, 0.25, z), q, s.set(d, 1, d * (0.6 + 0.4 * h01(5, i))));
    m.setMatrixAt(k++, m4);
  }
  m.count = k;
  m.name = "tempanos-lejos";
  return m;
}

// ── La banquisa ──────────────────────────────────────────────────────────────────────────────────────────────────────────

export function banquisaArte(charcasLiquidas: boolean): THREE.Group {
  const root = new THREE.Group();
  root.name = "banquisa";
  root.add(banquisaTrozo(charcasLiquidas, -MEDIO, 260, -260, MEDIO, 2.5, () => true));
  // Past the piece, the same sheet on to the horizon (coarse: only seen from afar and from the air).
  root.add(banquisaTrozo(charcasLiquidas, -4200, 400, -400, 4200, 24, (x, z) => Math.abs(x) > MEDIO - 6 || Math.abs(z) > MEDIO - 6));
  return root;
}

function banquisaTrozo(charcasLiquidas: boolean, x0: number, x1: number, z0: number, z1: number, paso: number, aqui: (x: number, z: number) => boolean): THREE.Mesh {
  const c = new THREE.Color();
  const g = campo(
    x0,
    x1,
    z0,
    z1,
    paso,
    (x, z) => {
      if (!aqui(x, z) || !enBanquisa(x, z)) return undefined;
      const k = charca(x, z);
      if (k > 0.6) return charcasLiquidas ? 0.12 : BORDO_BANQUISA - 0.03;
      return BORDO_BANQUISA + 0.06 * ruido(x * 0.4, z * 0.4) + cresta(x, z);
    },
    (x, z, y) => {
      if (y < -1) return c.copy(HIELO_HONDO);
      const k = charca(x, z);
      if (k > 0.6) {
        // Melt ponds: bright turquoise in summer (their bottom ice is blue, Polashenski 2012), grey-blue frozen in autumn.
        if (charcasLiquidas) return c.setHex(0x23b4c8).lerp(new THREE.Color(0x0f6e94), Math.min(1, (k - 0.6) * 4));
        return c.setHex(0x9cc3d2).lerp(NIEVE, 0.2);
      }
      if (k > 0.55) return c.copy(NIEVE).lerp(TURQUESA, 0.35);
      return c.copy(NIEVE).lerp(HIELO_AZUL, 0.06 + 0.1 * ruido(x * 0.08, z * 0.08) + (cresta(x, z) > 0.3 ? 0.18 : 0));
    },
  );
  return new THREE.Mesh(g, std(0xffffff, { vertexColors: true, roughness: 0.6, emissive: 0x0b2a3a, emissiveIntensity: 0.2 }));
}

// ── Los icebergs ─────────────────────────────────────────────────────────────────────────────────────────────────────────

function icebergGeo(b: Iceberg): THREE.BufferGeometry {
  const R = b.ancho * 0.62;
  const paso = Math.max(0.7, b.ancho / 95);
  const c = new THREE.Color();
  const g = campo(
    b.x - R,
    b.x + R,
    b.z - R,
    b.z + R,
    paso,
    (x, z) => alturaIceberg(b, x, z),
    (x, z, y, pend) => {
      if (y < 0) return c.copy(TURQUESA);
      // The ice: snow white where it is flat, glacial blue on the steep faces, deeper blue in the grooves and low down.
      const veta = Math.abs(Math.sin((x * 0.7 + z * 0.4) * (b.forma === "esculpido" ? 1.6 : 0.6) + y * 0.15));
      const azul = Math.min(1, pend * 1.6) * (0.55 + 0.45 * (1 - veta));
      c.copy(NIEVE).lerp(HIELO_AZUL, azul);
      if (veta < 0.12 && pend > 0.4) c.lerp(HIELO_HONDO, 0.55);
      if (y < 1.2) c.lerp(TURQUESA, 0.5 * (1 - y / 1.2));
      return c;
    },
  );
  // The faces: pushed in and out a little so the walls are not grid-straight (melted, calved).
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < -2.9) continue;
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setX(i, x + (ruido(z * 0.15, y * 0.15) - 0.5) * paso * 0.9);
    p.setZ(i, z + (ruido(x * 0.15 + 3, y * 0.15) - 0.5) * paso * 0.9);
  }
  g.computeVertexNormals();
  return g;
}

/** The arch's span: a slab bent over the gap between its pillars. */
function arcoGeo(b: Iceberg): THREE.BufferGeometry {
  const luz = b.ancho * 0.55;
  const g = new THREE.BoxGeometry(luz, b.alto * 0.22, b.ancho * 0.34, 24, 3, 4);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (luz / 2);
    // An arch: the underside curves up from the pillars to the crown.
    p.setY(i, p.getY(i) + ARCO_LUZ(b) + b.alto * 0.18 * (1 - u * u) + (ruido(u * 4, p.getZ(i)) - 0.5) * 1.2);
  }
  g.rotateY(-b.giro);
  g.translate(b.x, 0, b.z);
  g.computeVertexNormals();
  const col = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    c.copy(HIELO_AZUL).lerp(NIEVE, p.getY(i) > ARCO_LUZ(b) + b.alto * 0.3 ? 0.7 : 0.25);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.deleteAttribute("uv");
  return g;
}

/** Its turquoise foot under the water (the ram, ~1/10 shows: what is below is much bigger). */
function espolonGeo(b: Iceberg): THREE.BufferGeometry {
  const g = new THREE.CircleGeometry(b.ancho * 0.62, 28).rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const k = 0.85 + 0.3 * ruido(Math.cos(a) * 2 + b.x, Math.sin(a) * 2);
    p.setXYZ(i, x * k, -2.6 - 1.2 * ruido(x * 0.1, z * 0.1), z * k * (b.forma === "esculpido" || b.forma === "arco" ? 0.6 : 0.85));
  }
  g.rotateY(-b.giro);
  g.translate(b.x, 0, b.z);
  g.deleteAttribute("uv");
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) col.set([TURQUESA.r, TURQUESA.g, TURQUESA.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function icebergsArte(): THREE.Group {
  const root = new THREE.Group();
  root.name = "icebergs";
  const geos: THREE.BufferGeometry[] = [];
  for (const b of icebergs()) {
    geos.push(icebergGeo(b));
    if (b.forma === "arco") geos.push(arcoGeo(b));
  }
  const hielo = new THREE.Mesh(mergeGeometries(geos)!, std(0xffffff, { vertexColors: true, roughness: 0.32, emissive: 0x0d4a6e, emissiveIntensity: 0.35 }));
  hielo.name = "icebergs-hielo";
  const pies = new THREE.Mesh(mergeGeometries(icebergs().map(espolonGeo))!, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }));
  pies.name = "icebergs-espolones";
  root.add(hielo, pies);
  return root;
}

// ── Alkefjellet ──────────────────────────────────────────────────────────────────────────────────────────────────────────

export function alkefjelletArte(verano: boolean): THREE.Group {
  const root = new THREE.Group();
  root.name = "alkefjellet";
  const c = new THREE.Color();
  const g = campo(
    -MEDIO,
    -380,
    -MEDIO,
    -160,
    2,
    (x, z) => {
      const t = bordeAlkefjellet(z) - x;
      return t >= -4 ? tierraEn(x, z) : undefined;
    },
    (x, z, y, pend) => {
      const d = bordeAlkefjellet(z) - x;
      if (y < 0) return c.setHex(0x3a3a36);
      if (d < PEDRERA_M) {
        // The talus: boulders, and under the colony the moss and grass the guano feeds (green in summer).
        return c.setHex(0x5b5750).lerp(new THREE.Color(verano ? 0x5f7d3a : 0x7a6a4c), 0.5 * ruido(x * 0.2, z * 0.2) * (d > 2 ? 1 : 0));
      }
      if (pend > 0.35) {
        // Dolerite, almost black, in columns; ledges lighter; guano streaks under them in summer; snow in the gullies.
        c.setHex(0x26272a).lerp(new THREE.Color(0x3d3e42), 0.5 + 0.5 * Math.sin(z * 2.2));
        const cornisa = Math.abs(((y - 12) % 9) - 0) < 0.8;
        if (cornisa) c.lerp(new THREE.Color(0x8a8678), 0.6);
        if (verano && ruido(z * 0.4, y * 0.05) > 0.62) c.lerp(new THREE.Color(0xdedbd0), 0.55);
        if (!verano && ruido(z * 0.15, y * 0.08) > 0.6) c.lerp(NIEVE, 0.7);
        return c;
      }
      // The plateau: snow with dark rock showing (the photos' mesas).
      return c.copy(NIEVE).lerp(new THREE.Color(0x2f3034), ruido(x * 0.03, z * 0.03) > 0.68 ? 0.7 : 0.05);
    },
  );
  root.add(new THREE.Mesh(g, std(0xffffff, { vertexColors: true, roughness: 0.95 })));
  // The dolerite columns standing out of the face.
  const n = 320;
  const col = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.85, 0.95, 1, 6).translate(0, 0.5, 0), std(0x2a2b2f, { roughness: 0.9, flatShading: true }), n);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  let k = 0;
  for (let z = -MEDIO + 4; z < -230 && k < n; z += 1.55) {
    const x = bordeAlkefjellet(z) - PEDRERA_M - 0.6 - 0.4 * h01(z, 1);
    const alto = (ALTO_ALKEFJELLET - 14) * (0.55 + 0.4 * h01(1, z));
    q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, h01(z, 4));
    m4.compose(v.set(x, 10, z), q, s.set(1, alto, 1));
    col.setMatrixAt(k++, m4);
  }
  col.count = k;
  root.add(col);
  return root;
}

// ── El frente del casquete ───────────────────────────────────────────────────────────────────────────────────────────────

export function glaciarArte(): THREE.Mesh {
  const c = new THREE.Color();
  const g = campo(
    470,
    MEDIO + 2,
    -MEDIO,
    MEDIO,
    2,
    (x, z) => (x >= frenteGlaciar(z) ? tierraEn(x, z) : undefined),
    (x, z, y, pend) => {
      if (y < 0) return c.copy(HIELO_HONDO);
      if (pend > 0.45) {
        // The front: layered glacier ice, blue, with darker bands of old debris and whiter fresh-calved faces.
        const capa = Math.sin(y * 1.3 + ruido(z * 0.05, 1) * 3);
        c.copy(HIELO_AZUL).lerp(NIEVE, 0.35 + 0.25 * ruido(z * 0.2, y * 0.2));
        if (capa > 0.92) c.lerp(new THREE.Color(0x5d6a72), 0.5);
        if (ruido(z * 0.08, 5) > 0.7) c.lerp(NIEVE, 0.5);
        return c;
      }
      // The cap: snow, crevasses blue.
      return c.copy(NIEVE).lerp(HIELO_AZUL, y < 25 ? 0.5 : 0.04 + 0.06 * ruido(x * 0.05, z * 0.05));
    },
  );
  const m = new THREE.Mesh(g, std(0xffffff, { vertexColors: true, roughness: 0.45, emissive: 0x0d4a6e, emissiveIntensity: 0.22 }));
  m.name = "frente-glaciar";
  return m;
}

/** Summer meltwater falls over the front (Bråsvellbreen's), with a rushing texture and foam at their foot. */
export class Cascadas {
  readonly root = new THREE.Group();
  private readonly tex: THREE.CanvasTexture;
  constructor() {
    this.root.name = "cascadas";
    const cv = document.createElement("canvas");
    cv.width = 64;
    cv.height = 256;
    const ctx = cv.getContext("2d")!;
    for (let x = 0; x < 64; x++)
      for (let y = 0; y < 256; y += 2) {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(x * 0.7 + Math.sin(y * 0.05) * 2));
        ctx.fillStyle = `rgba(235,246,255,${a.toFixed(2)})`;
        ctx.fillRect(x, y, 1, 2);
      }
    this.tex = new THREE.CanvasTexture(cv);
    this.tex.wrapT = THREE.RepeatWrapping;
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
    const espuma = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.7 });
    for (const z of [-320, -140, 60, 230, 420]) {
      const x = frenteGlaciar(z);
      const alto = (tierraEn(x + 3, z) ?? 26) + 0.5;
      const ancho = 3 + 5 * h01(z, 2);
      const caida = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat);
      caida.rotation.y = Math.PI / 2;
      caida.position.set(x - 0.8, alto / 2, z);
      const pie = new THREE.Mesh(new THREE.CircleGeometry(ancho * 0.9, 16).rotateX(-Math.PI / 2), espuma);
      pie.position.set(x - ancho * 0.6, 0.05, z);
      this.root.add(caida, pie);
    }
  }
  frame(t: number): void {
    this.tex.offset.y = t * 1.6;
  }
}

/** A block falling from the front (calving) and its splash: the scene starts one now and then. */
export class Desprendimiento {
  readonly root = new THREE.Group();
  private bloque: THREE.Mesh;
  private ola: THREE.Mesh;
  private t = -1;
  private z = 0;
  constructor() {
    this.bloque = new THREE.Mesh(new THREE.BoxGeometry(6, 14, 9), std(0xb9e2f2, { roughness: 0.3, emissive: 0x0d4a6e, emissiveIntensity: 0.3, flatShading: true }));
    this.ola = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
    this.root.add(this.bloque, this.ola);
    this.root.visible = false;
  }
  empezar(z: number): void {
    this.z = z;
    this.t = 0;
    this.root.visible = true;
  }
  get activo(): boolean {
    return this.t >= 0;
  }
  frame(dt: number): void {
    if (this.t < 0) return;
    this.t += dt;
    const x = frenteGlaciar(this.z);
    const alto = 20;
    // It leans out, then falls (free fall, 9,8 m/s²) and sinks.
    const inclina = Math.min(1, this.t / 2.5);
    const cae = Math.max(0, this.t - 2.5);
    this.bloque.position.set(x - 4 - inclina * 2, Math.max(-12, alto - 4.9 * cae * cae), this.z);
    this.bloque.rotation.z = inclina * 0.5 + cae * 0.6;
    const choque = this.t - (2.5 + Math.sqrt(alto / 4.9));
    this.ola.visible = choque > 0;
    if (choque > 0) {
      this.ola.position.set(x - 8, 0.1, this.z);
      this.ola.scale.setScalar(2 + choque * 14);
      (this.ola.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - choque * 0.12);
    }
    if (this.t > 14) {
      this.t = -1;
      this.root.visible = false;
    }
  }
}

// ── Torellneset ──────────────────────────────────────────────────────────────────────────────────────────────────────────

export function playaArte(): THREE.Mesh {
  const c = new THREE.Color();
  const R = TORELLNESET.a * 1.2;
  const g = campo(
    TORELLNESET.x - R,
    TORELLNESET.x + R,
    TORELLNESET.z - R,
    TORELLNESET.z + R,
    2,
    (x, z) => {
      const t = tierraEn(x, z);
      return t !== undefined && x < frenteGlaciar(z) ? t : undefined;
    },
    (x, z, y) => {
      if (y < 0.15) return c.setHex(0x4a4a46);
      // Grey shingle, darker where wet, with lichen and snow patches higher up.
      c.setHex(0x77736a).lerp(new THREE.Color(0x5e5a52), ruido(x * 0.4, z * 0.4));
      if (y > 1.6 && ruido(x * 0.06, z * 0.06) > 0.62) c.lerp(NIEVE, 0.7);
      return c;
    },
    -1.5,
  );
  const m = new THREE.Mesh(g, std(0xffffff, { vertexColors: true, roughness: 1 }));
  m.name = "torellneset";
  return m;
}

// ── Lo menudo de cada sección ────────────────────────────────────────────────────────────────────────────────────────────

/** The section's small things (its compartment): ridge blocks on the pack, brash ice, driftwood. */
export function detalleSeccion(id: string, v: Ventana): THREE.Group {
  const root = new THREE.Group();
  root.name = `detalle-${id}`;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  if (id === "banquisa" || id === "estrecho") {
    // Pressure ridges: piled tilted slabs of sea ice along the ridge lines.
    const N = 2600;
    const bloques = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std(0xdcecf4, { roughness: 0.5, emissive: 0x0b2a3a, emissiveIntensity: 0.25, flatShading: true }), N);
    let k = 0;
    for (let i = 0; i < N * 6 && k < N; i++) {
      const x = v.x0 + h01(i, 41) * (v.x1 - v.x0);
      const z = v.z0 + h01(41, i) * (v.z1 - v.z0);
      const c = cresta(x, z);
      if (c < 0.4 || !enBanquisa(x, z)) continue;
      e.set((h01(i, 1) - 0.5) * 1.6, h01(i, 2) * 6, (h01(i, 3) - 0.5) * 1.6);
      q.setFromEuler(e);
      const t = 0.8 + 1.8 * h01(i, 4);
      m4.compose(p.set(x, BORDO_BANQUISA + c * 0.6, z), q, s.set(t, 0.35 + 0.4 * h01(i, 6), t * 0.7));
      bloques.setMatrixAt(k++, m4);
    }
    bloques.count = k;
    root.add(bloques);
  }
  if (id === "frente" || id === "icebergs") {
    // Brash ice and bergy bits: the broken ice floating at the glacier's foot and round the bergs.
    const N = 1800;
    const trozos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), std(0xd6eef8, { roughness: 0.35, emissive: 0x0d4a6e, emissiveIntensity: 0.3, flatShading: true }), N);
    let k = 0;
    for (let i = 0; i < N * 4 && k < N; i++) {
      const x = v.x0 + h01(i, 51) * (v.x1 - v.x0);
      const z = v.z0 + h01(51, i) * (v.z1 - v.z0);
      const junto = id === "frente" ? frenteGlaciar(z) - x : 30;
      if (junto < 1 || junto > 70 * h01(i, 9) + 8) continue;
      if (tierraEn(x, z) !== undefined) continue;
      const t = 0.3 + 2.2 * h01(i, 7) ** 3;
      e.set(h01(i, 1) * 6, h01(i, 2) * 6, 0);
      q.setFromEuler(e);
      m4.compose(p.set(x, t * 0.15, z), q, s.set(t, t * 0.6, t * 0.9));
      trozos.setMatrixAt(k++, m4);
    }
    trozos.count = k;
    root.add(trozos);
  }
  if (id === "torellneset") {
    // Driftwood: Siberian logs the currents bring to Svalbard's beaches, lying along the storm berms.
    const N = 140;
    const troncos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.22, 1, 7), std(0x8d8070, { roughness: 1 }), N);
    let k = 0;
    for (let i = 0; i < N * 6 && k < N; i++) {
      const x = TORELLNESET.x + (h01(i, 61) - 0.5) * TORELLNESET.a * 2;
      const z = TORELLNESET.z + (h01(61, i) - 0.5) * TORELLNESET.b * 2.4;
      const y = tierraEn(x, z);
      if (y === undefined || y < 0.4 || y > 1.4 || !dentro(v, x, z)) continue;
      e.set(Math.PI / 2, 0, h01(i, 2) * 6);
      q.setFromEuler(e);
      m4.compose(p.set(x, y + 0.15, z), q, s.set(1, 3 + 6 * h01(i, 3), 1));
      troncos.setMatrixAt(k++, m4);
    }
    troncos.count = k;
    root.add(troncos);
  }
  return root;
}

// ── Lejos ────────────────────────────────────────────────────────────────────────────────────────────────────────────────

interface Monte {
  readonly x: number;
  readonly z: number;
  readonly r: number;
  readonly alto: number;
  readonly forma: "pico" | "mesa" | "domo";
}

/**
 * Past the strait: Spitsbergen's sharp snowy peaks to the west and south-west (the photos' jagged range), the flat-topped
 * dolerite mesas north and south (the photo of the bear on the floe), and Austfonna's white dome to the east.
 */
const MONTES: readonly Monte[] = [
  ...Array.from({ length: 9 }, (_, i): Monte => ({ x: -2600 - 600 * h01(i, 1), z: -2200 + i * 560, r: 700 + 300 * h01(i, 2), alto: 520 + 380 * h01(i, 3), forma: "pico" })),
  { x: -1400, z: -2400, r: 900, alto: 380, forma: "mesa" },
  { x: 200, z: -3200, r: 1200, alto: 420, forma: "mesa" },
  { x: -800, z: -3000, r: 700, alto: 330, forma: "mesa" },
  { x: -1200, z: 2800, r: 1000, alto: 360, forma: "mesa" },
  { x: 400, z: 3300, r: 800, alto: 300, forma: "mesa" },
  { x: 6200, z: 0, r: 5400, alto: 420, forma: "domo" },
];

function monteGeo(m: Monte): THREE.BufferGeometry {
  const c = new THREE.Color();
  const lejos = new THREE.Color(0x9fb4c8);
  const g = campo(
    m.x - m.r,
    m.x + m.r,
    m.z - m.r,
    m.z + m.r,
    m.r / 40,
    (x, z) => {
      const rho = Math.hypot(x - m.x, z - m.z) / m.r;
      if (rho > 1) return undefined;
      const n = ruido((x - m.x) / 120, (z - m.z) / 120);
      // Austfonna: a cap that rises gently from its front (~30 m) to its top, far inland.
      if (m.forma === "domo") return 30 + (m.alto - 30) * Math.sqrt(1 - rho) * (1 - rho * 0.3);
      if (m.forma === "mesa") {
        // Flat top, steep sides in steps (the dolerite sills), scree at the foot.
        const lado = Math.min(1, Math.max(0, (1 - rho) / 0.35));
        const escalon = Math.floor(lado * 5) / 5;
        return m.alto * (0.15 * lado + 0.85 * (escalon * 0.3 + lado * 0.7) ** 2.2) + n * 15 - 5;
      }
      const cresta_ = Math.abs(Math.sin(Math.atan2(z - m.z, x - m.x) * 5 + n * 3));
      return m.alto * Math.max(0, 1 - rho) ** 1.4 * (0.7 + 0.3 * cresta_) + n * 40 - 5;
    },
    (x, z, y, pend) => {
      // Snow on the flat and the gullies, dark rock on the steep; washed blue-grey by the distance.
      const roca = m.forma !== "domo" && pend > 0.5 && ruido(x / 60, z / 60) > 0.3;
      c.copy(roca ? new THREE.Color(0x2b2f36) : NIEVE);
      return c.lerp(lejos, 0.25);
    },
    -10,
  );
  return g;
}

export function lejosArte(): THREE.Mesh {
  const m = new THREE.Mesh(mergeGeometries(MONTES.map(monteGeo))!, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }));
  m.name = "montes-lejos";
  return m;
}

// ── Donde vive cada animal (polo/domain/habitats.ts) ────────────────────────────────────────────────────────────────────

/**
 * The habitats: the bear's den in its drift (its mouth dark, its inside a dim blue snow vault seen from within), the
 * seals' breathing holes with their ice cones and, in spring, their lairs; the fox's dens with their mouths and the
 * greener grass over them; the ivory gulls' nests on the nunatak (summer).
 */
export function habitatsArte(e: { readonly guaridas: boolean; readonly nidosGaviota: boolean }): THREE.Group {
  const root = new THREE.Group();
  root.name = "habitats";
  const nieve = std(0xf2f7fb, { roughness: 0.9, side: THREE.DoubleSide, emissive: 0x16324a, emissiveIntensity: 0.15 });
  const oscuro = new THREE.MeshBasicMaterial({ color: 0x0b1620 });
  // The drift: a heightfield over the talus (the den's inside is the drift's underside: double-sided snow).
  const V = ventisquero();
  const G = guaridaOso();
  const c = new THREE.Color();
  const deriva = campo(
    V.x - V.ancho / 2 - 1,
    V.x + V.ancho / 2 + 1,
    V.z - V.largo / 2 - 1,
    V.z + V.largo / 2 + 1,
    0.5,
    (x, z) => {
      const h = alturaVentisquero(x, z);
      return h > 0.02 ? (tierraEn(x, z) ?? 0) + h : undefined;
    },
    () => c.copy(NIEVE),
    0,
  );
  root.add(new THREE.Mesh(deriva, nieve));
  // Its mouth on the lee face: an oval of shadow where the tunnel opens.
  const bx = V.x + V.ancho / 2 - 1.2;
  const by = (tierraEn(bx, G.z) ?? 1) + G.tunelAlto / 2;
  const boca = new THREE.Mesh(new THREE.CircleGeometry(1, 20), oscuro);
  boca.scale.set(G.tunelAncho / 2, G.tunelAlto / 2, 1);
  boca.rotation.y = Math.PI / 2;
  boca.position.set(bx + 0.15, by, G.z);
  root.add(boca);
  // Inside: the chamber's walls (a dim blue snow vault: the light through the snow) and the tunnel's.
  const camara = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), std(0x9fc4dc, { side: THREE.BackSide, roughness: 1, emissive: 0x2a5a7a, emissiveIntensity: 0.35 }));
  camara.scale.set(G.camaraAncho / 2, G.camaraAlto, G.camaraLargo / 2);
  camara.position.set(G.x, tierraEn(G.x, G.z) ?? 1, G.z);
  root.add(camara);
  const tunel = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true, 0, Math.PI), std(0x9fc4dc, { side: THREE.BackSide, roughness: 1, emissive: 0x2a5a7a, emissiveIntensity: 0.35 }));
  const largoT = bx - (G.x + G.camaraAncho / 2) + 0.5;
  tunel.scale.set(G.tunelAncho / 2, largoT, G.tunelAlto);
  tunel.rotation.set(0, 0, -Math.PI / 2);
  tunel.rotation.order = "ZYX";
  tunel.position.set(G.x + G.camaraAncho / 2 + largoT / 2 - 0.3, (tierraEn(G.x + 3, G.z) ?? 1), G.z);
  root.add(tunel);

  // The breathing holes: dark water, a low cone of refrozen ice round it; the lairs' mounds in spring.
  const hueco = new THREE.InstancedMesh(new THREE.CircleGeometry(HUECO_M, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x06202e }), 20);
  const cono = new THREE.InstancedMesh(new THREE.CylinderGeometry(HUECO_M + 0.05, CONO_M, 0.25, 16, 1, true).translate(0, 0.125, 0), std(0xcfe6f1, { roughness: 0.4, side: THREE.DoubleSide }), 20);
  const lair = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), std(0xf5f9fc, { roughness: 0.95 }), 20);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3(1, 1, 1);
  let kl = 0;
  respiraderos().forEach((r, i) => {
    m4.compose(p.set(r.x, BORDO_BANQUISA + 0.27, r.z), q, s.set(1, 1, 1));
    hueco.setMatrixAt(i, m4);
    m4.compose(p.set(r.x, BORDO_BANQUISA, r.z), q, s);
    cono.setMatrixAt(i, m4);
    if (e.guaridas && guaridasFoca().includes(r)) {
      m4.compose(p.set(r.x, BORDO_BANQUISA, r.z), q, s.set(LAIR.radio, LAIR.alto, LAIR.radio));
      lair.setMatrixAt(kl++, m4);
      s.set(1, 1, 1);
    }
  });
  hueco.count = cono.count = respiraderos().length;
  lair.count = kl;
  root.add(hueco, cono, lair);

  // The fox's dens: a mound of finer soil and greener grass, with 3–5 mouths.
  const verde = std(0x5c7f36, { roughness: 1 });
  for (const m of madriguerasZorro()) {
    const y = tierraEn(m.x, m.z) ?? 1;
    const monticulo = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), verde);
    monticulo.scale.set(5, 0.7, 7);
    monticulo.position.set(m.x, y - 0.1, m.z);
    root.add(monticulo);
    const n = 3 + Math.floor(h01(m.z, 1) * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + h01(i, m.z);
      const b = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), oscuro);
      b.position.set(m.x + Math.cos(a) * 3, y + 0.35, m.z + Math.sin(a) * 4.5);
      b.lookAt(m.x + Math.cos(a) * 10, y + 0.5, m.z + Math.sin(a) * 10);
      root.add(b);
    }
  }

  // The nunatak's dark rock (its shape is the ground's) and, in summer, the gulls' nest cups of moss and weed.
  const roca = campo(NUNATAK.x - NUNATAK.r, NUNATAK.x + NUNATAK.r, NUNATAK.z - NUNATAK.r, NUNATAK.z + NUNATAK.r, 1, (x, z) => (alturaNunatak(x, z) > 0.5 ? (tierraEn(x, z) ?? 0) + 0.05 : undefined), (x, z, y, pend) => c.setHex(pend > 0.3 ? 0x2b2a2c : 0x4a4640).lerp(NIEVE, ruido(x * 0.2, z * 0.2) > 0.75 ? 0.6 : 0));
  root.add(new THREE.Mesh(roca, std(0xffffff, { vertexColors: true, roughness: 0.95, flatShading: true })));
  if (e.nidosGaviota) {
    // One nest per family of its small colony (hogares.ts: its pack).
    const familias = hogarDe("gaviota-marfil")?.manada.familias ?? 1;
    const nido = new THREE.InstancedMesh(new THREE.TorusGeometry(0.35, 0.12, 6, 12).rotateX(Math.PI / 2), std(0x5d5a3a, { roughness: 1 }), familias);
    nidosGaviota()
      .slice(0, familias)
      .forEach((n0, i) => {
        m4.compose(p.set(n0.x, (tierraEn(n0.x, n0.z) ?? n0.y) + 0.1, n0.z), q, s.set(1, 1, 1));
        nido.setMatrixAt(i, m4);
      });
    nido.count = Math.min(familias, nidosGaviota().length);
    root.add(nido);
  }
  return root;
}

/**
 * The homes that are not a hole or a den (hogares.ts): the walruses' floe, stained brown where they lie, with the clam
 * shells they leave; the meltwater plume under the glacier front, milky brown with silt, where the belugas feed; the
 * humpbacks' krill patch, rust-red under the surface; the guillemots' single pointed egg on its bare ledge (summer); the
 * reindeer's moss meadow on Torellneset with a shed antler.
 */
export function hogaresArte(e: { readonly araosEnCornisa: boolean; readonly cascadas: boolean }): THREE.Group {
  const root = new THREE.Group();
  root.name = "hogares";
  const m4 = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const plano = (r: number, color: number, opacidad: number, x: number, y: number, z: number, n = 40) => {
    const g = new THREE.CircleGeometry(r, n).rotateX(-Math.PI / 2);
    // A ragged outline: the patch is not a disc.
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 1; i < pos.count; i++) {
      const k = 0.7 + 0.5 * h01(i, r);
      pos.setX(i, pos.getX(i) * k);
      pos.setZ(i, pos.getZ(i) * k);
    }
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacidad, depthWrite: false }));
    m.position.set(x, y, z);
    m.renderOrder = 2;
    root.add(m);
    return m;
  };
  // The walruses' floe.
  const t = tempanoMorsas();
  plano(t.r * 0.55, 0x6b5640, 0.55, t.x, t.bordo + 0.03, t.z);
  const conchas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), std(0xe8e2d4, { roughness: 0.6 }), 40);
  for (let i = 0; i < 40; i++) {
    const a = h01(i, 3) * Math.PI * 2;
    const r = t.r * 0.7 * Math.sqrt(h01(3, i));
    q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, a);
    m4.compose(p.set(t.x + Math.cos(a) * r, t.bordo + 0.02, t.z + Math.sin(a) * r), q, s.set(1.4, 0.6, 1));
    conchas.setMatrixAt(i, m4);
  }
  root.add(conchas);
  // The belugas' plume: stronger in summer, when the meltwater runs (Bråsvellbreen's falls).
  const b = hogarDe("beluga")!;
  for (let k = 0; k < 4; k++) plano(26 + k * 10, 0x8a7a5c, (e.cascadas ? 0.32 : 0.14) - k * 0.05, b.x + 20 + k * 14, 0.04 + k * 0.005, b.z + (k - 1.5) * 12);
  // The humpbacks' krill: a rust-red cloud just under the surface.
  const w = hogarDe("ballena")!;
  for (let k = 0; k < 3; k++) plano(14 + k * 7, 0x9a3a24, 0.22 - k * 0.05, w.x + (k - 1) * 12, -0.3 - k * 0.2, w.z + (k % 2) * 10);
  // The guillemots' egg: pear-shaped so it spins round instead of rolling off (Gaston y Jones 1998), green-blue, scrawled.
  if (e.araosEnCornisa) {
    // One egg per pair of the colony on the ledge.
    const H = hogarDe("arao")!;
    const geo = new THREE.SphereGeometry(0.08, 10, 8).translate(0, 0.08, 0);
    const mat = std(0x6fa79a, { roughness: 0.5 });
    for (let f = 0; f < H.manada.familias; f++) {
      const c = centroFamilia(H, f);
      const huevo = new THREE.Mesh(geo, mat);
      huevo.scale.set(0.75 * 2, 1.2 * 2, 0.75 * 2);
      huevo.rotation.z = Math.PI / 2.4;
      huevo.position.set(c.x + 0.2, c.alto ?? H.alto ?? 0, c.z + 0.45);
      root.add(huevo);
    }
  }
  // The reindeer's meadow and a shed antler.
  const r = hogarDe("reno")!;
  plano(16, 0x55702e, 0.5, r.x, (tierraEn(r.x, r.z) ?? 0) + 0.04, r.z);
  const cuerna = new THREE.Group();
  const hueso = std(0xd8ccb0, { roughness: 0.8 });
  const viga = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.6, 6).rotateZ(Math.PI / 2.3), hueso);
  cuerna.add(viga);
  for (let i = 0; i < 3; i++) {
    const punta = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.4, 5), hueso);
    punta.position.set(-0.5 + i * 0.45, 0.15 + i * 0.1, 0);
    punta.rotation.z = -0.5;
    cuerna.add(punta);
  }
  cuerna.rotation.x = Math.PI / 2.1;
  cuerna.position.set(r.x + 6, (tierraEn(r.x + 6, r.z + 3) ?? 0) + 0.08, r.z + 3);
  root.add(cuerna);
  return root;
}

/**
 * The tundra's plants (polo/data/hinlopen.ts FLORA_POLO), at the outdoor ×2: the green carpet and the scurvy grass under
 * the bird cliff (the guano feeds it), the saxifrage, the poppies and the dryas on the dry gravel of Torellneset and the
 * talus. In spring only the purple saxifrage flowers; in summer all; in autumn the leaves turn red-brown.
 */
export function floraArte(flora: "temprana" | "flor" | "otono"): THREE.Group {
  const root = new THREE.Group();
  root.name = "flora-polo";
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const sitios = (donde: PlantaPolo["donde"], n: number, semilla: number): { x: number; y: number; z: number }[] => {
    const out: { x: number; y: number; z: number }[] = [];
    for (let i = 0; out.length < n && i < n * 20; i++) {
      let x: number;
      let z: number;
      if (donde === "grava") {
        const enPlaya = i % 2 === 0;
        x = enPlaya ? TORELLNESET.x + (h01(i, semilla) - 0.5) * TORELLNESET.a * 2 : 0;
        z = enPlaya ? TORELLNESET.z + (h01(semilla, i) - 0.5) * TORELLNESET.b * 2.4 : -MEDIO + 10 + h01(semilla, i) * (MEDIO - 260);
        if (!enPlaya) x = bordeAlkefjellet(z) - 1 - h01(i, semilla) * (PEDRERA_M - 2);
      } else {
        z = -MEDIO + 10 + h01(semilla, i) * (MEDIO - 260);
        x = bordeAlkefjellet(z) - 1.5 - h01(i, semilla) * (PEDRERA_M - 2.5);
      }
      const y = tierraEn(x, z);
      if (y === undefined || y < 0.5) continue;
      if (donde === "grava" && x > 0 && y > 2.2) continue;
      out.push({ x, y, z });
    }
    return out;
  };
  const otono = new THREE.Color(0x8a4a2a);
  FLORA_POLO.forEach((pl, k) => {
    const n = pl.id === "musgo" ? 900 : 500;
    const hoja = new THREE.Color(pl.hoja);
    if (flora === "otono") hoja.lerp(otono, 0.65);
    if (flora === "temprana") hoja.lerp(new THREE.Color(0x6a6a52), 0.5);
    const alto = pl.altoM * FUERA_POLO;
    // A cushion (saxifrage, dryas, moss, willow) or a tuft with a stalk (poppy, sorrel, scurvy grass).
    const cojin = pl.id === "saxifraga-purpura" || pl.id === "dryas" || pl.id === "musgo" || pl.id === "sauce-polar";
    const geo = cojin ? new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2) : new THREE.ConeGeometry(0.6, 1, 6).translate(0, 0.5, 0);
    const mat = std(hoja.getHex(), { roughness: 1, flatShading: true });
    const plantas = new THREE.InstancedMesh(geo, mat, n);
    const ps = sitios(pl.donde, n, 91 + k * 7);
    const florece = pl.flor !== undefined && (flora === "flor" || (flora === "temprana" && pl.florece === "temprana"));
    const flores = florece ? new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), std(pl.flor!, { roughness: 0.6, emissive: pl.flor!, emissiveIntensity: 0.12 }), n) : undefined;
    ps.forEach((o, i) => {
      const w = (cojin ? (pl.id === "musgo" ? 0.45 : 0.2) : 0.1) * (0.7 + 0.6 * h01(i, k)) * 2;
      q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, h01(k, i) * 6);
      m4.compose(p.set(o.x, o.y - 0.02, o.z), q, s.set(w, Math.max(alto, 0.04), w));
      plantas.setMatrixAt(i, m4);
      if (flores) {
        const r = pl.id === "amapola-svalbard" ? 0.05 : 0.03;
        m4.compose(p.set(o.x, o.y + alto + r, o.z), q, s.set(r * 2, r * 1.3, r * 2));
        flores.setMatrixAt(i, m4);
      }
    });
    plantas.count = ps.length;
    root.add(plantas);
    if (flores) {
      flores.count = ps.length;
      root.add(flores);
    }
  });
  return root;
}
