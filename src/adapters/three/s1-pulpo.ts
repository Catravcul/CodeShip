import * as THREE from "three";
import type { S1Layout } from "@modules/sanctuary-one/data/layout";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { SEA, WATER_Y } from "@modules/sanctuary-one/data/site";
import { arbolDeTurno, tamano, tramoPulpo, type PulpoMiembro, type TareaPulpo } from "@modules/sanctuary-one/domain/pulpo-miembro";
import { LECCIONES, type Leccion } from "@modules/sanctuary-one/data/pulpo-lecciones";
import { PULPO_SIZE } from "@modules/sanctuary-one/domain/pulpo";

/**
 * The giant octopuses living in the sanctuary (domain/pulpo-miembro.ts, Berón 2026-11-29): each born out of the globe
 * at its full span, living in the sea under it, learning, then going about its own jornada: its den under the globe,
 * the watch round the sea between the caps, the feeding of the sea's predators, and the tree-buildings it checks and
 * mends, out of the water on their trunks. Each drawn once (a mantle, a head, two eyes and eight arms of three joints
 * that wave and curl) and moved each frame. Its skin shows what it does: its colours while it learns to speak, mottled
 * on watch, its ink while it draws or warns.
 */
const SKIN = new THREE.Color(0x5fc2b8);
const MOTTLE = new THREE.Color(0x6b5a3a);
const ALARM = new THREE.Color(0xd04a2a);
const INK = new THREE.Color(0x1a1622);

interface Vivo {
  readonly g: THREE.Group;
  readonly skin: THREE.MeshStandardMaterial;
  readonly arms: THREE.Group[][];
  readonly ink: THREE.Mesh;
  at: THREE.Vector3;
  yaw: number;
}

export interface PulpoMuestra {
  /** A lesson being taught now (how it shows it), if any. */
  readonly leccion?: Leccion;
}

export class PulpoVivos {
  private readonly vivos = new Map<number, Vivo>();
  /** Its span at birth, m: 66 % of the globe across (domain/pulpo.ts). */
  readonly span = GLOBE.across * PULPO_SIZE.adultSpan;

  constructor(
    private readonly root: THREE.Object3D,
    private readonly L: S1Layout,
  ) {}

  /** Where its day takes it now (world point, the height of its body's centre). */
  donde(p: PulpoMiembro, hour: number): { x: number; y: number; z: number; que: TareaPulpo } {
    const t = tramoPulpo(p, LECCIONES, hour);
    const below = WATER_Y - 6;
    const near = { x: GLOBE.x + this.span * 0.45, z: GLOBE.z + this.span * 0.1 };
    switch (t.que) {
      case "dormir":
        return { x: GLOBE.x, y: below - 6, z: GLOBE.z, que: t.que };
      case "aprender":
      case "comer":
        return { ...near, y: WATER_Y - 2, que: t.que };
      case "guardia": {
        // Round the sea between the caps, one turn an hour.
        const a = (hour % 1) * Math.PI * 2 + p.n;
        return { x: SEA.x + Math.cos(a) * SEA.r * 1.2, y: WATER_Y - 2, z: SEA.z + Math.sin(a) * SEA.r * 1.2, que: t.que };
      }
      case "alimentar":
        return { x: SEA.x - SEA.r * 0.8, y: WATER_Y - 2, z: SEA.z + SEA.r * 0.6, que: t.que };
      case "revisar": {
        // On the trunk of the tree whose turn it is, out of the water, halfway up.
        const ts = this.L.towers;
        const tw = ts[arbolDeTurno(hour, ts.length)]!;
        const dx = SEA.x - tw.x;
        const dz = SEA.z - tw.z;
        const d = Math.hypot(dx, dz) || 1;
        return { x: tw.x + (dx / d) * 22, y: tw.rootHeight * 0.45, z: tw.z + (dz / d) * 22, que: t.que };
      }
    }
  }

  /** Each frame: the members alive, the hour, and whether one is being taught (by its number). */
  update(dt: number, t: number, members: readonly PulpoMiembro[], hour: number, now: number, teaching?: { n: number; leccion: Leccion }): void {
    for (const [n, v] of this.vivos)
      if (!members.some((m) => m.n === n)) {
        this.root.remove(v.g);
        this.vivos.delete(n);
      }
    for (const m of members) {
      let v = this.vivos.get(m.n);
      const want = this.donde(m, hour);
      if (!v) {
        v = this.build();
        // Born: it comes out of the globe's foot, under the nozzle.
        v.at.set(GLOBE.x, WATER_Y - 8, GLOBE.z);
        this.vivos.set(m.n, v);
        this.root.add(v.g);
      }
      const to = new THREE.Vector3(want.x, want.y, want.z);
      const d = to.clone().sub(v.at);
      const dist = d.length();
      // It swims fast (it is huge): up to 25 m/s; far behind (a jump of hours), it is simply there.
      if (dist > 600) v.at.copy(to);
      else if (dist > 0.5) {
        v.at.addScaledVector(d.normalize(), Math.min(dist, 25 * dt));
        v.yaw = Math.atan2(d.x, d.z);
      }
      const size = (this.span * tamano(m, now)) / 1;
      v.g.position.copy(v.at);
      v.g.rotation.y = v.yaw;
      v.g.scale.setScalar(size);
      const lesson = teaching?.n === m.n ? teaching.leccion : undefined;
      this.animate(v, t + m.n * 7, want.que, lesson);
    }
  }

