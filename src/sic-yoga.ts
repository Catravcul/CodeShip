import * as THREE from "three";
import { CuerpoSic } from "./adapters/three/sic-cuerpo";
import { alGirar, avanzarFase, cambiarPlano, conEvento, ejercicioDe, elegirEjercicio, faseDe, interpretar, mover, nombreCanal, nuevaSesion, paginasDe, pasarPagina, respiracion, restablecer, senal, soltar, type SesionSic } from "@modules/sic/domain/sesion";
import { MandosSic } from "./ui/sic-mandos";

/**
 * EL YOGA CON LOS MANDOS SIC (docs/design/sic-yoga.md; Berón 2026-12-30: los «nuevos mandos» de la carpeta de hielo), en
 * la sala de Yoga del Centro de Entrenamiento Polar: su cuerpo (adapters/three/sic-cuerpo.ts) donde ella está, la
 * pantalla de mandos (ui/sic-mandos.ts) y la sesión (modules/sic/domain/sesion.ts), con los ejercicios de la carpeta:
 * el de ejemplo (Tadasana) y los de pie de Mysore, a elegir de su lista; ninguno tiene objetivos de instructor todavía,
 * así que nada se da por encajado. El ejercicio elegido se conserva al salir y volver a entrar.
 * La cámara gira aparte del cuerpo y mira a las articulaciones de la página.
 */
/** The camera keeps this far in front of a wall, and never comes nearer the joints than this. */
const CAMARA_AIRE_M = 0.2;
const CAMARA_CERCA_M = 0.45;

export class YogaSic {
  abierta = false;
  private sesion: SesionSic = nuevaSesion();
  private readonly cuerpo = new CuerpoSic();
  private readonly mandos: MandosSic;
  private t = 0;
  private readonly giro = { yaw: 0.5, pitch: 0.12 };
  private readonly mira = new THREE.Vector3();
  private lejos = 3.2;
  /** How far the camera can be before a wall hides her (looked at a few times a second). */
  private tope = Infinity;
  private mirado = 0;
  private pantalla: "horizontal" | "vertical" = "horizontal";
  /** The exercise she chose last (kept between sessions). */
  private elegido = 0;
  private readonly _p = new THREE.Vector3();
  private readonly _q = new THREE.Vector3();

  constructor(
    private readonly o: {
      readonly scene: THREE.Scene;
      readonly camera: THREE.PerspectiveCamera;
      say(t: string, s?: number): void;
      /** How far from `desde`, going `hacia` (unit), something of the room hides her, within `lejos` m; nothing: undefined. */
      readonly tapa?: (desde: THREE.Vector3, hacia: THREE.Vector3, lejos: number) => number | undefined;
    },
  ) {
    this.cuerpo.root.visible = false;
    o.scene.add(this.cuerpo.root);
    this.mandos = new MandosSic({
      alSoltar: (id) => {
        this.sesion = soltar(this.sesion, id);
        const n = senal(this.sesion);
        this.mandos.decir(`${nombreCanal(id)} se queda donde llegó. Fase ${n.fase}: ${n.movidos.length} de ${n.movidos.length + n.pendientes.length} canales movidos.`);
      },
      alPlano: (id) => (this.sesion = cambiarPlano(this.sesion, id)),
      alPagina: (d) => {
        this.mandos.suelta(); // (a page change lets every pad go; their channels stay)
        this.sesion = pasarPagina(this.sesion, this.mandos.orientacion, d);
        this.mandos.decir("");
        this.encarar();
      },
      alFase: (d) => {
        this.sesion = avanzarFase(this.sesion, d);
        this.mandos.decir(this.deFase());
      },
      alEjercicio: (i) => {
        if (i === this.sesion.ejercicio) return;
        this.mandos.suelta(); // (her body stays as it is: no pose is snapped)
        this.sesion = elegirEjercicio(this.sesion, i);
        this.elegido = this.sesion.ejercicio;
        this.mandos.decir(this.deEjercicio());
      },
      alRevisar: () => {
        this.sesion = conEvento(this.sesion, "revisa");
        this.mandos.decir(interpretar(this.sesion).texto);
      },
      alRestablecer: () => {
        this.mandos.suelta();
        this.sesion = restablecer(this.sesion);
        this.mandos.decir("Como estaba de pie; la respiración va sola.");
      },
      alSalir: () => this.cerrar(),
      alOrbitar: (dx, dy) => {
        this.giro.yaw -= dx * 0.008;
        this.giro.pitch = Math.max(-0.5, Math.min(1.2, this.giro.pitch + dy * 0.006));
        if (this.sesion.paso !== "inspección") this.sesion = conEvento(this.sesion, "mira");
      },
    });
  }

