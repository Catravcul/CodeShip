import * as THREE from "three";
import { CUBE_FIGURE, type JointId } from "@modules/body/domain/skeleton";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import { ESCULTURAS_GALERIA } from "@modules/fauna/data/morfologia/esculturas-tiburones";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { TITANES } from "@modules/macrocosmos/data/titanes";
import { anclasCara, type Emocion } from "@modules/fauna/domain/expresion";
import type { Rol } from "@modules/macrocosmos/data/ejercito";
import type { Animo } from "@modules/macrocosmos/domain/ficha";
import type { GestoRetrato } from "@modules/macrocosmos/domain/gesto-retrato";
import { BUCEO } from "@modules/sanctuary-one/domain/ropa";
import { CaraExpresiva } from "./cara-expresiva";
import { CuerpoEsculpido } from "./esculpido";
import { anchoMaestro, avioDe, aviosMaestro, cuerpoMaestro, figuraMaestro, materialGuerra, quietoDe, uniformeDe } from "./guerra-modelos";
import { CubeFigure } from "./interior/figure";
import { FiguraMorfologica } from "./morfologia";
import { montarPartes, ponerHombros, type Cargado, type PersonaModelada } from "./persona-modelo";

/**
 * THE BUSTS OF THE WAR'S FRAME (Berón 2026-12-30 17:05: «es ideal que en el marco se vea su animación 3d de la cara»;
 * docs/design/macrocosmos.md §7.12): each kind of body of the war, with its face alive: people (their own model, with
 * lids, a mouth that speaks and one that smiles), the masters and the animals of the morphology library (the one face of
 * all of them, cara-expresiva.ts), and the creatures made in one piece in Blender (chimeras, abominations, giants),
 * whose head turns by its own vertices and whose eyes get lids. Drawn by retrato-guerra.ts; the guardians and the
 * Wendigos, with a body of their own, are put together in src/retratos-guerra.ts.
 */
export interface Busto {
  readonly root: THREE.Object3D;
  /** From which side it is looked at (rad, 0: its front). */
  readonly lado: number;
  /** How much of the light it gets (1, if it does not say). */
  readonly luz?: number;
  /** Writes where its face is (world) and says how many metres of it the frame takes in. */
  mira(out: THREE.Vector3): number;
  frame(t: number, dt: number, animo: Animo, g: GestoRetrato): void;
  dispose?(): void;
}

const Y = new THREE.Vector3(0, 1, 0);
const suave = (a: number, b: number, x: number): number => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

// ── Lids ──
const CASQUETE = new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2);
const PESTANA = new THREE.TorusGeometry(1, 0.045, 4, 24).rotateX(Math.PI / 2);
/** A half shell over an eye that looks towards `hacia`: it rolls down from behind the brow. */
class Parpado {
  readonly root = new THREE.Group();
  private readonly eje: THREE.Vector3;
  constructor(centro: THREE.Vector3, radio: THREE.Vector3, private readonly hacia: THREE.Vector3, color: THREE.Color) {
    this.root.position.copy(centro);
    this.root.scale.copy(radio).multiplyScalar(1.07);
    const piel = new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide });
    const raya = new THREE.MeshStandardMaterial({ color: color.clone().multiplyScalar(0.25), roughness: 0.8 });
    this.root.add(new THREE.Mesh(CASQUETE, piel), new THREE.Mesh(PESTANA, raya));
    hacia.normalize();
    this.eje = new THREE.Vector3().crossVectors(hacia, Y).normalize();
    this.cierra(0);
  }
  /** 0 open … 1 shut. */
  cierra(k: number): void {
    const polo = this.hacia.clone().applyAxisAngle(this.eje, THREE.MathUtils.lerp(2.3, 0.7, k));
    this.root.quaternion.setFromUnitVectors(Y, polo);
  }
}

// ── People ──
const CABEZA_Y = (() => {
  const de = new Map(CUBE_FIGURE.joints.map((j) => [j.id, j]));
  let y = 0;
  for (let j = de.get("Head"); j; j = j.parent ? de.get(j.parent as JointId) : undefined) y += j.pivot.y;
  return y;
})();

