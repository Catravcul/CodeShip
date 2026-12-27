import * as THREE from "three";
import { descargar, montarGlb } from "./descarga";
import { PISOS_CENTRO } from "@modules/lengai/data/centro-plano";
import { GRUPOS_ESCUELA } from "@modules/lengai/data/escuela-plano";
import { INTERIORES_MATRIZ } from "@modules/lengai/data/matriz-interiores";
import { GRUPOS_MATRIZ } from "@modules/lengai/data/matriz-plano";
import { GRUPOS_CONVIVENCIA } from "@modules/lengai/data/convivencia-plano";
import { GRUPOS_RESIDENCIAS } from "@modules/lengai/data/residencias-plano";
import { GRUPOS_SAB006 } from "@modules/lengai/data/sab006-grupos";
import { CENTRO_EN } from "@modules/lengai/domain/centro-entrenamiento";
import { EDIFICIO_ESCUELA } from "@modules/lengai/domain/escuela";
import { EDIFICIO_MATRIZ } from "@modules/lengai/domain/matriz";
import { EDIFICIO_CONVIVENCIA } from "@modules/lengai/domain/convivencia";
import { EDIFICIO_RESIDENCIAS } from "@modules/lengai/domain/residencias";
import { materialInterior, type SalaPintada } from "./interiores-pintados";

/**
 * THE TRAINING CENTRE on the savanna, its first tree-building, after Berón's original sheet (where it stands and where she
 * walks: modules/lengai/domain/centro-entrenamiento.ts). Built from code by tools/blender/centro_arbol.py and exported as
 * public/modelos/centro-entrenamiento.glb.gz (rebuild: see that script's header): quantized geometry, gzipped, unpacked
 * here by the browser itself. It is 72 m wide, so each deck with its tree picks its own level of detail: the nodes are
 * called «<deck>-cerca», «<deck>-media» and «<deck>-lejos». Two files: first what one sees on arriving (media, lejos),
 * then the close detail (…-cerca.glb.gz), which wears the first one's materials and so brings no textures of its own.
 * Model space: metres, +Y up, its way up towards +Z, the origin on the ground under the central platform.
 */
/** From how far of its deck's middle each level is drawn (m). */
export const NIVELES_CENTRO = [
  ["cerca", 0],
  ["media", 42],
  ["lejos", 150],
] as const;

