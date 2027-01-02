import * as THREE from "three";
import { personFigure } from "./interior/figure";
import { FiguraMorfologica } from "./morfologia";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import type { RetratoRef } from "@modules/tasks/application/areas";

/**
 * H7 (Berón 2026-12-15: «que el mapa muestre… imágenes de los personajes»): EL RETRATO PEQUEÑO de cada fila de
 * «Personajes» (docs/design/areas.md §H7). Un solo renderer pequeño (96 px) para todos, fuera de la pantalla: cada
 * personaje se dibuja UNA vez (un humano, su cabeza y hombros con su look, la misma figura del juego que el retrato de
 * los diálogos; un maestro, emblema o protector, la figura de su especie de la librería de morfología, de tres cuartos)
 * y se guarda como imagen (dataURL). Se piden perezosos (la ventana solo los de las filas que se ven) y se hacen de uno
 * en uno, uno por fotograma, para no congelar el móvil.
 */
const LADO = 96;

export class RetratosMiniatura {
  private renderer?: THREE.WebGLRenderer;
  private readonly canvas = document.createElement("canvas");
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(24, 1, 0.01, 100);
  private readonly hechos = new Map<string, Promise<string | undefined>>();
  private cola: Promise<unknown> = Promise.resolve();

  constructor() {
    this.canvas.width = LADO;
    this.canvas.height = LADO;
    this.scene.add(new THREE.HemisphereLight(0xfff4e6, 0x5a4a3a, 1.7));
    const sol = new THREE.DirectionalLight(0xffffff, 1.7);
    sol.position.set(1, 2, 2);
    this.scene.add(sol);
  }

  /** La clave de caché de un retrato. */
  static clave(r: RetratoRef): string {
    if (r.tipo === "imagen") return `i:${r.url}`;
    return r.tipo === "humano" ? `h:${r.nombre}` : `e:${r.especies.join("|")}:${r.nombre}`;
  }

  /** Su imagen (dataURL), hecha una sola vez; undefined si no se puede (sin WebGL). */
  pedir(r: RetratoRef): Promise<string | undefined> {
    if (r.tipo === "imagen") return Promise.resolve(r.url);
    const k = RetratosMiniatura.clave(r);
    let p = this.hechos.get(k);
    if (!p) {
      // De uno en uno, cada uno en su fotograma.
      p = this.cola.then(() => new Promise<string | undefined>((ok) => requestAnimationFrame(() => ok(this.hacer(r)))));
      this.cola = p.catch(() => undefined);
      this.hechos.set(k, p);
    }
    return p;
  }

  private gl(): THREE.WebGLRenderer | undefined {
    if (!this.renderer) {
      try {
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
      } catch {
        return undefined;
      }
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(LADO, LADO, false);
      this.renderer.setClearColor(0x000000, 0);
    }
    return this.renderer;
  }

  private hacer(r: RetratoRef): string | undefined {
    const gl = this.gl();
    if (!gl) return undefined;
    const m = r.tipo === "especie" ? r.especies.map((e) => figuraDeEspecie(e)).find((x) => !!x) : undefined;
    const raiz = new THREE.Group();
    this.scene.add(raiz);
    try {
      if (m) {
        // La especie a 1 m de largo, de tres cuartos por delante y un poco desde arriba, entera en el cuadro.
        const f = new FiguraMorfologica(m, { escala: 1 / m.largo.valor });
        raiz.add(f.root);
        raiz.updateMatrixWorld(true);
        const caja = new THREE.Box3().setFromObject(raiz);
        const esfera = caja.getBoundingSphere(new THREE.Sphere());
        const dist = esfera.radius / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 1.02;
        this.camera.position.copy(esfera.center).add(new THREE.Vector3(0.75, 0.45, 1).normalize().multiplyScalar(dist));
        this.camera.lookAt(esfera.center);
      } else {
        // Un humano (o quien no tiene figura): cabeza y hombros, de frente, como el retrato de los diálogos.
        const fig = personFigure(r.nombre, false);
        fig.pose("stand");
        raiz.add(fig.root);
        raiz.updateMatrixWorld(true);
        const h = fig.cabeza;
        const centro = h.localToWorld(new THREE.Vector3(0, 0.02, 0));
        const frente = h.localToWorld(new THREE.Vector3(0, 0.02, 1)).sub(centro).normalize();
        const escala = h.getWorldScale(new THREE.Vector3()).x;
        this.camera.position.copy(centro).addScaledVector(frente, 1.15 * escala).add(new THREE.Vector3(0.25 * escala, 0.05 * escala, 0));
        this.camera.lookAt(centro);
      }
      this.camera.near = 0.01;
      this.camera.updateProjectionMatrix();
      gl.render(this.scene, this.camera);
      return this.canvas.toDataURL("image/png");
    } catch {
      return undefined;
    } finally {
      // (Sus materiales no se liberan: algunos son compartidos con la escena del juego.)
      this.scene.remove(raiz);
    }
  }
}
