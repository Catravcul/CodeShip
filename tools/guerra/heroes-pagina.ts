import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { MeshoptSimplifier } from "meshoptimizer";
import { CubeFigure, personFigure } from "../../src/adapters/three/interior/figure";
import { posa, type Pose } from "../../src/adapters/three/guerra-gente";
import { POSES_AGUA, POSES_GENTE, type PoseGente } from "../../src/adapters/three/guerra-modelos";
import { BUCEO, prendaDe, type Outfit, type UniformeId } from "../../src/modules/sanctuary-one/domain/ropa";
import { ROPAS_GUERRA } from "../../src/modules/macrocosmos/domain/jornada-guerra";
import { HUMANOS_HEROE, humanoHeroe, type HumanoHeroe } from "../../src/modules/macrocosmos/data/heroes";
import { SANTUARIOS_GUERRA } from "../../src/modules/macrocosmos/data/santuarios-guerra";
import { esDistintivo, partesHumanas } from "../../src/adapters/three/criatura-humana";
import { modeloDePersona, montarPartes } from "../../src/adapters/three/persona-modelo";
import { pielLisa, ropaDe } from "../../src/adapters/three/personaje";
import { partesConUniforme, tinteDe, urlUniformePara } from "../../src/adapters/three/uniforme-modelo";
import { lookOf, type Look } from "../../src/modules/sanctuary-one/data/looks";
import { FORMAS_HUMANAS, formaHumana } from "../../src/modules/macrocosmos/data/formas-humanas";
import { recoger, type Sopa } from "./ligeros-pagina";

/**
 * Run in the page by heroes.mjs: each human one may choose as the war's hero, as themself (their Blender model, or the
 * sculpted figure of who has none): their face for the page's selector, and their body thinned to one mesh in vertex
 * colours, in the four poses of the field's people. The poses share their corners, so only where each corner is changes.
 */
const TRIANGULOS = 3000;
/** A human of the sanctuaries in their own clothes: in their picture, they need fewer than a creature. */
const TRIANGULOS_HUMANO = 2000;
/** In a uniform: what someone wears at work, one file for each. */
const TRIANGULOS_ROPA = 1500;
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
  if (agua) await (antiguo(f, h) ? ponteModelado(f, "buceo", lookOf(h!.nombre), h!) : ponte(f, BUCEO));
  return f;
}
/** Whether someone's own model is not one of those a uniform goes on (uniforme-modelo.ts), or they have none. */
const antiguo = (f: CubeFigure, h: HumanoHeroe | undefined): boolean => {
  if (!h) return false;
  let si = false;
  if (modeloDePersona(h.figura ?? h.nombre)) f.root.traverse((o) => void (si ||= !!urlUniformePara(o, "obra")));
  return !si;
};
async function ponte(f: CubeFigure, ropa: Outfit): Promise<void> {
  f.wear(ropa);
  while (f.esperando) await new Promise((r) => setTimeout(r, 50));
}

const b64 = (buf: ArrayBuffer): string => {
  let bin = "";
  const u8 = new Uint8Array(buf);
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(bin);
};

/** What `adelgaza` leaves of a shape: how many triangles, and what its meshes' names end in. */
export interface Corte { readonly triangulos: number; readonly sufijo?: string }

export async function cuerpo(id: string, agua = false): Promise<{ readonly glb: string; readonly antes: number; readonly despues: number }> {
  const f = await persona(id, agua);
  const visibles = loQueSeVe(f);
  // What a creature wears of its land goes last and whole: thinned with the body, its horns and feathers would be lost.
  const suelto = (m: THREE.Mesh) => esDistintivo((m.userData.parte as string | undefined) ?? "");
  visibles.sort((a, b) => Number(suelto(a)) - Number(suelto(b)));
  // («quieto» tells how tall they are: guerra-modelos.ts `enPoses`)
  return adelgaza(f, visibles, agua ? ["quieto", ...POSES_AGUA] : POSES_GENTE, [{ triangulos: humanoHeroe(id) ? TRIANGULOS_HUMANO : TRIANGULOS }], { suelto, humano: !!humanoHeroe(id) });
}
function loQueSeVe(f: CubeFigure): THREE.Mesh[] {
  const ms: THREE.Mesh[] = [];
  f.root.traverseVisible((o) => void ((o as THREE.Mesh).isMesh && ms.push(o as THREE.Mesh)));
  return ms;
}

