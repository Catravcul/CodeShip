import { companerasDe, descEnMapa, nombreEnMapa } from "@modules/insignias/data/insignias";
import { GUARDIAN_HADAL } from "@modules/aerial-sanctuary/data/fondo-hadal";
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
import { fijarDetalle } from "./adapters/three/detalle-mundo";
import { cornerHud } from "./ui/corner-hud";
import { doneLoading } from "./ui/loading-screen";
import { DuelView, type SessionText } from "./ui/duel-view";
import { TraceView } from "./ui/trace-view";
import { abrirRetoHoja } from "./ui/reto-hoja";
import { CompuertaHost, type EscenaCompuerta } from "./compuerta-host";
import { enHistoria, escenaSuelta, saltarAEscenario, type EscenaSuelta } from "./escena-suelta-estado";
import type { EscenaPropia } from "./escena-propia";
import { DuelosFauna, lugarPropio } from "./duelos-fauna";
import { PODEROSOS } from "@modules/sanctuary-one/data/poderosos";
import { deQuien } from "@modules/maestros/domain/maestro";
import { nombreHechizo, type AulaMaestros } from "./maestros-escena";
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
import { lugaresJefesFondo } from "@modules/aerial-sanctuary/data/jefes-fondo";
import { SALAS_PN } from "@modules/aerial-sanctuary/data/planta-nuclear";
import { PUNTO_COMPUERTA_PLANTA } from "@modules/aerial-sanctuary/data/planta-s2";
import { FONDO_MARINO } from "@modules/aerial-sanctuary/data/fondo-marino";
import { faltanParaNadar, peligrosDelAgua } from "@modules/magia/domain/abismo";
import { ECOVISION } from "@modules/magia/data/hechizos";
import { cajasDeEco } from "@modules/magia/domain/eco-escena";
import { MANDO_VUELO, alLanzarVolar } from "@modules/magia/domain/vuelo";
import type { AreaMap, AreaNode } from "@modules/tasks/application/areas";
import type { SegundaAreaEscena } from "./s1-segunda-area";
import "./ui/lander-cabin.css";
import "./ui/acciones.css";
import "./ui/aerial.css";

/**
 * LOS ESCENARIOS QUE SE CARGAN SOLOS (Berón 2026-12-16 21:07: «he probado a entrar directamente en el fondo marino y me ha
 * parecido que ha cargado primero sanctuary2 y luego el fondo-marino… cada escenario debe ser independiente para cargarse
 * directamente desde la portada de inicio»). La sabana del 1 (hoy la nueva, src/sabana.ts), la planta nuclear y el fondo de la
 * fosa del 2 (src/planta-nuclear.ts, src/fondo-hadal.ts) son trozos aparte que su santuario abre dentro de su página; desde
 * el mapa del mundo, esta página los abre ella sola, con lo que cada uno necesita de un anfitrión (el render, la cámara,
 * los joysticks, el mando con todos sus controles globales, el grimorio, la hoja de retos, los ajustes y el Mapa) y sin
 * construir el hielo ni la nave. Las mismas escenas, nunca copias: la del 2 la abre el mismo `CompuertaHost` de la nave.
 *
 * Salir por su camino (la compuerta, o un sitio del otro escenario en el Mapa) carga ese escenario en su página
 * (escena-suelta-estado.ts `saltarAEscenario`, boot.ts) con la misma ranura. El polo guarda la partida del santuario 1
 * (src/polo-santuario.ts); los demás, aún no (docs/pendientes.md P5).
 */
const QUE: EscenaSuelta = escenaSuelta() ?? "s2-fondo";
const root = document.getElementById("app")!;
// («Detalle del mundo» and «Sombras»: whatever this page makes from here on.)
fijarDetalle(settings.value);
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
const walker = new Walker(root, { move: "s3-move room-move", look: "s3-look room-look", moveLabel: "Moverse" }, moveJoystick(QUE === "s1-sabana" || QUE === "s1-selva" || QUE === "s1-earth-medium" || QUE === "s1-polo-dragon" || QUE === "s1-terreno-polar" || QUE === "s4-oasis" || QUE === "edificio-ring" ? "santuario-terrestre" : "santuario-aereo"));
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
function mapa(nodos: () => AreaNode[], vehicle: AreaMap["vehicle"], whole: string, ir: (id: string) => void, otros: readonly { readonly id: string; readonly label: string; readonly desc: string; readonly ir: () => void }[]): { open(): void } {
  const lejos = Math.max(60, ...nodos().map((n) => Math.hypot(n.centre.x, n.centre.z) + n.half.x)) * 1.2;
  const extra: AreaNode[] = otros.map((o, i) => ({ id: `escenario:${o.id}`, label: o.label, desc: o.desc, goal: o.id, fixture: o.id, ...box(lejos, (i - (otros.length - 1) / 2) * 30, 8), category: "Escenarios" }));
  // (asked again as it opens: someone's place there is where they are now)
  let M: AreaMap = { vehicle, nodes: [...nodos(), ...extra], links: [] };
  const ventana = new AreasWindow(root, {
    here: () => vehicle,
    map: () => M,
    whole,
    go: (n) => {
      const o = otros.find((q) => `escenario:${q.id}` === n.id);
      if (o) return o.ir();
      ir(n.id);
    },
  });
  return {
    open: () => {
      M = { ...M, nodes: [...nodos(), ...extra] };
      ventana.open();
    },
  };
}

