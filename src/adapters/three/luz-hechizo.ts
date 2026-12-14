import * as THREE from "three";

/**
 * LA LUZ DEL HECHIZO «LUZ» (T105, D137; magia/data/hechizos.ts `LUZ`, ficción): mientras está activo, una bola de luz
 * cálida flota sobre su hombro y alumbra alrededor de ella hasta `radioM` (una luz puntual, sin sombras, más un halo
 * que se ve en el agua oscura). Sirve en cualquier escena (la nave, el fondo de la fosa). Creada una vez; por fotograma
 * solo se mueve y late.
 */
const COLOR = 0xfff0c8;

export class LuzHechizo {
  readonly root = new THREE.Group();
  private readonly luz: THREE.PointLight;
  private readonly bola: THREE.Mesh;
  private readonly halo: THREE.Sprite;

  constructor(parent: THREE.Object3D, radioM = 30, intensidad = 8) {
    this.root.name = "hechizo-luz";
    this.luz = new THREE.PointLight(COLOR, intensidad, radioM, 1.2);
    this.bola = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshBasicMaterial({ color: COLOR, fog: false }));
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,244,210,1)");
    gr.addColorStop(0.25, "rgba(255,230,170,.55)");
    gr.addColorStop(1, "rgba(255,220,150,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.halo.scale.setScalar(0.9);
    this.root.add(this.luz, this.bola, this.halo);
    this.root.visible = false;
    parent.add(this.root);
  }

  /** Encendida o no, sobre su hombro derecho (`alto`: su altura) en (x, y, z), mirando `rumbo`. */
  update(on: boolean, p: { readonly x: number; readonly y: number; readonly z: number }, alto: number, rumbo: number, t: number): void {
    this.root.visible = on;
    if (!on) return;
    const k = Math.max(0.6, alto / 1.6);
    // A su derecha (su rumbo mira a −z con rumbo 0) y un poco por encima de la cabeza.
    this.root.position.set(p.x + Math.cos(rumbo) * 0.5 * k, p.y + alto * 1.08 + Math.sin(t * 1.8) * 0.06 * k, p.z - Math.sin(rumbo) * 0.5 * k);
    this.halo.scale.setScalar(0.9 * k * (1 + 0.06 * Math.sin(t * 3.1)));
    this.bola.scale.setScalar(k);
  }

  /** La distancia a la que alumbra (m). */
  set alcance(m: number) {
    this.luz.distance = m;
  }

  dispose(): void {
    this.root.removeFromParent();
    this.bola.geometry.dispose();
    (this.bola.material as THREE.Material).dispose();
    this.halo.material.map?.dispose();
    this.halo.material.dispose();
  }
}
