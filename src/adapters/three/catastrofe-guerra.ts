import * as THREE from "three";
import { CAMBIO, CATASTROFES, type Forma } from "@modules/macrocosmos/data/catastrofe";
import { poderDe } from "@modules/poderes/data/poderes";
import { geo, tormenta, type Clase, type Tormenta } from "./catastrofe-tormentas";
import { descomprimir } from "./centro-entrenamiento";
import { descargar, montarGlb } from "./descarga";
import { PoderVista } from "./poder-guardian";

/**
 * THE GUARDIAN THAT IS A NATURAL CATASTROPHE, DRAWN (docs/design/catastrofe-guardian.md): its giant, of five pieces that walk and
 * strike (public/modelos/guerra/gigante-*.glb.gz, tools/blender/gigantes_catastrofe.py), and its storm (catastrofe-tormentas.ts),
 * with its two eyes inside. One changes into the other.
 */
const PARTES = ["cuerpo", "brazo-i", "brazo-d", "pierna-i", "pierna-d"] as const;
type Parte = (typeof PARTES)[number];

interface Aspecto {
  readonly tormenta: Clase;
  readonly ojos: number;
  /** Made of cloud: its giant is shaded smooth, without the facets of stone and ice. */
  readonly liso?: boolean;
}
const ASPECTO: Readonly<Record<(typeof CATASTROFES)[number]["modelo"], Aspecto>> = {
  "gigante-sabana": { tormenta: "polvo", ojos: 0xfff0a0 },
  "gigante-polo": { tormenta: "ventisca", ojos: 0x2fb8ff },
  "gigante-aire": { tormenta: "electrica", ojos: 0xfffbd0, liso: true },
  "gigante-agua": { tormenta: "corrientes", ojos: 0xfff3b0 },
  "gigante-selva": { tormenta: "niebla", ojos: 0x7fae1e },
  "gigante-oasis": { tormenta: "terremoto", ojos: 0xffd98a },
};
const aspectoDe = (id: string): Aspecto => (ASPECTO as Readonly<Record<string, Aspecto>>)[id] ?? ASPECTO["gigante-sabana"];

const cargas = new Map<string, Promise<Readonly<Record<Parte, THREE.Mesh>>>>();
/** Where a giant is downloaded from (who waits for it shows its progress: descarga.ts `Espera`). */
export const urlGigante = (id: string): string => `${import.meta.env.BASE_URL}modelos/guerra/${id}.glb.gz`;
/** The giant's five pieces, each at its joint; fetched once. */
export function piezasGigante(id: string): Promise<Readonly<Record<Parte, THREE.Mesh>>> {
  let c = cargas.get(id);
  if (!c) {
    c = descargar(urlGigante(id), async (datos, texturas) => {
      const { scene } = await montarGlb(await descomprimir(datos), texturas);
      return Object.fromEntries(PARTES.map((p) => {
        const m = scene.getObjectByName(p) as THREE.Mesh | undefined;
        if (!m) throw new Error(`${id}: sin ${p}`);
        return [p, m];
      })) as Record<Parte, THREE.Mesh>;
    });
    c.catch(() => cargas.delete(id));
    cargas.set(id, c);
  }
  return c;
}

