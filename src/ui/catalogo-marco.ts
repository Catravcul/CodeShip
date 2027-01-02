import { barraHtml, cabeceraHtml, conectarMarco } from "./marco";
import { GLIFO } from "./iconos-menu";
import { indicadorCarga, type EstadoCarga } from "./indicador-carga";
import "./catalogo-marco.css";

/**
 * How many models each catalogue has, for the categories' buttons without loading the others (each brings its
 * whole library). catalogo-marco.test.ts checks them against the catalogues.
 */
export const MODELOS = { animales: 217, personas: 34, guardianes: 101, edificios: 100 } as const;

export type CategoriaCatalogo = keyof typeof MODELOS;

export const CATEGORIAS_CATALOGO: readonly { readonly id: CategoriaCatalogo; readonly nombre: string; readonly href: string; readonly glifo: string }[] = [
  { id: "animales", nombre: "Animales", href: "?morfologia", glifo: GLIFO.huella },
  { id: "personas", nombre: "Personas", href: "?personas", glifo: GLIFO.persona },
  { id: "guardianes", nombre: "Guardianes", href: "?guardianes", glifo: GLIFO.escudo },
  { id: "edificios", nombre: "Edificios", href: "?edificios", glifo: GLIFO.edificio },
];

export interface OpcionesCatalogo {
  readonly categoria: CategoriaCatalogo;
  readonly nombres: readonly string[];
  readonly actual: number;
  /** Its parts, for a row of buttons under the search (the guardians': who is what); `elegir` gets the picked one. */
  readonly partes?: { readonly nombres: readonly string[]; readonly actual: number; elegir(i: number): void };
  elegir(i: number): void;
  /** The view's + and − (`f` > 1 comes closer). */
  acercar(f: number): void;
  /** «Volver a intentar», after a model could not be loaded. */
  reintentar?(): void;
  /** «Ver detalles» was pressed. */
  detalles(): void;
  /** The picture of number `i` for the strip, asked for once it is in sight; none, the category's glyph. */
  mini?(i: number): Promise<string | undefined> | string | undefined;
}

/** A sheet over the model (the details, the filters), with its ×. */
export interface HojaCatalogo {
  readonly el: HTMLElement;
  readonly abierta: boolean;
  poner(on: boolean): void;
}

export interface MarcoCatalogo {
  /** Where the gallery puts its canvas. */
  readonly lienzo: HTMLElement;
  /** The model's card: its name and data, its modes and what it can do. */
  readonly titulo: HTMLElement;
  readonly modo: HTMLElement;
  readonly opciones: HTMLElement;
  /** A line over the model (what is happening in it). */
  readonly rotulo: HTMLElement;
  /**
   * The wait for the model `nombre`: while there is one (or it failed), the scene is hidden and the indicator shows.
   */
  cargando(nombre: string, e: EstadoCarga | undefined): void;
  /** Whether the model turns by itself. */
  readonly gira: boolean;
  readonly ancho: number;
  readonly alto: number;
  hoja(cerrada?: () => void): HojaCatalogo;
  /** Called now and whenever the view's size changes. */
  alMedir(fn: () => void): void;
  /** Marks the current one in the strip (and slides it into the middle). */
  marcar(i: number): void;
  /** New names (a filter changed the list); `i` the current one. */
  poner(nombres: readonly string[], i: number): void;
}

const llano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Whether the card shows its data unfolded: there is room for them from the desktop design on. */
export const datosAbiertos = (): boolean => matchMedia("(min-width: 900px) and (min-height: 521px)").matches;

/** Slides a row until its picked button is in the middle, without moving anything else. */
export function centrar(fila: HTMLElement): void {
  const b = fila.querySelector<HTMLElement>(".on");
  if (b && !b.hidden) fila.scrollLeft += b.getBoundingClientRect().left - fila.getBoundingClientRect().left - (fila.clientWidth - b.offsetWidth) / 2;
}

/** A button of a card or a sheet. */
export function botonCatalogo(texto: string, on: boolean, fn: () => void): HTMLButtonElement {
  const b = Object.assign(document.createElement("button"), { className: `cm-b${on ? " on" : ""}`, textContent: texto });
  b.onclick = fn;
  return b;
}

