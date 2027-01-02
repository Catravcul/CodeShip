import { claveOpcion, type Hechizo, type OpcionHechizo } from "../domain/grimorio";
import { arbolDeFormacion, type NodoBase, type NodoFormacion } from "../domain/formacion";
import { TALLAS, TALLA_NATURAL } from "../domain/talla";
import { ELEMENTALES } from "../domain/elementales";
import { CAMBIO_DE_FORMA, ELEMENTAL, HECHIZOS, TALLA } from "./hechizos";
import { GRUPOS_FORMA, formasDelGrupo } from "./formas";
import { PODEROSOS } from "@modules/sanctuary-one/data/poderosos";
import { MAESTROS_S1 } from "@modules/sanctuary-one/data/maestros";
import { MAESTROS_TIERRA } from "@modules/maestros/data/earth-medium";
import { MAESTROS_NUBES } from "@modules/maestros/data/nubes";
import { MAESTROS_POLO } from "@modules/maestros/data/polo";
import { MAESTROS_SABANA } from "@modules/maestros/data/sabana";
import { MAESTROS, MAESTROS_S2 } from "@modules/aerial-sanctuary/data/maestros";

/**
 * EL ÁRBOL DE LA FORMACIÓN (T78, D102): de qué cuelga cada hechizo y cada opción. NUESTRO (ficción, licencia de juego):
 * Cold Sanctuary no tiene ramas de hechizos; estas siguen lo que pide un cuerpo antes de lo siguiente.
 *
 * T82 (D107): Rastrear, Impulso, Cuidar, Elemental y Talla son un hechizo con botones de opción y ranges; sus opciones
 * aquí son las maneras que enseña cada especie (qué botón abren y hasta dónde sube el range). Nutrir ← Cuidar.
 *
 * - **Raíces**: Talla, Impulso, Cuidar y Rastrear (lo primero que se aprende: la recepción del 3 enseña la talla; las
 *   especies, sus maneras de rastrear, de moverse y de cuidarse).
 * - **Ramas de los hechizos** (`REQUISITO`): Volar ← Impulso (primero moverse deprisa, luego despegar); Cambio de forma ←
 *   Talla (primero cambiar de tamaño, luego de cuerpo); Seis manos ← Impulso; Rumbo de la danza ← Rastrear (saber dónde
 *   están antes de saber ir); Aire de las cumbres ← Volar (se nota arriba); Elemental ← Volar (los maestros lo enseñan en
 *   el aire, sobre el mar: D7).
 * - **Ramas de las opciones** (reglas, no listas: una opción nueva entra sola): Rastrear, una rama por lo que marca
 *   (personas, animales, todos), de más cerca a más lejos; Impulso, una por dónde (tierra o agua), de menos a más;
 *   Cuidar, una por la necesidad (calma, compañía, forma física); Elemental, tierra → agua → aire → fuego (de lo más
 *   quieto a lo más vivo); Talla, Gigante → Colosal e Insecto; Cambio de forma, sus grupos de formas.
 *
 * La ventana (ui/formacion-window.ts) los enseña como una tabla periódica (domain/formacion.ts `tablaDeFormacion`).
 * `formacion.test.ts` comprueba que todo hechizo y toda opción del catálogo está en el árbol.
 */
export const REQUISITO: Readonly<Record<string, string>> = {
  volar: "impulso",
  "cambio-de-forma": "talla",
  "seis-manos": "impulso",
  "rumbo-de-la-danza": "rastrear",
  "aire-de-las-cumbres": "volar",
  elemental: "volar",
  nutrir: "cuidar",
  abismo: "impulso",
  luz: "rastrear",
  ecovision: "luz",
};
const PORQUE_HECHIZO: Readonly<Record<string, string>> = {
  volar: "primero moverse deprisa, luego despegar",
  "cambio-de-forma": "primero cambiar de tamaño, luego de cuerpo",
  "seis-manos": "primero el cuerpo rápido, luego más manos",
  "rumbo-de-la-danza": "primero saber dónde están, luego saber ir",
  "aire-de-las-cumbres": "el aire de las cumbres se nota volando",
  elemental: "los maestros lo enseñan en el aire, sobre el mar (D7)",
  nutrir: "primero cuidar el cuerpo, luego llenarle el estómago",
  abismo: "primero nadar deprisa, luego bajar al fondo",
  luz: "primero ver lo que hay alrededor, luego alumbrarlo",
  ecovision: "primero ver con luz, luego sin ella: con el eco (D10)",
};
const RAMA: Readonly<Record<string, string>> = { personas: "de las personas", animales: "de los animales", seres: "de todos los seres", tierra: "de tierra", agua: "del agua", calma: "de la calma", compania: "de la compañía", forma: "de la forma física" };
const ORDEN_ELEMENTOS = ["tierra", "agua", "aire", "fuego"];

