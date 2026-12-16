import * as THREE from "three";
import { Walker } from "./adapters/input/walker";
import { moveJoystick } from "@core/realism";
import { OfanimVista, type PoseOfan } from "./adapters/three/ofanim";
import { SolRegion, aDibujo, enMundo } from "./adapters/three/sol-region";
import { DynamicResolution } from "./adapters/three/resolucion-dinamica";
import { GamePad } from "./ui/game-pad";
import { GrimorioJugadora } from "./grimorio-jugadora";
import { gearMoves, showGears } from "./ui/gear-pad";
import { AreasWindow } from "./ui/areas-window";
import { SettingsPanel } from "./ui/settings-panel";
import { settings } from "./ui/settings-store";
import { cornerHud } from "./ui/corner-hud";
import { doneLoading } from "./ui/loading-screen";
import { Burbujas, repartir, type BurbujaEnPantalla } from "./ui/burbujas";
import { GEARS, gearShift, type Gear } from "@modules/aerial-sanctuary/domain/gears";
import type { AreaMap, AreaNode, AreaPerson } from "@modules/tasks/application/areas";
import { DOMENICA_ID, DOMENICA_IRIS, DOMENICA_OFAN, GRUPOS, INICIO, LIMITES, MANCHAS, PUNTO_DESCENSO, ofanDe, posMiembro, temperaturaEn, type GrupoOfanim } from "@modules/sol/data/escena";
import { AR13664, VUELO_MARCHAS } from "@modules/sol/data/region-activa";
import { CAPAS_SOL } from "@modules/sol/data/capas";
import { FRASES } from "@modules/sol/data/frases";
import { puntosJunto, Seguimiento } from "@modules/tasks/application/seguir";
import { charla, menteDe, type Mente } from "@modules/sol/domain/hilos";
import { motor } from "@modules/sol/domain/motor";
import type { Ofan, Vec3 } from "@modules/sol/domain/ofan";
import { enRuta, rutaVolando, techoRuta, volar, type PosVuelo, type RutaVuelo } from "@modules/sol/domain/vuelo";
import { avanzar, entraEnPozo, etapaActual, fraccionDescenso, hecha, misionNueva, profMaximaM, profundidadKm, profundidadM, puedeBajar, type EstadoMision } from "@modules/sol/domain/mision";
import { DESCENSO, ETAPAS_SOL, INTERIOR_RADIO_M, LLEGADA_TIERRA, POZO, enProfundidad } from "@modules/sol/data/mision";
import { planBox } from "@modules/missions/domain/guia";
import { SolInterior, TierraProvisional } from "./adapters/three/sol-interior";
import { GuideBeacon } from "./adapters/three/guide-beacon";
import { personFigure } from "./adapters/three/interior/figure";
import { GuideArrow, GuideWindow, planLabel, planUnit, type GuideStep } from "./ui/mission-guide";
import { Cine } from "./ui/cinematica";
import "./ui/lander-cabin.css";
import "./ui/acciones.css";
import "./ui/aerial.css";

/**
 * EL SANTUARIO 8, EL SOL (D167, T125; docs/design/santuario8-sol.md): un trozo de fotosfera con su horizonte curvo, la
 * granulación que hierve, dos manchas, los edificios de plasma y los grupos de ofanim que charlan todos a la vez en varias
 * direcciones. Doménica es una ofanim y vuela con el mando de todos los niveles (ui/game-pad.ts): el joystick «Volar» la
 * lleva hacia donde mira, A sube, X baja, L/R las marchas; «−» el Mapa (sitios y Personajes), captura la Vista (1.ª/3.ª
 * persona), inicio los Ajustes, «+» las Misiones.
 *
 * LA PRIMERA MISIÓN (D168, T126; §9 del doc): del punto de descenso (en la umbra de la mancha grande) baja con X por la
 * zona convectiva, la radiativa y el núcleo (modo «interior», adapters/three/sol-interior.ts) hasta el pozo que parece el
 * universo; al entrar, la cinemática de la transformación (ui/cinematica.ts, «domenica-humana») y la llegada a la Tierra
 * como humana (modo «tierra»: un punto provisional, por definir por Berón), que enlaza con el santuario 1.
 */
const root = document.getElementById("app")!;
// The gravity levels' stick styles («Moverse» and «Mirar») serve the flight too.
document.body.classList.add("in-s3");

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
root.appendChild(renderer.domElement);
const resolucion = new DynamicResolution(renderer);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 9000);
camera.rotation.order = "YXZ";
// The light comes from below (the photosphere) and a little from the corona above.
scene.add(new THREE.HemisphereLight(0x6a2414, 0xffb860, 1.5));
const bajo = new THREE.DirectionalLight(0xffc27a, 2.2);
bajo.position.set(0.2, -1, 0.3);
scene.add(bajo);
const alto = new THREE.DirectionalLight(0xffe6d0, 0.5);
alto.position.set(-0.3, 1, -0.2);
scene.add(alto);

// L4: the area of the Sun at its real size, drawn first with its own camera (km away), then the near scene on top.
const lejos = new THREE.Scene();
const region = new SolRegion();
lejos.add(region.root);
const camLejos = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 500, 4e9);
camLejos.rotation.order = "YXZ";
renderer.autoClear = false;
renderer.info.autoReset = false; // two passes a frame: the counts are reset once, before both.
/** El origen de las coordenadas de dibujo (mundo, m): va con ella en la fotosfera, para que nada tiemble. */
const origen = new THREE.Vector3();
// T126: the inside of the Sun (the layers' veils at the tachocline and the core's edge), the well, and the Earth.
const interior = new SolInterior(DESCENSO.totalM, POZO, [
  { f: 0.3, color: 0xffb070 },
  { f: 0.75, color: 0xfff4e0 },
]);
scene.add(interior.root);
/** Where she appears on Earth (the meadow's centre) and where she looks: the sign a few steps ahead, facing her. */
const LLEGA_RUMBO = Math.PI * 0.85;
const tierra = new TierraProvisional(`Punto de llegada provisional · ${LLEGADA_TIERRA.etiqueta}`, { x: -Math.sin(LLEGA_RUMBO) * 6 + Math.cos(LLEGA_RUMBO) * 1.8, z: -Math.cos(LLEGA_RUMBO) * 6 - Math.sin(LLEGA_RUMBO) * 1.8, rumbo: LLEGA_RUMBO });
scene.add(tierra.root);
const humana = personFigure("Doménica");
// Her figure moves its own root (its walk and its feet on the ground): it is placed through a group of its own.
const humanaG = new THREE.Group();
humanaG.add(humana.root);
humanaG.visible = false;
scene.add(humanaG);
const LUCES_SOL = [scene.children[0]!, bajo, alto];

