import * as THREE from "three";
import { Vec3 } from "@core/math/vec3";
import { CUBE_FIGURE, JOINTS, type JointId, type JointSpec } from "@modules/body/domain/skeleton";
import { descargar, montarGlb } from "./descarga";
import { aBrazo, aFigura, type Figura } from "./figura";
import { lookKey } from "@modules/sanctuary-one/data/looks";

/**
 * THE SANCTUARY'S PEOPLE, MODELLED IN BLENDER (Berón 2026-12-18: «¿puedes crear en blender también los personajes
 * humanos?»; docs/design/personajes.md, fase 2). Each one is a glTF built from code from their photo or design sheet
 * (public/modelos/personas/<id>.glb), by tools/blender/persona_realista.py (a realistic body from Blender's Human Base
 * Meshes, its face sculpted and painted towards the person, hair and clothes as their own meshes) or, for those not yet
 * redone, by tools/blender/personajes.py (one smooth body in vertex colours). A model is one or more skinned parts
 * (body, eyes, hair, each garment), each with its own material.
 *
 * The models are rigged on CodeShip's skeleton (body/domain/skeleton.ts `CUBE_FIGURE`: the same 19 joints at the same
 * pivots), and here they are skinned on the CubeFigure's OWN joint groups: whatever moves the figure (gestures, walking,
 * the 48 asanas with their IK, the machines' exercises, the fight) moves the model, untouched.
 *
 * Model space is the figure's: metres, +Y up, facing +Z, the left on +X, feet on y = 0.
 */
export const PERSONAS_MODELADAS = [
  "domenica", "nevaeh", "kushal", "linduarda", "lizmibet", "tote", "sadhguru", "andrea", "goluis", "gohageneis", "irosene",
  "panterilia", "nesvitor", "amykhuz", "karen", "alicita", "ducristin", "josedrilo", "maite", "shalva", "adaguchi", "lale",
  "ivelyna", "malena", "julian", "neo", "gallarle", "luciana", "wendigo",
  "sabanamujer", "sabanahombre", "wendigomujer", "nubeshombre", "nubesmujer", "marhombre", "marmujer", "oasishombre", "oasismujer", "tierrahombre", "tierramujer",
  "navehombre", "navemujer", "islahombre", "islamujer",
] as const;
export type PersonaModelada = (typeof PERSONAS_MODELADAS)[number];

/** Who in looks.ts has a Blender model (Tote's GameObject in Cold Sanctuary is «JefeConstruccion»). */
const ALIAS: Readonly<Record<string, PersonaModelada>> = { jefeconstruccion: "tote" };

/** The model of someone by their name (or its own id), if they have one. */
export function modeloDePersona(nombre: string): PersonaModelada | undefined {
  const deId = PERSONAS_MODELADAS.find((id) => id === nombre);
  if (deId) return deId;
  const k = lookKey(nombre);
  if (!k) return undefined;
  if (k in ALIAS) return ALIAS[k];
  return (PERSONAS_MODELADAS as readonly string[]).includes(k) ? (k as PersonaModelada) : undefined;
}

/** A model's address (public/modelos/personas/), under the site's base. */
export const urlModeloPersona = (id: PersonaModelada): string => `${import.meta.env.BASE_URL}modelos/personas/${id}.glb`;

/** Each joint's place at rest in the figure (feet on y = 0): the models were bound there. */
const REPOSO: Readonly<Record<JointId, THREE.Vector3>> = (() => {
  const out = {} as Record<JointId, THREE.Vector3>;
  for (const j of CUBE_FIGURE.joints) {
    const p = new THREE.Vector3(j.pivot.x, j.pivot.y, j.pivot.z);
    out[j.id] = j.parent ? p.add(out[j.parent]) : p;
  }
  return out;
})();

/** The narrower build of someone drawn on a design sheet, against the figure's and the uniforms' own. */
export interface Talle {
  /** How far from the middle their shoulders are (the figure's: 0.25 m). Their arms hang and turn from there. */
  readonly hombro: number;
  /** How much of a garment's width and depth stays on the trunk and the legs, and on the arms. */
  readonly tronco: number;
  readonly brazo: number;
  /** How far the arms open going down (metres per metre). */
  readonly abre: number;
  /** How much of the head's size stays, about the height CUELLO_Y of the neck. */
  readonly cabeza: number;
}

