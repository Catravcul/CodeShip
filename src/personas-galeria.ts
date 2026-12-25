import * as THREE from "three";
import { carruselGaleria } from "./ui/carrusel-galeria";
import { mapGestures } from "./ui/map-gestures";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { ANIMACIONES, GRUPOS_ANIMACION, PERSONAS_CATALOGO, ROPAS, animacion, type AnimacionCatalogo } from "./adapters/three/personas-animaciones";

/**
 * EL CATÁLOGO DE HUMANOS (Berón 2026-12-23: «puedes agregar otro catálogo de humanos como el que tenemos de animales, así
 * además comprobamos animaciones, comportamientos, etc»). Una escena de desarrollo, como la galería de animales
 * (morfologia-galeria.ts), que se abre con `?personas` desde la portada (o `?personas=<nombre>&anim=<id>&ropa=<id>`).
 * Enseña a una persona a la vez con la misma figura que el juego (`personFigure`: su modelo de Blender en cuanto carga;
 * mientras, o sin modelo, la figura esculpida), con todas las animaciones y comportamientos del juego y cada uniforme
 * (lo que lista adapters/three/personas-animaciones.ts). Se gira con el dedo y se acerca con el pellizco o la rueda.
 */
const q = new URLSearchParams(location.search);
let idx = Math.max(0, PERSONAS_CATALOGO.findIndex((p) => p.nombre.toLowerCase() === (q.get("personas") ?? "").toLowerCase()));
let anim: AnimacionCatalogo = animacion(q.get("anim") ?? "") ?? animacion("conducta:pasear")!;
let grupo = anim.grupo;
let ropa = ROPAS.find((r) => r.id === q.get("ropa")) ?? ROPAS[0]!;
let conModelo = !q.has("sin-modelo");
let pausa: number | null = q.has("t") ? Number(q.get("t")) : null;

document.body.innerHTML = "";
document.body.style.cssText = "margin:0;overflow:hidden;background:#0e141b;font-family:system-ui,sans-serif;color:#eef2f5;touch-action:none";
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a2430);
scene.add(new THREE.HemisphereLight(0xdfefff, 0x3a3428, 1.6));
const sol = new THREE.DirectionalLight(0xffffff, 2.2);
sol.position.set(3, 7, 5);
sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 });
scene.add(sol, sol.target);
const suelo = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: 0x3a4a3a, roughness: 1 }));
suelo.rotation.x = -Math.PI / 2;
suelo.receiveShadow = true;
scene.add(suelo);
const rejilla = new THREE.GridHelper(18, 18, 0x5a6a5a, 0x4a5a4a);
rejilla.position.y = 0.002;
scene.add(rejilla);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.01, 200);
const orb = { th: 0.5, ph: 1.3, r: innerWidth < innerHeight ? 6 : 4.2 };
const mira = new THREE.Vector3(0, 0.95, 0);
const ponCamara = (): void => {
  camera.position.set(mira.x + orb.r * Math.sin(orb.ph) * Math.sin(orb.th), mira.y + orb.r * Math.cos(orb.ph), mira.z + orb.r * Math.sin(orb.ph) * Math.cos(orb.th));
  camera.lookAt(mira);
};

