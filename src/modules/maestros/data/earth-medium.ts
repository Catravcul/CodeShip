import type { MaestroSantuario } from "../domain/maestro";

/**
 * LOS MAESTROS DE EARTH MEDIO: uno por cada especie de su fauna (earth-medium/data/fauna.ts FAUNA_TIERRA), los animales de Hell
 * Creek. Lo que hace cada uno: lo que dejan ver sus huesos, y donde no los hay, lo que hacen sus parientes, dicho así
 * (fauna/data/morfologia/conductas-cretacicos.ts, con sus fuentes). Que tome forma humana y enseñe hechizos, ficción.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

export const MAESTROS_TIERRA: readonly MaestroSantuario[] = [
  {
    id: "triceratops", nombre: "El tricerátops", hechizo: "cuidar:gola",
    materia: "plantarse para que nadie tenga que pelear",
    leccion: {
      pasos: ["Ve venir al tiranosaurio", "Se vuelve de frente, con los suyos detrás", "Baja la cabeza y enseña la gola y los cuernos", "Aguanta en su sitio hasta que el otro se va"],
      mal: ["Le da la espalda y se sienta", "Esconde la cabeza entre los helechos"],
      fuente: `${W("Triceratops")} (un fósil con la mordida de un tiranosaurio ya curada; que protegiera a los suyos, como los bueyes de hoy, es una idea)`,
    },
    humana: { altura: 1.92, piel: 0x8a6a4e, ropa: 0xc06a3a, pantalon: 0x4a3a2c },
  },
  {
    id: "edmontosaurio", nombre: "El edmontosaurio", hechizo: "impulso:dos-patas",
    materia: "cambiar de paso a tiempo",
    leccion: {
      pasos: ["Pasta a cuatro patas con la manada", "Oye el peligro", "Se levanta sobre las dos de atrás", "Corre con todos hasta lo abierto"],
      mal: ["Huye arrastrando la barriga", "Se queda solo y se separa de la manada"],
      fuente: W("Edmontosaurus"),
    },
    humana: { altura: 1.88, piel: 0x9a7a58, ropa: 0x6f8a4a, pantalon: 0x3c4630 },
  },
  {
    id: "anquilosaurio", nombre: "El anquilosaurio", hechizo: "cuidar:coraza",
    materia: "estar tranquilo porque se está protegido",
    leccion: {
      pasos: ["Nota que alguien se acerca", "Se pega al suelo: por arriba solo hay hueso", "Gira para ponerle la cola delante", "Mueve la maza de lado a lado"],
      mal: ["Se da la vuelta y enseña la barriga", "Sale corriendo más deprisa que nadie"],
      fuente: W("Ankylosaurus"),
    },
    humana: { altura: 1.78, piel: 0x7a5a44, ropa: 0x8a7a5a, pantalon: 0x40382c },
  },
  {
    id: "paquicefalosaurio", nombre: "El paquicefalosaurio", hechizo: "impulso:embestida",
    materia: "medirse sin hacerse daño de verdad",
    leccion: {
      pasos: ["Se pone frente a otro de los suyos", "Baja la cúpula y estira el cuello", "Empuja con la cabeza", "Se aparta, y los golpes se curan"],
      mal: ["Muerde al otro en la cola", "Golpea con la cúpula aún blanda de una cría"],
      fuente: `${W("Pachycephalosaurus")} (una de cada cinco cúpulas tiene heridas curadas; cómo se golpeaban se discute)`,
    },
    humana: { altura: 1.76, piel: 0x6e4c3a, ropa: 0xd0924a, pantalon: 0x38404a },
  },
  {
    id: "tiranosaurio", nombre: "El tiranosaurio", hechizo: "rastrear:gran-olfato",
    materia: "oler lo que está lejos antes de dar un paso",
    leccion: {
      pasos: ["Levanta la cabeza contra el viento", "Huele una presa que no ve", "Se acerca con los ojos al frente, midiendo la distancia", "Muerde una vez, hasta el hueso"],
      mal: ["Espera a que la presa se mueva porque quieto no la ve", "La sujeta con los brazos y la mastica despacio"],
      fuente: `${W("Tyrannosaurus")}; Zelenitsky, Therrien y Kobayashi 2009, «Olfactory acuity in theropods», Proceedings of the Royal Society B 276: 667–673`,
    },
    humana: { altura: 2.02, piel: 0x6a4634, ropa: 0x7a2e26, pantalon: 0x2a2622 },
  },
  {
    id: "anzu", nombre: "El anzu", hechizo: "cuidar:nidada",
    materia: "dar calor sin aplastar",
    leccion: {
      pasos: ["Pone los huevos en corro", "Deja libre el centro", "Se sienta ahí, sin pisarlos", "Los tapa con las plumas de los brazos"],
      mal: ["Se sienta encima de los huevos con todo su peso", "Los entierra y se marcha para siempre"],
      fuente: `${W("Oviraptoridae")} (así se han hallado sus parientes; de él no hay nidos); ${W("Anzu_wyliei")}`,
    },
    humana: { altura: 1.8, piel: 0xb08a6a, ropa: 0x3a8a9a, pantalon: 0x5a3a5a },
  },
  {
    id: "aquerorraptor", nombre: "El aquerorraptor", hechizo: "impulso:salto-en-hoz",
    materia: "saltar solo cuando se va a acertar",
    leccion: {
      pasos: ["Se agacha entre los helechos", "Salta sobre una presa menor que él", "La sujeta con la garra en hoz", "Aletea con los brazos para no caerse mientras come"],
      mal: ["Ataca él solo a un tricerátops adulto", "Rompe los huesos con los dientes"],
      fuente: `${W("Dromaeosauridae")} (la caza con la garra es un modelo hecho con sus parientes); ${W("Acheroraptor")}`,
    },
    humana: { altura: 1.74, piel: 0x8a5e44, ropa: 0x2f4a5e, pantalon: 0x23282e },
  },
  {
    id: "ornitomimo", nombre: "El ornitomimo", hechizo: "rastrear:ojos-de-corredor",
    materia: "mirar lejos y decidir pronto",
    leccion: {
      pasos: ["Levanta la cabeza sobre los helechos", "Mira a los lados con sus ojos grandes", "Ve el peligro antes de que llegue", "Echa a correr sobre sus patas largas"],
      mal: ["Muerde con sus dientes afilados", "Espera a tenerlo encima"],
      fuente: W("Ornithomimus"),
    },
    humana: { altura: 1.86, piel: 0xa87a54, ropa: 0xe0b04a, pantalon: 0x5a4a3a },
  },
  {
    id: "tescelosaurio", nombre: "El tescelosaurio", hechizo: "cuidar:escondite",
    materia: "saber dónde meterse cuando no se es el más fuerte",
    leccion: {
      pasos: ["Come plantas bajas junto al río", "Huele algo que no le gusta", "Se mete despacio entre los troncos", "Se queda quieto hasta que pasa"],
      mal: ["Ruge para que lo vean", "Se sube a la rama más alta"],
      fuente: `${W("Thescelosaurus")} (buen olfato y oído flojo; que se escondiera bajo tierra es una hipótesis)`,
    },
    humana: { altura: 1.68, piel: 0x7c6448, ropa: 0x5e7a4e, pantalon: 0x3a3226 },
  },
  {
    id: "campsosaurio", nombre: "El campsosaurio", hechizo: "rastrear:agua-baja",
    materia: "esperar quieto en el agua baja",
    leccion: {
      pasos: ["Se queda en el fondo, cerca de la orilla", "Saca solo la punta del hocico para respirar", "Un pez pasa cerca", "Da un golpe de lado con el hocico fino y lo atrapa"],
      mal: ["Persigue a un ciervo por la orilla", "Mastica helechos flotando boca arriba"],
      fuente: W("Champsosaurus"),
    },
    humana: { altura: 1.72, piel: 0x66705a, ropa: 0x4a8a84, pantalon: 0x2c3a38 },
  },
];
