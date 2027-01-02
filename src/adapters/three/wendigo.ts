import * as THREE from "three";
import { WENDIGO, faseWendigo } from "@modules/sanctuary-one/data/wendigo";
import { ZANCADA_S, dondeWendigo, pasoWendigo, type EstadoWendigo } from "@modules/sanctuary-one/domain/wendigo";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { descargar, montarGlb } from "./descarga";
import type { PatronBestia } from "./uniforme-bestia";

/**
 * THE WENDIGO, the glacier's guardian (modules/sanctuary-one/data/wendigo.ts), sculpted after Berón's picture: a deer's
 * skull (cranium, long muzzle with bared teeth, dark sockets with a cold glint) crowned by wide many-tined antlers; a
 * shaggy black mane over the neck and shoulders; a hunched, emaciated trunk, the ribs and sinews showing through
 * reddish-grey skin; arms longer than its legs with knobbly elbows (a spur), long hands of four hooked fingers; bent
 * digitigrade legs with clawed feet; a ragged olive loincloth; and the tail he asked for, long and thin with a tuft.
 *
 * Built in metres of a 4,6 m creature, then the anaconda's guardian scale (s1-anaconda.ts): 3,6 km tall. Its bones are
 * groups, so it walks (hunched, arms swinging low), flies (the magnate grimorio: body leaning forward, arms back, legs
 * and tail trailing) and breathes. Drawn past the fog, like every guardian.
 *
 * This is his FREED form (Berón 2026-12-26, with its sheet: «la forma liberada es más poderosa y solo la usa cuando es
 * necesario»). What the code draws here is only what is seen while his sculpted body comes (`vestir`): a beast of old
 * bone over black sinew, plates and blades of bone, long claws, a tail of vertebrae to the ground and torn black cloth,
 * blue fire in its sockets (public/modelos/wendigo-liberado.glb, from tools/blender/wendigo_liberado.py).
 */
const tau = Math.PI * 2;

/**
 * One body on these bones: its sculpted pieces and how it holds itself. His, and the woman's (Berón 2026-12-27: «a la
 * mujer dale también una forma liberada parecida al hombre»): the same beast of bone, upright and slimmer, with her
 * sheet's antlers and hair and no tail (tools/blender/wendigo_liberada.py stands it the same way).
 */
export interface CuerpoWendigo {
  /** Its sculpted pieces: public/modelos/<modelo>.glb. */
  readonly modelo: string;
  /** Whose uniforms it wears (the base body they were made on: uniforme-bestia.ts). */
  readonly base: "hombre" | "mujer";
  /** How far its trunk bends forward, walking (rad). */
  readonly encorva: number;
  /** The neck's turn and the head's on it (rad): with the trunk's, where it looks. */
  readonly cuello: number;
  readonly cabeza: number;
  /** Its arms at rest (rad): the shoulder's turn forward (−) and how far it opens to its side, and the elbow's bend. */
  readonly hombro: number;
  readonly abre: number;
  readonly codo: number;
  /** How far each leg opens to its side (rad). */
  readonly cadera: number;
  /** Its legs, standing (rad): the hip's turn, the knee's and the ankle's; and the pelvis over the ground with them (the code's metres): its feet on it. */
  readonly piernas: { readonly cadera: number; readonly rodilla: number; readonly tobillo: number };
  readonly pelvisY: number;
  readonly cola: boolean;
  /** How tall the sculpted body stands in the code's metres, antlers and all: scaled to the creature's 4,6 m. */
  readonly altoEsculpido: number;
  /** Its wings, if it has them (pieces `ala0`, the arm, and `ala1`, the hand): how far each opens on its side, and its hand on it, standing (rad). */
  readonly alas?: { readonly abre: number; readonly mano: number };
  /** What glows in it (default: the Polo's blue). */
  readonly brillo?: number;
}
/** His: nearly on all fours, as his sheet. */
export const CUERPO_EL: CuerpoWendigo = { modelo: "wendigo-liberado", base: "hombre", encorva: 0.85, cuello: -0.4, cabeza: -0.25, hombro: -0.55, abre: 0.18, codo: -0.5, cadera: 0.1, piernas: { cadera: -0.25, rodilla: 0.75, tobillo: -0.95 }, pelvisY: 2.0, cola: true, altoEsculpido: 3.7 };
/**
 * Hers: his figure (Berón 2026-12-27: «a la mujer se la debe arreglar para que tenga una figura más parecida a la del
 * hombre en modo liberada»; until then she stood upright, without a tail), with her own pieces.
 */
export const CUERPO_ELLA: CuerpoWendigo = { ...CUERPO_EL, modelo: "wendigo-liberada", base: "mujer", altoEsculpido: 3.75 };
/**
 * The savannah's two (Berón 2026-12-27: «los de la sabana también hace falta que tengan una forma liberada más animal»):
 * beasts of bark, roots and embers with his figure, each with its own pieces (tools/blender/wendigo_sabana.py), and
 * embers where the pole's have blue fire.
 */