/** Quien enseña algo, en palabras: su nombre y su papel, y cómo se aprende. */
export function quienEnsena(id: string): string | undefined {
  const p = PODEROSOS.find((x) => x.id === id);
  if (p) return `${p.el}, poderoso del santuario 1, al quedar vinculados en su duelo amistoso`;
  const m1 = MAESTROS_S1.find((x) => x.id === id);
  if (m1) return `${m1.el}, de los maestros del santuario 1: acércate y pídeselo`;
  const fauna = [...MAESTROS_SABANA.map((m) => ({ m, donde: "de la Sabana, en el santuario 1" })), ...MAESTROS_POLO.map((m) => ({ m, donde: "del polo, en el santuario 1" })), ...MAESTROS_TIERRA.map((m) => ({ m, donde: "de earth medio, en el santuario 1" })), ...MAESTROS_NUBES.map((m) => ({ m, donde: "de las nubes, en el santuario 3" }))].find((x) => x.m.id === id);
  if (fauna) return `${fauna.m.nombre.replace(/^[EL]/, (c) => c.toLowerCase())}, de los maestros ${fauna.donde}: supera su lección junto a los suyos`;
  const m2 = MAESTROS_S2.find((x) => x.id === id);
  if (m2) return `${m2.nombre}, de los maestros del santuario 2`;
  const m3 = MAESTROS.find((x) => x.id === id);
  if (m3) return `${m3.nombre}, de los maestros del santuario 3 (encargado de su puesto), al quedar vinculados en su duelo`;
  return undefined;
}

/** Quién enseña un hechizo entero (los que no enseña una especie). */
const ENSENA_HECHIZO: Readonly<Record<string, string>> = {
  talla: "la recepción del santuario 3, al llegar",
  volar: "la recepción del santuario 3, al llegar, con la talla",
  "cambio-de-forma": "los maestros (lo usan cada día para su forma humana) y la abeja hechicera; tú, con el grimorio magnate",
  rastrear: "cada especie, su manera (abajo); entero, la abeja hechicera o el grimorio magnate",
  impulso: "cada especie, su manera (abajo); entero, la abeja hechicera o el grimorio magnate",
  cuidar: "cada especie, su manera (abajo); entero, la abeja hechicera o el grimorio magnate",
  elemental: "los maestros, sobre el mar, elemento a elemento; cualquiera que lo sepa (D1)",
  nutrir: "cualquiera que lo sepa (D1): la abeja hechicera; tú, con el grimorio magnate",
  abismo: "los hechiceros: los maestros del santuario 2 te lo enseñan al salir nadando por la compuerta de arriba; tú, con el grimorio magnate",
  luz: "los hechiceros: los maestros del santuario 2 te la enseñan al salir nadando por la compuerta de arriba; tú, con el grimorio magnate",
  ecovision: "los hechiceros: los maestros del santuario 2 te la enseñan al salir nadando por la compuerta de arriba, con la Luz; tú, con el grimorio magnate",
};

const QUIEN: Readonly<Record<string, string>> = { personas: "las personas (los integrantes)", animales: "los animales", seres: "todos los seres" };
const QUIEN_CORTO: Readonly<Record<string, string>> = { personas: "personas", animales: "animales", seres: "todos" };
const NECESIDAD: Readonly<Record<string, string>> = { calma: "tu calma", compania: "tu compañía (sentirte acompañada)", forma: "tu forma física" };
const coma = (v: number) => String(v).replace(".", ",");
const alcance = (m: number) => (m < 1000 ? `${m} m` : `${coma(m / 1000)} km`);

const xx = (v: number) => `×${coma(v)}`;
/** T82 (D107): el botón que abre cada necesidad en «Cuidar». */
const BOTON_NECESIDAD: Readonly<Record<string, string>> = { calma: "Calma", compania: "Compañía", forma: "Salud" };

/**
 * Lo que hace una opción, claro (D102: «no las consigo entender por el nombre»). T82 (D107): ya no es un botón suelto,
 * es una manera que se aprende de una especie: dice qué botón abre y hasta dónde sube el range del hechizo.
 */
