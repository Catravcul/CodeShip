import * as THREE from "three";
import { ARMADURA_KRAKEN, BRAZOS_KRAKEN, CORONA, PIEZAS_BRAZO, TALLA_KRAKEN, krakenEnNave, placasArmadura, type Elipsoide, type Esfera, type KrakenEnNave, type P3, type TareaKraken } from "@modules/aerial-sanctuary/domain/kraken";
import { KRAKEN } from "@modules/fauna/data/morfologia/santuario2-protector";

/**
 * THE KRAKEN DRAWN IN THE SHIP OF THE 2 (T115, D150; docs/design/emblemas-y-protectores.md): a giant octopus clinging to
 * the upper dome. Its body and arms come every frame from domain/kraken.ts `krakenEnNave` (the same shape the tests
 * check: inside the sphere, over the planets, off the axis and the hatch): its huge mantle and head as smooth ellipsoids
 * of rough grey-blue skin (a mottled texture with a bump: papillae), its amber eyes glowing, and its fourteen arms as
 * tubes along their joints, waving, exploring the wall and curling their tips, with two rows of pale suckers on the
 * curl's inner side. Its skin changes colour with what it does (Hanlon 2007): grey-blue on guard, pale letting the crab
 * by, dark and bumpy lying in wait at night. Its siphon pulses as it breathes and jets as it crawls. Phase 2 (D151): its
 * armour plates, only with `ARMADURA_KRAKEN.activa`. Its palette, the morphology library's (santuario2-protector.ts).
 */
const RADIAL = 10;
/** Rings per arm: its joints and a ring between each two. */
const ANILLOS = 2 * PIEZAS_BRAZO + 1;
/** Its skin's colour by task (ours, from the octopus' displays: Hanlon 2007). */
const PIEL: Record<TareaKraken, { color: number; bump: number }> = {
  guarda: { color: 0x8c9399, bump: 1.6 },
  "deja-pasar": { color: 0xc2c8cc, bump: 0.8 },
  ronda: { color: 0x959ca2, bump: 1.3 },
  acecha: { color: 0x50565c, bump: 3.2 },
};

