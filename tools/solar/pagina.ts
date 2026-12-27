import * as THREE from "three";
import { SOLAR } from "../../src/modules/polo/domain/comandante-solar";
import { ComandanteSolar } from "../../src/adapters/three/comandante-solar";
import { materialKrill } from "../../src/adapters/three/krill-solar";
import { krill } from "../../src/adapters/three/solar-formas";

/** Las vistas del Comandante Solar como en sus láminas, sobre su mismo fondo gris (tools/solar/vistas.mjs las pide). */
const c = document.getElementById("c") as HTMLCanvasElement;
const r = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true });
const colosal = new ComandanteSolar();
colosal.root.position.set(-SOLAR.x, 0, -SOLAR.z);
const uT = { value: 0 };
const uno = krill();
uno.setAttribute("aFase", new THREE.InstancedBufferAttribute(new Float32Array(1), 1));
const mini = new THREE.InstancedMesh(uno, materialKrill(uT), 1);
mini.setMatrixAt(0, new THREE.Matrix4());
mini.frustumCulled = false;

(window as unknown as { vista: unknown }).vista = (o: { que: "colosal" | "mini"; giro: number; alza?: number; zoom?: number; mira?: number; w: number; h: number; t?: number; fondo?: number }) => {
  r.setSize(o.w, o.h, false);
  const s = new THREE.Scene();
  s.background = new THREE.Color().setHex(o.fondo ?? 0xaeb0bd, THREE.LinearSRGBColorSpace);
  r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(22, o.w / o.h, 0.01, 5000);
  const [d, y] = o.que === "mini" ? [3.4 / (o.zoom ?? 1), o.mira ?? 0] : [540 / (o.zoom ?? 1), o.mira ?? 92];
  const a = o.alza ?? 0.03;
  cam.position.set(Math.sin(o.giro) * Math.cos(a) * d, y + Math.sin(a) * d, Math.cos(o.giro) * Math.cos(a) * d);
  cam.lookAt(0, y, 0);
  s.add(o.que === "mini" ? mini : colosal.root);
  uT.value = o.t ?? 3;
  colosal.frame(o.t ?? 3, 1, cam.position);
  r.render(s, cam);
  return c.toDataURL("image/jpeg", 0.92);
};
