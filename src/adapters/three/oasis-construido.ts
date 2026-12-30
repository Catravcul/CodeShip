import * as THREE from "three";
import { COLOSALES, EDIFICIOS } from "@modules/oasis/data/oasis";
import { sitioEdificio, suelo } from "@modules/oasis/domain/caverna";
import { aparte, ligero, materialVidrio } from "./guerra-modelos";
import { halo, luzEn } from "./oasis-luz";

/**
 * LOS DOS COLOSALES Y LOS EDIFICIOS DEL OASIS, agarrados a la pared del este (láminas de Berón): los mismos modelos que en las
 * guerras (tools/blender/rts_oasis.py), a su tamaño y con la luz de la caverna en sus vértices. Llegan después que la roca;
 * si uno no llega, falta él y nada más.
 */
/** The models' own height, m (tools/blender/rts_oasis.py). */
const ALTO_MODELO = 100;

/** A copy of a light model with the cavern's light in its colours; what is bright and warm in it keeps shining. */
function alumbrada(g0: THREE.BufferGeometry, en: THREE.Matrix4, brillo: number): THREE.BufferGeometry {
  const g = g0.clone();
  g.applyMatrix4(en);
  g.computeVertexNormals();
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = g.attributes.normal as THREE.BufferAttribute;
  const c0 = g.attributes.color as THREE.BufferAttribute;
  const c = new Float32Array(p.count * 3);
  const l = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const [r, gg, b] = [c0.getX(i), c0.getY(i), c0.getZ(i)];
    luzEn(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), l);
    // Windows, lamps and flames: saturated and light.
    const sat = Math.max(r, gg, b) - Math.min(r, gg, b);
    const arde = brillo * Math.max(0, Math.min(1, (sat - 0.28) * 2.2)) * Math.max(r, gg, b);
    c.set([r * (l.r * 1.15 + arde), gg * (l.g * 1.15 + arde), b * (l.b * 1.15 + arde)], i * 3);
  }
  g.deleteAttribute("normal");
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}

const matriz = (x: number, y: number, z: number, mira: number, k: number): THREE.Matrix4 =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), mira), new THREE.Vector3(k, k, k));

export function construidoOasis(): { readonly root: THREE.Group; readonly listo: Promise<void> } {
  const root = new THREE.Group();
  root.name = "construido";
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const pon = async (id: string, modelo: string, en: THREE.Matrix4, brillo: number): Promise<void> => {
    try {
      const m = new THREE.Mesh(alumbrada(await ligero(modelo), en, brillo), mat);
      m.name = id;
      root.add(m);
      const mini = await aparte(modelo, "mini");
      if (mini) root.add(new THREE.Mesh(alumbrada(mini, en, brillo), mat));
      const tela = await aparte(modelo, "tela");
      if (tela) {
        const t = new THREE.Mesh(tela, new THREE.MeshBasicMaterial({ color: 0x8a5fd8, side: THREE.DoubleSide }));
        t.applyMatrix4(en);
        root.add(t);
      }
      const vidrio = await aparte(modelo, "vidrio");
      if (vidrio) {
        const v = new THREE.Mesh(vidrio, materialVidrio());
        v.applyMatrix4(en);
        v.renderOrder = 3;
        root.add(v);
      }
    } catch (err) {
      console.warn(`oasis: no llegó ${modelo}`, err);
    }
  };
  const cargas: Promise<void>[] = [];
  for (const c of COLOSALES) {
    const y = Math.max(-2, suelo(c.x, c.z) ?? 0);
    cargas.push(pon(c.id, c.modelo, matriz(c.x, y, c.z, Math.atan2(c.mira.x - c.x, c.mira.z - c.z), c.alto / ALTO_MODELO), 1.1));
    const agua = c.id === "colosal-agua";
    root.add(halo(c.x, y + c.alto * 0.55, c.z, c.alto * 1.9, agua ? 0x2f9dff : 0xff7a24, 0.34));
  }
  for (const e of EDIFICIOS) {
    const s = sitioEdificio(e);
    cargas.push(pon(e.id, e.modelo, matriz(s.x, s.y, s.z, s.mira, e.talla / ALTO_MODELO), 0.9));
    root.add(halo(s.x * 0.95, s.y + e.talla * 0.45, s.z * 0.95, e.talla * 1.25, 0xff9a3c, 0.24));
  }
  // The arched bridges between them (the plate).
  const orden = [...EDIFICIOS].sort((a, b) => a.a - b.a).map((e) => ({ ...sitioEdificio(e), t: e.talla }));
  for (let i = 1; i < orden.length; i++) root.add(new THREE.Mesh(puente(orden[i - 1]!, orden[i]!), mat));
  return { root, listo: Promise.all(cargas).then(() => undefined) };
}

/** A bone-pale arch from one building to the next, its lattice underneath, its lamps on the rail. */
function puente(a: { x: number; y: number; z: number; t: number }, b: { x: number; y: number; z: number; t: number }): THREE.BufferGeometry {
  const de = new THREE.Vector3(a.x, a.y + a.t * 0.36, a.z);
  const hasta = new THREE.Vector3(b.x, b.y + b.t * 0.36, b.z);
  const u = hasta.clone().sub(de).normalize();
  de.addScaledVector(u, a.t * 0.4);
  hasta.addScaledVector(u, -b.t * 0.4);
  const lado = new THREE.Vector3(-u.z, 0, u.x).normalize();
  const N = 18;
  const pos: number[] = [];
  const col: number[] = [];
  const l = new THREE.Color();
  const luna = new THREE.Color(0xe8d6b4);
  const cinta = (p: (k: number) => THREE.Vector3, w: THREE.Vector3, brilla: number): void => {
    for (let i = 0; i < N; i++) {
      const [q, r] = [p(i / N), p((i + 1) / N)];
      const v = [q.clone().sub(w), r.clone().sub(w), r.clone().add(w), q.clone().sub(w), r.clone().add(w), q.clone().add(w)];
      for (const x of v) {
        pos.push(x.x, x.y, x.z);
        luzEn(x.x, x.y, x.z, 0, 0.5, 0, l);
        col.push(luna.r * (l.r + brilla), luna.g * (l.g + brilla * 0.7), luna.b * (l.b + brilla * 0.35));
      }
    }
  };
  const arco = (k: number, alto: number): THREE.Vector3 => de.clone().lerp(hasta, k).add(new THREE.Vector3(0, alto * Math.sin(k * Math.PI), 0));
  cinta((k) => arco(k, 7), lado.clone().multiplyScalar(2.4), 0);
  for (const s of [-1, 1]) {
    cinta((k) => arco(k, 7).addScaledVector(lado, 2.4 * s).add(new THREE.Vector3(0, 1.4, 0)), new THREE.Vector3(0, 0.3, 0), 0.9);
    // Under it, the arch that carries it, crossing its deck's line like bone.
    cinta((k) => arco(k, 7).addScaledVector(lado, 1.8 * s).add(new THREE.Vector3(0, -2 - 11 * (2 * k - 1) ** 2 - 1.2 * Math.abs(Math.sin(k * 40)), 0)), new THREE.Vector3(0, 1.1, 0), 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