const BRASA = 0xffa040;
export const CUERPO_SABANA_EL: CuerpoWendigo = { ...CUERPO_EL, modelo: "wendigo-sabana-liberado", altoEsculpido: 4.05, brillo: BRASA };
export const CUERPO_SABANA_ELLA: CuerpoWendigo = { ...CUERPO_EL, modelo: "wendigo-sabana-liberada", base: "mujer", altoEsculpido: 3.94, brillo: BRASA };
/** The clouds' (tools/blender/nubes_liberados.py; Berón 2026-12-27): bent like the Polo's man, with wings and a bird's legs. */
export const CUERPO_NUBES_EL: CuerpoWendigo = { ...CUERPO_EL, modelo: "nubes-liberado", pelvisY: 1.975, altoEsculpido: 3.89, alas: { abre: 0.1, mano: 0.06 }, brillo: 0x7ff0e0 };
export const CUERPO_NUBES_ELLA: CuerpoWendigo = { ...CUERPO_NUBES_EL, modelo: "nubes-liberada", base: "mujer", altoEsculpido: 3.81, alas: { abre: 0.22, mano: 0.16 } };
/** The sea floor's (tools/blender/mar_liberados.py; Berón 2026-12-27): bent like the Polo's man, with a shark's skull, webbed feet and fins of bare bone. */
export const CUERPO_MAR_EL: CuerpoWendigo = { ...CUERPO_EL, modelo: "mar-liberado", pelvisY: 1.975, altoEsculpido: 3.69, alas: { abre: 0.1, mano: 0.06 }, brillo: 0x5dffa0 };
/** (Hers are no fins but the lost net that hangs from her shoulders.) */
export const CUERPO_MAR_ELLA: CuerpoWendigo = { ...CUERPO_MAR_EL, modelo: "mar-liberada", base: "mujer", altoEsculpido: 3.63, alas: { abre: 0.04, mano: 0.02 } };
/** The underground oasis's (tools/blender/oasis_liberados.py; Berón 2026-12-28): bent like the Polo's man; the leaves of its colossals hang (his) or rise (hers) where the others have wings. */
export const CUERPO_OASIS_EL: CuerpoWendigo = { ...CUERPO_EL, modelo: "oasis-liberado", pelvisY: 1.975, altoEsculpido: 3.69, alas: { abre: 0.06, mano: 0.04 }, brillo: 0x3fd0ff };
export const CUERPO_OASIS_ELLA: CuerpoWendigo = { ...CUERPO_OASIS_EL, modelo: "oasis-liberada", base: "mujer", altoEsculpido: 4.09, brillo: 0xff8a2a };
/** The Earth sanctuary's (tools/blender/tierra_liberados.py; provisional and ours): the oasis's two in bark and moss, with the skulls of the tyrannosaur (his) and the triceratops (hers). */
export const CUERPO_TIERRA_EL: CuerpoWendigo = { ...CUERPO_OASIS_EL, modelo: "tierra-liberado", altoEsculpido: 3.69, brillo: 0xa0f060 };
export const CUERPO_TIERRA_ELLA: CuerpoWendigo = { ...CUERPO_OASIS_EL, modelo: "tierra-liberada", base: "mujer", altoEsculpido: 4.09, brillo: 0xffd050 };
/** The water ship's (tools/blender/nave_liberados.py; provisional and ours): the oasis's two in kelp and nacre, with the skulls of the dolphin (his) and the coelacanth (hers). */
export const CUERPO_NAVE_EL: CuerpoWendigo = { ...CUERPO_OASIS_EL, modelo: "nave-liberado", altoEsculpido: 3.7, brillo: 0x40f0ea };
export const CUERPO_NAVE_ELLA: CuerpoWendigo = { ...CUERPO_OASIS_ELLA, modelo: "nave-liberada", altoEsculpido: 4.09, brillo: 0x9470ff };
/** The island's (tools/blender/isla_liberados.py; provisional and ours): those in prickly pear and lava, with the skulls of the giant tortoise (his) and the marine iguana (hers). */
export const CUERPO_ISLA_EL: CuerpoWendigo = { ...CUERPO_OASIS_EL, modelo: "isla-liberado", altoEsculpido: 3.65, brillo: 0xffcc38 };
export const CUERPO_ISLA_ELLA: CuerpoWendigo = { ...CUERPO_OASIS_ELLA, modelo: "isla-liberada", altoEsculpido: 4.09, brillo: 0xff6624 };
/** Where each wing hangs from the trunk, and its wrist from there (the same numbers as nubes_liberados.py `ENGANCHE` and `MUN`). */
const ALA = { raiz: [0.15, 0.98, -0.2], muneca: [0.56, 0.58, -0.08] } as const;
/** The beast of each final boss whose freed form is one (jefes/data/jefes.ts, by its id). */
export const BESTIAS: Readonly<Record<string, CuerpoWendigo>> = {
  wendigo: CUERPO_EL, "wendigo-mujer": CUERPO_ELLA, "sabana-hombre": CUERPO_SABANA_EL, "sabana-mujer": CUERPO_SABANA_ELLA,
  "nubes-hombre": CUERPO_NUBES_EL, "nubes-mujer": CUERPO_NUBES_ELLA,
  "mar-hombre": CUERPO_MAR_EL, "mar-mujer": CUERPO_MAR_ELLA,
  "oasis-hombre": CUERPO_OASIS_EL, "oasis-mujer": CUERPO_OASIS_ELLA,
  "earth-medium-hombre": CUERPO_TIERRA_EL, "earth-medium-mujer": CUERPO_TIERRA_ELLA,
  "nave-hombre": CUERPO_NAVE_EL, "nave-mujer": CUERPO_NAVE_ELLA,
  "isla-hombre": CUERPO_ISLA_EL, "isla-mujer": CUERPO_ISLA_ELLA,
};
/** The tail of his sheet: how many vertebrae and how long each, the root's turn from straight down (far enough back to
 * clear his heels as he strides, with the tail's own sway), how many then arch down (`cae` each) to run near the
 * ground, how much each of the last ones curls up, and how far the root lifts when he kneels (his body comes down
 * 12 % of his height then). (tools/blender/wendigo_liberado.py stands it the same way.) */
