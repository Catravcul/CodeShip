import { DETALLE, type Detalle, type DetalleMundo } from "@modules/settings/domain/detalle";

/**
 * EL DETALLE Y LAS SOMBRAS DEL MUNDO ABIERTO PARA QUIEN DIBUJA: los ajustes «Detalle del mundo» y «Sombras», que la página pone
 * (`fijarDetalle`) antes de hacer la escena; sin página (las pruebas, las galerías), los de serie. Se leen al hacer cada
 * cosa: cambian al volver a cargar.
 */
let ahora: Detalle & { readonly sombras: boolean } = { ...DETALLE.normal, sombras: true };
export function fijarDetalle(s: { readonly detalleMundo: DetalleMundo; readonly sombras: boolean }): void {
  ahora = { ...DETALLE[s.detalleMundo], sombras: s.sombras };
}
export const detalle = (): Detalle & { readonly sombras: boolean } => ahora;
