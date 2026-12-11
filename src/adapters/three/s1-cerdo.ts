import * as THREE from "three";
import { CERDO, GALLINA, GALLINA_L } from "@modules/fauna/data/morfologia/cerdo";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import type { Accion } from "@modules/fauna/data/morfologia/conductas";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { cerdoAt, RECIEN_NACIDO_M, SACO } from "@modules/sanctuary-one/domain/cerdo";
import { CORRAL, DORMIDERO, GALLINA_M, GALLINAS } from "@modules/sanctuary-one/data/bosque-cerdo";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { WATER_Y } from "@modules/sanctuary-one/data/site";
import { FiguraMorfologica } from "./morfologia";

/**
 * THE GIANT PIG IN SANCTUARY 1 (T63, D67, D80, D85, D93; docs/design/cerdo-gigante.md): its embryo in the amniotic sac
 * hanging in the water globe (domain/cerdo.ts: the morphology library's pig, at the anaconda's scale, curled and pale,
 * growing day by day; born, it swims down the nozzle to the sea), the pigs in their giant form swimming the sea (where
 * and when: sanctuary-one.ts with domain/cerdo-miembro.ts; their human form is a person of the jornada), and the land
 * island's hens: foraging on the tundra by day, asleep huddled on the ground by the birches at night.
 */
/** Figures farther than this from the camera keep their last pose (m). */
const LEJOS = 900;
/** Seconds its giant form takes to grow from small when it changes (the masters' too: s1-maestros.ts). */
const CAMBIO_S = 1.5;

const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });

/** A pig's giant form now: where it swims, its heading, its length, what it does; `visible` false in its human form. */
export interface GiganteAhora {
  readonly visible: boolean;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly largo: number;
  readonly accion: Accion;
}

export class CerdoVivos {
  readonly g = new THREE.Group();
  private readonly embrion = new FiguraMorfologica(CERDO);
  private readonly piel: Record<string, THREE.MeshStandardMaterial> = {};
  private readonly saco: THREE.Mesh;
  private readonly blasto: THREE.Mesh;
  private readonly gigantes = new Map<number, { fig: FiguraMorfologica; cambio: number; visto: boolean }>();
  private readonly gallinas: { fig: FiguraMorfologica; at: THREE.Vector3; yaw: number }[] = [];
  private readonly cam = new THREE.Vector3();
  private readonly caja = new THREE.Box3();
  private readonly tmp = new THREE.Vector3();

