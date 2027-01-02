import "./indicador-carga.css";

/** What the indicator needs to know of a wait (adapters/three/descarga.ts `Avance`). */
export interface EstadoCarga {
  readonly parte: number;
  readonly leidos: number;
  readonly total?: number;
  readonly texturas?: { readonly hechas: number; readonly de: number };
  readonly fallo: boolean;
}

export interface IndicadorCarga {
  readonly el: HTMLElement;
  /** `nombre`: what is coming; no state, it goes. */
  poner(nombre: string, e: EstadoCarga | undefined): void;
}

const mb = (b: number): string => (b / 1e6).toLocaleString("es", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** The line under the tree: how much has arrived, of how much. */
export function textoCarga(e: EstadoCarga): string {
  if (e.parte >= 1) return e.texturas ? `Texturas: ${e.texturas.hechas} de ${e.texturas.de}` : "Preparando el modelo…";
  if (!e.leidos) return "Conectando…";
  return e.total ? `${mb(e.leidos)} de ${mb(e.total)} MB` : `${mb(e.leidos)} MB`;
}

/** CastLove's tree (the brand's, iconos-menu.ts, without its medal), one of the leaves that make it round. */
const ARBOL = `<svg viewBox="6 5 52 54" fill="none" stroke="currentColor" stroke-linecap="round"><path stroke-width="3.6" d="M32 48V30"/><path stroke-width="2.2" d="M32 34c-2-6-8-7-12-11M32 33c2-6 8-7 12-11M32 30c0-6-3-9-5-14M32 28c0-5 3-8 5-12M25 27c-4 0-8 1-11 3M39 27c4 0 8 1 11 3"/><path stroke-width="1.8" d="M32 47c-3 4-8 4-12 7M32 47c3 4 8 4 12 7M32 47v9M30 47c-5 1-10 0-14 2M34 47c5 1 10 0 14 2"/><g fill="currentColor" stroke="none"><circle cx="19" cy="21" r="3.4"/><circle cx="45" cy="21" r="3.4"/><circle cx="26" cy="14" r="3.6"/><circle cx="38" cy="14" r="3.6"/><circle cx="32" cy="11" r="3"/><circle cx="13" cy="30" r="3"/><circle cx="51" cy="30" r="3"/><circle cx="24" cy="24" r="2.6"/><circle cx="40" cy="24" r="2.6"/><circle cx="32" cy="20" r="3.4"/><circle cx="18" cy="35" r="2.2"/><circle cx="46" cy="35" r="2.2"/></g></svg>`;

/**
 * EL INDICADOR DE CARGA DE UN MODELO (Berón 2026-12-26; docs/design/portada.md, «La carga de un modelo»): el árbol dorado
 * de CastLove girando en 3D sobre su pedestal, con un aro que se llena con lo que ha llegado de verdad, y un aviso con
 * «Volver a intentar» si falla. Solo CSS y SVG: sale al momento, y sigue girando mientras el modelo se monta.
 */
export function indicadorCarga(reintentar: () => void): IndicadorCarga {
  const el = document.createElement("div");
  el.className = "ic";
  el.hidden = true;
  el.innerHTML = `<div class="ic-escena" aria-hidden="true"><svg class="ic-aro" viewBox="0 0 120 120"><circle class="ic-disco" cx="60" cy="60" r="46"/><circle cx="60" cy="60" r="54"/><circle class="ic-lleno" cx="60" cy="60" r="54" pathLength="100"/></svg><div class="ic-arbol">${ARBOL.repeat(4)}</div></div>
    <p class="ic-que"></p><p class="ic-cuanto"></p><button class="cm-b">Volver a intentar</button>`;
  const uno = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const que = uno(".ic-que");
  const aviso = (rol: string, texto: string) => {
    el.setAttribute("role", rol);
    el.setAttribute("aria-label", texto);
  };
  const cuanto = uno(".ic-cuanto");
  const lleno = uno<SVGCircleElement>(".ic-lleno");
  uno("button").addEventListener("click", reintentar);
  let ultimo = "";
  return {
    el,
    poner(nombre, e) {
      const pct = e ? Math.floor(e.parte * 100) : 0;
      const texto = e && (e.fallo ? "Comprueba la conexión." : textoCarga(e));
      const clave = e ? `${nombre}|${e.fallo}|${pct}|${texto}` : "";
      if (clave === ultimo) return;
      ultimo = clave;
      el.hidden = !e;
      if (!e) return;
      el.classList.toggle("ic-fallo", e.fallo);
      // The name is in the card beside it; here, only for who does not see the tree.
      if (e.fallo) aviso("alert", `No se pudo cargar: ${nombre}`);
      else aviso("progressbar", `Cargando: ${nombre}`);
      el.setAttribute("aria-valuenow", String(pct));
      que.textContent = e.fallo ? "No se pudo cargar" : `Cargando… ${pct} %`;
      cuanto.textContent = texto!;
      lleno.style.strokeDashoffset = String(100 - pct);
    },
  };
}
