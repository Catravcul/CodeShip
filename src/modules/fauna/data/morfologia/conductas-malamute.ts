import { actor, cosa, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DEL MALAMUTE DE ALASKA (T38, D22): su cachorro está en el piso de cría del santuario 1
 * (`cachorro-malamute`), así que la especie tiene su catálogo propio. Medidas en largos del adulto (~1,05 m).
 */
const PI = Math.PI;
const AKC = "AKC, Alaskan Malamute, https://www.akc.org/dog-breeds/alaskan-malamute/";
/** Un cachorro recién nacido: unos 20 cm (supuesto, de los ~450 g al nacer de las razas grandes). */
const RECIEN = { mide: 0.19, nombre: "cachorro recién nacido, ciego y sordo" } as const;
const CACHORRO = { mide: 0.4, nombre: "cachorro de unas 5 semanas" } as const;

export const CONDUCTAS_MALAMUTE: readonly Conducta[] = [
  {
    id: "juego", especie: "malamute", categoria: "social", nombre: "La reverencia del juego",
    describe: "Para invitar a jugar, baja el pecho hasta el suelo con las patas delanteras estiradas y deja la grupa alta, moviendo la cola: «lo que sigue es juego». Después se persiguen, se revuelcan y se muerden sin apretar.",
    fuente: real("Bekoff 1977, Science 197: 1097–1099 (la reverencia del juego en los cánidos: «play bow»)"), medio: "nieve", duracion: 12,
    reparto: [
      actor("perro", "adulto", [p(0, "andar", [-0.8, 0, -0.6], 0.7), p(2, "excavar", [-0.3, 0, -0.2], 0.7, { pitch: 0.35 }), p(4.5, "saltar", [0.4, 0, 0.5], 0.9, { pitch: 0 }), p(6, "luchar", [0.2, 0, 0.3], 0.9), p(9, "andar", [-0.6, 0, -0.6], PI + 0.6)]),
      actor("otro", "pareja", [p(0, "alerta", [0.6, 0, 0.7], PI + 0.7), p(3, "andar", [0.9, 0, 1.0], 0.6), p(5, "luchar", [0.5, 0, 0.5], PI + 0.9), p(9, "andar", [1.2, 0, -0.2], PI)]),
    ],
    momentos: momentos([[0, "Se acerca"], [2, "Reverencia: el pecho abajo, la grupa alta"], [5, "Juegan a pelear, sin apretar"]]),
  },
  {
    id: "aullar", especie: "malamute", categoria: "social", tambien: ["defensa"], nombre: "Habla y aúlla, casi no ladra",
    describe: "No es un perro ladrador: se comunica con un «gu-gu» como de conversación y aúlla, la cabeza alta y el hocico al cielo, como el lobo; los de la casa le contestan.",
    fuente: real(`${AKC} (no son ladradores: «talk» con un «woo woo» y aúllan)`), medio: "nieve", duracion: 10,
    reparto: grupo("perro", "grupo", 3, (i) => [p(0, "calma", [(i - 1) * 0.9, 0, (i % 2) * 0.5], (i - 1) * 0.4), p(2 + i * 0.6, "alerta"), p(3 + i * 0.6, "erguido", undefined, undefined, { pitch: -0.35 }), p(8, "calma", undefined, undefined, { pitch: 0 })]),
    momentos: momentos([[0, "Uno empieza"], [3, "Aúllan juntos, el hocico al cielo"]]),
  },
  {
    id: "parto", especie: "malamute", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "El parto en la paridera",
    describe: "A los ~63 días de gestación, tumbada en un sitio resguardado que ha preparado, pare la camada uno a uno; rompe la bolsa de cada cachorro, lo lame para que respire y corta el cordón. Nacen ciegos y sordos y se arriman a ella.",
    fuente: real("Scott y Fuller 1965, Genetics and the Social Behavior of the Dog (Chicago): el parto, el periodo neonatal (ojos cerrados unas dos semanas); gestación de ~63 días: Wikipedia, https://en.wikipedia.org/wiki/Dog"), medio: "nieve", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2), p(3, "acicalar"), p(5, "tumbado"), p(8, "acicalar"), p(10, "tumbado")]),
      ...grupo("cachorro", "cria", 4, (i) => [p(0, "quieto", [-0.15, 0, -0.35 + i * 0.05], 0, { visible: false }), p(2 + i * 2.5, "calma", undefined, undefined, { visible: true }), p(3.5 + i * 2.5, "mamar", [0.12, 0, -0.25 + i * 0.14], PI / 2)], () => RECIEN),
    ],
    momentos: momentos([[0, "Tumbada en la paridera"], [2, "Nace un cachorro: lo lame para que respire"], [6, "Se arriman a mamar"]]),
  },
  {
    id: "destete", especie: "malamute", categoria: "crianza", tambien: ["alimentacion"], nombre: "Amamanta y regurgita al destetar",
    describe: "Amamanta a la camada tumbada de lado; desde las 4–5 semanas los cachorros le lamen el hocico y ella les regurgita comida a medio digerir, como hace la loba: así pasan de la leche a la carne.",
    fuente: real("Malm y Jensen 1993, Applied Animal Behaviour Science 36: 47–64 (la regurgitación de la perra como forma de destete)"), medio: "nieve", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2), p(5, "alerta", [0, 0, 0.2], PI), p(7, "escupir"), p(10, "calma")]),
      ...grupo("cachorro", "cria", 3, (i) => [p(0, "mamar", [0.2, 0, -0.3 + i * 0.25], PI / 2), p(5, "andar", [-0.3 + i * 0.3, 0, -0.25], 0), p(6, "mamar", [-0.2 + i * 0.2, 0, -0.15]), p(8, "comer", [-0.2 + i * 0.2, 0, -0.1])], () => CACHORRO),
    ],
    momentos: momentos([[0, "Maman"], [5, "Le lamen el hocico"], [7, "Les regurgita comida: el destete"]]),
  },
  {
    id: "dormir", especie: "malamute", categoria: "sueno", nombre: "Duerme enroscado en la nieve",
    describe: "Con frío duerme enroscado sobre la nieve, el hocico bajo el penacho de la cola, que hace de bufanda; su doble capa de pelo aísla tan bien que la nieve que le cae encima no se derrite.",
    fuente: supuesto(`de los perros de trineo árticos (la cola sobre el hocico); la doble capa de pelo: ${AKC}`), medio: "nieve", duracion: 10,
    reparto: [actor("perro", "adulto", [p(0, "andar", [0.6, 0, 0.6], PI + 0.8), p(2.5, "dormir", [0, 0, 0], PI + 1.2)])],
    momentos: momentos([[0, "Da vueltas y se echa"], [2.5, "Enroscado, la cola sobre el hocico"]]),
  },
  {
    id: "excavar", especie: "malamute", categoria: "nido", nombre: "Cava un hoyo en la nieve",
    describe: "Cava con las patas delanteras un hoyo poco hondo en la nieve (o en la tierra en verano) para echarse a resguardo del viento o al fresco: los malamutes son grandes excavadores.",
    fuente: real(`${AKC} (les encanta cavar)`), medio: "nieve", duracion: 10,
    reparto: [actor("perro", "adulto", [p(0, "andar", [-0.8, 0, -0.5], 1), p(2, "excavar", [0, 0, 0], 0.4), p(7, "dormir", [0, -0.05, 0], 1.6)]), cosa("hoyo", "nido", "nieve", 0.7, [p(0, "quieto", [0, 0, 0.35], 0, { escala: 0.3 }), p(7, undefined, undefined, undefined, { escala: 1 })], { nombre: "la nieve que echa atrás" })],
    momentos: momentos([[0, "Elige el sitio"], [2, "Cava con las delanteras"], [7, "Se echa en su hoyo"]]),
  },
];
