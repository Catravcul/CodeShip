import * as THREE from "three";
import { Espera, type Avance } from "./adapters/three/descarga";
import { centrar, datosHtml, montarCatalogo } from "./ui/catalogo-marco";
import { GLIFO } from "./ui/iconos-menu";
import { mapGestures } from "./ui/map-gestures";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { ANIMACIONES, GRUPOS_ANIMACION, PERSONAS_CATALOGO, ROPAS, animacion, type AnimacionCatalogo } from "./adapters/three/personas-animaciones";
import { Wendigo, urlLiberado } from "./adapters/three/wendigo";
import { WENDIGO } from "@modules/sanctuary-one/data/wendigo";

/**
 * EL CATÁLOGO DE HUMANOS (Berón 2026-12-23: «puedes agregar otro catálogo de humanos como el que tenemos de animales, así
 * además comprobamos animaciones, comportamientos, etc»). Una escena de desarrollo, como la galería de animales
 * (morfologia-galeria.ts), que se abre con `?personas` desde la portada (o `?personas=<nombre>&anim=<id>&ropa=<id>`).
 * Enseña a una persona a la vez con la misma figura que el juego (`personFigure`: su modelo de Blender; mientras carga, el
 * árbol dorado con su progreso y nunca la figura esculpida, que queda para quien no tiene modelo y para «Esculpida»), con todas las animaciones y comportamientos del juego y cada uniforme
 * (lo que lista adapters/three/personas-animaciones.ts). Se gira con el dedo y se acerca con el pellizco o la rueda.
 * La forma liberada de un jefe final que es una bestia con sus propios huesos (los dos Wendigos del Polo) sale también
 * aquí, de pie como en su santuario, sin ropa ni animaciones de persona (Berón 2026-12-27).
 */
const q = new URLSearchParams(location.search);
let idx = Math.max(0, PERSONAS_CATALOGO.findIndex((p) => p.nombre.toLowerCase() === (q.get("personas") ?? "").toLowerCase()));
let anim: AnimacionCatalogo = animacion(q.get("anim") ?? "") ?? animacion("conducta:pasear")!;
let grupo = anim.grupo;
let ropa = ROPAS.find((r) => r.id === q.get("ropa")) ?? ROPAS[0]!;
let conModelo = !q.has("sin-modelo");
let pausa: number | null = q.has("t") ? Number(q.get("t")) : null;

let quieto = 0;
const acercar = (f: number): void => {
  quieto = performance.now();
  orb.r = Math.min(30, Math.max(1, orb.r / f));
};
const CARAS: Readonly<Record<string, string>> = { Doménica: "domenica", Kushal: "kushal", Nevaeh: "nevaeh" };
// El marco de los catálogos (ui/catalogo-marco.ts): las categorías, la ficha y la tira con todas las personas.
const marco = montarCatalogo({
  categoria: "personas",
  nombres: PERSONAS_CATALOGO.map((p) => p.rotulo),
  actual: idx,
  elegir: (i) => elegir(i),
  acercar,
  reintentar: () => ponerPersona(),
  detalles: () => abrir("ficha"),
  mini: (i) => {
    const cara = CARAS[PERSONAS_CATALOGO[i]?.nombre ?? ""];
    return cara && `${import.meta.env.BASE_URL}portada/cara-${cara}.webp`;
  },
});
const { titulo, modo, opciones: abajo, rotulo } = marco;
const panel = marco.hoja(() => {
  abierto = null;
  pintar();
});
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
marco.lienzo.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xdfefff, 0x3a3428, 1.6));
const sol = new THREE.DirectionalLight(0xffffff, 2.2);
sol.position.set(3, 7, 5);
sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 });
scene.add(sol, sol.target);
// The floor, that fades out round her (some behaviours walk over it).
const suelo = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.ShadowMaterial({ opacity: 0.45 }));
suelo.rotation.x = -Math.PI / 2;
suelo.position.y = 0.004;
suelo.receiveShadow = true;
const rejilla = new THREE.PolarGridHelper(6, 12, 6, 64, 0xb98f4a, 0x4d7383);
(rejilla.material as THREE.Material).transparent = true;
(rejilla.material as THREE.Material).opacity = 0.45;
scene.add(suelo, rejilla);

