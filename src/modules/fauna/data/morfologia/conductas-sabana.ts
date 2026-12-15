import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real } from "./tipos";

/**
 * K7: LAS CONDUCTAS DE LA FAUNA DE LA SABANA DEL SERENGETI (santuario1-sabana.ts; reglas.md §1.8: cinco o más de cuatro
 * categorías o más, cada una con su fuente). Medidas en largos del adulto de la especie (el L de su ficha).
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const SERENGETI = "Sinclair y Norton-Griffiths 1979, «Serengeti: Dynamics of an Ecosystem» (University of Chicago Press)";
const ESTES = "Estes 1991, «The Behavior Guide to African Mammals» (University of California Press)";

const cria = (mide: number, fuente: string, nombre = "cría recién nacida") => ({ mide, nombre, mideFuente: real(fuente) });

// ── Ñu ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
const CRIA_NU = cria(0.4, `${W("Blue_wildebeest")}: la cría nace con ~20 kg`);
const NU: Conducta[] = [
  {
    id: "migracion", especie: "nu", categoria: "social", nombre: "La gran migración",
    describe: "Cerca de 1,3 millones de ñus, con cebras y gacelas, dan cada año la vuelta al Serengeti y al Mara siguiendo las lluvias y la hierba nueva: en fila, por los mismos caminos, cruzando los ríos.",
    fuente: real(`${W("Blue_wildebeest")}; ${SERENGETI}`), medio: "tierra", duracion: 14,
    reparto: grupo("nu", "grupo", 7, (i) => [p(0, "andar", [(i % 2) * 0.7 - 0.35, 0, 3 - i * 1.1], PI), p(14, undefined, [(i % 2) * 0.7 - 0.35, 0, -1.5 - i * 1.1])]),
    momentos: momentos([[0, "Siguen a la lluvia"], [7, "1,3 millones, en fila"]]),
  },
  {
    id: "parto", especie: "nu", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Paren todas a la vez",
    describe: "En las llanuras del sur, entre enero y marzo, nacen unas 8 000 crías al día durante tres semanas: tantas que los depredadores no dan abasto. La cría se pone en pie en minutos.",
    fuente: real(`${W("Blue_wildebeest")}; Estes 1976, «The significance of breeding synchrony in the wildebeest», East African Wildlife Journal 14: 135`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.4), p(2, "poner"), p(7, "comer")]),
      actor("cria", "cria", [p(0, "quieto", [-0.1, 0, -0.5], 0.4, { visible: false }), p(3, "tumbado", undefined, undefined, { visible: true }), p(6, "alerta"), p(8, "andar", [0.3, 0, 0.2], 0.4)], CRIA_NU),
    ],
    momentos: momentos([[0, "Febrero, en las llanuras"], [3, "Nace"], [6, "En pie en minutos"]]),
  },
  {
    id: "seguir", especie: "nu", categoria: "crianza", nombre: "La cría corre pegada a su madre",
    describe: "La cría sigue a su madre desde el primer día, pegada a su costado: corre con la manada a los pocos minutos de nacer y mama en marcha.",
    fuente: real(`${W("Blue_wildebeest")}; ${ESTES}`), medio: "tierra", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "andar", [0, 0, 2], PI), p(10, undefined, [0, 0, -2])]),
      actor("cria", "cria", [p(0, "andar", [0.35, 0, 2], PI), p(5, "mamar", [0.3, 0, 0]), p(6, "andar"), p(10, undefined, [0.35, 0, -2])], { ...CRIA_NU, mide: 0.5, nombre: "cría de dos semanas" }),
    ],
    momentos: momentos([[0, "Pegada a su madre"], [5, "Mama en marcha"]]),
  },
  {
    id: "huir-leon", especie: "nu", categoria: "defensa", nombre: "Huye en estampida del león",
    describe: "Ante un león la manada se aparta y huye en estampida a 80 km/h; si el peligro pasa, vuelve a pastar a pocos metros de los depredadores saciados.",
    fuente: real(`${W("Blue_wildebeest")}; ${ESTES}`), medio: "tierra", duracion: 10,
    reparto: [
      ...grupo("nu", "grupo", 4, (i) => [p(0, "comer", [i * 0.8 - 1.2, 0, 0], 0), p(3, "alerta"), p(4, "correr", undefined, PI), p(10, undefined, [i * 0.8 - 1.2, 0, -5])]),
      actor("leon", "depredador", [p(0, "andar", [0, 0, 4], PI), p(4, "correr"), p(10, undefined, [0, 0, -1])], { especie: "leon" }),
    ],
    momentos: momentos([[0, "Pastan"], [3, "¡Un león!"], [4, "Estampida"]]),
  },
  {
    id: "pastar", especie: "nu", categoria: "alimentacion", nombre: "Pace la hierba corta",
    describe: "Prefiere la hierba corta y tierna de las llanuras volcánicas del sur, rica en fósforo: por eso las crías nacen allí; con el labio ancho arranca a ras del suelo.",
    fuente: real(`${W("Blue_wildebeest")}; Murray 1995, «Specific nutrient requirements and migration of wildebeest», en Serengeti II`), medio: "tierra", duracion: 8,
    reparto: [actor("nu", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 0.4, fijo([0, 0, 0.6]))],
    momentos: momentos([[0, "La hierba corta del sur"]]),
  },
];

// ── Cebra ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const CRIA_CEBRA = cria(0.4, `${W("Plains_zebra")}: el potro nace con ~30 kg`, "potro");
const CEBRA: Conducta[] = [
  {
    id: "familia", especie: "cebra", categoria: "social", nombre: "Un semental y sus yeguas",
    describe: "Viven en familias estables de un semental, varias yeguas y sus potros, que se unen en manadas de miles en la migración; se acicalan unas a otras mordisqueándose el cuello.",
    fuente: real(`${W("Plains_zebra")}; ${ESTES}`), medio: "tierra", duracion: 10,
    reparto: [actor("semental", "adulto", [p(0, "alerta", [0, 0, 0.8], 0)]), ...grupo("yegua", "grupo", 3, (i) => [p(0, "comer", [i * 0.9 - 0.9, 0, -0.5], 0.3 * i), p(5, "acicalar")])],
    momentos: momentos([[0, "La familia"], [5, "Se acicalan"]]),
  },
  {
    id: "coz", especie: "cebra", categoria: "defensa", nombre: "Cocea a la hiena",
    describe: "El semental se queda atrás para proteger a su familia: muerde y cocea a las hienas y los perros salvajes que la acosan; una coz puede romper una mandíbula.",
    fuente: real(`${W("Plains_zebra")}; Kruuk 1972, «The Spotted Hyena» (University of Chicago Press)`), medio: "tierra", duracion: 10,
    reparto: [
      actor("semental", "adulto", [p(0, "alerta", [0, 0, 0], PI), p(3, "coletazo"), p(6, "correr", undefined, 0), p(10, undefined, [0, 0, 3])]),
      actor("hiena", "depredador", [p(0, "correr", [0, 0, -2.5], 0), p(3, "alerta", [0, 0, -0.9]), p(6, "andar", undefined, PI), p(10, undefined, [0, 0, -3])], { especie: "hiena-manchada" }),
    ],
    momentos: momentos([[0, "La hiena acosa"], [3, "¡Coz!"]]),
  },
  {
    id: "pastar", especie: "cebra", categoria: "alimentacion", nombre: "Corta la hierba alta",
    describe: "Con los incisivos de arriba y abajo corta las hierbas altas y bastas que los rumiantes no aprovechan: va delante en la migración y abre paso a los ñus.",
    fuente: real(`${W("Plains_zebra")}; Bell 1971, «A grazing ecosystem in the Serengeti», Scientific American 225: 86`), medio: "tierra", duracion: 8,
    reparto: [actor("cebra", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 0.5, fijo([0, 0, 0.6]))],
    momentos: momentos([[0, "Hierba alta y basta"]]),
  },
  {
    id: "potro", especie: "cebra", categoria: "crianza", nombre: "El potro aprende sus rayas",
    describe: "Los primeros días la madre aparta a las demás para que el potro aprenda sus rayas, su voz y su olor y la reconozca entre miles.",
    fuente: real(`${W("Plains_zebra")}; ${ESTES}`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "alerta", [0, 0, 0], 0.4), p(5, "calma")]), actor("potro", "cria", [p(0, "andar", [0.5, 0, 0.6], 3), p(5, "mamar", [0.3, 0, -0.05], 0.6)], CRIA_CEBRA)],
    momentos: momentos([[0, "La madre aparta a las demás"], [5, "La reconoce"]]),
  },
  {
    id: "parto", especie: "cebra", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Nace el potro",
    describe: "Tras ~12 meses de gestación nace un solo potro, pardo y rayado, que se pone en pie en 15 minutos y anda en una hora.",
    fuente: real(W("Plains_zebra")), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.4), p(2, "poner"), p(6, "calma")]), actor("potro", "cria", [p(0, "quieto", [-0.1, 0, -0.55], 0.4, { visible: false }), p(3, "tumbado", undefined, undefined, { visible: true }), p(7, "andar", [0.3, 0, 0], 0.4)], CRIA_CEBRA)],
    momentos: momentos([[0, "Un año de gestación"], [3, "Nace"], [7, "En pie"]]),
  },
];

// ── Gacela de Thomson ───────────────────────────────────────────────────────────────────────────────────────────────
const CRIA_GAC = cria(0.35, `${W("Thomson's_gazelle")}: la cría nace con 2–3 kg`);
const GACELA: Conducta[] = [
  {
    id: "stotting", especie: "gacela-thomson", categoria: "defensa", nombre: "Salta en vertical ante el guepardo",
    describe: "Al ver un depredador salta con las cuatro patas rígidas («stotting»): le dice que está fuerte y lo ha visto; los guepardos persiguen menos a las que saltan.",
    fuente: real(`${W("Stotting")}; Caro 1986, «The functions of stotting in Thomson's gazelles», Animal Behaviour 34: 663`), medio: "tierra", duracion: 10,
    reparto: [actor("gacela", "adulto", [p(0, "alerta", [0, 0, 0], PI), p(2, "saltar"), p(4, "saltar", [0, 0, -1]), p(6, "correr", undefined, PI), p(10, undefined, [0, 0, -4])]), actor("guepardo", "depredador", [p(0, "andar", [0, 0, 3], PI), p(6, "alerta")], { especie: "guepardo" })],
    momentos: momentos([[0, "La ve"], [2, "Salta: «te he visto»"], [6, "Huye en zigzag"]]),
  },
  {
    id: "pastar", especie: "gacela-thomson", categoria: "alimentacion", nombre: "Pace la hierba que dejan los ñus",
    describe: "Va detrás de la migración: pace los brotes cortos y nuevos que crecen donde ya pasaron las cebras y los ñus (la sucesión de pastoreo).",
    fuente: real(`${W("Thomson's_gazelle")}; Bell 1971, Scientific American 225: 86`), medio: "tierra", duracion: 8,
    reparto: [actor("gacela", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 0.3, fijo([0, 0, 0.5]))],
    momentos: momentos([[0, "Los brotes nuevos"]]),
  },
  {
    id: "esconder", especie: "gacela-thomson", categoria: "crianza", nombre: "Esconde a su cría en la hierba",
    describe: "La cría se queda tumbada e inmóvil en la hierba durante semanas mientras su madre pace cerca y vuelve a amamantarla; si se acerca un chacal, la madre lo embiste.",
    fuente: real(`${W("Thomson's_gazelle")}; ${ESTES}`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "comer", [1.5, 0, 0], 0), p(5, "andar", [0.3, 0, 0], -1.6), p(7, "calma")]), actor("cria", "cria", [p(0, "tumbado", [0, 0, 0], 0), p(7, "mamar")], CRIA_GAC), cosa("hierba", "planta", "hierba", 0.3, fijo([0, 0, 0.2]))],
    momentos: momentos([[0, "Escondida en la hierba"], [5, "Vuelve su madre"]]),
  },
  {
    id: "territorio", especie: "gacela-thomson", categoria: "social", nombre: "Los machos chocan los cuernos",
    describe: "Los machos defienden un territorio pequeño, que marcan con estiércol y con la glándula del ojo; dos vecinos chocan y traban los cuernos en la frontera.",
    fuente: real(`${W("Thomson's_gazelle")}; Walther 1978, «Behavior and ecology of Thomson's gazelle»`), medio: "tierra", duracion: 10,
    reparto: [actor("macho", "adulto", [p(0, "alerta", [0, 0, -0.7], 0), p(3, "embestir", [0, 0, -0.25]), p(7, "alerta", [0, 0, -0.7])]), actor("rival", "rival", [p(0, "alerta", [0, 0, 0.7], PI), p(3, "embestir", [0, 0, 0.25]), p(7, "alerta", [0, 0, 0.7])])],
    momentos: momentos([[0, "En la frontera"], [3, "Traban los cuernos"]]),
  },
  {
    id: "parto", especie: "gacela-thomson", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare a solas",
    describe: "La hembra se aparta del grupo para parir una sola cría tras ~5,5 meses; se come la placenta para que el olor no atraiga a los depredadores.",
    fuente: real(`${W("Thomson's_gazelle")}; ${ESTES}`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.4), p(2, "poner"), p(6, "comer")]), actor("cria", "cria", [p(0, "quieto", [-0.1, 0, -0.5], 0.4, { visible: false }), p(3, "tumbado", undefined, undefined, { visible: true })], CRIA_GAC)],
    momentos: momentos([[0, "Se aparta"], [3, "Nace"]]),
  },
];

// ── Elefante ────────────────────────────────────────────────────────────────────────────────────────────────────────
const CRIA_ELE = cria(0.2, `${W("African_bush_elephant")}: la cría nace con ~100 kg y ~1 m a la cruz`);
const ELEFANTE: Conducta[] = [
  {
    id: "matriarca", especie: "elefante-africano", categoria: "social", nombre: "La matriarca guía a la familia",
    describe: "Las familias son de hembras emparentadas y sus crías, guiadas por la más vieja, la matriarca, que recuerda dónde hay agua en la sequía; los machos viven aparte.",
    fuente: real(`${W("African_bush_elephant")}; McComb et al. 2001, «Matriarchs as repositories of social knowledge in African elephants», Science 292: 491`), medio: "tierra", duracion: 12,
    reparto: grupo("hembra", "grupo", 4, (i) => [p(0, "andar", [(i % 2) * 0.4, 0, 1.5 - i * 0.6], PI), p(12, undefined, [(i % 2) * 0.4, 0, -1.5 - i * 0.6])]),
    momentos: momentos([[0, "La matriarca delante"], [6, "Recuerda dónde hay agua"]]),
  },
  {
    id: "cria", especie: "elefante-africano", categoria: "crianza", nombre: "La cría bajo su madre",
    describe: "La cría anda bajo el vientre de su madre, entre sus patas, y las tías la cuidan («alomaternidad»); mama con la boca, con la trompa a un lado, hasta los 4–5 años.",
    fuente: real(`${W("African_bush_elephant")}; Lee 1987, «Allomothering among African elephants», Animal Behaviour 35: 278`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "andar", [0, 0, 1], PI), p(5, "calma", [0, 0, 0])]), actor("cria", "cria", [p(0, "andar", [0, 0, 1], PI), p(5, "mamar", [0, 0, 0.05])], CRIA_ELE), actor("tia", "grupo", [p(0, "andar", [0.5, 0, 1.6], PI), p(5, "calma", [0.45, 0, 0.6])])],
    momentos: momentos([[0, "Bajo su madre"], [5, "Mama; la tía vigila"]]),
  },
  {
    id: "ramonear", especie: "elefante-africano", categoria: "alimentacion", nombre: "Derriba acacias",
    describe: "Arranca ramas, pela la corteza y derriba árboles para comerlos: abre la sabana y la mantiene con hierba (un «ingeniero del ecosistema»).",
    fuente: real(`${W("African_bush_elephant")}; Dublin et al. 1990, «Elephants and fire as causes of multiple stable states in the Serengeti-Mara woodlands», J. Anim. Ecol. 59: 1147`), medio: "tierra", duracion: 10,
    reparto: [actor("elefante", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("acacia", "planta", "arbol", 0.9, fijo([0, 0, 0.6]))],
    momentos: momentos([[0, "Ramas, corteza y troncos"]]),
  },
  {
    id: "circulo", especie: "elefante-africano", categoria: "defensa", nombre: "Hacen corro ante los leones",
    describe: "Ante leones, las hembras se ponen en corro mirando afuera con las crías dentro; la matriarca carga con las orejas abiertas y barritando.",
    fuente: real(`${W("African_bush_elephant")}; McComb et al. 2011, «Leadership in elephants», Proc. R. Soc. B 278: 3270`), medio: "tierra", duracion: 10,
    reparto: [
      ...grupo("hembra", "grupo", 3, (i) => [p(0, "alerta", [Math.cos((i * 2 * PI) / 3) * 0.6, 0, Math.sin((i * 2 * PI) / 3) * 0.6], PI / 2 - (i * 2 * PI) / 3)]),
      actor("cria", "cria", [p(0, "calma", [0, 0, 0], 0)], CRIA_ELE),
      actor("leon", "depredador", [p(0, "andar", [0, 0, 2.5], PI), p(6, "correr", undefined, 0), p(10, undefined, [0, 0, 4])], { especie: "leon" }),
    ],
    momentos: momentos([[0, "El corro"], [6, "El león se va"]]),
  },
  {
    id: "dormir", especie: "elefante-africano", categoria: "sueno", nombre: "Duerme dos horas, de pie",
    describe: "Duerme solo ~2 horas al día, casi siempre de pie; cada pocos días se tumba de lado. Es el mamífero que menos duerme que se conoce.",
    fuente: real(`Gravett et al. 2017, «Inactivity/sleep in two wild free-roaming African elephant matriarchs», PLOS ONE 12: e0171903`), medio: "tierra", duracion: 10,
    reparto: [actor("elefante", "adulto", [p(0, "dormir", [0, 0, 0], 0)])],
    momentos: momentos([[0, "Dos horas, de pie"]]),
  },
];

// ── Jirafa ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const CRIA_JIR = cria(0.4, `${W("Giraffe")}: la cría nace con ~1,8 m de alto y 50–70 kg`);
const JIRAFA: Conducta[] = [
  {
    id: "ramonear", especie: "jirafa", categoria: "alimentacion", nombre: "Come acacia entre las espinas",
    describe: "Con su lengua prensil de 45 cm, negra azulada, y los labios gruesos arranca las hojas de acacia entre las espinas, en lo alto donde nadie más llega.",
    fuente: real(W("Giraffe")), medio: "tierra", duracion: 8,
    reparto: [actor("jirafa", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("acacia", "planta", "arbol", 1.2, fijo([0, 0, 0.5]))],
    momentos: momentos([[0, "Hojas de acacia"]]),
  },
  {
    id: "necking", especie: "jirafa", categoria: "social", nombre: "Los machos luchan a cuellazos",
    describe: "Dos machos se ponen lado a lado y se golpean con el cuello y la cabeza («necking»); el ganador se aparea. Los golpes se oyen a cientos de metros.",
    fuente: real(`${W("Giraffe")}; Simmons y Scheepers 1996, «Winning by a neck», American Naturalist 148: 771`), medio: "tierra", duracion: 10,
    reparto: [actor("macho", "adulto", [p(0, "alerta", [0.2, 0, 0], 0), p(3, "luchar"), p(8, "calma")]), actor("rival", "rival", [p(0, "alerta", [-0.2, 0, 0], PI), p(3, "luchar"), p(8, "andar", [-0.2, 0, -3])])],
    momentos: momentos([[0, "Lado a lado"], [3, "Cuellazos"]]),
  },
  {
    id: "parto", especie: "jirafa", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Nace cayendo dos metros",
    describe: "La madre pare de pie tras ~15 meses: la cría cae de cabeza casi dos metros, se pone en pie en una hora y mide ya 1,8 m.",
    fuente: real(W("Giraffe")), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.4), p(2, "poner"), p(6, "calma")]), actor("cria", "cria", [p(0, "quieto", [0, 0.3, -0.35], 0.4, { visible: false }), p(3, "tumbado", [0, 0, -0.45], undefined, { visible: true }), p(7, "alerta")], CRIA_JIR)],
    momentos: momentos([[0, "Pare de pie"], [3, "Cae casi dos metros"], [7, "En pie"]]),
  },
  {
    id: "guarderia", especie: "jirafa", categoria: "crianza", nombre: "La guardería de crías",
    describe: "Las crías se juntan en una guardería que vigila una o dos madres mientras las demás van a comer lejos; vuelven a amamantarlas al atardecer.",
    fuente: real(`${W("Giraffe")}; Langman 1977, «Cow-calf relationships in giraffe», Z. Tierpsychol. 43: 264`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "alerta", [0, 0, 0], 0)]), ...grupo("cria", "cria", 3, (i) => [p(0, "calma", [i * 0.4 - 0.4, 0, 0.6], 0.5 * i)], () => CRIA_JIR)],
    momentos: momentos([[0, "Una madre vigila"]]),
  },
  {
    id: "dormir", especie: "jirafa", categoria: "sueno", nombre: "Duerme con la cabeza en la grupa",
    describe: "Duerme poco y a ratos, casi siempre de pie; en un sueño profundo de pocos minutos se tumba y apoya la cabeza en la grupa, con el cuello en arco.",
    fuente: real(`${W("Giraffe")}; Tobler y Schwierin 1996, «Behavioural sleep in the giraffe», J. Sleep Res. 5: 21`), medio: "tierra", duracion: 10,
    reparto: [actor("jirafa", "adulto", [p(0, "dormir", [0, 0, 0], 0)])],
    momentos: momentos([[0, "Unos minutos de sueño profundo"]]),
  },
];

// ── Búfalo ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const CRIA_BUF = cria(0.35, `${W("African_buffalo")}: el ternero nace con ~40 kg`, "ternero");
const BUFALO: Conducta[] = [
  {
    id: "acoso", especie: "bufalo-cafre", categoria: "defensa", nombre: "La manada carga contra los leones",
    describe: "La manada se defiende junta: rodea al que atacan y carga contra los leones hasta echarlos; incluso vuelve a rescatar a un ternero.",
    fuente: real(`${W("African_buffalo")}; ${ESTES}`), medio: "tierra", duracion: 10,
    reparto: [...grupo("bufalo", "grupo", 3, (i) => [p(0, "alerta", [i * 0.8 - 0.8, 0, 0], 0), p(3, "embestir", [i * 0.8 - 0.8, 0, 1.5]), p(10, "alerta", [i * 0.8 - 0.8, 0, 1.8])]), actor("leon", "depredador", [p(0, "alerta", [0, 0, 2.5], PI), p(4, "correr", undefined, 0), p(10, undefined, [0, 0, 6])], { especie: "leon" })],
    momentos: momentos([[0, "El león acecha"], [3, "Cargan juntos"]]),
  },
  {
    id: "votar", especie: "bufalo-cafre", categoria: "social", nombre: "«Votan» adónde ir",
    describe: "Al final del descanso las hembras se levantan y miran hacia donde quieren ir; la manada sale hacia donde miran más (una votación).",
    fuente: real(`Prins 1996, «Ecology and Behaviour of the African Buffalo» (Chapman & Hall)`), medio: "tierra", duracion: 10,
    reparto: grupo("bufalo", "grupo", 4, (i) => [p(0, "tumbado", [i * 0.7 - 1, 0, 0], 0.3), p(4, "alerta", undefined, 0.5), p(7, "andar", [i * 0.7 - 1, 0, 1.5], 0.5)]),
    momentos: momentos([[0, "Descansan"], [4, "Miran adónde ir"], [7, "Salen"]]),
  },
  {
    id: "pastar", especie: "bufalo-cafre", categoria: "alimentacion", nombre: "Pace hierba alta junto al agua",
    describe: "Pace hierba alta y basta con su lengua ancha y bebe cada día: nunca se aleja más de unos kilómetros del agua.",
    fuente: real(W("African_buffalo")), medio: "tierra", duracion: 8,
    reparto: [actor("bufalo", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 0.4, fijo([0, 0, 0.6]))],
    momentos: momentos([[0, "Hierba alta"]]),
  },
  {
    id: "ternero", especie: "bufalo-cafre", categoria: "crianza", nombre: "El ternero en el centro",
    describe: "El ternero va en el centro de la manada, pegado a su madre, que lo amamanta casi un año.",
    fuente: real(`${W("African_buffalo")}; ${ESTES}`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0)]), actor("ternero", "cria", [p(0, "andar", [0.5, 0, 0.5], 3), p(4, "mamar", [0.25, 0, -0.05], 0.4)], CRIA_BUF)],
    momentos: momentos([[0, "En el centro"], [4, "Mama"]]),
  },
  {
    id: "parto", especie: "bufalo-cafre", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Nace en la estación de lluvias",
    describe: "Tras ~11,5 meses nace un solo ternero, casi siempre en las lluvias, cuando la hierba es buena; anda con la manada a las pocas horas.",
    fuente: real(W("African_buffalo")), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.4), p(2, "poner"), p(6, "calma")]), actor("ternero", "cria", [p(0, "quieto", [-0.1, 0, -0.5], 0.4, { visible: false }), p(3, "tumbado", undefined, undefined, { visible: true }), p(7, "alerta")], CRIA_BUF)],
    momentos: momentos([[0, "Las lluvias"], [3, "Nace"]]),
  },
];

// ── Hipopótamo ──────────────────────────────────────────────────────────────────────────────────────────────────────
const CRIA_HIP = cria(0.3, `${W("Hippopotamus")}: la cría nace con 25–45 kg, bajo el agua`);
const HIPOPOTAMO: Conducta[] = [
  {
    id: "bostezo", especie: "hipopotamo", categoria: "social", nombre: "El bostezo del macho",
    describe: "El macho dominante defiende su tramo de río: abre la boca casi 180° y enseña sus caninos a los rivales; si no basta, se pelean a dentelladas.",
    fuente: real(W("Hippopotamus")), medio: "agua", superficie: 0.25, duracion: 10,
    reparto: [actor("macho", "adulto", [p(0, "nadar", [0, 0, -0.6], 0), p(3, "amenaza"), p(7, "nadar")]), actor("rival", "rival", [p(0, "nadar", [0, 0, 0.8], PI), p(6, "nadar", [0, 0, 2.5], 0)])],
    momentos: momentos([[0, "Su tramo de río"], [3, "Abre la boca 180°"]]),
  },
  {
    id: "pastar", especie: "hipopotamo", categoria: "alimentacion", nombre: "Sale de noche a pastar",
    describe: "De noche sale del agua y anda varios kilómetros por sus sendas para pastar hierba corta, hasta 40 kg; al alba vuelve al río.",
    fuente: real(W("Hippopotamus")), medio: "tierra", duracion: 8,
    reparto: [actor("hipopotamo", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 0.3, fijo([0, 0, 0.5]))],
    momentos: momentos([[0, "De noche, hierba corta"]]),
  },
  {
    id: "mamar", especie: "hipopotamo", categoria: "crianza", nombre: "Mama bajo el agua",
    describe: "La cría mama bajo el agua, cerrando las orejas y las narinas, y sube a respirar; descansa sobre el lomo de su madre.",
    fuente: real(W("Hippopotamus")), medio: "agua", superficie: 0.3, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0)]), actor("cria", "cria", [p(0, "mamar", [0.2, 0, -0.1], 0.3), p(6, "nadar", [0, 0.3, 0.1])], CRIA_HIP)],
    momentos: momentos([[0, "Mama bajo el agua"], [6, "Sube al lomo de su madre"]]),
  },
  {
    id: "defensa", especie: "hipopotamo", categoria: "defensa", nombre: "Echa al cocodrilo",
    describe: "Las madres atacan a los cocodrilos que se acercan a sus crías; un hipopótamo puede partir uno de un mordisco.",
    fuente: real(`${W("Hippopotamus")}; ${ESTES}`), medio: "agua", superficie: 0.25, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "alerta", [0, 0, 0], PI), p(3, "embestir", [0, 0, -0.8]), p(7, "calma", [0, 0, -0.5])]), actor("cocodrilo", "depredador", [p(0, "nadar", [0, 0, -2], 0), p(4, "nadar", [0, 0, -4], PI)], { especie: "cocodrilo-nilo" })],
    momentos: momentos([[0, "Se acerca un cocodrilo"], [3, "¡Lo embiste!"]]),
  },
  {
    id: "dormir", especie: "hipopotamo", categoria: "sueno", nombre: "Duerme bajo el agua",
    describe: "Puede dormir bajo el agua: sube a respirar cada 3–5 minutos sin despertarse, por un reflejo, y vuelve a hundirse.",
    fuente: real(W("Hippopotamus")), medio: "agua", superficie: 0.4, duracion: 10,
    reparto: [actor("hipopotamo", "adulto", [p(0, "dormir", [0, 0, 0], 0), p(5, "nadar", [0, 0.3, 0]), p(7, "dormir", [0, 0, 0])])],
    momentos: momentos([[0, "Dormido bajo el agua"], [5, "Sube a respirar sin despertar"]]),
  },
];

// ── León ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const CACHORRO = cria(0.3, `${W("Lion")}: los cachorros nacen con 1,2–2,1 kg`, "cachorro");
const LEON: Conducta[] = [
  {
    id: "caza", especie: "leon", categoria: "caza", nombre: "Las leonas cazan juntas un ñu",
    describe: "Las leonas cazan juntas: unas rodean a la manada por los lados («alas») y otras esperan en el centro; acechan agachadas y saltan a pocos metros.",
    fuente: real(`${W("Lion")}; Stander 1992, «Cooperative hunting in lions: the role of the individual», Behav. Ecol. Sociobiol. 29: 445`), medio: "tierra", duracion: 12,
    reparto: [actor("leona", "adulto", [p(0, "alerta", [0, 0, -2], 0), p(4, "correr"), p(8, "morder", [0, 0, 1])]), actor("ala", "grupo", [p(0, "andar", [1.5, 0, 0], -0.5), p(6, "correr", [0.6, 0, 1.2])]), actor("nu", "presa", [p(0, "comer", [0, 0, 2], 0), p(4, "correr", undefined, PI), p(8, undefined, [0, 0, 1.2])], { especie: "nu" })],
    momentos: momentos([[0, "Acechan"], [4, "Saltan"], [8, "La presa"]]),
  },
  {
    id: "manada", especie: "leon", categoria: "social", nombre: "Rugen su territorio",
    describe: "El único felino social: una manada de hermanas con sus crías y una coalición de machos. Rugen al anochecer: se oye a 8 km y marca su territorio.",
    fuente: real(`${W("Lion")}; Packer et al. 1990, «Why lions form groups», American Naturalist 136: 1`), medio: "tierra", duracion: 10,
    reparto: [actor("macho", "adulto", [p(0, "alerta", [0, 0, 0], 0), p(3, "amenaza"), p(7, "calma")]), ...grupo("leona", "grupo", 2, (i) => [p(0, "tumbado", [i * 1 - 0.5, 0, -0.8], 0.4)])],
    momentos: momentos([[0, "La manada"], [3, "Ruge: se oye a 8 km"]]),
  },
  {
    id: "cachorros", especie: "leon", categoria: "crianza", nombre: "Las madres amamantan a todos",
    describe: "Las leonas de la manada paren a la vez y crían juntas en una guardería («crèche»): amamantan a los cachorros de las demás.",
    fuente: real(`${W("Lion")}; Pusey y Packer 1994, «Non-offspring nursing in social carnivores», Behav. Ecol. 5: 362`), medio: "tierra", duracion: 10,
    reparto: [actor("leona", "madre", [p(0, "tumbado", [0, 0, 0], 0)], { mide: 0.85 }), ...grupo("cachorro", "cria", 3, (i) => [p(0, "andar", [0.6, 0, 0.5 + i * 0.2], 3), p(4, "mamar", [0.2, 0, -0.1 + i * 0.12], 1.5)], () => CACHORRO)],
    momentos: momentos([[0, "La guardería"], [4, "Maman de cualquiera"]]),
  },
  {
    id: "dormir", especie: "leon", categoria: "sueno", nombre: "Duermen 20 horas",
    describe: "Descansan hasta 20 horas al día, a la sombra de una acacia o sobre un kopje, al fresco; cazan de noche.",
    fuente: real(W("Lion")), medio: "roca", duracion: 10,
    reparto: [actor("leon", "adulto", [p(0, "dormir", [0, 0.1, 0], 0)]), cosa("kopje", "nido", "risco", 1.2, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Al fresco del kopje"]]),
  },
  {
    id: "comer", especie: "leon", categoria: "alimentacion", nombre: "Los machos comen primero",
    describe: "En la presa comen por rango: los machos primero; un león puede comer 40 kg de una vez y luego pasar días sin cazar.",
    fuente: real(W("Lion")), medio: "tierra", duracion: 8,
    reparto: [actor("leon", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("presa", "presa", "carcasa", 0.9, fijo([0, 0, 0.6]))],
    momentos: momentos([[0, "40 kg de una vez"]]),
  },
];

// ── Hiena manchada ──────────────────────────────────────────────────────────────────────────────────────────────────
const CACHORRO_HIE = cria(0.25, `${W("Spotted_hyena")}: las crías nacen con ~1,5 kg, con los ojos abiertos`, "cría");
const HIENA: Conducta[] = [
  {
    id: "caza", especie: "hiena-manchada", categoria: "caza", nombre: "Persiguen al ñu en clan",
    describe: "Cazan sobre todo ellas: persiguen a un ñu durante kilómetros a 60 km/h hasta que se cansa; cazan casi todo lo que comen, no solo roban.",
    fuente: real(`${W("Spotted_hyena")}; Kruuk 1972, «The Spotted Hyena»`), medio: "tierra", duracion: 12,
    reparto: [actor("hiena", "adulto", [p(0, "correr", [0, 0, -2], 0), p(10, "morder", [0, 0, 1.4])]), actor("otra", "grupo", [p(0, "correr", [0.8, 0, -2.6], 0), p(10, undefined, [0.6, 0, 1])]), actor("nu", "presa", [p(0, "correr", [0, 0, 1], 0), p(10, undefined, [0, 0, 2.4])], { especie: "nu" })],
    momentos: momentos([[0, "Kilómetros de persecución"], [10, "Lo alcanzan"]]),
  },
  {
    id: "saludo", especie: "hiena-manchada", categoria: "social", nombre: "Un clan que mandan ellas",
    describe: "En el clan mandan las hembras y su rango se hereda de madre a hija; se saludan oliéndose y levantando una pata, y «ríen» al disputarse la comida.",
    fuente: real(`${W("Spotted_hyena")}; Holekamp y Smale 1991, «Dominance acquisition during mammalian social development», Am. Zool. 31: 306`), medio: "tierra", duracion: 10,
    reparto: [actor("hembra", "adulto", [p(0, "alerta", [0, 0, 0.3], PI)]), actor("otra", "grupo", [p(0, "andar", [0.3, 0, -1], 0), p(4, "calma", [0.2, 0, -0.2], 0.6)])],
    momentos: momentos([[0, "La jefa"], [4, "El saludo"]]),
  },
  {
    id: "madriguera", especie: "hiena-manchada", categoria: "nido", nombre: "La madriguera comunal",
    describe: "El clan cría en una madriguera comunal (a menudo una antigua de oricteropo), con túneles tan estrechos que solo caben las crías.",
    fuente: real(`${W("Spotted_hyena")}; Kruuk 1972`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "tumbado", [0.8, 0, 0], -1.5)]), actor("cria", "cria", [p(0, "quieto", [0, 0, 0], 0, { visible: false }), p(3, "andar", [0.3, 0, 0.2], 1, { visible: true }), p(7, "mamar", [0.6, 0, 0.1], 1.4)], CACHORRO_HIE), cosa("madriguera", "nido", "madriguera", 0.6, fijo([0, 0, 0]))],
    momentos: momentos([[0, "La madriguera"], [3, "Sale la cría"], [7, "Mama"]]),
  },
  {
    id: "huesos", especie: "hiena-manchada", categoria: "alimentacion", nombre: "Tritura los huesos",
    describe: "Sus muelas y su mandíbula rompen huesos de jirafa; su estómago digiere hasta el hueso: sus excrementos son blancos de calcio.",
    fuente: real(W("Spotted_hyena")), medio: "tierra", duracion: 8,
    reparto: [actor("hiena", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hueso", "presa", "hueso", 0.4, fijo([0, 0, 0.5]))],
    momentos: momentos([[0, "Hasta el hueso"]]),
  },
  {
    id: "leones", especie: "hiena-manchada", categoria: "defensa", nombre: "Se juntan contra los leones",
    describe: "Si un león o unas leonas les roban la presa, el clan se junta, ulula y las acosa; si son más que los leones, se la quitan.",
    fuente: real(`${W("Spotted_hyena")}; Cooper 1991, «Optimal hunting group size: the need for lions to defend their kills against loss to spotted hyaenas», Afr. J. Ecol. 29: 130`), medio: "tierra", duracion: 10,
    reparto: [...grupo("hiena", "grupo", 3, (i) => [p(0, "alerta", [i * 0.6 - 0.6, 0, -1], 0), p(4, "amenaza", [i * 0.6 - 0.6, 0, -0.5])]), actor("leon", "depredador", [p(0, "comer", [0, 0, 1], PI), p(6, "andar", undefined, 0), p(10, undefined, [0, 0, 3])], { especie: "leon" })],
    momentos: momentos([[0, "El león roba"], [4, "El clan acosa"]]),
  },
];

// ── Guepardo ────────────────────────────────────────────────────────────────────────────────────────────────────────
const CACHORRO_GUE = cria(0.3, `${W("Cheetah")}: los cachorros nacen con 150–300 g`, "cachorro");
const GUEPARDO: Conducta[] = [
  {
    id: "caza", especie: "guepardo", categoria: "caza", nombre: "Esprinta tras la gacela",
    describe: "Se acerca agachado a 60–70 m, esprinta a más de 90 km/h unos 20 segundos, zancadillea a la gacela con la pata y la muerde en la garganta.",
    fuente: real(`${W("Cheetah")}; Wilson et al. 2013, «Locomotion dynamics of hunting in wild cheetahs», Nature 498: 185`), medio: "tierra", duracion: 10,
    reparto: [actor("guepardo", "adulto", [p(0, "alerta", [0, 0, -2], 0), p(3, "correr"), p(7, "morder", [0, 0, 1.4])]), actor("gacela", "presa", [p(0, "comer", [0, 0, 1], 0), p(3, "correr", undefined, 0), p(7, undefined, [0, 0, 2])], { especie: "gacela-thomson" })],
    momentos: momentos([[0, "Agachado"], [3, "90 km/h"], [7, "La zancadilla"]]),
  },
  {
    id: "ensenar", especie: "guepardo", categoria: "crianza", nombre: "La madre enseña a cazar",
    describe: "La madre cría sola y trae a sus cachorros presas vivas para que aprendan a cazar; se quedan con ella hasta los 18 meses.",
    fuente: real(`${W("Cheetah")}; Caro 1994, «Cheetahs of the Serengeti Plains» (University of Chicago Press)`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "alerta", [0, 0, 0], 0)]), ...grupo("cachorro", "cria", 2, (i) => [p(0, "calma", [i * 0.4 - 0.2, 0, -0.5], 0), p(3, "correr", [i * 0.4 - 0.2, 0, 1])], () => CACHORRO_GUE)],
    momentos: momentos([[0, "Una presa viva"], [3, "Prueban"]]),
  },
  {
    id: "coalicion", especie: "guepardo", categoria: "social", nombre: "Los hermanos van juntos",
    describe: "Los machos hermanos se quedan juntos de por vida en una coalición que defiende un territorio; las hembras viven solas.",
    fuente: real(`${W("Cheetah")}; Caro 1994`), medio: "tierra", duracion: 10,
    reparto: grupo("macho", "grupo", 2, (i) => [p(0, "andar", [i * 0.5, 0, 1], PI), p(10, undefined, [i * 0.5, 0, -1])]),
    momentos: momentos([[0, "Hermanos de por vida"]]),
  },
  {
    id: "termitero", especie: "guepardo", categoria: "sueno", tambien: ["defensa"], nombre: "Vigila desde un termitero",
    describe: "Descansa y vigila subido a un termitero o un tronco caído; caza de día para esquivar a leones e hienas, que le roban la presa y matan a sus crías.",
    fuente: real(`${W("Cheetah")}; Caro 1994`), medio: "tierra", duracion: 10,
    reparto: [actor("guepardo", "adulto", [p(0, "alerta", [0, 0.3, 0], 0), p(5, "tumbado")]), cosa("termitero", "nido", "risco", 0.6, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Vigila"], [5, "Descansa"]]),
  },
  {
    id: "comer", especie: "guepardo", categoria: "alimentacion", nombre: "Come deprisa",
    describe: "Tras la carrera jadea unos minutos y come deprisa, mirando alrededor: hasta un 10–15 % de sus presas se las roban leones e hienas.",
    fuente: real(`${W("Cheetah")}; Hilborn et al. 2018, «Cheetahs modify their prey handling behavior», Behav. Ecol. Sociobiol. 72: 74`), medio: "tierra", duracion: 8,
    reparto: [actor("guepardo", "adulto", [p(0, "comer", [0, 0, 0], 0), p(4, "alerta"), p(5, "comer")]), cosa("presa", "presa", "carcasa", 0.6, fijo([0, 0, 0.5]))],
    momentos: momentos([[0, "Deprisa"], [4, "Mira alrededor"]]),
  },
];

// ── Cocodrilo del Nilo ──────────────────────────────────────────────────────────────────────────────────────────────
const CRIA_COC = cria(0.06, `${W("Nile_crocodile")}: las crías eclosionan con ~30 cm de largo total`);
const COCODRILO: Conducta[] = [
  {
    id: "vado", especie: "cocodrilo-nilo", categoria: "caza", nombre: "Espera a los ñus en el vado",
    describe: "Cuando la migración cruza el Mara o el Grumeti, los cocodrilos esperan en el vado con solo los ojos fuera, agarran a un ñu del hocico y lo arrastran al fondo.",
    fuente: real(`${W("Nile_crocodile")}; ${W("Mara_River")}`), medio: "agua", superficie: 0.15, duracion: 10,
    reparto: [actor("cocodrilo", "adulto", [p(0, "nadar", [0, -0.05, -1], 0), p(5, "morder", [0, -0.05, -0.2]), p(8, "coletazo")]), actor("nu", "presa", [p(0, "nadar", [-1.5, 0, 0.3], PI / 2), p(5, undefined, [0, 0, 0.35])], { especie: "nu" })],
    momentos: momentos([[0, "Cruza la migración"], [5, "¡Ataca!"]]),
  },
  {
    id: "nido", especie: "cocodrilo-nilo", categoria: "nido", tambien: ["reproduccion"], nombre: "Entierra sus huevos en la arena",
    describe: "La hembra cava un hoyo en la orilla arenosa, pone 25–80 huevos y los tapa; los guarda tres meses sin apenas comer. La temperatura decide si serán machos o hembras.",
    fuente: real(W("Nile_crocodile")), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "excavar", [0, 0, 0.3], PI), p(4, "poner"), p(7, "calma")]), cosa("hoyo", "nido", "madriguera", 0.3, fijo([0, 0, -0.1])), cosa("huevos", "huevo", "huevos", 0.2, [p(0, "quieto", [0, 0, -0.1], 0, { visible: false }), p(4, "quieto", undefined, undefined, { visible: true })])],
    momentos: momentos([[0, "Cava en la arena"], [4, "25–80 huevos"]]),
  },
  {
    id: "eclosion", especie: "cocodrilo-nilo", categoria: "nacimiento", nombre: "Llaman desde el huevo",
    describe: "A los 90 días las crías chillan dentro del huevo; la madre desentierra el nido y las ayuda a salir rompiendo la cáscara con la boca.",
    fuente: real(W("Nile_crocodile")), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "alerta", [0, 0, 0.5], PI), p(3, "excavar")]), cosa("huevo", "huevo", "huevo", 0.04, [p(0, "quieto", [0, 0, 0]), p(5, "abrir")]), actor("cria", "cria", [p(0, "quieto", [0, 0, 0], 0, { visible: false }), p(6, "andar", [0.1, 0, 0.1], 0, { visible: true })], CRIA_COC)],
    momentos: momentos([[0, "Chillan dentro"], [5, "Las ayuda a salir"]]),
  },
  {
    id: "boca", especie: "cocodrilo-nilo", categoria: "crianza", nombre: "Lleva a las crías en la boca",
    describe: "La madre lleva a las crías al agua en la boca, con cuidado, y las vigila unas semanas en una guardería en la orilla.",
    fuente: real(W("Nile_crocodile")), medio: "agua", superficie: 0.1, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "andar", [0, 0, 1], PI), p(5, "nadar", [0, -0.03, -0.5])]), ...grupo("cria", "cria", 3, (i) => [p(0, "nadar", [i * 0.15 - 0.15, 0, -0.9], 0)], () => CRIA_COC)],
    momentos: momentos([[0, "En la boca, al agua"], [5, "La guardería"]]),
  },
  {
    id: "boca-abierta", especie: "cocodrilo-nilo", categoria: "sueno", nombre: "Toma el sol con la boca abierta",
    describe: "Por la mañana sale a la orilla a calentarse y descansa con la boca abierta para refrescarse (como jadear); de noche vuelve al agua, más templada.",
    fuente: real(`${W("Nile_crocodile")}; Cott 1961, «Scientific results of an inquiry into the ecology and economic status of the Nile crocodile», Trans. Zool. Soc. London 29: 211`), medio: "tierra", duracion: 10,
    reparto: [actor("cocodrilo", "adulto", [p(0, "tumbado", [0, 0, 0], 0), p(3, "amenaza")])],
    momentos: momentos([[0, "Al sol en la orilla"], [3, "La boca abierta"]]),
  },
];

/** K7: las conductas de las once de la sabana. */
export const CONDUCTAS_SABANA: readonly Conducta[] = [...NU, ...CEBRA, ...GACELA, ...ELEFANTE, ...JIRAFA, ...BUFALO, ...HIPOPOTAMO, ...LEON, ...HIENA, ...GUEPARDO, ...COCODRILO];
