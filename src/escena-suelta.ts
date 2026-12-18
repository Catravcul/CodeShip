import * as THREE from "three";
import { Walker } from "./adapters/input/walker";
import { moveJoystick } from "@core/realism";
import { isRecord } from "@core/snapshot";
import { DynamicResolution } from "./adapters/three/resolucion-dinamica";
import { personFigure } from "./adapters/three/interior/figure";
import { playSession } from "./adapters/storage/saved-games";
import { GamePad, type PadSetup } from "./ui/game-pad";
import { gearMoves, showGears, showMarcha } from "./ui/gear-pad";
import { GrimorioJugadora, type GrimorioEntorno } from "./grimorio-jugadora";
import { AreasWindow } from "./ui/areas-window";
import { SettingsPanel } from "./ui/settings-panel";
import { settings } from "./ui/settings-store";
import { cornerHud } from "./ui/corner-hud";
import { doneLoading } from "./ui/loading-screen";
import { DuelView, type SessionText } from "./ui/duel-view";
import { TraceView } from "./ui/trace-view";
import { abrirRetoHoja } from "./ui/reto-hoja";
import { CompuertaHost, type EscenaCompuerta } from "./compuerta-host";
import { enHistoria, escenaSuelta, saltarAEscenario, type EscenaSuelta } from "./escena-suelta-estado";
import type { EscenaPropia } from "./escena-propia";
import { RootMenu } from "./ui/root-menu";
import { ICON } from "./ui/icons";
import { offerReto } from "./ui/interaction";
import { CrewMember } from "@modules/crew/domain/crew-member";
import { applyReward, procedureReto } from "@modules/sanctuary-one/application/challenges";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { lugarArea2 } from "@modules/sanctuary-one/application/mapa-s1";
import { ritmoSabana } from "@modules/sanctuary-one/application/ritmo-sabana";
import { Marchas, gearShift, type Gear } from "@modules/aerial-sanctuary/domain/gears";
import { sitiosFondo } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { SALAS_PN } from "@modules/aerial-sanctuary/data/planta-nuclear";
import { PUNTO_COMPUERTA_PLANTA } from "@modules/aerial-sanctuary/data/planta-s2";
import { FONDO_MARINO } from "@modules/aerial-sanctuary/data/fondo-marino";
import { faltanParaNadar, peligrosDelAgua } from "@modules/magia/domain/abismo";
import { ECOVISION } from "@modules/magia/data/hechizos";
import { MANDO_VUELO, alLanzarVolar } from "@modules/magia/domain/vuelo";
import type { AreaMap, AreaNode } from "@modules/tasks/application/areas";
import type { SegundaAreaEscena } from "./s1-segunda-area";
import "./ui/lander-cabin.css";
import "./ui/acciones.css";
import "./ui/aerial.css";

/**
 * LOS ESCENARIOS QUE SE CARGAN SOLOS (Berón 2026-12-16 21:07: «he probado a entrar directamente en el fondo marino y me ha
 * parecido que ha cargado primero sanctuary2 y luego el fondo-marino… cada escenario debe ser independiente para cargarse
 * directamente desde la portada de inicio»). La sabana del 1 (src/s1-segunda-area.ts), la planta nuclear y el fondo de la
 * fosa del 2 (src/planta-nuclear.ts, src/fondo-hadal.ts) son trozos aparte que su santuario abre dentro de su página; desde
 * el mapa del mundo, esta página los abre ella sola, con lo que cada uno necesita de un anfitrión (el render, la cámara,
 * los joysticks, el mando con todos sus controles globales, el grimorio, la hoja de retos, los ajustes y el Mapa) y sin
 * construir el hielo ni la nave. Las mismas escenas, nunca copias: la del 2 la abre el mismo `CompuertaHost` de la nave.
 *
 * Salir por su camino (la compuerta, o un sitio del otro escenario en el Mapa) carga ese escenario en su página
 * (escena-suelta-estado.ts `saltarAEscenario`, boot.ts) con la misma ranura. Aún no se guarda la partida aquí
 * (docs/pendientes.md P5).
 */
