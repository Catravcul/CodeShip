import { CortejoVista } from "./adapters/three/cortejo-vista";
import { companerasDe, descEnMapa, insigniaPorId, nombreEnMapa } from "@modules/insignias/data/insignias";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { figuraJugadora } from "./adapters/three/jugadora";
import { Paseo, type EscenaPropia, type Mando, type Sitio, type VistaFauna } from "./escena-propia";
import { ARBOLES, FUERA_SELVA as F, SELVA, SOLIMOES, type Arbol } from "@modules/selva/data/mamiraua";
import { aguaEn, alCanal, alLago, alturaSuelo, bosque, canalX } from "@modules/selva/domain/varzea";
import { SECCIONES, dentro, seccionAhora, seccionDe, ventana, type Seccion, type Ventana } from "@modules/selva/domain/secciones";
import { GenteEscena } from "./gente-escena";
import { CORROS_SELVA, LLEGADA_SELVA, pisaSelva } from "@modules/selva/application/gente";
import { HUMANOS } from "@modules/personajes/data/humanos";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import { DayNight } from "./adapters/three/day-night";
import { poderDeAnaconda } from "./adapters/three/poderes-guardianes";
import { AnacondaVoladora } from "./adapters/three/anaconda-voladora";
import { FaunaSelva } from "./selva-fauna";
import { Seguimiento } from "@modules/tasks/application/seguir";
import { LIMITE_SELVA, PROTECCIONES_SANTUARIOS } from "@modules/protecciones/data/protecciones";
import { giroCirculos, nieblaCirculos, nivelCirculos, vueltaCirculos, type NivelCirculos } from "@modules/protecciones/domain/bosque-en-circulos";
import { PERIMETRO_GUARDIANA, RONDA_GUARDIANA, rutaGuardiana } from "@modules/selva/domain/guardiana";

/**
 * LA SELVA AMAZÓNICA (Berón 2026-12-17), the 1's third escenario: 400 × 400 m of the Mamirauá várzea
 * (modules/selva/data/mamiraua.ts): the white-water channel, the dark lake with the giant waterlilies, the forest in its
 * layers (emergent ceibas, the canopy, Cecropia on the banks, açaí and murumuru palms, the understory, lianas), the
 * year's flood mark on every trunk, mist and a hard sun. The anaconda, the 1's protector, has moved here: she swims
 * round the lake (at the 1's guardian size).
 */
const R = SELVA.medio;

function std(color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
}

/** Deterministic 0..1. */
const h01 = (a: number, b: number) => {
  const s = Math.sin(a * 91.17 + b * 37.31) * 9182.73;
  return s - Math.floor(s);
};

function suelo(v: Ventana): THREE.Mesh {
  const w = v.x1 - v.x0;
  const d = v.z1 - v.z0;
  const g = new THREE.PlaneGeometry(w, d, Math.ceil(w / 2.2), Math.ceil(d / 2.2));
  g.rotateX(-Math.PI / 2);
  g.translate((v.x0 + v.x1) / 2, 0, (v.z0 + v.z1) / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = alturaSuelo(x, z);
    pos.setY(i, y);
    // Mud by the water (the band the falling water left), leaf litter under the forest.
    // The charapas' sandbar on the channel's bend (the praia section): pale sand.
    if (z > 105 && alCanal(x, z) < 18 && y < 1.4) c.setRGB(0.78, 0.68, 0.5);
    else if (y < 0.6) c.setRGB(0.36, 0.29, 0.2);
    else c.setRGB(0.16 + 0.05 * h01(x, z), 0.15 + 0.05 * h01(z, x), 0.08);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
}

function agua(v: Ventana): THREE.Mesh {
  const g = new THREE.PlaneGeometry(v.x1 - v.x0, v.z1 - v.z0, Math.ceil((v.x1 - v.x0) / 4.4), Math.ceil((v.z1 - v.z0) / 4.4));
  g.rotateX(-Math.PI / 2);
  g.translate((v.x0 + v.x1) / 2, 0, (v.z0 + v.z1) / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // White water (sediment, café con leche) in the channel; the lake's black-green still water.
    const k = Math.max(0, Math.min(1, (alLago(x, z) + 10) / 30));
    const r = 0.17 + (0.52 - 0.17) * k;
    const gg = 0.17 + (0.4 - 0.17) * k;
    const b = 0.1 + (0.27 - 0.1) * k;
    col.set([r, gg, b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }));
  m.position.y = 0;
  return m;
}

/** A palm crown: fronds radiating and arching down, one geometry (instanced). */
function coronaPalmera(n: number, largo: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const f = new THREE.BoxGeometry(0.5, 0.03, largo);
    f.translate(0, 0, largo / 2);
    f.rotateX(0.35 + (i % 3) * 0.15);
    f.rotateY((i / n) * Math.PI * 2);
    parts.push(f);
  }
  return mergeGeometries(parts)!;
}