// --- Los ofanim: los de los grupos y, la última, Doménica ---
interface Miembro {
  readonly g: GrupoOfanim;
  readonly i: number;
  readonly f: Ofan;
  readonly mente: Mente;
}
const MIEMBROS: readonly Miembro[] = GRUPOS.flatMap((g) => g.miembros.map((_, i) => ({ g, i, f: ofanDe(g, i), mente: menteDe(ofanDe(g, i), g.temas, i) })));
const ofanim = new OfanimVista([...MIEMBROS.map((m) => m.f), DOMENICA_OFAN]);
const YO = MIEMBROS.length;
scene.add(ofanim.root);
const IRIS = new Map<string, number>([...MIEMBROS.map((m) => [m.f.id, m.f.iris] as const), [DOMENICA_ID, DOMENICA_IRIS]]);

// --- Su vuelo ---
let pos: PosVuelo = { x: INICIO.x, h: INICIO.h, z: INICIO.z };
let yaw = INICIO.rumbo;
let pitch = -0.1;
let terceraPersona = true;
let camDist = 14;
let gear: Gear = 1;
let subir: -1 | 0 | 1 = 0;
let ruta: { readonly r: RutaVuelo; s: number; readonly que: string } | undefined;

// --- T126: la primera misión ---
/** Dónde está: sobre la fotosfera, dentro del Sol (bajando), o ya en la Tierra, humana. */
type Modo = "fotosfera" | "interior" | "tierra";
let modo: Modo = "fotosfera";
/** Dentro del Sol: la planta (el eje del descenso en 0, 0) y la profundidad, m de escena. */
let dentro: PosVuelo = { x: 0, h: 0, z: 0 };
/** «Ir» de la guía dentro del Sol: baja (o sube) sola hasta esa profundidad y ese punto de la planta. */
let bajarA: { readonly prof: number; readonly x: number; readonly z: number; readonly que: string } | undefined;
let mision: EstadoMision = misionNueva();
/** El lago la absorbe (la cinemática): cuánto lleva, s. */
let trans: { t: number } | undefined;
/** En la Tierra: dónde está y hacia dónde mira; la fase de su paso. */
let enTierra = { x: 0, z: 0, rumbo: 0, paso: 0 };
const profKm = () => (modo === "interior" ? profundidadKm(-dentro.h, DESCENSO) : 0);

const walker = new Walker(root, { move: "s3-move room-move", look: "s3-look room-look", moveLabel: "Volar" }, moveJoystick("santuario-sol"));
walker.camera = camera;
walker.enabled = true;

// --- El HUD: la línea de lugar y los avisos ---
const ui = document.createElement("div");
ui.className = "cab-ui s3-ui";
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
const burbujas = new Burbujas(root);

// --- El Mapa: los edificios, las manchas, el punto de descenso y los grupos; «Personajes»: todos los ofanim ---
const box = (x: number, h: number, z: number, r: number, alto: number) => ({ centre: { x, y: h, z }, half: { x: r, y: alto / 2, z: r } });
const KM = 1000;
const NODOS: readonly (AreaNode & { readonly llegar: PosVuelo })[] = [
  ...MANCHAS.map((m) => ({ id: m.id, label: m.nombre, desc: `Una mancha de ${AR13664.nombre}: el campo magnético frena la convección y la superficie se enfría (~3 700 K en la umbra). Umbra de ${Math.round((2 * m.umbra) / KM).toLocaleString("es")} km.`, goal: m.id, fixture: m.id, ...box(m.x, 1, m.z, m.penumbra, 2), category: "Manchas", llegar: { x: m.x, h: m.penumbra * 0.8, z: m.z + m.penumbra * 1.2 } })),
  { id: PUNTO_DESCENSO.id, label: PUNTO_DESCENSO.nombre, desc: "En el centro de la umbra de la mancha grande: por aquí se baja hacia el núcleo (la primera misión: abre «Misiones»).", goal: PUNTO_DESCENSO.id, fixture: PUNTO_DESCENSO.id, ...box(PUNTO_DESCENSO.x, 10, PUNTO_DESCENSO.z, 3000 * KM, 20), category: "Misión", llegar: { x: PUNTO_DESCENSO.x, h: PUNTO_DESCENSO.h + 100 * KM, z: PUNTO_DESCENSO.z + 3000 * KM } },
  ...GRUPOS.map((g) => ({ id: `grupo:${g.id}`, label: g.nombre, desc: `${g.miembros.map((m) => m.id).join(", ")}: charlan de ${g.temas.join(", ")}. A ${Math.round(g.centro.h / KM).toLocaleString("es")} km sobre la fotosfera.`, goal: g.id, fixture: g.id, ...box(g.centro.x, g.centro.h, g.centro.z, 2500 * KM, 8), category: "Grupos", llegar: { x: g.centro.x, h: g.centro.h + 4, z: g.centro.z + g.radio + 14 } })),
];
const MAPA: AreaMap = { vehicle: "santuario-8", nodes: NODOS, links: [] };
const areasWindow = new AreasWindow(root, {
  here: () => "santuario-8",
  map: () => MAPA,
  whole: "Toda la región activa",
  view: { yaw: 0.6, elevation: 0.5, zoom: 1 },
  at: () => NODOS.find((n) => Math.hypot(n.centre.x - pos.x, n.centre.z - pos.z) < n.half.x)?.id,
  go: (n) => ir(n.id),
  people: () => personas(),
  goPerson: (id) => irA(id),
  // A5/A6: the scene's guide on top of the Mapa: the Sun by layers.
  guia: () => ({ titulo: "El Sol por capas", html: `<ul>${CAPAS_SOL.map((c) => `<li><b>${c.nombre}</b> (${Math.round(c.temperaturaK.valor[0]).toLocaleString("es")} K): ${c.que}</li>`).join("")}</ul>` }),
});

