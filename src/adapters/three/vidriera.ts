import * as THREE from "three";
import type { Hueco } from "@modules/lengai/domain/interior-edificio";

/**
 * TINTED GLASS, for the insides that are a scene apart (Berón 2026-12-27: «se ven rotos, quizás para arreglarlo todos deberían
 * tener cristales tinteados para no ver el exterior»): panes one does not see through, amber at the foot and teal above as if
 * the canopy were behind, in thin wooden bars. `urna`: the shell of it round a room, in whose windows and gaps it is what is seen.
 */

/** A pane's picture is 1.6 m wide and 3.2 m high. */
const PANO = { x: 1.6, y: 3.2 };

export function vidriera(): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({ name: "vidriera", side: THREE.DoubleSide, fog: false });
  if (typeof document === "undefined") return mat;
  const [W, H] = [128, 256];
  const c = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const q = c.getContext("2d")!;
  const g = q.createLinearGradient(0, 0, 0, H);
  for (const [k, col] of [[0, "#1d4a4c"], [0.45, "#2f6d62"], [0.8, "#8a8448"], [1, "#a9793c"]] as const) g.addColorStop(k, col);
  q.fillStyle = g;
  q.fillRect(0, 0, W, H);
  // The leaves' shadows on it, soft.
  q.filter = "blur(7px)";
  for (let i = 0; i < 26; i++) {
    const [x, y] = [(i * 47) % W, (i * 83) % H];
    q.fillStyle = i % 3 ? "rgba(10,40,36,0.28)" : "rgba(220,235,190,0.16)";
    for (const u of [-W, 0, W]) for (const v of [-H, 0, H]) q.fillRect(x + u - 14, y + v - 9, 28, 18);
  }
  q.filter = "none";
  q.strokeStyle = "#3a2414";
  q.lineWidth = 7;
  q.strokeRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  mat.map = t;
  return mat;
}

/** Of points (x, y), the ones round them all, anticlockwise. */
function envolvente(ps: readonly THREE.Vector2[]): THREE.Vector2[] {
  const o = [...ps].sort((a, b) => a.x - b.x || a.y - b.y);
  const medio = (l: readonly THREE.Vector2[]): THREE.Vector2[] => {
    const r: THREE.Vector2[] = [];
    for (const p of l) {
      while (r.length > 1 && (r.at(-1)!.x - r.at(-2)!.x) * (p.y - r.at(-2)!.y) - (r.at(-1)!.y - r.at(-2)!.y) * (p.x - r.at(-2)!.x) <= 0) r.pop();
      r.push(p);
    }
    r.pop();
    return r;
  };
  return [...medio(o), ...medio([...o].reverse())];
}

/**
 * A shell of tinted glass close round a room's model (in its own frame; but what of it reaches past `radio`): walls
 * all round it, a roof and a floor. At a doorway no farther out than it is cut (huecos-sala.ts): the corridor begins there.
 */
export function urna(sala: THREE.Object3D, mat: THREE.Material, radio: number, huecos: readonly Hueco[]): THREE.Mesh {
  sala.updateMatrixWorld(true);
  const inversa = sala.matrixWorld.clone().invert();
  const ps: THREE.Vector2[] = [];
  const v = new THREE.Vector3();
  let [bajo, alto] = [0, 0];
  sala.traverse((o) => {
    const p = (o as THREE.Mesh).isMesh ? (o as THREE.Mesh).geometry.getAttribute("position") : undefined;
    if (!p) return;
    const m = inversa.clone().multiply(o.matrixWorld);
    // Its outermost corner each way, in 48 ways.
    const lejos = Array.from({ length: 48 }, () => ({ d: -Infinity, x: 0, z: 0 }));
    for (let i = 0; i < p.count; i += 2) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      if (Math.hypot(v.x, v.z) > radio - 0.1) continue;
      [bajo, alto] = [Math.min(bajo, v.y), Math.max(alto, v.y)];
      lejos.forEach((q, k) => {
        const d = v.x * COS[k]! + v.z * SEN[k]!;
        if (d > q.d) Object.assign(q, { d, x: v.x, z: v.z });
      });
    }
    for (const q of lejos) {
      if (q.d === -Infinity) continue;
      const p = new THREE.Vector2(q.x, q.z);
      for (const h of huecos) {
        const sobra = (p.x - h.desde.x) * h.dir.x + (-p.y - h.desde.y) * h.dir.y - h.fuera - 0.3;
        if (sobra > 0) p.set(p.x - h.dir.x * sobra, p.y + h.dir.y * sobra);
      }
      ps.push(p);
    }
  });
  const c = envolvente(ps).map((p) => p.clone().setLength(p.length() + 0.08));
  const [y0, y1] = [bajo - 0.05, alto + 0.05];
  const [pos, uv, idx]: [number[], number[], number[]] = [[], [], []];
  let s = 0;
  c.forEach((a, i) => {
    const b = c[(i + 1) % c.length]!;
    const s1 = s + a.distanceTo(b);
    const n = pos.length / 3;
    pos.push(a.x, y0, a.y, b.x, y0, b.y, b.x, y1, b.y, a.x, y1, a.y);
    uv.push(s / PANO.x, y0 / PANO.y, s1 / PANO.x, y0 / PANO.y, s1 / PANO.x, y1 / PANO.y, s / PANO.x, y1 / PANO.y);
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    s = s1;
  });
  for (const y of [y0, y1]) {
    const n = pos.length / 3;
    c.forEach((p) => {
      pos.push(p.x, y, p.y);
      uv.push(p.x / PANO.x, 0.7);
    });
    for (let i = 2; i < c.length; i++) idx.push(n, n + i - 1, n + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.name = "urna";
  return m;
}
const COS = Array.from({ length: 48 }, (_, k) => Math.cos((k * Math.PI) / 24));
const SEN = Array.from({ length: 48 }, (_, k) => Math.sin((k * Math.PI) / 24));
