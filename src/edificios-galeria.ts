import * as THREE from "three";
import { CATALOGO_EDIFICIOS, type EdificioCatalogo, type ExteriorEdificio } from "./adapters/three/catalogo-edificios";
import { Espera, type Avance } from "./adapters/three/descarga";
import { EscenaInterior, urlSala } from "./adapters/three/escena-interior";
import type { SalaInterior } from "@modules/lengai/domain/salas-interiores";
import { datosHtml, montarCatalogo } from "./ui/catalogo-marco";
import { GLIFO } from "./ui/iconos-menu";
import { mapGestures } from "./ui/map-gestures";

/**
 * EL CATÁLOGO DE EDIFICIOS (Berón 2026-12-25: «nos falta un catálogo de edificios para que me sea más fácil validar los
 * que se vayan agregando»). Una escena de desarrollo, como las galerías de animales y de personas, que se abre con
 * `?edificios` desde la portada (o `?edificios=<id>&sala=<id>&nivel=cerca|media|lejos`). Enseña un edificio-árbol a la
 * vez, de la tabla común (adapters/three/catalogo-edificios.ts), a su tamaño, con sus niveles de detalle (solos según la
 * distancia, o uno fijo) y su puerta; «Entrar» lleva a sus salas, cada una una escena aparte (escena-interior.ts): desde
 * dentro no se dibuja el exterior, y desde fuera no se dibuja lo de dentro. «Salir» vuelve a la puerta. Al pie,
 * la tira con todos los edificios (ui/catalogo-marco.ts). Se gira con el dedo y se acerca con el pellizco.
 */
const q = new URLSearchParams(location.search);
let idx = Math.max(0, CATALOGO_EDIFICIOS.findIndex((e) => e.id.toLowerCase() === (q.get("edificios") ?? "").toLowerCase()));
type Nivel = "auto" | "cerca" | "media" | "lejos";
let nivel: Nivel = (["cerca", "media", "lejos"] as const).find((n) => n === q.get("nivel")) ?? "auto";
let abierto: "salas" | "ficha" | null = null;
/** The room she is in, or none (outside). */
let sala: SalaInterior | null = null;

let quieto = 0;
/** Looking at a door from outside, after leaving a room. */
let enPuerta = false;
const acercar = (f: number): void => {
  quieto = performance.now();
  orb.r = Math.min(rMax, Math.max(rMin, orb.r / f));
};
// El marco de los catálogos (ui/catalogo-marco.ts): las categorías, la ficha y la tira con todos los edificios.
const marco = montarCatalogo({
  categoria: "edificios",
  nombres: CATALOGO_EDIFICIOS.map((e) => e.nombre),
  actual: idx,
  elegir: (i) => elegir(i),
  acercar,
  // Un edificio puede llevar los materiales de otro que también falló: se empieza de nuevo, en el mismo.
  reintentar: () => (sala ? entrar(sala) : location.reload()),
  detalles: () => abrir("ficha"),
});
const { titulo, modo, opciones: abajo } = marco;
const panel = marco.hoja(() => {
  abierto = null;
  pintar();
});
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.outputColorSpace = THREE.SRGBColorSpace;
marco.lienzo.appendChild(renderer.domElement);

// ── Fuera: el edificio en un llano, con el cielo y el sol de media mañana ──
const fuera = new THREE.Scene();
fuera.background = new THREE.Color(0x9cc4e4);
fuera.fog = new THREE.Fog(0xc9d8e0, 400, 1800);
fuera.add(new THREE.HemisphereLight(0xeaf4ff, 0x8a6c48, 1.4));
const sol = new THREE.DirectionalLight(0xffe8c4, 2.0);
sol.position.set(-120, 200, 140);
fuera.add(sol);
const llano = new THREE.Mesh(new THREE.CircleGeometry(1500, 64), new THREE.MeshLambertMaterial({ color: 0xb49a5a }));
llano.rotation.x = -Math.PI / 2;
llano.position.y = -0.05;
fuera.add(llano);
// La puerta principal: un aro naranja en el suelo, como el botón «Entrar» del juego.
const aro = new THREE.Mesh(new THREE.RingGeometry(1.4, 2, 40), new THREE.MeshBasicMaterial({ color: 0xe8a33a, side: THREE.DoubleSide }));
aro.rotation.x = -Math.PI / 2;
fuera.add(aro);
const dentro = new EscenaInterior();
dentro.frame(50);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 4000);
const orb = { th: 0.6, ph: 1.15, r: 140 };
const mira = new THREE.Vector3(0, 18, 0);
let rMin = 5;
let rMax = 900;
const ponCamara = (): void => {
  camera.position.set(mira.x + orb.r * Math.sin(orb.ph) * Math.sin(orb.th), mira.y + orb.r * Math.cos(orb.ph), mira.z + orb.r * Math.sin(orb.ph) * Math.cos(orb.th));
  camera.lookAt(mira);
};