/** The ceiba's buttresses: thin wide fins round its foot. */
function contrafuertes(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const f = new THREE.BufferGeometry();
    // A triangle fin: along the ground 1 unit out, up the trunk 1 unit.
    f.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0.06, 1, 0, 0.06, 0, 1, 0.06], 3));
    f.setIndex([0, 1, 2, 3, 5, 4, 0, 3, 4, 0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 3, 2, 3, 0]);
    f.rotateY((i / 6) * Math.PI * 2 + 0.3);
    parts.push(f);
  }
  const g = mergeGeometries(parts)!;
  g.computeVertexNormals();
  return g;
}

/** One section's forest, twice its real size (`F`, reglas.md §6.3; its bushes fewer, to cover the same ground) (its window only: the compartment), drawn from the same deterministic várzea. */
function selvaArt(win: Ventana): THREE.Group {
  const root = new THREE.Group();
  root.add(suelo(win), agua(win));
  const arboles = bosque().filter((t) => dentro(win, t.x, t.z));
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number) => {
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.count = 0;
    root.add(m);
    return m;
  };
  const poner = (m: THREE.InstancedMesh, x: number, y: number, z: number, sx: number, sy: number, sz: number, rotY = 0, color?: THREE.Color) => {
    if (!dentro(win, x, z) || m.count >= m.instanceMatrix.count) return;
    q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, rotY);
    m4.compose(v.set(x, y, z), q, s.set(sx, sy, sz));
    m.setMatrixAt(m.count, m4);
    if (color) m.setColorAt(m.count, color);
    m.count++;
  };
  const N = arboles.length;
  const tronco = inst(new THREE.CylinderGeometry(0.85, 1, 1, 8).translate(0, 0.5, 0), std(0x6e6252, { roughness: 0.95 }), N);
  const mancha = inst(new THREE.CylinderGeometry(1.02, 1.04, 1, 8).translate(0, 0.5, 0), std(0x4a3d2c, { roughness: 1 }), N);
  const copas = inst(new THREE.IcosahedronGeometry(0.5, 1), std(0xffffff, { roughness: 0.9, flatShading: true }), N * 3);
  const sombrilla = inst(new THREE.CylinderGeometry(0.5, 0.42, 0.12, 9), std(0xffffff, { roughness: 0.9, flatShading: true }), N);
  const palmas = inst(coronaPalmera(9, 1), std(0x3f6b2a, { roughness: 0.85, side: THREE.DoubleSide }), N * 2);
  const fins = inst(contrafuertes(), std(0x7a6c58, { roughness: 0.95, side: THREE.DoubleSide }), 200);
  const verdes = [0x1f4a1c, 0x2e5c22, 0x3b6b2a, 0x274f20, 0x46752f, 0x1a3d18];
  const col = new THREE.Color();
  for (const t of arboles) {
    const y0 = alturaSuelo(t.x, t.z);
    const a = ARBOLES[t.tipo];
    const rot = h01(t.x, t.z) * Math.PI * 2;
    const palm = t.tipo === "acai" || t.tipo === "murumuru";
    const r = F * (t.tipo === "ceiba" ? 1.4 : palm ? (t.tipo === "acai" ? 0.09 : 0.16) : t.tipo === "cecropia" ? 0.16 : 0.35 + 0.25 * h01(t.z, t.x));
    if (t.tipo === "acai") {
      // Several thin stems in a clump.
      for (let k = 0; k < 3; k++) {
        const dx = Math.cos(rot + k * 2.1) * 0.6 * F;
        const dz = Math.sin(rot + k * 2.1) * 0.6 * F;
        const hk = t.alto * (0.75 + 0.12 * k);
        poner(tronco, t.x + dx, y0, t.z + dz, r, hk, r);
        poner(palmas, t.x + dx, y0 + hk, t.z + dz, 3.2 * F, 2.4 * F, 3.2 * F, rot + k);
      }
    } else poner(tronco, t.x, y0, t.z, r, t.alto * (palm ? 1 : 0.72), r);
    // The flood mark: a muddy band from the ground to this year's high water.
    const marca = SELVA.marcaCrecidaM - y0;
    if (marca > 0.2) poner(mancha, t.x, y0, t.z, r, Math.min(marca, t.alto * 0.7), r);
    if (t.tipo === "murumuru") poner(palmas, t.x, y0 + t.alto, t.z, 3.4 * F, 2.2 * F, 3.4 * F, rot);
    if (t.tipo === "cecropia") poner(sombrilla, t.x, y0 + t.alto * 0.72 + 0.1, t.z, t.copa, 1.4 * F, t.copa, rot, col.setHex(0x9fb58a));
    if (t.tipo === "dosel" || t.tipo === "ceiba") {
      const top = y0 + t.alto * 0.72;
      const n = t.tipo === "ceiba" ? 5 : 3;
      for (let k = 0; k < n; k++) {
        const ang = rot + (k / n) * Math.PI * 2;
        const off = t.copa * (k === 0 ? 0 : 0.28);
        const w = t.copa * (t.tipo === "ceiba" ? 0.55 : 0.7);
        poner(copas, t.x + Math.cos(ang) * off, top + t.alto * 0.12 + (k % 2) * 1.5 * F, t.z + Math.sin(ang) * off, w, w * (t.tipo === "ceiba" ? 0.35 : 0.55), w, ang, col.setHex(verdes[(Math.floor(h01(t.x + k, t.z) * 97) + k) % verdes.length]!));
      }
      if (t.tipo === "ceiba") poner(fins, t.x, y0, t.z, 4.5 * F, 5 * F, 4.5 * F, rot);
    }
    void a;
  }
  for (const m of [copas, sombrilla]) if (m.instanceColor) m.instanceColor.needsUpdate = true;

  // Understory: heliconias and young trees, many.
  const NS = 4200;
  const sotobosque = inst(new THREE.IcosahedronGeometry(0.8, 0).translate(0, 0.6, 0), std(0xffffff, { roughness: 0.9, flatShading: true }), NS);
  const helico = inst(new THREE.BoxGeometry(0.08, 0.35, 0.16), std(0xd63a1e, { emissive: 0x3a0a00 }), 1400);
  // The middle storey: young trees and treelets of 4–10 m (8–20 here) with small crowns (the forest is a wall of green at eye level).
  const NM = 1500;
  const medio = inst(new THREE.IcosahedronGeometry(1, 0), std(0xffffff, { roughness: 0.9, flatShading: true }), NM);
  const varas = inst(new THREE.CylinderGeometry(0.06, 0.08, 1, 5).translate(0, 0.5, 0), std(0x6a5d48), NM);
  for (let i = 0; i < NM; i++) {
    const x = (h01(i, 31) * 2 - 1) * R;
    const z = (h01(31, i) * 2 - 1) * R;
    const y = alturaSuelo(x, z);
    if (y < 0.3) continue;
    const hgt = (4 + h01(i, 13) * 6) * F;
    poner(varas, x, y, z, F, hgt, F);
    const w = (1.2 + h01(13, i) * 1.6) * F;
    poner(medio, x, y + hgt, z, w, w * 0.7, w, h01(i, 4) * 6, col.setHex(verdes[(i * 7) % verdes.length]!));
  }
  if (medio.instanceColor) medio.instanceColor.needsUpdate = true;
  for (let i = 0; i < NS; i++) {
    const x = (h01(i, 1) * 2 - 1) * R;
    const z = (h01(1, i) * 2 - 1) * R;
    const y = alturaSuelo(x, z);
    if (y < 0.3) continue;
    const k = (0.5 + h01(i, i) * 1.3) * F;
    poner(sotobosque, x, y, z, k, k * (0.8 + h01(i, 7)), k, h01(i, 3) * 6, col.setHex(verdes[i % verdes.length]!).offsetHSL(0, 0, 0.04));
    if (i % 3 === 0 && helico.count < 1400) poner(helico, x + 0.3, y + k * 1.1, z, F, F, F, h01(i, 9) * 6);
  }
  if (sotobosque.instanceColor) sotobosque.instanceColor.needsUpdate = true;
  // Lianas: thin cords hanging from the canopy.
  const lianas = inst(new THREE.CylinderGeometry(0.04, 0.04, 1, 4).translate(0, -0.5, 0), std(0x4b4a2a), 500);
  arboles.filter((t) => t.tipo === "dosel" || t.tipo === "ceiba").slice(0, 2000).forEach((t, i) => {
    if (i % 4) return;
    const y0 = alturaSuelo(t.x, t.z) + t.alto * 0.75;
    const largo = t.alto * (0.4 + 0.5 * h01(i, t.x));
    const m = new THREE.Matrix4().compose(v.set(t.x + t.copa * 0.3, y0, t.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08 * (h01(i, 2) - 0.5), 0, 0.12 * (h01(2, i) - 0.5))), s.set(F, largo, F));
    if (lianas.count < 500) lianas.setMatrixAt(lianas.count++, m);
  });
  // Giant waterlilies on the lake (Victoria amazonica: up to 3 m across, rim turned up) and their flowers.
  const hoja = inst(new THREE.CylinderGeometry(1, 1, 0.04, 20), std(0x4e7a2a, { roughness: 0.6 }), 160);
  const borde = inst(new THREE.TorusGeometry(1, 0.05, 4, 20).rotateX(Math.PI / 2), std(0x8a3b2a, { roughness: 0.6 }), 160);
  const flor = inst(new THREE.SphereGeometry(0.18, 8, 6), std(0xffffff, { emissive: 0x332222 }), 30);
  for (let i = 0; i < 400 && hoja.count < 70; i++) {
    const a = h01(i, 11) * Math.PI * 2;
    const rr = Math.sqrt(h01(11, i)) * (SELVA.lago.r - 3);
    const x = SELVA.lago.x + Math.cos(a) * rr;
    const z = SELVA.lago.z + Math.sin(a) * rr;
    if (alturaSuelo(x, z) > -0.3) continue;
    const d = (0.7 + h01(i, 5) * 0.8) * F;
    poner(hoja, x, 0.03, z, d, 1, d);
    poner(borde, x, 0.06, z, d, 1, d);
    if (i % 6 === 0 && flor.count < 30) poner(flor, x + d * 0.3, 0.18 * F, z, F, 0.6 * F, F, 0, col.setHex(i % 12 ? 0xfff8f0 : 0xe58aa8));
  }
  if (flor.instanceColor) flor.instanceColor.needsUpdate = true;
  // Floating meadows (capim) along the channel's banks.
  const capim = inst(new THREE.BoxGeometry(1, 0.25, 1), std(0x7fa83a, { roughness: 0.9 }), 300);
  for (let i = 0; i < 300; i++) {
    const z = (h01(i, 21) * 2 - 1) * R;
    const side = i % 2 ? 1 : -1;
    const x = canalX(z) + side * (SELVA.canalAnchoM / 2 - 2 - h01(21, i) * 5);
    if (alCanal(x, z) > 0) continue;
    poner(capim, x, 0.08 * F, z, 3 + h01(i, 4) * 6, F, 2 + h01(4, i) * 4, h01(i, 8) * 3);
  }
  // The floating house of the restinga (the várzea's houses float, moored to the bank, and rise with the flood:
  // «flutuantes», as the Instituto Mamirauá's): a log raft, plank walls, a palm-thatch roof, a canoe alongside.
  const cx = canalX(-150) - SELVA.canalAnchoM / 2 + 6;
  if (dentro(win, cx, -150)) root.add(casaFlotante(cx, -150));
  return root;
}

