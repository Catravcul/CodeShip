/**
 * THE HOME OF EACH ANIMAL OF THE SELVA, as the «Fauna» window tells it (escena-propia.ts VistaFauna): how it lives, who
 * raises the young and what keeps it safe. The facts are those of its behaviours, with their sources
 * (fauna/data/morfologia/conductas-selva.ts; the anaconda's, Rivas 2015); where in the selva, its sections (domain/secciones.ts).
 */
export interface HogarSelva {
  /** What its home is, for the window's map: «Las orillas», «Las copas». */
  readonly nombre: string;
  readonly porque: string;
  readonly padre: string;
  readonly seguridad: string;
}

export const HOGARES_SELVA: Readonly<Record<string, HogarSelva>> = {
  anaconda: { nombre: "El agua quieta", porque: "vive sola; solo se junta para aparearse", padre: "no cría: las pequeñas nacen vivas y se valen solas", seguridad: "el agua, donde solo asoma los ojos y la nariz" },
  boto: { nombre: "El agua honda", porque: "va solo o de dos en dos, y se juntan varios donde hay peces", padre: "no cría: los machos andan por los canales y la madre, con su cría, por las aguas tranquilas", seguridad: "el bosque inundado y los lagos, aguas tranquilas para las crías" },
  "manati-amazonico": { nombre: "Las aguas con plantas", porque: "va solo o con su cría; a veces se juntan hasta ocho donde hay comida", padre: "no cría: la cría se queda con su madre de 12 a 18 meses", seguridad: "se hunde y se esconde bajo las plantas del agua" },
  pirarucu: { nombre: "El agua negra", porque: "cada uno tiene su parte del lago, y sube a respirar aire", padre: "es él quien guarda a las crías, junto a su cabeza", seguridad: "el agua turbia: se hunde en cuanto nota a alguien" },
  "caiman-negro": { nombre: "Las orillas", porque: "cada uno toma su sol; las crías sí van juntas, con su madre", padre: "no cría: la madre vigila el nido y acude a las llamadas de las crías", seguridad: "de adulto, su tamaño; de pequeño, el grupo y su madre" },
  charapa: { nombre: "La orilla y la arena", porque: "se juntan muchas para poner los huevos en la misma playa", padre: "no cría", seguridad: "el número en la playa, y el agua en cuanto algo se acerca" },
  capibara: { nombre: "La orilla del agua", porque: "viven en grupo: un macho, sus hembras y las crías", padre: "vive con el grupo", seguridad: "muchos ojos: una ladra y todas corren al agua" },
  jaguar: { nombre: "La rama baja", porque: "es solitario y marca su territorio", padre: "no cría: la madre cuida sola a los cachorros, hasta los dos años", seguridad: "las copas, por encima del agua mientras dura la crecida" },
  "uacari-blanco": { nombre: "Las copas", porque: "viven en grupos que se separan para buscar comida y se vuelven a juntar", padre: "vive en el grupo; la cría va agarrada a su madre", seguridad: "las copas: en la crecida no pisa el suelo" },
  hoatzin: { nombre: "Las ramas sobre el agua", porque: "viven en familia, y los jóvenes ayudan a criar", padre: "incuba y cría con la madre", seguridad: "el agua de debajo: los pollos se tiran a ella y vuelven a trepar" },
};
