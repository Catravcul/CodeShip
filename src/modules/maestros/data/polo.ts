import type { MaestroSantuario } from "../domain/maestro";

/**
 * LOS MAESTROS DEL POLO: uno por cada especie de su fauna (polo/data/hinlopen.ts FAUNA_POLO). Cinco enseñan el hechizo que
 * su especie ya tenía en el grimorio (la morsa, la orca, el oso, la ballena y el zorro). Lo que hace cada especie, real y
 * con su fuente; que tome forma humana y enseñe hechizos, ficción.
 */
export const MAESTROS_POLO: readonly MaestroSantuario[] = [
  {
    id: "oso-polar", nombre: "El oso polar", hechizo: "rastrear:olfato",
    materia: "oler lo que no se ve, y esperar",
    leccion: {
      pasos: ["Huele el respiradero desde lejos, contra el viento", "Se acerca despacio por el hielo", "Se queda quieto junto al agujero", "Golpea cuando la foca sale a respirar"],
      mal: ["Cava en cualquier sitio hasta encontrar algo", "Se mete en el agua y persigue a la foca nadando"],
      fuente: "Stirling 1988, Polar Bears; Wikipedia, https://en.wikipedia.org/wiki/Polar_bear",
    },
    humana: { altura: 2.05, piel: 0xf2ecdc, ropa: 0x2a5a8a, pantalon: 0x2e3440 },
  },
  {
    id: "foca-anillada", nombre: "La foca anillada", hechizo: "impulso:respiradero",
    materia: "dejar siempre una salida abierta",
    leccion: {
      pasos: ["Rasca el hielo nuevo con las uñas de las aletas", "Vuelve a menudo para que no se cierre", "Mantiene varios agujeros a la vez", "Hace su cueva en la nieve, encima de uno"],
      mal: ["Rompe el hielo de un cabezazo al salir", "Usa siempre el mismo agujero"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Ringed_seal",
    },
    humana: { altura: 1.62, piel: 0x8a8f96, ropa: 0x3f6f8f, pantalon: 0x2b3036 },
  },
  {
    id: "morsa", nombre: "La morsa", hechizo: "rastrear:bigotes",
    materia: "palpar el fondo a oscuras; es la insignia del polo, cazada por su marfil",
    leccion: {
      pasos: ["Baja al fondo y apoya el hocico", "Barre el barro con los bigotes", "Echa un chorro de agua para destapar la almeja", "Sorbe la carne y deja la concha"],
      mal: ["Cava con los colmillos como con una pala", "Rompe la concha con los dientes y se la traga"],
      fuente: "Fay 1982, North American Fauna 74; Wikipedia, https://en.wikipedia.org/wiki/Walrus",
    },
    humana: { altura: 1.9, piel: 0x9a6a55, ropa: 0x7a2f3a, pantalon: 0x33363e },
  },
  {
    id: "beluga", nombre: "La beluga", hechizo: "rastrear:trino",
    materia: "conversar sin verse",
    leccion: {
      pasos: ["Cambia la forma de la frente para dirigir el sonido", "Suelta silbidos y trinos", "Escucha el eco y a las demás", "Encuentra la grieta por la que respirar juntas"],
      mal: ["Saca la cabeza y grita en el aire", "Se queda callada bajo el hielo hasta que la buscan"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Beluga_whale",
    },
    humana: { altura: 1.8, piel: 0xf4f4f0, ropa: 0x6fa6b8, pantalon: 0xd6dee2 },
  },
  {
    id: "ballena", nombre: "La ballena jorobada", hechizo: "rastrear:canto",
    materia: "una canción que se aprende de otras y cambia cada año",
    leccion: {
      pasos: ["Baja y se queda quieta, con la cabeza hacia abajo", "Canta sus frases en orden", "Repite el tema entero, a veces durante horas", "Cambia un trozo cuando oye el de otras"],
      mal: ["Canta solo en la superficie, al saltar", "Inventa una canción distinta cada vez"],
      fuente: "Payne y McVay 1971, Science 173: 585; Wikipedia, https://en.wikipedia.org/wiki/Humpback_whale",
    },
    humana: { altura: 2.08, piel: 0x3a4048, ropa: 0xdfe4e6, pantalon: 0x22262c },
  },
  {
    id: "orca", nombre: "La orca", hechizo: "rastrear:eco",
    materia: "lo que enseñan las abuelas a su grupo",
    leccion: {
      pasos: ["Ve una foca sobre un témpano", "Se junta con las suyas en fila", "Nadan a la vez y levantan una ola", "La ola barre el témpano"],
      mal: ["Salta encima del témpano ella sola", "Espera a que el hielo se derrita"],
      fuente: "Visser et al. 2008, Marine Mammal Science 24: 225 (en la Antártida); Wikipedia, https://en.wikipedia.org/wiki/Orca",
    },
    humana: { altura: 1.94, piel: 0x15171a, ropa: 0xf2f2f0, pantalon: 0x15171a },
  },
  {
    id: "arao", nombre: "El arao", hechizo: "impulso:vuelo-hondo",
    materia: "volar también por debajo",
    leccion: {
      pasos: ["Se deja caer de la cornisa y planea hasta el mar", "Se zambulle con las alas a medio abrir", "Vuela hacia lo hondo batiendo las alas", "Sube con un solo pez para el pollo"],
      mal: ["Rema solo con las patas", "Pesca posado en la orilla"],
      fuente: "Croll et al. 1992, The Auk 109: 344; Wikipedia, https://en.wikipedia.org/wiki/Thick-billed_murre",
    },
    humana: { altura: 1.6, piel: 0x1c1c20, ropa: 0xf4f4f2, pantalon: 0x24242a },
  },
  {
    id: "gaviota-marfil", nombre: "La gaviota marfil", hechizo: "rastrear:huellas",
    materia: "seguir a otro y aprovechar lo que sobra",
    leccion: {
      pasos: ["Vuela a lo largo del borde del hielo", "Ve a un oso y lo sigue de lejos", "Espera a que el oso se vaya", "Come lo que ha dejado"],
      mal: ["Le quita la foca al oso en cuanto la caza", "Pesca en alta mar, lejos del hielo"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Ivory_gull",
    },
    humana: { altura: 1.62, piel: 0xfaf8f0, ropa: 0xe8e2d0, pantalon: 0x2a2a2c },
  },
  {
    id: "zorro-artico", nombre: "La zorra ártica", hechizo: "rastrear:oido",
    materia: "escuchar bajo la nieve",
    leccion: {
      pasos: ["Se para y ladea la cabeza", "Oye al lemming bajo la nieve", "Salta muy alto", "Cae de morro justo encima"],
      mal: ["Cava una zanja hasta dar con él", "Corre en círculos para que salga"],
      fuente: "Wikipedia, https://en.wikipedia.org/wiki/Arctic_fox",
    },
    humana: { altura: 1.66, piel: 0xf4f4f2, ropa: 0x3a4a6a, pantalon: 0x2a2a3a },
  },
  {
    id: "reno", nombre: "El reno", hechizo: "rastrear:ultravioleta",
    materia: "ver en la noche larga",
    leccion: {
      pasos: ["En invierno el fondo de sus ojos pasa de dorado a azul", "Ve oscuro el liquen sobre la nieve clara", "Aparta la nieve con las pezuñas", "Come y deja el hueco a los demás"],
      mal: ["Busca hierba verde bajo el hielo del mar", "Espera a la luz del día para comer"],
      fuente: "Hogg et al. 2011, J. Exp. Biol. 214: 2014; Wikipedia, https://en.wikipedia.org/wiki/Reindeer",
    },
    humana: { altura: 1.78, piel: 0x8f8478, ropa: 0x8a2a2a, pantalon: 0x3a332e },
  },
];