/** The data of a card (name → value), foldable. */
export function datosHtml(datos: readonly (readonly [string, string])[]): string {
  return `<details class="cm-datos"${datosAbiertos() ? " open" : ""}><summary>Características</summary><dl>${datos.map(([k, v]) => `<dt>${k}:</dt><dd>${v}</dd>`).join("")}</dl></details>`;
}

/**
 * EL MARCO DE LOS CATÁLOGOS 3D (Berón 2026-12-26, docs/design/referencias/menus/catalogos.jpg; docs/design/portada.md):
 * el de los animales (morfologia-galeria.ts), las personas (personas-galeria.ts), los guardianes, insignias y Wendigos
 * (guardianes-galeria.ts) y los edificios (edificios-galeria.ts). Las categorías con sus modelos de verdad, el buscador, el modelo en medio con sus mandos, su ficha a la derecha
 * (debajo, en el móvil) y al pie la tira con todos los de la categoría (Berón 2026-12-25: «las galerías deben permitirme
 * navegar rápidamente de uno a otro»). Cada catálogo pone su escena y sus datos; el marco no sabe de Three.js.
 */
export function montarCatalogo(o: OpcionesCatalogo): MarcoCatalogo {
  const cat = CATEGORIAS_CATALOGO.find((c) => c.id === o.categoria)!;
  const boton = (id: string, glifo: string, texto: string) => `<button class="mc-redondo" data-vista="${id}" aria-label="${texto}" title="${texto}">${glifo}</button>`;
  document.body.innerHTML = "";
  const el = document.createElement("div");
  el.className = "cm";
  el.innerHTML = `${cabeceraHtml("catalogos")}
    <main class="cm-cuerpo">
      <section class="cm-lado">
        <h1>Catálogos 3D</h1><p class="cm-lema">Descubre y explora los modelos del mundo de CastLove.</p>
        <nav class="cm-categorias" aria-label="Categorías">${CATEGORIAS_CATALOGO.map((c) => `<a href="${c.href}"${c.id === cat.id ? ' class="on" aria-current="page"' : ""}>${c.glifo}<span><b>${c.nombre}</b><small>${MODELOS[c.id]} modelos</small></span></a>`).join("")}</nav>
        <label class="cm-buscar">${GLIFO.lupa}<input type="search" placeholder="Buscar modelo…" aria-label="Buscar modelo" autocomplete="off" /></label>${o.partes ? '<div class="cm-partes" role="group" aria-label="Qué se ve"></div>' : ""}
      </section>
      <section class="cm-escena" aria-label="Vista 3D"><div class="cm-lienzo"></div><p class="cm-rotulo"></p>
        <button class="cm-paso cm-antes" data-paso="-1" aria-label="Modelo anterior">${GLIFO.anterior}</button><button class="cm-paso cm-despues" data-paso="1" aria-label="Modelo siguiente">${GLIFO.siguiente}</button>
        <div class="cm-mandos">${boton("girar", GLIFO.girar, "Que gire solo")}${boton("acercar", GLIFO.acercar, "Acercar")}${boton("alejar", GLIFO.alejar, "Alejar")}${boton("ampliar", GLIFO.ampliar, "Ver solo el modelo")}</div>
      </section>
      <aside class="cm-ficha"><div class="cm-titulo"></div><div class="cm-modo"></div><div class="cm-opciones"></div><button class="cm-detalles">${GLIFO.info}Ver detalles</button></aside>
      <nav class="cm-tira" aria-label="Todos los modelos"></nav>
    </main>${barraHtml("catalogos")}`;
  document.body.appendChild(el);
  conectarMarco(el);
  const uno = <T extends HTMLElement = HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const lienzo = uno(".cm-lienzo");
  const tira = uno(".cm-tira");
  const buscar = uno<HTMLInputElement>(".cm-buscar input");
  o.partes?.nombres.forEach((n, i) => {
    const b = botonCatalogo(n, i === o.partes!.actual, () => {
      for (const x of b.parentElement!.children) x.classList.toggle("on", x === b), x.setAttribute("aria-pressed", String(x === b));
      buscar.value = "";
      centrar(uno(".cm-partes"));
      o.partes!.elegir(i);
    });
    b.setAttribute("aria-pressed", String(i === o.partes!.actual));
    uno(".cm-partes").appendChild(b);
  });
  if (o.partes?.actual) centrar(uno(".cm-partes"));
  let botones: HTMLButtonElement[] = [];
  let cur = -1;
  let gira = true;

  const vistos = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        vistos.unobserve(e.target);
        const b = e.target as HTMLButtonElement;
        void Promise.resolve(o.mini?.(botones.indexOf(b))).then((src) => {
          if (src) b.querySelector("i")!.replaceWith(Object.assign(document.createElement("img"), { src, alt: "" }));
        });
      }
    },
    { root: tira, rootMargin: "0px 160px" },
  );

  const marcar = (i: number): void => {
    botones[cur]?.classList.remove("on");
    botones[cur]?.removeAttribute("aria-current");
    cur = i;
    const b = botones[i];
    if (!b) return;
    b.classList.add("on");
    b.setAttribute("aria-current", "true");
    // Centred in the strip without moving the page.
    centrar(tira);
  };
  const filtrar = (): void => {
    const q = llano(buscar.value.trim());
    for (const b of botones) b.hidden = !!q && !llano(b.title).includes(q);
  };
  const poner = (ns: readonly string[], i: number): void => {
    vistos.disconnect();
    tira.innerHTML = "";
    cur = -1;
    botones = ns.map((n, k) => {
      const b = Object.assign(document.createElement("button"), { title: n, innerHTML: `<i aria-hidden="true">${cat.glifo}</i><span></span>` });
      b.querySelector("span")!.textContent = n;
      b.onclick = () => o.elegir(k);
      tira.appendChild(b);
      vistos.observe(b);
      return b;
    });
    filtrar();
    marcar(i);
  };
  buscar.addEventListener("input", filtrar);
  buscar.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const i = botones.findIndex((b) => !b.hidden);
    if (buscar.value.trim() && i >= 0) o.elegir(i);
    buscar.blur();
  });
  /** The next model at that side, among those the search leaves in the strip. */
  const pasar = (d: number): void => {
    const n = botones.length;
    for (let k = 1; k < n; k++) {
      const i = (cur + d * k + n * k) % n;
      if (!botones[i]!.hidden) return o.elegir(i);
    }
  };
  uno(".cm-escena").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-paso], [data-vista]");
    if (!b) return;
    if (b.dataset.paso) return pasar(Number(b.dataset.paso));
    if (b.dataset.vista === "girar") {
      gira = !gira;
      b.setAttribute("aria-pressed", String(gira));
    } else if (b.dataset.vista === "ampliar") b.setAttribute("aria-pressed", String(el.classList.toggle("cm-amplia")));
    else o.acercar(b.dataset.vista === "acercar" ? 1.25 : 0.8);
  });
  uno('[data-vista="girar"]').setAttribute("aria-pressed", "true");
  uno(".cm-detalles").addEventListener("click", () => o.detalles());
  poner(o.nombres, o.actual);
  const espera = indicadorCarga(() => o.reintentar?.());
  lienzo.after(espera.el);

  return {
    lienzo,
    titulo: uno(".cm-titulo"),
    modo: uno(".cm-modo"),
    opciones: uno(".cm-opciones"),
    rotulo: uno(".cm-rotulo"),
    cargando(nombre, e) {
      lienzo.style.visibility = uno(".cm-rotulo").style.visibility = e ? "hidden" : "";
      espera.poner(nombre, e);
    },
    get gira() {
      return gira;
    },
    get ancho() {
      return Math.max(1, lienzo.clientWidth);
    },
    get alto() {
      return Math.max(1, lienzo.clientHeight);
    },
    hoja(cerrada) {
      const caja = document.createElement("div");
      caja.className = "cm-hoja";
      caja.hidden = true;
      caja.innerHTML = `<button class="mc-redondo" aria-label="Cerrar">×</button><div></div>`;
      uno(".cm-cuerpo").appendChild(caja);
      const poner = (on: boolean): void => {
        caja.hidden = !on;
        // On a sideways phone the body scrolls, and the sheet covers its top.
        if (on) uno(".cm-cuerpo").scrollTop = 0;
      };
      caja.querySelector("button")!.onclick = () => {
        poner(false);
        cerrada?.();
      };
      return {
        el: caja.querySelector("div")!,
        get abierta() {
          return !caja.hidden;
        },
        poner,
      };
    },
    alMedir(fn) {
      new ResizeObserver(fn).observe(lienzo);
      fn();
    },
    marcar,
    poner,
  };
}
