import * as THREE from "three";
import { type InteriorEdificio, type SalaEnPlano } from "@modules/lengai/domain/interior-edificio";
import type { SalaInterior } from "@modules/lengai/domain/salas-interiores";
import { BalizaPaso } from "./baliza-paso";
import { descomprimir } from "./centro-entrenamiento";
import { descargar, montarGlb } from "./descarga";
import { abrirHuecos } from "./huecos-sala";
import { PasillosInterior } from "./pasillos-interior";
import { urna, vidriera } from "./vidriera";

/**
 * THE INTERIOR SCENE, apart from the exterior (Berón 2026-12-21: «una escena de solo interior con exterior ficticio para que
 * se detalle al máximo sin afectar al rendimiento»). Common to every tree-building, two ways:
 *
 * - `abrirEdificio`: the building's inside whole (lengai/domain/interior-edificio.ts), its rooms in their places joined by
 *   corridors (pasillos-interior.ts), as one walks it in the savanna. Only the room she is in and the next ones are fetched
 *   and drawn (`cerca`, each frame); a room not yet here has its doors shut. One ring of light: the way out.
 * - `abrir`: one room alone, whole, as the buildings' catalogue shows it.
 *
 * In the building whole nothing is seen of the outside (Berón 2026-12-27: «cristales tinteados para no ver el exterior»):
 * round each room, whatever windows or gaps its walls have, a shell of tinted glass (vidriera.ts), and the same at the
 * corridors' sides. The room alone has the savanna painted round it, the plain's ground and the sky of the hour.
 */

/** How bright each glowing material of the rooms is (the Blender kit's emission strength, which glTF does not carry). */
const BRILLO: Readonly<Record<string, number>> = { agualuz: 1.5, nucleo: 1.9, luz: 1.6, cian: 1.3, calidez: 0.8 };
/** How many rooms stay in memory, those just left included: walking back into one, it is there. */
const EN_MEMORIA = 7;
/** Rooms fetched at a time. */
const A_LA_VEZ = 2;
/** After a failed fetch, how long until the next try, s. */
const REINTENTO = 6;

/** A room's model. */
export const urlSala = (s: SalaInterior): string => `${import.meta.env.BASE_URL}modelos/${s.glb}.glb.gz`;

interface Puesta {
  readonly en: SalaEnPlano;
  modelo?: THREE.Object3D;
  brillos: Brillo[];
  mallas: number;
  estado: "cargando" | "lista" | "fallo";
  /** When she last had it near (or it failed), the scene's clock. */
  visto: number;
}
export interface Brillo {
  readonly mat: THREE.MeshStandardMaterial;
  readonly k: number;
}

export class EscenaInterior {
  readonly scene = new THREE.Scene();
  private readonly cielo = new THREE.Color();
  private readonly hemi = new THREE.HemisphereLight(0xfff1dc, 0x8a6c48, 1.5);
  private readonly sol = new THREE.DirectionalLight(0xffe2b4, 1.5);
  private readonly suelo: THREE.Mesh;
  private edificio?: InteriorEdificio;
  private pasillos?: PasillosInterior;
  private readonly puestas = new Map<string, Puesta>();
  /** The tinted glass round the rooms. */
  private readonly cristal = vidriera();
  private baliza?: BalizaPaso;
  /** The catalogue's room. */
  private suelta?: SalaInterior;
  private modelo?: THREE.Object3D;
  private brillos: Brillo[] = [];
  private sueltaLista = false;
  private mallasSuelta = 0;
  private t = 0;
  private pedidas = 0;

  constructor() {
    this.scene.name = "interior";
    this.scene.background = this.cielo;
    this.scene.fog = new THREE.Fog(0xd8ccae, 160, 700);
    this.sol.position.set(-40, 70, 25);
    this.suelo = new THREE.Mesh(new THREE.CircleGeometry(800, 48), new THREE.MeshLambertMaterial({ color: 0xb49a5a }));
    this.suelo.rotation.x = -Math.PI / 2;
    this.suelo.position.y = SUELO; // under the room's floor (at 0) and the backdrop's acacias (at −0,2)
    this.scene.add(this.hemi, this.sol, this.suelo);
  }

  // ── The building whole ──