/** The skin's colour at a point of its picture. */
function tonoEn(m: THREE.MeshStandardMaterial, u: number, v: number): THREE.Color {
  const c = m.color.clone();
  const img = m.map?.image as CanvasImageSource & { width: number; height: number } | undefined;
  if (!img?.width) return c;
  const l = document.createElement("canvas");
  l.width = l.height = 1;
  const g = l.getContext("2d", { willReadFrequently: true });
  if (!g) return c;
  const x = (u % 1) * img.width, y = (m.map!.flipY ? 1 - (v % 1) : v % 1) * img.height;
  g.drawImage(img, x - 4, y - 4, 8, 8, 0, 0, 1, 1);
  const [r, q, b] = g.getImageData(0, 0, 1, 1).data;
  return c.multiply(new THREE.Color().setRGB(r! / 255, q! / 255, b! / 255, THREE.SRGBColorSpace));
}

/** How high the line between the lips is, from the face's own profile: under the nose, the hollow between two swellings. */
export function alturaBoca(perfil: readonly (readonly [y: number, z: number])[], ojosY: number): number {
  const PASO = 0.002;
  const z = new Map<number, number>();
  for (const [y, d] of perfil) {
    const i = Math.round((ojosY - y) / PASO);
    if (i > 5 && i < 60) z.set(i, Math.max(z.get(i) ?? -1, d));
  }
  const filas = [...z].sort((a, b) => a[0] - b[0]);
  const nariz = filas.filter(([i]) => i < 32).reduce((a, b) => (b[1] > a[1] ? b : a), [0, -1] as [number, number]);
  // Of the hollows between 1.2 and 4.6 cm under the nose's tip, the one with the highest lips about it.
  let mejor = 0, y = ojosY - 0.071;
  filas.forEach(([i, d], n) => {
    if (i < nariz[0] + 6 || i > nariz[0] + 23) return;
    const cerca = (hacia: 1 | -1) => Math.max(0, ...filas.filter(([j], m) => (hacia > 0 ? m > n && j <= i + 6 : m < n && j >= i - 6)).map(([, q]) => q - d));
    const hondo = Math.min(cerca(1), cerca(-1));
    // (The first below the nose is the lip's own groove, the last the chin's: the mouth is the sharpest.)
    const punto = hondo / (0.4 + Math.abs(i * PASO - 0.071) * 20);
    if (hondo > 0.0004 && punto > mejor) (mejor = punto), (y = ojosY - i * PASO);
  });
  return y;
}

/** A head's skin with two shapes more: its lower lip and its jaw down, and the corners of its mouth up. */
function conBoca(g0: THREE.BufferGeometry, ojos: { readonly y: number; readonly z: number }): THREE.BufferGeometry {
  const g = g0.clone();
  const p = g.getAttribute("position");
  const perfil: [number, number][] = [];
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.005 && p.getZ(i) > ojos.z - 0.02) perfil.push([p.getY(i), p.getZ(i)]);
  const boca = alturaBoca(perfil, ojos.y);
  const frente = perfil.filter(([y]) => Math.abs(y - boca) < 0.004).reduce((a, [, z]) => Math.max(a, z), ojos.z);
  const [habla, sonrie] = [new Float32Array(p.count * 3), new Float32Array(p.count * 3)];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    if (y > boca + 0.05 || y < boca - 0.09 || z < frente - 0.09) continue;
    const baja = y < boca ? Math.exp(-((x / 0.034) ** 2)) * suave(boca - 0.085, boca - 0.045, y) * suave(frente - 0.075, frente - 0.03, z) : 0;
    habla[i * 3 + 1] = -0.0075 * baja;
    habla[i * 3 + 2] = -0.0025 * baja;
    const d = Math.hypot(Math.abs(x) - 0.026, y - boca) / 0.014;
    const c = Math.exp(-d * d);
    sonrie[i * 3] = Math.sign(x) * 0.0035 * c;
    sonrie[i * 3 + 1] = 0.0045 * c;
    sonrie[i * 3 + 2] = -0.001 * c;
  }
  g.morphAttributes = { position: [new THREE.BufferAttribute(habla, 3), new THREE.BufferAttribute(sonrie, 3)] };
  g.morphTargetsRelative = true;
  return g;
}

