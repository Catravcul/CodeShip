// The savanna dragon on its own, at life size, for checking its shape (npx vite, then /tools/dragon-sabana/?view=…&t=…).
// view: side | top | front | three | head | under. t: its clock (s). pliegue: its round's state is replaced (0–1).
import * as THREE from "three";
import { DragonSabana } from "../../src/adapters/three/dragon-sabana";
import { rondaDragonSabMap } from "../../src/modules/sabana/domain/guardian";

const q = new URLSearchParams(location.search);
const view = q.get("view") ?? "three";
const t = Number(q.get("t") ?? 3);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(devicePixelRatio);
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd9b98a);
scene.add(new THREE.HemisphereLight(0xf2ead6, 0x6a5532, 1.3));
const sun = new THREE.DirectionalLight(0xffeccc, 2.4);
sun.position.set(-4, 3, -6);
scene.add(sun);
const d = new DragonSabana(rondaDragonSabMap());
scene.add(d.root);
await d.listo;
d.update(t, new THREE.Vector3(-0.6, 0.15, -0.78).normalize(), new THREE.Vector3(6, 0, 8));
d.root.position.set(0, 0, 0);
d.root.rotation.set(0, 0, 0);
d.root.scale.setScalar(1 / d.root.children[0]!.scale.x);
d.root.updateMatrixWorld(true);
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.05, 200);
const P: Record<string, [number, number, number, number, number, number]> = {
  side: [-22, 0, 0, 0, 0, -1.5],
  top: [0, 24, -1.5, 0, 0, -1.5],
  under: [0, -24, -1.5, 0, 0, -1.5],
  front: [0, 1, 20, 0, 0, 0],
  three: [-14, 8, 14, 0, 0, -1],
  head: [-3.2, 1.2, 5.2, 0, 0.4, 2.8],
  foto: [-26, -7, 9, 0, 0.6, -1.5],
};
const [x, y, z, lx, ly, lz] = P[view] ?? P.three!;
camera.position.set(x, y, z);
if (view === "top" || view === "under") camera.up.set(0, 0, 1);
camera.lookAt(lx, ly, lz);
renderer.render(scene, camera);
(window as unknown as { ready: boolean }).ready = true;
