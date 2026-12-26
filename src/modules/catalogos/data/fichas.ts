import { enlaceDe } from "../domain/catalogo";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { REAL_SPECIES } from "@modules/aerial-sanctuary/data/bioma-real";
import { ESPECIES_S2 } from "@modules/aerial-sanctuary/data/fauna-s2";
import { ESPECIES_HADAL } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { SPECIES_CATALOG } from "@modules/adoption/data/catalog";
import { MODELS } from "@modules/sanctuary-one/data/catalog";

/**
 * LA FICHA DE UNA ESPECIE PARA SU CATÁLOGO (D176): su nombre y su fuente salen de donde ya viven sus datos (la librería
 * de morfología, el bioma de la isla, la fauna del 2 y del fondo, el catálogo de adopción, los modelos del 1), y su enlace
 * es la primera dirección web de esas fuentes. Así una especie nueva solo necesita su línea en el catálogo de su área (y
 * un enlace propio si ninguna de sus fuentes lo trae).
 */
export interface Ficha {
  readonly nombre: string;
  readonly fuente: string;
  readonly enlace?: string;
}

export function fichaEspecie(id: string): Ficha | undefined {
  const textos: string[] = [];
  let nombre: string | undefined;
  const m = figuraDeEspecie(id);
  if (m) {
    nombre = `${m.nombre} (${m.latin})`;
    textos.push(m.largo.fuente.texto, ...m.medidas.map((d) => d.fuente.texto));
  }
  const b = REAL_SPECIES.find((s) => s.id === id);
  if (b) {
    nombre ??= `${b.name} (${b.latin})`;
    textos.unshift(b.source);
  }
  const s2 = ESPECIES_S2.find((s) => s.id === id) ?? ESPECIES_HADAL.find((s) => s.id === id);
  if (s2) {
    nombre ??= s2.nombre.replace(/^una? /, "");
    textos.unshift(s2.largo.source);
  }
  const a = SPECIES_CATALOG.find((s) => s.id === id);
  if (a) {
    nombre ??= a.scientific ? `${a.name} (${a.scientific})` : a.name;
    textos.unshift(a.source);
  }
  const mo = MODELS.find((x) => x.id === id && x.category === "animal");
  if (mo) {
    nombre ??= mo.label;
    textos.push(mo.source);
  }
  if (!nombre || !textos.length) return undefined;
  const enlace = textos.map(enlaceDe).find((u) => u !== undefined);
  return { nombre, fuente: textos[0]!, ...(enlace ? { enlace } : {}) };
}