/** `talle` in tools/blender/persona_realista.py: their own models already come in it, a uniform is taken in to it. */
export const TALLE: Partial<Record<PersonaModelada, Talle>> = {
  // (hombro and brazo carry their `grosor`: 0.148 × 1.14, 0.162 × 1.18 and 0.84 × 1.09, 0.2 × 1.1)
  nevaeh: { hombro: 0.169, tronco: 0.91, brazo: 1.14, abre: 0.05, cabeza: 0.86 },
  kushal: { hombro: 0.191, tronco: 0.91, brazo: 0.916, abre: 0, cabeza: 0.86 },
  domenica: { hombro: 0.22, tronco: 0.99, brazo: 1.1, abre: 0.055, cabeza: 0.86 },
};

const hombroDe = (id?: PersonaModelada): number => (id && TALLE[id]?.hombro) ?? REPOSO.ShoulderLeft.x;

/** The figure's skeleton with this person's shoulders: their hands are solved from there (asanas, exercises). */
export function articulacionesDe(id?: PersonaModelada): readonly JointSpec[] {
  const x = hombroDe(id) - REPOSO.ScapulaLeft.x;
  if (!id || !TALLE[id]) return CUBE_FIGURE.joints;
  return CUBE_FIGURE.joints.map((j) => (j.id === "ShoulderLeft" || j.id === "ShoulderRight" ? { ...j, pivot: new Vec3(Math.sign(j.pivot.x) * x, j.pivot.y, j.pivot.z) } : j));
}

/** Puts the shoulders where this person's model has them, or back where the figure's are. */
export function ponerHombros(articulaciones: Readonly<Record<JointId, THREE.Object3D>>, id?: PersonaModelada): void {
  const x = hombroDe(id) - REPOSO.ScapulaLeft.x;
  articulaciones.ShoulderLeft.position.x = x;
  articulaciones.ShoulderRight.position.x = -x;
}

const BRAZO = /^(Shoulder|Forearm|Hand)/;
/** Where a garment made for everyone has its arms, and the height their opening starts from. */
const BRAZO_X = 0.22;
const BRAZO_Y = 1.42;
const CUELLO_Y = 1.49;
/** From the armpit to the shoulder a garment goes from their figure to their shoulders' own width (`tronco`): there the
 *  arms hang from the game's joints, and a shoulder line lower than the mannequin's is not a narrower one. */
const AXILA_Y = 1.32;
const HOMBRO_Y = 1.4;
const estrechadas = new WeakMap<THREE.BufferGeometry, Map<object, THREE.BufferGeometry>>();

/** Someone with the figure's own shoulders and head: nothing of a garment to take in. */
const SIN_TALLE: Talle = { hombro: BRAZO_X, tronco: 1, brazo: 1, abre: 0, cabeza: 1 };

/**
 * A garment made for everyone, fitted to someone's body (model space, at rest). Made once and shared, like the garment
 * itself. With `figura` (the build it was made on and theirs), its trunk, legs and arms take their real figure height
 * by height (waist, hips, buttocks, bust, the arms' thickness and where they hang); without, they only keep the share
 * of their width and depth that `t` says. `t` is for those drawn with another head and other shoulders (TALLE).
 */
export function estrechar(geo: THREE.BufferGeometry, huesos: readonly JointId[], t: Talle = SIN_TALLE, figura?: { readonly de: Figura; readonly a: Figura }): THREE.BufferGeometry {
  if (t === SIN_TALLE && !figura) return geo;
  const hechas = estrechadas.get(geo) ?? new Map<object, THREE.BufferGeometry>();
  estrechadas.set(geo, hechas);
  const clave = figura?.a ?? t;
  const hecha = hechas.get(clave);
  if (hecha) return hecha;
  const out = geo.clone();
  hechas.set(clave, out);
  const p = out.getAttribute("position");
  const si = out.getAttribute("skinIndex");
  const sw = out.getAttribute("skinWeight");
  const esBrazo = huesos.map((h) => BRAZO.test(h));
  const head = huesos.indexOf("Head");
  for (let v = 0; v < p.count; v++) {
    let b = 0, c = 0;                                                    // the arm's and the head's share
    for (let k = 0; k < 4; k++) {
      const h = si.getComponent(v, k);
      if (esBrazo[h]) b += sw.getComponent(v, k);
      else if (h === head) c += sw.getComponent(v, k);
    }
    const tr = 1 - b - c;
    const x = p.getX(v), y = p.getY(v), z = p.getZ(v);
    const lado = Math.sign(x) || 1;
    let xBrazo = lado * (t.hombro + t.abre * Math.max(BRAZO_Y - y, 0)) + (x - lado * BRAZO_X) * t.brazo;
    let zBrazo = z * t.brazo;
    if (figura && b > 0) [xBrazo, zBrazo] = aBrazo(figura.de, figura.a, x, y, z);
    let xt = x * t.tronco, yt = y, zt = z * t.tronco;
    if (figura && y < HOMBRO_Y) {
      const [xf, yf, zf] = aFigura(figura.de, figura.a, x, y, z);
      const k = Math.min(Math.max((y - AXILA_Y) / (HOMBRO_Y - AXILA_Y), 0), 1);
      xt = xf + (xt - xf) * k;
      yt = yf;
      zt = zf + (zt - zf) * k;
    } else if (figura) yt = aFigura(figura.de, figura.a, x, y, z)[1];
    p.setX(v, xt * tr + x * t.cabeza * c + xBrazo * b);
    p.setY(v, yt * tr + y * b + (y + (y - CUELLO_Y) * (t.cabeza - 1)) * c);
    p.setZ(v, zt * tr + zBrazo * b + z * t.cabeza * c);
  }
  p.needsUpdate = true;
  out.boundingBox = null;
  out.boundingSphere = null;
  return out;
}

