import * as THREE from "three";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { MORFOLOGIAS, PENDIENTES } from "@modules/fauna/data/morfologia";
import { GESTO_NOMBRE, type GestoId, type Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { estatura, insectoHumano } from "@modules/fauna/data/morfologia/insecto-humano";
import { TAREA, TAREAS, poseTarea, type TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";

/**
 * LA GALERÍA DE MORFOLOGÍA (docs/design/morfologia.md): una escena de desarrollo, fuera de los santuarios, que se abre
 * con `?morfologia` (o `?morfologia=<id>&gesto=<gesto>`). Enseña una especie de la librería a la vez, a un tamaño que
 * se ve entero, con sus gestos, su ficha de medidas con fuente (real o supuesto) y sus articulaciones. Se gira con el
 * dedo y se acerca con el pellizco. Cada insecto tiene su botón «Insecto-humano» (T10): el mismo insecto erguido sobre
 * dos piernas y con cuatro brazos con mano, con sus tareas y sus clases de yoga (`?morfologia=<id>&humano&tarea=<id>`).
 */
const q = new URLSearchParams(location.search);
const ORDEN = [...MORFOLOGIAS].sort((a, b) => a.santuario - b.santuario || a.nombre.localeCompare(b.nombre, "es"));
let idx = Math.max(0, ORDEN.findIndex((m) => m.id === q.get("morfologia")));
let gesto: GestoId = (q.get("gesto") as GestoId) || "andar";
let huesos = q.has("huesos");
let humano = q.has("humano");
let tarea: TareaId = (q.get("tarea") as TareaId) || "tadasana";
const HUMANOS = new Map<string, Morfologia>();
const humanoDe = (m: Morfologia): Morfologia => {
  let h = HUMANOS.get(m.id);
  if (!h) HUMANOS.set(m.id, (h = insectoHumano(m)));
  return h;
};
/** La especie que se ve: el insecto o su insecto-humano. */
const actual = (): Morfologia => {
  const m = ORDEN[idx]!;
  return humano && m.plan === "insecto" ? humanoDe(m) : m;
};
let alto = 0;

document.body.innerHTML = "";
document.body.style.cssText = "margin:0;overflow:hidden;background:#0e141b;font-family:system-ui,sans-serif;color:#eef2f5;touch-action:none";
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a2430);
scene.add(new THREE.HemisphereLight(0xdfefff, 0x3a3428, 1.6));
const sol = new THREE.DirectionalLight(0xffffff, 2.2);
sol.position.set(3, 6, 4);
sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
scene.add(sol);
const suelo = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshStandardMaterial({ color: 0x3a4a3a, roughness: 1 }));
suelo.rotation.x = -Math.PI / 2;
suelo.receiveShadow = true;
scene.add(suelo);
const rejilla = new THREE.GridHelper(8, 16, 0x5a6a5a, 0x4a5a4a);
rejilla.position.y = 0.002;
scene.add(rejilla);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.01, 100);
const orb = { th: 0.9, ph: 1.15, r: innerWidth < innerHeight ? 7 : 4.5 };
const mira = new THREE.Vector3(0, 0.45, 0);
const ponCamara = (): void => {
  camera.position.set(mira.x + orb.r * Math.sin(orb.ph) * Math.sin(orb.th), mira.y + orb.r * Math.cos(orb.ph), mira.z + orb.r * Math.sin(orb.ph) * Math.cos(orb.th));
  camera.lookAt(mira);
};

// ── La interfaz ──
const css = document.createElement("style");
css.textContent = `
.mg-top{position:fixed;top:0;left:0;right:0;padding:10px 12px 0;display:flex;gap:8px;align-items:flex-start;pointer-events:none}
.mg-top>*{pointer-events:auto}
.mg-b{min-width:44px;min-height:44px;border-radius:12px;border:1px solid #ffffff30;background:#ffffff18;color:#eef2f5;font-size:16px}
.mg-b.on{background:#e8a33a;color:#1a1a1a;border-color:#e8a33a}
.mg-t{flex:1;text-align:center;line-height:1.25}
.mg-t b{font-size:18px}.mg-t i{opacity:.8;font-size:14px}.mg-t small{display:block;opacity:.75;font-size:12px}
.mg-g{position:fixed;left:0;right:0;bottom:12px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:0 8px}
.mg-g .mg-b{padding:0 12px}
.mg-g .mg-fila{display:flex;gap:6px;overflow-x:auto;width:100%;padding-bottom:2px;scrollbar-width:none}
.mg-g .mg-fila .mg-b{flex:0 0 auto}
.mg-g .mg-yoga{background:#3a6a8a40}
.mg-g .mg-b.on{background:#e8a33a;color:#1a1a1a}
.mg-f{position:fixed;top:78px;left:8px;right:8px;max-height:52vh;overflow:auto;background:#0e141be8;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.35;display:none}
.mg-f.on{display:block}
.mg-f li{margin:4px 0}.mg-e{font-size:11px;padding:1px 6px;border-radius:8px;margin-right:4px}
.mg-e.real{background:#2f7a4a}.mg-e.supuesto{background:#7a5a2f}
`;
document.head.appendChild(css);
const top = document.createElement("div");
top.className = "mg-top";
const prev = Object.assign(document.createElement("button"), { className: "mg-b", textContent: "◀", ariaLabel: "Anterior" });
const next = Object.assign(document.createElement("button"), { className: "mg-b", textContent: "▶", ariaLabel: "Siguiente" });
const titulo = document.createElement("div");
titulo.className = "mg-t";
top.append(prev, titulo, next);
const gestos = document.createElement("div");
gestos.className = "mg-g";
const ficha = document.createElement("div");
ficha.className = "mg-f";
document.body.append(top, gestos, ficha);

