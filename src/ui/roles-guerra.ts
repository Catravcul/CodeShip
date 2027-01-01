import { PROFESIONES, edificio, type Rol } from "@modules/macrocosmos/data/ejercito";
import { ICONO_ROL, ROL, ROLES } from "@modules/macrocosmos/data/roles";
import type { Turno } from "@modules/macrocosmos/domain/horario";
import { claseDe, puedeTrabajar, type BandoGuerra, type Partida, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";
import { nivelRol, queDa } from "@modules/macrocosmos/domain/roles";

/**
 * THE ROLES ON THE WAR'S SCREENS (docs/design/macrocosmos.md §7.6; Berón 2026-12-30 15:34: «se puede ver sus casillas con una
 * opción por rol, de ese modo el jugador decide si hacerles rotar o dejar a uno siempre de médico»): the board, a row for
 * each one and a cell for each role with what they know of it. Only there (Berón 2026-12-31): the frame of whoever is chosen
 * says their role and no more.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const nombreRol = (r: Rol): string => PROFESIONES.find((p) => p.id === r)!.nombre;

/** What a role does, for the notice its mark opens. */
export const cuentaRol = (r: Rol): string => `${ICONO_ROL[r]} ${nombreRol(r)}: ${queDa(r, 1)}. Crece con el nivel de rol, hasta el 8`;

const TURNO: Readonly<Record<Turno, string>> = { trabajo: "de servicio", estudio: "estudiando", libre: "libre", alerta: "en alerta" };

const celda = (r: Rol, ids: string, si: boolean, dentro: string | number, de: string): string =>
  `<button data-rol="${r}" data-us="${ids}" aria-pressed="${si}" aria-label="${esc(`${de}: ${nombreRol(r)}`)}">${dentro}</button>`;
const gira = (ids: string, si: boolean, de: string): string =>
  `<button class="gu-rota" data-rota="${si ? "no" : "si"}" data-us="${ids}" aria-pressed="${si}" aria-label="${esc(`${de}: rotar cada jornada`)}">🔄</button>`;

/** The board: everyone of the side, those of a line together, and what each role is at the head of its column. */
export function htmlTablero(p: Partida, b: BandoGuerra, nombre: (u: UnidadGuerra) => string): string {
  const us = p.unidades.filter((u) => u.bando === b.id);
  const cuantos = (r: Rol) => us.filter((u) => u.profesion === r).length;
  const cabeza = `<div class="gu-tabla-fila gu-tabla-cabeza"><span>Toca un rol: qué da</span>${ROLES.map((r) => `<button data-que="${r}" aria-label="Qué hace: ${esc(nombreRol(r))}"><i>${ICONO_ROL[r]}</i><b>${cuantos(r)}</b></button>`).join("")}<span aria-hidden="true">🔄</span></div>`;
  const fila = (u: UnidadGuerra) => {
    const n = nombre(u);
    return `<div class="gu-tabla-fila"><button class="gu-quien" data-ve="${u.id}">${esc(n)}<small>nivel ${u.nivel}${puedeTrabajar(u) && u.trabaja === undefined ? ` · ${TURNO[p.turno(u)]}` : ""}${u.trabaja === undefined ? "" : ` · 👷 ${esc(edificio(p.edificios.find((e) => e.id === u.trabaja)?.tipo ?? "")?.nombre ?? "trabaja")}`}</small></button>${ROLES.map((r) => celda(r, String(u.id), u.profesion === r, nivelRol(u, r), n)).join("")}${gira(String(u.id), u.rota, n)}</div>`;
  };
  const grupos = ([["Residentes", us.filter((u) => claseDe(u) === 1 && !u.heroe)], ["Maestros", us.filter((u) => claseDe(u) === 2)], ["Con nombre propio", us.filter((u) => claseDe(u) >= 3 && !u.heroe)], ["Héroe", us.filter((u) => u.heroe)]] as const).filter(([, l]) => l.length);
  return `<p class="gu-texto">Cada casilla es su <b>nivel de rol</b>; la dorada, lo que hace ahora. Toca otra para dejarle fijo ahí, o 🔄 para que rote cada jornada (${ROL.jornadaS} s).</p>
    <div class="gu-tabla">${cabeza}${grupos.map(([t, l]) => `<h3 class="gu-titulo">${t} <em>${l.length}</em>${t === "Héroe" ? "" : `<button class="gu-todos" data-rota="${l.every((u) => u.rota) ? "no" : "si"}" data-us="${l.map((u) => u.id).join()}">${l.every((u) => u.rota) ? "Que se queden" : "Que roten todos"}</button>`}</h3>${l.map(fila).join("")}`).join("")}</div>`;
}
