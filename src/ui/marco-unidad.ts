import { natalesDe, type Nacido } from "@modules/macrocosmos/domain/natales";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { abominacion } from "@modules/macrocosmos/data/abominaciones";
import type { Forma } from "@modules/macrocosmos/data/catastrofe";
import type { Rol } from "@modules/macrocosmos/data/ejercito";
import { hechizo } from "@modules/macrocosmos/data/hechizos";
import { SOLO_FOTO } from "@modules/macrocosmos/data/heroes";
import { ALIMENTA, NOMBRE_SER, TITAN, comidaDe } from "@modules/macrocosmos/data/neutrales";
import { ENTRENA } from "@modules/macrocosmos/data/hechizos-fauna";
import { titan } from "@modules/macrocosmos/data/titanes";
import { quimera } from "@modules/macrocosmos/data/quimeras";
import { santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import type { Animal } from "@modules/macrocosmos/domain/fauna-campo";
import { fichaAnimal, fichaDe, type Ficha } from "@modules/macrocosmos/domain/ficha";
import { energiaLlena } from "@modules/macrocosmos/domain/duelos-fauna";
import { claseDe, type Partida, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";
import { uniformeDeFaena } from "@modules/macrocosmos/domain/jornada-guerra";
import { ROPA_OFICIO } from "@modules/personajes/data/piezas";
import { carasDe, type Receta } from "@modules/personajes/domain/receta";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { quienCrece, type OpcionHeroe } from "./heroe-guerra";
import { nombreRol } from "./roles-guerra";

/**
 * A UNIT'S FRAME (Berón 2026-12-30 17:05: «en Warcraft al seleccionar a una unidad amiga o enemiga se mostraba su marco y
 * stats, debemos incorporarlo y es ideal que en el marco se vea su animación 3d de la cara»; docs/design/macrocosmos.md
 * §7.12): of one's own, a rival's or an animal, its face over its side's colour, its level, its energy and its numbers
 * (domain/ficha.ts). The face is drawn apart (src/retratos-guerra.ts), from who it is (`Retratado`); while it comes, or
 * where it cannot, its picture or its sign.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const PORTADA = `${import.meta.env.BASE_URL}portada/`;

/** Whose face it is: what tells it from any other. */
export type Retratado =
  | { readonly tipo: "receta"; readonly receta: Receta; readonly agua: boolean }
  | { readonly tipo: "persona"; readonly nombre: string; readonly agua: boolean; /** At work, its uniform. */ readonly ropa?: UniformeId }
  | { /** Someone with no whole model yet: their picture stays (`SOLO_FOTO`). */ readonly tipo: "foto"; readonly id: string }
  | { readonly tipo: "maestro"; readonly especie: string; readonly rol: Rol; readonly esfera: number; readonly agua: boolean }
  | { readonly tipo: "animal"; readonly especie: string }
  | { readonly tipo: "criatura"; readonly id: string; /** Not freed yet: the person it is (§7.8d). */ readonly humana?: true }
  | { readonly tipo: "guardian"; readonly escenario: string }
  | { readonly tipo: "catastrofe"; readonly escenario: string; readonly forma: Forma }
  | { readonly tipo: "liberado"; readonly modelo: string };

/** Each side's hero as it was chosen in the room, by the side's place. */
export type Heroes = readonly (OpcionHeroe | undefined)[];

const personaje = (id: string, agua: boolean, ropa?: UniformeId): Retratado => (SOLO_FOTO.includes(id) ? { tipo: "foto", id } : { tipo: "persona", nombre: id, agua, ...(ropa ? { ropa } : {}) });

/** Who a unit is to look at: the same face and clothes it has on the field (adapters/three/guerra-completos.ts). */
export function retratadoDe(p: Partida, u: UnidadGuerra, heroes: Heroes): Retratado {
  const { santuario } = p.bandos[u.bando]!;
  const s = santuarioGuerra(santuario)!;
  // Under water only the warriors swim in the wetsuit: the others keep their clothes in a bubble (guerra-vista.ts `nado`).
  const agua = u.profesion === "guerrero" && p.terreno.bajoAgua(u.x, u.z);
  const clase = claseDe(u);
  const i = u.jefe ?? 0;
  const ropa = uniformeDeFaena(u, (e) => p.blanco(e)?.e?.tipo);
  if (u.heroe) {
    const receta = heroes[u.bando]?.receta;
    return receta ? { tipo: "receta", receta: { ...receta, ropa: ropa ?? receta.ropa }, agua } : personaje(u.heroe.id, agua, ropa);
  }
  if (u.secundario) return u.liberado ? { tipo: "liberado", modelo: s.jefes![i]!.modelo } : { tipo: "persona", nombre: s.jefes![i]!.humano, agua };
  if (u.forma) return { tipo: "catastrofe", escenario: santuario, forma: u.forma };
  if (clase === 4) return { tipo: "guardian", escenario: santuario };
  if (clase === 3) return { tipo: "animal", especie: s.insignias[i]!.especie };
  if (u.animal) return { tipo: "animal", especie: especieMaestro(u, s.maestros) };
  if (clase === 2) return { tipo: "maestro", especie: especieMaestro(u, s.maestros), rol: u.profesion, esfera: hechizo(`esfera-${s.esfera}`)!.color, agua };
  if (u.persona) return personaje(u.persona, agua, ropa);
  const caras = carasDe(santuario);
  return { tipo: "receta", receta: { ...caras[u.id % caras.length]!, ropa: ropa ?? ROPA_OFICIO[u.profesion] ?? "entrenamiento" }, agua };
}
/** The animal a master is, as the field draws it (guerra-modelos.ts `especieMaestro`). */
const especieMaestro = (u: UnidadGuerra, suyos: readonly string[]): string => u.especie ?? suyos[u.id % suyos.length]!;
export const retratadoAnimal = (a: Animal): Retratado => (a.grande ? { tipo: "criatura", id: a.especie, ...(a.duelo?.liberado ? {} : { humana: true as const }) } : { tipo: "animal", especie: a.especie });

const SIGNO: Readonly<Record<Retratado["tipo"], string>> = { receta: "🧑", persona: "🧑", foto: "🧑", maestro: "🐾", animal: "🐾", criatura: "👾", guardian: "🐉", catastrofe: "🌪", liberado: "👹" };
/** What is seen until the face comes: a picture there already is, or its sign. */
export function deMientras(q: Retratado, cara?: string): string {
  const foto = cara ?? (q.tipo === "foto" ? `${PORTADA}cara-${q.id}.webp` : q.tipo === "criatura" ? `${PORTADA}${q.humana ? "cara" : "guardian"}-${q.id}.webp` : q.tipo === "catastrofe" ? `${PORTADA}guardian-catastrofe-${q.escenario}.webp` : undefined);
  return foto ? `<img src="${esc(foto)}" alt="">` : `<i>${SIGNO[q.tipo]}</i>`;
}

/** A species by its name (the morphology library's), or a creature by its own. */
export const nombreEspecie = (id: string): string => quimera(id)?.nombre ?? abominacion(id)?.nombre ?? titan(id)?.nombre ?? (figuraDeEspecie(id)?.nombre ?? id).replace(/ \(.*\)$/, "");

/** A number for the eye: whole, or with a decimal comma when it is small. */
const cifra = (n: number): string => (n >= 10 ? String(Math.round(n)) : String(Number(n.toFixed(1))).replace(".", ","));

/** Its numbers, each with its sign and what it is (a tap tells it). */
export function htmlStats(f: Ficha): string {
  const una = (icono: string, valor: string, que: string) => `<button data-stat="${esc(que)}" aria-label="${esc(que)}"><i>${icono}</i>${valor}</button>`;
  return [
    una("⚔", cifra(f.golpe), `Fuerza: cada golpe suyo quita unos ${cifra(f.golpe)} de energía${f.areaM ? `, también a quien esté a ${cifra(f.areaM)} m` : ""}`),
    una("🛡", `${Math.round((1 - f.siente) * 100)} %`, f.siente < 1 ? `Aguante: siente un ${Math.round((1 - f.siente) * 100)} % menos de cada golpe` : "Aguante: siente cada golpe entero"),
    una("🎯", `${cifra(f.alcanceM)} m`, `Alcance: golpea hasta a ${cifra(f.alcanceM)} m`),
    una("👟", cifra(f.pasoMs), f.pasoMs ? `Paso: ${cifra(f.pasoMs)} m por segundo` : "Paso: ahora no puede moverse"),
  ].join("");
}
export const htmlEstados = (f: Ficha): string => f.estados.map((e) => `<span>${e.icono} ${esc(e.texto)}</span>`).join("");

/** What the frame is told of who is in it; what runs by the second goes apart, by its `data-p` (guerra-hud.ts `vivos`). */
export interface Marco {
  readonly nombre: string;
  /** What it is and whose. */
  readonly sub: string;
  readonly nivel: number;
  readonly color: string;
  readonly retratado: Retratado;
  readonly cara?: string;
  /** Over a bar of several, no numbers of one alone. */
  readonly varios?: boolean;
  /** Under its numbers: what it has lived, or what to do with it. */
  readonly pie?: string;
  /** One's own: a thin bar of how far their next level is (`--k`, guerra-hud.ts `vivos`). */
  readonly crece?: boolean;
  /** The buttons at its side. */
  readonly mandos?: string;
}
export function htmlMarco(m: Marco): string {
  return `<div class="gu-marco" style="--bando:${m.color}"><div class="gu-cara" data-cara>${deMientras(m.retratado, m.cara)}<b aria-label="Nivel ${m.nivel}">${m.nivel}</b></div>
    <div class="gu-ficha"><p class="gu-nombre"><b>${esc(m.nombre)}</b> ${esc(m.sub)}${m.crece ? `<span data-p="quehacer"></span>` : ""}</p>
    <div class="gu-vida" data-vida><span data-p="energia"></span></div>${m.crece ? `<div class="gu-crece" data-crece title="Experiencia hasta el próximo nivel"></div>` : ""}
    ${m.varios ? "" : `<div class="gu-stats" data-p="stats"></div><div class="gu-estados" data-p="estados"></div>`}${m.pie ?? ""}</div>${m.mandos ? `<div class="gu-mandos">${m.mandos}</div>` : ""}</div>`;
}

/** The passive spells someone was born with, a button each, to be read: a tap tells what it does and how far it reaches now. */
export const htmlNatales = (q: Nacido): string => natalesDe(q).map((h) => `<button class="gu-hechizo pasivo activo" data-stat="${esc(`${h.icono} ${h.nombre}: ${h.da}`)}" title="${esc(h.da)}" style="--tono:#${h.color.toString(16).padStart(6, "0")}"><i>${h.icono}</i><span>${esc(h.nombre)}</span></button>`).join("");

/** The spells of someone who is not one's own, to read: a tap tells each. */
function htmlSabe(ids: readonly string[], q: Nacido): string {
  const hs = [...ids.map((id) => hechizo(id)!)];
  const natales = htmlNatales(q);
  if (!hs.length && !natales) return "";
  return `<div class="gu-fila gu-hechizos" role="group" aria-label="Sus hechizos">${hs.map((h) => `<button class="gu-hechizo pasivo" data-pasivo="${h.id}" title="${esc(h.da)}" style="--tono:#${h.color.toString(16).padStart(6, "0")}"><i>${h.icono}</i><span>${esc(h.nombre)}</span></button>`).join("")}${natales}</div>`;
}

/** Who answers with an animal when someone challenges it: its grown ones, and whoever goes with them. */
function conQuien(a: Animal): string {
  const grandes = [...new Set(a.manada.grupo.filter((o) => o.grande && !o.fuera && o !== a).map((o) => nombreEspecie(o.especie)))];
  const n = a.manada.grupo.filter((o) => !o.cria && !o.grande).length;
  return [n > 1 ? `Va en un grupo de ${n}` : "Va a su aire", ...grandes.map((g) => ` con ${g[0]!.toLowerCase()}${g.slice(1)}`)].join("");
}
const seLibera = (a: Animal): string => (a.duelo?.liberado ? "Está en su forma liberada: golpea el doble." : "Por debajo de la mitad de su energía se libera: la recupera entera y golpea el doble.");
export function notaAnimal(a: Animal): string {
  if (a.grande === "titan") return `Viene a retar a su santuario y se va cuando se queda sin energía: la gasta solo con estar aquí (unos ${Math.round(TITAN.duraS / 60)} minutos) y con cada golpe que le deis. ${seLibera(a)} Descansa ${TITAN.descansaS / 60} minutos y vuelve, cada vez con más compañía. Puede derribar tus núcleos.`;
  if (a.cria) return "Una cría: no juega.";
  if (a.ataca !== undefined) return "Ataca con el titán. Cuando el titán se vaya, volverá a su hábitat.";
  if (a.fuera && a.rastro) return "Vuelve a su hábitat después del asalto. Podrás retarlo cuando llegue.";
  if (a.fuera) return "Nevaeh acaba de crearla y va de camino a su puesto. Podrás retarla cuando llegue.";
  if (a.duelo?.descansa) return `Descansa del duelo. Con gente elegida, tócalo para darle de comer (${comidaDe(energiaLlena(a))} de comida): se levanta en ${ALIMENTA.descansaS} segundos.`;
  return `${conQuien(a)}${a.grande ? `, y ${ENTRENA.nombre.toLowerCase().startsWith("entrena") ? "los entrena" : "entrena a los suyos"}` : ""}. ${a.grande ? `${seLibera(a)} ` : ""}Elige a tu gente y tócalo para retarlo: su grupo responde junto.`;
}

/** Someone who is not one's own, looked at: a rival or an animal. */
export function htmlMirado(p: Partida, q: { readonly u?: UnidadGuerra; readonly a?: Animal }, colores: readonly string[], heroes: Heroes, yo = -1): string {
  const cerrar = `<button class="gu-cierra" data-a="cerrar" aria-label="Cerrar">✕</button>`;
  if (q.a) {
    const a = q.a;
    const que = `${a.grande ? NOMBRE_SER[a.grande] : "Animal en libertad"}${a.grande ? ` de Nevaeh${a.duelo?.liberado ? ", liberada" : ""}` : ""}${a.rol ? ` · ${nombreRol(a.rol)}` : ""}`;
    return htmlMarco({ nombre: nombreEspecie(a.especie), sub: que, nivel: a.nivel, color: "#5d7a4a", retratado: retratadoAnimal(a), pie: `<p class="gu-nota">${esc(notaAnimal(a))}</p>` }) + htmlSabe(a.hechizos, a) + cerrar;
  }
  const u = q.u!;
  const b = p.bandos[u.bando]!;
  const o = quienCrece(heroes[u.bando], b, u);
  const nombre = o.nombre + (u.especie ? ` (${nombreEspecie(u.especie).toLowerCase()})` : "");
  return htmlMarco({ nombre, sub: `${nombreRol(u.profesion)}${u.raza ? " · nueva raza" : ""} · de ${b.nombre}${p.aliados(u.bando, yo) ? ", de tu grupo" : ""}`, nivel: u.nivel, color: colores[u.bando]!, retratado: retratadoDe(p, u, heroes), ...(o.cara ? { cara: o.cara } : {}) }) + htmlSabe(u.hechizos, u) + cerrar;
}

/** The numbers of either. */
export const fichaDeQuien = (p: Partida, q: { readonly u?: UnidadGuerra; readonly a?: Animal }): Ficha => (q.u ? fichaDe(p, q.u) : fichaAnimal(p, q.a!));
