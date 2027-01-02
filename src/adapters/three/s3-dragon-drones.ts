import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DRAGON_CFG, DRON, HANGAR_DRAGON, casetaDragon, cubiertaDragon, padsDragon } from "@modules/aerial-sanctuary/data/dragon-drones";
import { estadoDragon, formacionDragon, type FaseDragon } from "@modules/aerial-sanctuary/domain/dragon-drones";

/**
 * The dragon of drones drawn (D121, T94; docs/design/dragon-drones.md): its 48 light-show quadcopters (Verge Aero X7, at
 * their real size: data/dragon-drones.ts DRON) and their lights, and its hangar on the kingdom's round (the wooden deck,
 * the 48 charging pads and the shed with the drones' cases).
 *
 * Seen from afar, a drone is its LED: each lit one is a glowing point of a fixed size on the screen (one `Points`, added
 * blending), as a show's lights are seen from the ground; near, the drone itself (its hub, four arms, propellers and
 * legs: two instanced meshes) with its LED (a third). 4 draw calls for the dragon, 5 for the hangar.
 */
const FRAME = 0x1e2226;
const PROP = 0xc8ccd0;

function quadFrame(): THREE.BufferGeometry {
  const w = DRON.anchoM.value;
  const hub = new THREE.BoxGeometry(0.16, 0.07, 0.2);
  const arms = [Math.PI / 4, -Math.PI / 4].map((a) => new THREE.BoxGeometry(0.4, 0.025, 0.03).rotateY(a));
  const legs = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => new THREE.BoxGeometry(0.015, 0.07, 0.015).translate(sx * 0.06, -0.07, sz * 0.08)));
  const motors = [0, 1, 2, 3].map((k) => new THREE.CylinderGeometry(0.02, 0.02, 0.04, 8).translate(Math.cos(Math.PI / 4 + (k * Math.PI) / 2) * (w * 0.29), 0.02, Math.sin(Math.PI / 4 + (k * Math.PI) / 2) * (w * 0.29)));
  return mergeGeometries([hub, ...arms, ...legs, ...motors].map((g) => g.toNonIndexed()));
}
function quadProps(): THREE.BufferGeometry {
  const w = DRON.anchoM.value;
  return mergeGeometries([0, 1, 2, 3].map((k) => new THREE.CylinderGeometry(0.095, 0.095, 0.004, 16).translate(Math.cos(Math.PI / 4 + (k * Math.PI) / 2) * (w * 0.29), 0.045, Math.sin(Math.PI / 4 + (k * Math.PI) / 2) * (w * 0.29)).toNonIndexed()));
}
function glowTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.25, "rgba(255,255,255,0.8)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class DragonDronesVista {
  readonly root = new THREE.Group();
  private readonly frame: THREE.InstancedMesh;
  private readonly props: THREE.InstancedMesh;
  private readonly leds: THREE.InstancedMesh;
  private readonly glow: THREE.Points;
  private readonly M = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly c = new THREE.Color();
  private readonly prev: THREE.Vector3[] = [];
  /** What it is doing now (for the tag and the hooks). */
  fase: FaseDragon = "ronda";
  bateria = 1;
  quedaS = 0;
  /** The drones now (world m). */
  posiciones: { x: number; y: number; z: number; encendido: boolean }[] = [];

  constructor() {
    this.root.name = "dragon-drones";
    const n = DRAGON_CFG.partes.cabeza + DRAGON_CFG.partes.cuerpo + DRAGON_CFG.partes.alas;
    this.frame = new THREE.InstancedMesh(quadFrame(), new THREE.MeshStandardMaterial({ color: FRAME, roughness: 0.6 }), n);
    this.props = new THREE.InstancedMesh(quadProps(), new THREE.MeshStandardMaterial({ color: PROP, roughness: 0.4, transparent: true, opacity: 0.6 }), n);
    this.leds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6).translate(0, -0.045, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
    for (const m of [this.frame, this.props, this.leds]) {
      m.frustumCulled = false;
      this.root.add(m);
    }
    this.frame.name = "dragon-drones-cuerpos";
    this.leds.name = "dragon-drones-led";
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    this.glow = new THREE.Points(g, new THREE.PointsMaterial({ size: 8, sizeAttenuation: false, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false }));
    this.glow.name = "dragon-drones-luces";
    this.glow.frustumCulled = false;
    this.root.add(this.glow);
    for (let i = 0; i < n; i++) this.prev.push(new THREE.Vector3());
    this.root.add(this.hangar());
    this.update(0, 0);
  }

  /** The hangar: its wooden deck under the pads' floor, the 48 charging pads, the shed with its open door and the cases. */
  private hangar(): THREE.Group {
    const H = HANGAR_DRAGON;
    const g = new THREE.Group();
    g.name = "dragon-hangar";
    const d = cubiertaDragon();
    const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.85 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(d.x1 - d.x0, 1.2, d.z1 - d.z0), wood);
    deck.position.set((d.x0 + d.x1) / 2, H.y - 0.85, (d.z0 + d.z1) / 2);
    // Its ring of boards round the edge (the floors' wooden rings, D113).
    const rim = new THREE.Mesh(new THREE.BoxGeometry(d.x1 - d.x0 + 1, 0.5, d.z1 - d.z0 + 1), new THREE.MeshStandardMaterial({ color: 0x6a4024, roughness: 0.9 }));
    rim.position.set(deck.position.x, H.y - 1.6, deck.position.z);
    const pads = padsDragon();
    const pad = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.05, 1.2), new THREE.MeshStandardMaterial({ color: 0xff8a1a, roughness: 0.7 }), pads.length);
    pads.forEach((p, i) => pad.setMatrixAt(i, this.M.makeTranslation(p.x, p.y + 0.02, p.z)));
    pad.name = "dragon-plataformas-carga";
    const C = casetaDragon();
    const w = C.x1 - C.x0;
    const l = C.z1 - C.z0;
    const h = C.y1 - C.y0;
    const shedMat = new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.7 });
    const parts = [
      new THREE.BoxGeometry(0.2, h, l).translate(C.x1 - 0.1, h / 2, (C.z0 + C.z1) / 2),
      new THREE.BoxGeometry(w, h, 0.2).translate((C.x0 + C.x1) / 2, h / 2, C.z0 + 0.1),
      new THREE.BoxGeometry(w, h, 0.2).translate((C.x0 + C.x1) / 2, h / 2, C.z1 - 0.1),
      new THREE.BoxGeometry(w + 0.6, 0.25, l + 0.6).translate((C.x0 + C.x1) / 2, h + 0.12, (C.z0 + C.z1) / 2),
    ];
    const shed = new THREE.Mesh(mergeGeometries(parts.map((p) => p.toNonIndexed())), shedMat);
    shed.position.y = C.y0;
    // Inside, the drones' transport cases on shelves (black, with yellow latches: ours).
    const cases: THREE.BufferGeometry[] = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) cases.push(new THREE.BoxGeometry(1.2, 0.5, 1.1).translate(C.x1 - 1.2, 0.3 + r * 0.9, C.z0 + 1 + k * ((l - 2) / 8)).toNonIndexed());
    const caseMesh = new THREE.Mesh(mergeGeometries(cases), new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.5 }));
    caseMesh.position.y = C.y0;
    g.add(deck, rim, pad, shed, caseMesh);
    return g;
  }

  /** Each frame: the drones at `t` s of its cycle (t 0, the round begins), propellers spinning while they fly. */
  update(t: number, dt: number): void {
    const f = formacionDragon(DRAGON_CFG, t);
    const e = estadoDragon(DRAGON_CFG, t);
    this.fase = e.fase;
    this.bateria = e.bateria;
    this.quedaS = e.quedaS;
    this.posiciones = f.map((q) => ({ x: q.x, y: q.y, z: q.z, encendido: q.encendido }));
    const pos = this.glow.geometry.getAttribute("position") as THREE.BufferAttribute;
    const col = this.glow.geometry.getAttribute("color") as THREE.BufferAttribute;
    f.forEach((q, i) => {
      // Heading where it goes (on its pad, as it landed); a little tilt forward when flying fast.
      const p = this.prev[i]!;
      const vx = dt > 0 ? (q.x - p.x) / dt : 0;
      const vz = dt > 0 ? (q.z - p.z) / dt : 0;
      const sp = Math.hypot(vx, vz);
      const yaw = sp > 0.3 ? Math.atan2(vx, vz) : 0;
      this.q.setFromEuler(new THREE.Euler(Math.min(0.25, sp * 0.02), yaw, 0, "YXZ"));
      this.M.compose(this.v.set(q.x, q.y + DRON.altoM.value / 2, q.z), this.q, this.s);
      this.frame.setMatrixAt(i, this.M);
      if (q.encendido) this.M.multiply(new THREE.Matrix4().makeRotationY(t * 40 + i));
      this.props.setMatrixAt(i, this.M);
      this.leds.setMatrixAt(i, this.M);
      this.c.set(q.encendido ? q.color : 0x202020);
      this.leds.setColorAt(i, this.c);
      pos.setXYZ(i, q.x, q.y, q.z);
      if (!q.encendido) this.c.setRGB(0, 0, 0);
      col.setXYZ(i, this.c.r, this.c.g, this.c.b);
      p.set(q.x, q.y, q.z);
    });
    this.glow.visible = f.some((q) => q.encendido);
    for (const m of [this.frame, this.props, this.leds]) m.instanceMatrix.needsUpdate = true;
    if (this.leds.instanceColor) this.leds.instanceColor.needsUpdate = true;
    pos.needsUpdate = true;
    col.needsUpdate = true;
  }
}
