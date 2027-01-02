import * as THREE from "three";
import type { RigCue } from "@modules/aerial-sanctuary/domain/station-beat";
import type { Stage } from "@modules/aerial-sanctuary/data/stages";
import { NBL_AGUA } from "@modules/aerial-sanctuary/data/cuartel-s2";
import { BEAT_S } from "./s3-stage";

/**
 * POST 6 OF SANCTUARY 2 (D119, T95; docs/design/santuario3-puestos.md): the NBL's spacewalk run in the ship's water.
 * Always there: the ISS section sunk beside the cuartel (a truss segment with its yellow handrails, a node at its near
 * end, the box to change at its far end) and the crane's platform at the NBL's edge. While the post is acted: the two
 * safety divers at her sides (black wetsuits, yellow tanks, their bubbles going up), and her moving spots (`mounts`):
 * the crane carrying her down to the section and back up («agua-viaje»), and her hands along the handrails
 * («agua-pasamanos»). The real NBL's mock-ups are full-scale ISS pieces (NASA); this section's size is ours.
 */
type Phase = Extract<RigCue, { kind: "nbl-agua" }>["phase"];

const mat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const box = (w: number, h: number, d: number, c: number) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));

export class S2NblAgua {
  readonly root = new THREE.Group();
  readonly mounts = new Map<string, THREE.Object3D>();
  private readonly viaje = new THREE.Object3D();
  private readonly mano = new THREE.Object3D();
  private readonly divers: THREE.Group[] = [];
  private readonly bubbles: THREE.Mesh[] = [];
  private phase: Phase | undefined;
  private t = 0;
  private her: THREE.Object3D | undefined;
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  private readonly plat: THREE.Vector3;
  private readonly cerca: THREE.Vector3;
  private readonly medio: THREE.Vector3;
  private readonly lejos: THREE.Vector3;
  private readonly face: number;