/** The modelled uniform on someone with no model of their own: their sculpted head (or that of their older model) over it, and its skin in their tone. Returns how to take it off. */
async function ponteModelado(f: CubeFigure, ropa: UniformeId, look: Look, h: HumanoHeroe): Promise<() => void> {
  const base = look.feminine ? "mujer" : "hombre";
  const piel = (await pielLisa(base)).clone() as THREE.MeshStandardMaterial;
  piel.color.copy(tinteDe(new THREE.Color(look.skin)));
  const suyas = new Set<THREE.Object3D>();
  const modelo = modeloDePersona(h.figura ?? h.nombre);
  if (!modelo) f.headNode.traverse((o) => void suyas.add(o));
  const fuera = loQueSeVe(f).filter((m) => !suyas.has(m));
  for (const m of fuera) m.visible = false;
  const g = montarPartes("uniforme", modelo ? await partesConUniforme(modelo, ropa, f.articulaciones) : await ropaDe(ropa, base, "medio", piel), f.articulaciones);
  f.root.add(g);
  return () => {
    g.removeFromParent();
    for (const m of fuera) m.visible = true;
  };
}

/** Someone in each uniform of the war's trades. */
export async function uniformes(id: string): Promise<Readonly<Record<string, Awaited<ReturnType<typeof adelgaza>>>>> {
  const f = await persona(id);
  const h = humanoHeroe(id)!;
  const aparte = antiguo(f, h);
  const o: Record<string, Awaited<ReturnType<typeof adelgaza>>> = {};
  for (const ropa of ROPAS_GUERRA) {
    const quita = aparte ? await ponteModelado(f, ropa, lookOf(h.nombre), h) : await ponte(f, prendaDe(ropa)!);
    o[ropa] = await adelgaza(f, loQueSeVe(f), POSES_GENTE, [{ triangulos: TRIANGULOS_ROPA }], { humano: true });
    quita?.();
  }
  return o;
}

/** One mesh for each pose of a figure, out of those of its meshes that are given, thinned, in its picture from in front and from behind; with `piel`, the alpha of each corner says whether it is bare skin. */
export async function adelgaza(
  f: CubeFigure, visibles: readonly THREE.Mesh[], poses: readonly Pose[], cortes: readonly Corte[],
  o: { readonly suelto?: (m: THREE.Mesh) => boolean; /** Whose corners are bare skin. */ readonly piel?: (m: THREE.Mesh) => boolean; /** What each pose's mesh is called. */ readonly nombre?: (p: Pose) => string; readonly encuadre?: Encuadre; /** With a head to take care of (`CABEZA`). */ readonly humano?: boolean } = {},
): Promise<{ readonly glb: string; readonly antes: number; readonly despues: number }> {
  const grupo = await adelgazada(f, visibles, poses, cortes, o);
  return { glb: await enGlb(grupo), antes: grupo.userData.antes as number, despues: grupo.userData.despues as number };
}
export const enGlb = async (g: THREE.Object3D): Promise<string> => b64((await new GLTFExporter().parseAsync(g, { binary: true })) as ArrayBuffer);

/** The side of each of the two pictures of a figure, from in front and from behind (px), and of the square of field each takes in (m). */
const FOTO = { px: 256, m: 2.05 } as const;
/** Where the picture looks at: the middle of a figure, or of a head. */
export interface Encuadre { readonly x: number; readonly y: number; readonly m: number; readonly px: number }
/** A head, with the arms apart: from this height up and this near the middle (m), and its share of the triangles. */
const CABEZA = { desdeM: 1.5, cuelloM: 1.38, anchoM: 0.2, parte: 0.34 } as const;
const ENTERO: Encuadre = { x: 0, y: 0.95, m: FOTO.m, px: FOTO.px };

let pintor: THREE.WebGLRenderer | undefined;
/**
 * A figure as it stands now, from in front and from behind, side by side, in its own colours with no light: what its thin
 * mesh wears. By its corners' colours alone, a uniform's straps and piping would be stains (or nothing).
 */