function casaFlotante(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const madera = std(0x7a5a3a, { roughness: 0.9 });
  const oscura = std(0x4a3626, { roughness: 0.95 });
  const paja = std(0xb59a5a, { roughness: 1, flatShading: true });
  for (let i = 0; i < 5; i++) {
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 9, 10), oscura);
    tronco.rotation.x = Math.PI / 2;
    tronco.position.set(-3 + i * 1.5, 0.1, 0);
    g.add(tronco);
  }
  const plataforma = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.15, 9), madera);
  plataforma.position.y = 0.55;
  g.add(plataforma);
  const pared = (w: number, d: number, px: number, pz: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, d), madera);
    m.position.set(px, 1.85, pz);
    g.add(m);
  };
  pared(5.2, 0.1, 0, -2.5);
  pared(0.1, 5, -2.6, 0);
  pared(0.1, 5, 2.6, 0);
  pared(2, 0.1, -1.6, 2.5);
  pared(2, 0.1, 1.6, 2.5);
  const techo = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 4, 1), paja);
  techo.rotation.y = Math.PI / 4;
  techo.scale.set(1, 1, 1.25);
  techo.position.y = 4.15;
  g.add(techo);
  const canoa = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 5, 4, 8), oscura);
  canoa.rotation.x = Math.PI / 2;
  canoa.scale.set(1, 1, 0.5);
  canoa.position.set(4.6, 0.05, 1);
  g.add(canoa);
  g.position.set(x, 0, z);
  g.name = "casa-flotante";
  return g;
}

