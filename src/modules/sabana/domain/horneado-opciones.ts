/**
 * Cómo se hornea el relieve de la sabana (tools/sabana/hornear.ts): el mapa de 8 × 8 km cada 3,90625 m (2049 puntos por
 * lado: 8000 / 2048, exacto en binario, para que la malla del terreno caiga justo en los puntos), el horizonte de
 * ± 16 km cada 62,5 m y las máscaras cada 7,8125 m. Alturas en pasos de 2 cm desde −60 m (hasta 1250 m).
 */
export const OPCIONES_HORNEADO = { n: 2049, medio: 4000, nLejos: 513, medioLejos: 16000, nMasc: 1025, cuanto: 0.02, base: -60 } as const;