function retrata(f: CubeFigure, visibles: readonly THREE.Mesh[], e: Encuadre): HTMLCanvasElement {
  pintor ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  const K = 4;
  pintor.setSize(e.px * K, e.px * K, false);
  pintor.setClearColor(0, 0);
  const propios = visibles.map((m) => m.material);
  const todo: THREE.Mesh[] = [];
  f.root.traverseVisible((o) => void ((o as THREE.Mesh).isMesh && todo.push(o as THREE.Mesh)));
  const fuera = todo.filter((m) => !visibles.includes(m));
  for (const m of fuera) m.visible = false;
  visibles.forEach((m) => {
    const liso = (x: THREE.Material) => {
      const q = x as THREE.MeshStandardMaterial;
      return new THREE.MeshBasicMaterial({ map: q.map, color: q.color, vertexColors: q.vertexColors, side: THREE.DoubleSide, alphaTest: q.transparent || q.alphaTest ? 0.35 : 0 });
    };
    m.material = Array.isArray(m.material) ? m.material.map(liso) : liso(m.material);
    m.frustumCulled = false;
  });
  const escena = new THREE.Scene();
  escena.add(f.root);
  const dos = Object.assign(document.createElement("canvas"), { width: e.px * 2, height: e.px });
  const g = dos.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingQuality = "high";
  for (const [n, z] of [1, -1].entries()) {
    const c = new THREE.OrthographicCamera(-e.m / 2, e.m / 2, e.m / 2, -e.m / 2, 0.1, 20);
    c.position.set(e.x, e.y, z * 10);
    c.lookAt(e.x, e.y, 0);
    pintor.render(escena, c);
    g.drawImage(pintor.domElement, e.px * n, 0, e.px, e.px);
  }
  visibles.forEach((m, i) => (m.material = propios[i]!));
  for (const m of fuera) m.visible = true;
  ensancha(g, e.px);
  return dos;
}
/** Fills what is empty round each picture with the nearest colour: the thin mesh's edge does not fall exactly on the figure's. */
function ensancha(g: CanvasRenderingContext2D, px: number): void {
  for (const x0 of [0, px]) {
    const im = g.getImageData(x0, 0, px, px);
    const d = im.data;
    let cola: number[] = [];
    for (let i = 0; i < px * px; i++) if (d[i * 4 + 3]! > 200) (d[i * 4 + 3] = 255), cola.push(i);
      else d[i * 4 + 3] = 0;
    while (cola.length) {
      const sigue: number[] = [];
      for (const i of cola) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const [x, y] = [(i % px) + dx, Math.floor(i / px) + dy];
        const j = y * px + x;
        if (x < 0 || y < 0 || x >= px || y >= px || d[j * 4 + 3]) continue;
        d.set(d.subarray(i * 4, i * 4 + 4), j * 4);
        sigue.push(j);
      }
      cola = sigue;
    }
    g.putImageData(im, x0, 0);
  }
}

