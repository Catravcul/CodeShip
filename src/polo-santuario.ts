import * as THREE from "three";
import type { AlAlcance, Mando } from "./escena-propia";
import type { crearPolo } from "./polo";
import type { GrimorioJugadora } from "./grimorio-jugadora";
import { LobosPolo, PoderososDelPolo } from "./polo-poderosos";
import { PoderososPlay } from "./s1-poderosos";
import { CrownPlay } from "./s1-castillos";
import { MicroHost, type MicroHostSetup } from "./micro-host";
import { savedGames, playSession } from "./adapters/storage/saved-games";
import { SimTanks } from "./adapters/three/sim-tank";
import { GuideBeacon } from "./adapters/three/guide-beacon";
import { StepShow } from "./adapters/three/interior/step-show";
import { focusReto, retoVisual, sheetLens as lens } from "./adapters/three/interior/reto-focus";
import { GamePad } from "./ui/game-pad";
import { GuideArrow, GuideWindow, planLabel, planUnit, type GuideStep } from "./ui/mission-guide";
import { CornerHud } from "./ui/corner-hud";
import { RetoPicker } from "./ui/reto-picker";
import { chooseReto } from "./ui/interaction";
import { ICON } from "./ui/icons";
import { mapGestures } from "./ui/map-gestures";
import { sheetBand } from "./ui/sheet-band";
import { settings } from "./ui/settings-store";
import type { DuelView, SessionText } from "./ui/duel-view";
import { CrewMember } from "@modules/crew/domain/crew-member";
import { ChoreRun } from "@modules/chores/domain/chore";
import { retosWord } from "@modules/chores/domain/palabra";
import type { Answer } from "@modules/mind-duel/domain/exercise";
import type { Body } from "@modules/aerial-sanctuary/domain/walk";
import { hechizoQueEnsena } from "@modules/magia/data/hechizos";
import { planBox } from "@modules/missions/domain/guia";
import { arbolesPolo, SUBE_M } from "@modules/polo/data/arboles-polo";
import { AutoSave } from "@modules/saves/application/auto-save";
import { TERRESTRE_LEVEL, type TerrestreState } from "@modules/saves/domain/terrestre-state";
import { applyReward, procedureReto, retoTag, retosFor, type Reto } from "@modules/sanctuary-one/application/challenges";
import { stepAnimation } from "@modules/sanctuary-one/application/animations";
import { sitioDeIniciacion, sitioDeMision } from "@modules/sanctuary-one/application/mapa-s1";
import { model } from "@modules/sanctuary-one/data/catalog";
import { STATIONS, stationWorld, type RetoAt } from "@modules/sanctuary-one/data/estaciones";
import { INICIACION, REPOSO, sitioWorld, type PasoInicio, type Sitio } from "@modules/sanctuary-one/data/iniciacion";
import type { S1Layout } from "@modules/sanctuary-one/data/layout";
import { MISSIONS, type Mission } from "@modules/sanctuary-one/data/misiones";
import { MICROCOSMOS, SIM_RETOS, SIM_SPOTS, type SimMicrocosmos, type SimReto } from "@modules/sanctuary-one/data/simulacion";
import { hacer, iniciada, lineaIniciacion, pasoActual, pasosAbiertos } from "@modules/sanctuary-one/domain/iniciacion";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import { nearest, type Reachable } from "@modules/sanctuary-one/domain/reach";
import { missionState, rosterOf } from "@modules/sanctuary-one/domain/workday-missions";

/**
 * LA VIDA DEL SANTUARIO EN EL POLO (Berón 2026-12-26: «borra los polos antiguos… sin perder misiones ni lo que usen otros
 * niveles»). Lo que solo se jugaba en el glaciar (src/sanctuary-one.ts, retirado) y vive en los mismos edificios-árbol:
 * la iniciación con la Magnate y sus microcosmos, la jornada con sus misiones, los retos de cada máquina y de cada animal
 * y los de equipo de cada piso, la máquina de simulación, los duelos amistosos con los poderosos (que abren el
 * santuario 2), los castillos de la Residencia y la partida guardada del nivel 1. La escena (src/polo.ts) pone el mundo;
 * su anfitrión (src/escena-suelta.ts) le pasa el mando, la hoja de retos y el grimorio.
 *
 * Todo va a las alturas del polo: las cosas de los árboles se copian `SUBE_M` más arriba.
 */
type Polo = ReturnType<typeof crearPolo>;
type It = S1Layout["instances"][number];
type Area = S1Layout["areas"][number];
type Punto = { readonly x: number; readonly y: number; readonly z: number };

export interface AnfitrionSantuario {
  readonly root: HTMLElement;
  readonly ui: HTMLElement;
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly walker: MicroHostSetup["walker"] & { holdZoom(dir: -1 | 0 | 1): void };
  readonly duel: DuelView;
  readonly sheet: SessionText;
  readonly domenica: CrewMember;
  readonly grimorio: GrimorioJugadora;
  say(t: string, s?: number): void;
  ajustes(): void;
  areas(): void;
  /** Back to the scene's own pad. */
  mando(): void;
  marcha(dir: 1 | -1): void;
  muestraMarchas(): void;
}

interface Cosa extends Reachable {
  /** Its copy's number (its challenge varies with it). */
  readonly i: number;
  readonly label: string;
  readonly modelId: string;
  readonly plan?: number;
}
/** Her own place on the thing for a whole challenge (data/iniciacion.ts `sitioWorld`). */
interface SitioReto {
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly y: number;
  readonly rest: string;
  readonly vista: number;
}

/** The escenario's name in the kept game (levels/data/escenarios.ts). */
const ESCENARIO = "polo-dragon";
/** How far her hand reaches to use a thing, m (a step and an arm). */
const ALCANCE_M = 1.4;
const CELDA = 16;
const RECOMPENSA = { comida: "no pasar hambre", compania: "compañía", fuerza: "fuerza", salud: "salud" } as const;
const ICONO: Record<Mission["category"], string> = { Comer: "🍽️", Cocinar: "🍳", Yoga: "🧘", Ejercicio: "🏋️", "Alimentar animales": "🐄", "Programar mentes": "🧠", Campo: "🌾", "Curar personas": "🩺", "Curar animales": "🐾", Plantas: "🌱", Limpieza: "🧹", Trabajo: "🛠️" };
/** The bear with cubs charges from far (tratos-humano.ts): her food is left in its sight from this much farther, m. */
const COMIDA_DE_LEJOS_M: Readonly<Record<string, number>> = { Bear: 30 };