let fig: FiguraMorfologica | null = null;
const largo = (m: Morfologia): string => (m.largo.valor < 0.1 ? `${(m.largo.valor * 1000).toFixed(1).replace(".0", "")} mm` : `${m.largo.valor.toLocaleString("es")} m`);
const PLAN: Record<Morfologia["plan"], string> = { insecto: "insecto", cetaceo: "cetáceo", pinnipedo: "pinnípedo", cuadrupedo: "cuadrúpedo", ave: "ave", "insecto-humano": "insecto-humano", cefalopodo: "cefalópodo" };
const boton = (texto: string, on: boolean, fn: () => void, extra = ""): HTMLButtonElement => {
  const b = Object.assign(document.createElement("button"), { className: `mg-b${on ? " on" : ""}${extra}`, textContent: texto });
  b.onclick = fn;
  return b;
};

function mostrar(): void {
  const base = ORDEN[idx]!;
  if (base.plan !== "insecto") humano = false;
  const m = actual();
  fig?.dispose();
  // Del tamaño que se ve entero: el cuerpo, 2 m (las alas de la mariposa y la aleta de la orca, por encima).
  fig = new FiguraMorfologica(m, { escala: 2 / m.largo.valor });
  fig.root.position.set(0, 0, 0);
  scene.add(fig.root);
  fig.verArticulaciones(huesos);
  alto = humano ? estatura(m) * 2 : 0;
  // De pie y con los brazos arriba, el insecto-humano es más alto: la cámara se aleja.
  orb.r = Math.max(orb.r, humano ? alto * 3.4 : 0);
  if (!m.movimiento.gestos.includes(gesto)) gesto = m.movimiento.gestos[0]!;
  const reales = m.medidas.filter((x) => x.fuente.etiqueta === "real").length;
  const que = humano ? ` · ${TAREA(tarea).nombre}` : "";
  titulo.innerHTML = `<b>${m.nombre}</b> <i>${m.latin}</i><small>Santuario ${m.santuario} · ${m.donde} · ${PLAN[m.plan]} · ${largo(m)} · ${fig.piezas} bloques${que} · ${idx + 1}/${ORDEN.length}</small>`;
  gestos.innerHTML = "";
  if (humano) {
    // Las tareas en una fila que se desliza: primero la clase de yoga, luego las de tarea.
    const fila = document.createElement("div");
    fila.className = "mg-fila";
    for (const x of TAREAS)
      fila.appendChild(
        boton(x.corto, x.id === tarea, () => {
          tarea = x.id;
          reloj.start();
          mostrar();
        }, x.categoria === "yoga" ? " mg-yoga" : ""),
      );
    gestos.appendChild(fila);
    fila.querySelector<HTMLElement>(".on")?.scrollIntoView({ inline: "center", block: "nearest" });
  } else
    for (const g of m.movimiento.gestos)
      gestos.appendChild(
        boton(GESTO_NOMBRE[g], g === gesto, () => {
          gesto = g;
          mostrar();
        }),
      );
  if (base.plan === "insecto")
    gestos.appendChild(
      boton(humano ? "Insecto" : "Insecto-humano", humano, () => {
        humano = !humano;
        reloj.start();
        mostrar();
      }),
    );
  gestos.appendChild(
    boton("Huesos", huesos, () => {
      huesos = !huesos;
      mostrar();
    }),
  );
  const fb = boton("Ficha", ficha.classList.contains("on"), () => {
    ficha.classList.toggle("on");
    fb.classList.toggle("on");
  });
  gestos.appendChild(fb);
  const li = (et: string, que: string, txt: string): string => `<li><span class="mg-e ${et}">${et}</span><b>${que}</b> — ${txt}</li>`;
  const t = TAREA(tarea);
  ficha.innerHTML =
    (humano ? `<div><b>${t.nombre}</b>: ${t.hace}.</div><ul style="padding-left:16px">${li(t.fuente.etiqueta, t.corto, t.fuente.texto)}</ul>` : "") +
    `<div>${reales} de ${m.medidas.length} medidas reales. Marcha: ${m.movimiento.marcha.valor}. Come: ${m.movimiento.come.valor}.</div><ul style="padding-left:16px">` +
    li(m.largo.fuente.etiqueta, `Largo ${largo(m)}`, m.largo.fuente.texto) +
    m.medidas.map((x) => li(x.fuente.etiqueta, x.que, x.fuente.texto)).join("") +
    (m.movimiento.aleteoHz ? li(m.movimiento.aleteoHz.fuente.etiqueta, `${m.movimiento.aleteoHz.valor} aleteos/s`, m.movimiento.aleteoHz.fuente.texto) : "") +
    `</ul><div style="opacity:.7">Pendientes en la librería: ${PENDIENTES.map((p) => p.nombre).join(", ")}.</div>`;
  history.replaceState(null, "", `?morfologia=${base.id}&${humano ? `humano&tarea=${tarea}` : `gesto=${gesto}`}${huesos ? "&huesos" : ""}`);
}
prev.onclick = (): void => {
  idx = (idx + ORDEN.length - 1) % ORDEN.length;
  mostrar();
};
next.onclick = (): void => {
  idx = (idx + 1) % ORDEN.length;
  mostrar();
};