const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 200);
const orb = { th: 0.5, ph: 1.3, r: 3.6 };
const mira = new THREE.Vector3(0, 0.95, 0);
const ponCamara = (): void => {
  camera.position.set(mira.x + orb.r * Math.sin(orb.ph) * Math.sin(orb.th), mira.y + orb.r * Math.cos(orb.ph), mira.z + orb.r * Math.sin(orb.ph) * Math.cos(orb.th));
  camera.lookAt(mira);
};

const boton = (texto: string, on: boolean, fn: () => void): HTMLButtonElement => {
  const b = Object.assign(document.createElement("button"), { className: `cm-b${on ? " on" : ""}`, textContent: texto });
  b.onclick = fn;
  return b;
};
let abierto: "ropa" | "ficha" | null = null;

// ── La persona ──
const sitio = new THREE.Group();
scene.add(sitio);
let fig: CubeFigure | null = null;
/** En vez de `fig`, la bestia de quien no es una persona (la forma liberada de un Wendigo). */
let bestia: Wendigo | null = null;
/** A qué altura mira la cámara (m): la mitad de una persona; la de una bestia, la suya. */
let miraY = 0.95;
let t0 = performance.now();
let ultimoRotulo = "";
/** La espera de su modelo o de su uniforme, si la hay, y cómo estaba la última vez que se pintó el título. */
let espera: Espera | undefined;
let estadoVisto = "";

/** Cómo está lo que se ve: su modelo en camino, sin poder cargar, o ya puesto (o la figura esculpida, si es lo que toca). */
function estadoFigura(): string {
  const p = PERSONAS_CATALOGO[idx]!;
  if (p.bestia) return bestia?.vestido ? "bestia de hueso, modelo de Blender" : espera?.avance([urlLiberado(p.bestia.modelo)]).fallo ? "no se pudo cargar" : "cargando…";
  if (!conModelo) return "figura esculpida";
  if (!p.modelo) return "sin modelo aún: figura esculpida";
  if (fig?.esperando) return "cargando…";
  if (espera) return "no se pudo cargar";
  return fig?.conModelo ? "modelo de Blender" : "figura esculpida (su modelo aún no lleva esta ropa)";
}

/** Mientras falta algo suyo, el indicador en su sitio: nunca la figura antigua. */
function vigilarCarga(): void {
  const p = PERSONAS_CATALOGO[idx]!;
  const esperando = p.bestia ? !bestia?.vestido : !!fig?.esperando;
  // Sin esperar a haberla visto en camino: sin red, una carga falla entre un fotograma y el siguiente.
  espera ??= new Espera();
  let avance: Avance | undefined = espera.avance(p.bestia ? [urlLiberado(p.bestia.modelo)] : (fig?.archivos ?? []));
  if (!esperando && !avance.fallo) espera = avance = undefined;
  marco.cargando(p.rotulo, avance);
  if (estadoFigura() !== estadoVisto) pintar();
}

const sombras = (raiz: THREE.Object3D): void =>
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.castShadow = true;
  });

function ponerPersona(): void {
  if (fig) sitio.remove(fig.root);
  if (bestia) sitio.remove(bestia.root);
  const antes = miraY;
  const p = PERSONAS_CATALOGO[idx]!;
  marco.marcar(idx);
  espera = undefined;
  fig = bestia = null;
  miraY = p.bestia ? p.altura * 0.5 : 0.95;
  // Al pasar de una persona a una bestia o al revés, la cámara se pone a la distancia de quien llega.
  if (miraY !== antes) orb.r = (orb.r * miraY) / antes;
  if (p.bestia) {
    const b = (bestia = new Wendigo(p.altura / WENDIGO.altoM.value, undefined, undefined, undefined, p.bestia));
    b.quieta = true;
    void b.listo.then(() => sombras(b.root));
    sitio.add(b.root);
    sitio.position.set(0, 0, 0);
    sitio.rotation.y = 0;
    abierto = abierto === "ropa" ? null : abierto;
    pintar();
    return;
  }
  fig = personFigure(p.nombre, conModelo);
  sombras(fig.root);
  sitio.add(fig.root);
  fig.wear(ropa.outfit);
  ponerAnimacion(anim);
}

