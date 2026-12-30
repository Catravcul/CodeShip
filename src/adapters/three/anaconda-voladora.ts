import * as THREE from "three";

/**
 * THE GUARDIAN ANACONDA FLYING OVER THE AMAZON (Berón 2026-12-17: «los guardianes tienen el grimorio de la magnate
 * activado porque son hechiceros de máximo nivel, de modo que la anaconda puede volar sobre el amazonas»). The 1's
 * protector at her guardian size (3,6 km long, 160 m thick: s1-anaconda.ts, fauna/data/morfologia/anaconda.ts) swims
 * through the air in a wide ring over the selva, undulating as she does in the water, with the spells' glow along her
 * (the magnate grimorio's colour). A tube along her way, rebuilt every frame (one mesh), and her head; drawn past the
 * mist (fog off) so she is seen from under the canopy's gaps.
 */
export const LARGO_M = 3600;
export const GROSOR_M = 160;
const N = 160;
const LADOS = 12;

export class AnacondaVoladora {
  readonly root = new THREE.Group();
  private readonly tubo: THREE.Mesh;
  private readonly pos: Float32Array;
  private readonly cabeza: THREE.Group;
  private t = 0;

  constructor(
    /** Her ring: centre, radius and height over the river, m. */
    private readonly anillo = { x: 0, z: 0, r: 2600, y: 1100 },
    /** Or her own round: where her body's line is at s m along it (e.g. modules/selva/domain/guardiana.ts), and her speed. */
    private readonly ruta?: { readonly en: (s: number) => { x: number; y: number; z: number }; readonly velocidadMs: number; readonly inicioS?: number },
  ) {
    this.t = (ruta?.inicioS ?? 0) / (ruta?.velocidadMs ?? 1);
    this.root.name = "anaconda-guardiana";
    this.pos = new Float32Array(N * LADOS * 3);
    const col = new Float32Array(N * LADOS * 3);
    const c = new THREE.Color();
    for (let i = 0; i < N; i++)
      for (let k = 0; k < LADOS; k++) {
        const th = (k / LADOS) * Math.PI * 2;
        // Olive back with black blotches in two rows, yellow belly (the library's colours).
        const vientre = Math.sin(th) < -0.55;
        const mancha = !vientre && Math.sin(i * 0.9 + (Math.cos(th) > 0 ? 0 : 1.6)) > 0.55;
        c.setHex(vientre ? 0xc9b44a : mancha ? 0x15170e : 0x5a6a2c);
        col.set([c.r, c.g, c.b], (i * LADOS + k) * 3);
      }
    const idx: number[] = [];
    for (let i = 0; i < N - 1; i++)
      for (let k = 0; k < LADOS; k++) {
        const a = i * LADOS + k;
        const b = i * LADOS + ((k + 1) % LADOS);
        idx.push(a, a + LADOS, b, b, a + LADOS, b + LADOS);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    this.tubo = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, fog: false, emissive: 0x2a1a50, emissiveIntensity: 0.25 }));
    this.tubo.frustumCulled = false;
    this.root.add(this.tubo);
    // Her head: wide, flat, with the eyes on top and her pale stripe behind them.
    this.cabeza = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: 0x4e5826, roughness: 0.5, fog: false });
    const craneo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m);
    craneo.scale.set(GROSOR_M * 0.62, GROSOR_M * 0.4, GROSOR_M * 1.15);
    this.cabeza.add(craneo);
    for (const s of [-1, 1]) {
      const ojo = new THREE.Mesh(new THREE.SphereGeometry(GROSOR_M * 0.08, 12, 8), new THREE.MeshStandardMaterial({ color: 0xe0c030, emissive: 0x403000, fog: false }));
      ojo.position.set(s * GROSOR_M * 0.42, GROSOR_M * 0.22, GROSOR_M * 0.5);
      const raya = new THREE.Mesh(new THREE.BoxGeometry(GROSOR_M * 0.06, GROSOR_M * 0.04, GROSOR_M * 0.9), new THREE.MeshStandardMaterial({ color: 0xd2b45a, fog: false }));
      raya.position.set(s * GROSOR_M * 0.48, GROSOR_M * 0.2, -GROSOR_M * 0.1);
      this.cabeza.add(ojo, raya);
    }
    this.root.add(this.cabeza);
  }

  /** Her body's centre line at u (m from her snout) at time t. */
  private en(u: number, t: number): THREE.Vector3 {
    if (this.ruta) {
      const q = this.ruta.en(t * this.ruta.velocidadMs - u);
      return new THREE.Vector3(q.x, q.y + Math.sin((t * this.ruta.velocidadMs - u) / 380) * 25, q.z);
    }
    const A = this.anillo;
    // She flies at ~12 m/s (her swim, NADA_ANACONDA order), round her ring.
    const s = t * 12 - u;
    const a = s / A.r;
    const r = A.r + Math.sin(s / 260) * 140;
    return new THREE.Vector3(A.x + Math.cos(a) * r, A.y + Math.sin(s / 380) * 160, A.z + Math.sin(a) * r);
  }

  /** The line of her body, from her snout to her tail, for her power (poder-guardian.ts). */
  espina(out: THREE.Vector3[]): boolean {
    out.forEach((p, i) => p.copy(this.en((LARGO_M * i) / (out.length - 1), this.t)));
    return true;
  }

  /** Where her head is now (to look at her). */
  get cabezaEn(): THREE.Vector3 {
    return this.cabeza.position;
  }

  /** The clock of her way, s (for who goes with her). */
  get reloj(): number {
    return this.t;
  }

  frame(dt: number): void {
    this.t += dt;
    const t = this.t;
    const paso = LARGO_M / (N - 1);
    const p = new THREE.Vector3();
    const q = new THREE.Vector3();
    const lado = new THREE.Vector3();
    const arriba = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const u = 0.45 * GROSOR_M + i * paso;
      p.copy(this.en(u, t));
      q.copy(this.en(u + paso, t));
      const dir = p.clone().sub(q).normalize();
      lado.crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
      arriba.crossVectors(lado, dir).normalize();
      // Thick in the middle, a tapered tail.
      const k = i / (N - 1);
      const w = (GROSOR_M / 2) * (k < 0.08 ? 0.75 + k * 3 : Math.max(0.12, 1 - Math.max(0, k - 0.55) * 1.9));
      for (let j = 0; j < LADOS; j++) {
        const th = (j / LADOS) * Math.PI * 2;
        const v = p.clone().addScaledVector(lado, Math.cos(th) * w).addScaledVector(arriba, Math.sin(th) * w * 0.85);
        this.pos.set([v.x, v.y, v.z], (i * LADOS + j) * 3);
      }
    }
    const geo = this.tubo.geometry;
    (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    geo.computeVertexNormals();
    const h = this.en(0, t);
    const d = this.en(-GROSOR_M, t);
    this.cabeza.position.copy(h);
    this.cabeza.lookAt(d);
  }
}