/** Dónde está cada miembro ahora (posición de la escena: x, altura, z). */
const posDe = (m: Miembro, t: number): Vec3 => posMiembro(m.g, m.i, t);
function personas(): AreaPerson[] {
  return [
    { id: DOMENICA_ID, name: DOMENICA_ID, desc: "Ofanim · tú, volando", at: { x: pos.x, y: pos.h, z: pos.z }, category: "Personajes" },
    ...MIEMBROS.map((m) => {
      const p = posDe(m, reloj);
      return { id: m.f.id, name: m.f.id, desc: `Ofanim · ${m.g.miembros[m.i]!.oficio} · ${m.g.nombre}`, at: { x: p.x, y: p.y, z: p.z }, category: "Personajes" };
    }),
  ];
}

/** «Ir» a un sitio del Mapa: volando por encima de todo, o de un salto si eligió teletransporte. */
function ir(id: string): void {
  const n = NODOS.find((q) => q.id === id);
  if (n) volarA(n.llegar, n.label);
}
/** A1 (T127, común a todos): con teletransporte aparece junto a él, mirándolo, y lo sigue hasta que mueva el joystick. */
const siguiendo = new Seguimiento();
function junto(q: Vec3): void {
  // Beside them, out of their rings (puntoJunto's 4 m and her own size).
  const j = puntosJunto({ x: q.x, y: q.y, z: q.z })[0]!;
  const d = { x: j.x - q.x, z: j.z - q.z };
  const k = (LIMITES.cuerpo * 2 + 4) / Math.hypot(d.x, d.z);
  pos = volar({ x: q.x + d.x * k, h: q.y, z: q.z + d.z * k }, { avance: 0, lado: 0, subir: 0, rumbo: yaw, marcha: 1 }, 0, LIMITES);
  yaw = Math.atan2(-(q.x - pos.x), -(q.z - pos.z));
}
function irA(id: string): void {
  const m = MIEMBROS.find((q) => q.f.id === id);
  if (!m) return;
  if (modo === "tierra") return say("Ya estás en la Tierra: el Sol queda lejos.", 3);
  if (modo === "interior") salirAFotosfera();
  const p = posDe(m, reloj);
  if (settings.value.taskTravel === "teletransporte") {
    junto(p);
    siguiendo.empezar(id, () => posDe(m, reloj));
    say(`Junto a ${id}`, 2);
    return;
  }
  volarA({ x: p.x + 10, h: p.y + 3, z: p.z + 10 }, id);
}
function volarA(dest: PosVuelo, que: string): void {
  if (modo === "tierra") return say("Ya estás en la Tierra: el Sol queda lejos.", 3);
  if (modo === "interior") salirAFotosfera();
  if (settings.value.taskTravel === "teletransporte") {
    pos = volar(dest, { avance: 0, lado: 0, subir: 0, rumbo: yaw, marcha: 1 }, 0, LIMITES);
    say(`En ${que}`, 2);
    return;
  }
  ruta = { r: rutaVolando(pos, dest, techoRuta(pos, dest, [])), s: 0, que };
  say(`Volando a ${que}`, 2);
}

// --- Ajustes ---
const settingsPanel = new SettingsPanel(root);
settingsPanel.addRow({ id: "s8-inicio", label: "Pantalla de inicio", help: "Vuelve a la pantalla de inicio para elegir otro santuario o partida", value: () => "Ir", next: () => location.reload() });

/** Una velocidad en palabras (m/s hasta 1 km/s, luego km/s). */
const velocidadTexto = (v: number): string => (v < 1000 ? `${v} m/s` : `${(v / 1000).toLocaleString("es")} km/s`);

// --- El mando de todos los niveles ---
function marcha(dir: 1 | -1): void {
  gear = gearShift(gear, dir);
  showGears(pad, (t) => walker.moveTag(t), gear);
  say(`Marcha x${gear}: ${velocidadTexto(VUELO_MARCHAS[gear] ?? 30)} volando`, 2);
}
/**
 * Berón 2026-12-16: «los controles son globales (marchas, mapa, tareas, grimorio…)»: her grimorio in the Sun too (the
 * magnate setting, every spell). She already flies; its effects are said, not drawn (the Sun is drawn at its own scale).
 */
const grimorio = new GrimorioJugadora(new THREE.Group(), {
  say,
  estrecho: () => false,
  libre: () => !(settingsPanel.visible || areasWindow.visible || guia.visible || Cine.activa()),
  sinVuelo: "en el Sol ya vuelas como ofan: aquí no hace falta «Volar»",
  sinEco: "en el Sol el eco se dice, no se dibuja: la luz del plasma lo borra",
  magnate: () => settings.value.grimorioMagnate,
});
const pad = GamePad.use(root, "santuario-8", {
  grimorio: grimorio.pad(),
  zoom: (dir) => walker.holdZoom(dir),
  areas: () => areasWindow.open(),
  plus: { label: "Misiones", open: () => (guia.visible ? guia.close() : abrirMisiones()) },
  view: () => {
    terceraPersona = !terceraPersona;
    say(`Vista: ${terceraPersona ? "3.ª" : "1.ª"} persona`, 2);
  },
  home: () => (settingsPanel.visible ? settingsPanel.close() : settingsPanel.open("Santuario 8, botón de inicio del mando")),
  moves: [
    { letter: "A", label: "Subir", hold: true, key: "Space", run: (on) => void (subir = on ? 1 : subir === 1 ? 0 : subir) },
    { letter: "X", label: "Bajar", hold: true, key: "KeyC", run: (on) => void (subir = on ? -1 : subir === -1 ? 0 : subir) },
    ...gearMoves(marcha),
  ],
});
showGears(pad, (t) => walker.moveTag(t), gear);