  constructor(st: Stage) {
    const p = st.her["plataforma-agua"]!;
    const c = st.her["agua-neutra"]!;
    const m = st.her["agua-pasamanos"]!;
    const l = st.her["agua-tarea"]!;
    this.plat = new THREE.Vector3(p.x, p.y, p.z);
    this.cerca = new THREE.Vector3(c.x, c.y, c.z);
    this.medio = new THREE.Vector3(m.x, m.y, m.z);
    this.lejos = new THREE.Vector3(l.x, l.y, l.z);
    this.face = c.face;
    this.buildSection(st);
    this.buildPlatform();
    for (const o of [this.viaje, this.mano]) {
      o.rotation.y = this.face;
      this.root.add(o);
    }
    this.viaje.position.copy(this.cerca);
    this.mano.position.copy(this.cerca);
    this.mounts.set("agua-viaje", this.viaje);
    this.mounts.set("agua-pasamanos", this.mano);
    for (let i = 0; i < 2; i++) this.divers.push(this.diver());
    const bm = new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.7 });
    for (let i = 0; i < 18; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + (i % 3) * 0.03, 6, 4), bm);
      b.visible = false;
      this.root.add(b);
      this.bubbles.push(b);
    }
  }

  /** The ISS section in the water: its truss along the way out, a node at the near end, the box (ORU) at the far end. */
  private buildSection(st: Stage): void {
    const M = NBL_AGUA.maqueta.value;
    const c = st.her["agua-neutra"]!;
    const l = st.her["agua-tarea"]!;
    const g = new THREE.Group();
    g.name = "maqueta-iss-agua";
    // The section's axis: from the near end to the far one; she floats 1,8 m to its side.
    const ax = new THREE.Vector3(l.x - c.x, 0, l.z - c.z).normalize();
    const side = new THREE.Vector3(-ax.z, 0, ax.x);
    const mid = new THREE.Vector3((c.x + l.x) / 2, c.y, (c.z + l.z) / 2).addScaledVector(side, -1.8);
    g.position.copy(mid);
    g.rotation.y = Math.atan2(ax.x, ax.z);
    // The truss: four longerons and their bays (the ISS's is white-grey aluminium), one box per bay.
    const s = M.lado / 2;
    const grey = 0xc9ccd0;
    for (const [x, y] of [[-s, -s], [s, -s], [-s, s], [s, s]] as const) {
      const bar = box(0.12, 0.12, M.largo, grey);
      bar.position.set(x, y + 0.2, 0);
      g.add(bar);
    }
    for (let z = -M.largo / 2; z <= M.largo / 2 + 1e-6; z += 2) {
      for (const [w, h, x, y] of [[M.lado, 0.1, 0, -s], [M.lado, 0.1, 0, s], [0.1, M.lado, -s, 0], [0.1, M.lado, s, 0]] as const) {
        const f = box(w, h, 0.1, 0xb4b8be);
        f.position.set(x, y + 0.2, z);
        g.add(f);
      }
    }
    // (Its local −x is her side: she floats 1,8 m out from its axis.)
    // The yellow handrails along her side of it, on standoffs (the ISS's EVA handrails are yellow).
    const rail = box(0.05, 0.05, M.largo - 1, 0xf2c200);
    rail.position.set(-s - 0.25, 0.2 + s * 0.5, 0);
    g.add(rail);
    for (let z = -M.largo / 2 + 1; z <= M.largo / 2 - 1 + 1e-6; z += 2.5) {
      const so = box(0.25, 0.04, 0.04, 0xf2c200);
      so.position.set(-s - 0.12, 0.2 + s * 0.5, z);
      g.add(so);
    }
    // The node at the near end (a white cylinder, as the ISS's Unity) and the box to change at the far one (blue cover).
    const node = new THREE.Mesh(new THREE.CylinderGeometry(M.nodoR, M.nodoR, M.nodoL, 20), mat(0xeeeeea));
    node.rotation.z = Math.PI / 2;
    node.position.set(0, 0.2, -M.largo / 2 - M.nodoR);
    g.add(node);
    const oru = box(0.9, 0.7, 1.1, 0x2f5f9a);
    oru.position.set(-s - 0.45, 0.2, M.largo / 2 - 1.5);
    g.add(oru);
    this.root.add(g);
  }

  /** The crane's platform at the NBL's edge: a grating with its rails and the boom over it (FS-NBL-508c: four boom cranes). */
  private buildPlatform(): void {
    const g = new THREE.Group();
    g.position.copy(this.plat);
    g.rotation.y = this.face;
    const deck = box(2.4, 0.08, 2.4, 0x6f7780);
    deck.position.y = 0.04;
    g.add(deck);
    for (const x of [-1.15, 1.15]) {
      const r = box(0.06, 1.0, 2.4, 0xf2c200);
      r.position.set(x, 0.55, 0);
      g.add(r);
    }
    const mast = box(0.3, 6, 0.3, 0xd9a400);
    mast.position.set(-1.6, 3, -1.2);
    const boom = box(0.25, 0.25, 6, 0xd9a400);
    boom.position.set(-1.6, 6, 1.6);
    g.add(mast, boom);
    this.root.add(g);
  }

  private diver(): THREE.Group {
    const g = new THREE.Group();
    const suit = mat(0x15181c);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 1.5), suit);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), suit);
    head.position.set(0, 0.04, 0.86);
    const mask = box(0.24, 0.1, 0.06, 0x9fd6ff);
    mask.position.set(0, 0.02, 1.0);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 10), mat(0xf2c200));
    tank.rotation.x = Math.PI / 2;
    tank.position.set(0, 0.22, 0.1);
    const fins = box(0.5, 0.04, 0.35, 0x222a33);
    fins.position.set(0, 0, -0.95);
    g.add(body, head, mask, tank, fins);
    g.visible = false;
    this.root.add(g);
    return g;
  }

  /** The post begins: `her` is her figure's rig (the divers keep at her sides). */
  begin(her: THREE.Object3D): void {
    this.her = her;
    this.viaje.position.copy(this.plat);
    this.mano.position.copy(this.cerca);
    for (const d of this.divers) d.visible = true;
  }

  end(): void {
    this.her = undefined;
    this.phase = undefined;
    for (const d of this.divers) d.visible = false;
    for (const b of this.bubbles) b.visible = false;
  }

  cue(c: RigCue | undefined): void {
    if (!c || c.kind !== "nbl-agua") return;
    this.phase = c.phase;
    this.t = 0;
    if (c.phase === "bajada") {
      this.from.copy(this.plat);
      this.to.copy(this.cerca);
    } else if (c.phase === "subida") {
      this.from.copy(this.her?.position ?? this.lejos);
      this.to.copy(this.plat);
    } else if (c.phase === "pasamanos") {
      this.from.copy(this.cerca);
      this.to.copy(this.lejos);
    }
  }

  /**
   * In the water she is far from the trainer on the platform: the camera keeps to her side, away from the section, so
   * that she, the divers and the handrails are in the shot (the stick turns round her). False on the platform.
   */
  eye(pos: THREE.Vector3, at: THREE.Vector3, turn: number): boolean {
    const h = this.her?.position;
    if (!this.phase || !h || h.distanceTo(this.plat) < 6) return false;
    const fwd = new THREE.Vector3(Math.sin(this.face), 0, Math.cos(this.face));
    const away = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const dir = away.clone().multiplyScalar(Math.cos(turn)).addScaledVector(fwd, Math.sin(turn));
    at.set(h.x, h.y + 0.6, h.z).addScaledVector(away, -0.6);
    pos.copy(at).addScaledVector(dir, 5.5).addScaledVector(fwd, 2.5);
    pos.y += 1.6;
    return true;
  }

  update(dt: number): void {
    if (!this.phase) return;
    this.t += dt;
    const f = Math.min(1, this.t / BEAT_S);
    const e = f * f * (3 - 2 * f);
    if (this.phase === "bajada" || this.phase === "subida") {
      // The crane: out over the water and down (or up and back); a gentle arc so it never cuts through the floor.
      this.viaje.position.lerpVectors(this.from, this.to, e);
      this.viaje.position.y += Math.sin(Math.PI * e) * 3;
    } else if (this.phase === "pasamanos") {
      // Hand over hand: a step every half second, a pause between grips.
      const k = Math.min(1, (Math.floor(f * 8) + Math.min(1, ((f * 8) % 1) * 2)) / 8);
      this.mano.position.lerpVectors(this.from, this.to, k);
    }
    // The safety divers, one at each side of her, a little behind; bubbles from their regulators.
    const h = this.her?.position;
    if (!h) return;
    const yaw = this.face;
    const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    // Away from the section (she is 1,8 m out from its axis): one diver further out, the other under her.
    const away = new THREE.Vector3(-fwd.z, 0, fwd.x);
    this.divers.forEach((d, i) => {
      d.position.copy(h).addScaledVector(away, i === 0 ? 1.6 : 0.5).addScaledVector(fwd, -0.8);
      d.position.y += (i === 0 ? 0.9 : -1.3) + Math.sin(this.t * 1.6 + i) * 0.08;
      d.rotation.set(0, yaw + (i === 0 ? -0.5 : 0.5), 0);
    });
    this.bubbles.forEach((b, i) => {
      const d = this.divers[i % 2]!;
      const age = (this.t * 0.6 + i / this.bubbles.length) % 1;
      b.visible = true;
      b.position.set(d.position.x + Math.sin(i * 2.3 + this.t) * 0.15, d.position.y + 0.2 + age * 4, d.position.z + Math.cos(i * 1.7) * 0.15);
    });
  }
}
