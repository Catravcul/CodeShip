import { conNombre, nombreJugadora } from "@modules/personajes/application/jugadora";
import type * as THREE from "three";
import "./cinematica.css";
import { CINEMATICAS, NARRADORA, JUGADORA, tipoDe, type CinematicaId } from "@modules/cinematicas/data/cinematicas";
import { dialogoEn, type LineaDialogo } from "@modules/cinematicas/domain/dialogo";
import { Retrato } from "../adapters/three/retrato";
import { anguloDesde, empiezaSeguir, poseCine, seguirFoco, type Punto, type Seguidor } from "@modules/cinematicas/domain/orbita";

/**
 * EL MODO CINEMATOGRÁFICO (T66, D72; Berón 2026-12-11: «para eventos únicos como el nacimiento del pulpo o la abeja,
 * etc, se debe pasar a modo cinematográfico, de modo que se oculta toda la interfaz de usuario, se ofrece solo botón de
 * "skip" y la cámara pasa a enfocar el evento»). Docs: docs/design/cinematicas.md. One for the whole game (`Cine`):
 *
 * - **De cámara**: `body.en-cinematica` hides every element of the interface but the scene's canvas and «Saltar»; each
 *   frame the scene calls `Cine.camara(camera, dt)` after its own camera, which then orbits the event
 *   (modules/cinematicas/domain/orbita.ts) and looks at it. The scene speeds the event up to fit (`Cine.ritmo`).
 * - **De vídeo**: the event's file (modules/cinematicas/data/cinematicas.ts `video`, in public/cinematicas/) plays over
 *   everything with «Saltar»; if it does not load, the camera one plays instead.
 * Ends by itself (`duracionS`, or when the scene says the event is over: `fin`), or with «Saltar» (Esc, Enter or Space).
 */
export interface CineEvento {
  readonly id: CinematicaId;
  /** Where the event is now (world, m). */
  foco(): Punto | undefined;
  /** The subject's size, m (how far the camera stands). */
  readonly radioM: number;
  /** True when the event is over (the camera stays a moment more). */
  fin?(): boolean;
  /** «Saltar»: the scene finishes the event at once (it is born, landed…). */
  alSaltar?(): void;
  /** Once it ends, either way (the scene says what happened, in the HUD corner). */
  alAcabar?(): void;
}

/** After the event is over, the camera stays this long on it, s. */
const COLA_S = 2.5;

class CinematicaActiva {
  private ev: CineEvento | undefined;
  private t = 0;
  private cola = -1;
  private a0 = 0;
  private dur = 0;
  private readonly look = { x: 0, y: 0, z: 0 };
  /** T120: the subject followed with its velocity (domain/orbita.ts seguirFoco). */
  private sigue: Seguidor = empiezaSeguir({ x: 0, y: 0, z: 0 });
  private readonly pos = { x: 0, y: 0, z: 0 };
  private started = false;
  private el: HTMLElement | undefined;
  private video: HTMLVideoElement | undefined;
  /** T74: the dialogue area of a camera cinematic (its lines, the portrait). */
  private lineas: readonly LineaDialogo[] = [];
  private dlg: HTMLElement | undefined;
  private retrato: Retrato | undefined;
  private dicho = "";

  /** Is a cinematic playing (this one, if `id` is given)? */
  activa(id?: CinematicaId): boolean {
    return !!this.ev && (!id || this.ev.id === id);
  }

  /** Is the playing one a video (the scene need not move its camera)? */
  get esVideo(): boolean {
    return !!this.video;
  }

  /** Plays it (a second one waits for none: if one is playing, this one is skipped and its end said at once). */
  reproducir(ev: CineEvento): boolean {
    if (this.ev) return false;
    const def = CINEMATICAS[ev.id];
    this.ev = ev;
    this.t = 0;
    this.cola = -1;
    this.dur = def.duracionS;
    this.started = false;
    document.body.classList.add("en-cinematica");
    this.mostrar(def.titulo);
    this.lineas = "dialogo" in def && def.dialogo ? def.dialogo.map((l) => ({ ...l, texto: conNombre(l.texto) })) : [];
    this.dicho = "";
    this.dlg?.classList.add("hidden");
    if (tipoDe(def) === "video" && "video" in def && def.video) this.ponerVideo(String(def.video));
    return true;
  }

  /** How long is left of the camera cinematic, s (for the scene to speed its event up to fit). */
  get quedanS(): number {
    return Math.max(0.5, this.dur - this.t);
  }

  /** «Saltar». */
  saltar(): void {
    const ev = this.ev;
    if (!ev) return;
    ev.alSaltar?.();
    this.acabar();
  }