// --- T126: la misión en la guía común (ui/mission-guide.ts): la ventana «Misiones», la flecha y el haz ---
const guia = new GuideWindow(root, { window: "misiones", bodyClass: "in-missions" });
const flecha = new GuideArrow(root);
const haz = new GuideBeacon(1.2e6);
lejos.add(haz.root);
/** El plan: un corte del Sol (en % del radio), con sus capas; arriba la fotosfera y el punto de descenso; la Tierra al lado. */
const TIERRA_EN = { x: 92, z: -92 };
const corte = (() => {
  const box = planBox([{ x0: -108, x1: 108, z0: -112, z1: 108 }]);
  const u = planUnit(box);
  const c = (r: number, fill: string) => `<circle cx="0" cy="0" r="${r}" fill="${fill}"/>`;
  const svg = [
    c(100, "#e8612a"),
    c(70, "#f5c45c"),
    c(25, "#fff6dc"),
    `<circle cx="0" cy="0" r="3.2" fill="#140c3a" stroke="#fff" stroke-width="${(0.8 * u).toFixed(2)}"/>`,
    planLabel(0, -84, "Zona convectiva", u, "#fff"),
    planLabel(0, -46, "Zona radiativa", u, "#5a3410"),
    planLabel(0, 15, "Núcleo · el pozo", u, "#5a3410"),
    planLabel(-62, -96, "Fotosfera", u, "#fff"),
    `<circle cx="${TIERRA_EN.x}" cy="${TIERRA_EN.z}" r="${(9 * u).toFixed(1)}" fill="#3a7bd5" stroke="#9fd18a" stroke-width="${(2 * u).toFixed(1)}"/>`,
    planLabel(TIERRA_EN.x - 4, TIERRA_EN.z + 14 * u, "Tierra (por definir)", u, "#fff"),
  ].join("");
  return { box, ground: "#1a1030", svg };
})();
/** Dónde va cada etapa en el corte: en el borde de su capa (de la fotosfera al centro), la Tierra aparte. */
const EN_CORTE = ETAPAS_SOL.map((q) => {
  if (q.condicion.tipo === "lugar") return { x: 0, z: -100 };
  if (q.condicion.tipo === "profundidad") return { x: 0, z: -100 + Math.min(88, (q.condicion.hastaKm / DESCENSO.radioKm) * 100) };
  if (q.condicion.tipo === "pozo") return { x: 0, z: 0 };
  return TIERRA_EN;
});
/** Dónde está ella en el corte. */
function yoEnCorte(): { x: number; z: number } {
  if (modo === "tierra") return TIERRA_EN;
  if (modo === "interior") return { x: dentro.x / 12, z: -100 + fraccionDescenso(profKm(), DESCENSO) * 100 };
  return { x: Math.max(-40, Math.min(40, (pos.x - PUNTO_DESCENSO.x) / 12)), z: -104 };
}
function abrirMisiones(): void {
  const n = mision.etapa;
  const pasos: GuideStep[] = ETAPAS_SOL.map((q, i) => ({
    icon: q.icono,
    text: q.texto,
    detail: q.detalle,
    at: EN_CORTE[i],
    state: i < n ? "done" : i === n ? "now" : "next",
    // Only the current step can be gone to (a story goes in order); the Earth comes by itself, through the well.
    go: i === n && q.condicion.tipo !== "tierra" ? "Ir" : "",
  }));
  if (hecha(mision, ETAPAS_SOL))
    pasos.push({ icon: "🏔️", text: "Sigue en el santuario 1, ya humana", detail: `provisional: las misiones para llegar hasta él, ${LLEGADA_TIERRA.etiqueta}`, state: "now", go: "Ir" });
  guia.open({
    title: hecha(mision, ETAPAS_SOL) ? "Misiones · Del Sol a la Tierra · hecha" : `Misiones · Del Sol a la Tierra · ${n}/${ETAPAS_SOL.length}`,
    plan: corte,
    steps: pasos,
    me: yoEnCorte(),
    onGo: (i) => irEtapa(i),
  });
}
/** «Ir» de la guía: al punto de descenso volando (o de un salto), o bajando sola hasta la capa de la etapa. */
function irEtapa(i: number): void {
  if (i >= ETAPAS_SOL.length) return seguirEnTierra();
  const q = ETAPAS_SOL[i]!;
  if (q.condicion.tipo === "lugar" || modo === "fotosfera") {
    if (modo === "fotosfera") return volarA({ x: PUNTO_DESCENSO.x, h: PUNTO_DESCENSO.h, z: PUNTO_DESCENSO.z }, PUNTO_DESCENSO.nombre);
  }
  if (modo !== "interior") return;
  const prof = q.condicion.tipo === "profundidad" ? Math.min(profMaximaM(mision, ETAPAS_SOL, DESCENSO), profundidadM(q.condicion.hastaKm, DESCENSO) + 4) : profMaximaM(mision, ETAPAS_SOL, DESCENSO);
  const que = q.condicion.tipo === "pozo" ? POZO.nombre : (CAPAS_SOL.find((c) => c.id === q.capa)?.nombre ?? q.texto);
  const x = q.condicion.tipo === "pozo" ? POZO.x : dentro.x;
  const z = q.condicion.tipo === "pozo" ? POZO.z : dentro.z;
  if (settings.value.taskTravel === "teletransporte") {
    dentro = { x, h: -prof, z };
    return say(`En ${que.toLowerCase().startsWith("el ") || que.toLowerCase().startsWith("la ") ? que.charAt(0).toLowerCase() + que.slice(1) : que}`, 2);
  }
  bajarA = { prof, x, z, que };
  say(`Bajando a ${que.charAt(0).toLowerCase() + que.slice(1)}`, 2);
}
/** Entra en el Sol por el punto de descenso: el plasma de la umbra se abre. */
function entrarAlInterior(): void {
  modo = "interior";
  dentro = { x: Math.max(-20, Math.min(20, pos.x - PUNTO_DESCENSO.x)), h: -1, z: Math.max(-20, Math.min(20, pos.z - PUNTO_DESCENSO.z)) };
  ruta = undefined;
  say("Entras en la zona convectiva: el plasma hierve en columnas que suben y bajan. Sigue bajando con X.", 5);
}
/** Vuelve a la fotosfera por donde entró (subiendo con A hasta arriba, o por el Mapa). */
function salirAFotosfera(): void {
  modo = "fotosfera";
  bajarA = undefined;
  pos = { x: PUNTO_DESCENSO.x + dentro.x * 0.2, h: LIMITES.alturaMin + 4, z: PUNTO_DESCENSO.z + dentro.z * 0.2 };
}
/** Lo que se dijo al cruzar a cada capa (una vez). */
let capaDicha = "";
function avisarCapa(): void {
  const c = enProfundidad(profKm()).capa;
  if (c.id === capaDicha) return;
  const antes = capaDicha;
  capaDicha = c.id;
  if (!antes || modo !== "interior") return;
  const texto: Partial<Record<string, string>> = {
    radiativa: "La tacoclina: aquí nace el campo magnético del Sol. Entras en la zona radiativa: la luz rebota de átomo en átomo.",
    nucleo: "Entras en el núcleo: el hidrógeno se funde en helio. Abajo del todo, en el centro, brilla algo que no es plasma.",
    convectiva: "Vuelves a la zona convectiva.",
  };
  const t = texto[c.id];
  if (t) say(t, 6);
}
/** A qué distancia del punto de descenso se está en él: dentro de la umbra de la mancha grande. */
const RADIO_DESCENSO = (MANCHAS.find((m) => m.id === "grande")?.umbra ?? 5e6) * 0.6;
/** Mira lo que pasa y avanza la misión; al cambiar de etapa lo dice. */
function vigilarMision(): void {
  const enDescenso = modo === "fotosfera" && Math.hypot(pos.x - PUNTO_DESCENSO.x, pos.z - PUNTO_DESCENSO.z) < RADIO_DESCENSO && pos.h < PUNTO_DESCENSO.h + 200_000;
  const antes = mision.etapa;
  mision = avanzar(mision, { enDescenso, profKm: profKm() }, ETAPAS_SOL);
  if (mision.etapa === antes) return;
  const q = etapaActual(mision, ETAPAS_SOL);
  if (antes === 0) say("En el punto de descenso: la umbra se abre. Baja con X (más rápido con R, Marcha +) para entrar en el Sol.", 5);
  else if (q?.condicion.tipo === "pozo") say("El centro del Sol. Bajo ti, un lago que parece el universo: entra en él.", 6);
  else if (q) say(`Misión: ${q.texto}.`, 4);
}
/** Entra en el pozo: la cinemática de la transformación; al acabar (o al saltarla), en la Tierra. */
function entrarEnPozo(): void {
  mision = avanzar(mision, { enPozo: true }, ETAPAS_SOL);
  bajarA = undefined;
  trans = { t: 0 };
  dentro = { x: POZO.x, h: dentro.h, z: POZO.z };
  const fondo = -DESCENSO.totalM;
  Cine.reproducir({
    id: "domenica-humana",
    foco: () => ({ x: POZO.x, y: fondo + 1.2, z: POZO.z }),
    // Her ofan is the size of an elephant (~6 m across with its wings): the camera keeps it whole.
    radioM: 9,
    alAcabar: () => llegarATierra(),
  });
}
function llegarATierra(): void {
  trans = undefined;
  modo = "tierra";
  mision = avanzar(mision, { enTierra: true }, ETAPAS_SOL);
  enTierra = { x: 0, z: 0, rumbo: LLEGA_RUMBO, paso: 0 };
  yaw = enTierra.rumbo;
  pitch = -0.15;
  terceraPersona = true;
  interior.luz.visible = false;
  say(`(¿Esto son… manos?) Estás en la Tierra, ya humana. ${LLEGADA_TIERRA.nombre}: ${LLEGADA_TIERRA.etiqueta}. Abre «Misiones» para seguir.`, 7);
}
/** Provisional (D168: lo que viene lo decidirá Berón): del punto de llegada, al juego humano de siempre, el santuario 1. */
const DESDE_SOL_KEY = "codeship.desde-sol";
function seguirEnTierra(): void {
  try {
    sessionStorage.setItem(DESDE_SOL_KEY, LLEGADA_TIERRA.siguiente);
  } catch {
    /* private mode: the start screen instead */
  }
  location.reload();
}

