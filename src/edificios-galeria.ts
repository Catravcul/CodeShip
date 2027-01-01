import * as THREE from "three";
import { Espera, type Avance } from "./adapters/three/descarga";
import { EscenaInterior, urlSala } from "./adapters/three/escena-interior";
import { BASE_GUERRA, FICHAS_EDIFICIOS, NOMBRE_VISTA, SANTUARIOS_CATALOGO, santuarioCatalogo, type FichaEdificio, type Puesto, type VistaEdificio, type VistaId } from "./edificios-catalogo";
import type { SalaInterior } from "@modules/lengai/domain/salas-interiores";
import { datosHtml, montarCatalogo } from "./ui/catalogo-marco";
import { GLIFO } from "./ui/iconos-menu";
import { mapGestures } from "./ui/map-gestures";

/**
 * EL CATÁLOGO DE EDIFICIOS (Berón 2026-12-25: «nos falta un catálogo de edificios para que me sea más fácil validar los
 * que se vayan agregando»). Una escena de desarrollo, como las galerías de animales y de personas, que se abre con
 * `?edificios` desde la portada (o `?edificios=<id>&vista=mundo|guerra&santuario=<id>&sala=<id>&nivel=cerca|media|lejos`).
 * Enseña un edificio a la vez, de los de todos los santuarios (edificios-catalogo.ts), con el filtro de santuario; el que
 * también está en las guerras se ve de las dos maneras. A su tamaño, con sus niveles de detalle si los tiene (solos según la
 * distancia, o uno fijo) y su puerta; «Entrar» lleva a sus salas, cada una una escena aparte (escena-interior.ts): desde
 * dentro no se dibuja el exterior, y desde fuera no se dibuja lo de dentro. «Salir» vuelve a la puerta. Al pie,
 * la tira con todos los edificios (ui/catalogo-marco.ts). Se gira con el dedo y se acerca con el pellizco.
 */
const q = new URLSearchParams(location.search);
/** A link with only the sanctuary starts on its first one. */
let ficha: FichaEdificio =
  FICHAS_EDIFICIOS.find((e) => e.id.toLowerCase() === (q.get("edificios") ?? "").toLowerCase()) ?? FICHAS_EDIFICIOS.find((e) => e.santuario === q.get("santuario")) ?? FICHAS_EDIFICIOS[0]!;
const vistaDe = (e: FichaEdificio, id: string | null | undefined): VistaEdificio => e.vistas.find((v) => v.id === id) ?? e.vistas[0]!;
let vista = vistaDe(ficha, q.get("vista"));
/** The sanctuary whose buildings the strip shows; none, all of them. */
let santuario = SANTUARIOS_CATALOGO.find((s) => s.id === q.get("santuario") && s.id === ficha.santuario)?.id;
const delSantuario = (): readonly FichaEdificio[] => (santuario ? FICHAS_EDIFICIOS.filter((e) => e.santuario === santuario) : FICHAS_EDIFICIOS);
let orden = delSantuario();
/** With all of them together, each says whose it is: there are five Residencias. */
const nombres = (): readonly string[] => orden.map((e) => (santuario ? e.nombre : `${e.nombre} · ${santuarioCatalogo(e.santuario).nombre}`));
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
  nombres: nombres(),
  actual: orden.indexOf(ficha),
  partes: { nombres: ["Todos", ...SANTUARIOS_CATALOGO.map((s) => s.nombre)], actual: SANTUARIOS_CATALOGO.findIndex((s) => s.id === santuario) + 1, elegir: (i) => filtrar(SANTUARIOS_CATALOGO[i - 1]?.id) },
  elegir: (i) => elegir(orden[i]!),
  acercar,
  // Un edificio puede llevar los materiales de otro que también falló: se empieza de nuevo, en el mismo.
  reintentar: () => (sala ? entrar(sala) : location.reload()),
  detalles: () => abrir("ficha"),
});
const { titulo, modo, opciones: abajo } = marco;
// Its views go right under its name, over its data: on a phone they are seen without sliding the card.
const texto = Object.assign(document.createElement("div"), { className: "cm-titulo" });
modo.after(texto);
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
const cielo = (fuera.background = new THREE.Color());
const niebla = (fuera.fog = new THREE.Fog(0xc9d8e0, 400, 1800));
fuera.add(new THREE.HemisphereLight(0xeaf4ff, 0x8a6c48, 1.4));
const sol = new THREE.DirectionalLight(0xffe8c4, 2.0);
sol.position.set(-120, 200, 140);
fuera.add(sol);
const tierra = new THREE.MeshLambertMaterial();
const llano = new THREE.Mesh(new THREE.CircleGeometry(4000, 64), tierra);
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
/** The Sabana's, kept: they wear each other's materials. The others are made again. */
const exteriores = new Map<string, Puesto>();
let ext: Puesto | null = null;
let ultimoEstado = "";