const material = (p: { readonly material: THREE.Material | THREE.Material[] }): THREE.MeshStandardMaterial => (Array.isArray(p.material) ? p.material[0] : p.material) as THREE.MeshStandardMaterial;

/** Someone of the game's people: a model of the catalogue (`persona`) or one made of pieces. */
export function bustoPersona(partes0: Cargado, persona?: PersonaModelada): Busto {
  const figura = new CubeFigure();
  figura.pose("stand");
  for (let i = 0; i < 60; i++) figura.update(1 / 30, 8);
  figura.root.traverse((o) => void ((o as THREE.Mesh).isMesh && (o.visible = false)));
  const a = figura.articulaciones;
  ponerHombros(a, persona);
  // Its eyes: each a mesh of its own.
  const ojos = partes0.filter((p) => /eye|ojo/i.test(p.nombre) || /^ojo/.test(material(p).name)).map((p) => {
    p.geometry.computeBoundingBox();
    const b = p.geometry.boundingBox!;
    return { c: b.getCenter(new THREE.Vector3()), r: b.getSize(new THREE.Vector3()).multiplyScalar(0.5) };
  }).filter(({ r }) => r.x < 0.03);
  const medio = ojos.reduce((s, o) => s.addScaledVector(o.c, 1 / ojos.length), new THREE.Vector3());
  if (!ojos.length) medio.set(0, 1.63, 0.1);
  let cara: number | undefined;
  let alto = 0;
  // Its face's skin: the part that reaches over its eyes.
  partes0.forEach((p, i) => {
    if (!/piel/i.test(p.nombre) && !/^piel$/.test(material(p).name)) return;
    p.geometry.computeBoundingBox();
    if (p.geometry.boundingBox!.max.y > Math.max(alto, medio.y)) (alto = p.geometry.boundingBox!.max.y), (cara = i);
  });
  const partes = partes0.map((p, i) => (i === cara ? { ...p, geometry: conBoca(p.geometry, medio) } : p));
  const cuerpo = montarPartes("busto", partes, a, undefined, persona);
  figura.root.add(cuerpo);
  const rostro = cara === undefined ? undefined : (cuerpo.children[cara] as THREE.SkinnedMesh);
  const parpados = ojos.map(({ c, r }) => {
    let tono = new THREE.Color(0xc08a68);
    if (rostro) {
      // The colour of its own lid, a little over the eye.
      const p = rostro.geometry.getAttribute("position"), uv = rostro.geometry.getAttribute("uv");
      let [mejor, i0] = [Infinity, 0];
      const q = new THREE.Vector3();
      const sobre = c.clone().add(new THREE.Vector3(0, r.y * 1.25, r.z * 0.9));
      for (let i = 0; i < p.count; i++) {
        const d = q.fromBufferAttribute(p, i).distanceToSquared(sobre);
        if (d < mejor) (mejor = d), (i0 = i);
      }
      if (uv) tono = tonoEn(material(rostro), uv.getX(i0), uv.getY(i0));
    }
    const l = new Parpado(c.clone().setY(c.y - CABEZA_Y), r, new THREE.Vector3(c.x * 2, 0, 1), tono);
    a.Head.add(l.root);
    return l;
  });
  const cabeza = a.Head;
  const reposo = cabeza.rotation.clone();
  const cuello = a.Neck.rotation.clone();
  const pecho = a.Chest.rotation.clone();
  const centro = new THREE.Vector3(0, medio.y - CABEZA_Y - 0.012, 0.02);
  return {
    root: figura.root,
    lado: 0.28,
    mira(out) {
      cabeza.localToWorld(out.copy(centro));
      return 0.36;
    },
    frame(t, _dt, _animo, { giro: [x, y, z], parpado, boca, sonrisa }) {
      cabeza.rotation.set(reposo.x + x * 0.7, reposo.y + y * 0.7, reposo.z + z);
      a.Neck.rotation.set(cuello.x + x * 0.3, cuello.y + y * 0.3, cuello.z);
      a.Chest.rotation.x = pecho.x + 0.012 * Math.sin(t * 1.6);
      for (const l of parpados) l.cierra(parpado);
      const m = rostro?.morphTargetInfluences;
      if (m) (m[0] = boca), (m[1] = sonrisa);
    },
  };
}