  private animate(v: Vivo, t: number, que: TareaPulpo, lesson?: Leccion): void {
    const show = lesson?.muestra;
    // Skin: its colours flicker while it speaks; mottled on watch or in camouflage; alarm red when it warns.
    const c = SKIN.clone();
    if (show === "colores") c.lerp(new THREE.Color().setHSL((t * 0.15) % 1, 0.6, 0.55), 0.5 + 0.3 * Math.sin(t * 3));
    else if (show === "camuflaje" || que === "guardia") c.lerp(MOTTLE, 0.55 + 0.25 * Math.sin(t * 0.7));
    else if (show === "tinta" && lesson?.id === "pul-tinta") c.lerp(ALARM, 0.5 + 0.5 * Math.sin(t * 4));
    else if (que === "dormir") c.lerp(new THREE.Color(0x9ab0b0), 0.4);
    v.skin.color.copy(c);
    v.ink.visible = show === "tinta";
    if (v.ink.visible) v.ink.scale.setScalar(0.25 + 0.1 * Math.sin(t));
    // Arms: a slow wave down each one; working, one arm reaches out and curls; on a trunk, they wrap round it.
    const curl = que === "revisar" ? 0.55 : que === "dormir" ? 0.7 : 0.06;
    v.arms.forEach((segs, k) => {
      const work = (show === "brazo" || show === "tinta" || que === "revisar" || que === "alimentar") && k % 3 === 0;
      segs.forEach((s, j) => {
        s.rotation.z = (j === 0 ? 1.45 : 0) + (work ? -0.5 : curl) * (j + 1) * 0.5 + 0.18 * Math.sin(t * 1.4 + k * 0.8 + j * 0.9);
        s.rotation.x = 0.08 * Math.sin(t * 0.9 + k + j);
      });
    });
    // Out of the water (show «fuera», or on a trunk) it stands taller on its arms.
    v.g.children[0]!.position.y = show === "fuera" || que === "revisar" ? 0.06 : 0;
  }

  /** One octopus, span 1 (scaled to its size): a mantle, a head, eyes and eight arms of three joints. */
  private build(): Vivo {
    const g = new THREE.Group();
    g.name = "pulpo-miembro";
    const body = new THREE.Group();
    g.add(body);
    const skin = new THREE.MeshStandardMaterial({ color: SKIN, emissive: 0x0d3a4a, emissiveIntensity: 0.35, roughness: 0.5 });
    const ball = (sx: number, sy: number, sz: number, y: number, z = 0, m: THREE.Material = skin) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m);
      b.scale.set(sx, sy, sz);
      b.position.set(0, y, z);
      body.add(b);
      return b;
    };
    // The adult's proportions (domain/pulpo.ts): the mantle ~a quarter of the arms, the head between.
    ball(0.075, 0.11, 0.08, 0.2, -0.04);
    ball(0.06, 0.05, 0.06, 0.08);
    const eyeM = new THREE.MeshStandardMaterial({ color: 0xf0e8c0, roughness: 0.3 });
    const pupil = new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.2 });
    for (const sx of [-1, 1]) {
      const e = ball(0.018, 0.018, 0.018, 0.1, 0.045, eyeM);
      e.position.x = sx * 0.04;
      const p = ball(0.006, 0.012, 0.006, 0.1, 0.062, pupil);
      p.position.x = sx * 0.04;
    }
    const seg = new THREE.CylinderGeometry(1, 0.7, 1, 8, 1).translate(0, -0.5, 0);
    const arms: THREE.Group[][] = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(a) * 0.03, 0.05, Math.sin(a) * 0.03);
      pivot.rotation.y = -a;
      body.add(pivot);
      const segs: THREE.Group[] = [];
      let parent: THREE.Object3D = pivot;
      const lens = [0.2, 0.17, 0.14];
      lens.forEach((len, j) => {
        const s = new THREE.Group();
        if (j === 0) s.rotation.z = 1.2;
        else s.position.y = -lens[j - 1]!;
        const r = 0.016 * (1 - j * 0.3);
        const m = new THREE.Mesh(seg, skin);
        m.scale.set(r, len, r);
        s.add(m);
        parent.add(s);
        segs.push(s);
        parent = s;
      });
      arms.push(segs);
    }
    // A cloud of ink, shown while it draws or warns.
    const ink = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: INK, transparent: true, opacity: 0.55, depthWrite: false }));
    ink.position.set(0, 0.15, -0.2);
    ink.visible = false;
    g.add(ink);
    return { g, skin, arms, ink, at: new THREE.Vector3(), yaw: 0 };
  }
}
