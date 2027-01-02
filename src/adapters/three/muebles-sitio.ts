import * as THREE from "three";
import type { SalaEnSitio } from "@modules/lengai/domain/salas-sitio";
import { descomprimir } from "./centro-entrenamiento";
import { descargar, montarGlb } from "./descarga";
import { brillosDe, dispose, soloDesdeDentro, type Brillo } from "./escena-interior";

/**
 * A BUILDING'S ROOMS ON ITS OWN DECKS, the inside «unido» to the outside (lengai/domain/salas-sitio.ts): each room's
 * furniture is fetched as she comes near its deck and drawn while she is; the ones left longest ago go. Child of the
 * building's root, in its model's space (metres, +Y up, z = −plan y).
 */
/** From how far of a room's edge it is fetched, and until how far drawn, m. */
const TRAE = 26;
const DIBUJA = 60;
const EN_MEMORIA = 8;
const A_LA_VEZ = 2;
const REINTENTO = 6;

interface Modelo {
  estado: "cargando" | "listo" | "fallo";
  modelo?: THREE.Object3D;
  brillos: readonly Brillo[];
  visto: number;
  /** One copy per place it stands (the domes that are alike share theirs). */
  readonly puestos: Map<SalaEnSitio, THREE.Object3D>;
}

export class MueblesSitio {
  readonly root = new THREE.Group();
  private readonly modelos = new Map<string, Modelo>();
  private t = 0;

  constructor(private readonly salas: readonly SalaEnSitio[]) {
    this.root.name = "muebles-en-sitio";
  }

  /** `p`: the camera in the building's space. */
  frame(dt: number, p: { readonly x: number; readonly y: number; readonly z: number }, alturaSol: number): void {
    this.t += dt;
    const lejos = (s: SalaEnSitio): number => Math.hypot(Math.max(0, Math.hypot(p.x - s.x, -p.z - s.y) - s.r), (p.y - s.z) * 1.5);
    let cargando = [...this.modelos.values()].filter((m) => m.estado === "cargando").length;
    for (const { s, d } of this.salas.map((s) => ({ s, d: lejos(s) })).sort((a, b) => a.d - b.d)) {
      if (!s.glb) continue;
      const m = this.modelos.get(s.glb);
      if (d < TRAE && (!m || (m.estado === "fallo" && this.t - m.visto > REINTENTO)) && cargando < A_LA_VEZ) {
        cargando++;
        void this.traer(s.glb);
      }
      if (!m?.modelo) continue;
      const cerca = d < DIBUJA;
      if (cerca) m.visto = this.t;
      let g = m.puestos.get(s);
      if (!g && cerca) {
        g = m.puestos.size ? m.modelo.clone() : m.modelo;
        g.position.set(s.x, s.z, -s.y);
        g.rotation.y = s.giro;
        m.puestos.set(s, g);
        this.root.add(g);
      }
      if (g) g.visible = cerca;
    }
    const sobran = [...this.modelos].filter(([, m]) => m.estado === "listo" && m.visto < this.t).sort((a, b) => a[1].visto - b[1].visto);
    for (const [glb, m] of sobran.slice(0, Math.max(0, this.modelos.size - EN_MEMORIA))) {
      for (const g of m.puestos.values()) g.removeFromParent();
      dispose(m.modelo!); // (its copies wear the same)
      this.modelos.delete(glb);
    }
    const k = 1.35 - 0.35 * Math.min(1, Math.max(0, (alturaSol + 4) / 18));
    for (const m of this.modelos.values()) for (const b of m.brillos) b.mat.emissiveIntensity = b.k * k;
  }

  /** Whether a real room is drawn now (its painted one is then in the way). */
  get puestas(): readonly string[] {
    return [...this.modelos.values()].flatMap((m) => [...m.puestos].filter(([, g]) => g.visible).map(([s]) => s.piso));
  }

  /** Whether one is on its way. */
  get cargando(): boolean {
    return [...this.modelos.values()].some((m) => m.estado === "cargando");
  }

  private async traer(glb: string): Promise<void> {
    const m: Modelo = { estado: "cargando", brillos: [], visto: this.t, puestos: new Map() };
    this.modelos.set(glb, m);
    if (typeof document === "undefined") return;
    try {
      const modelo = await descargar(`${import.meta.env.BASE_URL}modelos/${glb}.glb.gz`, async (datos, texturas) => (await montarGlb(await descomprimir(datos), texturas)).scene);
      const campo = modelo.getObjectByName("sabana"); // the savanna painted round a room apart: here is the real one
      campo?.removeFromParent();
      if (campo) campo.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      soloDesdeDentro(modelo);
      m.brillos = brillosDe(modelo).brillos;
      m.modelo = modelo;
      m.estado = "listo";
      m.visto = this.t;
    } catch (err: unknown) {
      console.warn(`${glb}: no se pudo cargar la sala`, err);
      m.estado = "fallo";
      m.visto = this.t;
    }
  }
}
