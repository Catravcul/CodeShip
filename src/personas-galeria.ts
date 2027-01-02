import * as THREE from "three";
import { Espera, type Avance } from "./adapters/three/descarga";
import { botonCatalogo, datosHtml, montarCatalogo } from "./ui/catalogo-marco";
import { GLIFO } from "./ui/iconos-menu";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { ANIMACIONES, PERSONAS_CATALOGO, ROPAS } from "./adapters/three/personas-animaciones";
import { EstudioGaleria, conSombra } from "./estudio-galeria";
import { MandosPersona } from "./persona-mandos";

/**
 * EL CATÁLOGO DE HUMANOS (Berón 2026-12-23: «puedes agregar otro catálogo de humanos como el que tenemos de animales, así
 * además comprobamos animaciones, comportamientos, etc»). Una escena de desarrollo, como la galería de animales
 * (morfologia-galeria.ts), que se abre con `?personas` desde la portada (o `?personas=<nombre>&anim=<id>&ropa=<id>`).
 * Enseña a una persona a la vez con la misma figura que el juego (`personFigure`: su modelo de Blender; mientras carga, el
 * árbol dorado con su progreso y nunca la figura esculpida, que queda para quien no tiene modelo y para «Esculpida»), con todas las animaciones y comportamientos del juego y cada uniforme
 * (persona-mandos.ts, con lo que lista adapters/three/personas-animaciones.ts). Se gira con el dedo y se acerca con el
 * pellizco o la rueda (estudio-galeria.ts). Los Wendigos están en el catálogo de guardianes (guardianes-galeria.ts).
 */
const q = new URLSearchParams(location.search);
let idx = Math.max(0, PERSONAS_CATALOGO.findIndex((p) => p.nombre.toLowerCase() === (q.get("personas") ?? "").toLowerCase()));
let conModelo = !q.has("sin-modelo");
const mandos = new MandosPersona(q, "conducta:pasear", () => pintar());