/**
 * El lago la absorbe, cada fotograma (Berón 2026-12-16: «no se transforma en humana en el lago estelar, al entrar es como
 * que fuera absorbida por el lago y aparece directamente en el mundo humano con cuerpo humano»): baja hasta el lago, se
 * hunde girando en él y se encoge hasta nada; el lago destella y, al acabar, aparece ya humana en la Tierra.
 */
function absorber(dt: number): void {
  if (!trans) return;
  trans.t += dt;
  const t = trans.t;
  const fondo = -DESCENSO.totalM;
  const baja = Math.min(1, t / 4.5);
  const hunde = Math.max(0, Math.min(1, (t - 4.5) / 4));
  dentro = { x: POZO.x, h: fondo + 4 * (1 - baja) - 3.5 * hunde * hunde, z: POZO.z };
  const luzK = Math.max(0, 1 - Math.abs(t - 9.5) / 2.5);
  interior.luz.visible = luzK > 0;
  interior.luz.position.set(POZO.x, fondo + 0.5, POZO.z);
  interior.luz.scale.setScalar(0.5 + 6 * luzK);
  (interior.luz.material as THREE.MeshBasicMaterial).opacity = luzK;
  humanaG.visible = false;
}
/** Cuánto queda de ella mientras el lago la absorbe (1: entera). */
const restoAbsorbida = (): number => (trans ? Math.max(0, 1 - Math.max(0, trans.t - 4.5) / 4) : 1);