const COLA = { vertebras: 18, largo: 0.2, raiz: 1.0, rectas: 10, cae: -0.05, rizo: 0.3, arrodillado: 0.3 } as const;

/** The sculpted pieces by their bone's name, fetched once: what glows (`<bone>_brillo`) with its own light, and all of
 * it past the fog like the rest of him. */
const piezas = new Map<string, Promise<ReadonlyMap<string, THREE.Object3D>>>();
/** Where a body's sculpted pieces are downloaded from (who waits for them shows their progress: descarga.ts `Espera`). */
export const urlLiberado = (modelo: string): string => `${import.meta.env.BASE_URL}modelos/${modelo}.glb`;

function piezasLiberado(modelo: string, color = 0x8fd0ff): Promise<ReadonlyMap<string, THREE.Object3D>> {
  const ya = piezas.get(modelo);
  if (ya) return ya;
  const url = urlLiberado(modelo);
  const p = descargar(url, async (datos, texturas) => {
    const gltf = await montarGlb(datos, texturas);
    const brillo = new THREE.MeshBasicMaterial({ color, fog: false });
    const m = new Map<string, THREE.Object3D>();
    gltf.scene.traverse((o) => {
      const malla = o as THREE.Mesh;
      if (!malla.isMesh) return;
      if (o.name.endsWith("_brillo")) malla.material = brillo;
      else (malla.material as THREE.MeshStandardMaterial).fog = false;
      m.set(o.name, o);
    });
    return m;
  });
  piezas.set(modelo, p);
  p.catch(() => piezas.delete(modelo));
  return p;
}

function mat(color: number, o: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, fog: false, ...o });
}

/** A tapered limb from its joint downward (−y), length l, radii r0 → r1. */
function hueso(l: number, r0: number, r1: number, m: THREE.Material, lados = 10): THREE.Mesh {
  const g = new THREE.CylinderGeometry(r1, r0, l, lados, 4);
  // Gaunt: knobbly ends, a thin shaft.
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / l + 0.5;
    const k = 1 - 0.25 * Math.sin(Math.PI * y);
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  g.translate(0, -l / 2, 0);
  g.computeVertexNormals();
  return new THREE.Mesh(g, m);
}

function tubo(puntos: THREE.Vector3[], r: number, m: THREE.Material, rFin = r * 0.3): THREE.Mesh {
  const curva = new THREE.CatmullRomCurve3(puntos);
  const g = new THREE.TubeGeometry(curva, 16, r, 6, false);
  // Taper toward the tip.
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = 17;
  for (let i = 0; i < p.count; i++) {
    const seg = Math.floor(i / 7) / (n - 1);
    const c = curva.getPointAt(Math.min(1, seg));
    const k = 1 - seg * (1 - rFin / r);
    p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, m);
}

export class Wendigo {
  readonly root = new THREE.Group();
  private readonly cuerpo = new THREE.Group();
  private readonly pelvis = new THREE.Group();
  private readonly torso = new THREE.Group();
  private readonly cuello = new THREE.Group();
  private readonly cabeza = new THREE.Group();
  private readonly mandibula = new THREE.Group();
  private readonly brazos: { hombro: THREE.Group; codo: THREE.Group; mano: THREE.Group; dedos: THREE.Group[] }[] = [];
  private readonly piernas: { cadera: THREE.Group; rodilla: THREE.Group; tobillo: THREE.Group }[] = [];
  private readonly cola: THREE.Group[] = [];
  private readonly alas: { brazo: THREE.Group; mano: THREE.Group }[] = [];
  private t = 0;
  /** Where it is now (its feet), for the scene. */
  readonly pos = new THREE.Vector3();
  /** R9: its guard (domain/wendigo.ts): its guard's clock and whether it walks its round, goes to receive or waits. */
  private guardia: EstadoWendigo = { t: 0, modo: "ronda" };
  /** How much it is up in the air (0 walking … 1 flying) and how far down on one knee, reaching (0 … 1). */
  private vuelo = 0;
  private recoge = 0;
  /** Its stride's phase (rad): it walks only while its guard moves. */
  private paso = 0;
  /**
   * Standing in its place (a final boss in a scene, jefes-escena.ts): neither its round nor its flight, both feet
   * planted; the scene puts `root` where it stands.
   */
  quieta = false;
  /** On foot always: it never takes off on its round (in a war it goes where its orders say). */
  enTierra = false;