const boton = (texto: string, on: boolean, fn: () => void): HTMLButtonElement => {
  const b = Object.assign(document.createElement("button"), { className: `cm-b${on ? " on" : ""}`, textContent: texto });
  b.onclick = fn;
  return b;
};

// ── El edificio ──
const exteriores = new Map<string, ExteriorEdificio>();
let ext: ExteriorEdificio | null = null;
let ultimoEstado = "";

const edificio = (): EdificioCatalogo => CATALOGO_EDIFICIOS[idx]!;

function ponerEdificio(): void {
  if (ext) fuera.remove(ext.root);
  const e = edificio();
  marco.marcar(idx);
  let x = exteriores.get(e.id);
  if (!x) exteriores.set(e.id, (x = e.exterior()));
  ext = x;
  fuera.add(x.root);
  const p = e.puertas.find((d) => !d.sala);
  aro.visible = !!p;
  if (p) aro.position.set(p.x, p.y + 0.05, p.z);
  void x.listo.then(() => {
    encuadrar();
    pintar();
  });
  void x.arte.primera.then(() => {
    encuadrar();
    pintar();
  });
  encuadrar();
}

/** Far enough to see it whole (its box, once on), looking at its middle. */
function encuadrar(): void {
  if (!ext || sala) return;
  const caja = new THREE.Box3().setFromObject(ext.root);
  if (caja.isEmpty()) return;
  const s = caja.getBoundingSphere(new THREE.Sphere());
  mira.copy(s.center);
  rMin = 3;
  rMax = Math.max(300, s.radius * 8);
  orb.r = Math.min(rMax, Math.max(s.radius * 2.1, 40));
  enPuerta = false;
  quieto = performance.now();
}

function elegir(i: number): void {
  if (sala) salir(false);
  idx = i;
  abierto = null;
  ponerEdificio();
  pintar();
}

function entrar(s: SalaInterior): void {
  sala = s;
  enPuerta = false;
  quieto = performance.now();
  abierto = null;
  void dentro.abrir(s).then(pintar);
  // Dentro: la cámara gira alrededor de su medio, sin salir de sus muros ni pasar su techo.
  const r = s.forma.tipo === "redonda" ? s.forma.r : Math.max(s.forma.a, s.forma.b);
  mira.set(0, Math.min(1.7, s.alto / 2), 0);
  rMin = 0.5;
  rMax = r * 0.85;
  orb.r = r * 0.82;
  const l = s.llegada;
  orb.th = Math.atan2(l.x, -l.y);
  // A wide low room (SAB-006's are 11 m across under 3,6 m): the camera starts lower, so it is under the ceiling.
  orb.ph = Math.max(1.22, Math.acos(Math.min(1, Math.max(0, (s.alto - 0.4 - mira.y) / orb.r))));
  pintar();
}

/** Back outside, at the door of the room she was in (or at the building's own). */
function salir(repintar = true): void {
  const e = edificio();
  const p = e.puertas.find((d) => d.sala === sala?.id) ?? e.puertas.find((d) => !d.sala);
  sala = null;
  encuadrar();
  if (p) {
    mira.set(p.x, p.y + 1.6, p.z);
    enPuerta = true;
    orb.r = 30;
    orb.th = Math.atan2(p.x - p.mira.x, p.z - p.mira.z);
    orb.ph = 1.2;
  }
  if (repintar) pintar();
}

/** The level each group is drawn at now: «cerca 3 · media 5», or the forced one. */
function estadoNiveles(): string {
  if (!ext) return "";
  if (new Espera().avance(ext.arte.archivos).fallo) return "no se pudo cargar";
  if (!ext.arte.cargada) return "cargando…";
  const nombres = ["cerca", "media", "lejos"];
  const cuenta = new Map<string, number>();
  for (const lv of ext.arte.niveles) cuenta.set(nombres[lv] ?? "?", (cuenta.get(nombres[lv] ?? "?") ?? 0) + 1);
  const t = [...cuenta].map(([n, k]) => `${n} ${k}`).join(" · ");
  return `${t}${ext.arte.detalle ? "" : (new Espera().avance([ext.arte.archivoDetalle]).fallo ? " · sin el detalle: no se pudo cargar" : " · cargando el detalle…")}`;
}

