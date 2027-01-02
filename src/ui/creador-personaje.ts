import { EstudioPersonaje } from "../adapters/three/estudio-personaje";
import { ALTURA, BARBAS, BASES, CEJAS, COLORES_OJOS, COLORES_PELO, CUERPOS, LABIOS, NOMBRE_RASGO, PELOS, RASGOS, ROPAS, SIN_PELO, TONOS, type Rasgo } from "@modules/personajes/data/piezas";
import { PERSONAJES_MAX, idLibre, type PersonajeGuardado } from "@modules/personajes/domain/guardados";
import { NOMBRE_MAX, alAzar, normaliza, type Receta } from "@modules/personajes/domain/receta";
import { GLIFO } from "./iconos-menu";
import { ICON } from "./icons";
import { borraPersonaje, guardaPersonaje, personajesGuardados } from "./personajes-store";
import "./marco.css";
import "./creador-personaje.css";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const css = (c: number) => `#${c.toString(16).padStart(6, "0")}`;

type Hoja = "cuerpo" | "cara" | "pelo" | "ropa";
const HOJAS: readonly { readonly id: Hoja; readonly nombre: string }[] = [
  { id: "cuerpo", nombre: "Cuerpo" }, { id: "cara", nombre: "Cara" }, { id: "pelo", nombre: "Pelo" }, { id: "ropa", nombre: "Ropa" },
];
/** The choices kept as the id of a piece. */
type Campo = "base" | "cuerpo" | "tono" | "ojos" | "cejas" | "labios" | "pelo" | "colorPelo" | "barba" | "ropa";

/**
 * EL CREADOR DE PERSONAJES (Berón 2026-12-27: «crear componentes para creación de personaje? asi ofreceríamos al jugador la
 * posibilidad de crear personaje propio»; docs/design/creador-personajes.md): the person at the top, turned with a finger,
 * and their pieces below in four sheets. Up to six are kept in this browser, each with the picture of its face;
 * once kept, they go to the free mode or to the wars.
 */
export class CreadorPersonaje {
  readonly el: HTMLElement;
  private readonly mandos: HTMLElement;
  private readonly lista: HTMLElement;
  private readonly nota: HTMLElement;
  private readonly nombre: HTMLInputElement;
  private readonly guardar: HTMLButtonElement;
  private estudio?: EstudioPersonaje;
  private hoja: Hoja = "cuerpo";
  private receta: Receta = normaliza(undefined);
  private id = "";
  /** Changes each time somebody else is brought to the table. */
  private mesa = 0;
  /** Changed since it was last kept. */
  private tocado = false;
  /** Kept, and their face's picture still to be taken: they do not leave to play without it. */
  private retratando = false;
  /** Waiting for a second tap to delete this one. */
  private borrando = false;

