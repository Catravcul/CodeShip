import * as THREE from "three";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { Espera, type Avance } from "./adapters/three/descarga";
import { EstudioGaleria, conSombra } from "./estudio-galeria";
import { CATALOGO_GUARDIANES, PARTES, santuarioDe, type EntradaCatalogo, type ModoCatalogo, type Parte, type Sujeto } from "./guardianes-catalogo";
import { miniaturaDe } from "./morfologia-miniaturas";
import { MandosPersona } from "./persona-mandos";
import { botonCatalogo, centrar, datosHtml, montarCatalogo } from "./ui/catalogo-marco";
import { GLIFO } from "./ui/iconos-menu";

/**
 * THE CATALOGUE OF GUARDIANS, INSIGNIAS AND WENDIGOS (guardianes-catalogo.ts; docs/design/portada.md): `?guardianes`, or
 * `?guardianes=<id>&modo=<id>`. One at a time, with its shapes as modes in its card. A Wendigo on the game's skeleton has
 * the people's clothes and animations (persona-mandos.ts); the others, what they do.
 */
const q = new URLSearchParams(location.search);
let entrada: EntradaCatalogo = CATALOGO_GUARDIANES.find((e) => e.id === q.get("guardianes")) ?? CATALOGO_GUARDIANES[0]!;
const modoDe = (e: EntradaCatalogo, id: string | null | undefined): ModoCatalogo => e.modos.find((m) => m.id === id) ?? e.modos[0]!;
let modo = modoDe(entrada, q.get("modo"));
/** What the strip shows: all of them, or one part. */
let orden: readonly EntradaCatalogo[] = CATALOGO_GUARDIANES;
let accion = q.get("accion") ?? "";
const mandos = new MandosPersona(q, "pose:firme", () => pintar());

const nombres = (): readonly string[] => orden.map((e) => e.rotulo ?? e.nombre);
const marco = montarCatalogo({
  categoria: "guardianes",
  nombres: nombres(),
  actual: orden.indexOf(entrada),
  partes: { nombres: ["Todos", ...PARTES.map((p) => p.nombre)], actual: 0, elegir: (i) => filtrar(PARTES[i - 1]?.id) },
  elegir: (i) => ver(orden[i]!),
  acercar: (f) => estudio.acerca(f),
  reintentar: () => {
    hechos.delete(entrada.id);
    poner();
  },
  detalles: () => abrir("ficha"),
  mini: (i) => {
    const m = orden[i]?.mini;
    return m && ("especie" in m ? miniaturaDe(m.especie) : `${import.meta.env.BASE_URL}portada/guardian-${m.imagen}.webp`);
  },
});
const { titulo, modo: modos, opciones, rotulo } = marco;
// Its modes go right under its name, over what it is and its data: on a phone they are seen without sliding the card.
const texto = Object.assign(document.createElement("div"), { className: "cm-titulo" });
modos.after(texto);
const panel = marco.hoja(() => {
  abierto = undefined;
  pintar();
});
let abierto: "ropa" | "ficha" | undefined;
const estudio = new EstudioGaleria(marco);
const sitio = new THREE.Group();
estudio.escena.add(sitio);

let sujeto: Sujeto | undefined;
/** Those that change shape by themselves, kept: going back to one does not make it again. */
const hechos = new Map<string, Sujeto>();
let espera: Espera | undefined;
/** The last one whose shadow was given once all of it was here. */
let sombreado: Sujeto | undefined;
let ultimoRotulo = "";

function filtrar(parte: Parte | undefined): void {
  orden = parte ? CATALOGO_GUARDIANES.filter((e) => e.parte === parte) : CATALOGO_GUARDIANES;
  marco.poner(nombres(), Math.max(0, orden.indexOf(entrada)));
  if (!orden.includes(entrada)) ver(orden[0]!);
}

function ver(e: EntradaCatalogo, m?: string): void {
  entrada = e;
  modo = modoDe(e, m);
  accion = "";
  if (abierto === "ropa") abierto = undefined;
  // Everyone is met from the front.
  estudio.orb.th = 0.5;
  poner();
}

/** Another shape of the one on the stage: it turns into it, or that body takes its place. */
function cambiar(m: ModoCatalogo): void {
  if (m === modo) return;
  modo = m;
  if (!sujeto?.cambia) return poner();
  sujeto.cambia(m.id);
  pintar();
}

function poner(): void {
  if (sujeto) {
    sitio.remove(sujeto.root);
    sujeto.espiritus?.dispose();
    if (!sujeto.cambia) sujeto.dispose?.();
  }
  espera = undefined;
  const s = (sujeto = hechos.get(entrada.id) ?? entrada.crea(modo.id));
  if (s.cambia) {
    hechos.set(entrada.id, s);
    s.cambia(modo.id);
  }
  sitio.position.set(0, 0, 0);
  sitio.rotation.y = 0;
  sitio.add(s.root);
  if (s.espiritus) sitio.add(s.espiritus.root);
  mandos.lleva(s.persona);
  vestirBestia();
  if (!s.acciones?.some((a) => a.id === accion)) accion = s.acciones?.[0]?.id ?? "";
  s.hace?.(accion);
  estudio.conSuelo(!s.vuela);
  estudio.mira.set(0, s.centro, 0);
  estudio.orb.r = estudio.lejos(s.radio);
  marco.marcar(orden.indexOf(entrada));
  pintar();
}

