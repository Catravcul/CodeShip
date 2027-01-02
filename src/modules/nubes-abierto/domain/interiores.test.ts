import { describe } from "vitest";
import { NODOS, PUERTA_ISLA } from "../data/nubes-abierto";
import { INTERIORES_NUBES, PUESTOS_NUBES } from "./interiores";
import { pruebaInteriores } from "./interiores.test-util";

describe("los interiores de los diez edificios", () =>
  pruebaInteriores({ carpeta: "nubes", ids: NODOS.map((n) => n.id), interiores: INTERIORES_NUBES, puestos: PUESTOS_NUBES, puertas: PUERTA_ISLA, cuantas: 34 }));