// ── La interfaz (la de la galería de animales) ──
const css = document.createElement("style");
css.textContent = `
.pg-top{position:fixed;top:0;left:0;right:0;padding:10px 12px 0;display:flex;gap:8px;align-items:flex-start;pointer-events:none}
.pg-top>*{pointer-events:auto}
.pg-b{min-width:44px;min-height:44px;border-radius:12px;border:1px solid #ffffff30;background:#16202bd0;color:#eef2f5;font-size:16px}
.pg-b.on{background:#e8a33a;color:#1a1a1a;border-color:#e8a33a}
a.pg-b{display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:20px}
.pg-t{flex:1;text-align:center;line-height:1.25}
.pg-t b{font-size:18px}.pg-t small{display:block;opacity:.75;font-size:12px}
.pg-modo{position:fixed;left:8px;right:8px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;pointer-events:none}
.pg-modo>*{pointer-events:auto;padding:0 12px}
.pg-rot{position:fixed;left:12px;right:12px;text-align:center;pointer-events:none}
.pg-rot span{display:inline-block;background:#0e141bcc;border-radius:10px;padding:6px 10px;font-size:14px;line-height:1.3;max-width:520px}
.pg-rot span:empty{display:none}
.pg-g{position:fixed;left:0;right:0;bottom:calc(var(--carrusel-alto, 0px) + 8px);display:flex;flex-direction:column;gap:6px;padding:0 8px}
.pg-fila{display:flex;gap:6px;overflow-x:auto;width:100%;padding-bottom:2px;scrollbar-width:none}
.pg-fila .pg-b{flex:0 0 auto;padding:0 12px;max-width:220px;white-space:normal;line-height:1.1}
.pg-fila.grupos .pg-b{font-size:13px;min-height:36px;background:#24303ccc}
.pg-fila.grupos .pg-b.on{background:#3a6a8a;color:#fff;border-color:#3a6a8a}
.pg-p{position:fixed;left:8px;right:8px;bottom:calc(var(--carrusel-alto, 0px) + 8px);overflow:auto;background:#0e141bf2;border-radius:12px;padding:10px 12px;display:none;z-index:5;font-size:14px;line-height:1.4}
.pg-p.on{display:block}
.pg-p h4{margin:10px 0 6px;font-size:13px;opacity:.8;font-weight:600}
.pg-chips{display:flex;flex-wrap:wrap;gap:6px}
.pg-chips .pg-b{padding:0 12px;font-size:15px}
.pg-chips .pg-b small{display:block;font-size:11px;opacity:.75}
.pg-e{font-size:11px;padding:1px 6px;border-radius:8px;margin-left:4px;background:#2f7a4a}
.pg-e.no{background:#7a5a2f}
`;
document.head.appendChild(css);
const top = document.createElement("div");
top.className = "pg-top";
const boton = (texto: string, on: boolean, fn: () => void, extra = ""): HTMLButtonElement => {
  const b = Object.assign(document.createElement("button"), { className: `pg-b${on ? " on" : ""}${extra}`, textContent: texto });
  b.onclick = fn;
  return b;
};
const inicio = Object.assign(document.createElement("a"), { className: "pg-b", textContent: "⌂", href: location.pathname, ariaLabel: "Volver a la portada" });
const titulo = document.createElement("div");
titulo.className = "pg-t";
const prev = boton("◀", false, () => elegir((idx + PERSONAS_CATALOGO.length - 1) % PERSONAS_CATALOGO.length));
prev.ariaLabel = "Persona anterior";
const next = boton("▶", false, () => elegir((idx + 1) % PERSONAS_CATALOGO.length));
next.ariaLabel = "Persona siguiente";
top.append(inicio, prev, titulo, next);
const modo = document.createElement("div");
modo.className = "pg-modo";
const rotulo = document.createElement("div");
rotulo.className = "pg-rot";
rotulo.innerHTML = "<span></span>";
const abajo = document.createElement("div");
abajo.className = "pg-g";
const panel = document.createElement("div");
panel.className = "pg-p";
document.body.append(top, modo, rotulo, abajo, panel);
let abierto: "personas" | "ropa" | "ficha" | null = null;
// Al pie, todas las personas por su nombre: un toque y se pasa a ella (carrusel-galeria.ts, común a las galerías).
const carrusel = carruselGaleria(PERSONAS_CATALOGO.map((p) => p.rotulo), idx, (i) => elegir(i));

// ── La persona ──
const sitio = new THREE.Group();
scene.add(sitio);
let fig: CubeFigure | null = null;
let t0 = performance.now();
let ultimoRotulo = "";
/** Si la figura llevaba ya su modelo la última vez que se pintó el título. */
let teniaModelo = false;

function ponerPersona(): void {
  if (fig) sitio.remove(fig.root);
  const p = PERSONAS_CATALOGO[idx]!;
  carrusel.marcar(idx);
  fig = personFigure(p.nombre, conModelo);
  fig.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.castShadow = true;
  });
  sitio.add(fig.root);
  teniaModelo = false;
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
  const estado = !conModelo ? "figura esculpida" : p.modelo ? (fig?.conModelo ? "modelo de Blender" : "cargando su modelo…") : "sin modelo aún: figura esculpida";
  titulo.innerHTML = `<b>${p.rotulo}</b><small>${p.altura.toLocaleString("es", { maximumFractionDigits: 2 })} m · ${estado}${ropa.id === "propia" ? "" : ` · ${ropa.nombre}`} · ${idx + 1}/${PERSONAS_CATALOGO.length}</small>`;
  modo.innerHTML = "";
  modo.append(
    boton("Personas", abierto === "personas", () => abrir("personas")),
    boton("Ropa", abierto === "ropa", () => abrir("ropa")),
    boton(conModelo ? "Modelo" : "Esculpida", !conModelo, () => {
      conModelo = !conModelo;
      ponerPersona();
    }),
    boton("Ficha", abierto === "ficha", () => abrir("ficha")),
  );
  // Abajo: los grupos y las animaciones del grupo, en filas que se deslizan.
  abajo.innerHTML = "";
  const grupos = document.createElement("div");
  grupos.className = "pg-fila grupos";
  for (const g of GRUPOS_ANIMACION)
    grupos.appendChild(
      boton(`${g} (${ANIMACIONES.filter((a) => a.grupo === g).length})`, g === grupo, () => {
        grupo = g;
        pintar();
      }),
    );
  const fila = document.createElement("div");
  fila.className = "pg-fila";
  for (const a of ANIMACIONES.filter((x) => x.grupo === grupo)) fila.appendChild(boton(a.nombre, a.id === anim.id, () => ponerAnimacion(a)));
  abajo.append(grupos, fila);
  grupos.querySelector<HTMLElement>(".on")?.scrollIntoView({ inline: "center", block: "nearest" });
  fila.querySelector<HTMLElement>(".on")?.scrollIntoView({ inline: "center", block: "nearest" });
  pintarPanel();
  const y = Math.round(top.getBoundingClientRect().bottom) + 6;
  modo.style.top = `${y}px`;
  const y2 = Math.round(modo.getBoundingClientRect().bottom) + 8;
  rotulo.style.top = `${y2}px`;
  panel.style.top = `${y2}px`;
  rotulo.firstElementChild!.textContent = ultimoRotulo = anim.ahora?.(tiempo()) ?? "";
  history.replaceState(null, "", `?personas=${encodeURIComponent(p.nombre)}&anim=${encodeURIComponent(anim.id)}${ropa.id !== "propia" ? `&ropa=${ropa.id}` : ""}${conModelo ? "" : "&sin-modelo"}`);
}

