/**
 * LA TERMINAL PROVISIONAL (docs/design/turismo-abierto.md): su planta, en metros suyos, antes de ponerla en un santuario. Mira a +z: la
 * sala de llegadas detrás, la pista delante a la izquierda, la torre de control y los sitios de los tres vehículos a la
 * derecha. Nuestro: los documentos de Berón dejan su forma abierta (el edificio 11) y aún no hay lámina.
 */
export const PISTA = { x: -30, y: 0.4, z: 16, r: 20 } as const;
export const SITIOS_VEHICULO = {
  bus: { x: 14, y: 0.06, z: 10 },
  ambulancia: { x: 30, y: 0.06, z: 10 },
  bomberos: { x: 46, y: 0.06, z: 10 },
} as const;
/** The arrivals' hall: its middle, half its length, and the half width and height of its vault, m. */
export const SALA = { x: 2, z: -26, largo: 36, rz: 15, alto: 15 } as const;
/** The ground all of it stands on: its middle and its radius, m. */
export const PLANTA = { x: 6, z: -4, r: 70 } as const;
