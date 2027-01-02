import * as THREE from "three";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import type { BaseCuerpo } from "@modules/personajes/data/piezas";
import { carasDe, type Receta } from "@modules/personajes/domain/receta";
import { GENTE_ALTO, POSES_AGUA, POSES_GENTE, mallas, type PoseAgua, type PoseGente } from "./guerra-modelos";
import { CubeFigure, P } from "./interior/figure";
import { tapaPelo, tinteTono } from "./personaje";

/**
 * THE PEOPLE OF A WAR, LIGHT (docs/design/macrocosmos.md §7.4; Berón 2027-01-02: «los humanos random se estaban mostrando muy
 * diferentes de los humanos del santuario»): the same heads, hair and uniforms the whole ones are made of (personaje.ts),
 * thinned by tools/guerra/gente.mjs. A body for each uniform and base, shared by everyone who wears it, with its bare skin
 * in each one's tone; and a head for each face of a sanctuary, laid on it in any pose. Two calls for each, however many they are.
 */
export type Pose = PoseGente | PoseAgua;
const TODAS: readonly Pose[] = [...POSES_GENTE, ...POSES_AGUA];

const POSE: Readonly<Record<Pose, (f: CubeFigure) => void>> = {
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
/** Puts a figure in one of the field's poses; «abierta»: arms and legs apart, to thin it without webs of skin. */
export function posa(f: CubeFigure, p: Pose | "abierta"): void {
  if (p === "abierta") f.poseAngles(P({ shoulderZ: [1.1, -1.1], hip: [-0.35, 0.35] }));
  else POSE[p](f);
  for (let i = 0; i < 60; i++) f.update(0.1, 12);
  f.root.updateMatrixWorld(true);
}

/** Someone with their hair, as tall as the game's figure stands (m): what the light bodies, made in metres, are scaled by. */
const CON_PELO_M = 1.85;
/** How tall the one of the creator's middle height is (personaje.ts): each face has its own. */
const MEDIA_M = 1.71;

let cabezas: ReadonlyMap<Pose, THREE.Matrix4> | undefined;
/** Where the head goes in each pose, from where it is standing: a head is one shape for all of them. */
function cabezaEn(pose: Pose): THREE.Matrix4 {
  if (!cabezas) {
    const f = new CubeFigure();
    const de = (p: Pose) => (posa(f, p), f.articulaciones.Head.matrixWorld.clone());
    const quieta = de("quieto").invert();
    cabezas = new Map(TODAS.map((p) => [p, de(p).multiply(quieta)]));
  }
  return cabezas.get(pose)!;
}

export const archivoCuerpo = (ropa: UniformeId, base: BaseCuerpo): string => `gente-${ropa}-${base}`;
export const archivoCaras = (santuario: string): string => `gente-caras-${santuario}`;
/** A head's mesh in its sanctuary's file: with its hair, or without it under a uniform that covers it. */
export const mallaCara = (i: number, sinPelo: boolean): string => `cara-${i}${sinPelo ? "-gorro" : ""}`;
/** The name of each mesh drawn from far up: a third of the corners. */
export const DE_LEJOS = "-lejos";
/** From this height of the camera up (m), the far ones; also with more people than that in sight, until they are fewer than that. */
const LEJOS_M = 70;
const MUCHOS = { desde: 150, hasta: 110 } as const;

interface Forma { readonly cerca: THREE.BufferGeometry; readonly lejos: THREE.BufferGeometry }
/** What draws one shape many times (guerra-vista.ts `Tanda`). */
export interface TandaGente { readonly mesh: THREE.InstancedMesh; readonly n: number; ponM(m: THREE.Matrix4, color?: THREE.Color): void; acaba(): void }

const _u = new THREE.Matrix4();
const _c = new THREE.Matrix4();
const _v = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const Y = new THREE.Vector3(0, 1, 0);

/** Makes a material lay each instance's colour only where the corner's alpha says: the bare skin. */
export function pielPorInstancia<M extends THREE.Material>(m: M): M {
  const antes = m.onBeforeCompile;
  const clave = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    antes.call(m, s, r);
    s.vertexShader = s.vertexShader.replace("#include <color_vertex>", `#include <color_vertex>
      #if defined( USE_COLOR_ALPHA ) && defined( USE_INSTANCING_COLOR )
        vColor = vec4(color.rgb * mix(vec3(1.0), instanceColor.rgb, color.a), 1.0);
      #endif`);
  };
  m.customProgramCacheKey = () => `${clave}|piel`;
  return m;
}