/** The anaconda as a chain of segments along her way (head first), olive with black blotches, a little under the water. */
function anacondaVista(): { readonly g: THREE.Group; readonly cabeza: THREE.Object3D; frame(t: number, en: (k: number) => { x: number; z: number }): void } {
  const LARGO = 9.2;
  const GROSOR = 0.42;
  const N = 46;
  const g = new THREE.Group();
  const seg = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 8), std(0xffffff, { roughness: 0.55 }), N);
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) seg.setColorAt(i, c.setHex(i % 3 === 1 ? 0x1c1f12 : 0x56602a));
  g.add(seg);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), std(0x4e5826, { roughness: 0.5 }));
  cabeza.scale.set(GROSOR * 0.9, GROSOR * 0.6, GROSOR * 1.5);
  g.add(cabeza);
  for (const sx of [-1, 1]) {
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), std(0xd8c030, { emissive: 0x302800 }));
    ojo.position.set(sx * 0.16, 0.13, 0.12);
    cabeza.add(ojo);
  }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3();
  return {
    g,
    cabeza,
    frame(t, en) {
      const vel = 0.32; // m/s, a slow swim
      const k0 = (t * vel) / (SELVA.lago.r * 0.55);
      const paso = LARGO / N / (SELVA.lago.r * 0.55);
      for (let i = 0; i < N; i++) {
        const p = en(k0 - i * paso);
        const w = Math.sin((i / N) * Math.PI) ** 0.4 * GROSOR + 0.05;
        const lado = Math.sin(t * 2.2 - i * 0.35) * 0.18 * (i / N);
        m.compose(v.set(p.x + lado, -0.12 + 0.02 * Math.sin(i), p.z), q, sc.set(w, w * 0.8, w * 1.4));
        seg.setMatrixAt(i, m);
      }
      seg.instanceMatrix.needsUpdate = true;
      const a = en(k0 + paso);
      const b = en(k0 + 2 * paso);
      cabeza.position.set(a.x, -0.02, a.z);
      cabeza.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    },
  };
}

