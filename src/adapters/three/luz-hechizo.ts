import * as THREE from "three";
import { FOCO, conoVisible } from "./limiting-factor";

/**
 * LA LUZ DEL HECHIZO «LUZ» (T105, D137; magia/data/hechizos.ts `LUZ`, ficción). D10 (Berón 2026-12-15 00:19: «el fondo
 * marino se veía mejor en el submarino… quizás la luz debería provenir de los ojos? Y con la intensidad del submarino?»):
 * sale de **sus ojos**, dos conos hacia donde mira (su rumbo y su cabeceo), con los focos del DSV Limiting Factor por
 * defecto (limiting-factor.ts `FOCO`: el mismo color, 200 cd, 60 m, 0,42 rad, penumbra y caída) y sus conos visibles en
 * el agua; la intensidad y el alcance, los de sus ranges (domain/ajustes.ts). Los dos conos se abren un poco (nuestro),
 * como los dos grupos del submarino. Sirve en cualquier escena (la nave, el fondo de la fosa). Creada una vez; por
 * fotograma solo se mueve.
 */
/** Medio ancho entre sus ojos (m, a su talla humana) y lo que se abre cada cono hacia fuera (rad): nuestro. */
const OJO_M = 0.032;
const ABRE = 0.09;
/** Lo que se ve del cono en el agua, por metro de alcance (el del submarino: 34 m de 60). */
const CONO_POR_M = 34 / 60;

export interface LuzOjos {
  /** × la intensidad de los focos del submarino (1, la misma). */
  readonly intensidad?: number;
  /** Hasta dónde alumbra (m). */
  readonly alcanceM?: number;
  /** ¿Se ven sus ojos encendidos? (no en primera persona: están en la cámara). */
  readonly verOjos?: boolean;
  /** Su talla (× la humana). */
  readonly escala?: number;
}

export class LuzHechizo {
  readonly root = new THREE.Group();
  private readonly focos: THREE.SpotLight[] = [];
  private readonly conos: THREE.Mesh<THREE.ConeGeometry, THREE.ShaderMaterial>[] = [];
  private readonly ojos: THREE.Sprite[] = [];
  private readonly tex: THREE.CanvasTexture;
  private readonly dir = new THREE.Vector3();
  private readonly v = new THREE.Vector3();
  private readonly abajo = new THREE.Vector3(0, -1, 0);

  constructor(parent: THREE.Object3D) {
    this.root.name = "hechizo-luz";
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(240,248,255,1)");
    gr.addColorStop(0.3, "rgba(200,225,255,.6)");
    gr.addColorStop(1, "rgba(180,210,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 32);
    this.tex = new THREE.CanvasTexture(c);
    for (let i = 0; i < 2; i++) {
      const l = new THREE.SpotLight(FOCO.color, FOCO.intensidad, FOCO.distancia, FOCO.angulo, FOCO.penumbra, FOCO.decay);
      this.root.add(l, l.target);
      this.focos.push(l);
      // Un cono de 1 m que se escala a lo que alumbra.
      const cono = conoVisible(1);
      cono.frustumCulled = false;
      this.root.add(cono);
      this.conos.push(cono);
      const ojo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      this.root.add(ojo);
      this.ojos.push(ojo);
    }
    this.root.visible = false;
    parent.add(this.root);
  }

  /**
   * Encendida o no, desde sus ojos en `ojos` (x, y, z), mirando `rumbo` (adelante (−sin, −cos)) con `inclinacion` (rad,
   * arriba +): los dos conos van hacia donde mira.
   */
  update(on: boolean, ojos: { readonly x: number; readonly y: number; readonly z: number }, rumbo: number, inclinacion: number, o: LuzOjos = {}): void {
    this.root.visible = on;
    if (!on) return;
    const k = o.escala ?? 1;
    const inten = o.intensidad ?? 1;
    const alcance = o.alcanceM ?? FOCO.distancia;
    const cp = Math.cos(inclinacion);
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? -1 : 1;
      const r = rumbo - s * ABRE;
      this.dir.set(-Math.sin(r) * cp, Math.sin(inclinacion), -Math.cos(r) * cp).normalize();
      // El ojo: a un lado (su derecha es (cos, 0, −sin) del rumbo).
      const ox = ojos.x + Math.cos(rumbo) * s * OJO_M * k;
      const oz = ojos.z - Math.sin(rumbo) * s * OJO_M * k;
      const ojo = this.ojos[i]!;
      ojo.visible = o.verOjos ?? true;
      ojo.position.set(ox + this.dir.x * 0.02 * k, ojos.y + this.dir.y * 0.02 * k, oz + this.dir.z * 0.02 * k);
      ojo.scale.setScalar(0.07 * k * Math.max(0.6, Math.min(1.6, Math.sqrt(inten))));
      const l = this.focos[i]!;
      l.intensity = FOCO.intensidad * inten;
      l.distance = alcance;
      l.position.set(ox + this.dir.x * 0.1 * k, ojos.y + this.dir.y * 0.1 * k, oz + this.dir.z * 0.1 * k);
      l.target.position.copy(l.position).addScaledVector(this.dir, 20);
      // El cono que se ve: su punta en sus ojos; en primera persona, 1,5 m por detrás, para que la cámara (en sus ojos)
      // quede dentro y vea el agua iluminada alrededor, como desde la cúpula del submarino (sin el borde del cono).
      const cono = this.conos[i]!;
      cono.position.copy(l.position).addScaledVector(this.dir, o.verOjos === false ? -1.5 : 0.05 * k);
      cono.quaternion.setFromUnitVectors(this.abajo, this.v.copy(this.dir));
      cono.scale.setScalar(Math.max(2, alcance * CONO_POR_M + (o.verOjos === false ? 1.5 : 0)));
      cono.material.uniforms.brillo!.value = Math.min(2, inten);
    }
  }

  dispose(): void {
    this.root.removeFromParent();
    for (const c of this.conos) {
      c.geometry.dispose();
      c.material.dispose();
    }
    for (const o of this.ojos) o.material.dispose();
    for (const l of this.focos) l.dispose();
    this.tex.dispose();
  }
}
