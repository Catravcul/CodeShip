import * as THREE from "three";
import { DRAGON_HIELO, ESCULTURA_DRAGON_HIELO, FLECO_DRAGON_HIELO, largoCarambano, posePosadoDragonHielo } from "@modules/fauna/data/morfologia/dragon-hielo";
import { ESCALA_DRAGON_HIELO, POSADERO_DRAGON_HIELO, posaderoDragonHielo } from "@modules/polo/data/dragon-hielo";
import type { RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import type { Ancla } from "@modules/fauna/domain/escultura";
import { DragonVista } from "./s3-dragon";

/** Its frost breath: so many grains, flowing out of its mouth this far (L) in this long (s). */
const ALIENTO = { granos: 160, largo: 0.55, vida: 2.2, abre: 0.22 } as const;
/** The sea's height at its perch (m): its floe floats there (domain/hielo.ts: the sea at 0 m). */
const MAR_Y = 0;
/** Its floe's freeboard (m): a thick multi-year floe stands a few metres out of the sea (Timco y Weeks 2010, Cold Reg. Sci. Technol. 60: 107). */
const TEMPANO_M = 6;

/**
 * EL DRAGÓN DE HIELO DIBUJADO (Berón 2026-12-18, «idéntico a la foto»): el dragón del 3 (`DragonVista`: su esqueleto,
 * su vuelo, su baile y su cara de juego, O14) con el cuerpo esculpido de hielo (dragon-hielo.ts); de su boca, el aliento
 * de escarcha cian de la foto; de las alas, la barbilla, el cuello y el pecho, su fleco de carámbanos, que cuelgan
 * siempre hacia abajo (`FLECO_DRAGON_HIELO`: se recolocan cada fotograma, vuele o esté sentado). En su descanso baja a
 * sentarse en su témpano como en la foto (`posePosadoDragonHielo`, `POSADERO_DRAGON_HIELO`). Lo ve entero de lejos, sin
 * la bruma del polo (está fuera de la ventisca): nada suyo lleva niebla.
 */
export class DragonHieloVista {
  readonly vista: DragonVista;
  /** It, its fringe of icicles and its floe (in the scene's frame: add it as it is). */
  readonly root = new THREE.Group();
  readonly fleco: THREE.InstancedMesh;
  readonly tempano: THREE.Mesh;
  private readonly aliento: THREE.Points;
  private readonly semillas: Float32Array;
  private readonly carambanos: { readonly de: Ancla; readonly a: Ancla; readonly u: number; readonly largo: number; readonly r: number }[] = [];
  private readonly v = new THREE.Vector3();
  private readonly w = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();

  constructor(ronda: RondaDragon) {
    const sitio = posaderoDragonHielo(ronda);
    const k = ESCALA_DRAGON_HIELO;
    this.vista = new DragonVista(ronda, {
      morf: DRAGON_HIELO,
      escala: k,
      nombre: "dragon-hielo",
      escultura: ESCULTURA_DRAGON_HIELO,
      boca: 0.08,
      posar: { pose: posePosadoDragonHielo, en: { x: sitio.x, y: MAR_Y + TEMPANO_M, z: sitio.z }, mira: sitio.mira, bajaS: POSADERO_DRAGON_HIELO.bajaS, label: POSADERO_DRAGON_HIELO.label },
    });
    this.root.name = "dragon-hielo-todo";
    this.root.add(this.vista.root);
    // The icicles: one cone each (its tip down), placed in the world every frame.
    for (const f of FLECO_DRAGON_HIELO) for (let i = 0; i < f.n; i++) this.carambanos.push({ de: f.de, a: f.a, u: f.n === 1 ? 0.5 : i / (f.n - 1), largo: largoCarambano(f, i), r: f.r });
    const cono = new THREE.ConeGeometry(1, 1, 6, 1, true).rotateX(Math.PI).translate(0, -0.5, 0);
    const hielo = new THREE.MeshStandardMaterial({ color: 0xdff5ff, roughness: 0.05, transparent: true, opacity: 0.8, emissive: 0x9fe6ff, emissiveIntensity: 0.12, side: THREE.DoubleSide, fog: false });
    this.fleco = new THREE.InstancedMesh(cono, hielo, this.carambanos.length);
    this.fleco.name = "fleco-carambanos";
    this.fleco.frustumCulled = false;
    this.root.add(this.fleco);
    // Its floe: a flat pan of snowy sea ice under it (the photo's snow), as wide as its body and tail lying round.
    this.vista.root.updateMatrixWorld(true);
    const lt = 0.95 * this.vista.root.getObjectByName("columna-0")!.getWorldScale(this.v).x;
    this.tempano = new THREE.Mesh(
      new THREE.CylinderGeometry(lt, lt * 1.04, TEMPANO_M, 40),
      new THREE.MeshStandardMaterial({ color: 0xeef5fb, roughness: 0.85, fog: false }),
    );
    this.tempano.name = "tempano-dragon";
    this.tempano.position.set(sitio.x, MAR_Y + TEMPANO_M / 2, sitio.z);
    this.root.add(this.tempano);
    this.vista.root.traverse((n) => {
      const m = (n as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const q of Array.isArray(m) ? m : m ? [m] : []) {
        (q as THREE.MeshStandardMaterial).fog = false;
        q.needsUpdate = true;
      }
    });
    // The breath, in the skull's frame (L units: the figure's scale makes them metres).
    const pos = new Float32Array(ALIENTO.granos * 3);
    this.semillas = new Float32Array(ALIENTO.granos * 3);
    for (let i = 0; i < ALIENTO.granos; i++) {
      this.semillas[i * 3] = Math.random();
      this.semillas[i * 3 + 1] = Math.random() * Math.PI * 2;
      this.semillas[i * 3 + 2] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.aliento = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x9ff4ff, size: 0.03, sizeAttenuation: true, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.aliento.frustumCulled = false;
    this.aliento.name = "aliento-escarcha";
    this.vista.root.getObjectByName("craneo")?.add(this.aliento);
  }

  private mundo(a: Ancla, out: THREE.Vector3): THREE.Vector3 {
    const n = this.vista.root.getObjectByName(a.hueso);
    out.set(a.en[0], a.en[1], a.en[2]);
    return n ? n.localToWorld(out) : out;
  }

  /** Each frame, at the scene's clock (s). */
  update(t: number): void {
    this.vista.update(t);
    // The fringe: each icicle from its point on the bones, straight down (the root group is the scene's frame).
    this.vista.root.updateMatrixWorld(true);
    // L units to metres: the figure's own scale (its bones' frames carry it).
    const k = this.vista.root.getObjectByName("columna-0")!.getWorldScale(this.w).x / this.root.getWorldScale(this.v).x;
    const inv = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    this.carambanos.forEach((c, i) => {
      this.mundo(c.de, this.v);
      this.mundo(c.a, this.w);
      this.v.lerp(this.w, c.u).applyMatrix4(inv);
      this.m.makeScale(c.r * k, c.largo * k, c.r * k).setPosition(this.v);
      this.fleco.setMatrixAt(i, this.m);
    });
    this.fleco.instanceMatrix.needsUpdate = true;
    const p = this.aliento.geometry.getAttribute("position") as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    for (let i = 0; i < ALIENTO.granos; i++) {
      const s = this.semillas;
      const u = (t / ALIENTO.vida + s[i * 3]!) % 1;
      const r = ALIENTO.abre * u * (0.3 + 0.7 * s[i * 3 + 2]!);
      // From between the jaws (the snout's tip, 0,2 L ahead), forward and spreading, drifting down a little as it cools.
      a[i * 3] = Math.cos(s[i * 3 + 1]!) * r * 0.5;
      a[i * 3 + 1] = -0.02 + Math.sin(s[i * 3 + 1]!) * r * 0.35 - 0.05 * u * u;
      a[i * 3 + 2] = 0.19 + ALIENTO.largo * u;
    }
    p.needsUpdate = true;
  }
}