// ── The animals' figures ──
/** What of a head does not say how big its face is. */
const ADORNO = /cuerno|asta|palma|puntas|oreja|trompa|colmillo|luchadera|candil|antena|proboscide|vibrisa|bigote|barba|tentaculo|flecos|branquia|melena|osicono|lanceta/;
const _b = new THREE.Box3();
const EMOCION: Readonly<Record<Animo, Emocion>> = { paz: "calma", pelea: "juego", cansada: "calma" };

/** The head of a figure of the library, if it has one, and its face's box about it (in its own frame, at rest). */
function rostroDe(m: Morfologia, busca: (id: string) => THREE.Object3D | undefined): { readonly nodo: THREE.Object3D; readonly caja: THREE.Box3 } | undefined {
  const hueso = m.esqueleto.find((h) => h.id === "craneo") ?? m.esqueleto.find((h) => h.id === "cabeza");
  const nodo = hueso && busca(hueso.id);
  if (!nodo) return undefined;
  nodo.updateWorldMatrix(true, true);
  const inv = nodo.matrixWorld.clone().invert();
  const caja = new THREE.Box3();
  const suyos = new Set(m.esqueleto.map((h) => h.id));
  const suma = (o: THREE.Object3D): void => {
    for (const c of o.children) {
      if (c.name.startsWith("cara-") || ADORNO.test(c.name)) continue;
      const b = c as THREE.Mesh;
      if (b.isMesh) {
        if (!b.geometry.boundingBox) b.geometry.computeBoundingBox();
        caja.union(_b.copy(b.geometry.boundingBox!).applyMatrix4(b.matrixWorld).applyMatrix4(inv));
      } else if (suyos.has(c.name)) suma(c);
    }
  };
  suma(nodo);
  return caja.isEmpty() ? undefined : { nodo, caja };
}

/** An animal of the field or an insignia, with its sculpted body if it has one. */
export function bustoAnimal(especie: string): Busto {
  const m = figuraDeEspecie(especie)!;
  const f = new FiguraMorfologica(m, { escala: 1 / m.largo.valor });
  f.root.updateMatrixWorld(true);
  const todo = new THREE.Box3().setFromObject(f.root);
  const ciega = !anclasCara(f.esqueleto).ojos.length;
  const alto0 = todo.max.y - todo.min.y;
  // A coral stands with no face: all of it is seen.
  const rostro = ciega && alto0 > 0.6 * Math.max(todo.max.x - todo.min.x, todo.max.z - todo.min.z) ? undefined : rostroDe(m, (id) => f.nodo(id));
  const esc = ESCULTURAS_GALERIA[m.id];
  const cuerpo = esc && new CuerpoEsculpido(f, esc);
  const anclas = anclasCara(f.esqueleto);
  const craneo = f.esqueleto.find((h) => h.id === "craneo" || h.id === "cabeza");
  f.root.updateMatrixWorld(true);
  const cara = anclas.ojos.length
    ? new CaraExpresiva((id) => f.nodo(id), anclas, { largoM: m.largo.valor, ...(esc ? { escultura: esc } : {}), piel: esc?.materiales.piel?.color ?? (craneo ? m.paleta[craneo.color] : undefined) ?? 0x808080, superficie: [cuerpo?.root ?? f.root] })
    : undefined;
  return {
    root: f.root,
    lado: rostro ? 0.72 : 0.6,
    mira(out) {
      if (!rostro) {
        const t = todo.getSize(out);
        const alto = Math.max(t.y, Math.hypot(t.x, t.z) * 0.8) * 1.05;
        todo.getCenter(out);
        out.y += f.altura;
        return alto;
      }
      const t = rostro.caja.getSize(out).length();
      const k = rostro.nodo.getWorldScale(out).x;
      rostro.nodo.localToWorld(rostro.caja.getCenter(out));
      // (Without eyes, some of its body says who it is.)
      return t * k * (ciega ? 1.7 : 1.3);
    },
    frame(t, dt, animo, { giro: [x, y, z] }) {
      f.aplicar(poseAccion(m, animo === "pelea" ? "alerta" : "calma", t), t);
      if (rostro) {
        rostro.nodo.rotation.x += x;
        rostro.nodo.rotation.y += y;
        rostro.nodo.rotation.z += z;
      }
      cuerpo?.update();
      cara?.update(t, EMOCION[animo], dt);
    },
  };
}

