/**
 * LA PLANTA DE CADA INTERIOR con pasillos (lengai/domain/interior-edificio.ts): dónde está cada sala en el plano común de su
 * edificio (m; giro en grados), cuánto ocupa por fuera (`fuera`, el radio de su modelo) y qué puertas une cada pasillo:
 * [sala, ángulo de su puerta en la sala, a qué distancia del medio se está ante ella, otra sala, ángulo, distancia].
 * Las colocó tools/interiores/planta.mjs (ninguna sala pisa a otra, ningún pasillo cruza una sala). Los ángulos son las
 * puertas de sus modelos (SAB-006) o los sitios despejados junto al muro (SAB-002, Matriz).
 */
export interface PlantaInterior {
  readonly salas: Readonly<Record<string, { readonly x: number; readonly y: number; readonly giro: number; readonly fuera: number }>>;
  readonly pasillos: readonly (readonly [string, number, number, string, number, number])[];
}

export const PLANTA_SAB002: PlantaInterior = {
  salas: {
    "quimica": { x: 0.00, y: 0.00, giro: 17.5, fuera: 10.8 },
    "fisica": { x: 28.55, y: -2.43, giro: 326.1, fuera: 10.8 },
    "biologia": { x: 11.39, y: 26.92, giro: 1.0, fuera: 10.8 },
    "biblioteca": { x: 41.83, y: 25.54, giro: 2.0, fuera: 10.8 },
    "observatorio": { x: 24.97, y: 49.05, giro: 293.9, fuera: 10.4 },
  },
  pasillos: [
    ["quimica", 2, 6.5, "fisica", -178, 6.5],
    ["fisica", 100, 5.9, "biblioteca", -106, 5.7],
    ["biologia", 3, 5.6, "biblioteca", 175, 5.7],
    ["biologia", 88, 4.3, "observatorio", -90, 5.2],
    ["biblioteca", 124, 5.7, "observatorio", 4, 4.6],
  ],
};

export const PLANTA_SAB006: PlantaInterior = {
  salas: {
    "comedor": { x: 0.00, y: 0.00, giro: 283.0, fuera: 17.2 },
    "distribucion": { x: 18.09, y: -35.33, giro: 218.8, fuera: 15.5 },
    "preparacion": { x: 72.69, y: 7.12, giro: 32.7, fuera: 15.5 },
    "conservacion": { x: 76.74, y: 47.46, giro: 85.0, fuera: 15.5 },
    "cocina": { x: 81.03, y: 87.81, giro: 143.6, fuera: 15.5 },
    "procesamiento": { x: 42.77, y: 63.44, giro: 197.1, fuera: 15.5 },
    "escuela": { x: 36.36, y: 9.42, giro: 162.5, fuera: 15.5 },
    "laboratorio": { x: 51.75, y: -37.14, giro: 232.3, fuera: 15.5 },
    "camara": { x: 86.86, y: -32.36, giro: 178.5, fuera: 17.2 },
    "almacen": { x: 47.31, y: 108.52, giro: 222.7, fuera: 15.5 },
    "invernadero": { x: 118.93, y: 114.21, giro: 143.8, fuera: 17.2 },
  },
  pasillos: [
    ["comedor", 0, 14.19, "distribucion", 270, 12.49],
    ["distribucion", 180, 12.49, "preparacion", 180, 12.49],
    ["preparacion", 60, 12.49, "conservacion", 180, 12.49],
    ["conservacion", 0, 12.49, "cocina", 120, 12.49],
    ["cocina", 60, 12.49, "procesamiento", 180, 12.49],
    ["procesamiento", 90, 12.49, "escuela", 270, 12.49],
    ["escuela", 0, 12.49, "comedor", 120, 14.19],
    ["escuela", 60, 12.49, "laboratorio", 270, 12.49],
    ["laboratorio", 60, 12.49, "camara", 60, 14.19],
    ["camara", 270, 14.19, "preparacion", 270, 12.49],
    ["cocina", 0, 12.49, "almacen", 120, 12.49],
    ["cocina", 270, 12.49, "invernadero", 60, 14.19],
  ],
};

export const PLANTA_MATRIZ: PlantaInterior = {
  salas: {
    "A-n4": { x: 0.00, y: 0.00, giro: 141.1, fuera: 36.3 },
    "A-oeste": { x: 13.36, y: -66.03, giro: 111.1, fuera: 22 },
    "A-este": { x: -67.79, y: -20.27, giro: 60.8, fuera: 22 },
    "A-biblioteca": { x: -15.99, y: -112.81, giro: 244.7, fuera: 24 },
    "A-control": { x: -54.43, y: -70.57, giro: 334.0, fuera: 24 },
    "B-n2": { x: 71.10, y: -78.69, giro: 127.5, fuera: 16.5 },
    "C-n2": { x: -129.48, y: -26.25, giro: 351.5, fuera: 16.5 },
    "B-n3": { x: 38.36, y: -118.39, giro: 160.3, fuera: 27 },
    "C-n3": { x: -107.92, y: 21.90, giro: 30.1, fuera: 27 },
  },
  pasillos: [
    ["A-n4", 45, 28.0, "A-este", 340, 17.0],
    ["A-n4", 140, 28.0, "A-oeste", 350, 17.0],
    ["A-este", 200, 17.0, "A-control", 150, 19.0],
    ["A-oeste", 130, 17.0, "A-biblioteca", 170, 19.0],
    ["A-control", 330, 19.0, "A-biblioteca", 250, 19.0],
    ["A-este", 70, 17.0, "C-n3", 278, 22.0],
    ["C-n3", 232, 22.0, "C-n2", 60, 11.5],
    ["A-oeste", 190, 17.0, "B-n3", 308, 22.0],
    ["B-n3", 262, 22.0, "B-n2", 90, 11.5],
  ],
};