  /** What is said of the phase she is in: its sheet's contact or event (or, without a sheet, its contacts), and how many channels it has. */
  private deFase(): string {
    const f = faseDe(this.sesion);
    const que = f.evento ?? (f.contactos.length ? `Contactos: ${f.contactos.join("; ")}.` : "");
    return `Fase ${f.id}: ${f.nombre}. ${que} ${f.canales.length} canales (● en su mando).`.replace(/\s+/g, " ");
  }
  /** What is said of the exercise she chose: whose way it follows, and that nobody has reviewed it. */
  private deEjercicio(): string {
    const e = ejercicioDe(this.sesion);
    const rama = e.linaje ? `Rama ${e.linaje.split(/ published|;/)[0]}, sin revisar por instructor` : "Ejemplo sin revisar por instructor";
    return `${e.titulo}. ${rama}: mueve tu cuerpo canal a canal; nada se encaja solo. ${e.fases.length} fases.`;
  }

  /** Opens it where she stands, her body facing where she faces: a new session, of the exercise she chose last. */
  abrir(en: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number }): void {
    this.sesion = elegirEjercicio(nuevaSesion(), this.elegido);
    this.cuerpo.root.position.set(en.x, en.y, en.z);
    this.cuerpo.root.rotation.y = en.yaw + Math.PI;
    this.cuerpo.root.visible = true;
    this.cuerpo.root.updateMatrixWorld(true);
    this.giro.yaw = en.yaw + Math.PI + 0.5;
    this.giro.pitch = 0.12;
    this.mira.set(en.x, en.y + 0.95, en.z);
    this.lejos = 3.2;
    this.tope = Infinity;
    this.mirado = 0;
    this.abierta = true;
    this.mandos.abrir();
    this.pantalla = this.mandos.orientacion;
    this.mandos.decir(this.deEjercicio());
    this.o.say("Yoga con los mandos del cuerpo: un mando por articulación, por páginas", 5);
  }

  /** The joints of the page she is on. */
  private pagina(): string[] {
    return paginasDe(this.mandos.orientacion)[this.sesion.pagina[this.mandos.orientacion]]!.canales.filter((c): c is string => c !== null);
  }

  /** Where the page's joints are (their middle, in `en`) and how far the farthest is from it. */
  private centro(pagina: readonly string[], en: THREE.Vector3): number {
    this.cuerpo.root.updateMatrixWorld(true);
    en.set(0, 0, 0);
    for (const id of pagina) en.add(this.cuerpo.donde(id, this._q));
    en.multiplyScalar(1 / Math.max(1, pagina.length));
    let ancho = 0;
    for (const id of pagina) ancho = Math.max(ancho, this.cuerpo.donde(id, this._q).distanceTo(en));
    return ancho;
  }

  /** The camera goes to the side of the body the page's joints are on (a hand's page, from outside that hand and a little to her front); she turns it from there. */
  private encarar(): void {
    const r = this.cuerpo.root;
    const c = this._p;
    this.centro(this.pagina(), c);
    const frente = r.rotation.y;
    const [dx, dz] = [c.x - r.position.x, c.z - r.position.z];
    const lado = Math.hypot(dx, dz);
    // On her axis: from her front, a little to one side. Off it: from that side, half turned to her front.
    const [vx, vz] = lado > 0.08 ? [dx / lado + Math.sin(frente) * 0.8, dz / lado + Math.cos(frente) * 0.8] : [Math.sin(frente + 0.5), Math.cos(frente + 0.5)];
    this.giro.yaw = Math.atan2(vx, vz);
    this.giro.pitch = c.y - r.position.y < 0.3 ? 0.5 : 0.12;
  }

  /** Closes it (her breathing goes on its own again: the session ends). */
  cerrar(): void {
    this.mandos.cerrar();
    this.cuerpo.root.visible = false;
    this.abierta = false;
  }

  frame(dt: number): void {
    if (!this.abierta) return;
    this.t += dt;
    // The phone turned: she stays with the joints she was on, on the page the other screen has them.
    const o = this.mandos.orientacion;
    if (o !== this.pantalla) {
      this.mandos.suelta();
      this.sesion = alGirar(this.sesion, this.pantalla, o);
      this.pantalla = o;
      this.encarar();
    }
    for (const [id, d] of this.mandos.enMano()) if (d.x !== 0 || d.y !== 0) this.sesion = mover(this.sesion, id, d.x, d.y, dt);
    this.mandos.pintar(this.sesion);
    this.cuerpo.aplicar(this.sesion.objetivos, respiracion(this.sesion, this.t));
    const pagina = this.pagina();
    this.cuerpo.resaltar(pagina, new Set(this.mandos.enMano().keys()));
    // The camera, apart from the body: round the joints of the page, as near as shows them all, and never behind a wall.
    // With a pad in hand on a page that spans the body (both hands' fingers), it comes near what she moves.
    const centro = this._p;
    const enMano = [...this.mandos.enMano().keys()];
    let ancho = this.centro(pagina, centro);
    const deCerca = enMano.length > 0 && ancho > 0.35;
    if (deCerca) ancho = this.centro(enMano, centro);
    const k = Math.min(1, dt * 4);
    this.mira.lerp(centro, k);
    // (A tall screen sees less to the sides: it stands back in proportion.)
    const c = this.o.camera;
    const quiere = Math.max(deCerca ? CAMARA_CERCA_M : 0.75, Math.min(3.4, ancho * 2.4 + (deCerca ? 0.3 : 0.6))) * Math.max(1, 0.9 / c.aspect);
    this.mirado -= dt;
    if (this.o.tapa && this.mirado <= 0) {
      this.mirado = 0.2;
      const hacia = this._q.set(Math.sin(this.giro.yaw) * Math.cos(this.giro.pitch), Math.sin(this.giro.pitch), Math.cos(this.giro.yaw) * Math.cos(this.giro.pitch));
      const d = this.o.tapa(this.mira, hacia, quiere + CAMARA_AIRE_M);
      this.tope = d === undefined ? Infinity : Math.max(CAMARA_CERCA_M, d - CAMARA_AIRE_M);
    }
    this.lejos += (Math.min(quiere, this.tope) - this.lejos) * k;
    if (this.lejos > this.tope) this.lejos = this.tope; // (a wall is not crossed, not even while easing)
    c.position.set(this.mira.x + Math.sin(this.giro.yaw) * Math.cos(this.giro.pitch) * this.lejos, this.mira.y + Math.sin(this.giro.pitch) * this.lejos, this.mira.z + Math.cos(this.giro.yaw) * Math.cos(this.giro.pitch) * this.lejos);
    c.lookAt(this.mira);
  }

  /** For the live checks: the session as it is. */
  estado(): SesionSic {
    return this.sesion;
  }

  dispose(): void {
    this.o.scene.remove(this.cuerpo.root);
    this.cuerpo.dispose();
    this.mandos.dispose();
  }
}
