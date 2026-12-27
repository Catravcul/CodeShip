import * as THREE from "three";
import type { Receta } from "@modules/personajes/domain/receta";
import { CubeFigure } from "./interior/figure";
import { montarPartes } from "./persona-modelo";
import { clavePiel, escalaDe, partesDe, pielDe } from "./personaje";

/**
 * THE CHARACTER CREATOR'S STUDIO (docs/design/creador-personajes.md): someone made from a recipe, turned with a finger,
 * whole or face near. It draws only when something changes. Asked for several recipes in a row (a slider being dragged),
 * it builds the last one and skips those in between.
 */
export type Plano = "cuerpo" | "cara";
const FOV = 24;

export class EstudioPersonaje {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly escena = new THREE.Scene();
  private readonly camara = new THREE.PerspectiveCamera(FOV, 1, 0.05, 30);
  private readonly figura = new CubeFigure();
  private readonly caja = new THREE.Group();
  private modelo?: THREE.Group;
  private receta?: Receta;
  private piel?: { readonly clave: string; readonly mapa: Promise<THREE.Texture> };
  private pendiente?: Receta;
  private trabajo?: Promise<void>;
  private plano: Plano = "cuerpo";
  private pide = 0;
  private viva = true;
  private readonly mide: ResizeObserver;

  constructor(private readonly lienzo: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.escena.add(new THREE.HemisphereLight(0xfff4e4, 0x4a5560, 1.7));
    const sol = new THREE.DirectionalLight(0xfff0da, 2.3);
    sol.position.set(2, 4, 5);
    const contra = new THREE.DirectionalLight(0x9cc4ff, 1.4);
    contra.position.set(-3, 3, -4);
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x27424f, roughness: 0.9 }));
    this.escena.add(sol, contra, suelo, this.caja);
    for (const o of this.figura.root.children) o.traverse((h) => void ((h as THREE.Mesh).isMesh && (h.visible = false)));
    for (let k = 0; k < 60; k++) this.figura.update(1 / 30, 8);
    this.caja.add(this.figura.root);
    this.caja.rotation.y = -0.25;
    let x: number | undefined;
    lienzo.addEventListener("pointerdown", (e) => (lienzo.setPointerCapture(e.pointerId), (x = e.clientX)));
    lienzo.addEventListener("pointermove", (e) => {
      if (x === undefined) return;
      this.gira((e.clientX - x) * 0.011);
      x = e.clientX;
    });
    for (const fin of ["pointerup", "pointercancel"]) lienzo.addEventListener(fin, () => (x = undefined));
    this.mide = new ResizeObserver(() => this.dibuja());
    this.mide.observe(lienzo);
  }

  /** Shows this recipe; resolves when the last one asked for is on screen, and fails if its pieces do not come. */
  viste(r: Receta): Promise<void> {
    this.pendiente = r;
    return (this.trabajo ??= this.monta().finally(() => (this.trabajo = undefined)));
  }

  private async monta(): Promise<void> {
    while (this.pendiente && this.viva) {
      const r = this.pendiente;
      this.pendiente = undefined;
      try {
        await this.pon(r);
      } catch (err) {
        // One that fails does not take with it what was chosen meanwhile.
        if (!this.pendiente) throw err;
      }
    }
  }

  private async pon(r: Receta): Promise<void> {
    const clave = clavePiel(r);
    const antes = this.piel;
    const piel = antes?.clave === clave ? antes : { clave, mapa: pielDe(r) };
    const partes = await partesDe(r, piel.mapa);
    const nuevo = montarPartes("propio", partes, this.figura.articulaciones);
    const viejo = this.modelo;
    this.piel = piel;
    this.modelo = nuevo;
    this.receta = r;
    if (viejo) this.suelta(viejo);
    if (antes && antes !== piel) void antes.mapa.then((m) => m.dispose());
    if (!this.viva) return void (this.suelta(nuevo), void piel.mapa.then((m) => m.dispose()));
    this.figura.root.add(nuevo);
    this.caja.scale.setScalar(escalaDe(r));
    this.dibuja();
  }

  /** The head's geometry and every material are this one's own; clothes, eyes and hair are shared with whoever wears them next. */
  private suelta(g: THREE.Group): void {
    g.removeFromParent();
    for (const o of g.children as THREE.SkinnedMesh[]) {
      const parte = o.userData.parte as string;
      if (parte === "piel-cabeza") o.geometry.dispose();
      if (/^(piel-cabeza|ojo-|pelo-)/.test(parte)) (o.material as THREE.Material).dispose();
      o.skeleton.dispose();
    }
  }

  gira(rad: number): void {
    this.caja.rotation.y += rad;
    this.dibuja();
  }

  encuadra(p: Plano): void {
    this.plano = p;
    this.dibuja();
  }

  private apunta(aspecto: number, plano: Plano): void {
    const k = this.receta ? escalaDe(this.receta) : 1;
    // Whole, the camera does not follow their height: one sees who is tall. Of the face, it does.
    const [y, alto, ancho] = plano === "cara" ? [1.63 * k, 0.46, 0.4] : [1.0, 2.24, 1.2];
    const t = Math.tan((FOV * Math.PI) / 360);
    this.camara.aspect = aspecto;
    this.camara.position.set(0, y + (plano === "cara" ? 0.02 : 0.1), Math.max(alto, ancho / aspecto) / 2 / t);
    this.camara.lookAt(0, y, 0);
    this.camara.updateProjectionMatrix();
  }

  private dibuja(): void {
    if (!this.pide && this.viva) this.pide = requestAnimationFrame(() => ((this.pide = 0), this.ahora()));
  }

  private ahora(): void {
    const { clientWidth: w, clientHeight: h } = this.lienzo;
    if (!w || !h || !this.viva) return;
    const { x, y } = this.renderer.getSize(new THREE.Vector2());
    if (x !== w || y !== h) this.renderer.setSize(w, h, false);
    this.apunta(w / h, this.plano);
    this.renderer.render(this.escena, this.camara);
  }

  /** A picture of their face, from the front (`data:` address). */
  foto(lado = 160): string {
    const tam = this.renderer.getSize(new THREE.Vector2());
    const razon = this.renderer.getPixelRatio();
    const giro = this.caja.rotation.y;
    this.caja.rotation.y = -0.25;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(lado, lado, false);
    this.apunta(1, "cara");
    this.renderer.render(this.escena, this.camara);
    const foto = this.lienzo.toDataURL("image/webp", 0.85);
    this.caja.rotation.y = giro;
    this.renderer.setPixelRatio(razon);
    this.renderer.setSize(tam.x, tam.y, false);
    this.ahora();
    return foto;
  }

  dispose(): void {
    this.viva = false;
    this.mide.disconnect();
    cancelAnimationFrame(this.pide);
    if (this.modelo) this.suelta(this.modelo);
    void this.piel?.mapa.then((m) => m.dispose(), () => undefined);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