function abrir(que: "personas" | "ropa" | "ficha"): void {
  abierto = abierto === que ? null : que;
  pintar();
}

function pintarPanel(): void {
  panel.classList.toggle("on", abierto !== null);
  panel.innerHTML = "";
  if (!abierto) return;
  const chips = document.createElement("div");
  chips.className = "pg-chips";
  const h = document.createElement("h4");
  if (abierto === "personas") {
    h.textContent = `Personas (${PERSONAS_CATALOGO.length}): las del santuario 1 y Doménica`;
    PERSONAS_CATALOGO.forEach((p, i) => {
      const b = boton("", i === idx, () => {
        abierto = null;
        elegir(i);
      });
      b.innerHTML = `${p.rotulo}<small>${p.modelo ? "modelo de Blender" : "figura esculpida"}</small>`;
      chips.appendChild(b);
    });
  } else if (abierto === "ropa") {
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
    chips.innerHTML =
      `<div>Nombre en el juego: <b>${p.nombre}</b>. Altura: ${p.altura.toLocaleString("es")} m.</div>` +
      `<div>Modelo: ${p.modelo ? `public/modelos/personas/${p.modelo}.glb<span class="pg-e">Blender</span>` : `aún sin modelo<span class="pg-e no">esculpida</span>`}</div>` +
      `<div>Ahora: <b>${anim.nombre}</b> (${anim.grupo})${anim.nota ? `. ${anim.nota}` : ""}.</div>` +
      `<div style="opacity:.75">Las máquinas, la barra, los utensilios y el agua no salen aquí: solo el cuerpo.</div>` +
      `<div style="opacity:.75;margin-top:6px">Todo sale de los datos del juego: la figura (personFigure), sus animaciones, el catálogo de animaciones del santuario 1, los pasos de los retos, las posturas del ring y los uniformes. Si cambian allí, cambian aquí.</div>`;
  }
  panel.append(h, chips);
}

// ── Girar con el dedo, acercar con el pellizco o la rueda (reglas.md §5.7, como la galería de animales) ──
let quieto = 0;
mapGestures(renderer.domElement, {
  rotate: (dx, dy) => {
    quieto = performance.now();
    orb.th -= dx * 0.008;
    orb.ph = Math.min(1.55, Math.max(0.15, orb.ph - dy * 0.006));
  },
  zoom: (f) => {
    quieto = performance.now();
    orb.r = Math.min(30, Math.max(1, orb.r / f));
  },
  tap: () => {},
});
renderer.domElement.addEventListener("wheel", (e) => {
  orb.r = Math.min(30, Math.max(1, orb.r * (1 + Math.sign(e.deltaY) * 0.1)));
});
addEventListener("resize", () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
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
    if (fig.conModelo !== teniaModelo) {
      teniaModelo = fig.conModelo;
      pintar();
    }
  }
  // La cámara sigue a la persona (los comportamientos que se desplazan) y gira sola si no se toca.
  if (performance.now() - quieto > 4000 && pausa === null && !anim.lugar) orb.th += 0.002;
  mira.x += (sitio.position.x - mira.x) * 0.08;
  mira.z += (sitio.position.z - mira.z) * 0.08;
  mira.y += (sitio.position.y + 0.95 - mira.y) * 0.08;
  const r = anim.ahora?.(t) ?? "";
  if (r !== ultimoRotulo) rotulo.firstElementChild!.textContent = ultimoRotulo = r;
  ponCamara();
  renderer.render(scene, camera);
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
  /** Si la persona que se ve lleva ya su modelo de Blender. */
  conModelo: (): boolean => !!fig?.conModelo,
};