/** A mottled skin (ours): light grey with darker blotches and small pale bumps, for its colour and its bump map. */
function textura(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#b4bcc4";
  g.fillRect(0, 0, 256, 256);
  let s = 7;
  const rnd = (): number => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const r = 6 + rnd() * 22;
    g.fillStyle = `rgba(70,80,92,${0.18 + rnd() * 0.3})`;
    g.beginPath();
    g.ellipse(x, y, r, r * (0.5 + rnd() * 0.6), rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    g.fillStyle = `rgba(235,240,245,${0.25 + rnd() * 0.4})`;
    g.beginPath();
    g.arc(x, y, 0.8 + rnd() * 2.2, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const v3 = (p: P3): THREE.Vector3 => new THREE.Vector3(p.x, p.y, p.z);

export class KrakenS2 {
  /** At the sphere's middle; it turns round +y as it crawls round the dome. */
  readonly root = new THREE.Group();
  private readonly E0: Esfera;
  private readonly piel: THREE.MeshStandardMaterial;
  private readonly manto: THREE.Mesh;
  private readonly cabeza: THREE.Mesh;
  private readonly sifon: THREE.Mesh;
  private readonly brazos: THREE.Mesh[] = [];
  private readonly ventosas: THREE.InstancedMesh;
  private readonly ojos: THREE.MeshStandardMaterial;
  private readonly color = new THREE.Color();
  private K: KrakenEnNave;
  private vivo = 0.35;

  constructor(E: Esfera, private readonly yaw0: number) {
    this.root.name = "kraken";
    this.root.position.set(E.x, E.y, E.z);
    this.E0 = { x: 0, y: 0, z: 0, r: E.r };
    this.K = krakenEnNave(this.E0, yaw0, 0, this.vivo);
    const tex = textura();
    if (tex) tex.repeat.set(3, 3);
    // D2 (pendientes.md: «la luz azul de la nave tiñe al kraken de verde»): the ship's water fog (0x3f9db5) turned its
    // grey skin green at its distance; its materials keep their own colours (the water's veil still covers the screen).
    this.piel = new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.piel, roughness: 0.78, metalness: 0.05, ...(tex ? { map: tex, bumpMap: tex, bumpScale: PIEL.guarda.bump } : {}) });
    this.manto = this.elipsoide(this.K.manto, 64, 44);
    this.cabeza = this.elipsoide(this.K.cabeza, 48, 32);
    // The crown under the head, where the arms meet (a flat cushion over the mouth).
    const rc = CORONA.raiz * TALLA_KRAKEN.manto.largo + TALLA_KRAKEN.brazo.grosor * 0.8;
    const corona: Elipsoide = { c: this.K.boca, ejes: this.K.cabeza.ejes, semi: [rc, rc, TALLA_KRAKEN.brazo.grosor * 0.7] };
    this.elipsoide(corona, 32, 16);
    // Its eyes: amber, glowing (Berón's picture), each with its slit pupil and a fold of skin over it.
    this.ojos = new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.ojo, emissive: 0xd85800, emissiveIntensity: 1.5, roughness: 0.25 });
    const pupila = new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.pupila, roughness: 0.4 });
    const c = v3(this.K.cabeza.c);
    for (const o of this.K.ojos) {
      const P = v3(o);
      // It looks ahead (towards the ship's middle) and a little to its side.
      const lado = P.clone().sub(c).projectOnVector(v3(this.K.cabeza.ejes[0])).normalize();
      const fuera = v3(this.K.cabeza.ejes[2]).add(lado.multiplyScalar(0.6)).normalize();
      const ojo = new THREE.Mesh(new THREE.SphereGeometry(this.K.ojoR, 32, 20), this.ojos);
      ojo.position.copy(P);
      // Its slit pupil lies across (real: the octopus' pupil is a horizontal bar), along the head's width.
      const ancho = v3(this.K.cabeza.ejes[0]).projectOnPlane(fuera).normalize();
      ojo.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ancho, new THREE.Vector3().crossVectors(fuera, ancho), fuera));
      const pu = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), pupila);
      pu.scale.set(this.K.ojoR * 0.62, this.K.ojoR * 0.16, this.K.ojoR * 0.12);
      pu.position.set(0, 0, this.K.ojoR * 0.96);
      ojo.add(pu);
      const parpado = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), this.piel);
      parpado.scale.set(this.K.ojoR * 1.18, this.K.ojoR * 1.18, this.K.ojoR * 0.9);
      parpado.rotation.x = -0.35;
      ojo.add(parpado);
      this.root.add(ojo);
    }
    // Its siphon: a short tube at the head's side, under one eye (real: the funnel), pulsing.
    const [ex, ey, ez] = this.K.cabeza.ejes;
    const sp = c.clone().addScaledVector(v3(ex), this.K.cabeza.semi[0] * 0.55).addScaledVector(v3(ey), -this.K.cabeza.semi[1] * 0.35).addScaledVector(v3(ez), this.K.cabeza.semi[2] * 0.55);
    this.sifon = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1, 2, 18, 1, true), this.piel);
    this.sifon.scale.setScalar(TALLA_KRAKEN.brazo.grosor * 0.55);
    this.sifon.position.copy(sp);
    this.sifon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(ex).add(v3(ez)).normalize());
    this.root.add(this.sifon);
    // The arms: a tube each, rebuilt in place every frame.
    for (let k = 0; k < BRAZOS_KRAKEN; k++) {
      const g = new THREE.BufferGeometry();
      const n = ANILLOS * (RADIAL + 1);
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const uv = new Float32Array(n * 2);
      const idx: number[] = [];
      for (let i = 0; i < ANILLOS; i++)
        for (let j = 0; j <= RADIAL; j++) {
          uv[2 * (i * (RADIAL + 1) + j)] = j / RADIAL;
          uv[2 * (i * (RADIAL + 1) + j) + 1] = (i / ANILLOS) * 12;
          if (i + 1 < ANILLOS && j < RADIAL) {
            const a = i * (RADIAL + 1) + j;
            const b = a + RADIAL + 1;
            idx.push(a, b, a + 1, b, b + 1, a + 1);
          }
        }
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      g.setIndex(idx);
      const m = new THREE.Mesh(g, this.piel);
      m.frustumCulled = false;
      m.name = `kraken-brazo-${k}`;
      this.brazos.push(m);
      this.root.add(m);
    }
    const disco = new THREE.TorusGeometry(1, 0.42, 8, 16);
    this.ventosas = new THREE.InstancedMesh(disco, new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.ventosa, roughness: 0.55 }), BRAZOS_KRAKEN * PIEZAS_BRAZO * 2);
    this.ventosas.frustumCulled = false;
    this.root.add(this.ventosas);
    // Phase 2 (D151): its armour plates, only when turned on.
    if (ARMADURA_KRAKEN.activa) {
      const placas = placasArmadura(this.K);
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshStandardMaterial({ fog: false, color: 0x6a6f74, roughness: 0.45, metalness: 0.6 }), placas.length);
      const mm = new THREE.Matrix4();
      placas.forEach((p, i) => im.setMatrixAt(i, mm.compose(v3(p.c), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3(p.n)), new THREE.Vector3(...p.semi))));
      this.root.add(im);
    }
    this.pintaBrazos();
  }

  private elipsoide(e: Elipsoide, w: number, h: number): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, w, h), this.piel);
    m.matrixAutoUpdate = false;
    m.matrix.makeBasis(v3(e.ejes[0]), v3(e.ejes[1]), v3(e.ejes[2])).scale(new THREE.Vector3(...e.semi)).setPosition(e.c.x, e.c.y, e.c.z);
    m.userData.base = m.matrix.clone();
    this.root.add(m);
    return m;
  }

  /** Each frame: its heading (crawling round the dome), its arms, its skin, its breath and its siphon. */
  update(dt: number, t: number, yaw: number, que: TareaKraken, vivo: number, chorro: boolean): void {
    this.root.rotation.y = -(yaw - this.yaw0);
    this.vivo += (vivo - this.vivo) * Math.min(1, dt * 0.5);
    this.K = krakenEnNave(this.E0, this.yaw0, t, this.vivo);
    this.pintaBrazos();
    const P = PIEL[que];
    this.piel.color.lerp(this.color.setHex(P.color), Math.min(1, dt * 0.6));
    this.piel.bumpScale += (P.bump - this.piel.bumpScale) * Math.min(1, dt * 0.6);
    this.ojos.emissiveIntensity = que === "acecha" ? 0.9 : 1.5;
    // It breathes (its mantle swells and shrinks a little, never past its size) and jets.
    const resp = chorro ? 0.9 : 0.975 + 0.025 * Math.sin(t * 0.6);
    const base = this.manto.userData.base as THREE.Matrix4;
    const c = this.K.manto.c;
    this.manto.matrix.copy(base).setPosition(0, 0, 0).multiply(new THREE.Matrix4().makeScale(resp, 1, resp)).setPosition(c.x, c.y, c.z);
    this.sifon.scale.setScalar(TALLA_KRAKEN.brazo.grosor * (chorro ? 0.75 : 0.55 + 0.03 * Math.sin(t * 0.6)));
  }

  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();
  private readonly p = new THREE.Vector3();
  private readonly T = new THREE.Vector3();
  private readonly N = new THREE.Vector3();
  private readonly B = new THREE.Vector3();
  private readonly f = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3();

  /** Lays each arm's tube along its joints (a ring at each joint and one between, Catmull-Rom) and its suckers. */
  private pintaBrazos(): void {
    const K = this.K;
    let n = 0;
    const z = new THREE.Vector3(0, 0, 1);
    K.brazos.forEach((J, k) => {
      const g = this.brazos[k]!.geometry;
      const pos = g.getAttribute("position") as THREE.BufferAttribute;
      const nor = g.getAttribute("normal") as THREE.BufferAttribute;
      const pt = (i: number, out: THREE.Vector3): THREE.Vector3 => {
        const c = J[Math.max(0, Math.min(J.length - 1, i))]!;
        return out.set(c.x, c.y, c.z);
      };
      // Which side its tip curls to (its suckers go on the inner side of the curl).
      const ult = J.length - 1;
      pt(ult - 6, this.a);
      pt(ult - 3, this.b);
      pt(ult, this.p);
      const fu = K.fuera[k]![ult]!;
      const giro = Math.sign(this.b.clone().sub(this.a).cross(this.p.clone().sub(this.b)).dot(this.f.set(fu.x, fu.y, fu.z))) || 1;
      for (let r = 0; r < ANILLOS; r++) {
        const i = r >> 1;
        const mid = r & 1;
        if (!mid) pt(i, this.p);
        else {
          // Catmull-Rom halfway between joints i and i + 1.
          const p0 = pt(i - 1, new THREE.Vector3());
          const p1 = pt(i, new THREE.Vector3());
          const p2 = pt(i + 1, new THREE.Vector3());
          const p3 = pt(i + 2, new THREE.Vector3());
          this.p.copy(p1).add(p2).multiplyScalar(9 / 16).sub(p0.add(p3).multiplyScalar(1 / 16));
        }
        pt(Math.min(ult, i + 1), this.b);
        pt(Math.min(ult - 1, i - 1 + mid), this.a);
        this.T.copy(this.b).sub(this.a).normalize();
        const fw = K.fuera[k]![Math.min(ult, i)]!;
        this.f.set(fw.x, fw.y, fw.z);
        // N: the wall's outward way, square to the arm; B: across the arm, along the wall.
        this.N.copy(this.f).addScaledVector(this.T, -this.f.dot(this.T)).normalize();
        this.B.crossVectors(this.T, this.N).normalize();
        const s = r / (ANILLOS - 1);
        const gi = K.grosor[Math.min(PIEZAS_BRAZO - 1, i)]!;
        const rad = r === ANILLOS - 1 ? gi * 0.18 : (gi / 2) * (1 - 0.06 * mid) * (1 - 0.15 * s);
        for (let j = 0; j <= RADIAL; j++) {
          const th = (j / RADIAL) * Math.PI * 2;
          const cx = Math.cos(th);
          const sy = Math.sin(th);
          // A little flat against the wall, as an arm that clings.
          const ox = this.N.x * cx * 0.85 + this.B.x * sy;
          const oy = this.N.y * cx * 0.85 + this.B.y * sy;
          const oz = this.N.z * cx * 0.85 + this.B.z * sy;
          const v = r * (RADIAL + 1) + j;
          pos.setXYZ(v, this.p.x + ox * rad, this.p.y + oy * rad, this.p.z + oz * rad);
          nor.setXYZ(v, this.N.x * cx + this.B.x * sy, this.N.y * cx + this.B.y * sy, this.N.z * cx + this.B.z * sy);
        }
        // Two suckers a piece, on the curl's inner side, turned a little to the wall (it clings with them).
        if (mid && i < PIEZAS_BRAZO) {
          for (const lado of [0.35, 0.75]) {
            const sr = rad * (0.36 - 0.06 * lado);
            this.s.copy(this.B).multiplyScalar(giro * 0.82).addScaledVector(this.N, lado > 0.5 ? 0.1 : -0.55).normalize();
            const at = this.a.copy(this.p).addScaledVector(this.T, (lado - 0.5) * gi * 0.9).addScaledVector(this.s, rad * 0.8);
            this.q.setFromUnitVectors(z, this.s);
            this.m.compose(at, this.q, this.b.set(sr, sr, sr * 1.3));
            this.ventosas.setMatrixAt(n++, this.m);
          }
        }
      }
      pos.needsUpdate = true;
      nor.needsUpdate = true;
      g.computeBoundingSphere();
    });
    this.ventosas.count = n;
    this.ventosas.instanceMatrix.needsUpdate = true;
  }

  /** Its head's middle now (the live checks), in the world. */
  cabezaEn(out: THREE.Vector3): THREE.Vector3 {
    this.root.updateMatrixWorld();
    return out.copy(v3(this.K.cabeza.c)).applyMatrix4(this.root.matrixWorld);
  }
}
