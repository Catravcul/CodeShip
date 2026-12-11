import { describe, it } from "vitest";

/**
 * LAS TRES REGLAS DE TODO SANTUARIO, en el 2 (D87; docs/design/reglas.md §6). PREPARADA, SIN ACTIVAR: la fauna abisal
 * del 2, su cadena, su regla por persona y su doble los completa T72 (rama `s2-maestros-fauna`, D86). Al fusionar las
 * dos ramas, cada `it.todo` pasa a `it` con la misma comprobación que el 1 y el 3 (sanctuary-one/data/
 * reglas-santuario.test.ts y aerial-sanctuary/data/reglas-santuario.test.ts), sobre los datos de fauna del 2.
 */
describe("Reglas de todo santuario: el 2 (bajo el fondo marino)", () => {
  // Productores (o el aporte de fuera: la nieve marina, la quimiosíntesis), presas, depredadores medios y de ápice;
  // cada uno come lo que hay en su globo de agua; la cadena sigue viva dos años con 3 y 5 por persona.
  it.todo("(a) tiene su cadena alimenticia abisal propia");
  // K × personas del 2 (allocate de fauna/domain/population.ts), 70 / 22 / 8 % por nivel trófico, dos de cada especie.
  it.todo("(b) cumple la regla de animales por persona");
  // Flora y fauna ×2 sobre su tamaño real, ningún animal dibujado pasa de 20 m.
  it.todo("(c) flora y fauna al doble, con el tope de 20 m");
});