export class PoloSantuario {
  /** The trees at the pole's heights. */
  private readonly L: Pick<S1Layout, "areas" | "instances">;
  private readonly areaPorId: ReadonlyMap<string, Area>;
  private readonly misiones = new Map<string, { it: It; i: number; area: Area }>();
  private readonly pasos = new Map<string, { it: It; area: Area }>();
  private readonly celdas = new Map<string, Cosa[]>();
  private readonly plano: { box: ReturnType<typeof planBox>; ground: string; svg: string };

  private iniciacion: ReadonlySet<string> = new Set();
  private hechasHoy = new Set<string>();
  private diaVisto = 0;
  /** The mission she is on her way to: its challenge opens as she arrives. */
  private rumbo?: Mission;
  private vista: "misiones" | "jornada" = "misiones";
  private reto?: Reto;
  private run?: ChoreRun;
  private antes?: Punto & { yaw: number };
  private en?: Punto & { yaw: number };
  private banda = "";
  private cuadro = 0;
  private escoltaS = 0;
  private magnateAqui = false;
  private micro?: { readonly tank: number; readonly gente: readonly string[] };
  private guardado = 0;
  private reloj = 0;
  private oferta: AlAlcance | undefined;
  private ofertaT = 0;

  private readonly steps = new StepShow();
  private readonly picker: RetoPicker;
  private readonly guia: GuideWindow;
  private readonly flecha: GuideArrow;
  private readonly haz = new GuideBeacon(1.5);
  private readonly haces: GuideBeacon[] = [];
  private readonly tanques: SimTanks;
  private readonly host: MicroHost;
  private readonly corona: CrownPlay;
  private readonly lobos: LobosPolo;
  private readonly animales: PoderososDelPolo;
  readonly poderosos: PoderososPlay;
  private readonly equipo = new Map<string, CrewMember>();
  private readonly libro = savedGames();
  private readonly guarda = new AutoSave();
  private readonly partida = playSession();

