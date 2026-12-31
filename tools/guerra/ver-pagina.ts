import * as THREE from "three";
import { abominacionCampo, aparte, ligero, quimeraCampo, titanCampo, type PoseGente, materialGuerra, materialVidrio } from "../../src/adapters/three/guerra-modelos";
import { MINI_PROPIO, MinisGuerra } from "../../src/adapters/three/solar-guerra";

/** One look at a model (`pose`: a chimera's, an abomination's or a titan's, from the first look): the camera's turn round it (0: in front, +z), its height in degrees, and the picture's size. */
export interface Vista { readonly giro: number; readonly grados: number; readonly w: number; readonly h: number; readonly fondo?: number; readonly pose?: PoseGente }

/** Run in the page by ver.mjs: one light model with the war's light and material, fitted in each picture (orthographic). */
export async function ver(id: string, vistas: readonly Vista[]): Promise<string[]> {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  const s = new THREE.Scene();
  s.add(new THREE.HemisphereLight(0xf4f8ff, 0x9a7f58, 2.1));
  const sol = new THREE.DirectionalLight(0xfff0d2, 2.4);
  sol.position.set(-60, 120, 50);
  const criatura = id.startsWith("quimera-") ? quimeraCampo : id.startsWith("abominacion-") ? abominacionCampo : id.startsWith("titan-") ? titanCampo : undefined;
  const g = criatura ? (await criatura(id))[vistas[0]?.pose ?? "quieto"] : await ligero(id);
  g.computeBoundingBox();
  const caja = g.boundingBox!;
  s.add(sol, new THREE.Mesh(g, materialGuerra()));
  const vidrio = await aparte(id, "vidrio");
  if (vidrio) s.add(new THREE.Mesh(vidrio, materialVidrio()));
  const paño = await aparte(id, "tela");
  if (paño) {
    const m = materialGuerra();
    m.color.set(id.startsWith("oasis-") ? 0x5a1488 : 0x0f4a86); // the plates' violet or blue; in the war, its side's
    s.add(new THREE.Mesh(paño, m));
  }
  const mini = await aparte(id, "mini");
  if (mini) s.add(new THREE.Mesh(mini, materialGuerra()));
  const roca = await aparte(id, "roca");
  if (roca && !new URLSearchParams(location.search).has("sin-roca")) s.add(new THREE.Mesh(roca, materialGuerra()));
  if (MINI_PROPIO[id]) {
    const minis = new MinisGuerra(1);
    minis.propio(1.2, 0, id, 0, 0, 0, 1);
    minis.acaba();
    s.add(minis.root);
    caja.expandByPoint(new THREE.Vector3(0, MINI_PROPIO[id].y + 5, 0)); // its Commander, over the dome
  }
  const centro = caja.getCenter(new THREE.Vector3());
  const pos = g.attributes.position!;
  const fuera: string[] = [];
  for (const v of vistas) {
    r.setSize(v.w, v.h);
    s.background = new THREE.Color(v.fondo ?? 0x8f8f93);
    const e = (v.grados * Math.PI) / 180;
    const a = (v.giro * Math.PI) / 180;
    const c = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
    c.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(criatura ? 100 : 1500).add(centro);
    if (v.grados > 88) c.up.set(-Math.sin(a), 0, -Math.cos(a));
    c.lookAt(centro);
    c.updateMatrixWorld();
    const caben = new THREE.Box2();
    const q = new THREE.Vector3();
    for (const p of roca ? [pos, roca.attributes.position!] : [pos])
      for (let i = 0; i < p.count; i++) {
        q.fromBufferAttribute(p, i).applyMatrix4(c.matrixWorldInverse);
        caben.expandByPoint(new THREE.Vector2(q.x, q.y));
      }
    if (MINI_PROPIO[id]) caben.expandByPoint(new THREE.Vector2(caben.getCenter(new THREE.Vector2()).x, new THREE.Vector3(0, MINI_PROPIO[id].y + 4, 0).applyMatrix4(c.matrixWorldInverse).y));
    const t = caben.getSize(new THREE.Vector2());
    const m = caben.getCenter(new THREE.Vector2());
    const k = Math.max(t.x / v.w, t.y / v.h) * 1.04;
    c.left = m.x - (k * v.w) / 2;
    c.right = m.x + (k * v.w) / 2;
    c.top = m.y + (k * v.h) / 2;
    c.bottom = m.y - (k * v.h) / 2;
    c.updateProjectionMatrix();
    r.render(s, c);
    fuera.push(r.domElement.toDataURL("image/jpeg", 0.92));
  }
  r.dispose();
  return fuera;
}
