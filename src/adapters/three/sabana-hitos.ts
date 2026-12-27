import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EMPLAZAMIENTOS } from "@modules/sabana/data/sab-map";
import { NIVEL_COMANDANTE } from "@modules/sabana/domain/hidro";
import { h01 } from "@modules/sabana/domain/ruido";

/**
 * LOS HITOS DE LA SABANA: lo que marca cada sitio reservado a un edificio-árbol que aún no tiene su modelo aquí (un
 * poste con su banderola y un corro de piedras, también en los sitios alternativos que las láminas dejan sin decidir) y,
 * para el que sí lo tiene, su bulto visto de lejos mientras su modelo, tan pesado, no se ha traído.
 */
const sinUv = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  const n = g.index ? g.toNonIndexed() : g;
  n.deleteAttribute("uv");
  return n;
};
const color = (g: THREE.BufferGeometry, hex: number): THREE.BufferGeometry => {
  const c = new THREE.Color(hex);
  const n = g.getAttribute("position").count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
};

export function hitosSabana(suelo: (x: number, z: number) => number): { readonly root: THREE.Group; readonly bultos: Readonly<Record<string, THREE.Object3D>> } {
  const root = new THREE.Group();
  root.name = "sabana-hitos";
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const gs: THREE.BufferGeometry[] = [];
  const sitios = [
    ...EMPLAZAMIENTOS.filter((e) => !e.hecho).map((e) => ({ x: e.x, z: e.z, firme: true })),
    ...EMPLAZAMIENTOS.filter((e) => e.alternativa).map((e) => ({ x: e.alternativa!.x, z: e.alternativa!.z, firme: false })),
  ];
  sitios.forEach((s, k) => {
    const y = suelo(s.x, s.z);
    const poste = new THREE.CylinderGeometry(0.16, 0.22, 9, 6);
    poste.translate(s.x, y + 4.5, s.z);
    gs.push(color(sinUv(poste), 0x5a4632));
    // Its pennant: orange where the site is the plate's, pale where it is only the other candidate.
    const tela = new THREE.BufferGeometry();
    tela.setAttribute("position", new THREE.Float32BufferAttribute([0.2, 8.8, 0, 0.2, 7.2, 0, 3.4, 8, 0], 3));
    tela.computeVertexNormals();
    tela.translate(s.x, y, s.z);
    gs.push(color(tela, s.firme ? 0xe8a33a : 0xd9d2bd));
    // A ring of stones about it.
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 12 + 1.5 * h01(i, k, 61);
      const px = s.x + Math.cos(a) * r;
      const pz = s.z + Math.sin(a) * r;
      const piedra = new THREE.IcosahedronGeometry(0.55 + 0.5 * h01(i, k, 62), 0);
      piedra.scale(1, 0.6, 1.2);
      piedra.rotateY(a * 3);
      piedra.translate(px, suelo(px, pz) + 0.15, pz);
      gs.push(color(sinUv(piedra), 0x8a7c6c));
    }
  });
  const m = mergeGeometries(gs);
  if (m) {
    const mesh = new THREE.Mesh(m, mat);
    mesh.name = "sabana-reservas";
    root.add(mesh);
  }

  // Each building that stands, from afar and before its model: its three living trees, at their real size and place
  // (SAB-002: the middle one the tallest, ~50 m; SAB-006: its apple trees, one behind and two in front, with its red apple;
  // the Matriz: its central tree of 180 m between the two of its sides; the Residencias: three in a row, west of its
  // origin; the Convivencia: its three colossal trees). Each tree: east, south, height and crown radius, m.
  const BULTOS: Readonly<Record<string, { readonly arboles: readonly (readonly [number, number, number, number])[]; readonly hojas: number; readonly manzana?: readonly [number, number, number, number] }>> = {
    "SAB-001": { arboles: [[0, 0, 40, 15], [0, -24, 48, 14], [-26, -16, 44, 14], [-26, 13, 44, 14], [30, 25, 44, 13], [30, -26, 46, 12]], hojas: 0x54702e },
    "SAB-002": { arboles: [[0, 0, 50, 22], [-22, -4, 36, 17], [23, -2, 38, 18]], hojas: 0x4f6a2c },
    "SAB-006": { arboles: [[0, -50, 120, 48], [-60, 16, 96, 44], [60, 16, 96, 44]], hojas: 0x4c7a2a, manzana: [0, 26, 22, 11] },
    "SAB-003": { arboles: [[0, 0, 185, 62], [-110, -30, 112, 40], [110, -30, 112, 40]], hojas: 0x4a6b2e },
    "SAB-004": { arboles: [[0, 0, 72.8, 23.8], [-56, 4.2, 29.4, 12.6], [-95.2, -1.4, 60.2, 19.6]], hojas: 0x4f6f2c },
    // (the colossal Commander of Water, on its lake: from afar and until its model is here)
    "BIO-001": { arboles: [[0, 0, 158, 68]], hojas: 0x2a2730 },
    "SAB-005": { arboles: [[-68, -22, 88, 34], [-7, -40, 92, 36], [62, -20, 88, 34]], hojas: 0x4d6e2d },
  };
  const bultos: Record<string, THREE.Object3D> = {};
  for (const e of EMPLAZAMIENTOS.filter((q) => q.hecho)) {
    const b = BULTOS[e.id];
    if (!b) continue;
    const bulto: THREE.BufferGeometry[] = [];
    for (const [dx, dz, alto, copa] of b.arboles) {
      // (a trunk as thick as its tree is tall: the Matriz's, four times the others')
      const k = Math.max(1, alto / 55);
      const tronco = new THREE.CylinderGeometry(2.2 * k, 3.6 * k, alto * 0.7, 8);
      tronco.translate(dx, alto * 0.35, dz);
      bulto.push(color(sinUv(tronco), 0x6b5a48));
      const hojas = new THREE.SphereGeometry(1, 10, 7);
      hojas.scale(copa, copa * 0.45, copa);
      hojas.translate(dx, alto * 0.82, dz);
      bulto.push(color(sinUv(hojas), b.hojas));
    }
    if (b.manzana) {
      const m = new THREE.SphereGeometry(b.manzana[3], 10, 8);
      m.translate(b.manzana[0], b.manzana[1], b.manzana[2]);
      bulto.push(color(sinUv(m), 0xb3261e));
    }
    const malla = new THREE.Mesh(mergeGeometries(bulto) ?? new THREE.BufferGeometry(), mat);
    malla.name = `${e.id.toLowerCase()}-bulto`;
    malla.position.set(e.x, e.enLago ? NIVEL_COMANDANTE : suelo(e.x, e.z), e.z);
    malla.rotation.y = e.mira;
    root.add(malla);
    bultos[e.id] = malla;
  }
  return { root, bultos };
}
