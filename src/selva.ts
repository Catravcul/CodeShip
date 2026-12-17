import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { personFigure } from "./adapters/three/interior/figure";
import { Paseo, type EscenaPropia, type Mando, type Sitio } from "./escena-propia";
import { ARBOLES, SELVA, type Arbol } from "@modules/selva/data/mamiraua";
import { aguaEn, alCanal, alLago, alturaSuelo, bosque, canalX } from "@modules/selva/domain/varzea";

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

function suelo(): THREE.Mesh {
  const n = 180;
  const g = new THREE.PlaneGeometry(2 * R, 2 * R, n, n);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = alturaSuelo(x, z);
    pos.setY(i, y);
    // Mud by the water (the band the falling water left), leaf litter under the forest.
    if (y < 0.6) c.setRGB(0.36, 0.29, 0.2);
    else c.setRGB(0.16 + 0.05 * h01(x, z), 0.15 + 0.05 * h01(z, x), 0.08);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
}

function agua(): THREE.Mesh {
  const g = new THREE.PlaneGeometry(2 * R, 2 * R, 90, 90);
  g.rotateX(-Math.PI / 2);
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

function selvaArt(): THREE.Group {
  const root = new THREE.Group();
  root.add(suelo(), agua());
  const arboles = bosque();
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
    const r = t.tipo === "ceiba" ? 1.4 : palm ? (t.tipo === "acai" ? 0.09 : 0.16) : t.tipo === "cecropia" ? 0.16 : 0.35 + 0.25 * h01(t.z, t.x);
    if (t.tipo === "acai") {
      // Several thin stems in a clump.
      for (let k = 0; k < 3; k++) {
        const dx = Math.cos(rot + k * 2.1) * 0.6;
        const dz = Math.sin(rot + k * 2.1) * 0.6;
        const hk = t.alto * (0.75 + 0.12 * k);
        poner(tronco, t.x + dx, y0, t.z + dz, r, hk, r);
        poner(palmas, t.x + dx, y0 + hk, t.z + dz, 3.2, 2.4, 3.2, rot + k);
      }
    } else poner(tronco, t.x, y0, t.z, r, t.alto * (palm ? 1 : 0.72), r);
    // The flood mark: a muddy band from the ground to this year's high water.
    const marca = SELVA.marcaCrecidaM - y0;
    if (marca > 0.2) poner(mancha, t.x, y0, t.z, r, Math.min(marca, t.alto * 0.7), r);
    if (t.tipo === "murumuru") poner(palmas, t.x, y0 + t.alto, t.z, 3.4, 2.2, 3.4, rot);
    if (t.tipo === "cecropia") poner(sombrilla, t.x, y0 + t.alto * 0.72 + 0.1, t.z, t.copa, 1.4, t.copa, rot, col.setHex(0x9fb58a));
    if (t.tipo === "dosel" || t.tipo === "ceiba") {
      const top = y0 + t.alto * 0.72;
      const n = t.tipo === "ceiba" ? 5 : 3;
      for (let k = 0; k < n; k++) {
        const ang = rot + (k / n) * Math.PI * 2;
        const off = t.copa * (k === 0 ? 0 : 0.28);
        const w = t.copa * (t.tipo === "ceiba" ? 0.55 : 0.7);
        poner(copas, t.x + Math.cos(ang) * off, top + t.alto * 0.12 + (k % 2) * 1.5, t.z + Math.sin(ang) * off, w, w * (t.tipo === "ceiba" ? 0.35 : 0.55), w, ang, col.setHex(verdes[(Math.floor(h01(t.x + k, t.z) * 97) + k) % verdes.length]!));
      }
      if (t.tipo === "ceiba") poner(fins, t.x, y0, t.z, 4.5, 5, 4.5, rot);
    }
    void a;
  }
  for (const m of [copas, sombrilla]) if (m.instanceColor) m.instanceColor.needsUpdate = true;

  // Understory: heliconias and young trees, many.
  const NS = 14000;
  const sotobosque = inst(new THREE.IcosahedronGeometry(0.8, 0).translate(0, 0.6, 0), std(0xffffff, { roughness: 0.9, flatShading: true }), NS);
  const helico = inst(new THREE.BoxGeometry(0.08, 0.35, 0.16), std(0xd63a1e, { emissive: 0x3a0a00 }), 1400);
  // The middle storey: young trees and treelets of 4–10 m with small crowns (the forest is a wall of green at eye level).
  const medio = inst(new THREE.IcosahedronGeometry(1, 0), std(0xffffff, { roughness: 0.9, flatShading: true }), 5000);
  const varas = inst(new THREE.CylinderGeometry(0.06, 0.08, 1, 5).translate(0, 0.5, 0), std(0x6a5d48), 5000);
  for (let i = 0; i < 5000; i++) {
    const x = (h01(i, 31) * 2 - 1) * R;
    const z = (h01(31, i) * 2 - 1) * R;
    const y = alturaSuelo(x, z);
    if (y < 0.3) continue;
    const hgt = 4 + h01(i, 13) * 6;
    poner(varas, x, y, z, 1, hgt, 1);
    const w = 1.2 + h01(13, i) * 1.6;
    poner(medio, x, y + hgt, z, w, w * 0.7, w, h01(i, 4) * 6, col.setHex(verdes[(i * 7) % verdes.length]!));
  }
  if (medio.instanceColor) medio.instanceColor.needsUpdate = true;
  for (let i = 0; i < NS; i++) {
    const x = (h01(i, 1) * 2 - 1) * R;
    const z = (h01(1, i) * 2 - 1) * R;
    const y = alturaSuelo(x, z);
    if (y < 0.3) continue;
    const k = 0.5 + h01(i, i) * 1.3;
    poner(sotobosque, x, y, z, k, k * (0.8 + h01(i, 7)), k, h01(i, 3) * 6, col.setHex(verdes[i % verdes.length]!).offsetHSL(0, 0, 0.04));
    if (i % 9 === 0 && helico.count < 1400) poner(helico, x + 0.3, y + k * 1.1, z, 1, 1, 1, h01(i, 9) * 6);
  }
  if (sotobosque.instanceColor) sotobosque.instanceColor.needsUpdate = true;
  // Lianas: thin cords hanging from the canopy.
  const lianas = inst(new THREE.CylinderGeometry(0.04, 0.04, 1, 4).translate(0, -0.5, 0), std(0x4b4a2a), 500);
  arboles.filter((t) => t.tipo === "dosel" || t.tipo === "ceiba").slice(0, 2000).forEach((t, i) => {
    if (i % 4) return;
    const y0 = alturaSuelo(t.x, t.z) + t.alto * 0.75;
    const largo = t.alto * (0.4 + 0.5 * h01(i, t.x));
    const m = new THREE.Matrix4().compose(v.set(t.x + t.copa * 0.3, y0, t.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08 * (h01(i, 2) - 0.5), 0, 0.12 * (h01(2, i) - 0.5))), s.set(1, largo, 1));
    if (lianas.count < 500) lianas.setMatrixAt(lianas.count++, m);
  });
  // Giant waterlilies on the lake (Victoria amazonica: up to 3 m across, rim turned up) and their flowers.
  const hoja = inst(new THREE.CylinderGeometry(1, 1, 0.04, 20), std(0x4e7a2a, { roughness: 0.6 }), 160);
  const borde = inst(new THREE.TorusGeometry(1, 0.05, 4, 20).rotateX(Math.PI / 2), std(0x8a3b2a, { roughness: 0.6 }), 160);
  const flor = inst(new THREE.SphereGeometry(0.18, 8, 6), std(0xffffff, { emissive: 0x332222 }), 30);
  for (let i = 0; i < 400 && hoja.count < 160; i++) {
    const a = h01(i, 11) * Math.PI * 2;
    const rr = Math.sqrt(h01(11, i)) * (SELVA.lago.r - 3);
    const x = SELVA.lago.x + Math.cos(a) * rr;
    const z = SELVA.lago.z + Math.sin(a) * rr;
    if (alturaSuelo(x, z) > -0.3) continue;
    const d = 0.7 + h01(i, 5) * 0.8;
    poner(hoja, x, 0.03, z, d, 1, d);
    poner(borde, x, 0.06, z, d, 1, d);
    if (i % 6 === 0 && flor.count < 30) poner(flor, x + d * 0.3, 0.18, z, 1, 0.6, 1, 0, col.setHex(i % 12 ? 0xfff8f0 : 0xe58aa8));
  }
  if (flor.instanceColor) flor.instanceColor.needsUpdate = true;
  // Floating meadows (capim) along the channel's banks.
  const capim = inst(new THREE.BoxGeometry(1, 0.25, 1), std(0x7fa83a, { roughness: 0.9 }), 300);
  for (let i = 0; i < 300; i++) {
    const z = (h01(i, 21) * 2 - 1) * R;
    const side = i % 2 ? 1 : -1;
    const x = canalX(z) + side * (SELVA.canalAnchoM / 2 - 2 - h01(21, i) * 5);
    if (alCanal(x, z) > 0) continue;
    poner(capim, x, 0.08, z, 3 + h01(i, 4) * 6, 1, 2 + h01(4, i) * 4, h01(i, 8) * 3);
  }
  // Sun and sky: hard tropical sun through wet air.
  root.add(new THREE.HemisphereLight(0xdfeef5, 0x2b3a20, 0.9));
  const sol = new THREE.DirectionalLight(0xfff4dc, 2.2);
  sol.position.set(80, 160, 40);
  root.add(sol);
  return root;
}