  constructor(
    /** The anaconda's guardian scale (×). */
    private readonly escala: number,
    /** Where it holds out its hand when it waits for a newborn (the globe's foot, on the sea). */
    private readonly mano = { x: 0, z: 0 },
    /** Where its guard takes it at its clock (default: the glacier's ring; the polo gives its own, outside the ventisca). */
    private readonly ruta: (t: number) => { x: number; z: number; rumbo: number } = dondeWendigo,
    /** The hero (Berón 21:03, 3 m): how high it flies (m) and one stride's time (s); default, the giant guardian's. */
    private readonly paso_: { readonly vueloM: number; readonly zancadaS: number } = { vueloM: WENDIGO.vueloM.value, zancadaS: ZANCADA_S },
    /** Whose body it is. */
    private readonly cuerpo_: CuerpoWendigo = CUERPO_EL,
  ) {
    this.root.name = "wendigo";
    const piel = mat(0x5b4444, { roughness: 0.75 });
    const pielOsc = mat(0x2e2626, { roughness: 0.85 });
    const tendon = mat(0x7a3a36, { roughness: 0.6 });
    const hueso_ = mat(0xe4dccd, { roughness: 0.55 });
    const asta = mat(0x3b2e22, { roughness: 0.7 });
    const pelo = mat(0x181515, { roughness: 1, flatShading: true });
    const tela = mat(0x46432a, { roughness: 1, side: THREE.DoubleSide, flatShading: true });
    const garra = mat(0x1a1612, { roughness: 0.4 });
    const ojo = new THREE.MeshBasicMaterial({ color: 0x9fe6ff, fog: false });

    this.root.add(this.cuerpo);
    this.cuerpo.add(this.pelvis);
    this.pelvis.position.y = cuerpo_.pelvisY;

    // --- Pelvis, loincloth ---
    const cadera = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), piel);
    cadera.scale.set(1.25, 0.8, 0.8);
    this.pelvis.add(cadera);
    for (let i = 0; i < 11; i++) {
      // Ragged strips hanging from the hips, longer in front (the picture's cloth).
      const a = (i / 11) * tau;
      const largo = 0.45 + 0.35 * Math.max(0, Math.cos(a)) + 0.12 * Math.sin(i * 7.3);
      const g = new THREE.PlaneGeometry(0.16, largo, 1, 3);
      const p = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k++) if (p.getY(k) < -largo / 2 + 0.01) p.setX(k, p.getX(k) + (k % 2 ? 0.05 : -0.04));
      g.translate(0, -largo / 2, 0);
      const tira = new THREE.Mesh(g, tela);
      tira.position.set(Math.sin(a) * 0.29, 0.05, Math.cos(a) * 0.22);
      tira.rotation.y = a;
      tira.rotation.x = 0.12;
      this.pelvis.add(tira);
    }

    // --- Spine and trunk: hunched forward, ribs showing ---
    this.pelvis.add(this.torso);
    this.torso.rotation.x = cuerpo_.encorva;
    const vientre = hueso(0.5, 0.17, 0.2, piel, 12);
    vientre.rotation.x = Math.PI;
    this.torso.add(vientre);
    const pecho = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), piel);
    pecho.scale.set(1.15, 1.35, 0.85);
    pecho.position.y = 0.72;
    this.torso.add(pecho);
    for (let i = 0; i < 7; i++) {
      // The ribs: thin arcs over the chest, each a little narrower.
      const r = 0.31 - i * 0.012;
      const costilla = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 5, 18, Math.PI * 1.15), tendon);
      costilla.rotation.set(Math.PI / 2 + 0.25, 0, -Math.PI * 0.075 + Math.PI / 2);
      costilla.position.set(0, 0.42 + i * 0.075, 0.03);
      costilla.scale.set(1.15, 0.85, 1);
      this.torso.add(costilla);
    }
    // The shoulder blades and the spine's knobs along its back.
    for (let i = 0; i < 9; i++) {
      const v = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), hueso_);
      v.position.set(0, 0.05 + i * 0.12, -0.2 - 0.06 * Math.sin((i / 8) * Math.PI));
      this.torso.add(v);
    }
    // The mane: black shaggy fur over the neck and shoulders (thin cones, merged).
    const conos: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 140; i++) {
      const a = (i * 2.399) % tau;
      const h = 0.75 + ((i * 0.618) % 1) * 0.55;
      const c = new THREE.ConeGeometry(0.035, 0.32 + ((i * 0.37) % 1) * 0.3, 4);
      c.rotateX(-Math.PI / 2 - 0.6);
      c.rotateY(a);
      c.translate(Math.sin(a) * 0.3, h, Math.cos(a) * 0.2 - 0.05);
      conos.push(c);
    }
    const crin = new THREE.Mesh(mergeAll(conos), pelo);
    this.torso.add(crin);

    // --- Neck, skull, antlers ---
    this.torso.add(this.cuello);
    this.cuello.position.set(0, 1.08, 0.08);
    this.cuello.rotation.x = -0.25;
    const pescuezo = hueso(0.3, 0.09, 0.11, pielOsc);
    pescuezo.rotation.x = Math.PI - 0.4;
    this.cuello.add(pescuezo);
    this.cuello.add(this.cabeza);
    this.cabeza.position.set(0, 0.28, 0.12);
    this.cabeza.rotation.x = cuerpo_.cabeza;
    const craneo = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), hueso_);
    craneo.scale.set(1, 0.9, 1.1);
    this.cabeza.add(craneo);
    // The long muzzle, narrowing to the nose (a deer's), with the nasal hollow.
    const hocico = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.11, 0.36, 10), hueso_);
    hocico.rotation.x = Math.PI / 2 + 0.35;
    hocico.position.set(0, -0.07, 0.24);
    this.cabeza.add(hocico);
    const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), pielOsc);
    nariz.position.set(0, -0.12, 0.42);
    this.cabeza.add(nariz);
    for (const s of [-1, 1]) {
      // Sunken black sockets with a pale glint, and the cheekbones.
      const cuenca = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), pielOsc);
      cuenca.position.set(s * 0.085, 0.01, 0.1);
      const brillo = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), ojo);
      brillo.position.set(s * 0.09, 0.01, 0.135);
      const pomulo = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), hueso_);
      pomulo.position.set(s * 0.11, -0.06, 0.08);
      this.cabeza.add(cuenca, brillo, pomulo);
      // The antlers: a long beam sweeping out and up, six tines along it.
      const base = new THREE.Vector3(s * 0.08, 0.11, -0.02);
      const viga = [base, new THREE.Vector3(s * 0.35, 0.3, -0.1), new THREE.Vector3(s * 0.7, 0.42, -0.05), new THREE.Vector3(s * 1.05, 0.62, 0.05), new THREE.Vector3(s * 1.25, 0.9, 0.12)];
      this.cabeza.add(tubo(viga, 0.035, asta, 0.012));
      const curva = new THREE.CatmullRomCurve3(viga);
      for (let k = 0; k < 6; k++) {
        const u = 0.18 + k * 0.14;
        const p0 = curva.getPointAt(u);
        const largo = 0.22 + 0.12 * Math.sin(k * 1.3 + 1);
        const p1 = p0.clone().add(new THREE.Vector3(s * 0.04, largo * 0.7, k % 2 ? 0.08 : -0.06));
        const p2 = p0.clone().add(new THREE.Vector3(s * 0.1, largo, k % 2 ? 0.14 : -0.1));
        this.cabeza.add(tubo([p0, p1, p2], 0.022, asta, 0.006));
      }
      // The small brow tine forward, over the eye.
      const b0 = curva.getPointAt(0.06);
      this.cabeza.add(tubo([b0, b0.clone().add(new THREE.Vector3(s * 0.04, 0.05, 0.12)), b0.clone().add(new THREE.Vector3(s * 0.03, 0.12, 0.2))], 0.018, asta, 0.005));
    }
    // The upper teeth and the open jaw with its teeth (bared, as in the picture).
    const dientes = (g: THREE.Group, y: number, abajo: boolean) => {
      for (let i = 0; i < 10; i++) {
        const s = i % 2 ? 1 : -1;
        const k = Math.floor(i / 2);
        const d = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.06 + (k === 4 ? 0.03 : 0), 5), hueso_);
        d.rotation.x = abajo ? 0 : Math.PI;
        d.position.set(s * (0.035 + 0.008 * (4 - k)), y, 0.18 + k * 0.045);
        g.add(d);
      }
    };
    dientes(this.cabeza, -0.13, false);
    this.cabeza.add(this.mandibula);
    this.mandibula.position.set(0, -0.12, 0.05);
    this.mandibula.rotation.x = 0.35;
    const quijada = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.34), hueso_);
    quijada.position.set(0, -0.03, 0.17);
    this.mandibula.add(quijada);
    dientes(this.mandibula, 0.0, true);
    const lengua = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.2), tendon);
    lengua.position.set(0, 0.0, 0.15);
    this.mandibula.add(lengua);
    // Strands of the mane down the face's sides.
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.25, 4), pelo);
      c.rotation.x = Math.PI;
      c.position.set(s * (0.13 + i * 0.01), -0.12 - i * 0.02, -0.02 + i * 0.03);
      this.cabeza.add(c);
    }

    // --- Arms: longer than the legs, spurs at the elbows, hands of four hooked fingers ---
    for (const s of [-1, 1]) {
      const hombro = new THREE.Group();
      hombro.position.set(s * 0.34, 0.95, 0);
      this.torso.add(hombro);
      const deltoide = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), piel);
      hombro.add(deltoide);
      hombro.add(hueso(0.82, 0.075, 0.05, piel));
      const codo = new THREE.Group();
      codo.position.y = -0.82;
      hombro.add(codo);
      const espolon = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 5), garra);
      espolon.rotation.x = -Math.PI / 2 - 0.4;
      espolon.position.set(0, 0, -0.06);
      codo.add(espolon, new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), pielOsc));
      codo.add(hueso(0.86, 0.05, 0.04, piel));
      // Sinews along the forearm.
      const tend = hueso(0.8, 0.012, 0.01, tendon, 5);
      tend.position.set(s * 0.03, 0, 0.03);
      codo.add(tend);
      const mano = new THREE.Group();
      mano.position.y = -0.86;
      codo.add(mano);
      const palma = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.05), pielOsc);
      palma.position.y = -0.08;
      mano.add(palma);
      const dedos: THREE.Group[] = [];
      for (let k = 0; k < 4; k++) {
        const d = new THREE.Group();
        d.position.set((k - 1.5) * 0.046, -0.17, 0);
        d.rotation.z = (k - 1.5) * 0.16;
        d.add(hueso(0.22, 0.016, 0.012, pielOsc, 6));
        const d2 = new THREE.Group();
        d2.position.y = -0.22;
        d2.rotation.x = 0.5;
        d2.add(hueso(0.16, 0.012, 0.009, pielOsc, 6));
        const g = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.09, 5), garra);
        g.rotation.x = Math.PI + 0.6;
        g.position.set(0, -0.19, 0.02);
        d2.add(g);
        d.add(d2);
        mano.add(d);
        dedos.push(d);
      }
      // The thumb, lower and apart.
      const pulgar = hueso(0.15, 0.015, 0.01, pielOsc, 6);
      pulgar.position.set(-s * 0.06, -0.06, 0.03);
      pulgar.rotation.z = -s * 0.7;
      mano.add(pulgar);
      this.brazos.push({ hombro, codo, mano, dedos });
    }

    // --- Legs: digitigrade (thigh, shin, the long foot bone, toes with claws) ---
    for (const s of [-1, 1]) {
      const cad = new THREE.Group();
      cad.position.set(s * 0.26, -0.05, 0);
      cad.rotation.z = s * cuerpo_.cadera; // (a wide stance, as his sheet)
      this.pelvis.add(cad);
      cad.add(hueso(0.78, 0.1, 0.06, pielOsc));
      const rodilla = new THREE.Group();
      rodilla.position.y = -0.78;
      cad.add(rodilla);
      rodilla.add(new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), pielOsc));
      rodilla.add(hueso(0.78, 0.06, 0.045, pielOsc));
      const tobillo = new THREE.Group();
      tobillo.position.y = -0.78;
      rodilla.add(tobillo);
      tobillo.add(hueso(0.48, 0.045, 0.035, pielOsc));
      for (let k = 0; k < 3; k++) {
        const dedo = hueso(0.2, 0.025, 0.015, pielOsc, 6);
        dedo.position.set((k - 1) * 0.04, -0.46, 0.02);
        dedo.rotation.x = -Math.PI / 2 + 0.25;
        dedo.rotation.z = (k - 1) * 0.2;
        tobillo.add(dedo);
        const g = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.1, 5), garra);
        g.rotation.x = Math.PI / 2 + 0.6;
        g.position.set((k - 1) * 0.06, -0.5, 0.22);
        tobillo.add(g);
      }
      this.piernas.push({ cadera: cad, rodilla, tobillo });
    }

    // --- The tail Berón asked for: long and thin from the base of the spine, its tip a black tuft ---
    let padre: THREE.Object3D = this.pelvis;
    for (let i = 0; i < (cuerpo_.cola ? COLA.vertebras : 0); i++) {
      const seg = new THREE.Group();
      seg.position.set(0, i ? -COLA.largo : 0.02, i ? 0 : -0.2);
      if (!i) seg.rotation.x = COLA.raiz;
      seg.add(hueso(COLA.largo, 0.06 - i * 0.0028, 0.056 - i * 0.0028, piel, 8));
      padre.add(seg);
      this.cola.push(seg);
      padre = seg;
    }
    const mechon: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 24; i++) {
      const c = new THREE.ConeGeometry(0.03, 0.3, 4);
      c.translate(0, -0.15, 0);
      c.rotateX(((i % 5) - 2) * 0.18);
      c.rotateZ((Math.floor(i / 5) - 2) * 0.18);
      mechon.push(c);
    }
    if (cuerpo_.cola) {
      const borla = new THREE.Mesh(mergeAll(mechon), pelo);
      borla.position.y = -COLA.largo;
      padre.add(borla);
    }

    // --- The wings of those that have them: the arm from the trunk, the hand from its wrist ---
    for (const s of cuerpo_.alas ? [-1, 1] : []) {
      const brazo = new THREE.Group();
      brazo.position.set(s * ALA.raiz[0], ALA.raiz[1], ALA.raiz[2]);
      this.torso.add(brazo);
      const mano = new THREE.Group();
      mano.position.set(s * ALA.muneca[0], ALA.muneca[1], ALA.muneca[2]);
      brazo.add(mano);
      this.alas.push({ brazo, mano });
    }

    this.root.scale.setScalar(escala);
    this.root.traverse((n) => {
      n.frustumCulled = false;
    });
    // What the code drew stands as tall as the creature too, so it does not grow when its sculpted body comes.
    this.root.updateMatrixWorld(true);
    const dibujado = new THREE.Box3().setFromObject(this.cuerpo).max.y / escala;
    if (dibujado > 0) this.cuerpo.scale.setScalar(WENDIGO.altoM.value / dibujado);
    this.listo = this.vestir();
  }

  /** Done once its sculpted body is on its bones, or once it is known not to come. */
  readonly listo: Promise<void>;
  /** Whether its sculpted body came. */
  get vestido(): boolean {
    return this.vestido_;
  }
  private vestido_ = false;

  /**
   * Its sculpted body (the freed form of Berón's sheet, 2026-12-26; tools/blender/wendigo_liberado.py): once the pieces
   * are here, each one takes the place of what the code drew on its bone, and the bones go on as they were. If they do
   * not come, it stays as the code drew it.
   */
  private async vestir(): Promise<void> {
    let P: ReadonlyMap<string, THREE.Object3D>;
    try {
      P = await piezasLiberado(this.cuerpo_.modelo, this.cuerpo_.brillo);
    } catch {
      return;
    }
    const viejas: THREE.Mesh[] = [];
    this.cuerpo.traverse((n) => {
      if ((n as THREE.Mesh).isMesh) viejas.push(n as THREE.Mesh);
    });
    for (const m of viejas) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    const pon = (g: THREE.Object3D, nombre: string, espejo = false, k = 1): void => {
      for (const n of [nombre, `${nombre}_brillo`]) {
        const o = P.get(n);
        if (!o) continue;
        const c = o.clone();
        c.position.set(0, 0, 0);
        c.scale.set(espejo ? -k : k, k, k);
        c.traverse((q) => (q.frustumCulled = false));
        g.add(c);
      }
    };
    pon(this.pelvis, "pelvis");
    pon(this.torso, "torso");
    pon(this.cuello, "cuello");
    pon(this.cabeza, "cabeza");
    pon(this.mandibula, "mandibula");
    // (The pieces are his left's; the first of each pair is his right.)
    this.brazos.forEach((b, i) => {
      pon(b.hombro, "brazo", !i);
      pon(b.codo, "antebrazo", !i);
      pon(b.mano, "mano", !i);
      for (const d of b.dedos) {
        pon(d, "dedo");
        const punta = d.children.find((q) => (q as THREE.Group).isGroup);
        if (punta) pon(punta, "una");
      }
    });
    this.piernas.forEach((p, i) => {
      pon(p.cadera, "muslo", !i);
      pon(p.rodilla, "pierna", !i);
      pon(p.tobillo, "pie", !i);
    });
    this.alas.forEach((a, i) => {
      pon(a.brazo, "ala0", !i);
      pon(a.mano, "ala1", !i);
    });
    const n = this.cola.length;
    this.cola.forEach((c, i) => pon(c, `cola${Math.min(2, Math.floor((i * 3) / n))}`, false, COLA.largo / 0.17));
    const fin = this.cola[n - 1];
    if (fin) {
      const g = new THREE.Group();
      g.position.y = -COLA.largo;
      fin.add(g);
      pon(g, "cola-punta");
    }
    this.cuerpo.scale.setScalar(WENDIGO.altoM.value / this.cuerpo_.altoEsculpido);
    this.vestido_ = true;
  }

  /**
   * Its bones as a garment needs them (uniforme-bestia.ts): which one stands for each of a person's joints, and where
   * its body is along it, measured on its sculpted pieces. The first of each pair is its right.
   */
  private patron(tramoDe: typeof import("./uniforme-bestia").tramoDe): PatronBestia {
    const tronco = tramoDe(this.torso, this.cuello.position.y, 0, true);
    const p: Partial<Record<string, ReturnType<typeof tramoDe>>> = {
      // (the crotch hangs below the hips' joints as a person's does)
      Hips: tramoDe(this.pelvis, this.torso.position.y, (this.piernas[0]?.cadera.position.y ?? 0) - 0.3, true),
      Back: tronco, Chest: tronco, Neck: tronco, ScapulaLeft: tronco, ScapulaRight: tronco,
    };
    this.brazos.forEach((b, i) => {
      const lado = i ? "Left" : "Right";
      p[`Shoulder${lado}`] = tramoDe(b.hombro, 0, b.codo.position.y);
      p[`Forearm${lado}`] = tramoDe(b.codo, 0, b.mano.position.y);
    });
    this.piernas.forEach((q, i) => {
      const lado = i ? "Left" : "Right";
      p[`Thigh${lado}`] = tramoDe(q.cadera, 0, q.rodilla.position.y);
      p[`Shin${lado}`] = tramoDe(q.rodilla, 0, q.tobillo.position.y);
    });
    return p as PatronBestia;
  }

  private uniforme?: THREE.Object3D;
  private pedido = 0;
  /**
   * Puts a work uniform on its sculpted body, or takes it off (undefined): the same garment a person wears, fitted to
   * its bones (uniforme-bestia.ts). Its head, hands, feet and tail stay bare. Fetched only when it is asked for.
   */
  async viste(id: UniformeId | undefined): Promise<void> {
    const turno = ++this.pedido;
    await this.listo;
    let nuevo: THREE.Object3D | undefined;
    if (id && this.vestido_) {
      const { tramoDe, uniformeSobreBestia } = await import("./uniforme-bestia");
      nuevo = await uniformeSobreBestia(id, this.cuerpo_.base, this.patron(tramoDe));
    }
    if (turno !== this.pedido) return;                                   // (another one was asked for meanwhile)
    this.uniforme?.removeFromParent();
    this.uniforme = nuevo;
    if (nuevo) this.cuerpo.add(nuevo);
  }

  /** R9: its guard's clock while it walks its ring (the pigs follow it); undefined while it waits for a newborn (they wait). */
  get enGuardia(): number | undefined {
    return this.guardia.modo === "espera" ? undefined : this.guardia.t;
  }
  /** R9: on its way to receive a newborn pig, or waiting for it, kneeling with its hand under the sphere. */
  get recibe(): "va" | "espera" | undefined {
    return this.guardia.modo === "ronda" ? undefined : this.guardia.modo;
  }
  get modo(): EstadoWendigo["modo"] {
    return this.guardia.modo;
  }
  /** Whether it is flying now (the magnate grimorio). */
  get volando(): boolean {
    return this.vuelo > 0.5;
  }
  /** Its head (world m). */
  get cabezaEn(): THREE.Vector3 {
    this.root.updateMatrixWorld(true);
    return this.cabeza.getWorldPosition(new THREE.Vector3());
  }

  /**
   * Each frame: its guard (domain/wendigo.ts `pasoWendigo`: on its ring at its pace; when a pig is about to be born,
   * `parto`, on to `tRecibe`, its place nearest the globe, and still there till the newborn is in the sea), and its body:
   * walking hunched, flying with the grimorio now and then (never while it receives), or down on one knee, facing the
   * globe, one long arm held out under the sphere.
   */
  /** How far off the ground it is: 0 walking … 1 at its flying height. */
  get enVuelo(): number {
    return this.vuelo;
  }

  frame(dt: number, parto = false, tRecibe = 0): void {
    this.t += dt;
    const t = this.t;
    const antes = this.guardia.t;
    const quieta = this.quieta;
    const cu = this.cuerpo_;
    if (!quieta) this.guardia = pasoWendigo(this.guardia, dt, parto, tRecibe);
    const anda = this.guardia.t - antes;
    const { fase, k } = faseWendigo(t);
    const alto = WENDIGO.altoM.value * this.escala;
    const quiere = quieta || this.enTierra || this.guardia.modo !== "ronda" ? 0 : fase === "anda" ? 0 : fase === "despega" ? k : fase === "baja" ? 1 - k : 1;
    this.vuelo += Math.max(-dt / 12, Math.min(dt / 12, quiere - this.vuelo));
    this.recoge += Math.max(-dt / 6, Math.min(dt / 6, (this.guardia.modo === "espera" ? 1 : 0) - this.recoge));
    const vuelo = this.vuelo;
    const rec = this.recoge;
    const h = vuelo * (this.paso_.vueloM + alto * 0.3) - rec * alto * 0.12;
    if (!quieta) {
      const d = this.ruta(this.guardia.t);
      this.pos.set(d.x, h, d.z);
      this.root.position.copy(this.pos);
      // Facing along its way (anticlockwise); receiving, it turns to the globe.
      const aMano = Math.atan2(this.mano.x - d.x, this.mano.z - d.z);
      let dy = aMano - d.rumbo;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      this.root.rotation.y = d.rumbo + dy * rec;
    }
    if (anda > 0) this.paso += (anda / this.paso_.zancadaS) * tau;
    const paso = this.paso;
    const respira = Math.sin(t * 0.6) * 0.02;
    // Walking: hunched, arms hanging low and swinging; flying: leaning into the flight, arms back, legs trailing.
    this.torso.rotation.x = cu.encorva + vuelo * 0.35 + respira + rec * 0.2;
    this.cuerpo.rotation.x = vuelo * 0.5;
    this.cuello.rotation.x = cu.cuello - vuelo * 0.45 - rec * 0.2;
    this.cabeza.rotation.y = Math.sin(t * 0.23) * 0.25 * (1 - rec);
    this.mandibula.rotation.x = 0.3 + 0.08 * Math.sin(t * 1.3);
    this.pelvis.position.y = cu.pelvisY - (quieta ? 0 : (1 - vuelo) * 0.05 * Math.abs(Math.sin(paso)));
    this.brazos.forEach((b, i) => {
      const s = i ? 1 : -1;
      const swing = quieta ? 0.06 * Math.sin(t * 0.6 + i) : Math.sin(paso + (i ? 0 : Math.PI)) * 0.45;
      const mueve = (1 - vuelo) * (1 - rec);
      // Receiving: its right arm out and down towards the sea under the sphere, the hand open; the left on its knee.
      const tiende = i ? rec : 0;
      b.hombro.rotation.x = mueve * (cu.hombro + swing) + vuelo * 1.4 + tiende * -1.25 + (i ? 0 : rec * -0.3);
      b.hombro.rotation.z = s * (cu.abre + vuelo * 0.3);
      b.codo.rotation.x = mueve * (cu.codo - 0.2 * Math.max(0, swing)) + vuelo * -0.2 + tiende * 0.15 + (i ? 0 : rec * -0.9);
      b.mano.rotation.x = -0.3 + tiende * 0.6;
      b.dedos.forEach((q, j) => (q.rotation.x = (0.4 + 0.15 * Math.sin(t * 0.9 + j)) * (1 - tiende * 0.8)));
    });
    this.piernas.forEach((p, i) => {
      const fase_ = paso + (i ? Math.PI : 0);
      // (standing: both legs the same, as at the stride's middle)
      const swing = quieta ? 0 : Math.sin(fase_);
      const dobla = quieta ? 0 : Math.max(0, -Math.cos(fase_));
      const mueve = (1 - vuelo) * (1 - rec);
      // Kneeling: the left knee down, the right foot planted ahead.
      const rodilla = i ? 0 : 1;
      p.cadera.rotation.x = mueve * (cu.piernas.cadera - swing * 0.4) + vuelo * 0.5 + rec * (rodilla ? 0.2 : -1.1);
      p.rodilla.rotation.x = mueve * (cu.piernas.rodilla + dobla * 0.5) + vuelo * 0.4 + rec * (rodilla ? 1.6 : 1.2);
      p.tobillo.rotation.x = mueve * (cu.piernas.tobillo - swing * 0.2) + vuelo * -0.2 + rec * (rodilla ? -0.4 : -0.6);
    });
    this.alas.forEach((a, i) => {
      // Half folded, upright however far the trunk bends, and never quite still; flying, open and beating.
      const s = i ? 1 : -1;
      const bate = Math.sin(t * 3.2);
      a.brazo.rotation.x = -this.torso.rotation.x;
      a.brazo.rotation.z = s * ((cu.alas?.abre ?? 0) + 0.05 * Math.sin(t * 0.9) + vuelo * (0.5 + 0.35 * bate));
      a.mano.rotation.z = s * ((cu.alas?.mano ?? 0) + 0.06 * Math.sin(t * 0.9 - 0.7) + vuelo * (0.4 + 0.3 * Math.sin(t * 3.2 - 0.8)));
    });
    this.cola.forEach((c, i) => {
      // Down and back to near the ground, its end curled up (his sheet); flying, it trails behind.
      if (i === 0) c.rotation.x = COLA.raiz + vuelo * 0.6 + rec * COLA.arrodillado;
      else c.rotation.x = (i < COLA.rectas ? COLA.cae : COLA.rizo * (1 - vuelo * 0.7)) + 0.05 * Math.sin(t * 0.8 - i * 0.5);
      c.rotation.z = Math.sin(t * (0.7 + vuelo * 0.8) - i * 0.45) * (0.08 + i * 0.012);
    });
  }
}

function mergeAll(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  // Non-indexed concatenation (cones of the same kind).
  const parts = gs.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0;
  for (const g of parts) n += (g.attributes.position as THREE.BufferAttribute).count;
  const pos = new Float32Array(n * 3);
  let o = 0;
  for (const g of parts) {
    const a = g.attributes.position as THREE.BufferAttribute;
    pos.set(a.array as Float32Array, o);
    o += a.count * 3;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}