const CARAS: Readonly<Record<string, string>> = { Doménica: "domenica", Kushal: "kushal", Nevaeh: "nevaeh" };
// El marco de los catálogos (ui/catalogo-marco.ts): las categorías, la ficha y la tira con todas las personas.
const marco = montarCatalogo({
  categoria: "personas",
  nombres: PERSONAS_CATALOGO.map((p) => p.rotulo),
  actual: idx,
  elegir: (i) => elegir(i),
  acercar: (f) => estudio.acerca(f),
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
const estudio = new EstudioGaleria(marco);
let abierto: "ropa" | "ficha" | null = null;

// ── La persona ──
const sitio = new THREE.Group();
estudio.escena.add(sitio);
let fig: CubeFigure | null = null;
let ultimoRotulo = "";
/** La espera de su modelo o de su uniforme, si la hay, y cómo estaba la última vez que se pintó el título. */
let espera: Espera | undefined;
let estadoVisto = "";

/** Cómo está lo que se ve: su modelo en camino, sin poder cargar, o ya puesto (o la figura esculpida, si es lo que toca). */
function estadoFigura(): string {
  if (!conModelo) return "figura esculpida";
  if (!PERSONAS_CATALOGO[idx]!.modelo) return "sin modelo aún: figura esculpida";
  if (fig?.esperando) return "cargando…";
  if (espera) return "no se pudo cargar";
  return fig?.conModelo ? "modelo de Blender" : "figura esculpida (su modelo aún no lleva esta ropa)";
}

/** Mientras falta algo suyo, el indicador en su sitio: nunca la figura antigua. */
function vigilarCarga(): void {
  // Sin esperar a haberla visto en camino: sin red, una carga falla entre un fotograma y el siguiente.
  espera ??= new Espera();
  let avance: Avance | undefined = espera.avance(fig?.archivos ?? []);
  if (!fig?.esperando && !avance.fallo) espera = avance = undefined;
  marco.cargando(PERSONAS_CATALOGO[idx]!.rotulo, avance);
  if (estadoFigura() !== estadoVisto) pintar();
}

function ponerPersona(): void {
  if (fig) sitio.remove(fig.root);
  marco.marcar(idx);
  espera = undefined;
  fig = personFigure(PERSONAS_CATALOGO[idx]!.nombre, conModelo);
  conSombra(fig.root);
  sitio.add(fig.root);
  mandos.lleva(fig);
  pintar();
}

function elegir(i: number): void {
  idx = i;
  ponerPersona();
}

function pintar(): void {
  const p = PERSONAS_CATALOGO[idx]!;
  estadoVisto = estadoFigura();
  titulo.innerHTML =
    `<h2>${GLIFO.persona}${p.rotulo}</h2><span class="cm-etiqueta">Persona</span>` +
    datosHtml([
      ["Altura", `${p.altura.toLocaleString("es", { maximumFractionDigits: 2 })} m`],
      ["Ropa", mandos.ropa.nombre],
      ["Modelo", estadoVisto],
    ]);
  modo.innerHTML = "";
  modo.append(
    botonCatalogo("Ropa", abierto === "ropa", () => abrir("ropa")),
    botonCatalogo(conModelo ? "Modelo" : "Esculpida", !conModelo, () => {
      conModelo = !conModelo;
      ponerPersona();
    }),
  );
  mandos.pintaAnimaciones(abajo);
  pintarPanel();
  rotulo.textContent = ultimoRotulo = mandos.ahora;
  history.replaceState(null, "", `?personas=${encodeURIComponent(p.nombre)}${mandos.enlace}${conModelo ? "" : "&sin-modelo"}`);
}

function abrir(que: "ropa" | "ficha"): void {
  abierto = abierto === que ? null : que;
  pintar();
}

function pintarPanel(): void {
  panel.poner(abierto !== null);
  panel.el.innerHTML = "";
  if (!abierto) return;
  if (abierto === "ropa")
    return mandos.pintaRopas(panel.el, () => {
      abierto = null;
      pintar();
    });
  const p = PERSONAS_CATALOGO[idx]!;
  const { anim } = mandos;
  panel.el.innerHTML =
    `<h3>${p.rotulo}</h3><div class="cm-chips">` +
    `<div>Nombre en el juego: <b>${p.nombre}</b>. Altura: ${p.altura.toLocaleString("es")} m.</div>` +
    `<div>Modelo: ${p.modelo ? `public/modelos/personas/${p.modelo}.glb<span class="cm-e">Blender</span>` : `aún sin modelo<span class="cm-e supuesto">esculpida</span>`}</div>` +
    `<div>Ahora: <b>${anim.nombre}</b> (${anim.grupo})${anim.nota ? `. ${anim.nota}` : ""}.</div>` +
    `<div style="opacity:.75">Las máquinas, la barra, los utensilios y el agua no salen aquí: solo el cuerpo.</div>` +
    `<div style="opacity:.75;margin-top:6px">Todo sale de los datos del juego: la figura (personFigure), sus animaciones, el catálogo de animaciones del santuario 1, los pasos de los retos, las posturas del ring y los uniformes. Si cambian allí, cambian aquí.</div></div>`;
}

estudio.arranca((dt) => {
  if (fig) {
    mandos.frame(dt, sitio);
    vigilarCarga();
  }
  // La cámara sigue a la persona (los comportamientos que se desplazan) y gira sola si no se toca.
  const { mira } = estudio;
  mira.x += (sitio.position.x - mira.x) * 0.08;
  mira.z += (sitio.position.z - mira.z) * 0.08;
  mira.y += (sitio.position.y + 0.95 - mira.y) * 0.08;
  if (mandos.ahora !== ultimoRotulo) rotulo.textContent = ultimoRotulo = mandos.ahora;
  estudio.dibuja(mandos.pausa === null && mandos.quieta, !espera);
});
ponerPersona();

// Para revisar en vivo (Playwright): elegir persona, animación, ropa, ángulo y congelar el tiempo.
(window as unknown as { codeshipPersonas: unknown }).codeshipPersonas = {
  personas: PERSONAS_CATALOGO.map((p) => p.nombre),
  animaciones: ANIMACIONES.map((a) => a.id),
  ropas: ROPAS.map((r) => r.id),
  ver(nombre: string, animId?: string, ropaId?: string, t?: number): void {
    idx = Math.max(0, PERSONAS_CATALOGO.findIndex((p) => p.nombre === nombre));
    mandos.pide(animId, ropaId);
    mandos.pausa = t ?? null;
    ponerPersona();
  },
  tiempo(t: number | null): void {
    mandos.pausa = t;
  },
  camara: (th: number, ph: number, r: number): void => estudio.fija(th, ph, r),
  estado: () => estadoFigura(),
  /** Si la persona que se ve lleva ya su modelo de Blender. */
  conModelo: (): boolean => !!fig?.conModelo,
};