export class GenteLigera {
  private readonly tandas = new Map<string, { readonly t: TandaGente; readonly f: Forma }>();
  private readonly pedidos = new Map<string, "viene" | "esta" | "no">();
  private readonly caras = new Map<string, readonly { readonly r: Receta; readonly tono: THREE.Color }[]>();
  private lejos = false;
  /** How many go in this frame. */
  private van = 0;

  constructor(private readonly nueva: (g: THREE.BufferGeometry, piel: boolean) => TandaGente) {}

  /** Before each frame: how high the camera is (m). */
  empieza(altoCamara: number): void {
    const lejos = altoCamara > LEJOS_M || this.van > (this.lejos ? MUCHOS.hasta : MUCHOS.desde);
    this.van = 0;
    if (lejos === this.lejos) return;
    this.lejos = lejos;
    for (const { t, f } of this.tandas.values()) t.mesh.geometry = lejos ? f.lejos : f.cerca;
  }

  /** Asks for a uniform, for both bases; resolves when it is there, or cannot be. */
  async trae(ropa: UniformeId): Promise<void> {
    await Promise.all((["mujer", "hombre"] as const).map((b) => this.pide(archivoCuerpo(ropa, b), true)));
  }
  async traeCaras(santuario: string): Promise<void> {
    await this.pide(archivoCaras(santuario), false);
  }

  private async pide(archivo: string, piel: boolean): Promise<void> {
    if (this.pedidos.has(archivo)) return;
    this.pedidos.set(archivo, "viene");
    try {
      const ms = await mallas(archivo);
      for (const [k, cerca] of ms) if (!k.endsWith(DE_LEJOS)) {
        const f = { cerca, lejos: ms.get(k + DE_LEJOS) ?? cerca };
        this.tandas.set(`${archivo}|${k}`, { f, t: this.nueva(this.lejos ? f.lejos : f.cerca, piel) });
      }
      this.pedidos.set(archivo, "esta");
    } catch (err) {
      this.pedidos.set(archivo, "no");
      console.warn("guerra:", archivo, err);
    }
  }

  /**
   * Someone of the sanctuary's people in `ropa` (until it comes, in `mientras`), `k` times their size. False: their pieces
   * are not here yet.
   */
  pon(u: { readonly id: number; readonly santuario: string }, ropa: UniformeId, mientras: UniformeId, pose: Pose, x: number, y: number, z: number, yaw: number, k: number): boolean {
    let caras = this.caras.get(u.santuario);
    if (!caras) this.caras.set(u.santuario, (caras = carasDe(u.santuario).map((r) => ({ r, tono: tinteTono(r.tono) }))));
    const i = u.id % caras.length;
    const { r, tono } = caras[i]!;
    void this.traeCaras(u.santuario);
    for (const q of ropa === mientras ? [ropa] : [ropa, mientras]) {
      const archivo = archivoCuerpo(q, r.base);
      if (!this.pedidos.has(archivo)) void this.pide(archivo, true);
      const cuerpo = this.tandas.get(`${archivo}|${pose}`);
      const cara = this.tandas.get(`${archivoCaras(u.santuario)}|${mallaCara(i, tapaPelo(q))}`);
      if (!cuerpo || !cara) continue;
      _u.compose(_v.set(x, y, z), _q.setFromAxisAngle(Y, yaw), _s.setScalar((GENTE_ALTO / CON_PELO_M) * (r.alturaM / MEDIA_M) * k));
      this.van++;
      cuerpo.t.ponM(_u, tono);
      cara.t.ponM(_c.multiplyMatrices(_u, cabezaEn(pose)));
      return true;
    }
    return false;
  }

  acaba(): void {
    for (const { t } of this.tandas.values()) t.acaba();
  }
}