// --- El bucle ---
let reloj = 0;
let last = performance.now();
let first = true;
const poses: PoseOfan[] = [];
const tmp = new THREE.Vector3();
const yoMundo = new THREE.Vector3();
/** Medida de rendimiento para la revisión en vivo: ms por fotograma (media móvil). */
let msMedia = 16;
let bubblesVistas = 0;

function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  msMedia = msMedia * 0.95 + (now - last) * 0.05;
  last = now;
  reloj += dt;
  resolucion.frame(now);
  grimorio.frame(dt, { x: 0, y: 0, z: 0 });
  const parado = settingsPanel.visible || areasWindow.visible || guia.visible || Cine.activa();

  // Look.
  const lk = walker.look(dt);
  yaw += lk.yaw;
  pitch = Math.max(-1.3, Math.min(1.2, pitch + lk.pitch));
  // Fly (a route by the Mapa, or the sticks; a touch of the sticks hands her back).
  const mv = walker.move();
  if (ruta && (mv.forward || mv.right || subir)) ruta = undefined;
  if (bajarA && (mv.forward || mv.right || subir)) bajarA = undefined;
  const otraVez = modo === "fotosfera" ? siguiendo.frame(dt, !!(mv.forward || mv.right || subir), { x: pos.x, y: pos.h, z: pos.z }) : undefined;
  if (otraVez) junto(otraVez);
  if (modo === "tierra") {
    // T126: on Earth, human: she walks (1,4 m/s, ×2 with the gears up) on the meadow of the provisional arrival point.
    const v = 1.4 * Math.min(2, gear) * dt;
    const amt = Math.min(1, Math.hypot(mv.forward, mv.right));
    if (!parado && amt > 0.05) {
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      const dx = (fx * mv.forward + rx * mv.right) * v, dz = (fz * mv.forward + rz * mv.right) * v;
      let x = enTierra.x + dx, z = enTierra.z + dz;
      const d = Math.hypot(x, z);
      if (d > 200) (x *= 200 / d), (z *= 200 / d);
      enTierra = { x, z, rumbo: Math.atan2(-dx, -dz), paso: enTierra.paso + dt * 2.2 * amt * Math.min(2, gear) };
    }
    humana.walk(enTierra.paso, !parado ? amt : 0);
    humana.update(dt);
  } else if (modo === "interior") {
    if (trans) absorber(dt);
    else if (bajarA) {
      // The guide's «Ir»: straight to that depth (27 m/s, the ×9 gear), drifting to the point of the plan.
      const dh = -bajarA.prof - dentro.h;
      const paso = Math.sign(dh) * Math.min(Math.abs(dh), 27 * dt);
      const k = Math.min(1, dt * 1.5);
      dentro = { x: dentro.x + (bajarA.x - dentro.x) * k, h: dentro.h + paso, z: dentro.z + (bajarA.z - dentro.z) * k };
      if (Math.abs(dh) < 0.5 && Math.hypot(bajarA.x - dentro.x, bajarA.z - dentro.z) < 0.5) {
        say(`En ${bajarA.que.charAt(0).toLowerCase() + bajarA.que.slice(1)}`, 2);
        bajarA = undefined;
      }
    } else if (!parado) {
      // Inside the Sun: the same pad; X goes down to the centre (no further), A up; at the top, out to the photosphere.
      dentro = volar(dentro, { avance: mv.forward, lado: mv.right, subir, rumbo: yaw, marcha: gear }, dt, { radio: INTERIOR_RADIO_M, alturaMin: -profMaximaM(mision, ETAPAS_SOL, DESCENSO), alturaMax: 0.5, cuerpo: LIMITES.cuerpo });
      if (dentro.h >= 0.5 && subir === 1) {
        salirAFotosfera();
        say("Sales a la fotosfera por la umbra.", 3);
      }
    }
    if (modo === "interior" && !trans && entraEnPozo(mision, ETAPAS_SOL, { x: dentro.x, z: dentro.z, profM: -dentro.h }, POZO, DESCENSO)) entrarEnPozo();
  } else if (ruta) {
    // At the real size, any trip by the Mapa takes ~8 s (and never slower than 45 m/s).
    ruta.s += Math.max(45, ruta.r.largo / 8) * dt;
    const q = enRuta(ruta.r, ruta.s);
    pos = q.p;
    if (q.fin) {
      say(`En ${ruta.que}`, 2);
      ruta = undefined;
    }
  } else if (!parado) {
    pos = volar(pos, { avance: mv.forward, lado: mv.right, subir, rumbo: yaw, marcha: gear, velocidad: VUELO_MARCHAS[gear] ?? 30 }, dt, LIMITES);
    // T126: at the descent point, once the mission has reached it, X at the bottom goes into the Sun.
    if (subir === -1 && pos.h <= LIMITES.alturaMin + 1 && puedeBajar(mision, ETAPAS_SOL) && Math.hypot(pos.x - PUNTO_DESCENSO.x, pos.z - PUNTO_DESCENSO.z) < RADIO_DESCENSO) entrarAlInterior();
  }
  vigilarMision();
  if (modo === "interior") avisarCapa();

  // Everyone's pose: the members turn to their group's centre; she faces where the camera looks.
  // The drawing's origin goes with her on the photosphere (the GPU's floats do not shake 100 000 km away).
  if (modo === "fotosfera") enMundo(pos.x, pos.h, pos.z, origen);
  else origen.set(0, 0, 0);
  MIEMBROS.forEach((m, k) => {
    const p = posDe(m, reloj);
    aDibujo(p.x, p.y, p.z, origen, tmp);
    poses[k] = { x: tmp.x, y: tmp.y, z: tmp.z, rumbo: Math.atan2(m.g.centro.x - p.x, m.g.centro.z - p.z) };
  });
  if (modo === "fotosfera") yoMundo.set(0, 0, 0);
  else if (modo === "interior") yoMundo.set(dentro.x, dentro.h, dentro.z);
  else yoMundo.set(enTierra.x, 1.25, enTierra.z);
  // T126: the lake swallows her, spinning, to nothing. Her front (+z of her model) faces where she looks.
  const escala = restoAbsorbida();
  poses[YO] = { x: yoMundo.x, y: yoMundo.y, z: yoMundo.z, rumbo: yaw + Math.PI + (trans ? trans.t * trans.t * 0.12 : 0), escala };
  // In first person the camera is her central eye: she sees out, all round, without her own rings in the way.
  ofanim.ocultar(YO, (!terceraPersona && !Cine.activa()) || modo === "tierra" || escala <= 0.01);
  // Inside the Sun and on Earth the others stay on the photosphere, far above: not drawn.
  for (let k = 0; k < YO; k++) ofanim.ocultar(k, modo !== "fotosfera");
  ofanim.update(reloj, poses);
  interior.root.visible = modo === "interior";
  tierra.root.visible = modo === "tierra";
  for (const l of LUCES_SOL) l.visible = modo !== "tierra";
  if (modo === "tierra") {
    humanaG.visible = true;
    humanaG.scale.setScalar(1);
    humanaG.position.set(enTierra.x, 0, enTierra.z);
    humanaG.rotation.y = enTierra.rumbo + Math.PI;
  } else if (!trans) humanaG.visible = false;

  // Camera.
  const dist = modo === "tierra" ? 4.5 : camDist;
  if (terceraPersona || modo === "tierra") {
    const fx = -Math.sin(yaw) * Math.cos(pitch), fy = Math.sin(pitch), fz = -Math.cos(yaw) * Math.cos(pitch);
    camera.position.set(yoMundo.x - fx * dist, Math.max(modo === "tierra" ? 0.4 : -1e9, yoMundo.y - fy * dist + (modo === "tierra" ? 0.5 : 2.2)), yoMundo.z - fz * dist);
  } else camera.position.copy(yoMundo);
  camera.rotation.set(pitch, yaw, 0);
  Cine.camara(camera, dt);
  if (modo === "fotosfera") region.update(reloj, origen, { x: camera.position.x + origen.x, h: pos.h + camera.position.y, z: camera.position.z + origen.z }, camera.position);
  interior.update(reloj, -dentro.h, camera.position, renderer.getPixelRatio());
  tierra.update(camera.position);
  // The guide: the beam over the descent point while it is the goal; the arrow to it (or to the well, inside).
  const meta = etapaActual(mision, ETAPAS_SOL)?.condicion.tipo;
  haz.update(dt, modo === "fotosfera" && !hecha(mision, ETAPAS_SOL) ? aDibujo(PUNTO_DESCENSO.x, 0, PUNTO_DESCENSO.z, origen, new THREE.Vector3()) : undefined);
  if (modo === "fotosfera" && !hecha(mision, ETAPAS_SOL) && Math.hypot(pos.x - PUNTO_DESCENSO.x, pos.z - PUNTO_DESCENSO.z) > RADIO_DESCENSO) flecha.point({ x: pos.x, z: pos.z }, { x: PUNTO_DESCENSO.x, z: PUNTO_DESCENSO.z }, yaw, ETAPAS_SOL[0]!.icono);
  else if (modo === "interior" && meta === "pozo" && !trans && Math.hypot(dentro.x - POZO.x, dentro.z - POZO.z) > POZO.radioM) flecha.point({ x: dentro.x, z: dentro.z }, { x: POZO.x, z: POZO.z }, yaw, "🌌", 1 / 25_000);
  else flecha.point({ x: 0, z: 0 }, undefined, yaw);

  // The talks: the group nearest her speaks, all at once, each one in several directions (the others too, unheard).
  bubblesVistas = 0;
  const items: BurbujaEnPantalla[] = [];
  const cerca = GRUPOS.map((g) => ({ g, d: Math.hypot(g.centro.x - pos.x, g.centro.z - pos.z, g.centro.h - pos.h) })).sort((a, b) => a.d - b.d)[0];
  if (!parado && modo === "fotosfera" && cerca && cerca.d < 140) {
    const { g, d: lejos } = cerca;
    const w = window.innerWidth, h = window.innerHeight;
    const hablan = MIEMBROS.filter((m) => m.g === g).map((m) => {
      const p = posDe(m, reloj);
      return { id: m.f.id, pos: p, mente: m.mente, hilos: motor(m.f, { temperaturaK: temperaturaEn(p.x, p.z) }).hilos, r: m.f.aro.radio };
    });
    const invitado = lejos < 45 ? { id: DOMENICA_ID, pos: { x: pos.x, y: pos.h, z: pos.z } } : undefined;
    const px = (v: THREE.Vector3) => ({ x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h });
    const crudas: Omit<BurbujaEnPantalla, "opacidad">[] = [];
    for (const b of charla(hablan, reloj, FRASES, invitado)) {
      const quien = hablan.find((q) => q.id === b.voz)!;
      const a = aDibujo(quien.pos.x, quien.pos.y, quien.pos.z, origen).project(camera);
      const en = aDibujo(quien.pos.x + b.dir.x * 6, quien.pos.y + b.dir.y * 6, quien.pos.z + b.dir.z * 6, origen).project(camera);
      // Only who is on screen speaks in bubbles (a voice from off screen would not say whose it is).
      if (en.z > 1 || a.z > 1 || Math.abs(a.x) > 1 || Math.abs(a.y) > 1) continue;
      crudas.push({ desde: px(a), en: px(en), voz: b.voz, hilo: b.hilo, texto: b.texto, color: IRIS.get(b.voz) ?? 0xffffff });
    }
    // Between the corner's lines and the pad, none on another (ui/burbujas.ts `repartir`).
    // Each speaker's first thread first, then the second ones…: if the screen is full, the last threads wait.
    crudas.sort((a, b) => a.hilo - b.hilo);
    const sitio = repartir(crudas, w, h * 0.16, h * 0.6);
    crudas.forEach((c, i) => {
      const en = sitio[i];
      if (en) items.push({ ...c, en, opacidad: Math.max(0.75, 1 - lejos / 300) });
    });
    bubblesVistas = items.length;
  }
  burbujas.mostrar(items);

  // The where-line: the layer, the temperature under her and how much she sees.
  if (modo === "fotosfera") {
    const T = temperaturaEn(pos.x, pos.z);
    const vis = motor(DOMENICA_OFAN, { temperaturaK: T }).vision;
    // L4: how high over the photosphere, in real km, and the layer she flies in (the chromosphere reaches ~2 000 km).
    const capa = pos.h < 2_000_000 ? "en la cromosfera" : "en la corona";
    whereEl.textContent = `Santuario 8 · El Sol · ${AR13664.nombre} · ${capa}, a ${Math.round(pos.h / 1000).toLocaleString("es")} km de la fotosfera (${Math.round(T).toLocaleString("es")} K) · ves ${vis >= 1 ? "en todas direcciones" : `el ${Math.round(vis * 100)} % de tu entorno`}`;
  } else if (modo === "interior") {
    // T126: the layer she is crossing, how deep (real km), its temperature (NASA, interpolated) and how much she sees.
    const k = profKm();
    const aqui = enProfundidad(k);
    const vis = motor(DOMENICA_OFAN, { temperaturaK: aqui.temperaturaK, ...(aqui.presionBar ? { presionBar: aqui.presionBar } : {}) }).vision;
    const millones = aqui.temperaturaK >= 1e6 ? `${(aqui.temperaturaK / 1e6).toFixed(1).replace(".", ",")} millones de K` : `${Math.round(aqui.temperaturaK).toLocaleString("es")} K`;
    whereEl.textContent = `Santuario 8 · Dentro del Sol · ${aqui.capa.nombre.replace(/^(El|La) /, (m) => m.toLowerCase())} · ${Math.round(k).toLocaleString("es")} km bajo la fotosfera (${Math.round(fraccionDescenso(k, DESCENSO) * 100)} %) · ${millones} · ves ${vis >= 1 ? "en todas direcciones" : `el ${Math.round(vis * 100)} %`}`;
  } else whereEl.textContent = `La Tierra · ${LLEGADA_TIERRA.nombre}: ${LLEGADA_TIERRA.etiqueta} · Doménica, ya humana`;
  if (toastFor > 0 && (toastFor -= dt) <= 0) toast.classList.remove("on");

  renderer.info.reset();
  renderer.clear();
  if (modo === "fotosfera") {
    // First the Sun, far away, with its own near and far planes (km); then, on a clean depth, the ofanim near her.
    camLejos.position.copy(camera.position);
    camLejos.quaternion.copy(camera.quaternion);
    camLejos.fov = camera.fov;
    camLejos.aspect = camera.aspect;
    camLejos.near = Math.max(500, Math.min(20_000, pos.h * 0.02));
    camLejos.updateProjectionMatrix();
    renderer.render(lejos, camLejos);
    renderer.clearDepth();
  }
  renderer.render(scene, camera);
  if (first) {
    first = false;
    requestAnimationFrame(() => doneLoading());
    say("Eres Doménica, una ofanim. Tu primera misión: bajar al centro del Sol (abre «Misiones»). Vuela con «Volar»; A sube, X baja.", 7);
  }
}
requestAnimationFrame(frame);