// ── Girar con el dedo, acercar con el pellizco o la rueda ──
const dedos = new Map<number, { x: number; y: number }>();
let quieto = 0;
renderer.domElement.addEventListener("pointerdown", (e) => {
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener("pointermove", (e) => {
  const p = dedos.get(e.pointerId);
  if (!p) return;
  quieto = performance.now();
  if (dedos.size === 2) {
    const [a, b] = [...dedos.values()];
    const d0 = Math.hypot(a!.x - b!.x, a!.y - b!.y);
    p.x = e.clientX;
    p.y = e.clientY;
    const d1 = Math.hypot(a!.x - b!.x, a!.y - b!.y);
    orb.r = Math.min(12, Math.max(1.2, orb.r * (d0 / Math.max(1, d1))));
    return;
  }
  orb.th -= (e.clientX - p.x) * 0.008;
  orb.ph = Math.min(1.55, Math.max(0.15, orb.ph - (e.clientY - p.y) * 0.006));
  p.x = e.clientX;
  p.y = e.clientY;
});
const suelta = (e: PointerEvent): void => void dedos.delete(e.pointerId);
renderer.domElement.addEventListener("pointerup", suelta);
renderer.domElement.addEventListener("pointercancel", suelta);
renderer.domElement.addEventListener("wheel", (e) => {
  orb.r = Math.min(12, Math.max(1.2, orb.r * (1 + Math.sign(e.deltaY) * 0.1)));
});
addEventListener("resize", () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

const reloj = new THREE.Clock();
let pausa: number | null = q.has("t") ? Number(q.get("t")) : null;
renderer.setAnimationLoop(() => {
  const t = pausa ?? reloj.getElapsedTime();
  if (performance.now() - quieto > 4000 && pausa === null) orb.th += 0.002;
  if (fig && humano) fig.aplicar(poseTarea(fig.m, tarea, t));
  else fig?.animar(gesto, t);
  mira.y += ((humano ? alto * 0.5 : 0.45) + (fig?.altura ?? 0) - mira.y) * (pausa === null ? 0.08 : 1);
  ponCamara();
  renderer.render(scene, camera);
});
mostrar();

// Para revisar en vivo (Playwright): elegir especie, gesto, ángulo y congelar el tiempo.
(window as unknown as { codeshipMorfologia: unknown }).codeshipMorfologia = {
  ids: ORDEN.map((m) => m.id),
  ver(id: string, g?: GestoId, t?: number): void {
    idx = Math.max(0, ORDEN.findIndex((m) => m.id === id));
    if (g) gesto = g;
    pausa = t ?? null;
    mostrar();
  },
  camara(th: number, ph: number, r: number): void {
    Object.assign(orb, { th, ph, r });
    quieto = performance.now() + 1e9;
  },
  /** El insecto-humano de la especie que se ve (o el de `id`), con una tarea y el tiempo congelado si se da. */
  humano(si: boolean, id?: string, tareaId?: TareaId, t?: number): void {
    if (id) idx = Math.max(0, ORDEN.findIndex((m) => m.id === id));
    humano = si;
    if (tareaId) tarea = tareaId;
    pausa = t ?? null;
    mostrar();
  },
  huesos(si: boolean): void {
    huesos = si;
    mostrar();
  },
};