  constructor(parent: THREE.Object3D) {
    this.g.name = "cerdo-gigante";
    parent.add(this.g);
    // D80: the embryo in its sac, hanging in the water globe's middle (where the octopus egg hung, GLOBE.huevo). A faint
    // glow of its own, so its stages are seen in the globe's dark water from its edge.
    this.saco = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ color: 0xe8d8d0, emissive: 0x5a3a36, transparent: true, opacity: 0.32, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide }));
    this.saco.scale.set(SACO.ancho / 2, SACO.ancho / 2.4, SACO.largo / 2);
    this.saco.position.set(GLOBE.huevo.x, GLOBE.huevo.y, GLOBE.huevo.z);
    this.blasto = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat(0xf0c8c0, { transparent: true, opacity: 0.8 }));
    this.blasto.position.copy(this.saco.position);
    for (const k of Object.keys(CERDO.paleta)) this.piel[k] = this.embrion.materialPropio(k, { transparent: true });
    this.g.add(this.saco, this.blasto, this.embrion.root);
    for (let i = 0; i < GALLINAS; i++) {
      const fig = new FiguraMorfologica(GALLINA, { escala: GALLINA_M / GALLINA_L });
      const at = new THREE.Vector3(CORRAL.x + Math.cos(i) * CORRAL.r * 0.5, 0, CORRAL.z + Math.sin(i) * CORRAL.r * 0.5);
      this.g.add(fig.root);
      this.gallinas.push({ fig, at, yaw: 0 });
    }
  }

  /** The embryo and newborn's figure (the camera of its birth's cinematic follows it). */
  get embrionFig(): THREE.Object3D {
    return this.embrion.root;
  }
  /** A pig's giant figure (for the tests and the hooks), if it has one. */
  gigante(n: number): FiguraMorfologica | undefined {
    return this.gigantes.get(n)?.fig;
  }
  /** Where the hens are (world m). */
  get gallinasEn(): readonly THREE.Vector3[] {
    return this.gallinas.map((q) => q.at);
  }

  /** Each frame: the embryo (gestation clock `k`), the pigs' giant forms (`vivos`, by number), the hens. */
  update(dt: number, t: number, k: number, vivos: ReadonlyMap<number, GiganteAhora>, hour: number, camera: THREE.Camera): void {
    camera.getWorldPosition(this.cam);
    const cerca = (p: THREE.Vector3) => p.distanceTo(this.cam) < LEJOS;
    this.embrionEn(k, t);
    for (const [n, v] of this.gigantes) if (!vivos.has(n)) (v.fig.dispose(), this.gigantes.delete(n));
    for (const [n, a] of vivos) {
      let v = this.gigantes.get(n);
      if (!v) {
        const fig = new FiguraMorfologica(CERDO);
        fig.root.name = `cerdo-gigante-${n}`;
        this.g.add(fig.root);
        v = { fig, cambio: 1, visto: false };
        this.gigantes.set(n, v);
      }
      // Its form changes with the spell: the giant grows from small in a second and a half (as the masters').
      if (a.visible && !v.visto) v.cambio = 0;
      v.visto = a.visible;
      v.fig.root.visible = a.visible;
      if (!a.visible) continue;
      v.cambio = Math.min(1, v.cambio + dt / CAMBIO_S);
      const e = 0.05 + 0.95 * (1 - (1 - v.cambio) ** 3);
      v.fig.root.scale.setScalar(a.largo * e);
      // Swimming: its back out of the water (pigs swim well; real), the rest under it.
      v.fig.root.position.set(a.x, WATER_Y - a.largo * e * 0.32, a.z);
      v.fig.root.rotation.y = a.yaw;
      // Giant, it is seen from afar: its pose always (it is one figure).
      v.fig.aplicar(poseAccion(CERDO, a.accion, t + n));
    }
    this.gallinasEn_(dt, t, hour, cerca);
  }

  private embrionEn(k: number, t: number): void {
    const p = cerdoAt(k);
    const gone = k >= 1.1;
    this.saco.visible = p.saco > 0.01 && !gone;
    (this.saco.material as THREE.MeshStandardMaterial).opacity = 0.32 * p.saco;
    // The early conceptus: a ball that stretches into a thread (days 11–12), then gives way to the body.
    this.blasto.visible = p.blasto > 0.005 && !gone;
    const b = p.blasto * SACO.ancho;
    this.blasto.scale.set(b / Math.sqrt(p.hilo), b / Math.sqrt(p.hilo), b * p.hilo * 0.5);
    const fig = this.embrion;
    fig.root.visible = p.largo > 0 && !gone;
    if (!fig.root.visible) return;
    const largo = p.largo * RECIEN_NACIDO_M;
    fig.root.scale.setScalar(largo);
    // Pale and see-through as an embryo, its pink skin as it grows (palido 1 … 0).
    for (const [key, m] of Object.entries(this.piel)) {
      m.color.set(0xf4e4e0).lerp(new THREE.Color(CERDO.paleta[key] ?? 0xffffff), 1 - p.palido);
      m.opacity = 1 - p.palido * 0.35;
    }
    // Curled in the sac, lying on its side; born (D80), it swims down the globe's nozzle, on its axis, to the sea's
    // surface under it (its back out of the water), and from there it swims on (its giant form, update).
    const mar = -largo * 0.32;
    const y = p.curl > 0.5 ? this.saco.position.y - largo * 0.25 : this.saco.position.y + (mar - this.saco.position.y) * p.sale;
    fig.root.position.set(GLOBE.huevo.x, y, GLOBE.huevo.z);
    // Head down while it dives along the nozzle, level again at the surface.
    fig.root.rotation.set(p.curl > 0.5 ? 0 : (Math.PI / 2.4) * Math.sin(Math.PI * Math.min(1, p.sale * 1.1)), 0, p.curl > 0.5 ? Math.PI / 2 : 0);
    const a: Accion | GestoId = p.curl > 0.5 ? "dormir" : p.sale > 0 ? "andar" : "alerta";
    fig.aplicar(poseAccion(CERDO, a, t));
    if (p.curl > 0.5) {
      // Curled in the sac: its whole posed body, centred in it, and never out of it (a little room to spare).
      fig.root.updateMatrixWorld(true);
      const caja = this.caja.setFromObject(fig.root);
      const tam = caja.getSize(this.tmp);
      const cabe = Math.min(1, (SACO.largo * 0.8) / Math.max(tam.x, tam.z), (SACO.ancho * 0.75) / tam.y);
      if (cabe < 1) fig.root.scale.multiplyScalar(cabe);
      fig.root.updateMatrixWorld(true);
      const c = this.caja.setFromObject(fig.root).getCenter(this.tmp);
      fig.root.position.add(this.saco.position).sub(c);
    }
  }

  private gallinasEn_(dt: number, t: number, hour: number, cerca: (p: THREE.Vector3) => boolean): void {
    // To their sleeping place at dusk (19:00), huddled there till dawn (6:00); by day each forages a slow loop of its own
    // on the tundra, pausing to scratch and peck (real: Nicol 2015).
    const noche = hour >= 19 || hour < 6;
    this.gallinas.forEach((h, i) => {
      let meta: THREE.Vector3;
      if (noche) {
        const a = (i / GALLINAS) * Math.PI * 2;
        meta = new THREE.Vector3(DORMIDERO.x + Math.cos(a) * GALLINA_M * 0.45, 0, DORMIDERO.z + Math.sin(a) * GALLINA_M * 0.45);
      } else {
        const fase = t * 0.03 + i * 1.7;
        const c = { x: CORRAL.x + Math.cos(i * 0.8) * CORRAL.r * 0.5, z: CORRAL.z + Math.sin(i * 0.8) * CORRAL.r * 0.5 };
        meta = new THREE.Vector3(c.x + Math.cos(fase) * 10, 0, c.z + Math.sin(fase * 1.3) * 10);
      }
      const dx = meta.x - h.at.x;
      const dz = meta.z - h.at.z;
      const d = Math.hypot(dx, dz);
      const va = d > 2;
      if (va) {
        const s = Math.min(d, dt * (d > 40 ? 9 : 3));
        h.at.x += (dx / d) * s;
        h.at.z += (dz / d) * s;
        h.yaw = Math.atan2(dx, dz);
      }
      const ciclo = (t * 0.25 + i * 0.37) % 3;
      const a: Accion = noche && !va ? "dormir" : va && d > 40 ? "andar" : ciclo < 1 ? "andar" : ciclo < 2 ? "excavar" : "comer";
      h.fig.root.position.copy(h.at);
      h.fig.root.rotation.y = h.yaw;
      if (cerca(h.at)) h.fig.aplicar(poseAccion(GALLINA, a, t + i));
    });
  }
}