/** A master: a person with their animal's head, in the uniform of their role and with what tells their trade. */
export function bustoMaestro(especie: string, rol: Rol, esfera: number, agua: boolean): Busto {
  const oficio = avioDe(rol);
  const f = figuraMaestro(especie, anchoMaestro(oficio), agua ? BUCEO : uniformeDe(rol));
  for (let i = 0; i < 60; i++) f.update(1 / 30, 8);
  if (oficio) {
    const { alto, brazo } = cuerpoMaestro(oficio);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true });
    for (const g of aviosMaestro(especie, oficio, esfera, brazo, alto)) f.root.add(new THREE.Mesh(g, mat));
  }
  const m = figuraDeEspecie(especie);
  const suya = f.cabeza.getObjectByName(`cabeza-${especie}`);
  const busca = (id: string) => (suya && m?.esqueleto.some((h) => h.id === id && (id === "craneo" || id === "cabeza")) && !suya.getObjectByName(id) ? suya : suya?.getObjectByName(id));
  f.root.updateMatrixWorld(true);
  const rostro = m && rostroDe(m, busca);
  let cara: CaraExpresiva | undefined;
  if (m && suya) {
    const craneo = m.esqueleto.find((h) => h.id === "craneo" || h.id === "cabeza");
    const anclas = anclasCara(m.esqueleto);
    if (anclas.ojos.length) cara = new CaraExpresiva(busca, anclas, { largoM: m.largo.valor, piel: (craneo ? m.paleta[craneo.color] : undefined) ?? 0x808080, superficie: [suya] });
  }
  const cabeza = f.cabeza;
  const reposo = cabeza.rotation.clone();
  return {
    root: f.root,
    lado: 0.6,
    mira(out) {
      if (!rostro) {
        cabeza.localToWorld(out.set(0, 0.12, 0));
        return 0.45;
      }
      const t = rostro.caja.getSize(out).length() * rostro.nodo.getWorldScale(out).x;
      rostro.nodo.localToWorld(rostro.caja.getCenter(out));
      return Math.max(0.34, t * 1.15);
    },
    frame(t, dt, animo, { giro: [x, y, z] }) {
      cabeza.rotation.set(reposo.x + x, reposo.y + y, reposo.z + z);
      cara?.update(t, EMOCION[animo], dt);
    },
  };
}

