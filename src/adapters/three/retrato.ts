import * as THREE from "three";
import { personFigure, type CubeFigure } from "./interior/figure";
import { figuraJugadora, lookJugadora } from "./jugadora";
import { faceZ } from "./interior/figure-parts";
import { lookOf, type Look } from "@modules/sanctuary-one/data/looks";
import { bocaEn, parpadoEn, type Expresion } from "@modules/cinematicas/domain/dialogo";

/**
 * EL RETRATO DEL ÁREA DE DIÁLOGO (T74; Berón 2026-12-11: «una ventana que muestra la cara del personaje del jugador en
 * 3d… también se podría usar esta ui para mostrar caras de otros personajes articulando y mostrando expresiones»; el
 * modelo de Warcraft III). La cabeza de verdad del personaje (la misma figura esculpida del juego, interior/figure.ts)
 * en su propio lienzo pequeño, con una boca que se abre al hablar, párpados que parpadean y la cabeza que asiente,
 * se ladea o se echa atrás según la expresión. Solo se dibuja mientras se ve.
 */
interface Cara {
  readonly fig: CubeFigure;
  readonly boca: THREE.Mesh;
  readonly parpados: THREE.Mesh[];
  readonly my: number;
  readonly ey: number;
}

const ESFERA = new THREE.SphereGeometry(1, 16, 10);

export class Retrato {
  readonly canvas = document.createElement("canvas");
  private renderer?: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(20, 1, 0.05, 20);
  private readonly caras = new Map<string, Cara>();
  private cara?: Cara;

  constructor() {
    this.canvas.className = "retrato";
    this.scene.background = new THREE.Color(0x1b2026);
    this.scene.add(new THREE.HemisphereLight(0xfff4e6, 0x30343c, 1.6));
    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(0.6, 1.2, 1.5);
    this.scene.add(sol);
  }

  /** Pone la cara de `quien` (Doménica, la Magnate o cualquiera por su nombre). */
  mostrar(quien: string): void {
    let c = this.caras.get(quien);
    if (!c) {
      c = this.hacer(quien);
      this.caras.set(quien, c);
    }
    if (this.cara === c) return;
    if (this.cara) this.scene.remove(this.cara.fig.root);
    this.cara = c;
    this.scene.add(c.fig.root);
  }

  /** Un fotograma: `t` el reloj, `hablando` si mueve la boca. */
  frame(t: number, hablando: boolean, e: Expresion = "neutra"): void {
    const c = this.cara;
    if (!c) return;
    const r = this.lienzo();
    if (!r) return;
    const boca = bocaEn(t, hablando);
    c.boca.scale.y = 0.0012 + 0.0095 * boca;
    c.boca.scale.x = (e === "sonrisa" ? 0.024 : e === "sorpresa" ? 0.014 : 0.019) * (1 - boca * 0.15);
    if (e === "sorpresa") c.boca.scale.y = Math.max(c.boca.scale.y, 0.007);
    const p = parpadoEn(t, e);
    for (const l of c.parpados) {
      l.scale.y = Math.max(0.001, 0.02 * p);
      l.position.y = c.ey + 0.02 * (1 - p);
    }
    // La cabeza: un vaivén vivo; asiente al hablar; se echa atrás (sorpresa), se ladea (pensativa).
    const h = c.fig.cabeza;
    h.rotation.x = Math.sin(t * 0.9) * 0.03 + (hablando ? Math.sin(t * 4.1) * 0.035 : 0) + (e === "sorpresa" ? -0.12 : e === "pensativa" ? 0.08 : 0);
    h.rotation.y = Math.sin(t * 0.6 + 1) * 0.06;
    h.rotation.z = e === "pensativa" ? 0.14 : e === "sonrisa" ? -0.05 : 0;
    this.encuadrar(c);
    r.render(this.scene, this.camera);
  }

  dispose(): void {
    this.renderer?.dispose();
    this.renderer = undefined;
  }

  private lienzo(): THREE.WebGLRenderer | undefined {
    const w = this.canvas.clientWidth;
    const hh = this.canvas.clientHeight;
    if (!w || !hh) return undefined;
    if (!this.renderer) {
      try {
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
      } catch {
        return undefined;
      }
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.renderer.getPixelRatio() !== pr) this.renderer.setPixelRatio(pr);
    const s = this.renderer.getSize(new THREE.Vector2());
    if (s.x !== w || s.y !== hh) {
      this.renderer.setSize(w, hh, false);
      this.camera.aspect = w / hh;
      this.camera.updateProjectionMatrix();
    }
    return this.renderer;
  }

  /** La cámara delante de su cara, a la altura de los ojos. */
  private encuadrar(c: Cara): void {
    c.fig.root.updateMatrixWorld(true);
    const h = c.fig.cabeza;
    // Sin el giro de la expresión: la cámara mira la cabeza quieta y la cabeza se mueve en el cuadro.
    const rx = h.rotation.x, ry = h.rotation.y, rz = h.rotation.z;
    h.rotation.set(0, 0, 0);
    h.updateMatrixWorld(true);
    const centro = h.localToWorld(new THREE.Vector3(0, 0.1, 0));
    const frente = h.localToWorld(new THREE.Vector3(0, 0.1, 1)).sub(centro).normalize();
    const escala = h.getWorldScale(new THREE.Vector3()).x;
    h.rotation.set(rx, ry, rz);
    h.updateMatrixWorld(true);
    this.camera.position.copy(centro).addScaledVector(frente, 0.95 * escala);
    this.camera.position.y += 0.02 * escala;
    this.camera.lookAt(centro);
  }

  private hacer(quien: string): Cara {
    const fig = quien === "Doménica" ? figuraJugadora(1, false) : personFigure(quien, false);
    fig.pose("stand");
    const look: Look = quien === "Doménica" ? lookJugadora() : lookOf(quien);
    const jaw = look.jaw;
    const fem = !!look.feminine;
    const h = fig.cabeza;
    // La boca: oscura, entre los labios (se abre en alto al hablar).
    const my = 0.069;
    const boca = new THREE.Mesh(ESFERA, new THREE.MeshStandardMaterial({ color: 0x3a1418, roughness: 0.9 }));
    boca.position.set(0, my, faceZ(0, my, jaw) + 0.006);
    boca.scale.set(0.019, 0.0012, 0.005);
    h.add(boca);
    // Los párpados: de su piel, bajan desde la ceja sobre cada ojo.
    const ey = 0.136;
    const piel = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.8 });
    const parpados: THREE.Mesh[] = [];
    for (const side of [1, -1]) {
      const ex = 0.037 * side;
      const l = new THREE.Mesh(ESFERA, piel);
      l.position.set(ex, ey, faceZ(ex, ey, jaw) + 0.003);
      l.rotation.y = 0.32 * side;
      l.scale.set(fem ? 0.022 : 0.021, 0.001, 0.011);
      h.add(l);
      parpados.push(l);
    }
    return { fig, boca, parpados, my, ey };
  }
}