export async function adelgazada(f: CubeFigure, visibles: readonly THREE.Mesh[], poses: readonly Pose[], cortes: readonly Corte[], { suelto = () => false, piel, nombre = (p) => p, encuadre = ENTERO, humano = false }: NonNullable<Parameters<typeof adelgaza>[4]> = {}): Promise<THREE.Group> {
  await MeshoptSimplifier.ready;
  let cuerpo = 0;
  const pieles: number[] = [];
  // The same triangles in the same order in every pose: a corner's place in one is its place in all.
  const recoge = (p: Pose | "abierta") => {
    posa(f, p);
    const s: Sopa = { pos: [], col: [] };
    cuerpo = pieles.length = 0;
    for (const m of visibles) {
      recoger(m, new THREE.Matrix4(), s);
      const suya = piel?.(m) ? 1 : 0;
      while (pieles.length < s.pos.length / 3) pieles.push(suya);
      if (!suelto(m)) cuerpo = s.pos.length / 3;
    }
    return s;
  };
  const sopas = poses.map(recoge);
  // Thinned (and pictured) with the arms and the legs apart: as they stand, a glove is welded to the thigh it touches, and raised it drags a web of skin.
  const quieto = recoge("abierta");
  const foto = retrata(f, visibles, encuadre);
  const de = new Map<string, number>();
  const primera: number[] = [];
  const ind: number[] = [];
  for (let i = 0; i < quieto.pos.length; i += 3) {
    // (its loose pieces keep each corner's own colour, and the skin is not joined to the clothes)
    const k = [0, 1, 2].map((c) => Math.round(quieto.pos[i + c]! * 500)).join() + (i / 3 < cuerpo ? "" : `|${quieto.col.slice(i, i + 3).map((c) => Math.round(c * 50)).join()}`) + (pieles[i / 3] ? "|piel" : "");
    let j = de.get(k);
    if (j === undefined) {
      de.set(k, (j = primera.length));
      primera.push(i);
    }
    ind.push(j);
  }
  const base = new Float32Array(primera.flatMap((i) => [quieto.pos[i]!, quieto.pos[i + 1]!, quieto.pos[i + 2]!]));
  const entero = ind.slice(0, cuerpo);
  // Whoever is known by their face keeps more of their head than its size would give it.
  const cabeza: number[] = [];
  const resto: number[] = [];
  if (humano) for (let t = 0; t < entero.length; t += 3) {
    const tres = entero.slice(t, t + 3);
    (tres.every((j) => base[j * 3 + 1]! > CABEZA.desdeM && Math.abs(base[j * 3]!) < CABEZA.anchoM) ? cabeza : resto).push(...tres);
  }
  // Half way through the head: in front of it, the face.
  const nuca = cabeza.reduce((z, j) => z + base[j * 3 + 2]!, 0) / (cabeza.length || 1);
  const grupo = new THREE.Group();
  const mapa = new THREE.CanvasTexture(foto);
  mapa.flipY = false;
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.userData.mimeType = "image/webp";
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: mapa });
  const [A, B, C] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (const { triangulos, sufijo = "" } of cortes) {
    // It falls short of what is asked, by more or less with each body: asked for more until it comes near.
    const adelgazado = (de: readonly number[], n: number): Uint32Array => {
      let r = new Uint32Array();
      for (let pide = n; de.length && r.length < n * 2.4 && pide < n * 12; pide *= 1.4) [r] = MeshoptSimplifier.simplifySloppy(new Uint32Array(de), base, 3, null, Math.min(de.length, Math.round(pide) * 3), 1);
      return r;
    };
    const r = humano ? [...adelgazado(cabeza, triangulos * CABEZA.parte), ...adelgazado(resto, triangulos * (1 - CABEZA.parte))] : adelgazado(entero, triangulos);
    // Each corner, once for each picture its triangles look at.
    const nuevo = new Map<number, number>();
    const indice: number[] = [];
    const todos = [...r, ...ind.slice(cuerpo)];
    for (let t = 0; t < todos.length; t += 3) {
      const tres = todos.slice(t, t + 3);
      [A, B, C].forEach((v, k) => v.fromArray(base, tres[k]! * 3));
      // (What looks aside takes the front: from behind, a cheek would be hair.)
      // (On the head, where it is says it: thinning turns some over, and a chin would be the nape's hair.)
      const medio = A.clone().add(B).add(C).divideScalar(3);
      const enCara = humano && medio.y > CABEZA.cuelloM && Math.abs(medio.x) < CABEZA.anchoM && medio.z > nuca;
      const detras = !enCara && B.sub(A).cross(C.sub(A)).normalize().z < -0.25 ? 1 : 0;
      for (const j of tres) {
        const k = j * 2 + detras;
        indice.push(nuevo.get(k) ?? (nuevo.set(k, nuevo.size), nuevo.size - 1));
      }
    }
    const cc = new Uint8Array(nuevo.size * 4).fill(255);
    const uv = new Uint16Array(nuevo.size * 2);
    for (const [q, k] of nuevo) {
      const [j, detras] = [q >> 1, q & 1];
      if (piel && !pieles[primera[j]! / 3]) cc[k * 4 + 3] = 0;
      // (from behind, the left is on the right)
      const x = ((base[j * 3]! - encuadre.x) / encuadre.m) * (detras ? -1 : 1) + 0.5;
      const y = 0.5 - (base[j * 3 + 1]! - encuadre.y) / encuadre.m;
      uv[k * 2] = Math.round(((Math.min(0.995, Math.max(0.005, x)) + detras) / 2) * 65535);
      uv[k * 2 + 1] = Math.round(Math.min(0.995, Math.max(0.005, y)) * 65535);
    }
    const color = new THREE.BufferAttribute(cc, 4, true);
    const sitio = new THREE.BufferAttribute(uv, 2, true);
    const index = new THREE.Uint16BufferAttribute(indice, 1);
    poses.forEach((p, n) => {
      const pp = new Float32Array(nuevo.size * 3);
      // To the half centimetre: what is seen from up there, and it packs better.
      for (const [q, k] of nuevo) for (let c = 0; c < 3; c++) pp[k * 3 + c] = Math.round(sopas[n]!.pos[primera[q >> 1]! + c]! * 256) / 256;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pp, 3));
      g.setAttribute("color", color);
      g.setAttribute("uv", sitio);
      g.setIndex(index);
      const m = new THREE.Mesh(g, mat);
      m.name = nombre(p) + sufijo;
      grupo.add(m);
    });
    grupo.userData.despues ??= indice.length / 3;
  }
  grupo.userData.antes = ind.length / 3;
  return grupo;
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