/**
 * Past the forest we walk: the canopy on to the horizon and the Solimões east, seen from above (fog off: the mist hides
 * them from below; from the air they are what she sees). Planes facing up only: from under the canopy they are not there.
 */
function lejos(): THREE.Group {
  const g = new THREE.Group();
  const orilla = SOLIMOES.centroX - SOLIMOES.anchoM / 2;
  const otra = SOLIMOES.centroX + SOLIMOES.anchoM / 2;
  const dosel = new THREE.MeshLambertMaterial({ color: 0x2c4527, fog: false });
  const oeste = new THREE.Shape([new THREE.Vector2(-6000, -6000), new THREE.Vector2(orilla, -6000), new THREE.Vector2(orilla, 6000), new THREE.Vector2(-6000, 6000)]);
  const hueco = new THREE.Path();
  hueco.absarc(0, 0, R * 1.06, 0, Math.PI * 2, true);
  oeste.holes.push(hueco);
  const este = new THREE.Shape([new THREE.Vector2(otra, -6000), new THREE.Vector2(6000, -6000), new THREE.Vector2(6000, 6000), new THREE.Vector2(otra, 6000)]);
  for (const sh of [oeste, este]) {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48), dosel);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 26 * F;
    g.add(m);
  }
  const rio = new THREE.Mesh(new THREE.PlaneGeometry(SOLIMOES.anchoM, 12000), new THREE.MeshStandardMaterial({ color: SOLIMOES.color, roughness: 0.35, metalness: 0.05, fog: false }));
  rio.rotation.x = -Math.PI / 2;
  rio.position.set(SOLIMOES.centroX, 0, 0);
  g.add(rio);
  return g;
}

