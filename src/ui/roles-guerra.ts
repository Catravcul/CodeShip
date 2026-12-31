import { PROFESIONES, edificio, type Rol } from "@modules/macrocosmos/data/ejercito";
import { ICONO_ROL, ROL, ROLES } from "@modules/macrocosmos/data/roles";
import { claseDe, type BandoGuerra, type Partida, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";
import { nivelRol, queDa } from "@modules/macrocosmos/domain/roles";

/**
 * THE ROLES ON THE WAR'S SCREENS (docs/design/macrocosmos.md §7.6; Berón 2026-12-30 15:34: «se puede ver sus casillas con una
 * opción por rol, de ese modo el jugador decide si hacerles rotar o dejar a uno siempre de médico»): the board, a row for
 * each one and a cell for each role with what they know of it; and the same cells for those chosen on the field.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const nombreRol = (r: Rol): string => PROFESIONES.find((p) => p.id === r)!.nombre;

/** What a role does, for the notice its mark opens. */
export const cuentaRol = (r: Rol): string => `${ICONO_ROL[r]} ${nombreRol(r)}: ${queDa(r, 1)}. Crece con el nivel de rol, hasta el 8`;

const celda = (r: Rol, ids: string, si: boolean, dentro: string | number, de: string): string =>
  `<button data-rol="${r}" data-us="${ids}" aria-pressed="${si}" aria-label="${esc(`${de}: ${nombreRol(r)}`)}">${dentro}</button>`;
const gira = (ids: string, si: boolean, de: string): string =>
  `<button class="gu-rota" data-rota="${si ? "no" : "si"}" data-us="${ids}" aria-pressed="${si}" aria-label="${esc(`${de}: rotar cada jornada`)}">🔄</button>`;

/** The cells of those chosen: of one, the level they have in each; of several, how many are at each. */
export function htmlRoles(us: readonly UnidadGuerra[]): string {
  const ids = us.map((u) => u.id).join();
  const [uno] = us;
  if (!uno) return "";
  const solo = us.length === 1;
  const celdas = ROLES.map((r) => {
    const n = us.filter((u) => u.profesion === r).length;
    return celda(r, ids, n === us.length, `<i>${ICONO_ROL[r]}</i><b>${solo ? nivelRol(uno, r) : n || ""}</b>`, solo ? `Nivel ${nivelRol(uno, r)}` : `${n} de ${us.length}`);
  }).join("");
  const que = solo ? `<p class="gu-que"><b>${nombreRol(uno.profesion)}, nivel de rol ${nivelRol(uno)}${uno.rota ? " · rota" : ""}</b> ${esc(queDa(uno.profesion, nivelRol(uno)))}</p>` : "";
  return `${que}<div class="gu-roles" role="group" aria-label="Rol">${celdas}${gira(ids, us.every((u) => u.rota), solo ? "Este" : "Todos")}</div>`;
}

/** The board: everyone of the side, those of a line together, and what each role is at the head of its column. */
export function htmlTablero(p: Partida, b: BandoGuerra, nombre: (u: UnidadGuerra) => string): string {
  const us = p.unidades.filter((u) => u.bando === b.id);
  const cuantos = (r: Rol) => us.filter((u) => u.profesion === r).length;
  const cabeza = `<div class="gu-tabla-fila gu-tabla-cabeza"><span>Toca un rol: qué da</span>${ROLES.map((r) => `<button data-que="${r}" aria-label="Qué hace: ${esc(nombreRol(r))}"><i>${ICONO_ROL[r]}</i><b>${cuantos(r)}</b></button>`).join("")}<span aria-hidden="true">🔄</span></div>`;
  const fila = (u: UnidadGuerra) => {
    const n = nombre(u);
    return `<div class="gu-tabla-fila"><button class="gu-quien" data-ve="${u.id}">${esc(n)}<small>nivel ${u.nivel}${u.trabaja === undefined ? "" : ` · 👷 ${esc(edificio(p.edificios.find((e) => e.id === u.trabaja)?.tipo ?? "")?.nombre ?? "trabaja")}`}</small></button>${ROLES.map((r) => celda(r, String(u.id), u.profesion === r, nivelRol(u, r), n)).join("")}${gira(String(u.id), u.rota, n)}</div>`;
  };
  const grupos = ([["Residentes", us.filter((u) => claseDe(u) === 1 && !u.heroe)], ["Maestros", us.filter((u) => claseDe(u) === 2)], ["Con nombre propio", us.filter((u) => claseDe(u) >= 3 && !u.heroe)], ["Héroe", us.filter((u) => u.heroe)]] as const).filter(([, l]) => l.length);
  return `<p class="gu-texto">Cada casilla es su <b>nivel de rol</b>; la dorada, lo que hace ahora. Toca otra para dejarle fijo ahí, o 🔄 para que rote cada jornada (${ROL.jornadaS} s).</p>
    <div class="gu-tabla">${cabeza}${grupos.map(([t, l]) => `<h3 class="gu-titulo">${t} <em>${l.length}</em>${t === "Héroe" ? "" : `<button class="gu-todos" data-rota="${l.every((u) => u.rota) ? "no" : "si"}" data-us="${l.map((u) => u.id).join()}">${l.every((u) => u.rota) ? "Que se queden" : "Que roten todos"}</button>`}</h3>${l.map(fila).join("")}`).join("")}</div>`;
}