function queHaceOpcion(h: Hechizo, o: OpcionHechizo): { que: string; nota?: string; rama?: string } {
  const m = o.mundo;
  if (m?.tipo === "revelar") {
    const boton = m.que === "personas" ? "el botón Personas" : m.que === "animales" ? "un botón por cada especie de animal" : "el botón Personas y uno por cada especie de animal";
    return { que: `Marca con un haz de luz a ${QUIEN[m.que]} a menos de ${alcance(m.radioM)}, durante ${m.segundos} s, y dice cuántos hay y el más cercano. Aprenderla da a «Rastrear» ${boton} y sube su range de alcance hasta ${alcance(m.radioM)}.`, nota: `${QUIEN_CORTO[m.que]} · ${alcance(m.radioM)}`, rama: m.que };
  }
  if (m?.tipo === "cuerpo") {
    const partes = [m.paso && m.paso > 1 ? `andas ×${coma(m.paso)} más deprisa` : "", m.nado && m.nado > 1 ? `nadas ×${coma(m.nado)} más deprisa` : ""].filter(Boolean);
    const tierra = (m.paso ?? 1) >= (m.nado ?? 1);
    const botones = [m.paso && m.paso > 1 ? `Correr (hasta ${xx(m.paso)})` : "", m.nado && m.nado > 1 ? `Nadar (hasta ${xx(m.nado)})` : ""].filter(Boolean).join(" y ");
    return { que: `Durante ${m.segundos} s ${partes.join(" y ")} (un aro de su color gira a tus pies). Aprenderla da a «Impulso» el botón ${botones}: su range de velocidad llega hasta ahí.`, nota: partes.join(" · ").replace(/ más deprisa/g, ""), rama: tierra ? "tierra" : "agua" };
  }
  if (m?.tipo === "cuidar") return { que: `Cuida ${NECESIDAD[m.que] ?? m.que} y te dice cuánto cambió. Aprenderla da a «Cuidar» el botón ${BOTON_NECESIDAD[m.que] ?? m.que}; cuánto llena lo dice su range de intensidad.`, nota: m.que === "compania" ? "compañía" : m.que === "forma" ? "forma física" : "calma", rama: m.que };
  if (m?.tipo === "elemental") return { que: `Lanza ${ELEMENTALES[m.elemento].como} desde tus manos hacia donde miras, en cualquier sitio. Aprenderlo da a «Elemental» el botón ${ELEMENTALES[m.elemento].nombre}; su tamaño y hasta dónde vuela (de 10 a 90 m), los ranges de intensidad y alcance.` };
  return { que: o.efecto || h.efecto };
}

/** Cuántas opciones encadena una rama antes de seguir en otra columna. */
const CADENA = 9;
/** Los nodos de un hechizo con opciones: cada rama encadena sus opciones (la primera cuelga del hechizo). */
function nodosDeOpciones(h: Hechizo, familia: string): NodoBase[] {
  const ops = h.opciones ?? [];
  const info = ops.map((o) => ({ o, ...queHaceOpcion(h, o) }));
  const peso = (o: OpcionHechizo) => (o.mundo?.tipo === "revelar" ? o.mundo.radioM : o.mundo?.tipo === "cuerpo" ? Math.max(o.mundo.paso ?? 1, o.mundo.nado ?? 1) : 0);
  let orden = info;
  if (h.id === ELEMENTAL.id) orden = [...info].sort((a, b) => ORDEN_ELEMENTOS.indexOf(a.o.id) - ORDEN_ELEMENTOS.indexOf(b.o.id));
  else if (info.some((x) => x.rama)) orden = [...info].sort((a, b) => (a.rama ?? "").localeCompare(b.rama ?? "") || peso(a.o) - peso(b.o));
  const ultimo = new Map<string, string>();
  const enRama = new Map<string, number>();
  return orden.map(({ o, que, nota, rama }) => {
    // A branch longer than `CADENA` goes on in another column (the table keeps its ten rows on a phone).
    const n = rama === undefined ? 0 : (enRama.get(rama) ?? 0);
    if (rama !== undefined) enRama.set(rama, n + 1);
    const r = h.id === ELEMENTAL.id ? "elemento" : rama === undefined ? o.id : `${rama}#${Math.floor(n / CADENA)}`;
    const padre = ultimo.get(r) ?? h.id;
    const id = claveOpcion(h.id, o.id);
    ultimo.set(r, id);
    const quien = o.ensena ? quienEnsena(o.ensena) : undefined;
    return {
      id,
      nombre: o.nombre,
      corto: o.corto,
      familia,
      padre,
      que,
      ...(nota ? { nota } : {}),
      ...(quien ? { ensena: quien } : h.id === ELEMENTAL.id ? { ensena: ENSENA_HECHIZO.elemental! } : {}),
      clave: id,
      ...(o.mundo?.tipo !== "elemental" && o.efecto ? { origen: `De su especie: ${o.efecto}.` } : {}),
      porque: padre === h.id ? `la primera manera de «${h.nombre}» en su rama` : h.id === ELEMENTAL.id ? "de lo más quieto a lo más vivo: tierra, agua, aire, fuego" : `sigue la rama ${RAMA[rama ?? ""] ?? "de su especie"}: de menos a más`,
    };
  });
}