// ── Those of one piece ──
/** Where the face of a creature made in one piece is, in the metres it was made in. */
export interface Rostro {
  /** The nape its head turns about, and what the frame shows: a point and so many metres. */
  readonly pivote: readonly [number, number, number];
  readonly mira: readonly [number, number, number];
  readonly alto: number;
  readonly lado?: number;
  /** Its left eye, and how big; none: it has none. */
  readonly ojo?: readonly [number, number, number];
  readonly r?: readonly [number, number, number];
}
const bola = (r: number) => [r, r, r] as const;
/** From the scripts that make them: tools/blender/quimeras.py and abominaciones.py (`G.ojos`), titanes.py (`CABEZA`: their eyes are lights, they do not blink), gigantes_catastrofe.py (`cuerpo`, `agua`; the giants that are not here have the savannah's head). */
export const ROSTROS: Readonly<Record<string, Rostro>> = {
  "quimera-sabana": { pivote: [0, 2.72, 1.52], mira: [0, 2.8, 1.75], alto: 1.5, ojo: [0.155, 2.92, 1.83], r: bola(0.04) },
  "quimera-polo-dragon": { pivote: [0, 1.88, 1.6], mira: [0, 1.95, 1.9], alto: 1.35, ojo: [0.2, 2.02, 1.93], r: bola(0.034) },
  "quimera-karakorum": { pivote: [0, 1.98, 1.3], mira: [0, 2.05, 1.6], alto: 1.35, ojo: [0.155, 2.13, 1.6], r: bola(0.036) },
  "quimera-reino": { pivote: [0, 1.35, 1.0], mira: [0, 1.4, 1.5], alto: 1.9, ojo: [0.24, 1.3, 1.62], r: bola(0.235) },
  "quimera-fondo": { pivote: [0, 1.35, 0.95], mira: [0, 1.35, 1.45], alto: 1.9, ojo: [0.42, 1.5, 1.42], r: bola(0.075) },
  "quimera-oasis": { pivote: [0, 1.62, 1.25], mira: [0, 1.7, 1.6], alto: 1.4, ojo: [0.2, 1.76, 1.62], r: bola(0.04) },
  "quimera-earth-medium": { pivote: [0, 1.9, 1.15], mira: [0, 2.05, 1.7], alto: 2.1, ojo: [0.2, 2.1, 1.66], r: bola(0.055) },
  "quimera-selva": { pivote: [0, 1.8, 1.15], mira: [0, 1.95, 1.6], alto: 1.5, ojo: [0.155, 1.97, 1.63], r: bola(0.046) },
  "abominacion-earth-medium": { pivote: [0, 3.68, 0.3], mira: [0, 3.95, 0.6], alto: 1.9, ojo: [0.22, 3.9, 0.67], r: bola(0.055) },
  "abominacion-selva": { pivote: [0, 3.66, 0.4], mira: [0, 3.95, 0.75], alto: 2.1, ojo: [0.18, 4.04, 0.74], r: bola(0.06) },
  "abominacion-sabana": { pivote: [0, 3.55, 0.2], mira: [0, 3.85, 0.7], alto: 2.3, ojo: [0.27, 4.03, 0.8], r: bola(0.055) },
  "abominacion-polo-dragon": { pivote: [0, 3.4, 0.15], mira: [0, 3.7, 0.5], alto: 1.9, ojo: [0.285, 3.8, 0.66], r: bola(0.05) },
  "abominacion-karakorum": { pivote: [0, 3.8, 0.2], mira: [0, 4.12, 0.6], alto: 1.6, ojo: [0.165, 4.2, 0.74], r: bola(0.05) },
  "abominacion-reino": { pivote: [0, 3.72, 0.3], mira: [0, 4, 0.5], alto: 1.9, ojo: [0.2, 4.02, 0.48], r: bola(0.27) },
  "abominacion-fondo": { pivote: [0, 3.55, 0.08], mira: [0, 4.25, 0.1], alto: 2.5 },
  "abominacion-oasis": { pivote: [0, 3.6, 0.15], mira: [0, 3.95, 0.5], alto: 2.1 },
  ...Object.fromEntries(TITANES.map((t) => [t.id, { pivote: [0, 3.9, 0.15], mira: [0, 4.45, 0.5], alto: t.id === "titan-reino" ? 2.5 : 2 }])),
  "gigante-agua": { pivote: [0, 16.2, 0.4], mira: [0, 17.6, 1.4], alto: 6.6, lado: 0.3, ojo: [0.5, 17.6, 2.12], r: [0.34, 0.22, 0.24] },
  "gigante-sabana": { pivote: [0, 14.6, 1.2], mira: [0, 15.6, 2.8], alto: 8.2, lado: 0.3, ojo: [0.52, 15.72, 3.68], r: [0.46, 0.3, 0.3] },
};

