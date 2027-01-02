import * as THREE from "three";

/**
 * LOS BRAZOS DE LUZ DE «SEIS MANOS» (T48; Berón 2026-12-10, D39: «creo que el hechizo de 6 brazos no ha hecho nada»;
 * magia/domain/efectos.ts `manos`). Mientras dura, a quien lo lanzó le salen cuatro brazos más, de luz del color del
 * hechizo: dos de los hombros, alzados, y dos de la cintura, hacia delante; cada uno con su brazo, su antebrazo y su mano,
 * moviéndose por turnos como quien hace varias cosas a la vez. Trepando, los cuatro se alargan hacia arriba y tiran de
 * ella; en el duelo, se adelantan a parar. Se dibujan en el mundo, alrededor de su cuerpo (sirve con cualquier figura),
 * gruesos para verse en el móvil. Un juego de mallas creado una vez; nada por fotograma.
 */
const Y = new THREE.Vector3(0, 1, 0);

interface Brazo {
  readonly brazo: THREE.Mesh;
  readonly antebrazo: THREE.Mesh;
  readonly halo: [THREE.Mesh, THREE.Mesh];
  readonly mano: THREE.Mesh;
}

export class BrazosDeLuz {
  readonly root = new THREE.Group();
  private readonly brazos: Brazo[] = [];
  private readonly nucleo: THREE.MeshBasicMaterial;
  private readonly brillo: THREE.MeshBasicMaterial;

  constructor(parent: THREE.Object3D, color: number) {
    this.root.name = "brazos-de-luz";
    this.root.visible = false;
    parent.add(this.root);
    this.nucleo = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.2), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    this.brillo = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
    const hueso = new THREE.CylinderGeometry(1, 0.85, 1, 10);
    const bola = new THREE.SphereGeometry(1, 12, 8);
    for (let i = 0; i < 4; i++) {
      const m = (g: THREE.BufferGeometry, mat: THREE.Material) => {
        const o = new THREE.Mesh(g, mat);
        o.frustumCulled = false;
        this.root.add(o);
        return o;
      };
      this.brazos.push({ brazo: m(hueso, this.nucleo), antebrazo: m(hueso, this.nucleo), halo: [m(hueso, this.brillo), m(hueso, this.brillo)], mano: m(bola, this.nucleo) });
    }
  }

  /**
   * Cada fotograma: `on` si el hechizo dura (le queda `queda` s), sus pies `p`, hacia dónde mira su cuerpo `rumbo`
   * (adelante (−sin, −cos)), su alto `alto` m y el reloj `t`; `trepando` o `parando` (el duelo) cambian el gesto.
   */
  update(on: boolean, p: { x: number; y: number; z: number }, rumbo: number, alto: number, t: number, o: { queda?: number; trepando?: boolean; parando?: boolean } = {}): void {
    this.root.visible = on;
    if (!on) return;
    // Al acabar se apagan en el último segundo.
    const fade = Math.min(1, Math.max(0, o.queda ?? 1));
    this.nucleo.opacity = 0.95 * fade;
    this.brillo.opacity = 0.35 * fade;
    const f = new THREE.Vector3(-Math.sin(rumbo), 0, -Math.cos(rumbo));
    const r = new THREE.Vector3(Math.cos(rumbo), 0, -Math.sin(rumbo));
    const k = alto / 1.6;
    const grueso = 0.05 * k;
    const local = (x: number, y: number, z: number) => new THREE.Vector3().addScaledVector(r, x).addScaledVector(Y, y).addScaledVector(f, z);
    const base = new THREE.Vector3(p.x, p.y, p.z);
    this.brazos.forEach((b, i) => {
      const lado = i % 2 === 0 ? -1 : 1;
      const arriba = i < 2;
      // Cada brazo con su turno: unos alcanzan mientras otros recogen (varias cosas a la vez).
      const ph = t * 3.2 + i * 1.7;
      const s = Math.sin(ph);
      const hombro = base.clone().add(local(lado * 0.2 * k, (arriba ? 1.3 : 0.98) * k, -0.04 * k));
      let dir: THREE.Vector3;
      let codo: THREE.Vector3;
      if (o.trepando) {
        // Trepando, los cuatro arriba, tirando de ella por turnos.
        dir = local(lado * (arriba ? 0.35 : 0.55), 1, 0.35 + 0.15 * s);
        codo = local(lado * 0.1, 1, 0.5);
      } else if (o.parando) {
        // En el duelo, delante, abiertos para parar.
        dir = local(lado * (0.55 + 0.2 * s), arriba ? 0.45 : -0.05, 1);
        codo = local(lado * 0.2, arriba ? 0.6 : 0.2, 1);
      } else if (arriba) {
        dir = local(lado * 0.85, 0.75 + 0.35 * s, 0.25);
        codo = local(lado * 0.3, 1, 0.35 + 0.4 * Math.max(0, s));
      } else {
        dir = local(lado * 0.8, -0.15 + 0.3 * s, 0.55);
        codo = local(lado * 0.15, 0.25 * s, 1);
      }
      const largo = (o.trepando ? 0.42 : 0.34) * k;
      const a = hombro.clone().addScaledVector(dir.normalize(), largo);
      const m = a.clone().addScaledVector(codo.normalize(), largo * 0.95);
      this.hueso(b.brazo, hombro, a, grueso);
      this.hueso(b.halo[0], hombro, a, grueso * 2.4);
      this.hueso(b.antebrazo, a, m, grueso * 0.85);
      this.hueso(b.halo[1], a, m, grueso * 2.1);
      b.mano.position.copy(m);
      b.mano.scale.setScalar(grueso * 1.7 * (1 + 0.15 * Math.max(0, Math.sin(ph * 2))));
    });
  }

  private hueso(o: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number): void {
    const d = b.clone().sub(a);
    const l = d.length();
    o.position.copy(a).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(Y, d.divideScalar(l || 1));
    o.scale.set(r, l, r);
  }
}
