import type { MaestroSantuario } from "../domain/maestro";

/**
 * LOS MAESTROS DE LAS NUBES: uno por cada especie de su fauna (nubes-abierto/data/fauna.ts FAUNA_NUBES), los artrópodos
 * gigantes del Carbonífero. Lo que hace cada especie: lo que dejan ver sus fósiles y sus rastros, y donde no los hay, lo que
 * hacen sus parientes de hoy, dicho así (fauna/data/morfologia/conductas-prehistoricos.ts, con sus fuentes). Que tome forma
 * humana y enseñe hechizos, ficción. Su forma humana es también la de la guerra (macrocosmos/data/maestros-guerra.ts).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

export const MAESTROS_NUBES: readonly MaestroSantuario[] = [
  {
    id: "meganeura", nombre: "La libélula gigante", hechizo: "impulso:en-linea",
    materia: "cruzar un claro entero sin frenar",
    leccion: {
      pasos: ["Recorre su claro por encima del agua", "Ve un insecto al vuelo", "Junta las patas espinosas en forma de cesta", "Lo atrapa sin dejar de volar"],
      mal: ["Gira en seco para perseguirlo, como una libélula de hoy", "Lo espera quieta en una telaraña"],
      fuente: `${W("Meganeura")}; ${W("Dragonfly")}`,
    },
    humana: { altura: 1.82, piel: 0x4a4450, ropa: 0xe0782a, pantalon: 0x23242c },
  },
  {
    id: "mazothairos", nombre: "El insecto de seis alas", hechizo: "cuidar:savia",
    materia: "tomar de la planta solo lo que hace falta",
    leccion: {
      pasos: ["Se posa en la planta con las alas tendidas", "Apoya el pico", "Clava los estiletes en lo tierno", "Sorbe el jugo"],
      mal: ["Pliega las alas sobre el lomo antes de comer", "Mastica la hoja entera"],
      fuente: W("Palaeodictyoptera"),
    },
    humana: { altura: 1.76, piel: 0xb88ab0, ropa: 0xe8b64a, pantalon: 0x4a3550 },
  },
  {
    id: "arthropleura", nombre: "El milpiés gigante", hechizo: "cuidar:muda",
    materia: "esconderse a tiempo para crecer",
    leccion: {
      pasos: ["La piel se le queda pequeña", "Busca un escondite, quizá un tronco hueco", "Muda y se queda quieto mientras está blando", "Sale con alguna placa más"],
      mal: ["Muda en mitad del camino, a la vista", "Crece sin cambiar nunca de piel"],
      fuente: `${W("Arthropleura")} (dónde mudaba es una hipótesis)`,
    },
    humana: { altura: 1.96, piel: 0x8e4a36, ropa: 0xd0703a, pantalon: 0x4a221e },
  },
  {
    id: "myriacantherpestes", nombre: "El milpiés de espinas", hechizo: "cuidar:nido",
    materia: "guardar el nido sin moverse de él",
    leccion: {
      pasos: ["Elige un sitio húmedo bajo las hojas", "Hace un nido de tierra", "Pone los huevos dentro", "Se queda a guardarlo"],
      mal: ["Deja los huevos al sol", "Se los lleva volando a otro árbol"],
      fuente: `${W("Millipede")} (así lo hacen algunos milpiés de hoy; del suyo no hay fósiles); ${W("Myriacantherpestes")}`,
    },
    humana: { altura: 1.74, piel: 0x6a9a84, ropa: 0xe8d8a0, pantalon: 0x2f5a52 },
  },
  {
    id: "hibbertopterus", nombre: "El acorazado de las ciénagas", hechizo: "rastrear:rastrillo",
    materia: "encontrar con las manos lo que el barro esconde",
    leccion: {
      pasos: ["Entra despacio en el agua baja", "Hunde los brazos espinosos en el barro", "Barre el fondo", "Se lleva a la boca lo que ha quedado entre las espinas"],
      mal: ["Persigue peces a toda velocidad", "Agarra la comida con dos pinzas grandes"],
      fuente: `${W("Hibbertopterus")}; ${W("Eurypterid")}`,
    },
    humana: { altura: 1.9, piel: 0x8a8a6a, ropa: 0x5c6650, pantalon: 0x3a3a2c },
  },
  {
    id: "pulmonoscorpius", nombre: "El escorpión gigante", hechizo: "rastrear:ojos-de-dia",
    materia: "mirar antes de moverse",
    leccion: {
      pasos: ["Sale de su grieta con luz", "Busca con sus ojos grandes de los lados", "Sujeta a la presa con las pinzas", "La pica con el aguijón"],
      mal: ["Espera a que sea noche cerrada, como los de hoy", "Lanza el veneno desde lejos"],
      fuente: `${W("Pulmonoscorpius")}; ${W("Scorpion")}`,
    },
    humana: { altura: 1.86, piel: 0x7a808a, ropa: 0xb8502a, pantalon: 0x2c3038 },
  },
];