/** A head that turns with its body's own vertices: two shapes, one for each way it turns (in radians), and a third on one side. */
export function cuelloVivo(mesh: THREE.Mesh, r: Rostro): (x: number, y: number, z: number) => void {
  const g = mesh.geometry.clone();
  const p = g.getAttribute("position");
  const P = new THREE.Vector3(...r.pivote);
  const M = new THREE.Vector3(...(r.ojo ? ([0, r.ojo[1], r.ojo[2]] as const) : r.mira));
  const hacia = M.sub(P).normalize().add(new THREE.Vector3(0, 0.5, 0)).normalize();
  const ejes = [new THREE.Vector3(1, 0, 0), Y, new THREE.Vector3(0, 0, 1)];
  const formas = ejes.map(() => new Float32Array(p.count * 3));
  const v = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).sub(P);
    const w = suave(-0.12 * r.alto, 0.22 * r.alto, v.dot(hacia)) * (1 - suave(0.5 * r.alto, 0.9 * r.alto, Math.abs(v.x)));
    if (!w) continue;
    ejes.forEach((e, k) => d.crossVectors(e, v).multiplyScalar(w).toArray(formas[k]!, i * 3));
  }
  g.morphAttributes = { position: formas.map((f) => new THREE.BufferAttribute(f, 3)) };
  g.morphTargetsRelative = true;
  mesh.geometry = g;
  mesh.updateMorphTargets();
  return (x, y, z) => void mesh.morphTargetInfluences!.splice(0, 3, x, y, z);
}

/** The lids of a creature of one piece, on a group that turns with its head: put `root` beside its mesh. */
export function parpadosDe(g: THREE.BufferGeometry, r: Rostro, color?: number): { readonly root: THREE.Group; mueve(x: number, y: number, z: number, k: number): void } {
  const root = new THREE.Group();
  root.position.set(...r.pivote);
  const suyos: Parpado[] = [];
  if (r.ojo && r.r) {
    const tono = new THREE.Color(color ?? 0x808080);
    const p = g.getAttribute("position"), c = g.getAttribute("color");
    if (color === undefined && c) {
      // The colour of what is round its eye.
      const e = new THREE.Vector3(...r.ojo), v = new THREE.Vector3(), q = new THREE.Color();
      let n = 0;
      tono.set(0);
      for (let i = 0; i < p.count; i++) {
        const d = v.fromBufferAttribute(p, i).distanceTo(e) / Math.max(...r.r);
        if (d > 1.6 && d < 3.5) tono.add(q.fromBufferAttribute(c, i)), n++;
      }
      tono.multiplyScalar(1 / Math.max(1, n));
    }
    for (const s of [1, -1]) {
      const l = new Parpado(new THREE.Vector3(s * r.ojo[0], r.ojo[1], r.ojo[2]).sub(root.position), new THREE.Vector3(...r.r), new THREE.Vector3(s * (r.lado === undefined ? 1 : 0), 0.1, r.lado === undefined ? 0.6 : 1), tono);
      suyos.push(l);
      root.add(l.root);
    }
  }
  return {
    root,
    mueve(x, y, z, k) {
      root.rotation.set(x, y, z);
      for (const l of suyos) l.cierra(k);
    },
  };
}

/** A chimera or an abomination. */
export async function bustoCriatura(id: string): Promise<Busto> {
  const r = ROSTROS[id]!;
  const mesh = new THREE.Mesh(await quietoDe(id), materialGuerra());
  const parpados = parpadosDe(mesh.geometry, r);
  const gira = cuelloVivo(mesh, r);
  const root = new THREE.Group().add(mesh, parpados.root);
  return {
    root,
    lado: r.lado ?? 0.55,
    mira: (out) => (root.localToWorld(out.set(...r.mira)), r.alto),
    frame(_t, _dt, _animo, { giro: [x, y, z], parpado }) {
      gira(x, y, z);
      parpados.mueve(x, y, z, parpado);
    },
  };
}