/** While something of it is on its way, the indicator in its place. */
function vigilarCarga(s: Sujeto): void {
  espera ??= new Espera();
  let avance: Avance | undefined = espera.avance(s.archivos);
  if (!s.esperando && !avance.fallo) {
    // What has just come has its shadow too.
    if (!s.vuela && s !== sombreado) conSombra((sombreado = s).root);
    espera = avance = undefined;
  }
  marco.cargando(entrada.nombre, avance);
}

function pintar(): void {
  const e = entrada;
  titulo.innerHTML = `<h2>${GLIFO.escudo}${e.nombre}</h2><span class="cm-etiqueta">${e.clase}</span>`;
  texto.innerHTML =
    `<p>${modo.que}</p>` +
    datosHtml([["Santuario", santuarioDe(e.escenario)], ...(e.modos.length > 1 ? [["Modo", modo.nombre] as const] : []), ...modo.datos, ...(sujeto?.persona || sujeto?.viste ? [["Ropa", mandos.ropa.nombre] as const] : [])]);
  modos.innerHTML = "";
  if (e.modos.length > 1)
    for (const m of e.modos) {
      const b = botonCatalogo(m.nombre, m === modo, () => cambiar(m));
      b.setAttribute("aria-pressed", String(m === modo));
      modos.appendChild(b);
    }
  if (sujeto?.persona || sujeto?.viste) modos.appendChild(botonCatalogo("Ropa", abierto === "ropa", () => abrir("ropa")));
  if (e.animal) modos.appendChild(Object.assign(document.createElement("a"), { className: "cm-b", href: `?morfologia=${e.animal}`, textContent: "Sus conductas, en Animales" }));
  opciones.innerHTML = "";
  if (sujeto?.persona) mandos.pintaAnimaciones(opciones);
  else if (sujeto?.acciones) {
    const fila = Object.assign(document.createElement("div"), { className: "cm-fila" });
    for (const a of sujeto.acciones)
      fila.appendChild(
        botonCatalogo(a.nombre, a.id === accion, () => {
          accion = a.id;
          sujeto?.hace?.(a.id);
          pintar();
        }),
      );
    opciones.append(Object.assign(document.createElement("h3"), { textContent: "Animaciones" }), fila);
    centrar(fila);
  }
  pintarPanel();
  history.replaceState(null, "", `?guardianes=${encodeURIComponent(e.id)}${e.modos.length > 1 ? `&modo=${modo.id}` : ""}${sujeto?.persona ? mandos.enlace : accion ? `&accion=${accion}` : ""}`);
}

/** A beast wears the uniform that is picked, as a person does (its own clothes: none). */
function vestirBestia(): void {
  sujeto?.viste?.(mandos.ropa.id === "propia" ? undefined : (mandos.ropa.id as UniformeId));
}

function abrir(que: "ropa" | "ficha"): void {
  abierto = abierto === que ? undefined : que;
  pintar();
}

function pintarPanel(): void {
  panel.poner(!!abierto);
  panel.el.innerHTML = "";
  if (abierto === "ropa")
    mandos.pintaRopas(panel.el, () => {
      abierto = undefined;
      vestirBestia();
      pintar();
    });
  else if (abierto) {
    const e = entrada;
    const h = e.historia;
    panel.el.innerHTML =
      `<h3>${e.nombre}</h3><p>${e.clase} de ${santuarioDe(e.escenario)}.</p>` +
      (e.modos.length > 1 ? `<h4>Sus modos</h4><ul>${e.modos.map((m) => `<li><b>${m.nombre}</b>: ${m.que} ${m.datos.map(([k, v]) => `${k}: ${v}.`).join(" ")}</li>`).join("")}</ul>` : "") +
      (h ? `<h4>${h.titulo ?? "Lo que le hemos hecho"}</h4><p>${h.texto[0]!.toUpperCase()}${h.texto.slice(1)}.</p><ul>${h.fuentes.map((f) => `<li><span class="cm-e real">real</span>${f}</li>`).join("")}</ul>` : "");
  }
}

estudio.arranca((dt) => {
  const s = sujeto;
  if (!s) return;
  if (s.persona) mandos.frame(dt, sitio);
  // Held still by the live checks, nobody moves.
  else if (mandos.pausa === null) s.frame(dt);
  if (mandos.pausa === null) s.espiritus?.frame(dt);
  vigilarCarga(s);
  const { mira } = estudio;
  mira.x += (sitio.position.x - mira.x) * 0.08;
  mira.z += (sitio.position.z - mira.z) * 0.08;
  mira.y += (sitio.position.y + s.centro + (s.alza ?? 0) - mira.y) * 0.08;
  const r = s.persona ? mandos.ahora : "";
  if (r !== ultimoRotulo) rotulo.textContent = ultimoRotulo = r;
  estudio.dibuja(mandos.pausa === null && (!s.persona || mandos.quieta), !espera);
});
poner();

// For the live checks (Playwright): someone in a mode, the camera, and whether it is all here.
(window as unknown as { codeshipGuardianes: unknown }).codeshipGuardianes = {
  ids: CATALOGO_GUARDIANES.map((e) => e.id),
  ver: (id: string, m?: string): void => ver(CATALOGO_GUARDIANES.find((e) => e.id === id)!, m),
  modo: (m: string): void => cambiar(modoDe(entrada, m)),
  anima: (id: string): void => {
    mandos.pide(id);
    mandos.lleva(sujeto?.persona);
    pintar();
  },
  ropa: (id: string): void => {
    mandos.pide(undefined, id);
    mandos.lleva(sujeto?.persona);
    vestirBestia();
    pintar();
  },
  camara: (th: number, ph: number, r: number): void => estudio.fija(th, ph, r),
  listo: (): boolean => !!sujeto && !sujeto.esperando && !espera,
};
