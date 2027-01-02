import * as THREE from "three";
import type { Animo } from "@modules/macrocosmos/domain/ficha";
import { HABLA_S, gestoRetrato } from "@modules/macrocosmos/domain/gesto-retrato";
import type { Busto } from "./bustos";

/**
 * THE FACE IN A UNIT'S FRAME (docs/design/macrocosmos.md §7.12): a small canvas of its own beside the war's, some thirty
 * times a second and only while it is on the page, over whatever colour is behind it (its side's). The last faces looked
 * at are kept; of the others, what the graphics card holds is let go.
 */
const FOV = 20;
const GUARDA = 3;
const CADA_S = 1 / 32;
/** So long after a face that did not come, it is asked for again (ms). */
const REINTENTA_MS = 6000;

export class RetratoGuerra {
  readonly canvas = document.createElement("canvas");
  private renderer?: THREE.WebGLRenderer;
  private readonly escena = new THREE.Scene();
  private readonly camara = new THREE.PerspectiveCamera(FOV, 1, 0.01, 100);
  private readonly bustos = new Map<string, Promise<Busto | undefined>>();
  private clave = "";
  /** The key of the bust on show, and the person it is of whatever they wear. */
  private puesta = "";
  private persona = "";
  private busto?: Busto;
  private antes = 0;
  private t = 0;
  private desde = 0;
  /** Where the camera looks and how much it takes in, following it softly. */
  private readonly centro = new THREE.Vector3();
  private alto = 0;
  private viva = true;

  constructor() {
    this.canvas.className = "gu-retrato";
    this.canvas.setAttribute("aria-hidden", "true");
    const sol = new THREE.DirectionalLight(0xfff0da, 2.4);
    sol.position.set(1.6, 2.2, 3);
    const contra = new THREE.DirectionalLight(0x9cc4ff, 1.6);
    contra.position.set(-2.5, 2, -2.5);
    this.escena.add(new THREE.HemisphereLight(0xfff4e6, 0x46505c, 1.7), sol, contra);
  }

  /** Whose face is on show; "" while it comes. */
  get quien(): string {
    return this.busto && this.puesta === this.clave ? this.clave : "";
  }

  /**
   * Shows this one, made by `crea` if it is not among the last ones seen. It answers with a nod. `persona`: who it is
   * whatever they wear; if only the clothes change, the face stays until the new ones are ready.
   */
  muestra(clave: string, crea: () => Promise<Busto>, persona = clave): void {
    if (clave === this.clave) return;
    this.clave = clave;
    if (persona !== this.persona) this.quita();
    this.persona = persona;
    let b = this.bustos.get(clave);
    if (!b) {
      b = crea().catch((err: unknown) => {
        console.warn("retrato:", clave, err);
        this.bustos.delete(clave);
        // Still looked at, it is asked for again, but not at each redraw.
        setTimeout(() => this.clave === clave && this.puesta !== clave && (this.clave = ""), REINTENTA_MS);
        return undefined;
      });
    } else this.bustos.delete(clave);
    this.bustos.set(clave, b);
    while (this.bustos.size > GUARDA) {
      // (The one on show stays.)
      const [vieja, x] = [...this.bustos].find(([c]) => c !== this.puesta)!;
      this.bustos.delete(vieja);
      void x.then((y) => y && libera(y));
    }
    void b.then((x) => (x && this.viva && this.clave === clave ? this.prepara(x, clave) : undefined));
  }

  /** It answers again: whoever is looked at was tapped. */
  saluda(): void {
    this.desde = this.t;
  }

  private async prepara(x: Busto, clave: string): Promise<void> {
    const r = this.lienzo();
    if (!r) return;
    x.frame(0, 0, "paz", gestoRetrato(0, "paz"));
    // Its programs, before it is put on show: the war does not stop for them.
    await r.compileAsync(x.root, this.camara, this.escena).catch(() => undefined);
    if (!this.viva || this.clave !== clave) return;
    const cambiada = !!this.busto;
    this.busto?.root.removeFromParent();
    this.busto = x;
    this.puesta = clave;
    this.escena.add(x.root);
    if (cambiada) return;
    this.alto = 0;
    this.saluda();
  }

  private quita(): void {
    this.busto?.root.removeFromParent();
    this.busto = undefined;
    this.puesta = "";
    this.canvas.classList.remove("viva");
  }

  frame(ahora: number, animo: Animo): void {
    const dt = Math.min(0.1, (ahora - this.antes) / 1000);
    if (dt < CADA_S && dt >= 0) return;
    this.antes = ahora;
    const b = this.busto;
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const r = this.renderer;
    if (!b || !r || !w || !h) return;
    this.t += dt;
    b.frame(this.t, dt, animo, gestoRetrato(this.t, animo, Math.max(0, 1 - (this.t - this.desde) / HABLA_S)));
    b.root.updateMatrixWorld(true);
    const c = new THREE.Vector3();
    const alto = b.mira(c);
    const k = this.alto ? 1 - Math.exp(-7 * dt) : 1;
    this.centro.lerp(c, k);
    this.alto += (alto - this.alto) * k;
    const lejos = this.alto / 2 / Math.tan((FOV * Math.PI) / 360);
    this.camara.position.set(Math.sin(b.lado) * lejos, 0.06 * this.alto, Math.cos(b.lado) * lejos).add(this.centro);
    this.camara.lookAt(this.centro);
    this.camara.near = lejos * 0.2;
    this.camara.far = lejos * 6;
    this.camara.aspect = w / h;
    this.camara.updateProjectionMatrix();
    const s = r.getSize(new THREE.Vector2());
    if (s.x !== w || s.y !== h) r.setSize(w, h, false);
    r.toneMappingExposure = b.luz ?? 1;
    r.render(this.escena, this.camara);
    this.canvas.classList.add("viva");
  }

  private lienzo(): THREE.WebGLRenderer | undefined {
    if (this.renderer) return this.renderer;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
      this.renderer.toneMapping = THREE.LinearToneMapping;
      this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    } catch (err) {
      // Without another canvas, its picture stays.
      console.warn("retrato:", err);
    }
    return this.renderer;
  }

  dispose(): void {
    this.viva = false;
    this.quita();
    for (const b of this.bustos.values()) void b.then((x) => x && libera(x));
    this.bustos.clear();
    this.renderer?.dispose();
    this.renderer?.forceContextLoss();
    this.canvas.remove();
  }
}

/** What the graphics card holds of it: whoever else wears the same puts it there again by itself. */
function libera(b: Busto): void {
  b.dispose?.();
  b.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      for (const v of Object.values(mat)) if ((v as THREE.Texture | undefined)?.isTexture) (v as THREE.Texture).dispose();
      mat.dispose();
    }
  });
}