function ponerAnimacion(a: AnimacionCatalogo): void {
  anim = a;
  t0 = performance.now();
  if (fig) {
    fig.pose("stand");
    a.empezar?.(fig);
  }
  pintar();
}

function elegir(i: number): void {
  idx = i;
  ponerPersona();
}

const tiempo = (): number => pausa ?? (performance.now() - t0) / 1000;

function pintar(): void {
  const p = PERSONAS_CATALOGO[idx]!;
  estadoVisto = estadoFigura();
  titulo.innerHTML =
    `<h2>${GLIFO.persona}${p.rotulo}</h2><span class="cm-etiqueta">${p.bestia ? "Bestia" : "Persona"}</span>` +
    datosHtml([
      ["Altura", `${p.altura.toLocaleString("es", { maximumFractionDigits: 2 })} m`],
      ...(p.bestia ? [] : ([["Ropa", ropa.nombre]] as [string, string][])),
      ["Modelo", estadoVisto],
    ]);
  modo.innerHTML = "";
  if (p.bestia) {
    // Una bestia: ni ropa ni animaciones de persona; está de pie, como en su santuario.
    abajo.innerHTML = `<h3>Forma liberada</h3><p style="margin:0;opacity:.8">Una bestia de hueso con sus propios huesos: no lleva la ropa ni las animaciones de las personas. Aquí está de pie, como en su santuario.</p>`;
    pintarPanel();
    rotulo.textContent = ultimoRotulo = "";
    history.replaceState(null, "", `?personas=${encodeURIComponent(p.nombre)}`);
    return;
  }
  modo.append(
    boton("Ropa", abierto === "ropa", () => abrir("ropa")),
    boton(conModelo ? "Modelo" : "Esculpida", !conModelo, () => {
      conModelo = !conModelo;
      ponerPersona();
    }),
  );
  // Abajo: los grupos y las animaciones del grupo, en filas que se deslizan.
  abajo.innerHTML = "<h3>Animaciones</h3>";
  const grupos = document.createElement("div");
  grupos.className = "cm-fila";
  for (const g of GRUPOS_ANIMACION)
    grupos.appendChild(
      boton(`${g} (${ANIMACIONES.filter((a) => a.grupo === g).length})`, g === grupo, () => {
        grupo = g;
        pintar();
      }),
    );
  const fila = document.createElement("div");
  fila.className = "cm-fila";
  for (const a of ANIMACIONES.filter((x) => x.grupo === grupo)) fila.appendChild(boton(a.nombre, a.id === anim.id, () => ponerAnimacion(a)));
  abajo.append(grupos, fila);
  centrar(grupos);
  centrar(fila);
  pintarPanel();
  rotulo.textContent = ultimoRotulo = anim.ahora?.(tiempo()) ?? "";
  history.replaceState(null, "", `?personas=${encodeURIComponent(p.nombre)}&anim=${encodeURIComponent(anim.id)}${ropa.id !== "propia" ? `&ropa=${ropa.id}` : ""}${conModelo ? "" : "&sin-modelo"}`);
}

function abrir(que: "ropa" | "ficha"): void {
  abierto = abierto === que ? null : que;
  pintar();
}