/** A forced level: in each group, only the level whose node is «<grupo>-<nivel>» (if it has it). */
function aplicarNivel(): void {
  ext?.root.traverse((o) => {
    const lod = o as THREE.LOD;
    if (!lod.isLOD) return;
    lod.autoUpdate = nivel === "auto";
    if (nivel === "auto") return;
    const tiene = lod.levels.some((l) => l.object.children[0]?.name.endsWith(`-${nivel}`));
    lod.levels.forEach((l, i) => {
      const suyo = l.object.children[0]?.name.endsWith(`-${nivel}`);
      l.object.visible = tiene ? !!suyo : i === lod.levels.length - 1;
    });
  });
}

function pintar(): void {
  const e = edificio();
  if (!sala) ultimoEstado = estadoNiveles();
  // As she left it: it also repaints by itself, when the building has loaded.
  const desplegada = titulo.querySelector("details")?.open;
  titulo.innerHTML =
    `<h2>${GLIFO.edificio}${sala ? sala.nombre : e.nombre}</h2><span class="cm-etiqueta">${sala ? "Sala" : "Edificio"}</span>` +
    (sala
      ? `<p>${sala.desc}</p>${datosHtml([["Edificio", e.nombre], ["Mallas", dentro.cargada ? String(dentro.mallas) : new Espera().avance([urlSala(sala)]).fallo ? "no se pudo cargar" : "cargando…"]])}`
      : datosHtml([["Medidas", e.medidas], ["Dónde", e.donde], ["Salas", String(e.salas.length)], ["Detalle", ultimoEstado]]));
  if (desplegada !== undefined) titulo.querySelector("details")!.open = desplegada;
  modo.innerHTML = "";
  if (sala) modo.append(boton("Salir", true, () => salir()));
  else if (e.salas.length) modo.append(boton(`Entrar (${e.salas.length} salas)`, true, () => abrir("salas")));
  // Abajo: fuera, los niveles de detalle; dentro, las otras salas del edificio.
  abajo.innerHTML = `<h3>${sala ? "Otras salas" : "Nivel de detalle"}</h3>`;
  const fila = document.createElement("div");
  fila.className = "cm-chips";
  abajo.appendChild(fila);
  if (sala) {
    for (const s of e.salas) fila.appendChild(boton(s.nombre, s.id === sala.id, () => entrar(s)));
  } else
    for (const n of ["auto", "cerca", "media", "lejos"] as const)
      fila.appendChild(
        boton(n === "auto" ? "Niveles: solos" : n[0]!.toUpperCase() + n.slice(1), n === nivel, () => {
          nivel = n;
          aplicarNivel();
          pintar();
        }),
      );
  pintarPanel();
  history.replaceState(null, "", `?edificios=${encodeURIComponent(e.id)}${sala ? `&sala=${encodeURIComponent(sala.id)}` : ""}${nivel !== "auto" && !sala ? `&nivel=${nivel}` : ""}`);
}

/** Only the levels' line of the card: a whole repaint would fold the data she is reading and swap the buttons under her finger. */
function pintarDetalle(): void {
  ultimoEstado = estadoNiveles();
  const dd = titulo.querySelector("dd:last-of-type");
  if (dd) dd.textContent = ultimoEstado;
  if (abierto === "ficha") pintarPanel();
}

function abrir(que: "salas" | "ficha"): void {
  abierto = abierto === que ? null : que;
  pintar();
}

