import "./formacion-window.css";
import { nodosDeFormacion } from "@modules/magia/data/formacion";
import { estadoDe, hijos, tablaDeFormacion, type EstadoNodo, type NodoFormacion } from "@modules/magia/domain/formacion";
import { CATALOGOS, grupoDe } from "./spell-pad-model";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** A tile of the table and its gaps (px). */
const W = 50;
const H = 56;
const GX = 8;
const GY = 18;
const ESTADO: Readonly<Record<EstadoNodo, string>> = { tienes: "Lo tienes", "al-alcance": "Al alcance: ya tienes lo que pide", lejos: "Lejos: antes, lo de su rama" };

/**
 * LA FORMACIÓN (T78; Berón 2026-12-11, D102: «una modal de formación que muestre los hechizos como un árbol… se puede
 * ver los que tenemos agregados y al hacerles clic vemos su descripción»). A full-screen window (like Misiones: its
 * header with × of 44 px, Escape closes it; the pad and the menu hide under it) opened from the grimorio's root
 * («Formación», ui/spell-pad.ts). The spells and their choices are a TABLE inspired by the periodic one (D99): one block
 * of columns per family (the grimorio's catalogues), one row per level of the tree, each tile with its two-letter symbol;
 * lines join each one to what it needs. Lit: she has it; outlined: within reach; dim: far. A tap shows, under the
 * table, what it does, who teaches it and its branch — plain text, no card (D70). Data: magia/data/formacion.ts.
 */
export class FormacionWindow {
  private static one: FormacionWindow | undefined;
  readonly el: HTMLElement;
  private conoce: (clave: string) => boolean = () => false;
  private nodos: readonly NodoFormacion[] = [];
  private sel: string | undefined;
  private onClose: (() => void) | undefined;

  static abrir(conoce: (clave: string) => boolean, onClose?: () => void): FormacionWindow {
    const w = (FormacionWindow.one ??= new FormacionWindow());
    w.open(conoce, onClose);
    return w;
  }
  static get abierta(): boolean {
    return !!FormacionWindow.one?.visible;
  }