const QUE: EscenaSuelta = escenaSuelta() ?? "s2-fondo";
const root = document.getElementById("app")!;
document.body.classList.add("in-s3", "in-room");

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
root.appendChild(renderer.domElement);
const dynRes = new DynamicResolution(renderer);
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 20000);
camera.rotation.order = "YXZ";
window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});
const walker = new Walker(root, { move: "s3-move room-move", look: "s3-look room-look", moveLabel: "Moverse" }, moveJoystick(QUE === "s1-sabana" || QUE === "s1-selva" || QUE === "s1-polo" || QUE === "s1-polo-dragon" || QUE === "s1-lengai" || QUE === "edificio-ring" || QUE === "edificio-casa" ? "santuario-terrestre" : "santuario-aereo"));
walker.camera = camera;
walker.enabled = true;

const ui = document.createElement("div");
ui.className = "cabin-ui";
ui.innerHTML = `<div class="cab-where"></div><div class="cab-toast" role="status"></div>`;
root.appendChild(ui);
const whereEl = ui.querySelector<HTMLElement>(".cab-where")!;
cornerHud(whereEl);
const toast = ui.querySelector<HTMLElement>(".cab-toast")!;
let toastFor = 0;
function say(text: string, s = 4): void {
  toast.textContent = text;
  toast.classList.add("on");
  toastFor = s;
}

// The game's slot (boot.ts started its session): her grimorio and its settings come with her from her kept game.
const guardado = isRecord(playSession().resume?.state) ? (playSession().resume!.state as Record<string, unknown>) : undefined;
const domenica = new CrewMember("Doménica", "domenica");
const marchas = new Marchas();
let vueloGear: Gear = 1;
let terceraPersona = false;

// The challenges' sheet (the same as on board): the plant's machines.
const duel = new DuelView(root);
const trace = new TraceView(root, duel);
const SHEET: SessionText = { title: "", progress: "Pasos", lives: "Intentos", order: "Ordena los pasos", submit: "Hacerlo", ok: "Paso hecho", bad: "Así no: inténtalo otra vez", sheet: true };

const settingsPanel = new SettingsPanel(root);
settingsPanel.addRow({ id: "suelta-inicio", label: "Pantalla de inicio", help: "Vuelve a la pantalla de inicio (el mapa del mundo) para elegir otro escenario", value: () => "Ir", next: () => location.reload() });
const ajustes = (): void => (settingsPanel.visible ? settingsPanel.close() : settingsPanel.open("Botón de inicio del mando"));

/** To another escenario of its sanctuary, in its own page, with the same slot. */
const irA = (escenario: string, punto?: string): void => saltarAEscenario({ escenario, slot: playSession().slotId, ...(punto ? { punto } : {}) });
/** «+»: the sanctuary's tasks are on its main escenario (the ice, the ship). */
const tareas = (donde: string): PadSetup["plus"] => ({ label: "Tareas", open: () => say(`Las tareas del santuario están en ${donde}: llega con el Mapa`, 4) });

// --- El Mapa: los sitios de este escenario (su «Ir») y los otros escenarios de su santuario (su página) ---
const box = (x: number, z: number, r: number) => ({ centre: { x, y: 1, z }, half: { x: r, y: 1, z: r } });
function mapa(nodos: AreaNode[], vehicle: AreaMap["vehicle"], whole: string, ir: (id: string) => void, otros: readonly { readonly id: string; readonly label: string; readonly desc: string; readonly ir: () => void }[]): AreasWindow {
  const lejos = Math.max(60, ...nodos.map((n) => Math.hypot(n.centre.x, n.centre.z) + n.half.x)) * 1.2;
  const extra: AreaNode[] = otros.map((o, i) => ({ id: `escenario:${o.id}`, label: o.label, desc: o.desc, goal: o.id, fixture: o.id, ...box(lejos, (i - (otros.length - 1) / 2) * 30, 8), category: "Escenarios" }));
  const M: AreaMap = { vehicle, nodes: [...nodos, ...extra], links: [] };
  return new AreasWindow(root, {
    here: () => vehicle,
    map: () => M,
    whole,
    go: (n) => {
      const o = otros.find((q) => `escenario:${q.id}` === n.id);
      if (o) return o.ir();
      ir(n.id);
    },
  });
}

