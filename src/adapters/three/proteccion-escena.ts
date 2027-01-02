import * as THREE from "three";
import { CorrienteVista } from "./fondo-torbellinos";
import { CAPA_TORMENTA, TormentaPantalla } from "./tormenta-pantalla";
import { puntosRedondos } from "./puntos-redondos";
import { proteccion, type Proteccion, type TormentaVista } from "@modules/protecciones/data/protecciones";
import { ProteccionViva, temblor, vaiven, type PasoProteccion } from "@modules/protecciones/application/proteccion-viva";
import { filtroTormenta } from "@modules/protecciones/domain/tormenta-borde";
import type { V3 } from "@modules/protecciones/domain/limite-escalonado";

/**
 * LA PROTECCIÓN DE UN SANTUARIO EN SU ESCENA (O7b): lo común a las escenas que la tienen (el hielo y la sabana del 1, el
 * reino y la isla del 3): su escalada en vivo (`ProteccionViva`: lo que la empuja, la mece y el mensaje de la esquina al
 * entrar en cada nivel), la corriente alrededor de ella y el vaivén de la cámara. Cada escena, tres líneas: `frame`
 * (tras moverla), `empujar` (su cuerpo) y `mecer` (la cámara, tras ponerla).
 *
 * O17 (Berón 2026-12-16 21:41: la ventisca «se ve irreal… quizás un filtro de cámara»): en vez de las columnas que
 * giraban, la tormenta en la pantalla (`TormentaPantalla`, con la vista de cada una: nieve, polvo, aguacero, nube), que
 * crece al acercarse hasta casi taparlo todo y corre con el viento visto desde la cámara.
 */
export class ProteccionEscena {
  readonly datos: Proteccion;
  readonly viva: ProteccionViva;
  readonly corriente: CorrienteVista;
  readonly tormenta: TormentaPantalla;
  private t = 0;
  private ultimo: PasoProteccion | undefined;
  /** Fotogramas (`frame`) desde el último `mecer`: sin ellos (un reto, una máquina), la tormenta se esconde. */
  private frames = 0;
  private yaw = 0;
  private aspect = 1;

  constructor(
    id: string,
    parent: THREE.Object3D,
    /** El suelo (m) en (x, z), para que las motas no se hundan. */
    suelo: (x: number, z: number) => number,
    dpr: number,
    /** Lo que dice en la esquina (`.cab-toast` o `.hud-aviso` de la escena). */
    private readonly say: (texto: string, s: number) => void,
  ) {
    const p = proteccion(id);
    this.datos = p;
    this.viva = new ProteccionViva(p.limite, p.textos);
    this.corriente = new CorrienteVista(suelo, puntosRedondos({ size: 0.5, vertexColors: true }, 10 * dpr), p.paleta, id);
    parent.add(this.corriente.estela);
    this.tormenta = new TormentaPantalla(parent, p.tormenta, id);
  }

  get vista(): TormentaVista {
    return this.datos.tormenta!;
  }

  /** Un fotograma con ella en `p`: la escalada (y su mensaje), la corriente alrededor de ella y la tormenta. */
  frame(dt: number, p: V3): PasoProteccion {
    this.t += dt;
    this.frames++;
    const r = this.viva.paso(dt, p);
    this.ultimo = r;
    if (r.aviso) this.say(r.aviso, 6);
    this.corriente.corriente(dt, p, r.mece, r.empuje);
    this.tormenta.update(dt, filtroTormenta(r.tapa, r.empuje, this.yaw, this.vista.caida), this.aspect);
    return r;
  }

  /** Su cuerpo llevado `dt` s por la corriente (nunca más allá del tope). */
  empujar(p: V3, dt: number): V3 {
    return this.viva.empujar(p, dt);
  }

  /** El vaivén de la cámara con lo que la mece ahora (de lado respecto a donde mira, `yaw`) y la tormenta vista desde ella. */
  mecer(cam: THREE.Camera, yaw: number): void {
    this.yaw = yaw;
    cam.layers.enable(CAPA_TORMENTA);
    if ((cam as THREE.PerspectiveCamera).isPerspectiveCamera) this.aspect = (cam as THREE.PerspectiveCamera).aspect;
    if (this.frames === 0 && this.tormenta.mesh.visible) this.tormenta.update(0, { tapa: 0, dir: { x: 1, y: 0 }, deCara: 0 }, this.aspect);
    this.frames = 0;
    const v = (this.datos.temblor ? temblor : vaiven)(this.viva.mece, this.t);
    if (v.lado === 0 && v.arriba === 0) return;
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    cam.position.x += -fz * v.lado;
    cam.position.z += fx * v.lado;
    cam.position.y += v.arriba;
    cam.rotateZ(v.giro);
  }

  /** Lo último que pasó (para las pruebas en vivo). */
  get paso(): PasoProteccion | undefined {
    return this.ultimo;
  }

  dispose(): void {
    const o = this.corriente.estela;
    o.removeFromParent();
    o.geometry.dispose();
    (o.material as THREE.Material).dispose();
    this.tormenta.dispose();
  }
}