/** Off the stage: what is not kept gives its memory back. */
function quitar(x: Puesto): void {
  fuera.remove(x.root);
  if (x.arte) return;
  x.deja?.();
  const suelta = (): void =>
    x.root.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      for (const t of m.material ? [m.material].flat() : []) t.dispose();
      // Each sign has a picture of its own (interior/sign.ts); the others' are shared.
      if (o instanceof THREE.Sprite) o.material.map?.dispose();
    });
  suelta();
  // (one still on its way is let go once it comes)
  if (!x.cargada) void x.listo.then(suelta);
}

function ponerEdificio(): void {
  if (ext) quitar(ext);
  marco.marcar(orden.indexOf(ficha));
  let x = exteriores.get(ficha.id + vista.id);
  if (!x) x = vista.crea();
  // (from another's door, a new one is seen whole)
  enPuerta = false;
  if (x.arte) exteriores.set(ficha.id + vista.id, x);
  ext = x;
  fuera.add(x.root);
  const s = santuarioCatalogo(ficha.santuario);
  tierra.color.set(s.suelo);
  cielo.set(s.cielo);
  niebla.color.set(s.cielo).lerp(new THREE.Color(0xffffff), 0.35);
  const p = vista.puertas[0];
  aro.visible = !!p;
  if (p) aro.position.set(p.x, p.y + 0.05, p.z);
  const llega = (): void => {
    if (ext !== x) return;
    // (its close detail may come once she is back at its door)
    if (!enPuerta) encuadrar();
    pintar();
  };
  void x.listo.then(llega);
  void x.arte?.listo.then(llega);
  encuadrar();
}

/** What it takes up over the ground. */
function cajaDe(x: Puesto): THREE.Box3 {
  const caja = new THREE.Box3().setFromObject(x.root);
  if (!caja.isEmpty()) caja.min.y = Math.max(0, caja.min.y);
  return caja;
}

/** Its measures: its sheet's, or what its model takes up. */
function medidas(): string {
  if (vista.medidas) return vista.medidas;
  if (!ext?.cargada) return "…";
  // (without the cloud or the pool it stands on)
  const base = ext.root.getObjectByName(BASE_GUERRA);
  base?.removeFromParent();
  const t = cajaDe(ext).getSize(new THREE.Vector3());
  if (base) ext.root.add(base);
  return `${Math.round(t.x)} × ${Math.round(t.z)} × ${Math.round(t.y)} m, medidas en su modelo`;
}

/** Far enough to see it whole (its box, once on), looking at its middle. */
function encuadrar(): void {
  if (!ext || sala) return;
  const caja = cajaDe(ext);
  if (caja.isEmpty()) return;
  const s = caja.getBoundingSphere(new THREE.Sphere());
  mira.copy(s.center);
  rMin = 3;
  rMax = Math.min(3000, Math.max(300, s.radius * 8));
  niebla.near = Math.max(400, s.radius * 5);
  niebla.far = niebla.near * 4.5;
  orb.r = Math.min(rMax, Math.max(s.radius * 2.1, 25));
  enPuerta = false;
  quieto = performance.now();
}

function elegir(e: FichaEdificio, v?: VistaId): void {
  if (sala) salir(false);
  ficha = e;
  // Going through them, one keeps looking at the wars' or at the open world's.
  vista = vistaDe(e, v ?? vista.id);
  abierto = null;
  ponerEdificio();
  pintar();
}

