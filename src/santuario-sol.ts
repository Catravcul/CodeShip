import * as THREE from "three";
import { Walker } from "./adapters/input/walker";
import { OfanimVista, type PoseOfan } from "./adapters/three/ofanim";
import { SolPlasma, enMundo } from "./adapters/three/sol-plasma";
import { DynamicResolution } from "./adapters/three/resolucion-dinamica";
import { GamePad } from "./ui/game-pad";
import { gearMoves, showGears } from "./ui/gear-pad";
import { AreasWindow } from "./ui/areas-window";
import { SettingsPanel } from "./ui/settings-panel";
import { settings } from "./ui/settings-store";
import { cornerHud } from "./ui/corner-hud";
import { doneLoading } from "./ui/loading-screen";
import { Burbujas, repartir, type BurbujaEnPantalla } from "./ui/burbujas";
import { GEARS, gearShift, type Gear } from "@modules/aerial-sanctuary/domain/gears";
import type { AreaMap, AreaNode, AreaPerson } from "@modules/tasks/application/areas";
import { DOMENICA_ID, DOMENICA_IRIS, DOMENICA_OFAN, EDIFICIOS, GRUPOS, INICIO, LIMITES, MANCHAS, PUNTO_DESCENSO, ofanDe, posMiembro, temperaturaEn, type GrupoOfanim } from "@modules/sol/data/escena";
import { CAPAS_SOL } from "@modules/sol/data/capas";
import { FRASES } from "@modules/sol/data/frases";
import { arcosDe, huella } from "@modules/sol/domain/edificio";
import { puntosJunto, Seguimiento } from "@modules/tasks/application/seguir";
import { charla, menteDe, type Mente } from "@modules/sol/domain/hilos";
import { motor } from "@modules/sol/domain/motor";
import type { Ofan, Vec3 } from "@modules/sol/domain/ofan";
import { enRuta, rutaVolando, techoRuta, volar, type PosVuelo, type RutaVuelo } from "@modules/sol/domain/vuelo";
import "./ui/lander-cabin.css";
import "./ui/acciones.css";
import "./ui/aerial.css";