/** Las tallas del selector (la natural no: es quitar el hechizo): Gigante → Colosal, e Insecto. */
function nodosDeTalla(familia: string): NodoBase[] {
  const t = (id: string) => TALLAS.find((x) => x.id === id)!;
  const n = (id: string, padre: string, porque: string): NodoBase => ({ id: `talla:${id}`, nombre: `Talla ${t(id).nombre.toLowerCase()}`, corto: t(id).nombre, familia, padre, que: `Un botón de talla fija: pone el range de la Talla en ${alcance(+t(id).altoM!.toFixed(2))} (el range deja cualquier alto de 7 cm a 28 m) y «Tomar» te vuelve de ese alto hasta que elijas «Humana» (tu talla). De dónde sale: ${t(id).fuente}.`, nota: alcance(t(id).altoM!), clave: TALLA.id, porque });
  return TALLAS.filter((x) => x.id !== TALLA_NATURAL).map((x) => (x.id === "colosal" ? n(x.id, "talla:gigante", "primero gigante, luego colosal") : n(x.id, TALLA.id, "una talla del selector")));
}

/** Los grupos del Cambio de forma (sus ~90 formas no caben como nodos: cada grupo, con sus nombres). */
function nodosDeForma(familia: string): NodoBase[] {
  return GRUPOS_FORMA.map((g) => {
    const fs = formasDelGrupo(g.id);
    return { id: `${CAMBIO_DE_FORMA.id}:${g.id}`, nombre: `Formas: ${g.nombre.toLowerCase()}`, corto: g.nombre, familia, padre: CAMBIO_DE_FORMA.id, que: `${g.titulo}. ${fs.length} formas: ${fs.map((f) => f.nombre).join(", ")}.`, nota: `${fs.length} formas`, clave: CAMBIO_DE_FORMA.id, porque: "un grupo del selector de formas" };
  });
}

/** El nombre de su casilla: entero si es corto; si no, su primera palabra («Rumbo»), o la última si la primera no dice nada («Forma»). */
const cortoDe = (n: string) => (n.length <= 10 ? n : n.startsWith("Cambio ") ? n.split(" ").pop()!.replace(/^./, (c) => c.toUpperCase()) : n.split(" ")[0]!);

/**
 * Todos los nodos de la formación: cada hechizo del catálogo (con su requisito) y sus opciones. `familia` da la columna
 * de cada hechizo (el catálogo del grimorio: ui/spell-pad-model.ts `grupoDe`).
 */
export function nodosDeFormacion(familia: (h: Hechizo) => string, hechizos: typeof HECHIZOS = HECHIZOS): NodoFormacion[] {
  const base: NodoBase[] = [];
  for (const h of hechizos) {
    const f = familia(h);
    const quien = h.ensena ? quienEnsena(h.ensena) : ENSENA_HECHIZO[h.id];
    const padre = REQUISITO[h.id];
    base.push({ id: h.id, nombre: h.nombre, corto: cortoDe(h.nombre), familia: f, ...(padre ? { padre, porque: PORQUE_HECHIZO[h.id] } : {}), que: `${h.efecto[0]!.toUpperCase()}${h.efecto.slice(1)}.`, ...(quien ? { ensena: quien } : {}), clave: h.id });
    if (h.id === TALLA.id) base.push(...nodosDeTalla(f));
    else if (h.id === CAMBIO_DE_FORMA.id) base.push(...nodosDeForma(f));
    else if (h.opciones) base.push(...nodosDeOpciones(h, f));
  }
  return arbolDeFormacion(base);
}