function filtrar(s: string | undefined): void {
  santuario = s;
  orden = delSantuario();
  const sigue = orden.includes(ficha);
  marco.poner(nombres(), Math.max(0, orden.indexOf(ficha)));
  if (sigue) pintar();
  else elegir(orden[0]!);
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

/** Back outside, at the building's door. */
function salir(repintar = true): void {
  const p = vista.puertas[0];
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
  if (ext.fallo || new Espera().avance(ext.archivos).fallo) return "no se pudo cargar";
  if (!ext.cargada) return "cargando…";
  if (!ext.arte) return "un solo nivel";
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
  const e = ficha;
  if (!sala) ultimoEstado = estadoNiveles();
  // As she left it: it also repaints by itself, when the building has loaded.
  const desplegada = texto.querySelector("details")?.open;
  titulo.innerHTML =
    `<h2>${GLIFO.edificio}${sala ? sala.nombre : e.nombre}</h2><span class="cm-etiqueta">${sala ? "Sala" : e.clase}</span>` +
    (sala || e.vistas.length > 1 ? "" : `<span class="cm-etiqueta">${vista.donde.startsWith("Solo en ") ? vista.donde : vista.id === "guerra" ? "Solo en las guerras" : "Solo en el mundo abierto"}</span>`);
  texto.innerHTML = sala
    ? `<p>${sala.desc}</p>${datosHtml([["Edificio", e.nombre], ["Mallas", dentro.cargada ? String(dentro.mallas) : new Espera().avance([urlSala(sala)]).fallo ? "no se pudo cargar" : "cargando…"]])}`
    : datosHtml([["Santuario", santuarioCatalogo(e.santuario).nombre], ["Medidas", medidas()], ["Dónde", vista.donde], ...(e.salas.length ? [["Salas", String(e.salas.length)] as const] : []), ["Detalle", ultimoEstado]]);
  if (desplegada !== undefined) texto.querySelector("details")!.open = desplegada;
  modo.innerHTML = "";
  if (sala) modo.append(boton("Salir", true, () => salir()));
  else if (e.vistas.length > 1)
    for (const v of e.vistas) {
      const b = boton(NOMBRE_VISTA[v.id], v === vista, () => v !== vista && elegir(e, v.id));
      b.setAttribute("aria-pressed", String(v === vista));
      modo.append(b);
    }
  if (!sala && vista.id === "mundo" && e.salas.length) modo.append(boton(`Entrar (${e.salas.length} salas)`, abierto === "salas", () => abrir("salas")));
  // Abajo: fuera, los niveles de detalle; dentro, las otras salas del edificio.
  abajo.innerHTML = sala || ext?.arte ? `<h3>${sala ? "Otras salas" : "Nivel de detalle"}</h3>` : "";
  const fila = document.createElement("div");
  fila.className = "cm-chips";
  abajo.appendChild(fila);
  if (sala) {
    for (const s of e.salas) fila.appendChild(boton(s.nombre, s.id === sala.id, () => entrar(s)));
  } else if (ext?.arte)
    for (const n of ["auto", "cerca", "media", "lejos"] as const)
      fila.appendChild(
        boton(n === "auto" ? "Niveles: solos" : n[0]!.toUpperCase() + n.slice(1), n === nivel, () => {
          nivel = n;
          aplicarNivel();
          pintar();
        }),
      );
  pintarPanel();
  history.replaceState(null, "", `?edificios=${encodeURIComponent(e.id)}${e.vistas.length > 1 ? `&vista=${vista.id}` : ""}${santuario ? `&santuario=${santuario}` : ""}${sala ? `&sala=${encodeURIComponent(sala.id)}` : ""}${nivel !== "auto" && !sala ? `&nivel=${nivel}` : ""}`);
}

/** Only the levels' line of the card: a whole repaint would fold the data she is reading and swap the buttons under her finger. */
function pintarDetalle(): void {
  ultimoEstado = estadoNiveles();
  const dd = texto.querySelector("dd:last-of-type");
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
  const e = ficha;
  const h = document.createElement("h3");
  const chips = document.createElement("div");
  chips.className = "cm-chips";
  if (abierto === "salas") {
    h.textContent = `Sus salas (${e.salas.length}): en el juego, unidas por pasillos`;
    for (const s of e.salas) {
      const b = boton("", false, () => entrar(s));
      b.innerHTML = `${s.nombre}<small>${s.desc}</small>`;
      chips.appendChild(b);
    }
  } else {
    h.textContent = e.nombre;
    chips.style.display = "block";
    chips.innerHTML =
      `<div>${vista.desc}</div><div style="margin-top:6px">Medidas: ${medidas()}. Dónde: ${vista.donde}.</div>` +
      (vista.puertas.length ? `<div>Puertas: la entrada (el aro naranja)${e.salas.length ? ` y ${e.salas.length} salas` : ""}.</div>` : "") +
      (ext?.arte ? `<div>Mallas cargadas: ${ext.arte.mallas}. Niveles ahora: ${estadoNiveles()}.</div>` : "") +
      (vista.nota ? `<div style="opacity:.8;margin-top:6px">${vista.nota}</div>` : "");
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
  const archivos = sala ? [urlSala(sala)] : (ext?.archivos ?? []);
  const cual = archivos.join();
  if (cual !== esperado) {
    esperado = cual;
    espera = undefined;
  }
  espera ??= new Espera();
  let avance: Avance | undefined = espera.avance(archivos);
  if (!sala && ext?.fallo) avance = { ...avance, fallo: true };
  // Un edificio al que le faltan los materiales que toma de otro tampoco se enseña: saldría sin sus texturas.
  if ((sala ? dentro.cargada : ext?.cargada) && !avance.fallo) espera = avance = undefined;
  marco.cargando(sala ? sala.nombre : ficha.nombre, avance);
}

let vez = 0;
let antes = performance.now();
renderer.setAnimationLoop(() => {
  const ahora = performance.now();
  const dt = Math.min(0.1, (ahora - antes) / 1000);
  antes = ahora;
  // Not at a door: the orbit is centred on the facade there, and turning would take the camera through the trunk.
  if (marco.gira && !enPuerta && performance.now() - quieto > 4000) orb.th += 0.0012;
  ponCamara();
  vigilarCarga();
  if (espera) return;
  if (sala) renderer.render(dentro.scene, camera);
  else {
    ext?.arte?.frame(50);
    ext?.mueve?.(dt);
    if (nivel !== "auto") aplicarNivel();
    renderer.render(fuera, camera);
    // The levels change with the distance: the title follows (every half second).
    if (++vez % 30 === 0 && estadoNiveles() !== ultimoEstado) pintarDetalle();
  }
});
ponerEdificio();
const salaPedida = vista.id === "mundo" && ficha.salas.find((s) => s.id === q.get("sala"));
if (salaPedida) entrar(salaPedida);
else pintar();

// Para revisar en vivo (Playwright): elegir edificio, sala, nivel y ángulo.
(window as unknown as { codeshipEdificios: unknown }).codeshipEdificios = {
  edificios: FICHAS_EDIFICIOS.map((e) => ({ id: e.id, vistas: e.vistas.map((v) => v.id) })),
  filtrar,
  ver(id: string, salaId?: string, n?: Nivel, v?: VistaId): void {
    elegir(FICHAS_EDIFICIOS.find((e) => e.id === id) ?? FICHAS_EDIFICIOS[0]!, v ?? (salaId ? "mundo" : undefined));
    if (n) {
      nivel = n;
      aplicarNivel();
    }
    const s = ficha.salas.find((x) => x.id === salaId);
    if (s) entrar(s);
    pintar();
  },
  camara(th: number, ph: number, r: number): void {
    Object.assign(orb, { th, ph, r });
    quieto = performance.now() + 1e9;
  },
  estado: () => ({ id: ficha.id, vista: vista.id, sala: sala?.id ?? null, cargada: ext?.cargada ?? false, detalle: ext?.arte?.detalle ?? false, interior: dentro.cargada, niveles: ext?.arte?.niveles ?? [], medidas: medidas(), triangulos: renderer.info.render.triangles }),
};