const REINTENTA_S = 4;
/** About how tall a giant stands (m). */
const ALTO_GIGANTE = 20;
/** With its normals, so that light rolls over it. */
function suaviza(g: THREE.BufferGeometry): THREE.BufferGeometry {
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

export interface EstadoCatastrofe {
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly forma: Forma;
  /** Seconds left of its change of shape. */
  readonly cambia: number;
  readonly andando: boolean;
  /** Seconds since its last blow. */
  readonly golpe: number;
}

const suave = (k: number): number => k * k * (3 - 2 * k);
const entre = (k: number): number => Math.min(1, Math.max(0, k));

export class CatastrofeVista {
  readonly root = new THREE.Group();
  private readonly gigante = new THREE.Group();
  /** Its storm and its eyes. */
  private readonly tormenta = new THREE.Group();
  private readonly viento: Tormenta;
  /** Its aura and the ghosts of its zone, while it is a giant: as a storm, its power is the storm. */
  private readonly poder: PoderVista;
  private piezas: Partial<Record<Parte, THREE.Mesh>> = {};
  private readonly luz: THREE.Material;
  private t = 0;
  private paso = 0;
  private otraVez = Infinity;
  /** What a giant of cloud wears: the same, shaded smooth. */
  private liso: THREE.MeshLambertMaterial | undefined;

  /** `mat`: what the giant wears (the war's own material, with its fog). */
  constructor(private readonly id: string, private readonly mat: THREE.Material) {
    const a = aspectoDe(id);
    this.root.add(this.gigante, this.tormenta);
    this.gigante.rotation.order = "YXZ";
    this.trae();
    this.poder = new PoderVista({
      poder: poderDe(`catastrofe-${CATASTROFES.find((c) => c.modelo === id)?.escenario}`) ?? poderDe("catastrofe-sabana")!,
      largo: ALTO_GIGANTE, depie: true, ligero: true,
      espina: (out) => (out.forEach((p, i) => p.set(0, ALTO_GIGANTE * (1 - i / (out.length - 1)), 0)), true),
    });
    this.root.add(this.poder.root);
    this.viento = tormenta(a.tormenta);
    this.tormenta.add(this.viento.root);
    // Its eyes, seen through the wind: it is someone.
    const luz = new THREE.MeshBasicMaterial({ color: a.ojos, transparent: true, depthTest: false });
    this.luz = luz;
    const [alto, delante, k] = this.viento.ojos;
    for (const s of [-1, 1]) {
      const ojo = new THREE.Mesh(geo("ojo", () => new THREE.SphereGeometry(1, 10, 6)), luz);
      ojo.position.set(s * 1.7 * k, alto, delante);
      ojo.scale.set(0.95 * k, 0.5 * k, 0.4 * k);
      ojo.rotation.z = s * 0.35;
      ojo.renderOrder = 13;
      this.tormenta.add(ojo);
    }
  }

  /** Whether its giant is here. */
  get listo(): boolean {
    return !!this.piezas.cuerpo;
  }

  /** Where its storm's eyes are: how high, how far to the front, and how big. */
  get ojosEn(): Tormenta["ojos"] {
    return this.viento.ojos;
  }

  /** Without its aura and its rays: for who looks at it from near. */
  sinPoder(): void {
    this.poder.root.removeFromParent();
  }

  /** Fetches its giant; if that fails, again in a while (meanwhile it is seen as a small storm). */
  private trae(): void {
    this.otraVez = Infinity;
    piezasGigante(this.id).then((ps) => {
      if (aspectoDe(this.id).liso) (this.liso = this.mat.clone() as THREE.MeshLambertMaterial).flatShading = false;
      const { liso } = this;
      for (const p of PARTES) {
        const m = new THREE.Mesh(liso ? suaviza(ps[p].geometry) : ps[p].geometry, liso ?? this.mat);
        m.position.copy(ps[p].position);
        this.gigante.add((this.piezas[p] = m));
      }
    }, (err: unknown) => {
      console.warn("guerra:", this.id, err);
      this.otraVez = this.t + REINTENTA_S;
    });
  }

  frame(dt: number, u: EstadoCatastrofe): void {
    this.t += dt;
    if (this.t > this.otraVez) this.trae();
    this.root.position.set(u.x, 0, u.z);
    // How much of a storm it is now: while it changes, on its way from the other shape.
    const k = suave(entre(1 - u.cambia / CAMBIO.duraS));
    const es = Math.max(u.forma === "catastrofe" ? k : 1 - k, this.piezas.cuerpo ? 0 : 0.5);
    this.gigante.visible = es < 0.98;
    this.tormenta.visible = es > 0.02;
    if (this.gigante.visible) this.anda(dt, u, es);
    this.poder.root.rotation.y = u.yaw;
    this.poder.update(this.t, this.piezas.cuerpo ? entre(1 - 1.4 * es) : 0);
    if (this.tormenta.visible) this.sopla(u, es);
  }

  /** The giant: its legs and arms swing against each other, its fists come down together, and it sinks into the ground as it turns to wind. */
  private anda(dt: number, u: EstadoCatastrofe, es: number): void {
    const { piezas: p, gigante: g } = this;
    if (u.andando) this.paso += dt * 5;
    const v = u.andando ? Math.sin(this.paso) : 0;
    // The blow: down in a flash, up again slowly.
    const baja = u.golpe < 0.7 ? 1 - suave(entre(u.golpe / 0.7)) : 0;
    const e = 1 - 0.9 * es;
    g.scale.set(1 + 0.25 * es, e, 1 + 0.25 * es);
    g.rotation.set(0.26 * baja, u.yaw + es * es * 7, 0.035 * v);
    g.position.y = u.andando ? Math.abs(Math.cos(this.paso)) * 0.45 - 0.3 : 0.12 * Math.sin(this.t * 1.4);
    p["pierna-i"]?.rotation.set(0.5 * v, 0, 0);
    p["pierna-d"]?.rotation.set(-0.5 * v, 0, 0);
    const respira = 0.04 * Math.sin(this.t * 1.4);
    p["brazo-i"]?.rotation.set(-0.42 * v + respira - 1.0 * baja, 0, 0.3 * baja);
    p["brazo-d"]?.rotation.set(0.42 * v + respira - 1.0 * baja, 0, -0.3 * baja);
  }

  private sopla(u: EstadoCatastrofe, es: number): void {
    // Each blow, a gust: the whole storm swells.
    const rafaga = u.golpe < 0.6 ? Math.sin(entre(u.golpe / 0.6) * Math.PI) : 0;
    const a = (0.35 + 0.65 * es) * (1 + 0.06 * rafaga);
    this.tormenta.scale.set(a, es * (1 + 0.05 * Math.sin(this.t * 1.9)) + 0.01, a);
    this.tormenta.rotation.y = u.yaw;
    // The storm itself does not turn with it, only its eyes.
    this.viento.root.rotation.y = -u.yaw;
    if (this.viento.columna) {
      // The column leans and sways.
      this.tormenta.rotation.z = 0.05 * Math.sin(this.t * 1.1);
      this.tormenta.rotation.x = (u.andando ? 0.1 : 0) + 0.04 * Math.cos(this.t * 0.9);
    }
    this.viento.sopla(this.t, es, rafaga);
  }

  dispose(): void {
    this.root.removeFromParent();
    this.viento.dispose();
    this.poder.dispose();
    this.luz.dispose();
    this.liso?.dispose();
  }
}