export function crearSelva(o: { readonly camera: THREE.PerspectiveCamera; say(t: string, s?: number): void; golpe?(g: Golpe): void; seDefiende?(): boolean }): EscenaPropia & { readonly paseo: Paseo; readonly prueba: unknown } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc9d6cf);
  // Humid air: mist in the forest (Berón's first photo); thick enough to hide the section's edge (its compartment).
  scene.fog = new THREE.FogExp2(0xbfd0c0, 0.011);
  // Sun and sky: a hard tropical sun through wet air, and its day and night (adapters/three/day-night.ts).
  const hemi = new THREE.HemisphereLight(0xdfeef5, 0x2b3a20, 0.9);
  const sol = new THREE.DirectionalLight(0xfff4dc, 2.2);
  scene.add(hemi, sol);
  const cielo = new DayNight(scene, hemi, sol, { fondo: true, diaCielo: 0xc9d6cf, diaNiebla: 0xbfd0c0, solDia: 2.2, hemiDia: 0.9 });
  let hora = 9;

  const avatar = { g: new THREE.Group(), f: figuraJugadora(0.94) };
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);
  const paseo = new Paseo(o.camera, { suelo: (x, z) => (Math.abs(x) < R - 2 && Math.abs(z) < R - 2 ? alturaSuelo(x, z) : undefined), agua: aguaEn }, avatar);
  const inicioX = canalX(-150) - 70;
  paseo.poner(inicioX, -150, -Math.PI / 2 - 0.4);

  // --- The compartments (modules/selva/domain/secciones.ts): only her section's forest and animals are drawn ---
  // A blow knocks her down for real (escena-propia.ts `derribar`), and her body takes it (the host's health).
  const tumbar = (g: Golpe): void => {
    if (g.dano.severidad > 0) paseo.derribar(2 + 3 * g.dano.severidad);
    o.golpe?.(g);
  };
  const fauna = new FaunaSelva({ say: o.say, ...(o.golpe ? { golpe: (g: Golpe) => tumbar(g) } : {}) });
  scene.add(fauna.root);
  // --- Every human we have (reglas.md §6.6), where they gather in its sections (the mist hides the other ones'). ---
  let dia = 0;
  const gente = new GenteEscena({ quienes: HUMANOS, corros: CORROS_SELVA, pisa: pisaSelva, llega: LLEGADA_SELVA });
  scene.add(gente.root);
  let seccion: Seccion = seccionDe(paseo.x, paseo.z);
  let arte: THREE.Group | undefined;
  let vent: Ventana = ventana(seccion);
  /** Opens a section: its animals near her or, `enSuSitio`, where the «Fauna» window says they are. */
  function abrir(s: Seccion, enSuSitio = false): void {
    if (arte) {
      scene.remove(arte);
      arte.traverse((n) => {
        const m = n as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((q) => q.dispose());
        else mat?.dispose();
      });
    }
    seccion = s;
    vent = ventana(s);
    arte = selvaArt(vent);
    scene.add(arte);
    fauna.poner(s, vent, enSuSitio ? undefined : { x: paseo.x, z: paseo.z });
  }
  abrir(seccion);

  // The anaconda (Berón 2026-12-17: she moves here). A green anaconda by the outdoor rule (fauna ×2): 9,2 m (4,6 m real:
  // fauna/data/morfologia/anaconda.ts), swimming round the lake with her back and eyes just out (Rivas 2015).
  const anaconda = anacondaVista();
  scene.add(anaconda.g);
  const ANACONDA_LAGO = "anaconda:lago";
  // And the 1's guardian at her own size, flying over the Amazon (the magnate grimorio: adapters/three/anaconda-voladora.ts).
  // She swims the Solimões (widened so she fits) and rises over the várzea (modules/selva/domain/guardiana.ts).
  const guardiana = new AnacondaVoladora(undefined, { en: rutaGuardiana, velocidadMs: RONDA_GUARDIANA.velocidadMs, inicioS: PERIMETRO_GUARDIANA * 0.38 });
  const poder = poderDeAnaconda(guardiana);
  scene.add(guardiana.root, poder.root);
  // With her go the selva's six insignias (modules/insignias/application/cortejos.ts).
  const cortejo = new CortejoVista("selva");
  scene.add(cortejo.root);
  scene.add(lejos());
  // --- The barrier: the forest that turns her round (protecciones.ts LIMITE_SELVA, domain/bosque-en-circulos.ts) ---
  const textosBarrera = PROTECCIONES_SANTUARIOS.find((q) => q.id === "selva")!.textos!.lado;
  const NIEBLA = 0.011;
  let nivelAntes: NivelCirculos = 0;
  let antes = { x: paseo.x, z: paseo.z };
  function barrera(dt: number): void {
    // (In a friendly duel she is where it has her.)
    if (paseo.ajeno) return;
    const p = { x: paseo.x, y: paseo.y, z: paseo.z };
    const anduvo = Math.hypot(p.x - antes.x, p.z - antes.z) > 0.005;
    // Her heading bends while she goes (she does not notice it: she walks a circle).
    if (anduvo) paseo.yaw += giroCirculos(LIMITE_SELVA, p) * dt;
    (scene.fog as THREE.FogExp2).density = NIEBLA + (0.09 - NIEBLA) * nieblaCirculos(LIMITE_SELVA, p);
    const v = vueltaCirculos(LIMITE_SELVA, p);
    if (v) {
      paseo.poner(v.x, v.z, v.yaw);
      // The sphere has a top too: flying, she comes back down inside it as well.
      if (paseo.volando) paseo.y = v.y;
    }
    const n = v ? 3 : nivelCirculos(LIMITE_SELVA, { x: paseo.x, y: paseo.y, z: paseo.z });
    if (n > nivelAntes) o.say(textosBarrera[n as 1 | 2 | 3], 4);
    nivelAntes = v ? 1 : n;
    antes = { x: paseo.x, z: paseo.z };
  }
  let t = 0;
  const ANILLO = SELVA.lago.r * 0.55;
  const anacondaEn = (k: number) => ({ x: SELVA.lago.x + Math.cos(k) * ANILLO + Math.sin(k * 5) * 2, z: SELVA.lago.z + Math.sin(k) * ANILLO });

  const ceiba = bosque().filter((q: { tipo: Arbol }) => q.tipo === "ceiba").sort((a, b) => b.alto - a.alto)[0]!;
  const SITIOS: Sitio[] = [
    ...SECCIONES.map((q) => ({ id: q.id, label: q.nombre, desc: q.desc, x: q.x, z: q.z, r: 20, cat: "Secciones" })),
    { id: "ceiba", label: "La sumaúma más alta", desc: `La ceiba emergente más alta: ${Math.round(ceiba.alto)} m (el doble de una real, como todo lo vivo de fuera), con sus contrafuertes`, x: ceiba.x, z: ceiba.z, r: 6, cat: "Selva" },
    { id: "anaconda", label: "La anaconda del lago", desc: "Nada en el lago con los ojos y el lomo fuera", x: SELVA.lago.x, z: SELVA.lago.z, r: 4, cat: "Personajes" },
    { id: "guardiana", label: "La anaconda guardiana (vuela)", desc: "La protectora del 1 a su tamaño, 3,6 km: nada en el Solimões y vuela sobre la várzea con el grimorio de la magnate", x: SELVA.lago.x, z: SELVA.lago.z, r: 30, cat: "Personajes" },
    ...companerasDe("selva").map((i) => ({ id: i.id, label: nombreEnMapa(i), desc: descEnMapa(i, "la cabeza de la anaconda guardiana"), x: SELVA.lago.x, z: SELVA.lago.z, r: 30, cat: "Personajes" })),
  ];
  // --- The «Fauna» window (ui/fauna-window.ts): to an animal or its home, and following it ---
  const siguiendo = new Seguimiento();
  /** Set down and with nothing left of what she was doing: every trip starts so. */
  function posar(): void {
    siguiendo.parar();
    fauna.tranquilo = undefined;
    if (paseo.volando) paseo.aterrizar();
    paseo.pitch = 0;
  }
  /** By an animal (its id) or its kind's home (`hogar:<kind>`), on firm ground if there is any near, looking at it. */
  function irAnimal(de: string): string | undefined {
    const id = de.startsWith("hogar:") ? fauna.primero(de.slice(6)) : de;
    const s = SECCIONES.find((q) => q.id === id?.split(":")[1]);
    if (!id || !s) return undefined;
    posar();
    if (s !== seccion) abrir(s, true);
    const p = fauna.uno(id);
    if (!p) return undefined;
    fauna.tranquilo = id;
    const alza = p.y - Math.max(0, alturaSuelo(p.x, p.z));
    const cerca = Math.max(4, p.largo * 1.3, alza * 1.1);
    // Nearest first, off the trunks and with none right between them; the river's, from the bank or swimming beside it.
    const troncos = bosque().filter((q) => Math.hypot(q.x - p.x, q.z - p.z) < 40);
    const libre = (x: number, z: number): boolean =>
      troncos.every((q) => {
        const r = q.tipo === "ceiba" ? 4.5 * F : 2;
        const k = Math.max(0, Math.min(0.8, ((q.x - x) * (p.x - x) + (q.z - z) * (p.z - z)) / ((p.x - x) ** 2 + (p.z - z) ** 2)));
        return Math.hypot(x + (p.x - x) * k - q.x, z + (p.z - z) * k - q.z) > r;
      });
    const puntos = [1, 1.5, 2, 2.6].flatMap((k) => Array.from({ length: 16 }, (_, i) => ({ x: p.x + Math.cos((i * Math.PI) / 8) * cerca * k, z: p.z + Math.sin((i * Math.PI) / 8) * cerca * k }))).filter((q) => seccionAhora(s, q.x, q.z) === s && Math.hypot(q.x, q.z) < LIMITE_SELVA.radioCalma + LIMITE_SELVA.bandaAviso);
    const firme = (q: { x: number; z: number }): boolean => alturaSuelo(q.x, q.z) > 0.2;
    const q = puntos.find((w) => firme(w) && libre(w.x, w.z)) ?? puntos.find((w) => libre(w.x, w.z)) ?? puntos[0] ?? { x: p.x + cerca, z: p.z };
    paseo.poner(q.x, q.z, Math.atan2(-(p.x - q.x), -(p.z - q.z)));
    // (Swimming, her eyes are just over the water, not over its bed.)
    const ojos = Math.max(paseo.y + 1.6, (aguaEn(q.x, q.z) ?? -Infinity) + 0.3);
    paseo.pitch = Math.max(-0.5, Math.min(1, Math.atan2(p.y + (alza > 1 ? 0.5 : 0) - ojos, Math.hypot(p.x - q.x, p.z - q.z))));
    antes = { x: paseo.x, z: paseo.z };
    return id;
  }

  return {
    scene,
    frame(dt: number, m: Mando) {
      t += dt;
      // Following one from the «Fauna» window: at the same distance, until she moves.
      const movida = m.forward !== 0 || m.right !== 0 || paseo.ajeno;
      if (movida) fauna.tranquilo = undefined;
      const sigo = siguiendo.frame(dt, movida, { x: paseo.x, y: paseo.y, z: paseo.z });
      if (sigo?.en) [paseo.x, paseo.z] = [sigo.en.x, sigo.en.z];
      hora += (24 * dt) / S1_DAY_REAL_S;
      if (hora >= 24) [hora, dia] = [hora % 24, dia + 1];
      cielo.update(hora, o.camera);
      anaconda.frame(t, anacondaEn);
      fauna.suelto ??= () => {
        const c = anaconda.cabeza.position;
        return { id: ANACONDA_LAGO, especie: "anaconda", nombre: "Anaconda verde", una: true, medio: "ambos", grupo: ANACONDA_LAGO, cria: false, largo: 9.2, x: c.x, y: c.y, z: c.z };
      };
      anaconda.g.visible = !fauna.ocultos.has(ANACONDA_LAGO);
      guardiana.frame(dt);
      poder.acompana(guardiana.reloj, dt, false);
      cortejo.update(guardiana.reloj);
      paseo.frame(dt, m);
      barrera(dt);
      // Past the line into another section: its compartment opens (this one goes).
      // (Not while she is with one from the «Fauna» window: its section would go, and it with it.)
      const s = fauna.tranquilo ? seccion : seccionAhora(seccion, paseo.x, paseo.z);
      if (s !== seccion) {
        abrir(s);
        o.say(s.nombre, 3);
      }
      fauna.frame(dt, { x: paseo.x, y: paseo.y, z: paseo.z, nada: paseo.nada, volando: paseo.volando }, o.seDefiende?.() ?? false);
      gente.frame(dt, hora, dia, o.camera.position);
    },
    linea: () => `Selva amazónica · ${seccion.nombre}${paseo.nada ? " · nadando" : paseo.volando ? " · volando" : ""}${fauna.aviso ? `\n⚠ ${fauna.aviso}` : ""}`,
    sitios: () => [...SITIOS, ...fauna.hogares().map((h) => ({ id: `fauna:${h.especie}`, label: `${h.nombreEspecie}: ${h.nombre.charAt(0).toLowerCase()}${h.nombre.slice(1)}`, desc: h.desc, x: h.x, z: h.z, r: 6, cat: "Fauna" })), ...gente.sitios()],
    ir(id: string) {
      if (id.startsWith("fauna:")) return void irAnimal(`hogar:${id.slice(6)}`);
      posar();
      const persona = gente.ante(id);
      if (persona) paseo.poner(persona.x, persona.z, persona.yaw);
      else if (id === "anaconda") {
        const a = anacondaEn(t * 0.05 + 0.3);
        const s = { x: SELVA.lago.x + (a.x - SELVA.lago.x) * 1.9, z: SELVA.lago.z + (a.z - SELVA.lago.z) * 1.9 };
        paseo.poner(s.x, s.z, Math.atan2(-(a.x - s.x), -(a.z - s.z)));
      } else if (id === "guardiana" || cortejo.en(id)) {
        // Flying over the lake's open sky, where she crosses over the várzea: looking east, up to her way.
        paseo.despegar();
        const c = cortejo.en(id) ?? guardiana.cabezaEn;
        paseo.poner(SELVA.lago.x, SELVA.lago.z, Math.atan2(SELVA.lago.x - c.x, SELVA.lago.z - c.z));
        paseo.y = 60;
        paseo.pitch = Math.atan2(c.y - 60, Math.hypot(c.x - SELVA.lago.x, c.z - SELVA.lago.z));
        const i = insigniaPorId(id);
        if (i) o.say(`${i.nombre}, insignia de la selva, junto a la cabeza de la anaconda`, 4);
      } else {
        const s = SITIOS.find((q) => q.id === id);
        if (!s) return;
        // Beside it on dry land if possible.
        let hecho = false;
        for (const rr of [0, s.r + 3, s.r + 15, s.r + 35, s.r + 60]) {
          for (let i = 0; i < 12 && !hecho; i++) {
            const x = s.x + Math.cos(i) * rr;
            const z = s.z + Math.sin(i) * rr;
            if (alturaSuelo(x, z) > 0.2 || id === "parana") {
              paseo.poner(x, z, Math.atan2(-(s.x - x), -(s.z - z)));
              hecho = true;
            }
          }
          if (hecho) break;
        }
      }
      const s = seccionDe(paseo.x, paseo.z);
      if (s !== seccion) abrir(s);
    },
    aqui: () => undefined,
    ocupada: () => false,
    retar: { fauna },
    paseo,
    seres: () => [...fauna.seres(), ...gente.seres()],
    siguiendo: () => siguiendo.activo,
    vistaFauna: (): VistaFauna => ({
      titulo: "La selva: los animales de la várzea, sección a sección",
      radio: LIMITE_SELVA.radioCalma + LIMITE_SELVA.bandaAviso,
      fondo: (x, z) => (alturaSuelo(x, z) < 0 ? (alLago(x, z) < 0 ? "#23393a" : "#a58a5c") : z > 105 && alCanal(x, z) < 18 && alturaSuelo(x, z) < 1.4 ? "#d3bd8c" : alturaSuelo(x, z) < 1 ? "#4c6a38" : "#2f5a2c"),
      hogares: () => fauna.hogares(),
      animales: () => fauna.lista(),
      ella: () => ({ x: paseo.x, z: paseo.z }),
      ir: (id) => void irAnimal(id),
      seguir: (id) => {
        const a = irAnimal(id) && fauna.lista().find((q) => q.id === id);
        if (a) siguiendo.empezar(`${a.nombreEspecie}: ${a.rol}`, () => fauna.uno(id), { x: paseo.x, y: paseo.y, z: paseo.z });
      },
    }),
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    // Live checks (dev / ?prueba): the section, its window, the hour.
    prueba: {
      get seccion() {
        return seccion.id;
      },
      get ventana() {
        return vent;
      },
      fijarHora: (h: number) => void (hora = h),
      fauna,
      gente,
    },
  };
}
