import type { Encargo } from "@modules/imports/domain/fabricacion";

/**
 * T123 (D160): THE WAY OF AN ORDER OF THE 6 THROUGH THE KINGDOM'S FACTORY (docs/design/recepcion-s6.md §La fábrica). Each
 * kind of job goes through its workshops (the factory's floors on the Starship tower's columns, data/recepcion-s6.ts
 * `PISOS_FABRICA`) and ends where it is put into its ship: the payload processing room of the 39A, or stacked by the
 * tower. Its hours there come first in its trip (imports/domain/fabricacion.ts); split evenly between its steps (nuestro).
 */
export interface EtapaFabrica {
  /** The floor (its furnish id) or «torre» (the Starship tower's deck: the stack). */
  readonly piso: string;
  readonly que: string;
}

const E: Readonly<Record<string, EtapaFabrica>> = {
  estructuras: { piso: "fab-estructuras", que: "estructuras: el metal del 6 fundido, laminado y soldado" },
  compuestos: { piso: "fab-compuestos", que: "compuestos: fibra de carbono encintada y curada en el autoclave" },
  motores: { piso: "fab-motores", que: "motores: impresos en metal, mecanizados y probados" },
  ait: { piso: "fab-ait", que: "integración y pruebas: sala limpia, vibración y vacío térmico" },
  deposito: { piso: "almacen-recepcion", que: "del depósito del almacén: se revisa y se pesa" },
};
const FINAL: Readonly<Record<"39A" | "torre", EtapaFabrica>> = {
  "39A": { piso: "integracion-cargas", que: "integración de cargas: se mete en su nave en la 39A" },
  torre: { piso: "torre", que: "a la bodega de la Starship y apilada por la torre" },
};

/** Its steps, in order, ending where it is put into its ship. */
export function rutaDelEncargo(encargo: Encargo, plataforma: "39A" | "torre"): EtapaFabrica[] {
  const pasos: Record<Encargo, EtapaFabrica[]> = {
    nave: [E.estructuras!, E.compuestos!, E.motores!, E.ait!],
    pieza: [E.estructuras!, E.motores!, E.ait!],
    suministros: [E.ait!],
    propulsante: [E.deposito!],
    vivo: [],
  };
  return [...pasos[encargo], FINAL[plataforma]];
}

export interface EnFabrica {
  readonly etapa: EtapaFabrica;
  readonly paso: number;
  readonly pasos: number;
  readonly texto: string;
}

/**
 * Where an order is now, if it is still in the factory (its first `via.fabricaH` hours): the step and how it is said on
 * the machines' cards. Undefined once it has launched, or for an order from before the factory (no `fabricaH`).
 */
export function etapaEnFabrica(d: { readonly hoursTotal: number; readonly hoursLeft: number; readonly via?: { readonly lanzador: string; readonly encargo?: Encargo; readonly fabricaH?: number } }): EnFabrica | undefined {
  const f = d.via?.fabricaH ?? 0;
  const hecho = d.hoursTotal - d.hoursLeft;
  if (!d.via?.encargo || f <= 0 || hecho >= f) return undefined;
  const ruta = rutaDelEncargo(d.via.encargo, d.via.lanzador === "starship" ? "torre" : "39A");
  const i = Math.min(ruta.length - 1, Math.floor((hecho / f) * ruta.length));
  const etapa = ruta[i]!;
  const h = Math.ceil(f - hecho);
  return { etapa, paso: i + 1, pasos: ruta.length, texto: `en la fábrica del reino: ${etapa.que} (paso ${i + 1} de ${ruta.length}; despega en ${h} h)` };
}
