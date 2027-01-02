import * as THREE from "three";
import { AZUL_BANDERA, COLOSAL_POLAR_MODELO, luzPolar, materialPolar, modeloPolar, veloPolar, vidrioPolar } from "../../src/adapters/three/polar-modelos";

/** One look at a model: the camera's turn round it (0: in front, +z), its height in degrees, the picture's size; with `entero` (the size of the whole picture this one is a piece of), `zoom` times nearer, its middle at (`cx`, `cy`) of the whole (−1…1). */
export interface Vista { readonly giro: number; readonly grados: number; readonly w: number; readonly h: number; readonly fondo?: number; readonly zoom?: number; readonly cx?: number; readonly cy?: number; readonly entero?: readonly [number, number] }

/** Run in the page by ver.mjs: one polar building with the light of the war's review (tools/guerra/ver-pagina.ts), fitted in each picture (orthographic). */
export async function ver(id: string, vistas: readonly Vista[]): Promise<string[]> {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  const s = new THREE.Scene();
  s.add(new THREE.HemisphereLight(0xf4f8ff, 0x9a7f58, 2.1));
  const sol = new THREE.DirectionalLight(0xfff0d2, 2.4);
  sol.position.set(-60, 120, 50);
  const m = await modeloPolar(id);
  m.cuerpo.computeBoundingBox();
  const caja = m.cuerpo.boundingBox!;
  const colosal = id === COLOSAL_POLAR_MODELO;
  s.add(sol, new THREE.Mesh(m.cuerpo, colosal ? luzPolar() : materialPolar()));
  if (m.dentro) s.add(new THREE.Mesh(m.dentro, materialPolar()));
  if (m.vidrio) s.add(new THREE.Mesh(m.vidrio, colosal ? veloPolar() : vidrioPolar()));
  if (m.tela) {
    const t = materialPolar();
    if (!colosal) t.color.set(AZUL_BANDERA);
    s.add(new THREE.Mesh(m.tela, t));
  }
  const centro = caja.getCenter(new THREE.Vector3());
  const pos = m.cuerpo.attributes.position!;
  const fuera: string[] = [];
  for (const v of vistas) {
    r.setSize(v.w, v.h);
    s.background = new THREE.Color(v.fondo ?? 0xe6ecf7);
    const e = (v.grados * Math.PI) / 180;
    const a = (v.giro * Math.PI) / 180;
    const c = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
    c.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(1500).add(centro);
    if (v.grados > 88) c.up.set(-Math.sin(a), 0, -Math.cos(a));
    c.lookAt(centro);
    c.updateMatrixWorld();
    const caben = new THREE.Box2();
    const q = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      q.fromBufferAttribute(pos, i);
      // (its ways aboard, pontoons on the water outside the hull, are not in the plates: they are not fitted)
      if (q.y < 8 && Math.hypot(q.x, q.z) > 35) continue;
      q.applyMatrix4(c.matrixWorldInverse);
      caben.expandByPoint(new THREE.Vector2(q.x, q.y));
    }
    const t = caben.getSize(new THREE.Vector2());
    const mid = caben.getCenter(new THREE.Vector2());
    const [W, H] = v.entero ?? [v.w, v.h];
    const todo = Math.max(t.x / W, t.y / H) * 1.04;
    const k = todo / (v.zoom ?? 1);
    mid.x += ((v.cx ?? 0) * todo * W) / 2;
    mid.y += ((v.cy ?? 0) * todo * H) / 2;
    c.left = mid.x - (k * v.w) / 2;
    c.right = mid.x + (k * v.w) / 2;
    c.top = mid.y + (k * v.h) / 2;
    c.bottom = mid.y - (k * v.h) / 2;
    c.updateProjectionMatrix();
    r.render(s, c);
    fuera.push(r.domElement.toDataURL("image/jpeg", 0.92));
  }
  r.dispose();
  return fuera;
}
