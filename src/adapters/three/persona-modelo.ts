import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { CUBE_FIGURE, JOINTS, type JointId } from "@modules/body/domain/skeleton";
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
  "ivelyna", "malena", "julian", "neo", "gallarle", "luciana",
] as const;
export type PersonaModelada = (typeof PERSONAS_MODELADAS)[number];

/** Who in looks.ts has a Blender model (Tote's GameObject in Cold Sanctuary is «JefeConstruccion»). */
const ALIAS: Readonly<Record<string, PersonaModelada>> = { jefeconstruccion: "tote" };

/** The model of someone by their name, if they have one. */
export function modeloDePersona(nombre: string): PersonaModelada | undefined {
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
}

/** `talle` in tools/blender/persona_realista.py: their own models already come in it, a uniform is taken in to it. */
export const TALLE: Partial<Record<PersonaModelada, Talle>> = {
  nevaeh: { hombro: 0.136, tronco: 0.74, brazo: 0.84, abre: 0.05 },
  kushal: { hombro: 0.162, tronco: 0.74, brazo: 0.78, abre: 0 },
  domenica: { hombro: 0.2, tronco: 0.86, brazo: 0.82, abre: 0.055 },
};

/** Puts the shoulders where this person's model has them, or back where the figure's are. */
export function ponerHombros(articulaciones: Readonly<Record<JointId, THREE.Object3D>>, id?: PersonaModelada): void {
  const x = ((id && TALLE[id]?.hombro) ?? REPOSO.ShoulderLeft.x) - REPOSO.ScapulaLeft.x;
  articulaciones.ShoulderLeft.position.x = x;
  articulaciones.ShoulderRight.position.x = -x;
}

const BRAZO = /^(Shoulder|Forearm|Hand)/;
/** Where a garment made for everyone has its arms, and the height their opening starts from. */
const BRAZO_X = 0.22;
const BRAZO_Y = 1.42;

/** A garment made for everyone, taken in to someone's build (model space, at rest): a new geometry. */
export function estrechar(geo: THREE.BufferGeometry, huesos: readonly JointId[], t: Talle): THREE.BufferGeometry {
  const out = geo.clone();
  const p = out.getAttribute("position");
  const si = out.getAttribute("skinIndex");
  const sw = out.getAttribute("skinWeight");
  const esBrazo = huesos.map((h) => BRAZO.test(h));
  for (let v = 0; v < p.count; v++) {
    let b = 0;
    for (let k = 0; k < 4; k++) if (esBrazo[si.getComponent(v, k)]) b += sw.getComponent(v, k);
    const x = p.getX(v), y = p.getY(v), z = p.getZ(v);
    const lado = Math.sign(x) || 1;
    const xBrazo = lado * (t.hombro + t.abre * Math.max(BRAZO_Y - y, 0)) + (x - lado * BRAZO_X) * t.brazo;
    p.setX(v, x * t.tronco * (1 - b) + xBrazo * b);
    p.setZ(v, z * (t.tronco * (1 - b) + t.brazo * b));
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
    c = new GLTFLoader().loadAsync(url).then((gltf) => {
      const partes: Parte[] = [];
      gltf.scene.traverse((o) => {
        const sk = o as THREE.SkinnedMesh;
        if (!sk.isSkinnedMesh) return;
        const huesos = sk.skeleton.bones.map((b) => b.name as JointId);
        for (const h of huesos) if (!(JOINTS as readonly string[]).includes(h)) throw new Error(`${url}: hueso desconocido ${h}`);
        // Cloth, hair and petals are open shells: both sides drawn.
        const mats = (Array.isArray(sk.material) ? sk.material : [sk.material]).map((m) => {
          m.side = THREE.DoubleSide;
          return m;
        });
        partes.push({ nombre: sk.name, geometry: sk.geometry, material: mats.length === 1 ? mats[0]! : mats, huesos });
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
  const hombro = (persona && TALLE[persona]?.hombro) ?? REPOSO.ShoulderLeft.x;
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