  constructor(
    private readonly e: Polo,
    private readonly o: AnfitrionSantuario,
  ) {
    const AP = arbolesPolo();
    this.L = { areas: AP.TL.areas, instances: AP.TL.instances.map((it) => ({ ...it, y: it.y + SUBE_M })) };
    this.areaPorId = new Map(this.L.areas.map((a) => [a.id, a]));
    for (const ms of MISSIONS) {
      const at = sitioDeMision(this.L, ms);
      if (at) this.misiones.set(ms.id, at as { it: It; i: number; area: Area });
    }
    for (const q of INICIACION) {
      const at = sitioDeIniciacion(this.L, q);
      if (at) this.pasos.set(q.id, at as { it: It; area: Area });
    }
    this.repartirCosas();

    // The plan of the guide: the pack's edge as the scene's map colours it, and each tree's base with its name.
    const box = planBox(AP.TL.towers.map((t) => t.base));
    const u = planUnit(box);
    const edificio = (id: string) => AP.estaciones.find((q) => q.tower === id)?.building ?? id;
    this.plano = {
      box,
      ground: "#2f6f9a",
      svg: AP.TL.towers.map((t) => `<circle cx="${t.x.toFixed(1)}" cy="${t.z.toFixed(1)}" r="${(16 * u).toFixed(1)}" fill="#eef7fb" stroke="#8a6a42" stroke-width="${(2 * u).toFixed(1)}"/>${planLabel(t.x, t.z - 20 * u, edificio(t.id), 3 * u, "#ffffff")}`).join(""),
    };

    const { scene } = e;
    this.picker = new RetoPicker(o.root);
    this.guia = new GuideWindow(o.root, { window: "misiones", bodyClass: "in-missions" });
    this.flecha = new GuideArrow(o.ui);
    scene.add(this.haz.root, this.steps.root);
    this.tanques = new SimTanks(scene, this.L.instances.filter((i) => i.model === "simulador"), o.root);
    this.corona = new CrownPlay({ ...AP.TL, start: { x: 0, y: 0, z: 0, yaw: 0 } }, e.mundo.arboles, (t, s) => o.say(t, s));
    this.lobos = new LobosPolo((x, z) => e.mundo.pisable(x, 1, z) ?? 0);
    scene.add(this.lobos.root);
    this.animales = new PoderososDelPolo(e.mundo.fauna, this.lobos);
    this.poderosos = this.crearPoderosos();
    e.mundo.fauna.vinculo = (especie) => {
      const p = this.poderosos;
      return Math.max(0, ...this.poderososDe(especie).map((id) => (p.superados.has(id) ? 1 : p.vinculo(id))));
    };
    this.host = new MicroHost({
      root: o.root,
      renderer: o.renderer,
      camera: o.camera,
      walker: o.walker,
      duel: o.duel,
      sheet: o.sheet,
      reward: (r) => applyReward(o.domenica, r),
      openSettings: () => o.ajustes(),
      get grimorio() {
        return o.grimorio.pad();
      },
      changed: (m) => void (m && (o.ui.style.display = "none")),
      back: (left) => this.vueltaDelMicro(left),
    });
    this.gestosDeEscena();
    CornerHud.crew = () => o.domenica;
    window.addEventListener("resize", () => this.lente(!!this.steps.framing));
    this.abrirPartida();
    setInterval(() => this.guarda.due(performance.now() / 1000) && this.guardar(), 5000);
    document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && this.guardar());
    window.addEventListener("pagehide", () => this.guardar());
  }

  // --- What the host asks each frame -----------------------------------------------------------------------------
  /** Inside a microcosm only it moves and is drawn; true while she is in one. */
  dentro(dt: number): boolean {
    return this.host.frame(dt);
  }

  /** A challenge, a duel, a list or the great tank has her: the sticks do not walk her. */
  get ocupada(): boolean {
    return !!this.reto || this.picker.isOpen || this.guia.visible || this.tanques.active || this.poderosos.active || !!this.micro || !!this.steps.framing;
  }
  get enDuelo(): boolean {
    return this.poderosos.active;
  }

  /** After the scene's frame: who has her and the camera now, the clock's day, the guide and the magnate. */
  frame(dt: number, m: Pick<Mando, "forward" | "right" | "tercera">, mirada: { readonly yaw: number; readonly pitch: number }): void {
    this.reloj += dt;
    const { e, o } = this;
    const { mundo, paseo } = e;
    const { g: rig, f: avatar } = mundo.avatar;
    const { dia } = mundo.reloj();
    if (dia !== this.diaVisto) {
      this.diaVisto = dia;
      this.hechasHoy = new Set();
    }
    o.domenica.tick(dt / S1_DAY_REAL_S, 0.5, 1);
    this.lobos.frame(dt, paseo);
    const enTanque = this.tanques.frame(dt, o.camera, rig, avatar);
    if (!enTanque && this.poderosos.frame(dt)) this.poderosos.camera(o.camera, mirada.yaw, mirada.pitch);
    else if (!enTanque && this.steps.framing) {
      rig.visible = true;
      this.steps.frame(dt, o.camera, rig, avatar);
    }
    this.animales.ocultar((it) => this.poderosos.hides(it));
    const antes = mundo.actuando;
    mundo.actuando = this.tanques.active || this.poderosos.active || !!this.steps.framing;
    if (antes && !mundo.actuando) avatar.wearMask(false);
    mundo.fauna.quieto = mundo.actuando || !!this.reto;
    mundo.personas.escena = this.steps.framing ? this.en : undefined;
    this.jugarEnLaCorona(dt, m);
    // The sheet changes (HUD or panel view, a longer question): the stage follows the room it leaves.
    if (this.steps.framing && (this.cuadro++ & 15) === 0) {
      const b = sheetBand();
      if ((b ? `${Math.round(b.top)}-${Math.round(b.bottom)}` : "") !== this.banda) this.lente(true);
    }
    // The mission she was going to opens as her carpet lands.
    if (this.rumbo && !mundo.viajando && !this.ocupada) {
      const ms = this.rumbo;
      const at = this.misiones.get(ms.id)!;
      this.rumbo = undefined;
      if (this.enPiso(at.area.id)) this.abrirMision(ms);
    }
    this.magnate(dt);
    this.guiar(dt, this.ocupada);
  }

  /** The orange button: hers first (the initiation, a duel, the thing at hand, the floor's team), else the scene's. */
  aqui(base: AlAlcance | undefined): AlAlcance | undefined {
    if (this.ocupada || this.e.mundo.viajando) return undefined;
    // (Looked up a few times a second, as on the ice.)
    if (this.reloj >= this.ofertaT) {
      this.ofertaT = this.reloj + 0.2;
      this.oferta = this.buscar(!!base);
    }
    const st = this.e.mundo.estacion();
    if (!this.oferta && st && base) {
      const area = this.areaPorId.get(st.area);
      const equipo = area?.furnish ? (SIM_RETOS[area.furnish] ?? []) : [];
      if (equipo.length) return { ...base, run: () => this.elegirEnEstacion(area!, equipo, () => base.run()) };
    }
    return this.oferta ?? base;
  }

  /** Where her mission is now (the «Danza del rumbo» of the grimorio). */
  destino(): (Punto & { readonly nombre: string }) | undefined {
    const cur = pasoActual(INICIACION, this.iniciacion);
    const it = cur ? this.pasos.get(cur.id)?.it : undefined;
    if (cur) return it && { x: it.x, y: it.y, z: it.z, nombre: cur.title };
    const ms = this.misionActiva();
    const q = ms && this.misiones.get(ms.id)?.it;
    return q && { x: q.x, y: q.y, z: q.z, nombre: ms.title };
  }

  seres() {
    return this.lobos.seres();
  }

  // --- Tareas: the guide with its two views (T74) ------------------------------------------------------------------
  tareas(): void {
    if (this.guia.visible) return this.guia.close();
    if (this.vista === "misiones") this.abrirMisiones();
    else this.abrirJornada();
  }
  private vistas(on: "misiones" | "jornada") {
    return [
      { label: "Misiones", on: on === "misiones", run: () => this.abrirMisiones() },
      { label: "Jornada", on: on === "jornada", run: () => this.abrirJornada() },
    ];
  }

  /** Misiones: her initiation, «Ir» to each step; once initiated, the powerful ones. */
  private abrirMisiones(): void {
    this.vista = "misiones";
    const cur = pasoActual(INICIACION, this.iniciacion);
    const ini = INICIACION.map((q): GuideStep => {
      const w = this.pasos.get(q.id);
      const hecho = this.iniciacion.has(q.id);
      return {
        icon: q.icon,
        text: q.title,
        detail: `${w?.area.label ?? ""}${q.reto ? ` · con quien trabaje allí · ${q.reto.procedure.steps.length} pasos` : q.magnate ? " · la Magnate te espera" : " · entra en la gran pecera"}`,
        at: w ? { x: w.it.x, z: w.it.z } : undefined,
        state: hecho ? "done" : q === cur || settings.value.misionesLibres ? "now" : "next",
        go: "Ir",
      };
    });
    const pod = cur ? undefined : this.poderosos.steps(this.cuerpo());
    this.guia.open({
      title: cur ? `Misiones · iniciación · ${lineaIniciacion(INICIACION, this.iniciacion)}` : `Misiones · ${pod!.title}`,
      vistas: this.vistas("misiones"),
      plan: this.plano,
      steps: [...ini, ...(pod?.steps ?? [])],
      me: { x: this.e.paseo.x, z: this.e.paseo.z },
      onGo: (i) => {
        if (i < INICIACION.length) {
          const w = this.pasos.get(INICIACION[i]!.id);
          return void (w && this.irA(w.area));
        }
        this.irPoderoso(pod?.where[i - INICIACION.length]);
      },
    });
  }

  /** Jornada: the workday's missions, hers of today in their hours first (the roster), with their locks. */
  private abrirJornada(): void {
    this.vista = "jornada";
    const { dia, hora } = this.e.mundo.reloj();
    const suyas = [...rosterOf(dia, MISSIONS).entries()].sort((a, b) => a[0] - b[0]).map(([, id]) => MISSIONS.find((q) => q.id === id)!);
    const orden = [...new Set([...suyas, ...MISSIONS])].filter((ms) => ms && this.misiones.has(ms.id));
    const activa = this.misionActiva();
    this.guia.open({
      title: `Jornada · día ${dia + 1} · ${Math.floor(hora)}:${String(Math.floor((hora % 1) * 60)).padStart(2, "0")}`,
      vistas: this.vistas("jornada"),
      plan: this.plano,
      steps: orden.map((ms): GuideStep => {
        const st = missionState(ms.id, dia, hora, MISSIONS, this.hechasHoy);
        const { it, area } = this.misiones.get(ms.id)!;
        const r = this.retoDe(ms);
        return {
          icon: ICONO[ms.category],
          text: ms.title,
          detail: `${area.label} · ${r.chore.exercises.length} pasos · da ${RECOMPENSA[r.reward]}`,
          at: suyas.includes(ms) ? { x: it.x, z: it.z } : undefined,
          state: this.hechasHoy.has(ms.id) ? "done" : ms === activa ? "now" : "next",
          locked: st.open ? undefined : st.why,
          go: this.enPiso(area.id) ? "Hacer" : "Ir",
        };
      }),
      me: { x: this.e.paseo.x, z: this.e.paseo.z },
      onGo: (i) => {
        const ms = orden[i]!;
        this.dejarDuelo();
        const { area } = this.misiones.get(ms.id)!;
        if (this.enPiso(area.id)) return this.abrirMision(ms);
        this.irA(area);
        this.rumbo = ms;
        if (this.e.mundo.viajando) this.o.say(`De camino a «${ms.title}»: su reto se abre al llegar`, 5);
      },
    });
  }

  private readonly retoDe = (ms: Mission): Reto => {
    const { it, i } = this.misiones.get(ms.id)!;
    return retosFor(model(it.model), i)[ms.reto ?? 0]!;
  };
  private abrirMision(ms: Mission): void {
    const { it } = this.misiones.get(ms.id)!;
    this.abrirReto(this.retoDe(ms), { hecho: (ok) => void (ok && this.hechasHoy.add(ms.id)), at: this.enCosa(it) });
  }
  /** The mission she is on: the one she goes to, else the block's own now. */
  private misionActiva(): Mission | undefined {
    const { dia, hora } = this.e.mundo.reloj();
    return this.rumbo ?? MISSIONS.find((ms) => this.misiones.has(ms.id) && (missionState(ms.id, dia, hora, MISSIONS, this.hechasHoy) as { now?: boolean }).now);
  }

  private irA(area: Area): void {
    this.dejarDuelo();
    this.rumbo = undefined;
    if (this.enPiso(area.id)) return;
    if (!this.e.mundo.irAPiso(area.id, settings.value.taskTravel === "teletransporte")) this.o.say(`No hay alfombra a ${area.label}`, 3);
  }
  private enPiso(id: string): boolean {
    const a = this.e.mundo.area();
    return !!a && (a === id || id.startsWith(`${a}:`));
  }

  /** The arrow and the beam: her initiation first, else the mission of the hour (hidden on its floor); more beams with «Misiones libres». */
  private guiar(dt: number, ocupada: boolean): void {
    const { paseo } = this.e;
    const lejos = (it: Punto | undefined) => (it && !ocupada && Math.hypot(it.x - paseo.x, it.z - paseo.z) + Math.abs(it.y - paseo.y) > 3 ? it : undefined);
    const cur = pasoActual(INICIACION, this.iniciacion);
    const libres = cur && settings.value.misionesLibres ? pasosAbiertos(INICIACION, this.iniciacion, true).filter((q) => q !== cur) : [];
    while (this.haces.length < libres.length) {
      const b = new GuideBeacon(1.5);
      this.haces.push(b);
      this.e.scene.add(b.root);
    }
    this.haces.forEach((b, i) => b.update(dt, lejos(libres[i] && this.pasos.get(libres[i].id)?.it)));
    let it: Punto | undefined;
    let icono = "";
    if (cur) {
      it = lejos(this.pasos.get(cur.id)?.it);
      icono = cur.icon;
    } else {
      const ms = this.misionActiva();
      const at = ms && this.misiones.get(ms.id);
      if (ms && at && !this.enPiso(at.area.id)) it = lejos(at.it);
      icono = ms ? ICONO[ms.category] : "";
    }
    this.haz.update(dt, it && { x: it.x, y: it.y, z: it.z });
    this.flecha.point(paseo, it, paseo.yaw, icono);
  }

  // --- What is at hand ----------------------------------------------------------------------------------------------
  private repartirCosas(): void {
    const dan = new Map<string, boolean>();
    this.L.instances.forEach((it, i) => {
      if (it.model === "persona") return;
      let si = dan.get(it.model);
      if (si === undefined) dan.set(it.model, (si = retosFor(model(it.model)).length > 0));
      if (!si) return;
      const d = model(it.model);
      const sc = it.scale ?? 1;
      const t: Cosa = { i, label: it.name ?? d.label, modelId: d.id, x: it.x, y: it.y, z: it.z, rot: it.rot, ...(it.plan ? { plan: it.plan } : {}), sx: d.size.x * sc * (it.plan ?? 1), sz: d.size.z * sc * (it.plan ?? 1), sy: d.size.y * sc };
      // A thing lies in every cell its footprint touches.
      const r = Math.hypot(t.sx, t.sz) / 2 + ALCANCE_M;
      for (let cx = Math.floor((t.x - r) / CELDA); cx <= Math.floor((t.x + r) / CELDA); cx++)
        for (let cz = Math.floor((t.z - r) / CELDA); cz <= Math.floor((t.z + r) / CELDA); cz++) {
          const k = `${cx},${cz}`;
          (this.celdas.get(k) ?? this.celdas.set(k, []).get(k)!).push(t);
        }
    });
  }

  private cosaAMano(): Cosa | undefined {
    const { x, y, z } = this.e.paseo;
    // Its animals too, where each is now (their challenges are their species': data/retos.ts).
    const vivos: Cosa[] = [...this.e.mundo.fauna.seres(), ...this.lobos.seres()].flatMap((s, k) => {
      if (Math.hypot(s.x - x, s.z - z) > 25 || !s.especie || !retosFor(model(s.especie)).length) return [];
      const d = model(s.especie).size;
      const sc = s.largoM / Math.max(d.z, d.y);
      return [{ i: k, label: s.nombre, modelId: s.especie, x: s.x, y: s.y, z: s.z, rot: s.objeto?.rotation.y ?? 0, sx: d.x * sc, sz: d.z * sc, sy: d.y * sc }];
    });
    return nearest(x, y, z, [...(this.celdas.get(`${Math.floor(x / CELDA)},${Math.floor(z / CELDA)}`) ?? []), ...vivos], ALCANCE_M);
  }

  private buscar(hayBase: boolean): AlAlcance | undefined {
    if (this.e.paseo.volando) return undefined;
    const ini = this.pasoAMano();
    if (ini) return ini;
    const duelo = this.poderosos.offer(this.cuerpo(), iniciada(INICIACION, this.iniciacion));
    if (duelo?.fuerte) return duelo;
    const cosa = this.cosaAMano();
    if (cosa) return { label: `Reto: ${cosa.label}`, word: retosWord(retosFor(model(cosa.modelId), cosa.i).map(retoTag)), run: () => this.elegirReto(cosa) };
    const guerra = this.corona.offer(this.cuerpo(-SUBE_M));
    if (guerra) return { ...guerra, icon: ICON.chest };
    return hayBase ? undefined : duelo;
  }

  /** The thing's challenges: straight to the sheet if it has one, else the choice; at the great tank, its microcosms. */
  private elegirReto(t: Cosa): void {
    const at: RetoAt = { x: t.x, y: t.y, z: t.z, sy: t.sy, modelId: t.modelId, rot: t.rot, ...(t.plan ? { plan: t.plan } : {}) };
    const propios = retosFor(model(t.modelId), t.i).map((r) => ({ title: r.chore.title, detail: `${r.chore.exercises.length} pasos · da ${RECOMPENSA[r.reward]}${r.reality === "ficción" ? " · magia del santuario" : ""}`, run: () => this.abrirReto(r, { at }) }));
    const micros = (t.modelId === "simulador" ? MICROCOSMOS : []).map((mc) => ({ title: mc.title, detail: mc.detail, run: () => this.entrarEnMicro(t, mc) }));
    chooseReto(this.picker, t.label, [...micros, ...propios]);
  }

  /** A floor's carpet station: its flights and the floor's team challenges. */
  private elegirEnEstacion(area: Area, equipo: readonly SimReto[], volar: () => void): void {
    chooseReto(this.picker, `Estación de alfombras · ${area.label}`, [
      { title: "Volar", detail: "Las alfombras de esta estación", run: volar },
      ...equipo.map((sr) => ({
        title: `En equipo: ${sr.procedure.title}`,
        detail: `${sr.procedure.steps.length} pasos · tú: ${sr.playerRole}; ${sr.roles.length} más en sus papeles · todos ganan ${RECOMPENSA[sr.procedure.reward]}`,
        run: () => this.retoEnEquipo(area.id, sr),
      })),
    ]);
  }

  // --- The initiation -----------------------------------------------------------------------------------------------
  private pasoAMano(): AlAlcance | undefined {
    const libre = settings.value.misionesLibres;
    for (const q of pasosAbiertos(INICIACION, this.iniciacion, libre)) {
      const a = this.pasoAqui(q, libre);
      if (a) return a;
    }
    return undefined;
  }
  private pasoAqui(cur: PasoInicio, libre: boolean): AlAlcance | undefined {
    const w = this.pasos.get(cur.id);
    const { x, y, z } = this.e.paseo;
    if (!w || !this.enPiso(w.area.id)) return undefined;
    const d = Math.hypot(w.it.x - x, w.it.z - z);
    const linea = lineaIniciacion(INICIACION, this.iniciacion);
    if (cur.magnate) {
      if (d > 4) return undefined;
      const a = this.L.areas.find((q) => q.furnish === cur.magnate);
      const sigue = INICIACION[INICIACION.indexOf(cur) + 1];
      const alli = sigue && this.pasos.get(sigue.id);
      return {
        icon: ICON.machine,
        label: `${linea}: ir con la Magnate a ${a?.label ?? cur.magnate}`,
        word: "Seguirla",
        run: () => {
          this.o.say(`La Magnate: «${cur.dice ?? "Ven conmigo"}»`, 8);
          this.iniciacion = hacer(INICIACION, this.iniciacion, cur.id, libre);
          this.guarda.mark("reto");
          if (alli && !libre) {
            const at = this.puesto(alli.it);
            this.ponerEn({ x: at.x - Math.sin(at.yaw) * 0.6, y: at.y, z: at.z - Math.cos(at.yaw) * 0.6, yaw: at.yaw + Math.PI }, at);
          }
          this.escoltaS = 12;
        },
      };
    }
    if (!cur.reto || d > 3.6 || Math.abs(w.it.y - y) > 2) return undefined;
    return {
      icon: ICON.machine,
      label: `${linea}: ${cur.title}`,
      word: "Iniciación",
      run: () =>
        this.retoEnEquipo(
          w.area.id,
          cur.reto!,
          (ok) => {
            if (!ok) return;
            this.iniciacion = hacer(INICIACION, this.iniciacion, cur.id, libre);
            const sigue = pasoActual(INICIACION, this.iniciacion);
            this.o.say(sigue ? `Iniciación: ahora, ${sigue.icon} ${sigue.title}` : "Iniciación completa: eres del santuario", 6);
          },
          cur.sitio,
        ),
    };
  }

  /** The Magnate (Nevaeh): she waits where an initiation step of hers is, and walks with her a while after. */
  private magnate(dt: number): void {
    const { personas } = this.e.mundo;
    if (this.reto) return;
    const cur = pasoActual(INICIACION, this.iniciacion);
    this.escoltaS = Math.max(0, this.escoltaS - dt);
    const w = cur?.magnate ? this.pasos.get(cur.id) : undefined;
    const ella = this.e.paseo;
    if (w || this.escoltaS > 0) {
      const at = w ? this.puesto(w.it) : ella;
      const x = at.x + 1.1;
      const z = at.z + 0.6;
      personas.papel("Nevaeh", { x, y: at.y, z, yaw: Math.atan2(ella.x - x, ella.z - z), motion: "pedir" });
      this.magnateAqui = true;
    } else if (this.magnateAqui) {
      personas.papel("Nevaeh", undefined);
      this.magnateAqui = false;
    }
  }

  // --- The challenges, acted out on their stage ----------------------------------------------------------------------
  /** Where someone stands to work at a placed thing (its station, or in front of it facing it). */
  private puesto(it: It): Punto & { yaw: number } {
    const st = STATIONS[it.model];
    if (st) {
      const w = stationWorld(st, it);
      return { x: w.x, y: it.y + (st.y ?? 0), z: w.z, yaw: w.yaw };
    }
    const r = it.rot ?? 0;
    const d = Math.max(model(it.model).size.z * (it.plan ?? 1) * 0.5 + 0.5, 0.9);
    const x = it.x - Math.sin(r) * d;
    const z = it.z - Math.cos(r) * d;
    return { x, y: it.y, z, yaw: Math.atan2(it.x - x, it.z - z) };
  }
  private enCosa(it: It): RetoAt {
    return { x: it.x, y: it.y, z: it.z, sy: model(it.model).size.y * (it.scale ?? 1), modelId: it.model, rot: it.rot, ...(it.plan ? { plan: it.plan } : {}) };
  }
  /** Puts her at a place, or at the other one if a wall takes it (else she stays). */
  private ponerEn(...sitios: readonly (Punto & { yaw: number })[]): void {
    for (const p of sitios) {
      const y = this.e.mundo.pisable(p.x, p.y, p.z);
      if (y !== undefined) return this.e.mundo.poner({ x: p.x, y, z: p.z, yaw: p.yaw });
    }
  }

  private lente(on: boolean): void {
    const band = on ? sheetBand() : undefined;
    this.banda = band ? `${Math.round(band.top)}-${Math.round(band.bottom)}` : "";
    lens(this.o.camera, on, band ? { band } : {});
  }

  private escena(at: RetoAt, sitio?: SitioReto): void {
    const { paseo } = this.e;
    const st = at.modelId ? STATIONS[at.modelId] : undefined;
    // At a machine she first stands where she gets on it; on her own place she is watched from its side.
    const puesto = st && at.rot !== undefined ? stationWorld(st, at) : undefined;
    const monta = sitio
      ? { x: sitio.x, z: sitio.z, yaw: sitio.yaw, rest: sitio.rest, shot: undefined, feet: new THREE.Vector3(sitio.x, at.y + sitio.y, sitio.z) }
      : puesto && { x: puesto.x, z: puesto.z, yaw: puesto.yaw, rest: undefined, shot: st!.shot, feet: new THREE.Vector3(puesto.x, at.y + (st!.y ?? 0), puesto.z) };
    const lado = sitio ? { x: sitio.x + Math.sin(sitio.yaw + sitio.vista) * 1.1, z: sitio.z + Math.cos(sitio.yaw + sitio.vista) * 1.1 } : puesto?.getOn;
    const desde = { x: lado?.x ?? paseo.x, y: Math.abs(paseo.y - at.y) < 1.2 ? paseo.y : at.y, z: lado?.z ?? paseo.z };
    const stand = focusReto(this.steps, this.o.camera, desde, paseo.yaw, monta ? { ...at, x: monta.x, z: monta.z } : at, undefined, monta ? { feet: monta.feet, yaw: monta.yaw, ...(monta.shot !== undefined ? { shot: monta.shot } : {}), ...(monta.rest !== undefined ? { rest: monta.rest } : {}) } : undefined);
    this.lente(true);
    if (sitio) this.steps.zoomBy(1.35);
    this.en = { x: stand.x, y: at.y, z: stand.z, yaw: Math.atan2(-(at.x - stand.x), -(at.z - stand.z)) };
  }

  /** A challenge on the sheet; each solved step acted out; her reward when it is done. */
  private abrirReto(r: Reto, q: { hecho?: (ok: boolean) => void; at?: RetoAt; paso?: (i: number) => void; sitio?: SitioReto } = {}): void {
    const { duel, domenica, sheet } = this.o;
    const { paseo } = this.e;
    const run = (this.run = new ChoreRun(r.chore));
    this.reto = r;
    this.oferta = undefined;
    this.antes = { x: paseo.x, y: paseo.y, z: paseo.z, yaw: paseo.yaw };
    if (q.at) this.escena(q.at, q.sitio);
    const visual = retoVisual(this.steps, (i: number) => stepAnimation(r, q.at?.modelId, i).acts, () => {
      if (this.steps.framing) this.lente(false);
      this.steps.clear();
    });
    duel.onRightPick = (id, slot) => {
      if (run.current?.id === id) visual.partDone?.(run.step, slot);
    };
    duel.onClose = () => {
      duel.onClose = undefined;
      duel.onRightPick = undefined;
      visual.clear();
      this.reto = this.run = undefined;
      // On a floor and clear of the machine, or back where she was.
      if (this.en) this.ponerEn(this.en, this.antes!);
      this.en = undefined;
      const ok = run.status === "done";
      if (ok) {
        this.o.say(`${r.chore.title}: hecho. ${applyReward(domenica, r.reward)}`, 5);
        this.guarda.mark("reto");
      }
      q.hecho?.(ok);
    };
    duel.show(
      {
        get current() {
          return run.current;
        },
        get progress() {
          return run.step;
        },
        goal: run.steps,
        get lives() {
          return run.mistakesLeft;
        },
        maxLives: run.maxMistakes,
      },
      { ...sheet, title: r.chore.title },
      (ans: Answer) => {
        const i = run.step;
        const ok = run.submit(ans);
        if (ok) {
          visual.stepDone(i);
          q.paso?.(i);
        } else this.steps.rest();
        return { ok };
      },
    );
  }

  /** A team challenge: she at her place, those of the floor in their parts, acting each step with her. */
  private retoEnEquipo(areaId: string, sr: SimReto, despues?: (ok: boolean) => void, sitio?: Sitio): void {
    const { personas } = this.e.mundo;
    const cosas = this.L.instances.filter((it) => it.area === areaId);
    const mia = cosas.find((it) => it.model === sr.player);
    if (!mia) return;
    const puesto = this.puesto(mia);
    const en = sitio && sitioWorld(sitio, mia);
    const yo = en ? { x: en.x, y: mia.y, z: en.z, yaw: en.yaw } : puesto;
    if (!en) this.ponerEn({ ...yo, yaw: yo.yaw + Math.PI });
    const nombres = personas.equipo(areaId, mia.x, mia.z);
    const usadas = new Set<It>();
    const reparto: { nombre: string; k: number; en: Punto & { yaw: number } }[] = [];
    sr.roles.forEach((papel, k) => {
      const nombre = nombres[k];
      if (!nombre) return;
      let at: Punto & { yaw: number };
      if (papel.model) {
        const it = cosas.find((q) => q.model === papel.model && !usadas.has(q));
        if (!it) return;
        usadas.add(it);
        at = this.puesto(it);
      } else {
        // In front of her, facing her (her frame: x to her left, z ahead).
        const f = papel.front!;
        const fx = Math.sin(yo.yaw);
        const fz = Math.cos(yo.yaw);
        const x = yo.x + fz * f.x + fx * f.z;
        const z = yo.z - fx * f.x + fz * f.z;
        at = { x, y: yo.y, z, yaw: Math.atan2(yo.x - x, yo.z - z) };
      }
      personas.papel(nombre, { ...at, motion: papel.motion });
      reparto.push({ nombre, k, en: at });
    });
    // The Magnate, just come with her, watches from 2 m behind her.
    if (this.magnateAqui && !reparto.some((p) => p.nombre === "Nevaeh")) {
      this.escoltaS = 0;
      const x = yo.x - Math.sin(yo.yaw) * 2;
      const z = yo.z - Math.cos(yo.yaw) * 2;
      personas.papel("Nevaeh", { x, y: yo.y, z, yaw: Math.atan2(yo.x - x, yo.z - z), motion: "respirar" });
    }
    const r = procedureReto(sr.procedure);
    this.abrirReto(r, {
      at: this.enCosa(mia),
      hecho: (ok) => {
        for (const p of reparto) personas.papel(p.nombre, undefined);
        despues?.(ok);
        if (!ok) return;
        for (const { nombre: n } of reparto) {
          let c = this.equipo.get(n);
          if (!c) this.equipo.set(n, (c = new CrewMember(n, n.toLowerCase())));
          applyReward(c, r.reward);
        }
        if (!despues) this.o.say(`${r.chore.title}: hecho en equipo. Ganan ${RECOMPENSA[r.reward]}: Doménica, ${reparto.map((p) => p.nombre).join(", ")}.`, 7);
      },
      // Each solved step, the others act their part of it.
      paso: (i) => {
        for (const p of reparto) {
          const pasos = sr.roles[p.k]!.steps;
          if (pasos) personas.papel(p.nombre, { ...p.en, motion: pasos[Math.min(i, pasos.length - 1)]! });
        }
      },
      ...(en ? { sitio: { ...en, y: sitio.y ?? 0, rest: REPOSO[sitio.postura], vista: sitio.vista } } : {}),
    });
  }

  /** A finger on the stage turns it; a pinch or the wheel zooms (in a microcosm, its own camera). */
  private gestosDeEscena(): void {
    const el = this.o.renderer.domElement;
    const zoom = (f: number) => (this.host.current ? this.host.current.zoomBy(f) : this.steps.framing && this.steps.zoomBy(f));
    mapGestures(el, {
      rotate: (dx, dy) => {
        if (this.host.current) this.host.current.gesture(dx, dy);
        else if (this.steps.framing) this.steps.orbit(-dx * 0.008, dy * 0.006);
      },
      zoom: (f) => void zoom(f),
      tap: () => {},
    });
    el.addEventListener("wheel", (ev) => void zoom(ev.deltaY > 0 ? 0.9 : 1.1), { passive: true });
  }

  // --- The simulation machine and the microcosms ---------------------------------------------------------------------
  private entrarEnMicro(t: Cosa, mc: SimMicrocosmos): void {
    const i = this.tanques.nearest(t.x, t.z, 9, t.y);
    if (i === undefined) return;
    // The great tank holds many: those on the plaza go in with her and float round her.
    const { personas } = this.e.mundo;
    const centro = this.tanques.floatAt(i);
    const gente = centro ? personas.alrededor(centro, 30).slice(0, SIM_SPOTS.length) : [];
    gente.forEach((n, k) => {
      const at = this.tanques.floatAt(i, SIM_SPOTS[k])!;
      personas.papel(n, { ...at, yaw: at.yaw + Math.PI, motion: "estrella" });
    });
    // The chunk loads while she goes in (the entry takes ~9 s).
    this.host.load().catch(() => {});
    this.e.mundo.actuando = true;
    this.tanques.enter(i, this.e.paseo, () => {
      this.o.say("Entrando en el microcosmos…", 2);
      this.micro = { tank: i, gente };
      this.host.enter(mc.id).catch(() => {
        // Its chunk did not load (no network, an old page): out of the tank again, as if she had not gone in.
        this.salirDelTanque();
        this.o.say("No se pudo abrir el microcosmos: revisa la conexión y vuelve a probar", 6);
      });
    });
  }

  /** In front of the great tank again, and those who went in with her back to their day. */
  private salirDelTanque(): void {
    const m = this.micro;
    this.micro = undefined;
    const fuera = m && this.tanques.frontOf(m.tank);
    if (fuera) this.e.mundo.poner({ ...fuera, yaw: this.e.paseo.yaw });
    for (const n of m?.gente ?? []) this.e.mundo.personas.papel(n, undefined);
  }

  private vueltaDelMicro(left: { readonly id: string; readonly nombre: string; readonly terminada: boolean }): void {
    // An initiation journey ends when she comes back with its story lived.
    const libre = settings.value.misionesLibres;
    const cur = pasosAbiertos(INICIACION, this.iniciacion, libre).find((q) => q.micro === left.id);
    if (cur && left.terminada) this.iniciacion = hacer(INICIACION, this.iniciacion, cur.id, libre);
    if (cur)
      setTimeout(() => {
        const sigue = pasoActual(INICIACION, this.iniciacion);
        this.o.say(left.terminada ? `Iniciación: ${sigue ? `${sigue.icon} ${sigue.title}` : "completa: eres del santuario"}` : `Iniciación: para seguir, vive la historia entera de ${left.nombre} y vuelve`, 7);
      }, 3500);
    this.o.ui.style.display = "";
    this.o.mando();
    this.salirDelTanque();
    this.guarda.mark("reto");
    this.o.say("De vuelta en el santuario, delante de la máquina", 3);
  }

  // --- The powerful ones and the crown's castles ----------------------------------------------------------------------
  private cuerpo(sube = 0): Body {
    const { x, y, z, nada } = this.e.paseo;
    return { x, y: y + sube, z, motion: nada ? "agua" : "gravedad", area: this.e.mundo.area() ?? "" };
  }
  private poderososDe(especie: string): string[] {
    return especie === "oso-polar" || especie === "morsa" || especie === "ballena" ? [especie] : especie === "orca" ? ["orcas"] : [];
  }
  private crearPoderosos(): PoderososPlay {
    const { o, e } = this;
    return new PoderososPlay(o.root, e.scene, this.animales.animals, this.animales, e.mundo.avatar.f, e.mundo.avatar.g, {
      say: (t, s) => o.say(t, s),
      agua: (x, _y, z) => {
        if (!e.paseo.nada) return undefined;
        const top = e.paseo.terreno.agua?.(x, z);
        return top === undefined ? undefined : { top, bottom: e.paseo.terreno.suelo(x, z) ?? top - 20 };
      },
      zoom: (dir) => o.walker.holdZoom(dir),
      backToPad: () => o.mando(),
      mark: () => this.guarda.mark("reto"),
      cuidaDesde: (especie) => COMIDA_DE_LEJOS_M[especie] ?? 0,
      aprender: (quien) => {
        const h = hechizoQueEnsena(quien);
        if (!h || !o.grimorio.aprender(h.id)) return undefined;
        GamePad.refreshGrimorio();
        return h.nombre;
      },
      grimorio: (aplicar) => o.grimorio.padDuelo(aplicar),
      globales: { plus: { label: "Tareas", open: () => this.tareas() }, areas: () => o.areas(), home: () => o.ajustes(), marcha: (dir) => o.marcha(dir), muestraMarchas: () => o.muestraMarchas() },
    });
  }
  /** The duel with any other animal (src/duelos-fauna.ts), which ends with these. */
  alDejarDuelo: () => void = () => {};
  /** «Ir» during a friendly duel: it ends first, cleanly. */
  dejarDuelo(): void {
    this.alDejarDuelo();
    if (this.poderosos.active) this.poderosos.end("Duelo dejado: se puede volver a jugar cuando quieras");
  }
  /** Next to one of the powerful ones: on the ice by the land ones, swimming by the sea ones. */
  private irPoderoso(w: Punto | undefined): void {
    this.dejarDuelo();
    if (!w) return this.o.say("No está cerca ahora", 3);
    const { terreno } = this.e.paseo;
    for (const r of [5, 7, 9, 12, 16, 22])
      for (let a = 0; a < 16; a++) {
        const x = w.x + Math.cos((a * Math.PI) / 8) * r;
        const z = w.z + Math.sin((a * Math.PI) / 8) * r;
        const s = terreno.suelo(x, z);
        if (s === undefined) continue;
        const agua = terreno.agua?.(x, z);
        const y = agua !== undefined && agua - s > 1.1 ? agua - 1.3 : s;
        if (Math.abs(y - w.y) > 6) continue;
        return this.e.mundo.poner({ x, y, z, yaw: Math.atan2(x - w.x, z - w.z) });
      }
    this.o.say("No hay sitio junto a él ahora", 3);
  }

  /** The Residencia's slides and its pillow war (s1-castillos.ts), at sanctuary 1's heights. */
  private jugarEnLaCorona(dt: number, m: Pick<Mando, "forward" | "right">): void {
    const { paseo } = this.e;
    const b = this.cuerpo(-SUBE_M);
    // Taken elsewhere mid-slide («Ir», a carpet, her flight): the slide does not pull her back.
    const s = this.corona.riding ? this.desliza : undefined;
    if (paseo.volando || (s && Math.hypot(paseo.x - s.x, paseo.z - s.z) > 3)) {
      this.corona.dejarTobogan();
      this.desliza = undefined;
    }
    this.lineaGuerra = this.corona.frame(dt, b);
    if (this.ocupada || paseo.volando) return;
    if (this.corona.tryEnter(b, m.forward !== 0 || m.right !== 0)) this.desliza = { x: paseo.x, z: paseo.z };
    const r = this.corona.rideFrame(dt, b);
    if (!r) return;
    paseo.x = r.body.x;
    paseo.y = r.body.y + SUBE_M;
    paseo.z = r.body.z;
    this.desliza = { x: paseo.x, z: paseo.z };
  }
  /** Where the slide left her last frame. */
  private desliza: { readonly x: number; readonly z: number } | undefined;
  /** The pillow war's line for the corner. */
  lineaGuerra = "";

  // --- The kept game (level 1: saves/domain/terrestre-state.ts) -------------------------------------------------------
  private get estado(): TerrestreState | undefined {
    return this.partida.resume?.level === TERRESTRE_LEVEL ? (this.partida.resume.state as TerrestreState) : undefined;
  }
  private abrirPartida(): void {
    const st = this.estado;
    this.guarda.saved(performance.now() / 1000);
    if (!st) return void setTimeout(() => this.o.say("Eres nueva en el santuario: empieza tu iniciación en el hospital (＋ Tareas, Misiones)", 8), 2500);
    const { mundo } = this.e;
    mundo.ponerReloj(st.day, st.hour);
    this.diaVisto = st.day;
    this.o.domenica.restore(st.member);
    this.iniciacion = new Set(st.iniciacion ?? INICIACION.map((q) => q.id));
    this.poderosos.superados = new Set(st.poderosos ?? []);
    this.poderosos.vinculos = new Map(Object.entries(st.vinculos ?? {}));
    // Games saved before the grimorio held them: the spells of the powerful ones already bonded.
    for (const id of this.poderosos.superados) {
      const h = hechizoQueEnsena(id);
      if (h) this.o.grimorio.aprender(h.id);
    }
    if (st.escenario === ESCENARIO) mundo.poner({ ...st.at, yaw: st.yaw ?? 0 });
    this.o.say(st.escenario === ESCENARIO ? `Partida ${this.partida.resume!.id} recuperada: ${this.partida.resume!.summary.place}` : `Partida ${this.partida.resume!.id} recuperada: el santuario de hielo sigue ahora en el polo del dragón, con todo lo tuyo`, 6);
  }

  guardar(): boolean {
    this.guarda.saved(performance.now() / 1000);
    const { slotId } = this.partida;
    if (!slotId || this.host.current || this.micro) return false;
    const { mundo, paseo } = this.e;
    const { dia, hora } = mundo.reloj();
    const area = mundo.area();
    // On a carpet or in the air: where she will be safe to come back to is where she stands now; what a level keeps
    // that this scene does not use (the giant pig, D66) goes on in the slot as it was.
    const state: TerrestreState = {
      ...this.estado,
      escenario: ESCENARIO,
      day: dia,
      hour: hora,
      at: { x: paseo.x, y: paseo.y, z: paseo.z, area: area ?? "hielo" },
      yaw: paseo.yaw,
      member: this.o.domenica.snapshot(),
      settings: { ajustes: settings.serialized() },
      iniciacion: [...this.iniciacion],
      poderosos: [...this.poderosos.superados],
      vinculos: Object.fromEntries(this.poderosos.vinculos),
      grimorio: this.o.grimorio.g.snapshot(),
    };
    this.guardado++;
    return this.libro.save(slotId, { level: TERRESTRE_LEVEL, boardDay: dia, summary: { vehicle: "Santuario 1", place: (area && this.areaPorId.get(area)?.label) || "El polo del dragón" }, state }).ok;
  }

  // --- Live checks (dev / ?prueba) -------------------------------------------------------------------------------------
  get prueba() {
    return {
      santuario: this,
      misiones: this.misiones.size,
      pasos: this.pasos.size,
      iniciacion: [...this.iniciacion],
      hechasHoy: [...this.hechasHoy],
      guardado: this.guardado,
      reto: this.run && { titulo: this.reto!.chore.title, paso: this.run.step, de: this.run.steps, ahora: this.run.current },
      duelo: this.poderosos.estado,
      iniciar: () => void (this.iniciacion = new Set(INICIACION.map((q) => q.id))),
      irPiso: (id: string, salto = true) => this.e.mundo.irAPiso(id, salto),
      irPoderoso: (i: number) => this.irPoderoso(this.poderosos.steps(this.cuerpo()).where[i]),
      cuerpo: () => this.cuerpo(),
    };
  }
}