export interface Parte {
  readonly nombre: string;
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.Material | THREE.Material[];
  /** The skin's joints, in the order of the geometry's skin indices. */
  readonly huesos: readonly JointId[];
}
export type Cargado = readonly Parte[];

const cargas = new Map<string, Promise<Cargado>>();

/** A rigged glTF on the game's joints (a person, a uniform), fetched once and shared by every figure that wears it. */
export function cargarPartes(url: string): Promise<Cargado> {
  let c = cargas.get(url);
  if (!c) {
    c = descargar(url, async (datos, texturas) => {
      const gltf = await montarGlb(datos, texturas, THREE.LoaderUtils.extractUrlBase(url));
      const partes: Parte[] = [];
      gltf.scene.traverse((o) => {
        const sk = o as THREE.SkinnedMesh;
        if (!sk.isSkinnedMesh) return;
        const huesos = sk.skeleton.bones.map((b) => b.name as JointId);
        for (const h of huesos) if (!(JOINTS as readonly string[]).includes(h)) throw new Error(`${url}: hueso desconocido ${h}`);
        // Each material's `doubleSided` in the glb is kept: cloth, hair and petals are open shells, a skin may not be.
        partes.push({ nombre: sk.name, geometry: sk.geometry, material: sk.material, huesos });
      });
      if (!partes.length) throw new Error(`${url} no trae malla con esqueleto`);
      return partes;
    });
    c.catch(() => cargas.delete(url));
    cargas.set(url, c);
  }
  return c;
}

/**
 * Parts skinned on these joints (a CubeFigure's groups), in a group called `nombre`: each mesh keeps its joints'
 * names in `userData.huesos`. `material` may swap a part's material (by the part). With `persona`, the arms are bound to
 * their own shoulders (ponerHombros).
 */
export function montarPartes(
  nombre: string,
  partes: Cargado,
  articulaciones: Readonly<Record<JointId, THREE.Object3D>>,
  material?: (p: Parte) => THREE.Material | THREE.Material[] | undefined,
  persona?: PersonaModelada,
): THREE.Group {
  const hombro = hombroDe(persona);
  const x = (h: JointId) => (BRAZO.test(h) ? Math.sign(REPOSO[h].x) * hombro : REPOSO[h].x);
  const grupo = new THREE.Group();
  grupo.name = nombre;
  grupo.userData.persona = persona;
  for (const p of partes) {
    // Bones are the figure's own groups; each one's inverse bind is its rest place (the joints rest unrotated).
    const huesos = p.huesos.map((h) => articulaciones[h] as THREE.Bone);
    const inversas = p.huesos.map((h) => new THREE.Matrix4().makeTranslation(-x(h), -REPOSO[h].y, -REPOSO[h].z));
    const mesh = new THREE.SkinnedMesh(p.geometry, material?.(p) ?? p.material);
    mesh.name = `${nombre}-${p.nombre}`;
    mesh.userData.huesos = p.huesos;
    mesh.userData.parte = p.nombre;
    mesh.bind(new THREE.Skeleton(huesos, inversas), new THREE.Matrix4());
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    grupo.add(mesh);
  }
  return grupo;
}

/**
 * The model of `id` skinned on these joints (a CubeFigure's groups): a mesh to add anywhere (it follows the joints
 * wherever it hangs). Resolves undefined where there is no browser (tests) or the model cannot be fetched.
 */
export async function modeloSobre(id: PersonaModelada, articulaciones: Readonly<Record<JointId, THREE.Object3D>>): Promise<THREE.Object3D | undefined> {
  if (typeof window === "undefined" || typeof document === "undefined") return undefined;
  try {
    return montarPartes(`persona-${id}`, await cargarPartes(urlModeloPersona(id)), articulaciones, undefined, id);
  } catch {
    return undefined;
  }
}
