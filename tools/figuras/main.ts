// Gallery of the people, for checking faces, bodies and clothes (npx vite, then /tools/figuras/?who=…&view=…).
import * as THREE from "three";
import { CubeFigure } from "../../src/adapters/three/interior/figure";
import { lookOf, DOMENICA_LOOK } from "../../src/modules/sanctuary-one/data/looks";
import { asanaById } from "../../src/modules/body/data/asanas";
import type { UniformeId } from "../../src/modules/sanctuary-one/domain/ropa";

const q = new URLSearchParams(location.search);
const names = (q.get("who") ?? "Doménica,Nevaeh,Kushal").split(",");
const view = q.get("view") ?? "body"; // body | face | side | back
const asana = q.get("asana");
// a modelled work uniform on everyone (uniforme-modelo.ts): ?uniforme=obra; the shot waits for the models to load
const uniforme = q.get("uniforme") as UniformeId | null;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(devicePixelRatio);
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x5a5a60);
scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(2, 4, 5);
scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x777780 }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);
const figs: CubeFigure[] = [];
const gap = view === "face" ? 0.5 : 0.9;
names.forEach((n, i) => {
  const f = new CubeFigure();
  const look = n === "Doménica" ? DOMENICA_LOOK : lookOf(n);
  f.dress(look);
  f.root.parent;
  const rig = new THREE.Group();
  rig.add(f.root);
  rig.scale.setScalar(look.height / 1.78);
  rig.position.x = (i - (names.length - 1) / 2) * gap;
  rig.rotation.y = view === "side" ? Math.PI / 2 : view === "back" ? Math.PI : view === "three" ? 0.5 : 0;
  scene.add(rig);
  if (asana) f.asana(asanaById(asana)!, 0.3);
  if (uniforme || q.get("modelo")) f.modelar(n);
  if (uniforme) f.wear({ label: `uniforme ${uniforme}`, top: 0x888888, pants: 0x444444, shoes: 0x222222, uniforme });
  figs.push(f);
});
for (let i = 0; i < 200; i++) for (const f of figs) f.update(1 / 30, 8);
const w = names.length * gap;
const camera = new THREE.PerspectiveCamera(view === "face" ? 20 : 30, innerWidth / innerHeight, 0.05, 100);
if (view === "face") {
  camera.position.set(0, 1.55, Math.max(1.2, w * 2.2));
  camera.lookAt(0, 1.5, 0);
} else {
  camera.position.set(asana ? 2.5 : 0, asana ? 1.6 : 1.0, Math.max(3.5, w * 1.9));
  camera.lookAt(0, asana ? 0.5 : 0.9, 0);
}
renderer.render(scene, camera);
const wait = Number(q.get("wait") ?? (uniforme ? 6000 : 0));
if (wait) {
  const t0 = performance.now();
  const loop = () => {
    renderer.render(scene, camera);
    if (performance.now() - t0 < wait) requestAnimationFrame(loop);
    else (window as unknown as { ready: boolean }).ready = true;
  };
  loop();
} else (window as unknown as { ready: boolean }).ready = true;
(window as unknown as { info: unknown }).info = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, n: figs.length };