  constructor(root: HTMLElement, private readonly volver: () => void, private readonly jugar: (modo: "libre" | "guerras", id: string) => void) {
    this.el = document.createElement("div");
    this.el.className = "cp-pagina hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Crear personaje");
    this.el.innerHTML = `
      <header class="cp-cabeza"><button class="mc-redondo" data-volver aria-label="Volver" title="Volver">${GLIFO.volver}</button><h1>Tu personaje</h1>
        <button class="cp-boton" data-azar>${GLIFO.dado}<span>Al azar</span></button></header>
      <div class="cp-escena"><canvas aria-label="Vista del personaje: arrastra para girarlo" role="img"></canvas>
        <div class="cp-lista" role="group" aria-label="Personajes guardados"></div>
        <p class="cp-nota" role="status"></p>
          <div class="cp-jugar" role="group" aria-label="Jugar con este personaje"><button class="cp-boton" data-jugar="libre">${GLIFO.globo}<span>Modo libre</span></button><button class="cp-boton" data-jugar="guerras">${GLIFO.espadas}<span>Guerras</span></button></div></div></div>
      <div class="cp-taller">
        <div class="cp-hojas" role="group" aria-label="Partes del personaje">${HOJAS.map((h) => `<button data-hoja="${h.id}">${h.nombre}</button>`).join("")}</div>
        <div class="cp-mandos"></div>
        <footer class="cp-pie"><input class="cp-nombre" maxlength="${NOMBRE_MAX}" placeholder="Su nombre" aria-label="Nombre del personaje" />
          <button class="cp-boton" data-borrar aria-label="Borrar este personaje">${ICON.close}</button>
          <button class="mc-oro" data-guardar>Guardar</button></footer>
      </div>`;
    this.mandos = this.el.querySelector(".cp-mandos")!;
    this.lista = this.el.querySelector(".cp-lista")!;
    this.nota = this.el.querySelector(".cp-nota")!;
    this.nombre = this.el.querySelector(".cp-nombre")!;
    this.guardar = this.el.querySelector("[data-guardar]")!;
    root.appendChild(this.el);
    this.el.addEventListener("click", (e) => this.clic((e.target as HTMLElement).closest("button")));
    this.nombre.addEventListener("input", () => this.toca());
    this.mandos.addEventListener("input", (e) => {
      const t = e.target as HTMLInputElement;
      const v = Number(t.value);
      if (t.dataset.rasgo) this.cambia({ rasgos: { ...this.receta.rasgos, [t.dataset.rasgo as Rasgo]: v } });
      else if (t.dataset.altura !== undefined) {
        this.cambia({ alturaM: v });
        t.closest("label")!.querySelector("output")!.textContent = `${v.toFixed(2).replace(".", ",")} m`;
      }
    });
  }

  open(): void {
    this.el.classList.remove("hidden");
    this.di("");
    try {
      this.estudio ??= new EstudioPersonaje(this.el.querySelector("canvas")!);
    } catch (err) {
      console.warn("creador-personaje:", err);
      this.di("Este navegador no puede mostrar la vista en 3D.");
    }
    const l = personajesGuardados();
    this.carga(l.find((p) => p.id === this.id) ?? l[0]);
  }

  hide(): void {
    this.el.classList.add("hidden");
    this.retratando = false;
    if (!this.estudio) return;
    this.estudio.dispose();
    this.estudio = undefined;
    // A canvas whose context was let go does not give another.
    const c = this.el.querySelector("canvas")!;
    c.replaceWith(c.cloneNode());
  }

  /** One of the kept ones, or somebody new. */
  private carga(p?: PersonajeGuardado): void {
    this.mesa++;
    this.id = p?.id ?? "";
    this.receta = p?.receta ?? alAzar(Math.random);
    this.nombre.value = p?.nombre ?? "";
    this.tocado = !p;
    this.borrando = false;
    this.render();
    void this.muestra();
  }

  private toca(): void {
    this.tocado = true;
    this.borrando = false;
    this.pie();
  }

  private cambia(r: Partial<Receta>): void {
    this.receta = normaliza({ ...this.receta, ...r });
    this.toca();
    void this.muestra();
  }

  private async muestra(): Promise<void> {
    const e = this.estudio;
    if (!e) return;
    e.encuadra(this.hoja === "cara" || this.hoja === "pelo" ? "cara" : "cuerpo");
    const tarde = setTimeout(() => this.di("Cargando…"), 250);
    try {
      await e.viste(this.receta);
      if (this.nota.textContent === "Cargando…") this.di("");
    } catch (err) {
      console.warn("creador-personaje:", err);
      this.di("No se ha podido cargar esa pieza. Comprueba la conexión.");
    } finally {
      clearTimeout(tarde);
    }
  }

  private di(texto: string): void {
    this.nota.textContent = texto;
  }

  private render(): void {
    const r = this.receta;
    const chips = (titulo: string, campo: Campo, xs: readonly { readonly id: string; readonly nombre: string }[]) =>
      `<fieldset><legend>${titulo}</legend><div class="cp-chips">${xs.map((x) => `<button data-campo="${campo}" data-valor="${x.id}" aria-pressed="${r[campo] === x.id}">${x.nombre}</button>`).join("")}</div></fieldset>`;
    const colores = (titulo: string, campo: Campo, xs: readonly { readonly id: string; readonly nombre: string; readonly color: number }[]) =>
      `<fieldset><legend>${titulo}</legend><div class="cp-colores">${xs.map((x) => `<button data-campo="${campo}" data-valor="${x.id}" style="--muestra:${css(x.color)}" aria-label="${x.nombre}" title="${x.nombre}" aria-pressed="${r[campo] === x.id}"></button>`).join("")}</div></fieldset>`;
    const hojas: Record<Hoja, () => string> = {
      cuerpo: () =>
        chips("Cuerpo", "base", BASES) + chips("Complexión", "cuerpo", CUERPOS) +
        `<label class="cp-regla"><span>Altura <output>${r.alturaM.toFixed(2).replace(".", ",")} m</output></span><input type="range" data-altura min="${ALTURA.min}" max="${ALTURA.max}" step="0.01" value="${r.alturaM}" /></label>` +
        colores("Piel", "tono", TONOS),
      cara: () =>
        colores("Ojos", "ojos", COLORES_OJOS) + chips("Cejas", "cejas", CEJAS) + colores("Labios", "labios", LABIOS) +
        `<div class="cp-rasgos">${RASGOS.map((k) => `<label class="cp-regla"><span>${NOMBRE_RASGO[k]}</span><input type="range" data-rasgo="${k}" min="-1" max="1" step="0.05" value="${r.rasgos[k] ?? 0}" /></label>`).join("")}</div>`,
      pelo: () =>
        chips("Peinado", "pelo", [...PELOS[r.base], { id: SIN_PELO, nombre: "Sin pelo" }]) + colores("Color", "colorPelo", COLORES_PELO) + (r.base === "hombre" ? chips("Barba", "barba", BARBAS) : ""),
      ropa: () => chips("Ropa", "ropa", ROPAS),
    };
    this.mandos.innerHTML = hojas[this.hoja]();
    for (const b of this.el.querySelectorAll<HTMLElement>("[data-hoja]")) b.setAttribute("aria-pressed", String(b.dataset.hoja === this.hoja));
    this.pie();
  }

  private pie(): void {
    const l = personajesGuardados();
    this.guardar.disabled = !this.tocado || (!this.id && l.length >= PERSONAJES_MAX);
    this.guardar.textContent = this.tocado ? "Guardar" : "Guardado";
    const borrar = this.el.querySelector<HTMLElement>("[data-borrar]")!;
    borrar.hidden = !this.id;
    this.el.querySelector<HTMLElement>(".cp-jugar")!.hidden = !this.id || this.tocado || this.retratando;
    borrar.classList.toggle("si", this.borrando);
    borrar.innerHTML = this.borrando ? "¿Borrar?" : ICON.close;
    this.lista.innerHTML =
      l.map((p) => `<button data-id="${p.id}" aria-pressed="${p.id === this.id}" aria-label="${esc(p.nombre)}" title="${esc(p.nombre)}">${p.cara ? `<img src="${p.cara}" alt="" />` : GLIFO.persona}</button>`).join("") +
      (l.length && l.length < PERSONAJES_MAX ? `<button data-id="" aria-pressed="${!this.id}" aria-label="Crear otro personaje" title="Crear otro personaje">${GLIFO.mas}</button>` : "");
  }

  /** Kept at once, with the picture they had; their new one goes in when it is ready, if they are still here and as they were. */
  private async guarda(): Promise<void> {
    const { receta, mesa, estudio } = this;
    const lista = personajesGuardados();
    const id = this.id || idLibre(lista);
    const antes = lista.find((p) => p.id === id)?.cara;
    if (!guardaPersonaje({ id, nombre: this.nombre.value, receta, ...(antes ? { cara: antes } : {}) })) return this.di("No se ha podido guardar en este navegador.");
    this.id = id;
    this.nombre.value = personajesGuardados().find((p) => p.id === id)!.nombre;
    this.tocado = this.borrando = false;
    this.retratando = !!estudio;
    this.pie();
    this.di(`Guardado: ${this.nombre.value}`);
    await estudio?.viste(receta).catch(() => undefined);
    if (this.estudio === estudio) {
      this.retratando = false;
      this.pie();
    }
    if (!estudio || this.estudio !== estudio || this.mesa !== mesa || this.receta !== receta) return;
    const suyo = personajesGuardados().find((p) => p.id === id);
    if (suyo) guardaPersonaje({ ...suyo, cara: estudio.foto() });
    this.pie();
  }

  private clic(b: HTMLButtonElement | null): void {
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.volver !== undefined) return this.volver();
    if (d.jugar) return this.jugar(d.jugar as "libre" | "guerras", this.id);
    if (d.guardar !== undefined) return void this.guarda();
    this.di("");
    if (d.azar !== undefined) {
      this.cambia(alAzar(Math.random, { ropa: this.receta.ropa }));
      return this.render();
    }
    if (d.borrar !== undefined) {
      if (!this.borrando) return (this.borrando = true), this.pie();
      if (!borraPersonaje(this.id)) return this.di("No se ha podido borrar.");
      return this.carga(personajesGuardados()[0]);
    }
    if (d.id !== undefined) return this.carga(personajesGuardados().find((p) => p.id === d.id));
    if (d.hoja) {
      this.hoja = d.hoja as Hoja;
      this.render();
      this.mandos.scrollTop = 0;
      return void this.muestra();
    }
    if (!d.campo) return;
    this.cambia({ [d.campo as Campo]: d.valor });
    this.render();
    this.mandos.querySelector<HTMLElement>(`[data-campo="${d.campo}"][data-valor="${d.valor}"]`)?.focus({ preventScroll: true });
  }
}
