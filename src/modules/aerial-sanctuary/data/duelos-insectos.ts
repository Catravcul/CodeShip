import type { AtaqueDef, CriaturaDuelo, Lado } from "@modules/duelo-amistoso/domain/duelo";
import { ENCARGADOS, encargadoById } from "./encargados";
import { maestroMorf } from "./maestros";

/**
 * LOS DUELOS AMISTOSOS CON LOS INSECTOS GIGANTES (T21; Berón 2026-12-07 16:30: «con los insectos gigantes de sanctuary3
 * sería igual: en el duelo el jugador debe poder bloquear, esquivar y recibir los ataques/hechizos y responder de forma
 * amigable»; docs/design/duelo-amistoso.md). Uno por insecto: dos golpes con lo que su especie hace de verdad (como en
 * data/encargados.ts) y su hechizo propio (ficción; solo se esquiva). Su fuerza y su tensión crecen con su estatura
 * (los más grandes, más poderosos); su ritmo y su paciencia son su estilo (nuestro).
 */
type G = [nombre: string, lado: Lado, gesto: string];
const D = (id: string, ritmo: number, paciencia: number, g1: G, g2: G, hechizoLado: Lado): CriaturaDuelo => {
  const e = encargadoById(id)!;
  const { est } = maestroMorf(id);
  // De 1,2 m (la mosca de la fruta) a 30 m (la mantis): 0 a 1, en escala logarítmica.
  const k = Math.min(1, Math.max(0, Math.log(est / 1.2) / Math.log(30 / 1.2)));
  const fuerza = 0.07 + 0.07 * k;
  const golpe = (g: G, i: number): AtaqueDef => ({ id: `${id}-golpe-${i}`, nombre: g[0], tipo: "golpe", fuerza, aviso: 1.1 - 0.1 * (ritmo < 2.6 ? 1 : 0), lado: g[1], gesto: g[2] });
  return {
    id,
    nombre: e.nombre,
    tension: Math.round((0.8 + 0.7 * k) * 100) / 100,
    ritmo,
    paciencia,
    ataques: [golpe(g1, 1), golpe(g2, 2), { id: `${id}-hechizo`, nombre: e.hechizo.nombre, tipo: "hechizo", fuerza: fuerza * 1.3, aviso: 1.4, lado: hechizoLado, gesto: "senalar" }],
  };
};

export const DUELOS_INSECTOS: readonly CriaturaDuelo[] = [
  D("drosophila", 2.4, 0.9, ["Aleteo de cortejo", "izquierda", "virabhadrasana-1"], ["Salto al vuelo", "derecha", "volar"], "frente"),
  D("saltamontes", 2.6, 1, ["Patada de salto", "derecha", "virabhadrasana-1"], ["Mordisco de hierba", "izquierda", "coger"], "izquierda"),
  D("hormiga", 3, 1.3, ["Antenazo", "izquierda", "senalar"], ["Pinza de mandíbulas", "derecha", "coger"], "frente"),
  D("mariposa", 3.4, 1.2, ["Golpe de ala", "derecha", "volar"], ["Escamas al aire", "izquierda", "senalar"], "derecha"),
  D("mariquita", 3.2, 1.2, ["Bola de élitros", "frente", "virabhadrasana-1"], ["Gota amarilla", "izquierda", "senalar"], "derecha"),
  D("crisopa", 3.2, 1.1, ["Mandíbula en hoz", "izquierda", "coger"], ["Hilo de seda", "derecha", "senalar"], "izquierda"),
  D("abeja", 2.8, 1.1, ["Danza del meneo", "derecha", "virabhadrasana-1"], ["Picada al vuelo", "izquierda", "volar"], "frente"),
  D("abejorro", 3, 1.3, ["Zumbido que vibra", "izquierda", "senalar"], ["Empujón peludo", "derecha", "virabhadrasana-1"], "derecha"),
  D("pelotero", 3.4, 1.4, ["Empuje de la bola", "frente", "virabhadrasana-1"], ["Cornada", "izquierda", "coger"], "derecha"),
  D("avispon", 2.6, 0.9, ["Mordisco del centinela", "derecha", "coger"], ["Cuerpo a cuerpo", "izquierda", "virabhadrasana-1"], "frente"),
  D("mantis", 3.2, 1.2, ["Brazo raptor izquierdo", "izquierda", "coger"], ["Brazo raptor derecho", "derecha", "coger"], "frente"),
  D("cucaracha", 2.4, 1, ["Carrera de lado", "derecha", "andar-erguido"], ["Antenazo", "izquierda", "senalar"], "izquierda"),
  D("asilido", 2.4, 1, ["Seis patas al vuelo", "izquierda", "volar"], ["Pico de caza", "derecha", "coger"], "derecha"),
  D("libelula", 2.4, 1, ["Picado de caza", "derecha", "volar"], ["Cesta de patas", "izquierda", "coger"], "izquierda"),
  D("mosca", 2.2, 0.9, ["Quiebro en el aire", "izquierda", "volar"], ["Frote de patas", "derecha", "senalar"], "frente"),
  D("sirfido", 2.2, 1, ["Disparo desde el sitio", "derecha", "volar"], ["Falso aguijón", "izquierda", "virabhadrasana-1"], "derecha"),
  D("carronero", 3.2, 1.3, ["Excavar", "frente", "coger"], ["Empujón de la pareja", "izquierda", "virabhadrasana-1"], "derecha"),
];

export const dueloDe = (id: string): CriaturaDuelo | undefined => DUELOS_INSECTOS.find((d) => d.id === id);
// Uno por encargado (los colosales, el pulpo y la abeja de la celda, no cuentan: no tienen duelo aquí).
if (DUELOS_INSECTOS.length !== ENCARGADOS.length) throw new Error("Un duelo por insecto encargado");