function pintarPanel(): void {
  panel.poner(abierto !== null);
  panel.el.innerHTML = "";
  if (!abierto) return;
  const e = edificio();
  const h = document.createElement("h3");
  const chips = document.createElement("div");
  chips.className = "cm-chips";
  if (abierto === "salas") {
    h.textContent = `Sus salas (${e.salas.length}): cada una, una escena aparte`;
    for (const s of e.salas) {
      const b = boton("", false, () => entrar(s));
      b.innerHTML = `${s.nombre}<small>${s.desc}</small>`;
      chips.appendChild(b);
    }
  } else {
    h.textContent = e.nombre;
    chips.style.display = "block";
    chips.innerHTML =
      `<div>${e.desc}</div><div style="margin-top:6px">Medidas: ${e.medidas}. Dónde: ${e.donde}.</div>` +
      `<div>Puertas: ${e.puertas.filter((p) => !p.sala).length ? "la entrada (el aro naranja)" : "sin entrada marcada"}${e.salas.length ? ` y ${e.salas.length} salas` : ""}.</div>` +
      (ext ? `<div>Mallas cargadas: ${ext.arte.mallas}. Niveles ahora: ${estadoNiveles()}.</div>` : "") +
      (e.nota ? `<div style="opacity:.8;margin-top:6px">${e.nota}</div>` : "") +
      `<div style="opacity:.7;margin-top:6px">Todo sale de la tabla del juego (adapters/three/catalogo-edificios.ts): un edificio nuevo, una entrada allí.</div>`;
  }
  panel.el.append(h, chips);
}

// ── Girar con el dedo, acercar con el pellizco o la rueda (reglas.md §5.7, como las otras galerías) ──
mapGestures(renderer.domElement, {
  rotate: (dx, dy) => {
    quieto = performance.now();
    orb.th -= dx * 0.008;
    orb.ph = Math.min(sala ? 2.6 : 1.52, Math.max(0.12, orb.ph - dy * 0.006));
  },
  zoom: acercar,
  tap: () => {},
});
renderer.domElement.addEventListener("wheel", (e) => {
  e.preventDefault();
  acercar(1 - Math.sign(e.deltaY) * 0.1);
});
marco.alMedir(() => {
  renderer.setSize(marco.ancho, marco.alto);
  camera.aspect = marco.ancho / marco.alto;
  camera.updateProjectionMatrix();
});

/** La espera del edificio o de la sala que se ve: hasta que llega, el indicador en su sitio, no un llano vacío. */
let espera: Espera | undefined;
let esperado = "";
function vigilarCarga(): void {
  const archivos = sala ? [urlSala(sala)] : (ext?.arte.archivos ?? []);
  const cual = archivos.join();
  if (cual !== esperado) {
    esperado = cual;
    espera = undefined;
  }
  espera ??= new Espera();
  let avance: Avance | undefined = espera.avance(archivos);
  // Un edificio al que le faltan los materiales que toma de otro tampoco se enseña: saldría sin sus texturas.
  if ((sala ? dentro.cargada : ext?.arte.cargada) && !avance.fallo) espera = avance = undefined;
  marco.cargando(sala ? sala.nombre : edificio().nombre, avance);
}

let vez = 0;
renderer.setAnimationLoop(() => {
  // Not at a door: the orbit is centred on the facade there, and turning would take the camera through the trunk.
  if (marco.gira && !enPuerta && performance.now() - quieto > 4000) orb.th += 0.0012;
  ponCamara();
  vigilarCarga();
  if (espera) return;
  if (sala) renderer.render(dentro.scene, camera);
  else {
    ext?.frame?.(camera, 50);
    if (nivel !== "auto") aplicarNivel();
    renderer.render(fuera, camera);
    // The levels change with the distance: the title follows (every half second).
    if (++vez % 30 === 0 && estadoNiveles() !== ultimoEstado) pintarDetalle();
  }
});
ponerEdificio();
const salaPedida = edificio().salas.find((s) => s.id === q.get("sala"));
if (salaPedida) entrar(salaPedida);
else pintar();

// Para revisar en vivo (Playwright): elegir edificio, sala, nivel y ángulo.
(window as unknown as { codeshipEdificios: unknown }).codeshipEdificios = {
  edificios: CATALOGO_EDIFICIOS.map((e) => e.id),
  ver(id: string, salaId?: string, n?: Nivel): void {
    elegir(Math.max(0, CATALOGO_EDIFICIOS.findIndex((e) => e.id === id)));
    if (n) {
      nivel = n;
      aplicarNivel();
    }
    const s = edificio().salas.find((x) => x.id === salaId);
    if (s) entrar(s);
    pintar();
  },
  camara(th: number, ph: number, r: number): void {
    Object.assign(orb, { th, ph, r });
    quieto = performance.now() + 1e9;
  },
  estado: () => ({ id: edificio().id, sala: sala?.id ?? null, cargada: ext?.arte.cargada ?? false, detalle: ext?.arte.detalle ?? false, interior: dentro.cargada, niveles: ext?.arte.niveles ?? [] }),
};