/** The anaconda as a chain of segments along her way (head first), olive with black blotches, a little under the water. */
function anacondaVista(): { readonly g: THREE.Group; frame(t: number, en: (k: number) => { x: number; z: number }): void } {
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

export function crearSelva(o: { readonly camera: THREE.PerspectiveCamera; say(t: string, s?: number): void }): EscenaPropia & { readonly paseo: Paseo } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc9d6cf);
  // Humid air: mist in the forest (Berón's first photo).
  scene.fog = new THREE.FogExp2(0xbfd0c0, 0.011);
  scene.add(selvaArt());
  const avatar = { g: new THREE.Group(), f: personFigure("Doménica") };
  avatar.f.root.scale.setScalar(0.94);
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);
  const paseo = new Paseo(o.camera, { suelo: (x, z) => (Math.abs(x) < R - 2 && Math.abs(z) < R - 2 ? alturaSuelo(x, z) : undefined), agua: aguaEn }, avatar);
  const inicioX = canalX(-150) - 70;
  paseo.poner(inicioX, -150, -Math.PI / 2 - 0.4);

  // The anaconda (Berón 2026-12-17: she moves here). Her guardian size in the glacier (3,5 km long, 160 m thick) does not
  // fit a forest of 30 m trees: here, by the outdoor rule (fauna ×2), a green anaconda of 9,2 m (4,6 m real: the adult of
  // fauna/data/morfologia/anaconda.ts), swimming round the lake with her back and eyes just out (Rivas 2015).
  const anaconda = anacondaVista();
  scene.add(anaconda.g);
  let t = 0;
  const ANILLO = SELVA.lago.r * 0.55;
  const anacondaEn = (k: number) => ({ x: SELVA.lago.x + Math.cos(k) * ANILLO + Math.sin(k * 5) * 2, z: SELVA.lago.z + Math.sin(k) * ANILLO });

  const ceiba = bosque().filter((q: { tipo: Arbol }) => q.tipo === "ceiba").sort((a, b) => b.alto - a.alto)[0]!;
  const SITIOS: Sitio[] = [
    { id: "camino", label: "El camino del dique", desc: "La restinga alta: el dique natural junto al canal, seco incluso con agua alta", x: inicioX, z: -150, r: 8, cat: "Selva" },
    { id: "canal", label: "El paraná (aguas blancas)", desc: "El canal de aguas blancas, color café con leche por el sedimento de los Andes, con praderas flotantes", x: canalX(0), z: 0, r: 20, cat: "Selva" },
    { id: "lago", label: "El lago de várzea", desc: "Agua negra y quieta: las victorias regias y la anaconda", x: SELVA.lago.x, z: SELVA.lago.z, r: SELVA.lago.r, cat: "Selva" },
    { id: "ceiba", label: "La sumaúma", desc: `La ceiba emergente más alta: ${Math.round(ceiba.alto)} m, con sus contrafuertes`, x: ceiba.x, z: ceiba.z, r: 6, cat: "Selva" },
    { id: "anaconda", label: "La anaconda (protectora)", desc: "Se ha mudado del glaciar: nada en el lago con los ojos y el lomo fuera", x: SELVA.lago.x, z: SELVA.lago.z, r: 4, cat: "Personajes" },
  ];
  return {
    scene,
    frame(dt: number, m: Mando) {
      t += dt;
      anaconda.frame(t, anacondaEn);
      paseo.frame(dt, m);
    },
    linea: () => `Selva amazónica · Mamirauá${paseo.nada ? " · nadando" : ""}`,
    sitios: () => SITIOS,
    ir(id: string) {
      if (id === "anaconda") {
        const a = anacondaEn(t * 0.05 + 0.3);
        const s = { x: SELVA.lago.x + (a.x - SELVA.lago.x) * 1.9, z: SELVA.lago.z + (a.z - SELVA.lago.z) * 1.9 };
        return paseo.poner(s.x, s.z, Math.atan2(-(a.x - s.x), -(a.z - s.z)));
      }
      const s = SITIOS.find((q) => q.id === id);
      if (!s) return;
      // Beside it on dry land if possible.
      for (const rr of [0, s.r + 3, s.r + 8, s.r + 15]) {
        for (let i = 0; i < 12; i++) {
          const x = s.x + Math.cos(i) * rr;
          const z = s.z + Math.sin(i) * rr;
          if (alturaSuelo(x, z) > 0.2 || id === "canal") return paseo.poner(x, z, Math.atan2(-(s.x - x), -(s.z - z)));
        }
      }
    },
    aqui: () => undefined,
    ocupada: () => false,
    // Live checks (dev / ?prueba): her walk, to place the camera.
    paseo,
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
  };
}