  /** Puts a building's inside on (the one before goes). Its rooms come as she nears them (`cerca`). */
  abrirEdificio(e: InteriorEdificio): void {
    if (this.edificio === e) return;
    this.vaciar();
    this.edificio = e;
    this.suelo.visible = false;
    this.pasillos = new PasillosInterior(e);
    this.baliza = new BalizaPaso(e.entrada.x, 0, -e.entrada.y, 0.7);
    this.scene.add(this.pasillos.g, this.baliza.g);
  }

  /** She is at (x, y) of the plan: that room and the next ones are fetched and drawn, no other. */
  cerca(x: number, y: number): void {
    const e = this.edificio;
    if (!e) return;
    const cercanas = e.cercanas(x, y);
    let cargando = [...this.puestas.values()].filter((p) => p.estado === "cargando").length;
    for (const s of cercanas) {
      const p = this.puestas.get(s.sala.id);
      if (p && p.estado !== "fallo") p.visto = this.t;
      else if ((!p || this.t - p.visto > REINTENTO) && cargando < A_LA_VEZ) {
        cargando++;
        void this.traer(e, s);
      }
    }
    for (const [id, p] of this.puestas) {
      const puesta = p.estado === "lista" && cercanas.includes(p.en);
      if (p.modelo) p.modelo.visible = puesta;
      this.pasillos!.abrir(id, puesta);
    }
    // The ones left longest ago go, past what is kept.
    const sobran = [...this.puestas].filter(([, p]) => p.estado === "lista" && !cercanas.includes(p.en)).sort((a, b) => a[1].visto - b[1].visto);
    for (const [id, p] of sobran.slice(0, Math.max(0, this.puestas.size - EN_MEMORIA))) {
      if (p.modelo) dispose(p.modelo, new Set([this.cristal]));
      p.modelo?.removeFromParent();
      this.puestas.delete(id);
    }
  }

  private async traer(e: InteriorEdificio, en: SalaEnPlano): Promise<void> {
    const p: Puesta = { en, brillos: [], mallas: 0, estado: "cargando", visto: this.t };
    this.puestas.set(en.sala.id, p);
    if (typeof document === "undefined") return;
    try {
      const m = await traerModelo(en.sala);
      if (this.edificio !== e || this.puestas.get(en.sala.id) !== p) return dispose(m); // she has left meanwhile
      const campo = m.getObjectByName("sabana");
      campo?.removeFromParent();
      if (campo) dispose(campo, materialesDe(m));
      m.add(urna(m, this.cristal, en.fuera + 1, en.huecos));
      abrirHuecos(m, en.huecos, en.fuera + 1);
      soloDesdeDentro(m);
      ({ brillos: p.brillos, mallas: p.mallas } = brillosDe(m));
      m.position.set(en.x, 0, -en.y);
      m.rotation.y = en.giro;
      p.modelo = m;
      m.visible = false; // until `cerca` says so
      this.scene.add(m);
      p.estado = "lista";
    } catch (err: unknown) {
      console.warn(`${en.sala.glb}: no se pudo cargar la sala`, err);
      p.estado = "fallo"; // tried again in a while, if she is still near
      p.visto = this.t;
    }
  }

  /** Whether a room is here, its doors open. */
  abierta = (id: string): boolean => this.puestas.get(id)?.modelo?.visible === true;

  /** Whether every room that should be on by her is. */
  get cargada(): boolean {
    if (!this.edificio) return this.sueltaLista;
    return this.puestas.size > 0 && ![...this.puestas.values()].some((p) => p.estado === "cargando");
  }

  /** Meshes drawn now. */
  get mallas(): number {
    return this.edificio ? [...this.puestas.values()].reduce((n, p) => n + (p.modelo?.visible ? p.mallas : 0), 0) : this.mallasSuelta;
  }

  /** For the live checks: the rooms drawn now. */
  get puestasAhora(): readonly string[] {
    return [...this.puestas].filter(([, p]) => p.modelo?.visible).map(([id]) => id);
  }

  // ── One room alone (the catalogue) ──