let frameEscena: (dt: number) => void = () => {};

if (QUE === "s1-selva" || QUE === "s1-polo" || QUE === "s1-polo-dragon" || QUE === "s1-lengai" || QUE === "edificio-ring" || QUE === "edificio-casa") {
  // --- Los escenarios propios (Berón 2026-12-17): la selva y el polo del 1 y el edificio del ring, con el mismo anfitrión ---
  const polo = QUE === "s1-polo" || QUE === "s1-polo-dragon";
  // Its copy with the ice dragon and the tree-buildings (Berón 2026-12-18).
  const poloDragon = QUE === "s1-polo-dragon";
  // The savanna recreated (Berón 2026-12-17), with the pole's recipe.
  const lengai = QUE === "s1-lengai";
  // The Casa Santuario of the 8 (Berón 2026-12-17): the self-sustaining building, a compartment per floor.
  const casa = QUE === "edificio-casa";
  // Open air (the selva, the pole): the grimorio is not narrow there.
  const selva = QUE === "s1-selva" || polo || lengai;
  let defiende = (): boolean => false;
  const golpe = (g: { dano: { kind: Parameters<typeof domenica.health.add>[0]; severidad: number; mordedura?: boolean }; causa: string }) => domenica.health.add(g.dano.kind, g.dano.severidad, g.causa, !!g.dano.mordedura);
  const e: EscenaPropia = polo
    ? (await import("./polo")).crearPolo({ camera, say, golpe, seDefiende: () => defiende(), dragon: poloDragon, root })
    : lengai
      ? (await import("./lengai")).crearLengai({ camera, say, golpe, seDefiende: () => defiende() })
    : QUE === "s1-selva"
      ? (await import("./selva")).crearSelva({ camera, say, golpe, seDefiende: () => defiende() })
      : casa
        ? (await import("./casa-santuario")).crearCasa({ camera, say })
      : (await import("./edificio-combate")).crearEdificio({ camera, renderer, root, say, historia: enHistoria(), libres: settings.value.misionesLibres });
  if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) (window as unknown as { codeshipPropia: unknown }).codeshipPropia = e;
  // Every spell here as anywhere (Berón 2026-12-17: «no puedo volar en la selva ni dentro del edificio»): her walk flies.
  const P = e.paseo;
  const entornoPropio: GrimorioEntorno = {
    say,
    estrecho: () => !selva,
    libre: () => !e.ocupada(),
    ...(e.seres ? { seres: () => e.seres!() } : {}),
    cuerpo: domenica,
    cuerpoMira: () => P.yaw,
    mirada: () => ({ rumbo: P.yaw, inclinacion: P.pitch }),
    primera: () => !terceraPersona,
    volar: {
      accion: () => alLanzarVolar({ volando: P.volando }),
      hacer: (q) => {
        const no = q === "despegar" ? P.despegar() : P.aterrizar();
        if (q === "despegar") GamePad.grimorio(false);
        return no;
      },
    },
    magnate: () => settings.value.grimorioMagnate,
    tallaSinFigura: true,
    cuerpoEn: () => (P.volando ? "aire" : P.nada ? "agua" : "suelo"),
    volando: () => P.volando,
  };
  const grimorio = new GrimorioJugadora(e.scene, entornoPropio, guardado?.grimorio);
  defiende = () => grimorio.defendiendo();
  const otrosDel1 = [
    { id: "santuario", label: "El glaciar (santuario de hielo)", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("santuario") },
    { id: "sabana", label: "La sabana del Serengeti", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("sabana") },
    { id: "selva", label: "La selva amazónica", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("selva") },
    { id: "polo", label: "El polo (estrecho de Hinlopen)", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("polo") },
    { id: "polo-dragon", label: "El polo del dragón de hielo", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("polo-dragon") },
    { id: "lengai", label: "La sabana recreada (Ol Doinyo Lengai)", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("lengai") },
  ].filter((q) => q.id !== (poloDragon ? "polo-dragon" : polo ? "polo" : lengai ? "lengai" : "selva"));
  const otros = selva
    ? otrosDel1
    : [
        { id: "selva", label: "La selva amazónica", desc: "El santuario 1: se carga en su página", ir: () => irA("selva") },
        { id: "santuario", label: "El glaciar (santuario de hielo)", desc: "El santuario 1: se carga en su página", ir: () => irA("santuario") },
      ];
  const mapaPropio = mapa(
    e.sitios().map((q) => ({ id: q.id, label: q.label, desc: q.desc, goal: q.id, fixture: q.id, ...box(q.x, q.z, Math.max(2, q.r)), category: q.cat })),
    "santuario-1",
    poloDragon ? "El polo del dragón" : polo ? "El polo" : lengai ? "La sabana recreada" : selva ? "La selva amazónica" : casa ? "La Casa Santuario" : "El edificio del ring",
    (id) => e.ir(id),
    otros,
  );
  // Its fauna's own window and button (the polo, Berón 2026-12-17 15:44 / 16:18): over the grimorio's switch, F on the keyboard.
  const ventanaFauna = e.vistaFauna ? new (await import("./ui/fauna-window")).FaunaWindow(root, () => e.vistaFauna!()) : undefined;
  const pad = GamePad.use(root, "escena-suelta", {
    grimorio: grimorio.pad(),
    zoom: (dir) => walker.holdZoom(dir),
    areas: () => mapaPropio.open(),
    plus: tareas(selva ? "el glaciar" : casa ? "el ring (la Casa Santuario aún no tiene misiones)" : "el ring: acércate a la jaula (su punto luminoso) para el asalto"),
    view: () => {
      terceraPersona = !terceraPersona;
      say(`Vista: ${terceraPersona ? "3.ª" : "1.ª"} persona`, 2);
    },
    home: ajustes,
    paused: () => e.ocupada() || settingsPanel.visible || !!ventanaFauna?.visible,
    ...(ventanaFauna ? { extra: { label: "Fauna", icon: "🐾", aria: "Fauna: hogares y animales en su mapa", key: "KeyF", press: () => ventanaFauna.open() } } : {}),
    moves: [
      { letter: "A", ...MANDO_VUELO.A, key: "Space", run: (on) => (P.volando ? void (P.subir = on) : on && grimorio.vuela ? void ((no?: string) => no && say(no, 2))(P.despegar()) : on ? say("A sube con «Volar» activo (en los hechizos)", 2) : undefined) },
      { letter: "X", ...MANDO_VUELO.X, key: "KeyC", run: (on) => void (P.bajar = on) },
      ...gearMoves((dir) => {
        const md = medio();
        if (md === "aire") vueloGear = gearShift(vueloGear, dir);
        else marchas.shift(md, dir);
        say(`Marcha ${md === "aire" ? `x${vueloGear}` : `«${marchas.etiqueta(md)}»`}: ${ritmoSabana(md, marchas, vueloGear).toFixed(1).replace(".", ",")} m/s`, 2);
        mostrar();
      }),
    ],
  });
  const medio = (): "suelo" | "agua" | "aire" => (P.volando ? "aire" : P.nada ? "agua" : "suelo");
  const mostrar = (): void => {
    const md = medio();
    if (md === "aire") showGears(pad, (t) => walker.moveTag(t), vueloGear, "vuelo");
    else showMarcha(pad, (t) => walker.moveTag(t), marchas.etiqueta(md), md === "agua" ? "nado" : "paso");
  };
  mostrar();
  let medioVisto = medio();
  let ofrecido = "";
  frameEscena = (dt) => {
    const mv = walker.move();
    const lk = walker.look(dt);
    const ocupada = e.ocupada();
    e.frame(dt, { forward: ocupada ? 0 : mv.forward, right: ocupada ? 0 : mv.right, yaw: ocupada ? 0 : lk.yaw, pitch: ocupada ? 0 : lk.pitch, tercera: terceraPersona, velocidad: ritmoSabana(medio(), marchas, vueloGear) });
    if (medio() !== medioVisto) {
      medioVisto = medio();
      mostrar();
    }
    grimorio.frame(dt, e.pies());
    // O16: the stick says she is following (the Fauna window's «Seguir»).
    if (e.siguiendo) walker.sigue(e.siguiendo());
    renderer.render(e.scene, camera);
    // The orange button: what is at hand (a door, the cage's challenge).
    const a = ocupada ? undefined : e.aqui();
    const k = a ? a.label : "";
    if (k !== ofrecido) {
      ofrecido = k;
      if (!a) offerReto(undefined, () => {});
      else if (a.puerta) RootMenu.interact({ icon: ICON.door, label: a.label, word: a.word, onClick: () => a.run() });
      else offerReto(a.label.replace(/^Reto: /, ""), () => a.run(), a.word);
    }
    const l = e.linea();
    if (whereEl.textContent !== l) whereEl.textContent = l;
  };
} else if (QUE === "s1-sabana") {
  // --- La sabana del 1 (K7): su escena, como la abre el hielo, con su grimorio, sus marchas y su vista desde atrás ---
  const m = await import("./s1-segunda-area");
  const a = m.crearSegundaArea({
    renderer,
    camera,
    walker,
    say,
    velocidad: (md) => ritmoSabana(md, marchas, vueloGear),
    golpe: (g) => domenica.health.add(g.dano.kind, g.dano.severidad, g.causa, !!g.dano.mordedura),
    seDefiende: () => grimorio.defendiendo(),
  });
  // Live checks (tools, Playwright): the savanna's scene by hand.
  if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) (window as unknown as { codeshipSabana: unknown }).codeshipSabana = a;
  const avatar = personFigure("Doménica");
  avatar.root.scale.setScalar(0.92);
  const rig = new THREE.Group();
  rig.add(avatar.root);
  let paso = 0;
  const anima = (metros: number, dt: number, volando: boolean): void => {
    paso += Math.min(metros * (marchas.corre("suelo") ? 2.2 : 3), 2 * Math.PI * 4.5 * dt);
    if (volando) avatar.fly(paso * 0.1, metros > 0, { climb: 0, superhero: false });
    else if (metros > 0 && marchas.corre("suelo")) avatar.run(paso);
    else avatar.walk(paso, metros > 0 ? 1 : 0);
    avatar.update(dt, volando || marchas.corre("suelo") ? 16 : 3);
  };
  const entorno: GrimorioEntorno = {
    say,
    estrecho: () => false,
    libre: () => !duel.visible,
    seres: () => a.seres(),
    mar: () => a.mar(),
    ecoFormas: (o, alcance) => a.formasEco(o, alcance),
    cuerpo: domenica,
    nivelDelMar: a.B.aguaY,
    cuerpoMira: () => a.mirada().rumbo,
    mirada: () => a.mirada(),
    primera: () => !terceraPersona,
    volar: {
      accion: () => alLanzarVolar({ volando: a.volando }),
      hacer: (q) => {
        const no = q === "despegar" ? a.despegar() : a.aterrizar();
        if (q === "despegar") GamePad.grimorio(false);
        return no;
      },
    },
    magnate: () => settings.value.grimorioMagnate,
    tallaSinFigura: true,
    cuerpoEn: () => (a.volando ? "aire" : a.enElAgua() ? "agua" : "suelo"),
    volando: () => a.volando,
  };
  const grimorio = new GrimorioJugadora(a.scene, entorno, guardado?.grimorio);
  const medio = (): "suelo" | "agua" | "aire" => (a.volando ? "aire" : a.enElAgua() ? "agua" : "suelo");
  const mostrarMarcha = (): void => {
    const md = medio();
    if (md === "aire") showGears(pad, (t) => walker.moveTag(t), vueloGear, "vuelo");
    else showMarcha(pad, (t) => walker.moveTag(t), marchas.etiqueta(md), md === "agua" ? "nado" : "paso");
  };
  const marcha = (dir: 1 | -1): void => {
    const md = medio();
    if (md === "aire") vueloGear = gearShift(vueloGear, dir);
    else marchas.shift(md, dir);
    say(`Marcha ${md === "aire" ? `x${vueloGear}` : `«${marchas.etiqueta(md)}»`}: ${ritmoSabana(md, marchas, vueloGear).toFixed(1).replace(".", ",")} m/s`, 2);
    mostrarMarcha();
  };
  const mapaSabana = mapa(
    AREA2_S1.sitios().map((q) => ({ ...lugarArea2(q), id: q.id, desc: q.desc, goal: q.id, fixture: q.id, ...box(q.x, q.z, Math.max(4, q.r)), category: AREA2_S1.chip })),
    "santuario-1",
    AREA2_S1.nombre,
    (id) => void a.ir(id),
    [{ id: "santuario", label: "El glaciar (santuario de hielo)", desc: "El otro escenario del 1: se carga en su página", ir: () => irA("santuario") }],
  );
  const pad = GamePad.use(root, "escena-suelta", {
    grimorio: grimorio.pad(),
    zoom: (dir) => walker.holdZoom(dir),
    areas: () => mapaSabana.open(),
    plus: tareas("el glaciar"),
    view: () => {
      terceraPersona = !terceraPersona;
      say(`Vista: ${terceraPersona ? "3.ª" : "1.ª"} persona`, 2);
    },
    home: ajustes,
    paused: () => duel.visible || settingsPanel.visible,
    moves: [
      { letter: "A", ...MANDO_VUELO.A, key: "Space", run: (on) => (a.volando ? void (a.subir = on) : on && grimorio.vuela ? void a.despegar() : on ? say("A sube con «Volar» activo (en los hechizos)", 2) : undefined) },
      { letter: "X", ...MANDO_VUELO.X, key: "KeyC", run: (on) => void (a.bajar = on) },
      ...gearMoves(marcha),
    ],
  });
  mostrarMarcha();
  frameEscena = (dt) => {
    a.talla = grimorio.talla;
    if (terceraPersona) {
      if (rig.parent !== a.scene) a.scene.add(rig);
      rig.visible = true;
      a.tercera = { figura: rig, dist: 4.5, anima };
    } else {
      a.tercera = undefined;
      rig.visible = false;
    }
    a.frame(dt);
    grimorio.frame(dt, a.pies());
    renderer.render(a.scene, camera);
    const l = a.linea();
    if (whereEl.textContent !== l) whereEl.textContent = l;
  };
} else {
  // --- La planta nuclear o el fondo de la fosa del 2: su escena, abierta por el mismo anfitrión de las compuertas ---
  const fondo = QUE === "s2-fondo";
  const COMPUERTA = fondo ? "compuerta-arriba" : "compuerta-planta";
  const grimorio = new GrimorioJugadora(new THREE.Group(), { say, estrecho: () => false, libre: () => !duel.visible, magnate: () => settings.value.grimorioMagnate }, guardado?.grimorio);
  if (fondo) {
    // As out of the ship swimming (aerial-sanctuary.ts salirNadando): «Abismo» and «Luz», and the masters' «Ecovisión».
    const faltan = faltanParaNadar(peligrosDelAgua({ profM: FONDO_MARINO.marM.value, aguaC: FONDO_MARINO.aguaFondoC }), (id) => grimorio.g.activo(id));
    grimorio.activarEstados(faltan, true);
    if (!grimorio.g.conoce(ECOVISION.id)) grimorio.g.aprender(ECOVISION.id);
  }
  const nave = "la nave de agua";
  let escena: EscenaCompuerta | undefined;
  const sitios: AreaNode[] = fondo
    ? sitiosFondo().map((q) => ({ id: q.id, label: q.nombre, desc: q.que, goal: q.id, fixture: q.id, ...box(q.x, q.z, q.r), category: "Fondo" }))
    : SALAS_PN.filter((q) => q.id !== "esclusa").map((q) => ({ id: q.id, label: q.nombre, desc: q.que, goal: q.id, fixture: q.id, centre: { x: (q.x0 + q.x1) / 2, y: 1, z: (q.z0 + q.z1) / 2 }, half: { x: (q.x1 - q.x0) / 2, y: 1, z: (q.z1 - q.z0) / 2 }, category: "Salas" }));
  const aLaNave = (): void => irA("nave", fondo ? "autosustento:esclusa" : PUNTO_COMPUERTA_PLANTA);
  const mapaEscena = mapa(sitios, "entrenamiento", fondo ? "El fondo de la fosa" : "La planta nuclear", (id) => void escena?.ir?.(id), [
    { id: "nave", label: "La nave de agua", desc: "Por la compuerta, a la nave (se carga en su página)", ir: aLaNave },
    ...(fondo ? [{ id: "planta", label: "La planta nuclear", desc: "Tras su compuerta, en la roca (se carga en su página)", ir: () => irA("planta") }] : [{ id: "fondo", label: "El fondo de la fosa", desc: "Por la compuerta de arriba, nadando (se carga en su página)", ir: () => irA("fondo") }]),
  ]);
  const host = new CompuertaHost({
    root,
    renderer,
    camera,
    walker,
    openSettings: ajustes,
    hora: () => 8 + performance.now() / 60000,
    reto: (q, beat, done) => {
      const r = procedureReto(q);
      abrirRetoHoja({ duel, trace, sheet: SHEET }, r.chore, beat, (ok) => done(ok, ok ? `${q.title}: superado. ${applyReward(domenica, r.reward)}` : `${q.title}: sin terminar`));
    },
    hechizosActivos: () => grimorio.g.activos.map((h) => ({ id: h.id, nombre: h.nombre, efecto: grimorio.efectoActivo(h.id) })),
    pad: GamePad,
    terceraPersona: () => terceraPersona,
    cambiarVista: () => {
      terceraPersona = !terceraPersona;
      say(`Vista: ${terceraPersona ? "3.ª" : "1.ª"} persona`, 2);
    },
    marchas,
    // What the ship's pad shares behind a gate, here its own: the spells, the tasks, the Mapa and the settings.
    naveMando: () => ({ grimorio: grimorio.pad(), plus: tareas(nave), areas: () => mapaEscena.open(), home: ajustes }),
    changed: (e) => {
      escena = e;
      if (e) grimorio.cambiarEscena(e.scene, { say, estrecho: () => false, libre: () => !duel.visible, magnate: () => settings.value.grimorioMagnate });
    },
    // Out through its gate: to the ship, in its page, in front of that gate.
    back: () => aLaNave(),
  });
  // Test hook (dev or ?prueba): the scene behind its gate (O16: the trench floor's hatch button, live).
  if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) (window as unknown as { codeshipSuelta: unknown }).codeshipSuelta = { host };
  frameEscena = (dt) => {
    host.frame(dt);
    grimorio.pasaElTiempo(dt);
  };
  if (!(await host.enter(COMPUERTA, { aNado: fondo }))) say("No se pudo abrir el escenario: vuelve al inicio", 6);
}

let last = performance.now();
let primero = true;
function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  dynRes.frame(now);
  frameEscena(dt);
  if (toastFor > 0 && (toastFor -= dt) <= 0) toast.classList.remove("on");
  if (primero) {
    primero = false;
    requestAnimationFrame(() => doneLoading());
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
