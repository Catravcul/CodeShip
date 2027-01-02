import * as THREE from "three";
import { ImpulsoVuelo } from "../../src/adapters/three/impulso-vuelo";
import { personFigure } from "../../src/adapters/three/interior/figure";
import { rumboDe } from "../../src/modules/magia/domain/impulso";

/** Someone flying, step by step, seen from a side (tools/vuelo/ver.mjs): each moment is `[s, velocity (m/s), fast]`. */
export async function ver(quien: string, tramos: readonly (readonly [number, readonly [number, number, number], boolean])[], fondo: number): Promise<string[]> {
  const w = 480;
  const h = 480;
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(w, h);
  const s = new THREE.Scene();
  s.background = new THREE.Color(fondo);
  s.add(new THREE.HemisphereLight(0xffffff, 0x8a7a60, 2.6));
  const f = personFigure(quien);
  const g = new THREE.Group();
  g.add(f.root);
  const imp = new ImpulsoVuelo();
  s.add(g, imp.root);
  await f.modeloListo;
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const out: string[] = [];
  const dt = 1 / 60;
  let t = 0;
  for (const [dura, v, rapido] of tramos) {
    for (let k = 0; k < dura * 60; k++) {
      t += dt;
      g.position.addScaledVector(new THREE.Vector3(...v), dt);
      imp.update(dt, g.position, 1.7);
      // Facing −Z, as the camera of whoever plays with yaw 0.
      g.rotation.y = Math.PI;
      f.fly(t, rumboDe(imp.velocidad, 0), rapido);
      f.update(dt, 6);
    }
    cam.position.copy(g.position).add(new THREE.Vector3(4.6, 1.6, 2.2));
    cam.lookAt(g.position.x, g.position.y + 0.9, g.position.z);
    r.render(s, cam);
    out.push(r.domElement.toDataURL("image/jpeg", 0.9));
  }
  r.dispose();
  return out;
}
