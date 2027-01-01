import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { MeshoptSimplifier } from "meshoptimizer";
import { P, personFigure } from "../../src/adapters/three/interior/figure";
import { CubeFigure } from "../../src/adapters/three/interior/figure";
import { POSES_AGUA, POSES_GENTE, type PoseAgua, type PoseGente } from "../../src/adapters/three/guerra-modelos";
import { BUCEO } from "../../src/modules/sanctuary-one/domain/ropa";
import { HUMANOS_HEROE, humanoHeroe } from "../../src/modules/macrocosmos/data/heroes";
import { SANTUARIOS_GUERRA } from "../../src/modules/macrocosmos/data/santuarios-guerra";
import { esDistintivo, partesHumanas } from "../../src/adapters/three/criatura-humana";
import { montarPartes } from "../../src/adapters/three/persona-modelo";
import { FORMAS_HUMANAS, formaHumana } from "../../src/modules/macrocosmos/data/formas-humanas";
import { recoger, type Sopa } from "./ligeros-pagina";

/**
 * Run in the page by heroes.mjs: each human one may choose as the war's hero, as themself (their Blender model, or the
 * sculpted figure of who has none): their face for the page's selector, and their body thinned to one mesh in vertex
 * colours, in the four poses of the field's people. The poses share their corners, so only where each corner is changes.
 */
const TRIANGULOS = 3000;
const POSE: Readonly<Record<PoseGente | PoseAgua, (f: CubeFigure) => void>> = {
  quieto: (f) => f.pose("stand"),
  paso1: (f) => f.walk(Math.PI / 2, 1),
  paso2: (f) => f.walk(-Math.PI / 2, 1),
  hechizo: (f) => f.poseAngles(P({ shoulderX: [-1.45, -1.45], shoulderZ: [0.1, -0.1], elbow: [-0.2, -0.2], hip: [-0.3, 0.25], knee: [0.3, 0.1] })),
  // Under water, as the game's own people swim; two strokes, one with each arm ahead.
  flota: (f) => f.swim(0.8, false),
  nado1: (f) => f.swim(Math.PI + 0.5, true),
  nado2: (f) => f.swim(0.5, true),
  conjura: (f) => POSE.hechizo(f),
};

export const todos = (): readonly string[] => HUMANOS_HEROE.map((h) => h.id);
/** The final bosses' human forms: `figura:<the person's name>` for `cuerpo`, and the file each one goes to. */
const FIGURA = "figura:";
export const jefes = (): readonly { readonly id: string; readonly archivo: string }[] =>
  SANTUARIOS_GUERRA.flatMap((s) => s.jefes ?? []).map((j) => ({ id: `${FIGURA}${j.humano}`, archivo: `${j.modelo}-humano` }));

/** The chimeras, the abominations and the titans as people: their own id for `cuerpo`. */
export const criaturas = (): readonly { readonly id: string; readonly archivo: string }[] => FORMAS_HUMANAS.map((f) => ({ id: f.id, archivo: `${f.id}-humano` }));

async function persona(id: string, agua = false): Promise<CubeFigure> {
  if (formaHumana(id)) {
    const f = new CubeFigure();
    f.root.traverse((o) => void ((o as THREE.Mesh).isMesh && (o.visible = false)));
    // (In the same clothes under water: what tells them apart goes over them.)
    f.root.add(montarPartes(id, await partesHumanas(id), f.articulaciones));
    return f;
  }
  const h = id.startsWith(FIGURA) ? undefined : humanoHeroe(id)!;
  const f = personFigure(h ? (h.figura ?? h.nombre) : id.slice(FIGURA.length));
  await f.modeloListo;
  if (agua) {
    f.wear(BUCEO);
    while (f.esperando) await new Promise((r) => setTimeout(r, 50));
  }
  return f;
}

function posa(f: CubeFigure, p: PoseGente | PoseAgua | "abierta"): void {
  if (p === "abierta") f.poseAngles(P({ shoulderZ: [1.1, -1.1], hip: [-0.35, 0.35] }));
  else POSE[p](f);
  for (let i = 0; i < 60; i++) f.update(0.1, 12);
  f.root.updateMatrixWorld(true);
}

const b64 = (buf: ArrayBuffer): string => {
  let bin = "";
  const u8 = new Uint8Array(buf);
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(bin);
};