  private constructor() {
    this.el = document.createElement("div");
    this.el.className = "formacion hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Formación: el árbol de los hechizos");
    document.body.appendChild(this.el);
    this.el.addEventListener("click", (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
      if (!t) return;
      if (t.dataset.act === "close") this.close();
      else if (t.dataset.act === "nodo") this.elegir(t.dataset.id!);
    });
    // Over the grimorio: its keys (Escape, the digits) are this window's while it is open.
    window.addEventListener(
      "keydown",
      (e) => {
        if (!this.visible) return;
        e.stopImmediatePropagation();
        if (e.code === "Escape" || e.code === "Backspace") this.close();
      },
      true,
    );
  }

  get visible(): boolean {
    return !this.el.classList.contains("hidden");
  }

  open(conoce: (clave: string) => boolean, onClose?: () => void): void {
    this.conoce = conoce;
    this.onClose = onClose;
    this.nodos = nodosDeFormacion(grupoDe);
    this.sel ??= this.nodos[0]?.id;
    this.el.classList.remove("hidden");
    document.body.classList.add("in-formacion");
    this.render();
  }

  close(): void {
    if (!this.visible) return;
    this.el.classList.add("hidden");
    document.body.classList.remove("in-formacion");
    this.onClose?.();
  }

  private elegir(id: string): void {
    this.sel = id;
    for (const b of this.el.querySelectorAll<HTMLElement>(".fo-tile")) b.classList.toggle("sel", b.dataset.id === id);
    const d = this.el.querySelector(".fo-desc");
    if (d) d.innerHTML = this.descHtml(id);
  }

  private render(): void {
    const familias = CATALOGOS.map((c) => c.id);
    const t = tablaDeFormacion(this.nodos, familias);
    const por = new Map(this.nodos.map((n) => [n.id, n]));
    const en = new Map(t.casillas.map((c) => [c.id, c]));
    const x = (col: number) => col * (W + GX) + GX;
    const y = (fila: number) => fila * (H + GY) + 30;
    const anchoT = x(t.cols);
    const altoT = y(t.filas);
    const tienes = this.nodos.filter((n) => this.conoce(n.clave)).length;
    // The lines: from the bottom of what it needs to the top of it.
    const lineas = this.nodos
      .filter((n) => n.padre && en.has(n.padre))
      .map((n) => {
        const a = en.get(n.padre!)!;
        const b = en.get(n.id)!;
        const ax = x(a.col) + W / 2;
        const ay = y(a.fila) + H;
        const bx = x(b.col) + W / 2;
        const by = y(b.fila);
        const on = this.conoce(n.clave) && this.conoce(por.get(n.padre!)!.clave);
        return `<path d="M${ax} ${ay} C${ax} ${ay + GY / 2}, ${bx} ${by - GY / 2}, ${bx} ${by}" class="${on ? "on" : ""}"/>`;
      })
      .join("");
    const cabeceras = t.bloques
      .map((b) => {
        const c = CATALOGOS.find((k) => k.id === b.familia)!;
        return `<div class="fo-fam fam-${b.familia}" style="left:${x(b.col)}px;width:${b.ancho * (W + GX) - GX}px" title="${esc(c.titulo)}">${esc(c.nombre)}</div>`;
      })
      .join("");
    const tiles = this.nodos
      .map((n) => {
        const c = en.get(n.id)!;
        const e = estadoDe(n, this.nodos, this.conoce);
        return `<button class="fo-tile ${e} fam-${n.familia}${n.id === this.sel ? " sel" : ""}" data-act="nodo" data-id="${esc(n.id)}" style="left:${x(c.col)}px;top:${y(c.fila)}px" aria-label="${esc(`${n.nombre}: ${ESTADO[e]}`)}"><i>${n.nivel}</i><b>${esc(n.simbolo)}</b><span>${esc(n.corto)}</span></button>`;
      })
      .join("");
    this.el.innerHTML = `
      <div class="fo-head"><b>Formación</b><span>${tienes} de ${this.nodos.length} · columnas: familias · filas: nivel</span><button class="x" data-act="close" aria-label="Cerrar la formación">×</button></div>
      <p class="fo-ley"><i class="tienes"></i> lo tienes <i class="al-alcance"></i> al alcance <i class="lejos"></i> lejos · las líneas: de lo que pide a lo que abre</p>
      <div class="fo-tabla"><div class="fo-lienzo" style="width:${anchoT}px;height:${altoT}px">${cabeceras}<svg width="${anchoT}" height="${altoT}" aria-hidden="true">${lineas}</svg>${tiles}</div></div>
      <div class="fo-desc" aria-live="polite">${this.sel ? this.descHtml(this.sel) : ""}</div>`;
  }

  /** What a tile says when tapped: plain lines, no card. */
  private descHtml(id: string): string {
    const n = this.nodos.find((x) => x.id === id);
    if (!n) return "";
    const e = estadoDe(n, this.nodos, this.conoce);
    const padre = n.padre ? this.nodos.find((x) => x.id === n.padre) : undefined;
    const abre = hijos(n.id, this.nodos);
    const fam = CATALOGOS.find((c) => c.id === n.familia)?.nombre ?? n.familia;
    return `<h3><b>${esc(n.simbolo)}</b> ${esc(n.nombre)}${n.nota ? ` <small>${esc(n.nota)}</small>` : ""}</h3>
      <p class="fo-estado ${e}">${ESTADO[e]} · ${esc(fam)}, nivel ${n.nivel}</p>
      <p>${esc(n.que)}</p>
      ${n.ensena ? `<p><em>Lo enseña:</em> ${esc(n.ensena)}.</p>` : ""}
      ${n.origen ? `<p class="fo-origen">${esc(n.origen)}</p>` : ""}
      <p><em>Rama:</em> ${padre ? `viene de «${esc(padre.nombre)}»${n.porque ? ` (${esc(n.porque)})` : ""}` : "una raíz: no pide nada antes"}${abre.length ? `; abre ${abre.map((h) => `«${esc(h.nombre)}»`).join(", ")}` : ""}.</p>`;
  }
}