function pintarPanel(): void {
  panel.poner(abierto !== null);
  panel.el.innerHTML = "";
  if (!abierto) return;
  const chips = document.createElement("div");
  chips.className = "cm-chips";
  const h = document.createElement("h3");
  if (abierto === "ropa") {
    h.textContent = "Su ropa o un uniforme de trabajo (fichas PER-001)";
    for (const r of ROPAS)
      chips.appendChild(
        boton(r.nombre, r.id === ropa.id, () => {
          ropa = r;
          abierto = null;
          fig?.wear(r.outfit);
          pintar();
        }),
      );
  } else {
    const p = PERSONAS_CATALOGO[idx]!;
    h.textContent = p.rotulo;
    if (p.bestia)
      chips.innerHTML =
        `<div>Nombre en el catálogo: <b>${p.nombre}</b>. Altura: ${p.altura.toLocaleString("es")} m.</div>` +
        `<div>Modelo: public/modelos/${p.bestia.modelo}.glb<span class="cm-e">Blender</span></div>` +
        `<div style="opacity:.75;margin-top:6px">Es la misma bestia que sale en su santuario (adapters/three/wendigo.ts), con su altura de jefe final. Si cambia allí, cambia aquí.</div>`;
    else chips.innerHTML =
      `<div>Nombre en el juego: <b>${p.nombre}</b>. Altura: ${p.altura.toLocaleString("es")} m.</div>` +
      `<div>Modelo: ${p.modelo ? `public/modelos/personas/${p.modelo}.glb<span class="cm-e">Blender</span>` : `aún sin modelo<span class="cm-e supuesto">esculpida</span>`}</div>` +
      `<div>Ahora: <b>${anim.nombre}</b> (${anim.grupo})${anim.nota ? `. ${anim.nota}` : ""}.</div>` +
      `<div style="opacity:.75">Las máquinas, la barra, los utensilios y el agua no salen aquí: solo el cuerpo.</div>` +
      `<div style="opacity:.75;margin-top:6px">Todo sale de los datos del juego: la figura (personFigure), sus animaciones, el catálogo de animaciones del santuario 1, los pasos de los retos, las posturas del ring y los uniformes. Si cambian allí, cambian aquí.</div>`;
  }
  panel.el.append(h, chips);
}

// ── Girar con el dedo, acercar con el pellizco o la rueda (reglas.md §5.7, como la galería de animales) ──
mapGestures(renderer.domElement, {
  rotate: (dx, dy) => {
    quieto = performance.now();
    orb.th -= dx * 0.008;
    orb.ph = Math.min(1.55, Math.max(0.15, orb.ph - dy * 0.006));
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

const reloj = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, reloj.getDelta());
  const t = tiempo();
  if (fig) {
    anim.paso?.(fig, t);
    fig.update(dt, anim.k ?? 3);
    const l = anim.lugar?.(t) ?? { x: 0, y: 0, z: 0, rumbo: 0 };
    sitio.position.set(l.x, l.y, l.z);
    sitio.rotation.y = l.rumbo;
    vigilarCarga();
  } else if (bestia) {
    bestia.frame(dt);
    vigilarCarga();
  }
  // La cámara sigue a la persona (los comportamientos que se desplazan) y gira sola si no se toca.
  if (marco.gira && performance.now() - quieto > 4000 && pausa === null && (bestia || !anim.lugar)) orb.th += 0.002;
  mira.x += (sitio.position.x - mira.x) * 0.08;
  mira.z += (sitio.position.z - mira.z) * 0.08;
  mira.y += (sitio.position.y + miraY - mira.y) * 0.08;
  const r = bestia ? "" : (anim.ahora?.(t) ?? "");
  if (r !== ultimoRotulo) rotulo.textContent = ultimoRotulo = r;
  ponCamara();
  if (!espera) renderer.render(scene, camera);
});
ponerPersona();

// Para revisar en vivo (Playwright): elegir persona, animación, ropa, ángulo y congelar el tiempo.
(window as unknown as { codeshipPersonas: unknown }).codeshipPersonas = {
  personas: PERSONAS_CATALOGO.map((p) => p.nombre),
  animaciones: ANIMACIONES.map((a) => a.id),
  ropas: ROPAS.map((r) => r.id),
  ver(nombre: string, animId?: string, ropaId?: string, t?: number): void {
    idx = Math.max(0, PERSONAS_CATALOGO.findIndex((p) => p.nombre === nombre));
    if (animId && animacion(animId)) {
      anim = animacion(animId)!;
      grupo = anim.grupo;
    }
    if (ropaId) ropa = ROPAS.find((r) => r.id === ropaId) ?? ropa;
    pausa = t ?? null;
    ponerPersona();
  },
  tiempo(t: number | null): void {
    pausa = t;
  },
  camara(th: number, ph: number, r: number): void {
    Object.assign(orb, { th, ph, r });
    quieto = performance.now() + 1e9;
  },
  estado: () => estadoFigura(),
  /** Si la persona que se ve lleva ya su modelo de Blender. */
  conModelo: (): boolean => !!fig?.conModelo || !!bestia?.vestido,
};