export async function cuerpo(id: string, agua = false): Promise<{ readonly glb: string; readonly antes: number; readonly despues: number }> {
  await MeshoptSimplifier.ready;
  const f = await persona(id, agua);
  // («quieto» tells how tall they are: guerra-modelos.ts `enPoses`)
  const poses = agua ? (["quieto", ...POSES_AGUA] as const) : POSES_GENTE;
  const visibles: THREE.Mesh[] = [];
  f.root.traverseVisible((o) => void ((o as THREE.Mesh).isMesh && visibles.push(o as THREE.Mesh)));
  // What a creature wears of its land goes last and whole: thinned with the body, its horns and feathers would be lost.
  const suelto = (m: THREE.Mesh) => esDistintivo((m.userData.parte as string | undefined) ?? "");
  visibles.sort((a, b) => Number(suelto(a)) - Number(suelto(b)));
  let cuerpo = 0;
  // The same triangles in the same order in every pose: a corner's place in one is its place in all.
  const recoge = (p: Parameters<typeof posa>[1] | "abierta") => {
    posa(f, p);
    const s: Sopa = { pos: [], col: [] };
    cuerpo = 0;
    for (const m of visibles) (recoger(m, new THREE.Matrix4(), s), suelto(m) || (cuerpo = s.pos.length / 3));
    return s;
  };
  const sopas = poses.map(recoge);
  // Thinned with the arms and the legs apart: as they stand, a glove is welded to the thigh it touches, and raised it drags a web of skin.
  const quieto = recoge("abierta");
  const de = new Map<string, number>();
  const primera: number[] = [];
  const col: number[] = [];
  const veces: number[] = [];
  const ind: number[] = [];
  for (let i = 0; i < quieto.pos.length; i += 3) {
    // (its loose pieces keep each corner's own colour)
    const k = [0, 1, 2].map((c) => Math.round(quieto.pos[i + c]! * 500)).join() + (i / 3 < cuerpo ? "" : `|${quieto.col.slice(i, i + 3).map((c) => Math.round(c * 50)).join()}`);
    let j = de.get(k);
    if (j === undefined) {
      de.set(k, (j = primera.length));
      primera.push(i);
      col.push(0, 0, 0);
      veces.push(0);
    }
    for (let c = 0; c < 3; c++) col[j * 3 + c]! += quieto.col[i + c]!;
    veces[j]!++;
    ind.push(j);
  }
  const base = new Float32Array(primera.flatMap((i) => [quieto.pos[i]!, quieto.pos[i + 1]!, quieto.pos[i + 2]!]));
  // It falls short of what is asked, by more or less with each body: asked for more until it comes near.
  const entero = ind.slice(0, cuerpo);
  let r = new Uint32Array();
  for (let pide = TRIANGULOS; r.length < TRIANGULOS * 2.4 && pide < TRIANGULOS * 12; pide *= 1.4) [r] = MeshoptSimplifier.simplifySloppy(new Uint32Array(entero), base, 3, null, Math.min(entero.length, Math.round(pide) * 3), 1);
  const nuevo = new Map<number, number>();
  const indice = [...r, ...ind.slice(cuerpo)].map((j) => nuevo.get(j) ?? (nuevo.set(j, nuevo.size), nuevo.size - 1));
  const cc = new Uint8Array(nuevo.size * 4);
  for (const [j, k] of nuevo) cc.set([0, 1, 2].map((c) => Math.round(Math.min(1, col[j * 3 + c]! / veces[j]!) * 255)).concat(255), k * 4);
  const color = new THREE.BufferAttribute(cc, 4, true);
  const index = new THREE.Uint16BufferAttribute(indice, 1);
  const grupo = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true });
  poses.forEach((p, n) => {
    const pp = new Float32Array(nuevo.size * 3);
    // To the half centimetre: what is seen from up there, and it packs better.
    for (const [j, k] of nuevo) for (let c = 0; c < 3; c++) pp[k * 3 + c] = Math.round(sopas[n]!.pos[primera[j]! + c]! * 256) / 256;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pp, 3));
    g.setAttribute("color", color);
    g.setIndex(index);
    const m = new THREE.Mesh(g, mat);
    m.name = p;
    grupo.add(m);
  });
  return { glb: b64((await new GLTFExporter().parseAsync(grupo, { binary: true })) as ArrayBuffer), antes: ind.length / 3, despues: indice.length / 3 };
}

/** Their face, three quarters, with nothing behind (as the painted ones of the page: 200 × 160). */
export async function cara(id: string): Promise<string> {
  const f = await persona(id);
  posa(f, "quieto");
  const escena = new THREE.Scene();
  escena.add(f.root, new THREE.HemisphereLight(0xfff4e6, 0x5a4a58, 2.2));
  const sol = new THREE.DirectionalLight(0xfff0d8, 2.6);
  sol.position.set(1.2, 2.4, 2.5);
  const contra = new THREE.DirectionalLight(0x8fc4ff, 1.8);
  contra.position.set(-2, 2, -2);
  escena.add(sol, contra);
  const c = f.headNode.getWorldPosition(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(20, 200 / 160, 0.1, 20);
  cam.position.set(c.x + 0.62, c.y + 0.16, c.z + 1.3);
  cam.lookAt(c.x, c.y + 0.1, c.z);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(400, 320, false);
  r.render(escena, cam);
  // Twice as big and down to size: finer edges.
  const l = Object.assign(document.createElement("canvas"), { width: 200, height: 160 });
  const g = l.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.drawImage(r.domElement, 0, 0, 200, 160);
  r.dispose();
  r.forceContextLoss();
  return l.toDataURL("image/webp", 0.82).split(",")[1]!;
}

/** All the creatures as people, side by side, from in front or behind: to look at them while they are made. */
export async function mirar(ids: readonly string[], giro = 0.5, pose: PoseGente = "quieto"): Promise<string> {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(0x8f9aa3);
  escena.add(new THREE.HemisphereLight(0xfff4e6, 0x5a4a58, 2.4));
  const sol = new THREE.DirectionalLight(0xfff0d8, 2.6);
  sol.position.set(1.2, 2.4, 2.5);
  escena.add(sol);
  const fs = await Promise.all(ids.map((id) => persona(id)));
  fs.forEach((f, i) => {
    posa(f, pose);
    const g = new THREE.Group();
    g.position.x = (i - (ids.length - 1) / 2) * 1.35;
    g.rotation.y = giro;
    escena.add(g);
    g.add(f.root);
  });
  const w = ids.length * 1.35;
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, 2.5, -0.15, 0.1, 50);
  cam.position.set(0, 0, 10);
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(ids.length * 330, Math.round((ids.length * 330 * 2.65) / w), false);
  r.render(escena, cam);
  return r.domElement.toDataURL("image/png").split(",")[1]!;
}
