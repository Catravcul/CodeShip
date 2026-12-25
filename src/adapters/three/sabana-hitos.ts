import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EMPLAZAMIENTOS } from "@modules/sabana/data/sab-map";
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

export function hitosSabana(suelo: (x: number, z: number) => number): { readonly root: THREE.Group; readonly sab002: THREE.Object3D } {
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

  // SAB-002 from afar, before its model: three living trees, the middle one the tallest (its real size: ~50 m).
  const e = EMPLAZAMIENTOS.find((q) => q.id === "SAB-002")!;
  const y = suelo(e.x, e.z);
  const bulto: THREE.BufferGeometry[] = [];
  for (const [dx, dz, alto, copa] of [
    [0, 0, 50, 22],
    [-22, -4, 36, 17],
    [23, -2, 38, 18],
  ] as const) {
    const tronco = new THREE.CylinderGeometry(2.2, 3.6, alto * 0.7, 8);
    tronco.translate(dx, alto * 0.35, dz);
    bulto.push(color(sinUv(tronco), 0x6b5a48));
    const hojas = new THREE.SphereGeometry(1, 10, 7);
    hojas.scale(copa, copa * 0.45, copa);
    hojas.translate(dx, alto * 0.82, dz);
    bulto.push(color(sinUv(hojas), 0x4f6a2c));
  }
  const sab002 = new THREE.Mesh(mergeGeometries(bulto) ?? new THREE.BufferGeometry(), mat);
  sab002.name = "sab-002-bulto";
  sab002.position.set(e.x, y, e.z);
  sab002.rotation.y = e.mira;
  root.add(sab002);
  return { root, sab002 };
}