  /**
   * Each frame, after the scene placed its own camera: in a camera cinematic, puts it round the event looking at it.
   * True while it drives the camera.
   */
  camara(camera: THREE.Camera, dt: number): boolean {
    const ev = this.ev;
    if (!ev) return false;
    this.t += dt;
    if (this.video) return false;
    const f = ev.foco();
    if (f) {
      // Its own place, kept from frame to frame: the scene puts the camera back on her every frame before this (it used
      // to ease from there, so the camera never reached a fast or far event: Berón 2026-12-11, the bee's birth).
      const c = this.pos;
      if (!this.started) {
        this.started = true;
        this.a0 = anguloDesde(f, camera.position);
        Object.assign(this.look, f);
        this.sigue = empiezaSeguir(f);
        // Straight to the event: a cut, as in cinema (easing from her, far away, lost the start of the event).
        Object.assign(c, poseCine(f, ev.radioM, 0, this.a0));
      }
      // T74 (Berón 2026-12-11, the pig's birth: «la cámara parecía tambalear… ¿una pelea por el control de la cámara?»):
      // the camera never eases from where the scene left it (that was the fight); and the event's own sway (a body that
      // swims, flaps or bobs) is smoothed out of the point it looks at, so only the slow orbit moves the frame.
      // T120: and it moves with the subject's smoothed velocity, so a fast swim stays in the middle of the frame.
      this.sigue = seguirFoco(this.sigue, f, dt);
      Object.assign(this.look, this.sigue.look);
      const p = poseCine(this.look, ev.radioM, this.t, this.a0);
      const k = 1 - Math.exp(-4 * dt);
      const v = this.sigue.vel;
      c.x += v.x * dt;
      c.y += v.y * dt;
      c.z += v.z * dt;
      c.x += (p.x - c.x) * k;
      c.y += (p.y - c.y) * k;
      c.z += (p.z - c.z) * k;
      camera.position.set(c.x, c.y, c.z);
      camera.lookAt(this.look.x, this.look.y, this.look.z);
    }
    this.dialogo();
    if (this.cola < 0 && (ev.fin?.() || this.t >= this.dur)) this.cola = 0;
    if (this.cola >= 0 && (this.cola += dt) >= COLA_S) this.acabar();
    return true;
  }

  /**
   * T74 (Berón 2026-12-11, the Warcraft III model): at the bottom, the face of who speaks in 3D on the left (the Magnate
   * narrates; Doménica says or thinks) and on the right their name and words, written as they say them.
   */
  private dialogo(): void {
    const e = this.lineas.length ? dialogoEn(this.lineas, this.t) : undefined;
    if (!e) return void this.dlg?.classList.add("hidden");
    if (!this.dlg) {
      const d = document.createElement("div");
      d.className = "cine-dialogo hidden";
      d.innerHTML = `<div class="cd-cara"></div><div class="cd-texto"><b class="cd-quien"></b><p class="cd-dice" aria-live="polite"></p></div>`;
      this.retrato = new Retrato();
      d.querySelector(".cd-cara")!.appendChild(this.retrato.canvas);
      this.el!.appendChild(d);
      this.dlg = d;
    }
    const d = this.dlg;
    d.classList.remove("hidden");
    this.el!.classList.add("con-dialogo");
    const quien = e.linea.quien;
    const nombre = quien === NARRADORA ? `${NARRADORA}, la Magnate` : quien === JUGADORA ? nombreJugadora() : quien;
    const texto = e.linea.texto.slice(0, e.letras);
    const clave = `${e.i}:${texto}`;
    if (clave !== this.dicho) {
      this.dicho = clave;
      d.querySelector(".cd-quien")!.textContent = nombre;
      const p = d.querySelector<HTMLElement>(".cd-dice")!;
      p.textContent = texto;
      p.classList.toggle("piensa", e.piensa);
      d.dataset.quien = quien;
    }
    this.retrato!.mostrar(quien);
    this.retrato!.frame(this.t, e.hablando, e.linea.expresion);
  }

  private acabar(): void {
    this.dlg?.classList.add("hidden");
    this.el?.classList.remove("con-dialogo");
    const ev = this.ev;
    this.ev = undefined;
    this.quitarVideo();
    document.body.classList.remove("en-cinematica");
    this.el?.classList.add("hidden");
    ev?.alAcabar?.();
  }

  private mostrar(titulo: string): void {
    if (!this.el) {
      const el = document.createElement("div");
      el.className = "cine hidden";
      el.innerHTML = `<button class="cine-saltar" type="button" aria-label="Saltar la cinemática (Esc)">Saltar ▸▸</button>`;
      el.querySelector("button")!.addEventListener("click", (e) => {
        e.stopPropagation();
        this.saltar();
      });
      window.addEventListener("keydown", (e) => {
        if (!this.ev || e.repeat) return;
        if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          e.stopPropagation();
          this.saltar();
        }
      }, true);
      document.body.appendChild(el);
      this.el = el;
    }
    this.el.setAttribute("aria-label", titulo);
    this.el.classList.remove("hidden");
  }

  private ponerVideo(file: string): void {
    const v = document.createElement("video");
    v.className = "cine-video";
    v.src = `${import.meta.env.BASE_URL}cinematicas/${file}`;
    v.playsInline = true;
    v.autoplay = true;
    v.addEventListener("ended", () => this.acabar());
    // Not there (or it does not load): the camera one instead.
    v.addEventListener("error", () => this.quitarVideo());
    this.el!.prepend(v);
    this.video = v;
    void v.play().catch(() => {
      v.muted = true;
      return v.play().catch(() => this.quitarVideo());
    });
  }

  private quitarVideo(): void {
    this.video?.pause();
    this.video?.remove();
    this.video = undefined;
  }
}

/** The game's cinematic mode (one: every scene uses it). */
export const Cine = new CinematicaActiva();
