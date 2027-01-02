import * as THREE from "three";
import { EspiritusJefe } from "../../src/adapters/three/espiritus";
import { CubeFigure, POSES } from "../../src/adapters/three/interior/figure";
import { cargarPartes, montarPartes } from "../../src/adapters/three/persona-modelo";

/**
 * Review page for the final bosses against their sheets: `?modelo=<url of a glb>&alto=1.92&vista=0,180,35,90` draws the views
 * in a row under the sheet's light; `&espiritus=leon,…&hasta=0.42` puts the spirits; `&animales=…` the spirits alone.
 */
const q = new URLSearchParams(location.search);
const vistas = (q.get("vista") ?? "0,180,35,90").split(",").map(Number);
const W = innerWidth, H = innerHeight;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(W, H);
document.body.append(r.domElement);
const s = new THREE.Scene();
s.background = new THREE.Color(q.get("fondo") ? `#${q.get("fondo")}` : 0x58575d);
s.add(new THREE.HemisphereLight(0xdfe4ee, 0x4a4038, 1.5));
const sol = new THREE.DirectionalLight(0xffffff, 2.2);
sol.position.set(-2, 5, 5);
s.add(sol);
const alto = Number(q.get("alto") ?? 1.92);
const animales = q.get("animales")?.split(",");
const espera: Promise<unknown>[] = [];
const luz = { borde: Number(q.get("borde") ?? 0xffd08a), dentro: Number(q.get("dentro") ?? 0xc8651c) };
const esp: EspiritusJefe[] = [];
const cuerpo = new THREE.Group();
s.add(cuerpo);
if (q.get("modelo")) {
  const f = new CubeFigure();
  // `&pose=imponente`: as it stands in the game, not at rest.
  if (POSES[q.get("pose") ?? ""]) {
    f.pose(q.get("pose")!);
    f.update(100);
  }
  espera.push(
    cargarPartes(q.get("modelo")!).then((p) => {
      const g = montarPartes("jefe", p, (f as unknown as { joints(): Parameters<typeof montarPartes>[2] }).joints());
      f.root.traverse((o) => ((o as THREE.Mesh).isMesh ? (o.visible = false) : undefined));
      cuerpo.add(f.root, g);
      cuerpo.scale.setScalar(alto / 1.78);
      cuerpo.updateMatrixWorld(true);
    }),
  );
}
if (q.get("espiritus")) {
  const e = new EspiritusJefe({ animales: q.get("espiritus")!.split(","), luz, alto, hasta: Number(q.get("hasta") ?? 0.42) });
  s.add(e.root);
  esp.push(e);
  espera.push(e.listo);
}
if (animales) {
  const e = new EspiritusJefe({ animales, luz, alto: 1, hasta: Number(q.get("hasta") ?? 0.42), hebras: 0 });
  s.add(e.root);
  espera.push(e.listo.then(() => {
    e.frame(3);
    const n = animales.length, c = Math.ceil(n / 2);
    let k = 0;
    for (const id of animales) {
      const o = e.root.getObjectByName(`espiritu-${id}`)!;
      o.position.set((k % c) * 1.75 - (c - 1) * 0.875, 0.95 - Math.floor(k / c) * 1.6, 0);
      o.rotation.set(0, Number(q.get("gira") ?? 1.15), 0);
      o.scale.setScalar(1);
      k++;
    }
    e.root.getObjectByName("chispas")!.visible = false;
  }));
}
void Promise.all(espera).then(() => {
  for (const e of esp) for (let i = 0; i < 60; i++) e.frame(0.1);
  if (animales) {
    const v = Number(q.get("campo") ?? 3.3);
    const cam = new THREE.OrthographicCamera((-v * W) / H / 2, (v * W) / H / 2, v / 2, -v / 2, 0.1, 200);
    cam.position.z = 90;
    r.render(s, cam);
  } else {
    r.setScissorTest(true);
    const n = vistas.length, w = W / n;
    const zoom = Number(q.get("campo") ?? alto * 1.14), y = Number(q.get("y") ?? alto * 0.5), d = 14;
    vistas.forEach((g, i) => {
      r.setViewport(i * w, 0, w, H);
      r.setScissor(i * w, 0, w, H);
      const cam = new THREE.PerspectiveCamera((2 * Math.atan(zoom / 2 / d) * 180) / Math.PI, w / H, 0.1, 60);
      const a = (g * Math.PI) / 180;
      cam.position.set(Math.sin(a) * d, y, Math.cos(a) * d);
      cam.lookAt(0, y, 0);
      sol.position.set(Math.sin(a - 0.4) * 5, 6, Math.cos(a - 0.4) * 5);
      r.render(s, cam);
    });
  }
  document.title = "listo";
});