window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  camLejos.aspect = camera.aspect;
});

// Test hook (dev builds or `?prueba`): tools/zz-*.mjs reads and moves her.
if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba"))
  (window as unknown as { codeshipSol: unknown }).codeshipSol = {
    get pos() {
      return { ...pos, yaw, pitch, gear, terceraPersona };
    },
    poner(x: number, h: number, z: number, y = yaw, p = pitch, dist = camDist): void {
      ruta = undefined;
      pos = { x, h, z };
      yaw = y;
      pitch = p;
      camDist = dist;
    },
    vista(tercera: boolean): void {
      terceraPersona = tercera;
    },
    get ms() {
      return msMedia;
    },
    get burbujas() {
      return bubblesVistas;
    },
    get pixelRatio() {
      return renderer.getPixelRatio();
    },
    get info() {
      return { calls: renderer.info.render.calls, triangulos: renderer.info.render.triangles, ofanim: MIEMBROS.length + 1 };
    },
    ir,
    irA,
    /** T126: la misión (etapa, profundidad), el modo y cómo ponerla en una etapa para revisarla. */
    get mision() {
      return { ...mision, etapaId: etapaActual(mision, ETAPAS_SOL)?.id ?? "hecha", modo, prof: -dentro.h, km: profKm(), dentro: { ...dentro }, cine: Cine.activa() };
    },
    etapa(n: number): void {
      mision = { etapa: n, profMaxKm: mision.profMaxKm };
    },
    entrar: entrarAlInterior,
    bajar(prof: number, x = dentro.x, z = dentro.z): void {
      if (modo !== "interior") entrarAlInterior();
      dentro = { x, h: -prof, z };
    },
    abrirMisiones,
    irEtapa,
    saltar: () => Cine.saltar(),
    get humana() {
      const b = new THREE.Box3().setFromObject(humanaG);
      return { visible: humanaG.visible, pos: humanaG.position.toArray(), escala: humanaG.scale.x, caja: [b.min.toArray(), b.max.toArray()], cam: camera.position.toArray() };
    },
    get trans() {
      return trans?.t ?? -1;
    },
    grupos: GRUPOS.map((g) => ({ id: g.id, ...g.centro })),
    /** Dónde está cada miembro ahora y el centro de su corro (hacia donde mira su frente). */
    get miembros() {
      return MIEMBROS.map((m) => ({ id: m.f.id, ...posDe(m, reloj), centro: m.g.centro }));
    },
    marchas: GEARS,
  };