let frameEscena: (dt: number) => void = () => {};

if (QUE === "s3-nubes" || QUE === "s1-earth-medium" || QUE === "s1-sabana" || QUE === "s1-selva" || QUE === "s1-polo-dragon" || QUE === "s1-terreno-polar" || QUE === "s4-oasis" || QUE === "edificio-ring") {
  // --- Los escenarios propios (Berón 2026-12-17): la selva y el polo del 1, el oasis del 4 y el edificio del ring, con el mismo anfitrión ---
  // The Terreno Polar (Berón 2026-12-30): the same ice sanctuary with the polar buildings of cast-love/earth/ice (docs/design/terreno-polar.md).
  const polar = QUE === "s1-terreno-polar";
  const polo = QUE === "s1-polo-dragon" || polar;
  // The new savanna (SAB-MAP-001, Berón 2026-12-25): it takes the place of the oldest one (the Serengeti's).
  const sabana = QUE === "s1-sabana";
  // The Casa Santuario of the 8 (Berón 2026-12-17/18): the self-sustaining building, the ring in its basement.
  const casa = QUE === "edificio-ring";
  // The underground sanctuary (Berón 2026-12-28): a cavern a kilometre wide.
  const oasis = QUE === "s4-oasis";
  // The clouds of cast-love/air/clouds (Berón 2027-01-01): the 3's, next to its kingdom and its island.
  const nubes = QUE === "s3-nubes";
  // Earth medio (Berón 2027-01-02): the Cretaceous sanctuary that is to take the Amazon's place.
  const medio1 = QUE === "s1-earth-medium";
  // Open air (the selva, the pole, the great cavern): the grimorio is not narrow there.
  const selva = QUE === "s1-selva" || polo || sabana || oasis || nubes || medio1;
  let defiende = (): boolean => false;
  // A master's lesson (modules/maestros): the challenge with what its species really does; done, it teaches its spell.
  const aula: AulaMaestros = {
    sabe: (h) => grimorio.g.conoce(h),
    leccion: (m) => {
      const r = procedureReto({ id: `maestro:${m.id}`, title: `La lección ${deQuien(m)}`, scenario: `Enseña ${m.materia}`, steps: m.leccion.pasos, wrong: m.leccion.mal, kind: "trabajar", reward: "compania", reality: "real", source: m.leccion.fuente }, undefined, []);
      abrirRetoHoja({ duel, trace, sheet: SHEET }, r.chore, () => {}, (ok) => {
        if (!ok) return say("La lección queda a medias: vuelve cuando quieras", 4);
        applyReward(domenica, r.reward);
        const nuevo = grimorio.aprender(m.hechizo);
        GamePad.refreshGrimorio();
        say(nuevo ? `${m.nombre} te enseña «${nombreHechizo(m.hechizo)}»: ${m.materia}` : `${m.nombre}: bien recordado`, 7);
      });
    },
  };
  const golpe = (g: { dano: { kind: Parameters<typeof domenica.health.add>[0]; severidad: number; mordedura?: boolean }; causa: string }) => domenica.health.add(g.dano.kind, g.dano.severidad, g.causa, !!g.dano.mordedura);
  const escenaPolo = polo ? (await import("./polo")).crearPolo({ camera, say, golpe, seDefiende: () => defiende(), root, aula, edificios: polar ? "polares" : "arbol" }) : undefined;
  const e: EscenaPropia = escenaPolo
    ? escenaPolo
    : sabana
      ? await (await import("./sabana")).crearSabana({ camera, say, golpe, seDefiende: () => defiende(), aula }).catch((err: unknown) => {
          // Its baked relief did not arrive (no network, a 404): say so instead of leaving the loading picture up for ever.
          doneLoading();
          say("No se pudo abrir la Sabana: revisa la conexión y vuelve a cargar la página", 600);
          throw err;
        })
    : QUE === "s1-selva"
      ? (await import("./selva")).crearSelva({ camera, say, golpe, seDefiende: () => defiende() })
    : oasis
      ? (await import("./oasis")).crearOasis({ camera, say, golpe, seDefiende: () => defiende() })
    : nubes
      ? (await import("./nubes-abierto")).crearNubesAbierto({ camera, say, golpe, seDefiende: () => defiende(), aula, root })
    : medio1
      ? (await import("./earth-medium")).crearEarthMedium({ camera, say, golpe, seDefiende: () => defiende(), aula, root })
      : (await import("./casa-santuario")).crearCasa({ camera, renderer, root, say, historia: enHistoria(), libres: settings.value.misionesLibres });
  if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) (window as unknown as { codeshipPropia: unknown }).codeshipPropia = e;
  // Every spell here as anywhere (Berón 2026-12-17: «no puedo volar en la selva ni dentro del edificio»): her walk flies.
  const P = e.paseo;
  // The sanctuary's life (its initiation, jornada, duels and kept game), made below once there is a pad and a grimorio.
  let santuario: import("./polo-santuario").PoloSantuario | undefined;
  // Any of its animals, challenged to a friendly duel (reglas.md §6.7), made below too.
  let duelos: DuelosFauna | undefined;
  const entornoPropio: GrimorioEntorno = {
    say,
    estrecho: () => !selva,
    libre: () => !e.ocupada() && !santuario?.ocupada && !duelos?.active,
    ...(e.seres ? { seres: () => [...e.seres!(), ...(santuario?.seres() ?? [])] } : {}),
    // The echo's floor: the ground (or the water) under each point; in the pole, the tree-buildings' walls too.
    ecoSuelo: (x, z) => {
      // (No floor where a wall stands: the walls echo on their own.)
      const y = P.terreno.suelo(x, z);
      return y === undefined ? undefined : Math.max(y, P.terreno.agua?.(x, z) ?? -Infinity);
    },
    ...(escenaPolo ? { ecoFormas: (o, alcance) => cajasDeEco(escenaPolo.mundo.solidos, o, alcance), rumbo: () => santuario?.destino() } : {}),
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
    { id: "sabana", label: "La Sabana (Santuario 01)", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("sabana") },
    { id: "earth-medium", label: "Earth medio (el Cretácico)", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("earth-medium") },
    { id: "polo-dragon", label: "El polo del dragón de hielo", desc: "Otro escenario del 1: se carga en su página", ir: () => irA("polo-dragon") },
    { id: "terreno-polar", label: "El Terreno Polar", desc: "Otro escenario del 1, el santuario de hielo con los edificios polares: se carga en su página", ir: () => irA("terreno-polar") },
  ].filter((q) => q.id !== (polar ? "terreno-polar" : polo ? "polo-dragon" : sabana ? "sabana" : oasis ? "" : medio1 ? "earth-medium" : ""));
  const otros = nubes
    ? [
        { id: "reino", label: "El reino de las nubes", desc: "Otro escenario del 3: se carga en su página", ir: () => irA("reino") },
        { id: "isla", label: "La isla", desc: "Otro escenario del 3: se carga en su página", ir: () => irA("isla") },
      ]
    : selva
    ? otrosDel1
    : [
        { id: "earth-medium", label: "Earth medio (el Cretácico)", desc: "El santuario 1: se carga en su página", ir: () => irA("earth-medium") },
        { id: "polo-dragon", label: "El polo del dragón de hielo", desc: "El santuario 1: se carga en su página", ir: () => irA("polo-dragon") },
      ];
  const mapaPropio = mapa(
    () => e.sitios().map((q) => ({ id: q.id, label: q.label, desc: q.desc, goal: q.id, fixture: q.id, ...box(q.x, q.z, Math.max(2, q.r)), category: q.cat })),
    "santuario-1",
    polar ? "El Terreno Polar" : polo ? "El polo del dragón" : sabana ? "La Sabana" : oasis ? "El oasis subterráneo" : nubes ? "Las nubes" : medio1 ? "Earth medio" : selva ? "La selva amazónica" : "La Casa Santuario",
    (id) => {
      santuario?.dejarDuelo();
      duelos?.dejar();
      e.ir(id);
    },
    otros,
  );
  // Its fauna's own window and button (the polo, Berón 2026-12-17 15:44 / 16:18): over the grimorio's switch, F on the keyboard.
  const ventanaFauna = e.vistaFauna ? new (await import("./ui/fauna-window")).FaunaWindow(root, () => e.vistaFauna!()) : undefined;
  const cambiaMarcha = (dir: 1 | -1): void => {
    const md = medio();
    if (md === "aire") vueloGear = gearShift(vueloGear, dir);
    else marchas.shift(md, dir);
    say(`Marcha ${md === "aire" ? `x${vueloGear}` : `«${marchas.etiqueta(md)}»`}: ${ritmoSabana(md, marchas, vueloGear).toFixed(1).replace(".", ",")} m/s`, 2);
    mostrar();
  };
  const mando: PadSetup = {
    grimorio: grimorio.pad(),
    zoom: (dir) => walker.holdZoom(dir),
    areas: () => mapaPropio.open(),
    plus: polo && !polar ? { label: "Tareas", open: () => santuario?.tareas() } : tareas(nubes ? "el reino de las nubes" : selva ? "el polo del dragón" : "el ring (sótano): acércate a la jaula (su punto luminoso) para el asalto"),
    view: () => {
      terceraPersona = !terceraPersona;
      say(`Vista: ${terceraPersona ? "3.ª" : "1.ª"} persona`, 2);
    },
    home: ajustes,
    paused: () => e.ocupada() || !!duelos?.active || !!santuario?.ocupada || duel.visible || settingsPanel.visible || !!ventanaFauna?.visible,
    ...(ventanaFauna ? { extra: { label: "Fauna", icon: "🐾", aria: "Fauna: hogares y animales en su mapa", key: "KeyF", press: () => ventanaFauna.open() } } : {}),
    moves: [
      { letter: "A", ...MANDO_VUELO.A, key: "Space", run: (on) => (P.volando || P.bucea || !on ? void (P.subir = on) : grimorio.vuela ? void ((no?: string) => no && say(no, 2))(P.despegar()) : say("A sube con «Volar» activo (en los hechizos) o al bucear", 2)) },
      { letter: "X", ...MANDO_VUELO.X, key: "KeyC", run: (on) => void (P.bajar = on) },
      ...gearMoves((dir) => cambiaMarcha(dir)),
    ],
  };
  const pad = GamePad.use(root, "escena-suelta", mando);
  const medio = (): "suelo" | "agua" | "aire" => (P.volando ? "aire" : P.nada ? "agua" : "suelo");
  const mostrar = (): void => {
    const md = medio();
    if (md === "aire") showGears(pad, (t) => walker.moveTag(t), vueloGear, "vuelo");
    else showMarcha(pad, (t) => walker.moveTag(t), marchas.etiqueta(md), md === "agua" ? "nado" : "paso");
  };
  mostrar();
  let medioVisto = medio();
  let ofrecido = "";
  let oferta: ReturnType<EscenaPropia["aqui"]>;
  // (The sanctuary's game, its missions on the tree-buildings' furniture, is the pole of the dragon's: the Terreno Polar has none yet.)
  if (escenaPolo && !polar) {
    const { PoloSantuario } = await import("./polo-santuario");
    santuario = new PoloSantuario(escenaPolo, {
      root,
      ui,
      renderer,
      camera,
      walker,
      duel,
      sheet: SHEET,
      domenica,
      grimorio,
      say,
      ajustes,
      areas: () => mapaPropio.open(),
      mando: () => {
        GamePad.use(root, "escena-suelta", mando);
        mostrar();
      },
      marcha: cambiaMarcha,
      muestraMarchas: mostrar,
    });
    (escenaPolo.prueba as { santuario?: unknown }).santuario = santuario;
  }
  if ("fauna" in e.retar)
    duelos = new DuelosFauna(
      root,
      e.retar,
      lugarPropio(e),
      {
        say,
        zoom: (dir) => walker.holdZoom(dir),
        backToPad: () => {
          GamePad.use(root, "escena-suelta", mando);
          mostrar();
        },
        grimorio: (aplicar) => grimorio.padDuelo(aplicar),
        globales: { plus: mando.plus!, areas: () => mapaPropio.open(), home: ajustes, marcha: cambiaMarcha, muestraMarchas: mostrar },
      },
      // (The pole of the dragon's powerful ones have their own duels, in their order.)
      santuario ? new Set(PODEROSOS.map((p) => p.morf)) : undefined,
    );
    if (santuario) santuario.alDejarDuelo = () => duelos?.dejar();
  if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) Object.assign(window, { codeshipDuelos: duelos, codeshipSantuario: santuario });
  frameEscena = (dt) => {
    if (santuario?.dentro(dt)) return grimorio.pasaElTiempo(dt);
    const mv = walker.move();
    const lk = walker.look(dt);
    const ocupada = e.ocupada() || duel.visible || !!santuario?.ocupada || !!duelos?.active;
    e.frame(dt, { forward: ocupada ? 0 : mv.forward, right: ocupada ? 0 : mv.right, yaw: ocupada ? 0 : lk.yaw, pitch: ocupada ? 0 : lk.pitch, tercera: terceraPersona, ...(ocupada ? {} : { libre: (...q) => walker.libre(...q) }), velocidad: ritmoSabana(medio(), marchas, vueloGear) });
    santuario?.frame(dt, { forward: mv.forward, right: mv.right, tercera: terceraPersona }, lk);
    duelos?.frame(dt, camera, lk);
    if (medio() !== medioVisto) {
      medioVisto = medio();
      mostrar();
    }
    grimorio.enEscena(e.scene); // a room entered is a scene apart (the savanna's `scene` follows her in)
    grimorio.frame(dt, e.pies());
    // O16: the stick says she is following (the Fauna window's «Seguir»).
    if (e.siguiendo) walker.sigue(e.siguiendo());
    renderer.render(e.scene, camera);
    // The orange button: what is at hand (a door, the cage's challenge).
    const a = ocupada ? undefined : ((santuario ? santuario.aqui(e.aqui()) : e.aqui()) ?? (P.derribada > 0 ? undefined : duelos?.aqui(dt)));
    // (The button runs what is at hand now: two machines side by side may have the same name.)
    oferta = a;
    const k = a ? a.label : "";
    if (k !== ofrecido) {
      ofrecido = k;
      if (!a) offerReto(undefined, () => {});
      else if (a.icon) RootMenu.interact({ icon: a.icon, label: a.label, ...(a.word ? { word: a.word } : {}), onClick: () => oferta?.run() });
      else if (a.puerta) RootMenu.interact({ icon: ICON.door, label: a.label, word: a.word, onClick: () => oferta?.run() });
      else offerReto(a.label.replace(/^Reto: /, ""), () => oferta?.run(), a.word);
    }
    const l = `${e.linea()}${santuario?.lineaGuerra ?? ""}`;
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
    ? [
        ...sitiosFondo().map((q) => ({ id: q.id, label: q.nombre, desc: q.que, goal: q.id, fixture: q.id, ...box(q.x, q.z, q.r), category: "Fondo" })),
        // Its two final bosses (fondo-hadal.ts `jefes`).
        ...lugaresJefesFondo().map((q) => ({ id: q.id, label: q.nombre, desc: q.que, goal: q.id, fixture: q.id, ...box(q.x, q.z, q.r), category: "Personajes" })),
        // The guardian's escort: on the plan, by the guardian.
        ...companerasDe("fondo").map((i) => ({ id: i.id, label: nombreEnMapa(i), desc: descEnMapa(i, "la cabeza del Ichthyotitan"), goal: i.id, fixture: i.id, ...box(GUARDIAN_HADAL.x, GUARDIAN_HADAL.z, GUARDIAN_HADAL.r), category: "Insignias" })),
      ]
    : SALAS_PN.filter((q) => q.id !== "esclusa").map((q) => ({ id: q.id, label: q.nombre, desc: q.que, goal: q.id, fixture: q.id, centre: { x: (q.x0 + q.x1) / 2, y: 1, z: (q.z0 + q.z1) / 2 }, half: { x: (q.x1 - q.x0) / 2, y: 1, z: (q.z1 - q.z0) / 2 }, category: "Salas" }));
  const aLaNave = (): void => irA("nave", fondo ? "autosustento:esclusa" : PUNTO_COMPUERTA_PLANTA);
  const mapaEscena = mapa(() => [...sitios, ...(escena?.sitios?.() ?? []).map((q) => ({ id: q.id, label: q.label, desc: q.desc, goal: q.id, fixture: q.id, ...box(q.x, q.z, q.r), category: q.cat })), ...(escena?.personas?.() ?? []).map((q) => ({ id: q.id, label: q.label, desc: q.desc, goal: q.id, fixture: q.id, ...box(q.x, q.z, q.r), category: "Personajes" }))], "entrenamiento", fondo ? "El fondo de la fosa" : "La planta nuclear", (id) => void escena?.ir?.(id), [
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
    padDuelo: (aplicar) => grimorio.padDuelo(aplicar),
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
  // (the first frame's time can be a little before `last`: never back in time)
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.1));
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