/**
 * EL SANTUARIO 8, EL SOL (D167, T125; docs/design/santuario8-sol.md): un trozo de fotosfera con su horizonte curvo, la
 * granulación que hierve, dos manchas, los edificios de plasma y los grupos de ofanim que charlan todos a la vez en varias
 * direcciones. Doménica es una ofanim y vuela con el mando de todos los niveles (ui/game-pad.ts): el joystick «Volar» la
 * lleva hacia donde mira, A sube, X baja, L/R las marchas; «−» el Mapa (sitios y Personajes), captura la Vista (1.ª/3.ª
 * persona), inicio los Ajustes. La misión al núcleo (T126) parte de `PUNTO_DESCENSO` y recorre `recorridoAlNucleo()`.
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

const plasma = new SolPlasma(EDIFICIOS);
scene.add(plasma.root);
const ARCOS = EDIFICIOS.flatMap(arcosDe);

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
let camDist = 13;
let gear: Gear = 1;
let subir: -1 | 0 | 1 = 0;
let ruta: { readonly r: RutaVuelo; s: number; readonly que: string } | undefined;

const walker = new Walker(root, { move: "s3-move room-move", look: "s3-look room-look", moveLabel: "Volar" }, true);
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
const NODOS: readonly (AreaNode & { readonly llegar: PosVuelo })[] = [
  ...EDIFICIOS.map((e) => {
    const h = huella(e);
    return { id: e.id, label: e.nombre, desc: `${e.uso}. Plasma sostenido por ${e.plasma.campoG} G de campo magnético (como una protuberancia).`, goal: e.id, fixture: e.id, ...box(h.x, e.altura / 2, h.z, h.r, e.altura), category: "Edificios de plasma", llegar: { x: h.x + h.r + 30, h: 45, z: h.z } };
  }),
  ...MANCHAS.map((m) => ({ id: m.id, label: m.nombre, desc: "Una mancha: el campo magnético frena la convección y la superficie se enfría (~3 700 K en la umbra).", goal: m.id, fixture: m.id, ...box(m.x, 1, m.z, m.penumbra, 2), category: "Manchas", llegar: { x: m.x, h: 70, z: m.z + m.penumbra * 0.5 } })),
  { id: PUNTO_DESCENSO.id, label: PUNTO_DESCENSO.nombre, desc: "En el centro de la umbra de la mancha grande: por aquí se baja hacia el núcleo (la primera misión, próximamente).", goal: PUNTO_DESCENSO.id, fixture: PUNTO_DESCENSO.id, ...box(PUNTO_DESCENSO.x, 10, PUNTO_DESCENSO.z, 20, 20), category: "Misión", llegar: { x: PUNTO_DESCENSO.x, h: 25, z: PUNTO_DESCENSO.z + 30 } },
  ...GRUPOS.map((g) => ({ id: `grupo:${g.id}`, label: g.nombre, desc: `${g.miembros.map((m) => m.id).join(", ")}: charlan de ${g.temas.join(", ")}.`, goal: g.id, fixture: g.id, ...box(g.centro.x, g.centro.h, g.centro.z, g.radio + 4, 8), category: "Grupos", llegar: { x: g.centro.x, h: g.centro.h + 4, z: g.centro.z + g.radio + 14 } })),
];
const MAPA: AreaMap = { vehicle: "santuario-8", nodes: NODOS, links: [] };
const areasWindow = new AreasWindow(root, {
  here: () => "santuario-8",
  map: () => MAPA,
  whole: "Toda la fotosfera",
  view: { yaw: 0.6, elevation: 0.5, zoom: 1 },
  at: () => NODOS.find((n) => Math.hypot(n.centre.x - pos.x, n.centre.z - pos.z) < n.half.x + 20)?.id,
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
  pos = volar({ x: q.x + d.x * k, h: q.y, z: q.z + d.z * k }, { avance: 0, lado: 0, subir: 0, rumbo: yaw, marcha: 1 }, 0, LIMITES, ARCOS);
  yaw = Math.atan2(-(q.x - pos.x), -(q.z - pos.z));
}
function irA(id: string): void {
  const m = MIEMBROS.find((q) => q.f.id === id);
  if (!m) return;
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
  if (settings.value.taskTravel === "teletransporte") {
    pos = volar(dest, { avance: 0, lado: 0, subir: 0, rumbo: yaw, marcha: 1 }, 0, LIMITES, ARCOS);
    say(`En ${que}`, 2);
    return;
  }
  ruta = { r: rutaVolando(pos, dest, techoRuta(pos, dest, EDIFICIOS)), s: 0, que };
  say(`Volando a ${que}`, 2);
}

// --- Ajustes ---
const settingsPanel = new SettingsPanel(root);
settingsPanel.addRow({ id: "s8-inicio", label: "Pantalla de inicio", help: "Vuelve a la pantalla de inicio para elegir otro santuario o partida", value: () => "Ir", next: () => location.reload() });

// --- El mando de todos los niveles ---
function marcha(dir: 1 | -1): void {
  gear = gearShift(gear, dir);
  showGears(pad, (t) => walker.moveTag(t), gear);
  say(`Marcha x${gear}: ${(9 * gear).toFixed(0)} m/s volando`, 2);
}
const pad = GamePad.use(root, "santuario-8", {
  zoom: (dir) => walker.holdZoom(dir),
  areas: () => areasWindow.open(),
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
  const parado = settingsPanel.visible || areasWindow.visible;

  // Look.
  const lk = walker.look(dt);
  yaw += lk.yaw;
  pitch = Math.max(-1.3, Math.min(1.2, pitch + lk.pitch));
  // Fly (a route by the Mapa, or the sticks; a touch of the sticks hands her back).
  const mv = walker.move();
  if (ruta && (mv.forward || mv.right || subir)) ruta = undefined;
  const otraVez = siguiendo.frame(dt, !!(mv.forward || mv.right || subir), { x: pos.x, y: pos.h, z: pos.z });
  if (otraVez) junto(otraVez);
  if (ruta) {
    ruta.s += 45 * dt;
    const q = enRuta(ruta.r, ruta.s);
    pos = q.p;
    if (q.fin) {
      say(`En ${ruta.que}`, 2);
      ruta = undefined;
    }
  } else if (!parado) pos = volar(pos, { avance: mv.forward, lado: mv.right, subir, rumbo: yaw, marcha: gear }, dt, LIMITES, ARCOS);

  // Everyone's pose: the members turn to their group's centre; she faces where the camera looks.
  MIEMBROS.forEach((m, k) => {
    const p = posDe(m, reloj);
    enMundo(p.x, p.y, p.z, tmp);
    poses[k] = { x: tmp.x, y: tmp.y, z: tmp.z, rumbo: Math.atan2(m.g.centro.x - p.x, m.g.centro.z - p.z) };
  });
  enMundo(pos.x, pos.h, pos.z, yoMundo);
  poses[YO] = { x: yoMundo.x, y: yoMundo.y, z: yoMundo.z, rumbo: yaw };
  // In first person the camera is her central eye: she sees out, all round, without her own rings in the way.
  ofanim.ocultar(YO, !terceraPersona);
  ofanim.update(reloj, poses);

  // Camera.
  if (terceraPersona) {
    const fx = -Math.sin(yaw) * Math.cos(pitch), fy = Math.sin(pitch), fz = -Math.cos(yaw) * Math.cos(pitch);
    camera.position.set(yoMundo.x - fx * camDist, yoMundo.y - fy * camDist + 2.2, yoMundo.z - fz * camDist);
  } else camera.position.copy(yoMundo);
  camera.rotation.set(pitch, yaw, 0);
  plasma.update(reloj, camera.position);

  // The talks: the group nearest her speaks, all at once, each one in several directions (the others too, unheard).
  bubblesVistas = 0;
  const items: BurbujaEnPantalla[] = [];
  const cerca = GRUPOS.map((g) => ({ g, d: Math.hypot(g.centro.x - pos.x, g.centro.z - pos.z, g.centro.h - pos.h) })).sort((a, b) => a.d - b.d)[0];
  if (!parado && cerca && cerca.d < 140) {
    const { g, d: lejos } = cerca;
    const w = window.innerWidth, h = window.innerHeight;
    const hablan = MIEMBROS.filter((m) => m.g === g).map((m) => {
      const p = posDe(m, reloj);
      return { id: m.f.id, pos: p, mente: m.mente, hilos: motor(m.f, { temperaturaK: temperaturaEn(p.x, p.z) }).hilos, r: m.f.anillos[0]!.radio };
    });
    const invitado = lejos < 45 ? { id: DOMENICA_ID, pos: { x: pos.x, y: pos.h, z: pos.z } } : undefined;
    const px = (v: THREE.Vector3) => ({ x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h });
    const crudas: Omit<BurbujaEnPantalla, "opacidad">[] = [];
    for (const b of charla(hablan, reloj, FRASES, invitado)) {
      const quien = hablan.find((q) => q.id === b.voz)!;
      const a = enMundo(quien.pos.x, quien.pos.y, quien.pos.z, new THREE.Vector3()).project(camera);
      const en = enMundo(quien.pos.x + b.dir.x * 6, quien.pos.y + b.dir.y * 6, quien.pos.z + b.dir.z * 6, new THREE.Vector3()).project(camera);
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
  const T = temperaturaEn(pos.x, pos.z);
  const vis = motor(DOMENICA_OFAN, { temperaturaK: T }).vision;
  whereEl.textContent = `Santuario 8 · El Sol · fotosfera a ${Math.round(T).toLocaleString("es")} K · a ${Math.round(pos.h)} m · ves ${vis >= 1 ? "en todas direcciones" : `el ${Math.round(vis * 100)} % de tu entorno`}`;
  if (toastFor > 0 && (toastFor -= dt) <= 0) toast.classList.remove("on");

  renderer.render(scene, camera);
  if (first) {
    first = false;
    requestAnimationFrame(() => doneLoading());
    say("Eres Doménica, una ofanim. Vuela con «Volar»; A sube, X baja. Acércate a un grupo: te hablarán todos a la vez.", 6);
  }
}
requestAnimationFrame(frame);

window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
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
    grupos: GRUPOS.map((g) => ({ id: g.id, ...g.centro })),
    marchas: GEARS,
  };