  /** Puts a room on (what was before goes). Resolves when its model is on, or failed (then it stays empty). */
  async abrir(s: SalaInterior): Promise<void> {
    if (this.suelta === s) return;
    this.vaciar();
    this.suelta = s;
    const vez = ++this.pedidas; // A, B, then A again: only the last asking puts its model on
    if (typeof document === "undefined") return;
    try {
      const m = await traerModelo(s);
      if (this.pedidas !== vez) return dispose(m); // another room was asked for meanwhile
      ({ brillos: this.brillos, mallas: this.mallasSuelta } = brillosDe(m));
      this.modelo = m;
      this.scene.add(m);
      this.sueltaLista = true;
    } catch (err: unknown) {
      console.warn(`${s.glb}: no se pudo cargar la sala`, err);
      if (this.pedidas === vez) this.suelta = undefined; // the next «Entrar» tries again
    }
  }

  /** Empties the scene: she is outside. */
  vaciar(): void {
    this.pedidas++;
    for (const p of this.puestas.values()) if (p.modelo) quitar(p.modelo, new Set([this.cristal]));
    this.puestas.clear();
    if (this.modelo) quitar(this.modelo);
    this.pasillos?.quitar();
    this.baliza?.quitar();
    this.edificio = this.modelo = this.pasillos = this.baliza = this.suelta = undefined;
    this.brillos = [];
    this.sueltaLista = false;
    this.mallasSuelta = 0;
    this.suelo.visible = true;
  }

  /** The hour's light through the glass (the sun's height in degrees): the sky, and the glow brighter by night. */
  frame(alturaSol: number, dt = 1 / 60): void {
    const dia = Math.min(1, Math.max(0, (alturaSol + 4) / 18));
    // (the building whole is shut: past its glass, only its own dusk)
    if (this.edificio) this.cielo.setRGB(0.03, 0.09, 0.09);
    else this.cielo.setRGB(0.05 + 0.68 * dia, 0.08 + 0.75 * dia, 0.16 + 0.74 * dia);
    this.hemi.intensity = 0.55 + 1.0 * dia;
    this.sol.intensity = 0.15 + 1.4 * dia;
    const k = 1.35 - 0.35 * dia;
    for (const b of this.brillos) b.mat.emissiveIntensity = b.k * k;
    for (const p of this.puestas.values()) for (const b of p.brillos) b.mat.emissiveIntensity = b.k * k;
    this.cristal.color.setScalar(0.35 + 0.65 * dia);
    this.pasillos?.frame(dia);
    this.t += dt;
    this.baliza?.frame(this.t);
  }
}
/** The plain's height with no building on, m. */
const SUELO = -0.45;

const traerModelo = (s: SalaInterior): Promise<THREE.Object3D> => descargar(urlSala(s), async (datos, texturas) => (await montarGlb(await descomprimir(datos), texturas)).scene);

/** The night painted behind some rooms' windows is only for whoever is inside: from the gallery one sees in through them. */
export function soloDesdeDentro(m: THREE.Object3D): void {
  m.traverse((o) => {
    const mat = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (mat && !Array.isArray(mat) && (mat.name === "noche" || mat.name === "ventanan")) mat.side = THREE.FrontSide;
  });
}

export function brillosDe(m: THREE.Object3D): { brillos: Brillo[]; mallas: number } {
  const brillos = new Map<THREE.Material, Brillo>();
  let mallas = 0;
  m.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mallas++;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    const k = BRILLO[mat.name];
    if (k) brillos.set(mat, { mat, k });
  });
  return { brillos: [...brillos.values()], mallas };
}

function materialesDe(o: THREE.Object3D): ReadonlySet<THREE.Material> {
  const s = new Set<THREE.Material>();
  o.traverse((n) => {
    if ((n as THREE.Mesh).isMesh) for (const m of [(n as THREE.Mesh).material].flat()) s.add(m);
  });
  return s;
}

function quitar(o: THREE.Object3D, menos?: ReadonlySet<THREE.Material>): void {
  o.removeFromParent();
  dispose(o, menos);
}

/** Frees it (but the materials another part of its file still wears). */
export function dispose(o: THREE.Object3D, menos?: ReadonlySet<THREE.Material>): void {
  o.traverse((n) => {
    const m = n as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      if (menos?.has(mat)) continue;
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
      mat.dispose();
    }
  });
}
