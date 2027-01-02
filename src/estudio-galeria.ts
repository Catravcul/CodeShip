import * as THREE from "three";
import type { MarcoCatalogo } from "./ui/catalogo-marco";
import { mapGestures } from "./ui/map-gestures";

/**
 * THE STAGE OF A CATALOGUE of figures (the people's, personas-galeria.ts, and the guardians', guardianes-galeria.ts): its
 * canvas in the catalogues' frame, its lights, the ringed floor and a camera that goes round what is shown. Turned with a
 * finger and brought nearer with a pinch or the wheel (reglas.md §5.7); left alone, it turns by itself.
 */
const FOV = 40;
/** How long after the last touch it turns by itself again (ms). */
const REPOSO_MS = 4000;

export class EstudioGaleria {
  readonly escena = new THREE.Scene();
  readonly orb = { th: 0.5, ph: 1.3, r: 3.6 };
  /** What the camera goes round. */
  readonly mira = new THREE.Vector3(0, 0.95, 0);
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  private readonly camara = new THREE.PerspectiveCamera(FOV, 1, 0.01, 200);
  private readonly rejilla = new THREE.PolarGridHelper(6, 12, 6, 64, 0xb98f4a, 0x4d7383);
  private readonly suelo = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.ShadowMaterial({ opacity: 0.45 }));
  private tocado = 0;

  constructor(private readonly marco: MarcoCatalogo) {
    const { renderer, escena, camara } = this;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    marco.lienzo.appendChild(renderer.domElement);
    escena.add(new THREE.HemisphereLight(0xdfefff, 0x3a3428, 1.6));
    const sol = new THREE.DirectionalLight(0xffffff, 2.2);
    sol.position.set(3, 7, 5);
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 });
    escena.add(sol, sol.target);
    // The floor, that fades out round her (some behaviours walk over it).
    this.suelo.rotation.x = -Math.PI / 2;
    this.suelo.position.y = 0.004;
    this.suelo.receiveShadow = true;
    const m = this.rejilla.material as THREE.Material;
    m.transparent = true;
    m.opacity = 0.45;
    escena.add(this.suelo, this.rejilla);

    mapGestures(renderer.domElement, {
      rotate: (dx, dy) => {
        this.tocado = performance.now();
        this.orb.th -= dx * 0.008;
        this.orb.ph = Math.min(1.55, Math.max(0.15, this.orb.ph - dy * 0.006));
      },
      zoom: (f) => this.acerca(f),
      tap: () => {},
    });
    renderer.domElement.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.acerca(1 - Math.sign(e.deltaY) * 0.1);
    });
    marco.alMedir(() => {
      renderer.setSize(marco.ancho, marco.alto);
      camara.aspect = marco.ancho / marco.alto;
      camara.updateProjectionMatrix();
    });
  }

  /** `f` > 1 comes closer. */
  acerca(f: number): void {
    this.tocado = performance.now();
    this.orb.r = Math.min(30, Math.max(1, this.orb.r / f));
  }

  /** From how far a ball of this radius is seen whole (m). */
  lejos(radio: number): number {
    const v = (FOV * Math.PI) / 360;
    return radio / Math.sin(Math.min(v, Math.atan(Math.tan(v) * this.camara.aspect)));
  }

  /** Whether there is ground under it (not under who flies or swims). */
  conSuelo(si: boolean): void {
    this.suelo.visible = this.rejilla.visible = si;
  }

  /** The camera as asked for, and it stays there (the live checks). */
  fija(th: number, ph: number, r: number): void {
    Object.assign(this.orb, { th, ph, r });
    this.tocado = performance.now() + 1e9;
  }

  /** Each frame; `gira`: whether it may turn by itself; `ve`: whether there is something to see yet. */
  dibuja(gira: boolean, ve: boolean): void {
    const { orb, mira, camara } = this;
    if (gira && this.marco.gira && performance.now() - this.tocado > REPOSO_MS) orb.th += 0.002;
    camara.position.set(mira.x + orb.r * Math.sin(orb.ph) * Math.sin(orb.th), mira.y + orb.r * Math.cos(orb.ph), mira.z + orb.r * Math.sin(orb.ph) * Math.cos(orb.th));
    camara.lookAt(mira);
    if (ve) this.renderer.render(this.escena, camara);
  }

  /** `paso`, every frame, with the seconds since the last one. */
  arranca(paso: (dt: number) => void): void {
    let antes = performance.now();
    this.renderer.setAnimationLoop(() => {
      const ahora = performance.now();
      paso(Math.min(0.05, (ahora - antes) / 1000));
      antes = ahora;
    });
  }
}

/** Everything solid under `raiz` casts its shadow on the floor (what is seen through, wind or light, does not). */
export function conSombra(raiz: THREE.Object3D): void {
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) o.castShadow = ![m.material].flat().some((x) => x.transparent);
  });
}
