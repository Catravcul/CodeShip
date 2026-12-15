import { REALITY_NAME, type Reality } from "@core/reality";

/**
 * LOS CATÁLOGOS DE CADA SANTUARIO FRENTE A SU ESCENA (D176, T135; Berón 2026-12-15: «los catálogos se respetan»;
 * docs/design/catalogos.md). Cada santuario (o cada área suya) tiene su catálogo: una entrada por especie, objeto, sitio
 * o personaje que sale en su escena, con su fuente, su enlace y su etiqueta (real, en desarrollo, licencia, ficción).
 * `auditarCatalogo` compara lo que la escena registra (sacado de sus datos, nunca de Three.js) con el catálogo, en los dos
 * sentidos: lo que sale sin entrada y lo que el catálogo lista y ya no sale.
 */
export type TipoCatalogo = "especie" | "objeto" | "sitio" | "personaje";

/** Algo que la escena registra: qué es y dónde sale (para el mensaje). */
export interface EnEscena {
  readonly tipo: TipoCatalogo;
  readonly id: string;
  readonly donde: string;
}

export interface EntradaCatalogo {
  readonly tipo: TipoCatalogo;
  readonly id: string;
  readonly nombre: string;
  readonly etiqueta: Reality;
  /** Quién lo dice (autor, obra, año; o la decisión de Berón y su documento). */
  readonly fuente: string;
  /** Una dirección web (https://…) o un documento del repositorio (docs/…). */
  readonly enlace: string;
}

/** La primera dirección web de un texto de fuente, sin la puntuación que la cierra. */
export function enlaceDe(texto: string): string | undefined {
  const m = /https?:\/\/[^\s<>«»"]+/.exec(texto);
  return m ? m[0].replace(/[),.;:»]+$/, "") : undefined;
}

const clave = (x: { tipo: TipoCatalogo; id: string }): string => `${x.tipo}:${x.id}`;
const WEB = /^https?:\/\/\S+\.\S+$/;
const DOC = /^docs\/\S+$/;

/**
 * Lo que no cuadra entre la escena y el catálogo (vacío si está al día). `existe` dice si un documento del repositorio
 * existe (el enlace `docs/…`).
 */
export function auditarCatalogo(enEscena: readonly EnEscena[], catalogo: readonly EntradaCatalogo[], existe: (ruta: string) => boolean): string[] {
  const fallos: string[] = [];
  const escena = new Map(enEscena.map((x) => [clave(x), x]));
  const vistas = new Set<string>();
  for (const c of catalogo) {
    const k = clave(c);
    if (vistas.has(k)) fallos.push(`${k}: está dos veces en el catálogo`);
    vistas.add(k);
    if (!escena.has(k)) fallos.push(`${k} (${c.nombre}): está en el catálogo y ya no sale en la escena`);
    if (c.fuente.trim().length < 4) fallos.push(`${k}: sin fuente`);
    if (!(c.etiqueta in REALITY_NAME)) fallos.push(`${k}: etiqueta «${c.etiqueta}» (real, en desarrollo, licencia o ficción)`);
    if (!WEB.test(c.enlace) && !DOC.test(c.enlace)) fallos.push(`${k}: sin enlace (una dirección https:// o un documento docs/…)`);
    else if (DOC.test(c.enlace) && !existe(c.enlace.split("#")[0]!)) fallos.push(`${k}: su enlace ${c.enlace} no existe`);
  }
  for (const [k, x] of escena) if (!vistas.has(k)) fallos.push(`${k} (sale en ${x.donde}): falta su entrada en el catálogo`);
  return fallos;
}
