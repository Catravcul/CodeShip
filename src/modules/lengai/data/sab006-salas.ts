// Generado por tools/blender/sab006_salas.py al exportar: no se edita a mano. Las salas de SAB-006, cada una un modelo
// aparte (public/modelos/sab-006-<id>.glb.gz): su medio y su suelo en el plano del edificio (por niveles, lámina S11-K),
// su radio y su alto (m), si la cubre una cúpula de cristal y el radio de lo que ocupa su medio (el árbol o la columna).
export const SALAS_SAB006 = [
  { id: "escuela", bx: -30, by: -8, z: 26.0, r: 11.3, alto: 3.65, cupula: false, medio: 2.8, nombre: "Escuela gastronómica", lamina: "S04-A" },
  { id: "preparacion", bx: 30, by: -8, z: 26.0, r: 11.3, alto: 3.65, cupula: false, medio: 2.8, nombre: "Preparación", lamina: "S04-B" },
  { id: "procesamiento", bx: -20, by: 12.5, z: 26.0, r: 11.3, alto: 3.65, cupula: false, medio: 2.8, nombre: "Procesamiento", lamina: "S05-A" },
  { id: "laboratorio", bx: -20, by: -3.9, z: 31.5, r: 11.3, alto: 3.02, cupula: false, medio: 2.8, nombre: "Laboratorio nutricional", lamina: "S05-B" },
  { id: "camara", bx: 20, by: -3.9, z: 31.5, r: 11.3, alto: 3.02, cupula: false, medio: 2.8, nombre: "Cámara frigorífica", lamina: "S06-A" },
  { id: "conservacion", bx: 20, by: 12.5, z: 26.0, r: 11.3, alto: 3.02, cupula: false, medio: 2.8, nombre: "Conservación", lamina: "S06-B" },
  { id: "almacen", bx: 0, by: 25, z: 16.6, r: 11.3, alto: 3.65, cupula: false, medio: 2.8, nombre: "Almacén general", lamina: "S06-C" },
  { id: "comedor", bx: -30, by: -8, z: 16.6, r: 11.3, alto: 3.02, cupula: false, medio: 2.8, nombre: "Comedor comunitario multiespecie", lamina: "S07-A" },
  { id: "distribucion", bx: 30, by: -8, z: 16.6, r: 11.3, alto: 3.02, cupula: false, medio: 2.8, nombre: "Distribución alimentaria", lamina: "S07-B" },
  { id: "invernadero", bx: 0, by: 25, z: 36.5, r: 11.3, alto: 7.62, cupula: true, medio: 2.8, nombre: "Invernadero complementario", lamina: "S08-A" },
  { id: "cocina", bx: 0, by: 25, z: 26.0, r: 11.3, alto: 4.9, cupula: false, medio: 2.1, nombre: "Cocina profesional nocturna", lamina: "S03-C" },
] as const;
