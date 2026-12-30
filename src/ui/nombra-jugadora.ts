import { conNombre, jugadoraPropia } from "@modules/personajes/application/jugadora";

const ATRIBUTOS = ["aria-label", "title", "alt", "placeholder"];

function nombra(n: Node): void {
  if (n instanceof Text) {
    const t = conNombre(n.data);
    if (t !== n.data) n.data = t;
    return;
  }
  if (!(n instanceof Element)) return;
  for (const a of ATRIBUTOS) {
    const v = n.getAttribute(a);
    const t = v && conNombre(v);
    if (t && t !== v) n.setAttribute(a, t);
  }
}

function nombraTodo(raiz: Node): void {
  nombra(raiz);
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (w.nextNode()) nombra(w.currentNode);
}

let puesto = false;
/**
 * THE TEXTS NAME WHOM IS PLAYED (docs/design/creador-personajes.md §3): the missions, lessons and notices are written
 * with Doménica's name; with a character of the player's own, whatever reaches the page says theirs, and nothing speaks to them in the feminine. In one place, as a
 * game starts (boot.ts), so that no text has to remember it. What is drawn on a canvas (signs, labels) calls
 * `conNombre` itself.
 */
export function nombraJugadora(): void {
  if (puesto || !jugadoraPropia()) return;
  puesto = true;
  nombraTodo(document.body);
  new MutationObserver((cambios) => {
    for (const c of cambios) {
      if (c.type === "childList") c.addedNodes.forEach(nombraTodo);
      else nombra(c.target);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
}