/** A gzipped file's bytes, unpacked (as they are when the server has already unpacked them). */
export async function descomprimir(datos: ArrayBuffer): Promise<ArrayBuffer> {
  const b = new Uint8Array(datos, 0, 2);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return datos;
  return new Response(new Blob([datos]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

async function cargar(url: string): Promise<THREE.Object3D> {
  return descargar(url, async (datos, texturas) => (await montarGlb(await descomprimir(datos), texturas)).scene);
}

/** A tree-building's model: its file, where it stands, and its level-of-detail groups with their middles (plan metres). */
interface ModeloEdificio {
  readonly nombre: string;
  readonly en: { readonly x: number; readonly z: number; readonly yaw: number };
  readonly grupos: readonly { readonly id: string; readonly bx: number; readonly by: number; readonly z: number }[];
  /** The building whose pictures it wears: it only brings the materials that one lacks. */
  readonly viste?: EdificioArbolArte;
  /** From how far of its groups' middles each level is drawn, if not the centre's (a far larger building). */
  readonly niveles?: readonly (readonly [string, number])[];
  /** Its glass rooms, painted on their shells from outside (interiores-pintados.ts); the real ones are each a scene apart
   * (escena-interior.ts, lengai/domain/salas-interiores.ts). */
  readonly salas?: readonly SalaPintada[];
}

export class EdificioArbolArte {
  readonly root = new THREE.Group();
  /** Resolves when the model is on (or failed: then the clearing stays empty). */
  readonly listo: Promise<void>;
  /** Resolves when its first file is on (or failed): from then on, another building can wear its pictures. */
  readonly primera: Promise<void>;
  private abrir: () => void = () => undefined;
  /** For the live checks: is it on, its close detail too, and how many meshes. */
  cargada = false;
  detalle = false;
  mallas = 0;
  private readonly lods = new Map<string, THREE.LOD>();
  private readonly materiales = new Map<string, THREE.MeshStandardMaterial>();
  private pintado?: THREE.ShaderMaterial;

  constructor(private readonly modelo: ModeloEdificio) {
    this.root.name = modelo.nombre;
    this.root.position.set(modelo.en.x, 0, modelo.en.z);
    this.root.rotation.y = modelo.en.yaw;
    this.primera = new Promise((ok) => (this.abrir = ok));
    this.listo =
      typeof document === "undefined"
        ? Promise.resolve()
        : this.traer().finally(() => this.abrir()).catch((err: unknown) => console.warn(`${modelo.nombre}: no se pudo cargar el modelo`, err));
  }

  private url(que = ""): string {
    return `${import.meta.env.BASE_URL}modelos/${this.modelo.nombre}${que}.glb.gz`;
  }

  /** What has to arrive before it is seen (whoever waits for it asks descarga.ts how they go). */
  get archivos(): readonly string[] {
    return [...(this.modelo.viste?.archivos ?? []), this.url()];
  }

  /** Its close detail's file, that comes after. */
  get archivoDetalle(): string {
    return this.url("-cerca");
  }

  private async traer(): Promise<void> {
    await this.modelo.viste?.primera;
    this.montar(await cargar(this.url()), ["media", "lejos"]);
    this.cargada = true;
    this.abrir();
    this.montar(await cargar(this.url("-cerca")), ["cerca"]);
    this.detalle = true;
  }

  /** Puts its own materials on a file's meshes (one of each, shared), and the painted rooms on the shells. */
  private vestirModelo(modelo: THREE.Object3D): void {
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      this.mallas++;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat.name === "interior" && this.modelo.salas) {
        if (!this.pintado) {
          const mapa = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}modelos/${this.modelo.nombre}-interiores.webp`);
          this.pintado = materialInterior(this.modelo.salas, mapa);
          this.root.updateMatrixWorld(true);
          this.pintado.uniforms.uRaizInv!.value.copy(this.root.matrixWorld).invert();
        }
        m.material = this.pintado;
        return;
      }
      const ya = this.materiales.get(mat.name);
      if (ya) m.material = ya;
      else {
        this.materiales.set(mat.name, mat);
        this.vestir(mat);
      }
      if (!ya && mat.name === "calida") {
        mat.emissiveMap = mat.map;
        mat.emissive.set(0xffb070);
      }
      if (!ya && mat.name === "metal") mat.emissive.set(0x6b5230);
      if (!ya && mat.name.startsWith("ficcion-")) {
        // The room painted inside a dome's glass (its real one is a scene apart): it gives back its own picture, as a
        // lit room seen from outside does.
        mat.emissiveMap = mat.map;
        mat.emissive.set(mat.map ? 0xffffff : 0x000000);
      }
    });
  }

  private montar(modelo: THREE.Object3D, niveles: readonly string[]): void {
    this.vestirModelo(modelo);
    for (const p of this.modelo.grupos) {
      for (const [nombre, desde] of this.modelo.niveles ?? NIVELES_CENTRO) {
        const n = niveles.includes(nombre) ? modelo.getObjectByName(`${p.id}-${nombre}`) : undefined;
        if (!n) continue; // (or a deck drawn with its neighbour)
        let lod = this.lods.get(p.id);
        if (!lod) {
          this.lods.set(p.id, (lod = new THREE.LOD()));
          lod.position.set(p.bx, p.z, -p.by);
          this.root.add(lod);
        }
        const g = new THREE.Group();
        g.position.copy(lod.position).negate();
        g.add(n);
        lod.addLevel(g, desde, 0.06);
      }
    }
  }

  /** Puts on a material the other building's pictures, tiled at this model's own scale (extras.escala). */
  private vestir(mat: THREE.MeshStandardMaterial): void {
    const escala = mat.userData.escala as number | undefined;
    const otro = this.modelo.viste?.materiales.get(mat.name);
    if (!escala || !otro) return;
    const copia = (t: THREE.Texture | null): THREE.Texture | null => {
      if (!t) return null;
      const c = t.clone(); // the same picture on the graphics card, another scale
      c.repeat.set(escala, escala);
      return c;
    };
    mat.map = copia(otro.map);
    mat.normalMap = copia(otro.normalMap);
    mat.alphaTest = otro.alphaTest;
    mat.needsUpdate = true;
  }

  /** The level each group is drawn at now (0 near … 2 far). */
  get niveles(): number[] {
    return [...this.lods.values()].map((l) => l.getCurrentLevel());
  }

  /** The rooms painted on or behind its glass, seen or not: with the real ones on its decks they would hide them. */
  ficcion(si: boolean): void {
    if (this.pintado) this.pintado.visible = si;
    for (const [nombre, m] of this.materiales) if (nombre.startsWith("ficcion-")) m.visible = si;
  }

  /** The lanterns: soft by day, bright when the sun is low or down (its height in degrees). */
  frame(alturaSol: number): void {
    const noche = 1 - Math.min(1, Math.max(0, alturaSol / 14));
    const luz = this.materiales.get("luz");
    if (luz) luz.emissiveIntensity = 0.7 + 1.9 * noche;
    const cian = this.materiales.get("cian");
    if (cian) cian.emissiveIntensity = 0.75 + 1.3 * noche;
    // The wood inside the rooms, lit by them: no real lamps, its own colour given back.
    const calida = this.materiales.get("calida");
    if (calida) calida.emissiveIntensity = 0.16 + 0.12 * noche;
    // And the brass and bronze (telescope, gears), which by night only had the black sky to mirror.
    const metal = this.materiales.get("metal");
    if (metal) metal.emissiveIntensity = 0.16 * noche;
    for (const [nombre, m] of this.materiales) if (nombre.startsWith("ficcion-")) m.emissiveIntensity = 0.45 + 0.55 * noche;
  }
}

export class CentroEntrenamiento extends EdificioArbolArte {
  constructor() {
    super({ nombre: "centro-entrenamiento", en: CENTRO_EN, grupos: PISOS_CENTRO });
  }
}

/** The school (modules/lengai/domain/escuela.ts; tools/blender/centro_intelectual.py), in the centre's pictures. */
export class Escuela extends EdificioArbolArte {
  constructor(centro: CentroEntrenamiento) {
    super({ nombre: "centro-intelectual", en: EDIFICIO_ESCUELA.sitio.en, grupos: GRUPOS_ESCUELA, viste: centro });
  }
}

/**
 * The Matriz Fundacional, the savanna's core (modules/lengai/domain/matriz.ts; tools/blender/matriz_fundacional.py):
 * 260 × 200 × 180 m, so its groups (a deck, a tree) are some 40–60 m across and change level further out. In the
 * centre's pictures.
 */
export const NIVELES_MATRIZ = [
  ["cerca", 0],
  ["media", 110],
  ["lejos", 320],
] as const;
export class MatrizFundacional extends EdificioArbolArte {
  constructor(centro: CentroEntrenamiento) {
    super({ nombre: "matriz-fundacional", en: EDIFICIO_MATRIZ.sitio.en, grupos: GRUPOS_MATRIZ, viste: centro, niveles: NIVELES_MATRIZ, salas: INTERIORES_MATRIZ });
  }
}

/**
 * The Residencias Comunitarias, SAB-004 (modules/lengai/domain/residencias.ts; tools/blender/residencias_comunitarias.py):
 * 154 × 80 × 73 m, its groups (a deck with its domes, a tree) some 35–60 m across. In the centre's pictures.
 */
export const NIVELES_RESIDENCIAS = [
  ["cerca", 0],
  ["media", 95],
  ["lejos", 280],
] as const;
/** The Convivencia and SAB-006 stand twice as large as they are drawn: their groups change level further out. */
export const NIVELES_DOBLES = [
  ["cerca", 0],
  ["media", 110],
  ["lejos", 340],
] as const;
export class Residencias extends EdificioArbolArte {
  constructor(centro: CentroEntrenamiento) {
    super({ nombre: "residencias", en: EDIFICIO_RESIDENCIAS.sitio.en, grupos: GRUPOS_RESIDENCIAS, viste: centro, niveles: NIVELES_RESIDENCIAS });
  }
}

/**
 * The Centro de Convivencia, SAB-005 (modules/lengai/domain/convivencia.ts; tools/blender/centro_convivencia.py): some
 * 170 × 100 × 90 m, its groups (a tree, a level of decks) some 40–80 m across. Only its exterior: its
 * rooms are another scene (tools/blender/convivencia_salas.py). In the centre's pictures.
 */
export class Convivencia extends EdificioArbolArte {
  constructor(centro: CentroEntrenamiento) {
    super({ nombre: "convivencia", en: EDIFICIO_CONVIVENCIA.sitio.en, grupos: GRUPOS_CONVIVENCIA, viste: centro, niveles: NIVELES_DOBLES });
  }
}

/**
 * SAB-002, the variation of the school (Berón 2026-12-24: «se ha creado una variación del edificio de estudio»): the same
 * model and plan, its materials remade, with its own pictures (public/modelos/sab-002/, tools/blender/sab002_juego.py).
 * What stands inside its five closed rooms is not in it: each room is a scene apart (salas-interiores.ts,
 * SALAS_INTERIOR_SAB002). Where it stands: the school's site, until the new savanna places it.
 */
export class Sab002 extends EdificioArbolArte {
  constructor() {
    super({ nombre: "sab-002", en: EDIFICIO_ESCUELA.sitio.en, grupos: GRUPOS_ESCUELA });
  }
}

/**
 * SAB-006, the Centro de Alimentación (Berón 2026-12-25: «pase bucles sin límite hasta crear un modelo fiel al diseño»;
 * tools/blender/sab006.py, docs/edificios-arbol/sab006-revision.md): three apple trees with their decks, the domed
 * greenhouses, the membrane and the solar leaves, the apple of its emblem and the waterfall to its lake. It brings its
 * own pictures. Its eleven rooms are each a scene apart (salas-interiores.ts, SALAS_INTERIOR_SAB006). Where it stands:
 * its own origin, until the new savanna places it.
 */
export class Sab006 extends EdificioArbolArte {
  constructor() {
    super({ nombre: "sab-006", en: { x: 0, z: 0, yaw: 0 }, grupos: GRUPOS_SAB006, niveles: NIVELES_DOBLES });
  }
}
