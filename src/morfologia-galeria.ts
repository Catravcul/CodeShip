import * as THREE from "three";
import { carruselGaleria } from "./ui/carrusel-galeria";
import { mapGestures } from "./ui/map-gestures";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { EscenaConducta } from "./adapters/three/morfologia-escena";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { ESCULTURAS_GALERIA } from "@modules/fauna/data/morfologia/esculturas-tiburones";
import { poseDeinoterio, posePangolin } from "@modules/fauna/data/morfologia/esculturas-sabana";
import { MORFOLOGIAS, PENDIENTES } from "@modules/fauna/data/morfologia";
import { GESTO_NOMBRE, type GestoId, type Morfologia, type Plan } from "@modules/fauna/data/morfologia/tipos";
import { CATEGORIA, CATEGORIAS, FORMAS_MINIMAS, type Categoria, type Conducta } from "@modules/fauna/data/morfologia/conductas";
import { conductaDe, conductasDe, enCategoria } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { estatura, insectoHumano } from "@modules/fauna/data/morfologia/insecto-humano";
import { FORMA_HUMANA_S2 } from "@modules/fauna/data/morfologia/criatura-humana";
import { DEINOTERIO, PALOMA_BRAVIA, PANGOLIN, PEZ_BORRON } from "@modules/fauna/data/morfologia/guardianes";
import { TAREA, TAREAS, poseTarea, type TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import { humanoEnForma } from "@modules/fauna/data/morfologia/humano-en-forma";
import { rasgosDe } from "./adapters/three/forma-figura";

/**
 * LA GALERÍA DE MORFOLOGÍA (docs/design/morfologia.md): una escena de desarrollo, fuera de los santuarios, que se abre
 * con `?morfologia` (o `?morfologia=<id>&gesto=<gesto>`). Enseña una especie de la librería a la vez, a un tamaño que
 * se ve entero, con sus gestos, su ficha de medidas con fuente (real o supuesto) y sus articulaciones. Se gira con el
 * dedo y se acerca con el pellizco. Cada insecto tiene su botón «Insecto-humano» (T10): el mismo insecto erguido sobre
 * dos piernas y con cuatro brazos con mano, con sus tareas y sus clases de yoga (`?morfologia=<id>&humano&tarea=<id>`).
 * T85 (D109): «Persona» enseña la forma de esa especie que toma una persona (`&persona=Doménica`, o cualquier nombre):
 * su cara, su pelo, su piel, su ropa y sus dedos en la postura y con las extremidades de la especie (humano-en-forma.ts).
 */
/*
 * CONDUCTAS (T18): «Conductas» enseña las de la especie (`conductas*.ts`): una escena con todo su reparto (madre y
 * crías, pareja, grupo, presa, nido, planta…) a escala real entre sí; `?morfologia=oso-polar&conducta=parto`. Los
 * FILTROS (santuario, plan corporal, categoría de conducta: `&s=1&plan=cuadrupedo&cat=crianza`) eligen qué especies
 * recorren ◀ ▶ y qué conductas salen.
 */
const q = new URLSearchParams(location.search);
// T128: and the second parts' emblems (guardianes.ts), with their human form.
const TODAS = [...MORFOLOGIAS, PALOMA_BRAVIA, PEZ_BORRON, DEINOTERIO, PANGOLIN].sort((a, b) => a.santuario - b.santuario || a.nombre.localeCompare(b.nombre, "es"));
const filtro: { s: 0 | 1 | 2 | 3; plan: Plan | ""; cat: Categoria | "" } = {
  s: q.get("s") === "1" ? 1 : q.get("s") === "2" ? 2 : q.get("s") === "3" ? 3 : 0,
  plan: (q.get("plan") as Plan) || "",
  cat: (q.get("cat") as Categoria) || "",
};
const pasa = (m: Morfologia): boolean => (!filtro.s || m.santuario === filtro.s) && (!filtro.plan || m.plan === filtro.plan) && (!filtro.cat || conductasDe(m.id).some((c) => enCategoria(c, filtro.cat as Categoria)));
let ORDEN = TODAS.filter(pasa);
if (!ORDEN.length) ORDEN = TODAS;
let idx = Math.max(0, ORDEN.findIndex((m) => m.id === q.get("morfologia")));
if (q.get("morfologia") && ORDEN[idx]?.id !== q.get("morfologia")) {
  // La especie pedida no pasa los filtros: se quitan.
  Object.assign(filtro, { s: 0, plan: "", cat: "" });
  ORDEN = TODAS;
  idx = Math.max(0, ORDEN.findIndex((m) => m.id === q.get("morfologia")));
}
/** Conducta que se ve (modo conductas) o null (modo gestos). */
let conductaId: string | null = q.get("conducta");
let escena: EscenaConducta | null = null;
let momento = "";
let gesto: GestoId = (q.get("gesto") as GestoId) || "andar";
let huesos = q.has("huesos");
let humano = q.has("humano");
let tarea: TareaId = (q.get("tarea") as TareaId) || "tadasana";
/** T85: la persona transformada en la especie que se ve (null: la especie tal cual). */
let persona: string | null = q.get("persona");
const HUMANOS = new Map<string, Morfologia>();
/** T64: los insectos y los maestros del santuario 2 (criatura-humana.ts) tienen forma humana. */
const conHumana = (m: Morfologia): boolean => m.plan === "insecto" || !!FORMA_HUMANA_S2[m.id];
const humanoDe = (m: Morfologia): Morfologia => {
  if (FORMA_HUMANA_S2[m.id]) return FORMA_HUMANA_S2[m.id]!;
  let h = HUMANOS.get(m.id);
  if (!h) HUMANOS.set(m.id, (h = insectoHumano(m)));
  return h;
};
/** La especie que se ve: el insecto o su insecto-humano. */
const actual = (): Morfologia => {
  const m = ORDEN[idx]!;
  if (humano && conHumana(m)) return humanoDe(m);
  return persona ? humanoEnForma(m, rasgosDe(persona)) : m;
};
let alto = 0;
/** La altura del centro de la figura en reposo (T20: los pingüinos, erguidos, se cortaban por arriba). */
let centroY = 0.45;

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
scene.add(sol, sol.target);
const suelo = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshStandardMaterial({ color: 0x3a4a3a, roughness: 1 }));
suelo.rotation.x = -Math.PI / 2;
suelo.receiveShadow = true;
scene.add(suelo);
const rejilla = new THREE.GridHelper(8, 16, 0x5a6a5a, 0x4a5a4a);
rejilla.position.y = 0.002;
scene.add(rejilla);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.01, 100);
const orb = { th: 0.9, ph: 1.15, r: innerWidth < innerHeight ? 7 : 4.5 };
/** El alejamiento máximo: más en las escenas grandes (un grupo de orcas). */
let rMax = 12;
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
.mg-b{min-width:44px;min-height:44px;border-radius:12px;border:1px solid #ffffff30;background:#16202bd0;color:#eef2f5;font-size:16px}
.mg-b.on{background:#e8a33a;color:#1a1a1a;border-color:#e8a33a}
.mg-t{flex:1;text-align:center;line-height:1.25}
.mg-t b{font-size:18px}.mg-t i{opacity:.8;font-size:14px}.mg-t small{display:block;opacity:.75;font-size:12px}
.mg-g{position:fixed;left:0;right:0;bottom:calc(var(--carrusel-alto, 0px) + 8px);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:0 8px}
.mg-g .mg-b{padding:0 12px}
a.mg-b{display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:20px}
.mg-g .mg-fila{display:flex;gap:6px;overflow-x:auto;width:100%;padding-bottom:2px;scrollbar-width:none}
.mg-g .mg-fila .mg-b{flex:0 0 auto}
.mg-g .mg-yoga{background:#3a6a8a40}
.mg-g .mg-b.on{background:#e8a33a;color:#1a1a1a}
.mg-f{position:fixed;top:124px;left:8px;right:8px;max-height:calc(100vh - 230px - var(--carrusel-alto, 0px));overflow:auto;background:#0e141be8;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.35;display:none}
.mg-f.on{display:block}
.mg-f li{margin:4px 0}.mg-e{font-size:11px;padding:1px 6px;border-radius:8px;margin-right:4px}
.mg-e.real{background:#2f7a4a}.mg-e.supuesto{background:#7a5a2f}
.mg-modo{position:fixed;top:74px;left:8px;right:8px;display:flex;gap:6px;justify-content:center;pointer-events:none}
.mg-modo>*{pointer-events:auto;padding:0 12px}
.mg-rot{position:fixed;top:126px;left:12px;right:12px;text-align:center;pointer-events:none}
.mg-rot span{display:inline-block;background:#0e141bcc;border-radius:10px;padding:6px 10px;font-size:14px;line-height:1.3}
.mg-rot span:empty{display:none}
.mg-fil{position:fixed;top:124px;left:8px;right:8px;bottom:calc(var(--carrusel-alto, 0px) + 8px);overflow:auto;background:#0e141bf2;border-radius:12px;padding:10px 12px;display:none;z-index:5}
.mg-fil.on{display:block}
.mg-fil h4{margin:12px 0 6px;font-size:13px;opacity:.8;font-weight:600}
.mg-chips{display:flex;flex-wrap:wrap;gap:6px}
.mg-chips .mg-b{padding:0 12px;font-size:15px}
.mg-cat{font-size:11px;opacity:.8;display:block}
.mg-g .mg-fila .mg-b.mg-c{line-height:1.1;text-align:left;max-width:190px;white-space:normal;padding:4px 12px}
.mg-f h3{margin:4px 0;font-size:15px}
`;
document.head.appendChild(css);
const top = document.createElement("div");
top.className = "mg-top";
const prev = Object.assign(document.createElement("button"), { className: "mg-b", textContent: "◀", ariaLabel: "Anterior" });
const next = Object.assign(document.createElement("button"), { className: "mg-b", textContent: "▶", ariaLabel: "Siguiente" });
const titulo = document.createElement("div");
titulo.className = "mg-t";
// Vuelta a la portada (la galería se abre desde allí).
const inicio = Object.assign(document.createElement("a"), { className: "mg-b", textContent: "⌂", href: location.pathname, ariaLabel: "Volver a la portada" });
top.append(inicio, prev, titulo, next);
const gestos = document.createElement("div");
gestos.className = "mg-g";
const ficha = document.createElement("div");
ficha.className = "mg-f";
// Modo (gestos o conductas) y filtros, bajo el título.
const modo = document.createElement("div");
modo.className = "mg-modo";
const rotulo = document.createElement("div");
rotulo.className = "mg-rot";
rotulo.innerHTML = "<span></span>";
const filtros = document.createElement("div");
filtros.className = "mg-fil";
document.body.append(top, modo, rotulo, gestos, ficha, filtros);
// Al pie, las especies que pasan los filtros, por su nombre: un toque y se pasa a ella (carrusel-galeria.ts, común).
const carrusel = carruselGaleria(ORDEN.map((m) => m.nombre), idx, (i) => {
  idx = i;
  if (conductaId !== null) conductaId = conductasVisibles(ORDEN[idx]!.id)[0]?.id ?? null;
  mostrar();
});

let fig: FiguraMorfologica | null = null;
/** H10: su escultura (B8), si la tiene (el tiburón de Groenlandia, animal y en forma humana; los de la segunda parte). */
let esculpido: CuerpoEsculpido | null = null;
const largo = (m: Morfologia): string => (m.largo.valor < 0.1 ? `${(m.largo.valor * 1000).toFixed(1).replace(".0", "")} mm` : `${m.largo.valor.toLocaleString("es")} m`);
const metros = (v: number): string => (v < 0.1 ? `${(v * 1000).toFixed(v < 0.01 ? 1 : 0).replace(".0", "")} mm` : `${v.toLocaleString("es", { maximumFractionDigits: v < 1 ? 2 : 1 })} m`);
const PLAN: Record<Morfologia["plan"], string> = { insecto: "insecto", cetaceo: "cetáceo", pinnipedo: "pinnípedo", cuadrupedo: "cuadrúpedo", ave: "ave", "insecto-humano": "insecto-humano", cefalopodo: "cefalópodo", "insecto-fase": "fase de insecto", serpiente: "serpiente", segmentado: "segmentado" };
const PLANES = [...new Set(TODAS.map((m) => m.plan))];
const PAPEL: Record<string, string> = { adulto: "adulto", madre: "madre", padre: "padre", cria: "cría", pareja: "pareja", grupo: "grupo", rival: "rival", presa: "presa", depredador: "depredador", "otra-especie": "otra especie", planta: "planta", nido: "nido o refugio", huevo: "huevo", fase: "fase" };
const boton = (texto: string, on: boolean, fn: () => void, extra = ""): HTMLButtonElement => {
  const b = Object.assign(document.createElement("button"), { className: `mg-b${on ? " on" : ""}${extra}`, textContent: texto });
  b.onclick = fn;
  return b;
};
/** Las conductas de la especie que pasan el filtro de categoría. */
const conductasVisibles = (id: string): readonly Conducta[] => conductasDe(id).filter((c) => !filtro.cat || enCategoria(c, filtro.cat as Categoria));
const li = (et: string, que: string, txt: string): string => `<li><span class="mg-e ${et}">${et}</span><b>${que}</b> — ${txt}</li>`;

/** Encuadra la cámara para ver entera una caja (centro y radio). */
function encuadrar(centro: THREE.Vector3, radio: number, agua = false, pared = false): void {
  const fov = (camera.fov * Math.PI) / 180;
  const fovH = 2 * Math.atan(Math.tan(fov / 2) * camera.aspect);
  const r = radio / Math.sin(Math.min(fov, fovH) / 2);
  rMax = Math.max(12, r * 2);
  orb.r = Math.min(rMax, Math.max(1.2, r * 0.9));
  // Bajo el agua se mira más de lado, para ver a través de la superficie.
  orb.ph = agua ? 1.42 : pared ? 1.4 : 1.1;
  // T38: en una pared (el panal, un tronco), de frente a ella, un poco de lado.
  if (pared) orb.th = 0.35;
  mira.copy(centro);
  const sombra = Math.max(3, radio * 1.3);
  Object.assign(sol.shadow.camera, { left: -sombra, right: sombra, top: sombra, bottom: -sombra, far: sombra * 6 });
  sol.position.set(centro.x + sombra, sombra * 2, centro.z + sombra * 1.3);
  sol.target.position.copy(centro);
  sol.shadow.camera.updateProjectionMatrix();
}

function pintarModo(): void {
  modo.innerHTML = "";
  const nf = (filtro.s ? 1 : 0) + (filtro.plan ? 1 : 0) + (filtro.cat ? 1 : 0);
  modo.append(
    boton(nf ? `Filtros (${nf})` : "Filtros", filtros.classList.contains("on"), () => {
      filtros.classList.toggle("on");
      ficha.classList.remove("on");
      pintarFiltros();
      pintarModo();
    }),
    boton("Gestos", conductaId === null, () => {
      conductaId = null;
      mostrar();
    }),
    boton(`Conductas (${conductasVisibles(ORDEN[idx]!.id).length})`, conductaId !== null, () => {
      const cs = conductasVisibles(ORDEN[idx]!.id);
      if (!cs.length) return;
      conductaId = cs[0]!.id;
      humano = false;
      reloj.start();
      mostrar();
    }),
  );
}

function pintarFiltros(): void {
  filtros.innerHTML = "";
  const grupoChips = (titulo: string, items: readonly [string, string][], actual: string, poner: (v: string) => void): void => {
    const h = document.createElement("h4");
    h.textContent = titulo;
    const d = document.createElement("div");
    d.className = "mg-chips";
    for (const [v, txt] of items)
      d.appendChild(
        boton(txt, v === actual, () => {
          poner(v);
          aplicarFiltros();
        }),
      );
    filtros.append(h, d);
  };
  grupoChips("Santuario", [["0", "Todos"], ["1", "Santuario 1"], ["2", "Santuario 2"], ["3", "Santuario 3"]], String(filtro.s), (v) => (filtro.s = Number(v) as 0 | 1 | 2 | 3));
  grupoChips("Plan corporal", [["", "Todos"], ...PLANES.map((p): [string, string] => [p, PLAN[p][0]!.toUpperCase() + PLAN[p].slice(1)])], filtro.plan, (v) => (filtro.plan = v as Plan | ""));
  grupoChips("Conducta", [["", "Todas"], ...CATEGORIAS.map((c): [string, string] => [c.id, c.nombre])], filtro.cat, (v) => (filtro.cat = v as Categoria | ""));
  const lista = TODAS.filter(pasa);
  const h = document.createElement("h4");
  h.textContent = `Especies (${lista.length})`;
  const d = document.createElement("div");
  d.className = "mg-chips";
  for (const m of lista)
    d.appendChild(
      boton(m.nombre, m.id === ORDEN[idx]?.id, () => {
        idx = Math.max(0, ORDEN.findIndex((x) => x.id === m.id));
        if (conductaId !== null) conductaId = conductasVisibles(m.id)[0]?.id ?? null;
        filtros.classList.remove("on");
        mostrar();
      }),
    );
  if (!lista.length) d.textContent = "Ninguna especie con estos filtros.";
  filtros.append(h, d, boton("Listo", false, () => {
    filtros.classList.remove("on");
    pintarModo();
  }));
}

function aplicarFiltros(): void {
  const antes = ORDEN[idx]!.id;
  ORDEN = TODAS.filter(pasa);
  if (!ORDEN.length) ORDEN = TODAS;
  idx = Math.max(0, ORDEN.findIndex((m) => m.id === antes));
  carrusel.poner(ORDEN.map((m) => m.nombre), idx);
  if (conductaId !== null || filtro.cat) {
    const cs = conductasVisibles(ORDEN[idx]!.id);
    conductaId = cs.find((c) => c.id === conductaId)?.id ?? cs[0]?.id ?? null;
  }
  pintarFiltros();
  mostrar();
}

function mostrar(): void {
  const base = ORDEN[idx]!;
  carrusel.marcar(idx);
  if (!conHumana(base)) humano = false;
  const cond = conductaId !== null ? (conductaDe(base.id, conductaId) ?? conductasVisibles(base.id)[0] ?? null) : null;
  conductaId = cond?.id ?? null;
  const m = actual();
  fig?.dispose();
  fig = null;
  esculpido = null;
  escena?.dispose();
  escena = null;
  suelo.visible = rejilla.visible = !cond;
  if (cond) {
    humano = false;
    // La conducta: el protagonista mide 2 m en la escena (como en los gestos) y todo el reparto a su escala real.
    escena = new EscenaConducta(cond, 2);
    scene.add(escena.root);
    momento = escena.actualizar(pausa ?? reloj.getElapsedTime()) ?? "";
    const e = escena.encuadre();
    encuadrar(e.centro, e.radio, cond.superficie !== undefined && cond.medio !== "roca", !!cond.pared);
  } else {
    // Del tamaño que se ve entero: el cuerpo, 2 m (las alas de la mariposa y la aleta de la orca, por encima).
    fig = new FiguraMorfologica(m, { escala: 2 / m.largo.valor });
    scene.add(fig.root);
    const esc = huesos ? undefined : ESCULTURAS_GALERIA[m.id];
    if (esc) esculpido = new CuerpoEsculpido(fig, esc);
    fig.verArticulaciones(huesos);
    alto = humano ? estatura(m) * 2 : 0;
    mira.set(0, 0.45, 0);
    // Lo que no cabe (los brazos del pulpo, las alas): la cámara se aleja hasta verlo entero.
    const caja = new THREE.Box3().setFromObject(fig.root);
    const radio = caja.getBoundingSphere(new THREE.Sphere()).radius;
    centroY = Math.max(0.45, caja.getCenter(new THREE.Vector3()).y);
    rMax = Math.max(12, radio * 3);
    orb.r = Math.min(rMax, Math.max(orb.r > 12 ? 7 : orb.r, humano ? alto * 3.4 : 0, radio * 2.3));
    Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
    sol.position.set(3, 6, 4);
    sol.target.position.set(0, 0, 0);
    sol.shadow.camera.updateProjectionMatrix();
    if (!m.movimiento.gestos.includes(gesto)) gesto = m.movimiento.gestos[0]!;
  }
  const reales = m.medidas.filter((x) => x.fuente.etiqueta === "real").length;
  const que = humano && !cond ? ` · ${TAREA(tarea).nombre}` : "";
  titulo.innerHTML = `<b>${m.nombre}</b> <i>${m.latin}</i><small>Santuario ${m.santuario} · ${m.donde} · ${PLAN[m.plan]} · ${largo(m)}${cond ? "" : ` · ${fig!.piezas} bloques`}${que} · ${idx + 1}/${ORDEN.length}</small>`;
  gestos.innerHTML = "";
  if (cond) {
    // Las conductas de la especie en una fila que se desliza, con su categoría.
    const fila = document.createElement("div");
    fila.className = "mg-fila";
    for (const c of conductasVisibles(base.id)) {
      const b = boton("", c.id === cond.id, () => {
        conductaId = c.id;
        reloj.start();
        mostrar();
      }, " mg-c");
      b.innerHTML = `<span class="mg-cat">${CATEGORIA(c.categoria).nombre}</span>${c.nombre}`;
      fila.appendChild(b);
    }
    gestos.appendChild(fila);
    fila.querySelector<HTMLElement>(".on")?.scrollIntoView({ inline: "center", block: "nearest" });
  } else if (humano) {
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
  if (conHumana(base) && !cond)
    gestos.appendChild(
      boton(base.plan === "insecto" ? (humano ? "Insecto" : "Insecto-humano") : humano ? "Criatura" : "Forma humana", humano, () => {
        humano = !humano;
        reloj.start();
        mostrar();
      }),
    );
  if (!cond && !humano)
    gestos.appendChild(
      boton("Persona", !!persona, () => {
        persona = persona ? null : "Doménica";
        mostrar();
      }),
    );
  if (!cond)
    gestos.appendChild(
      boton("Huesos", huesos, () => {
        huesos = !huesos;
        mostrar();
      }),
    );
  const fb = boton("Ficha", ficha.classList.contains("on"), () => {
    ficha.classList.toggle("on");
    filtros.classList.remove("on");
    fb.classList.toggle("on");
  });
  gestos.appendChild(fb);
  const t = TAREA(tarea);
  const fichaConducta = (c: Conducta): string => {
    const L = m.largo.valor;
    const reparto = c.reparto
      .map((a) => {
        const otra = a.especie && a.especie !== c.especie ? MORFOLOGIAS.find((x) => x.id === a.especie) : undefined;
        const mide = a.mide ?? (otra ? otra.largo.valor / L : 1);
        const que = a.nombre ?? (a.forma ? a.forma.replace(/-/g, " ") : (otra?.nombre ?? m.nombre).toLowerCase());
        const minima = a.forma && FORMAS_MINIMAS.has(a.forma) ? " (forma mínima)" : "";
        const fuente = a.mideFuente ? ` <span class="mg-e ${a.mideFuente.etiqueta}">${a.mideFuente.etiqueta}</span>${a.mideFuente.texto}` : "";
        return `<li><b>${PAPEL[a.papel]}</b>: ${que}${minima} · ${metros(mide * L)}${fuente}</li>`;
      })
      .join("");
    const ms = (c.momentos ?? []).map((x) => `<li>${x.t} s — ${x.texto}</li>`).join("");
    const cats = [c.categoria, ...(c.tambien ?? [])].map((k) => CATEGORIA(k).nombre).join(", ");
    return `<h3>${c.nombre}</h3><div style="opacity:.8">${cats} · ${c.duracion} s</div><p>${c.describe}</p><ul style="padding-left:16px">${li(c.fuente.etiqueta, "Fuente", c.fuente.texto)}</ul><div><b>Reparto</b> (a escala real entre sí)</div><ul style="padding-left:16px">${reparto}</ul>${ms ? `<div><b>Momentos</b></div><ul style="padding-left:16px">${ms}</ul>` : ""}${c.pendiente ? `<div style="opacity:.75">Pendiente: ${c.pendiente}.</div>` : ""}<hr style="border-color:#ffffff20">`;
  };
  ficha.innerHTML =
    (cond ? fichaConducta(cond) : "") +
    (humano ? `<div><b>${t.nombre}</b>: ${t.hace}.</div><ul style="padding-left:16px">${li(t.fuente.etiqueta, t.corto, t.fuente.texto)}</ul>` : "") +
    `<div>${reales} de ${m.medidas.length} medidas reales. Marcha: ${m.movimiento.marcha.valor}. Come: ${m.movimiento.come.valor}.</div><ul style="padding-left:16px">` +
    li(m.largo.fuente.etiqueta, `Largo ${largo(m)}`, m.largo.fuente.texto) +
    m.medidas.map((x) => li(x.fuente.etiqueta, x.que, x.fuente.texto)).join("") +
    (m.movimiento.aleteoHz ? li(m.movimiento.aleteoHz.fuente.etiqueta, `${m.movimiento.aleteoHz.valor} aleteos/s`, m.movimiento.aleteoHz.fuente.texto) : "") +
    `</ul><div style="opacity:.7">Pendientes en la librería: ${PENDIENTES.map((x) => x.nombre).join(", ")}.</div>`;
  pintarModo();
  // Los botones de modo, el rótulo y los paneles van justo debajo del título (que ocupa de 2 a 4 líneas).
  const y = Math.round(top.getBoundingClientRect().bottom) + 4;
  modo.style.top = `${y}px`;
  for (const el of [rotulo, ficha, filtros]) el.style.top = `${y + 52}px`;
  ficha.style.maxHeight = `calc(100vh - ${y + 160}px - var(--carrusel-alto, 0px))`;
  rotulo.firstElementChild!.textContent = cond ? momento : "";
  const fs = `${filtro.s ? `&s=${filtro.s}` : ""}${filtro.plan ? `&plan=${filtro.plan}` : ""}${filtro.cat ? `&cat=${filtro.cat}` : ""}`;
  history.replaceState(null, "", `?morfologia=${base.id}&${cond ? `conducta=${cond.id}` : humano ? `humano&tarea=${tarea}` : `gesto=${gesto}`}${huesos && !cond ? "&huesos" : ""}${persona && !humano && !cond ? `&persona=${encodeURIComponent(persona)}` : ""}${fs}`);
}
prev.onclick = (): void => {
  idx = (idx + ORDEN.length - 1) % ORDEN.length;
  if (conductaId !== null) conductaId = conductasVisibles(ORDEN[idx]!.id)[0]?.id ?? null;
  mostrar();
};
next.onclick = (): void => {
  idx = (idx + 1) % ORDEN.length;
  if (conductaId !== null) conductaId = conductasVisibles(ORDEN[idx]!.id)[0]?.id ?? null;
  mostrar();
};

// ── Girar con el dedo, acercar con el pellizco o la rueda ──
// Como el mapa 3D y el escenario del reto, la excepción de reglas.md §5.7 (map-gestures.ts): aquí no hay joystick.
let quieto = 0;
mapGestures(renderer.domElement, {
  rotate: (dx, dy) => {
    quieto = performance.now();
    orb.th -= dx * 0.008;
    orb.ph = Math.min(1.55, Math.max(0.15, orb.ph - dy * 0.006));
  },
  zoom: (f) => {
    quieto = performance.now();
    orb.r = Math.min(rMax, Math.max(1.2, orb.r / f));
  },
  tap: () => {},
});
renderer.domElement.addEventListener("wheel", (e) => {
  orb.r = Math.min(rMax, Math.max(1.2, orb.r * (1 + Math.sign(e.deltaY) * 0.1)));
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
  if (escena) {
    const r = escena.actualizar(t) ?? "";
    if (r !== momento) rotulo.firstElementChild!.textContent = momento = r;
  } else {
    if (fig && humano) fig.aplicar(poseTarea(fig.m, tarea, t));
    // B8: the savanna's guardian and emblem walk their own way (esculturas-sabana.ts): the giant's lateral walk, the
    // pangolin on its hind legs (and standing up to sniff, calm).
    else if (fig?.m.id === "deinoterio" && (gesto === "andar" || gesto === "comer")) fig.aplicar(poseDeinoterio(t * 0.6, t, {}, gesto === "comer" ? 1 : 0), t);
    else if (fig?.m.id === "pangolin-terrestre" && (gesto === "andar" || gesto === "calma")) fig.aplicar(posePangolin(gesto === "andar" ? t * 1.4 : 0, t, gesto === "calma" ? 1 : 0), t);
    else fig?.animar(gesto, t);
    esculpido?.update();
    mira.y += ((humano ? alto * 0.5 : centroY) + (fig?.altura ?? 0) - mira.y) * (pausa === null ? 0.08 : 1);
  }
  ponCamara();
  renderer.render(scene, camera);
});
mostrar();

// Para revisar en vivo (Playwright): elegir especie, gesto, conducta, ángulo y congelar el tiempo.
(window as unknown as { codeshipMorfologia: unknown }).codeshipMorfologia = {
  ids: TODAS.map((m) => m.id),
  ver(id: string, g?: GestoId, t?: number): void {
    Object.assign(filtro, { s: 0, plan: "", cat: "" });
    ORDEN = TODAS;
    idx = Math.max(0, ORDEN.findIndex((m) => m.id === id));
    conductaId = null;
    if (g) gesto = g;
    pausa = t ?? null;
    mostrar();
  },
  /** Una conducta de una especie, con el tiempo congelado si se da. */
  conducta(id: string, cid: string, t?: number): void {
    Object.assign(filtro, { s: 0, plan: "", cat: "" });
    ORDEN = TODAS;
    idx = Math.max(0, ORDEN.findIndex((m) => m.id === id));
    conductaId = cid;
    pausa = t ?? null;
    reloj.start();
    mostrar();
  },
  /** Las conductas (ids) de una especie. */
  conductas: (id: string): string[] => conductasDe(id).map((c) => c.id),
  filtrar(s: 0 | 1 | 3, plan: Plan | "", cat: Categoria | ""): number {
    Object.assign(filtro, { s, plan, cat });
    aplicarFiltros();
    return ORDEN.length;
  },
  tiempo(t: number | null): void {
    pausa = t;
  },
  camara(th: number, ph: number, r: number): void {
    Object.assign(orb, { th, ph, r });
    quieto = performance.now() + 1e9;
  },
  /** El insecto-humano de la especie que se ve (o el de `id`), con una tarea y el tiempo congelado si se da. */
  humano(si: boolean, id?: string, tareaId?: TareaId, t?: number): void {
    if (id) idx = Math.max(0, ORDEN.findIndex((m) => m.id === id));
    humano = si;
    conductaId = null;
    if (tareaId) tarea = tareaId;
    pausa = t ?? null;
    mostrar();
  },
  huesos(si: boolean): void {
    huesos = si;
    mostrar();
  },
};
