import { SPECS } from "@modules/fauna/data/morfologia/insectos-nave";
import { HUMANA, type Forma } from "../domain/formas";

/**
 * LAS FORMAS DEL CAMBIO DE FORMA (T54, D49): la humana y las de los 17 insectos de la nave (las especies de los
 * maestros del santuario 3, en la librería de morfología: fauna/data/morfologia/insectos-nave.ts). Para todos los
 * integrantes, humanos o insectos: cada uno ve primero su forma natural (domain/formas.ts `formasPosibles`).
 *
 * Por qué estas y no los animales del santuario 1 o de fuera: son las que tienen un cuerpo que anda, vuela y hace sus
 * tareas con la escena (los maestros toman la humana y la deshacen cada día, D7) y las que se ven con rasgos de quien
 * las toma (rasgos-forma.ts); los vertebrados (el oso, el lobo, las aves…) quedan pendientes en grimorio.md.
 *
 * Los nombres, cortos (≤ 9 letras) para que quepan en un botón del mando.
 */
const CORTO: Readonly<Record<string, string>> = {
  abeja: "Abeja",
  abejorro: "Abejorro",
  avispon: "Avispón",
  mariposa: "Apolo",
  saltamontes: "Langosta",
  drosophila: "Drosófila",
  mosca: "Mosca",
  cucaracha: "Cucaracha",
  carronero: "Carroñero",
  pelotero: "Pelotero",
  mariquita: "Mariquita",
  crisopa: "Crisopa",
  sirfido: "Sírfido",
  hormiga: "Hormiga",
  asilido: "Asílido",
  libelula: "Libélula",
  mantis: "Mantis",
};

export const FORMAS: readonly Forma[] = [{ id: HUMANA, nombre: "Humana", clase: "humana" }, ...SPECS.map((s) => ({ id: s.id, nombre: CORTO[s.id] ?? s.nombre, clase: "insecto" as const }))];

/** El nombre de una forma (o su id). */
export const nombreDeForma = (id: string): string => FORMAS.find((f) => f.id === id)?.nombre ?? id;
