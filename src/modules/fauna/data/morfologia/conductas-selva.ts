import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto, type Fuente } from "./tipos";

/**
 * LAS CONDUCTAS DE LA FAUNA DE LA SELVA AMAZÓNICA DEL 1 (la várzea de Mamirauá; santuario1-selva.ts; reglas.md §1.8:
 * cinco o más de cuatro categorías o más, cada una con su fuente). Lo propio de la várzea: la crecida de 10–12 m que
 * sube a los árboles al jaguar y al uacarí, los botos entre los troncos, las playas de la charapa en la vaciante, el
 * pirarucú que sube a respirar y guarda a sus crías junto a la cabeza. Medidas en largos del adulto (el L de su ficha).
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const RAMALHO = "Ramalho, Main, Alvarenga y Oliveira-Santos 2021, «Walking on water: the unexpected evolution of arboreal lifestyle in a large top predator in the Amazon flooded forests», Ecology 102: e03286, https://doi.org/10.1002/ecy.3286";
const DE_BRITO = "de Brito et al. 2025, «Impact of seasonal flooding on jaguar (Panthera onca) home range and movements», Journal of Mammalogy, https://doi.org/10.1093/jmammal/gyae145 (Mamirauá: hasta cuatro meses en los árboles; allí se aparean y crían)";
const MARTIN_2004 = "Martin y da Silva 2004, «River dolphins and flooded forest: seasonal habitat use and sexual segregation of botos (Inia geoffrensis) in an extreme cetacean environment», Journal of Zoology 263: 295 (estudio en Mamirauá)";
const AYRES = "Ayres 1986, «Uakaris and Amazonian flooded forest» (tesis, Universidad de Cambridge; el estudio que dio origen a la reserva Mamirauá)";
const FERRARA_2013 = "Ferrara, Vogt y Sousa-Lima 2013, «Turtle vocalizations as the first evidence of posthatching parental care in chelonians», Journal of Comparative Psychology 127: 24";
const FERRARA_2014 = "Ferrara, Vogt, Sousa-Lima, Tardio y Bernardes 2014, «Sound communication and social behavior in an Amazonian river turtle (Podocnemis expansa)», Herpetologica 70: 149, https://doi.org/10.1655/HERPETOLOGICA-D-13-00050R2";

const cria = (mide: number, fuente: Fuente, nombre = "cría recién nacida") => ({ mide, nombre, mideFuente: fuente });

// ── Boto ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const BOTO_W = W("Amazon_river_dolphin");
const CRIA_BOTO = cria(0.35, real(`${BOTO_W}: la cría nace con ~80 cm`), "cría gris");
const BOTO: Conducta[] = [
  {
    id: "bosque-inundado", especie: "boto", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza entre los troncos del bosque inundado",
    describe: "En la crecida entra en el bosque inundado y caza peces entre los troncos y las raíces: dobla el cuello y rema con las aletas grandes para girar cerrado donde un delfín de mar no cabría.",
    fuente: real(`${BOTO_W}; ${MARTIN_2004}`), medio: "agua", superficie: 0.6, duracion: 12,
    reparto: [
      actor("boto", "adulto", [p(0, "nadar", [-1.5, 0.2, -1.5], 0.6), p(4, "nadar", [0, 0.2, 0], 0), p(7, "comer", [0.3, 0.2, 0.9], -0.4), p(12, "nadar", [1.5, 0.2, 1.5], 0.6)]),
      cosa("tronco", "planta", "arbol", 2, fijo([-0.6, 0, 0.3])),
      cosa("tronco-2", "planta", "arbol", 2, fijo([0.8, 0, -0.4])),
      cosa("peces", "presa", "banco-peces", 0.3, [p(0, "nadar", [0.2, 0.25, 1.2], PI), p(7, "nadar", [0.4, 0.25, 0.9], PI)]),
    ],
    momentos: momentos([[0, "La crecida: el bosque bajo el agua"], [4, "Gira entre los troncos"], [7, "¡Atrapado!"]]),
  },
  {
    id: "llevar-objetos", especie: "boto", categoria: "social", nombre: "El macho exhibe una rama en la boca",
    describe: "Los machos adultos sacan del agua ramas, hierbas o bolas de barro en la boca y las agitan ante las hembras: una exhibición de cortejo que casi solo hacen cuando hay hembras delante.",
    fuente: real(`Martin, da Silva y Rothery 2008, «Object carrying as socio-sexual display in an aquatic mammal», Biology Letters 4: 243; ${BOTO_W}`), medio: "agua", superficie: 0.4, duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "nadar", [0, 0.1, 0], 0), p(3, "saltar", [0, 0.3, 0.3]), p(6, "alerta", [0, 0.3, 0.4])]),
      cosa("rama", "planta", "planta", 0.3, [p(0, "quieto", [0, 0.3, 0.9]), p(3, "quieto", [0, 0.55, 0.75])]),
      ...grupo("hembra", "grupo", 2, (i) => [p(0, "nadar", [i * 1.2 - 0.6, 0.1, 2], PI)]),
    ],
    momentos: momentos([[0, "Ante las hembras"], [3, "Saca la rama del agua"]]),
  },
  {
    id: "parto", especie: "boto", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Nace en la crecida",
    describe: "Tras unos 11 meses de gestación nace una sola cría, gris, de unos 80 cm, entre mayo y junio, cuando el agua está más alta; la madre la empuja a la superficie para su primera respiración.",
    fuente: real(BOTO_W), medio: "agua", superficie: 0.6, duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0.2, 0], 0), p(2, "poner"), p(6, "nadar", [0, 0.3, 0.3])]),
      actor("cria", "cria", [p(0, "quieto", [0, 0.15, -0.5], 0, { visible: false }), p(3, "nadar", [0, 0.2, -0.4], 0, { visible: true }), p(6, "nadar", [0.2, 0.5, 0.4])], CRIA_BOTO),
    ],
    momentos: momentos([[0, "Mayo: el agua, en lo más alto"], [3, "Nace"], [6, "A respirar"]]),
  },
  {
    id: "lagos", especie: "boto", categoria: "crianza", nombre: "Las madres crían en los lagos tranquilos",
    describe: "Las hembras con cría se quedan en los lagos y el bosque inundado, aguas tranquilas y lejos de los machos de los canales grandes; la cría mama alrededor de un año.",
    fuente: real(`${MARTIN_2004}; ${BOTO_W}`), medio: "agua", superficie: 0.5, duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "nadar", [0, 0.2, -1], 0), p(5, "calma", [0, 0.2, 0.5])]),
      actor("cria", "cria", [p(0, "nadar", [0.3, 0.2, -1.1], 0), p(5, "mamar", [0.2, 0.15, 0.3])], { ...CRIA_BOTO, mide: 0.45, nombre: "cría de unos meses" }),
    ],
    momentos: momentos([[0, "En el lago, lejos de los machos"], [5, "Mama"]]),
  },
  {
    id: "cangrejos", especie: "boto", categoria: "alimentacion", nombre: "Tritura cangrejos y tortugas",
    describe: "Su dieta es la más variada de los cetáceos con dientes: peces de decenas de especies, cangrejos de río y tortuguitas, que tritura con los dientes de atrás, anchos como muelas.",
    fuente: real(BOTO_W), medio: "agua", superficie: 0.5, duracion: 8,
    reparto: [actor("boto", "adulto", [p(0, "nadar", [0, 0.1, -0.6], 0), p(3, "comer", [0, 0.05, 0])]), cosa("cangrejo", "presa", "cangrejo", 0.05, fijo([0, 0, 0.6]))],
    momentos: momentos([[0, "En el fondo"], [3, "Lo tritura"]]),
  },
];

// ── Manatí amazónico ────────────────────────────────────────────────────────────────────────────────────────────────
const MAN_W = W("Amazonian_manatee");
const CRIA_MAN = cria(0.43, real(`${MAN_W}: la cría nace con 85–105 cm y 10–15 kg`));
const MANATI: Conducta[] = [
  {
    id: "pastar", especie: "manati-amazonico", categoria: "alimentacion", nombre: "Pace los prados flotantes",
    describe: "En la crecida pace en los prados flotantes de la várzea: jacinto de agua, lechuga de agua y hierbas, que arranca con los labios prensiles; come cerca del 8 % de su peso cada día.",
    fuente: real(MAN_W), medio: "agua", superficie: 0.4, duracion: 10,
    reparto: [actor("manati", "adulto", [p(0, "nadar", [0, 0.2, -0.6], 0), p(3, "comer", [0, 0.25, 0])]), cosa("plantas", "planta", "planta", 0.4, fijo([0, 0.4, 0.6]))],
    momentos: momentos([[0, "Los prados flotantes"], [3, "Arranca con los labios"]]),
  },
  {
    id: "ayuno", especie: "manati-amazonico", categoria: "sueno", tambien: ["alimentacion"], nombre: "Ayuna en el lago hondo",
    describe: "Cuando baja el agua (julio–agosto) se va a los lagos más hondos y descansa casi quieto: vive de su grasa con el metabolismo muy bajo y puede pasar hasta siete meses casi sin comer.",
    fuente: real(MAN_W), medio: "agua", superficie: 0.8, duracion: 10,
    reparto: [actor("manati", "adulto", [p(0, "calma", [0, 0.1, 0], 0), p(4, "dormir"), p(8, "nadar", [0, 0.6, 0.2])])],
    momentos: momentos([[0, "La vaciante: al lago hondo"], [4, "Descansa"], [8, "Sube a respirar"]]),
  },
  {
    id: "parto", especie: "manati-amazonico", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Nace la cría con la crecida",
    describe: "Tras 12–14 meses de gestación nace una sola cría, casi siempre entre febrero y mayo, cuando sube el agua y vuelven las plantas; la madre la lleva a la superficie a respirar.",
    fuente: real(MAN_W), medio: "agua", superficie: 0.5, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0.15, 0], 0), p(2, "poner"), p(6, "nadar", [0, 0.25, 0.3])]), actor("cria", "cria", [p(0, "quieto", [0, 0.1, -0.5], 0, { visible: false }), p(3, "nadar", [0, 0.15, -0.4], 0, { visible: true }), p(6, "nadar", [0.2, 0.4, 0.4])], CRIA_MAN)],
    momentos: momentos([[0, "La crecida"], [3, "Nace"], [6, "A respirar"]]),
  },
  {
    id: "mamar", especie: "manati-amazonico", categoria: "crianza", nombre: "La cría mama bajo la aleta",
    describe: "La cría se queda con su madre 12–18 meses y mama de las tetas que tiene bajo las aletas; engorda casi un kilo por semana. Madre y cría se llaman con chillidos propios de cada una.",
    fuente: real(`${MAN_W}; ${W("Manatee")}; Sousa-Lima, Paglia y da Fonseca 2002, «Signature information and individual recognition in isolation calls of Amazonian manatees», Animal Behaviour 63: 301`), medio: "agua", superficie: 0.5, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0.2, 0], 0)]), actor("cria", "cria", [p(0, "nadar", [0.6, 0.2, -0.6], 0), p(4, "mamar", [0.2, 0.15, 0.25], 0)], { ...CRIA_MAN, mide: 0.5, nombre: "cría de unos meses" })],
    momentos: momentos([[0, "Se llaman"], [4, "Mama bajo la aleta"]]),
  },
  {
    id: "grupo", especie: "manati-amazonico", categoria: "social", nombre: "A veces, en grupos pequeños",
    describe: "Suele ir solo o con su cría, pero a veces se juntan hasta ocho donde hay comida; se tocan con el hocico y se llaman bajo el agua (solo esta especie y la del Caribe tienen voz).",
    fuente: real(MAN_W), medio: "agua", superficie: 0.5, duracion: 10,
    reparto: grupo("manati", "grupo", 4, (i) => [p(0, "nadar", [i * 0.7 - 1, 0.2, -0.5 + (i % 2) * 0.4], 0), p(5, "comer"), p(10, undefined, [i * 0.7 - 1, 0.2, 0.3 + (i % 2) * 0.4])]),
    momentos: momentos([[0, "Se juntan donde hay plantas"]]),
  },
];

// ── Caimán negro ────────────────────────────────────────────────────────────────────────────────────────────────────
const CAI_W = W("Black_caiman");
const CRIA_CAI = cria(0.12, supuesto("nuestro: unos 25–30 cm de largo total al nacer, como otros caimanes"));
const CAIMAN: Conducta[] = [
  {
    id: "caza-noche", especie: "caiman-negro", categoria: "caza", nombre: "Caza de noche en la orilla",
    describe: "Es sobre todo nocturno: de noche se acerca a la orilla con solo los ojos fuera y caza peces, aves y mamíferos; los grandes atrapan capibaras, una de sus presas más comunes donde abundan.",
    fuente: real(CAI_W), medio: "agua", superficie: 0.12, duracion: 10,
    reparto: [actor("caiman", "adulto", [p(0, "nadar", [0, -0.04, -1], 0), p(5, "morder", [0, -0.02, -0.2]), p(8, "coletazo")]), actor("capibara", "presa", [p(0, "comer", [0, 0, 0.6], PI), p(5, "alerta")], { especie: "capibara" })],
    momentos: momentos([[0, "De noche, en la orilla"], [5, "¡Ataca!"]]),
  },
  {
    id: "nido", especie: "caiman-negro", categoria: "nido", tambien: ["reproduccion"], nombre: "Un montículo de hojas y tierra",
    describe: "Al final de la estación seca la hembra amontona tierra y plantas en un nido de ~1,5 m y pone 30–60 huevos; el calor de la hojarasca que se pudre los incuba, y ella lo vigila.",
    fuente: real(CAI_W), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "excavar", [0, 0, 0.6], PI), p(4, "poner"), p(7, "alerta")]), cosa("monticulo", "nido", "nido-hierba", 0.75, fijo([0, 0, -0.1])), cosa("huevos", "huevo", "huevos", 0.1, [p(0, "quieto", [0, 0.1, -0.1], 0, { visible: false }), p(4, "quieto", undefined, undefined, { visible: true })])],
    momentos: momentos([[0, "Amontona hojas y tierra"], [4, "30–60 huevos"], [7, "Lo vigila"]]),
  },
  {
    id: "eclosion", especie: "caiman-negro", categoria: "nacimiento", nombre: "Llaman desde el huevo",
    describe: "Al terminar la incubación las crías chillan dentro del huevo; la madre abre el montículo y las ayuda a salir; nacen con bandas amarillas en los flancos.",
    fuente: real(`${W("Crocodilia")}; ${CAI_W}`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "alerta", [0, 0, 0.6], PI), p(3, "excavar")]), cosa("huevo", "huevo", "huevo", 0.04, [p(0, "quieto", [0, 0, 0]), p(5, "abrir")]), actor("cria", "cria", [p(0, "quieto", [0, 0, 0], 0, { visible: false }), p(6, "andar", [0.1, 0, 0.1], 0, { visible: true })], CRIA_CAI)],
    momentos: momentos([[0, "Chillan dentro"], [5, "Salen"]]),
  },
  {
    id: "guarderia", especie: "caiman-negro", categoria: "crianza", nombre: "La madre guarda a la guardería",
    describe: "Las crías se quedan juntas en grupos que la hembra vigila en el agua, a veces con crías de otros nidos; acude a sus llamadas de alarma.",
    fuente: real(CAI_W), medio: "agua", superficie: 0.1, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "nadar", [0, -0.03, -0.5], 0), p(5, "alerta", [0, -0.03, -0.3])]), ...grupo("cria", "cria", 4, (i) => [p(0, "nadar", [i * 0.15 - 0.22, 0, 0.2 + (i % 2) * 0.1], 0)], () => CRIA_CAI)],
    momentos: momentos([[0, "Las crías, juntas"], [5, "La madre vigila"]]),
  },
  {
    id: "descanso", especie: "caiman-negro", categoria: "sueno", nombre: "De día descansa en el agua",
    describe: "Cazador de noche, pasa el día quieto en el agua o entre la vegetación flotante, con la cabeza fuera, y sale a la orilla a calentarse.",
    fuente: real(CAI_W), medio: "agua", superficie: 0.1, duracion: 10,
    reparto: [actor("caiman", "adulto", [p(0, "calma", [0, -0.03, 0], 0), p(4, "dormir")]), cosa("plantas", "planta", "planta", 0.4, fijo([0.4, 0.1, 0.2]))],
    momentos: momentos([[0, "De día, quieto"], [4, "Descansa"]]),
  },
];

// ── Jaguar ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const JAG_W = W("Jaguar");
const CRIA_JAG = cria(0.25, supuesto("nuestro: un cachorro de días (nace con ~0,7–0,9 kg)"), "cachorro");
const JAGUAR: Conducta[] = [
  {
    id: "copas", especie: "jaguar", categoria: "sueno", tambien: ["nido"], nombre: "Vive en las copas durante la crecida",
    describe: "En Mamirauá el agua cubre el suelo del bosque 3–4 meses al año y los jaguares no se van: viven en los árboles, descansan a más de 30 m de altura y cruzan a nado de un árbol a otro.",
    fuente: real(`${RAMALHO}; ${DE_BRITO}`), medio: "agua", superficie: 0.3, duracion: 12,
    reparto: [actor("jaguar", "adulto", [p(0, "nadar", [-1.5, 0.2, -0.5], 1.2), p(4, "trepar", [0, 0.4, 0], 1.2), p(7, "dormir", [0, 2, 0], 1.2)]), cosa("arbol", "nido", "arbol", 3, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Cruza a nado"], [4, "Trepa"], [7, "Duerme a 30 m"]]),
  },
  {
    id: "emboscada", especie: "jaguar", categoria: "caza", nombre: "Mata de un mordisco al cráneo",
    describe: "Acecha y embosca, y mata de un mordisco que atraviesa el cráneo o la nuca, la mordida más fuerte de los felinos para su tamaño; en la várzea caza caimanes, perezosos y monos.",
    fuente: real(`${JAG_W}; ${RAMALHO}`), medio: "agua", superficie: 0.1, duracion: 10,
    reparto: [actor("jaguar", "adulto", [p(0, "andar", [0, 0, -2], 0), p(4, "abalanzarse", [0, 0, -0.5]), p(6, "morder", [0, 0, -0.3])]), actor("caiman", "presa", [p(0, "calma", [0, 0, 0.4], PI / 2), p(4, "alerta")], { especie: "caiman-negro", mide: 0.6, nombre: "un caimán joven" })],
    momentos: momentos([[0, "Acecha en la orilla"], [4, "¡Salta!"], [6, "Al cráneo"]]),
  },
  {
    id: "parto", especie: "jaguar", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare en un árbol",
    describe: "Tras 91–111 días de gestación pare de uno a cuatro cachorros; en la crecida de Mamirauá las hembras se aparean y crían en los árboles, por encima del agua.",
    fuente: real(`${JAG_W}; ${DE_BRITO}`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], 0), p(2, "poner"), p(6, "calma")]), ...grupo("cachorro", "cria", 2, (i) => [p(0, "quieto", [0.2 * i, 0, -0.35], 0, { visible: false }), p(3 + i, "tumbado", undefined, undefined, { visible: true })], () => CRIA_JAG), cosa("arbol", "nido", "arbol", 3, fijo([0.8, 0, 0.5]))],
    momentos: momentos([[0, "En lo alto del árbol"], [3, "Nacen"]]),
  },
  {
    id: "cachorros", especie: "jaguar", categoria: "crianza", nombre: "Cría a sus cachorros sobre el agua",
    describe: "La madre cría sola a los cachorros, que siguen con ella hasta los dos años; en la crecida de Mamirauá los cría en las copas, por encima del agua.",
    fuente: real(`${JAG_W}; ${RAMALHO}; ${DE_BRITO}`), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], 0), p(5, "acicalar")]), actor("cachorro", "cria", [p(0, "andar", [0.5, 0, 0.5], PI), p(4, "mamar", [0.25, 0, -0.1], -1.2)], { ...CRIA_JAG, mide: 0.35, nombre: "cachorro de un mes" })],
    momentos: momentos([[0, "Sola con sus cachorros"], [4, "Mama"]]),
  },
  {
    id: "territorio", especie: "jaguar", categoria: "social", nombre: "Ruge y marca su territorio",
    describe: "Es solitario: marca su territorio con arañazos en los troncos y con orina, y ruge con una tos ronca y repetida para avisar a los demás; dos machos que se encuentran se amenazan.",
    fuente: real(JAG_W), medio: "tierra", duracion: 10,
    reparto: [actor("macho", "adulto", [p(0, "andar", [0, 0, -1], 0), p(4, "amenaza", [0, 0, -0.6])]), actor("rival", "rival", [p(0, "andar", [0, 0, 1.5], PI), p(4, "amenaza", [0, 0, 0.9]), p(7, "andar", undefined, 0), p(10, undefined, [0, 0, 3])])],
    momentos: momentos([[0, "En la frontera"], [4, "Rugen"], [7, "Uno se va"]]),
  },
];

// ── Uacarí blanco ───────────────────────────────────────────────────────────────────────────────────────────────────
const UAC_W = W("Bald_uakari");
const CRIA_UAC = cria(0.3, supuesto("nuestro: una cría de semanas"));
const UACARI: Conducta[] = [
  {
    id: "semillas", especie: "uacari-blanco", categoria: "alimentacion", nombre: "Abre frutos verdes por la semilla",
    describe: "Dos tercios de lo que come son semillas: abre frutos duros y aún verdes con su mandíbula fuerte y sus incisivos, desecha la pulpa y se come la semilla.",
    fuente: real(`${UAC_W}; ${AYRES}`), medio: "tronco", pared: true, duracion: 8,
    reparto: [actor("uacari", "adulto", [p(0, "trepar", [0, 0, -0.5], 0), p(3, "comer", [0, 0, 0])]), cosa("fruto", "planta", "fruta", 0.15, fijo([0, 0.1, 0.3]))],
    momentos: momentos([[0, "En lo alto"], [3, "La semilla"]]),
  },
  {
    id: "suelo", especie: "uacari-blanco", categoria: "alimentacion", nombre: "En la vaciante baja al suelo",
    describe: "En la crecida vive en las copas y no pisa el suelo; cuando baja el agua, el grupo desciende al suelo del bosque a buscar semillas y plántulas recién germinadas.",
    fuente: real(`${UAC_W}; ${AYRES}`), medio: "hojarasca", duracion: 10,
    reparto: [actor("uacari", "adulto", [p(0, "andar", [0, 0, -1], 0), p(4, "comer", [0, 0, 0])]), cosa("planta", "planta", "planta", 0.2, fijo([0, 0, 0.3]))],
    momentos: momentos([[0, "Baja el agua"], [4, "Semillas del suelo"]]),
  },
  {
    id: "grupo", especie: "uacari-blanco", categoria: "social", nombre: "Grupos que se juntan y se separan",
    describe: "Viven en grupos de varios machos y hembras, de 5 a 30 y a veces de cien, que se separan en subgrupos para buscar comida y se vuelven a juntar; recorren 500–600 ha de várzea.",
    fuente: real(`${UAC_W}; Bowler y Bodmer 2009, «Social behavior in fission–fusion groups of red uakari monkeys», American Journal of Primatology 71: 976`), medio: "tronco", pared: true, duracion: 10,
    reparto: grupo("uacari", "grupo", 5, (i) => [p(0, "trepar", [i * 0.5 - 1, 0, -1 + (i % 2) * 0.3], 0), p(5, "comer", [i * 0.4 - 0.8, 0, 0.5 + (i % 2) * 0.3]), p(8, "acicalar")]),
    momentos: momentos([[0, "El grupo recorre las copas"], [5, "Comen"], [8, "Se acicalan"]]),
  },
  {
    id: "parto", especie: "uacari-blanco", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Una sola cría",
    describe: "Se reproducen entre octubre y mayo; tras unos seis meses de gestación la hembra tiene una sola cría, en lo alto de los árboles.",
    fuente: real(UAC_W), medio: "tronco", pared: true, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0), p(2, "poner"), p(6, "acicalar")]), actor("cria", "cria", [p(0, "quieto", [0, 0, -0.3], 0, { visible: false }), p(3, "tumbado", undefined, undefined, { visible: true })], CRIA_UAC)],
    momentos: momentos([[0, "Seis meses"], [3, "Nace"]]),
  },
  {
    id: "cria-encima", especie: "uacari-blanco", categoria: "crianza", nombre: "La cría va agarrada a su madre",
    describe: "La cría se agarra al pelo largo de su madre y viaja con ella por las copas mientras mama; con los meses se suelta a explorar las ramas cercanas.",
    fuente: real(`${UAC_W}; ${W("Uakari")}`), medio: "tronco", pared: true, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "trepar", [0, 0, -0.8], 0), p(6, "calma", [0, 0, 0.2])]), actor("cria", "cria", [p(0, "quieto", [0, 0.12, -0.85], 0), p(6, "mamar", [0.15, 0.1, 0.15], 0)], { ...CRIA_UAC, mide: 0.35, nombre: "cría de un mes" })],
    momentos: momentos([[0, "Agarrada al pelo"], [6, "Mama"]]),
  },
];

// ── Capibara ────────────────────────────────────────────────────────────────────────────────────────────────────────
const CAP_W = W("Capybara");
const CRIA_CAP = cria(0.25, supuesto("nuestro: la cría nace con ~1,5 kg, con pelo y los ojos abiertos"));
const CAPIBARA: Conducta[] = [
  {
    id: "pastar", especie: "capibara", categoria: "alimentacion", nombre: "Pace en la orilla",
    describe: "Pace hierbas y plantas acuáticas sobre todo al alba y al atardecer; por la mañana se come sus propias heces blandas (cecotrofia) para aprovechar las bacterias que digieren la celulosa.",
    fuente: real(CAP_W), medio: "tierra", duracion: 8,
    reparto: [actor("capibara", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 0.3, fijo([0, 0, 0.5]))],
    momentos: momentos([[0, "Al atardecer, en la orilla"]]),
  },
  {
    id: "grupo", especie: "capibara", categoria: "social", nombre: "Un macho, sus hembras y las crías",
    describe: "Viven en grupos de 10–20 con un macho dominante, varias hembras y sus crías; el macho marca con el morrillo, la glándula negra del hocico; se comunican con silbidos, chasquidos y ladridos.",
    fuente: real(CAP_W), medio: "tierra", duracion: 10,
    reparto: [actor("macho", "adulto", [p(0, "alerta", [0, 0, 0.8], 0)]), ...grupo("hembra", "grupo", 4, (i) => [p(0, "comer", [i * 0.7 - 1, 0, -0.4 - (i % 2) * 0.4], 0.3 * i), p(6, "tumbado")])],
    momentos: momentos([[0, "El grupo"], [6, "Descansan juntos"]]),
  },
  {
    id: "al-agua", especie: "capibara", categoria: "defensa", nombre: "Ladra y todos se lanzan al agua",
    describe: "Al ver un jaguar, uno ladra la alarma y el grupo entero corre al agua y se sumerge: aguanta hasta cinco minutos debajo o se queda con solo la nariz y los ojos fuera.",
    fuente: real(CAP_W), medio: "agua", superficie: 0.2, duracion: 10,
    reparto: [
      ...grupo("capibara", "grupo", 3, (i) => [p(0, "comer", [i * 0.8 - 0.8, 0.3, 1.5], 0), p(3, "alerta"), p(4, "correr", undefined, PI), p(7, "nadar", [i * 0.8 - 0.8, 0, -1])]),
      actor("jaguar", "depredador", [p(0, "andar", [0, 0.3, 4], PI), p(4, "correr"), p(8, "alerta", [0, 0.3, 2])], { especie: "jaguar" }),
    ],
    momentos: momentos([[0, "Pacen"], [3, "¡Un jaguar! El ladrido"], [7, "Bajo el agua"]]),
  },
  {
    id: "parto", especie: "capibara", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Nacen listas para correr",
    describe: "Tras unos 150 días nacen de dos a ocho crías (cuatro de media) con pelo y los ojos abiertos; a los pocos días ya pastan y siguen al grupo al agua.",
    fuente: real(CAP_W), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], 0), p(2, "poner"), p(6, "calma")]), ...grupo("cria", "cria", 3, (i) => [p(0, "quieto", [0.2 * i - 0.2, 0, -0.5], 0, { visible: false }), p(3 + i, "andar", [0.3 * i - 0.3, 0, -0.7], 0, { visible: true })], () => CRIA_CAP)],
    momentos: momentos([[0, "Cinco meses"], [3, "Nacen con pelo y los ojos abiertos"]]),
  },
  {
    id: "guarderia", especie: "capibara", categoria: "crianza", nombre: "Maman de cualquier hembra",
    describe: "Las crías del grupo maman de cualquier hembra que esté amamantando, no solo de su madre, y se quedan juntas en el centro del grupo, más seguras.",
    fuente: real(CAP_W), medio: "tierra", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], 0)]), actor("hembra", "adulto", [p(0, "tumbado", [1, 0, 0.3], 0)]), ...grupo("cria", "cria", 3, (i) => [p(0, "andar", [i * 0.4, 0, 0.8], PI), p(4, "mamar", [i < 2 ? 0.2 : 0.8, 0, -0.1 + i * 0.1], -1.4)], () => ({ ...CRIA_CAP, mide: 0.3, nombre: "cría de semanas" }))],
    momentos: momentos([[0, "Las crías del grupo"], [4, "Maman de cualquiera"]]),
  },
];

// ── Charapa ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const CHA_W = W("Arrau_turtle");
const CRIA_CHA = cria(0.08, supuesto("nuestro: ~5 cm de caparazón al nacer"), "tortuguita");
const CHARAPA: Conducta[] = [
  {
    id: "playa", especie: "charapa", categoria: "nido", tambien: ["reproduccion"], nombre: "Ponen juntas en la playa",
    describe: "En la vaciante, cuando asoman las playas de arena, cientos de hembras (hasta 500 en una playa) suben de noche a la vez y cavan nidos de 60–80 cm, con 75–123 huevos cada una.",
    fuente: real(CHA_W), medio: "tierra", duracion: 12,
    reparto: [actor("hembra", "madre", [p(0, "andar", [0, 0, -1.5], 0), p(3, "excavar", [0, 0, 0]), p(7, "poner")]), ...grupo("otra", "grupo", 3, (i) => [p(0, "excavar", [i * 1.2 - 1.2, 0, 1.2], 0.4 * i)]), cosa("hoyo", "nido", "madriguera", 0.6, fijo([0, 0, -0.5])), cosa("huevos", "huevo", "huevos", 0.3, [p(0, "quieto", [0, 0, -0.5], 0, { visible: false }), p(7, "quieto", undefined, undefined, { visible: true })])],
    momentos: momentos([[0, "De noche, a la playa"], [3, "Cavan"], [7, "Cien huevos"]]),
  },
  {
    id: "asolearse", especie: "charapa", categoria: "social", tambien: ["sueno"], nombre: "Se asolean en grupo antes de poner",
    describe: "Antes de poner se juntan a tomar el sol en las playas y los troncos; se cree que el calor acelera la ovulación de las hembras. El resto del año casi no salen del agua.",
    fuente: real(CHA_W), medio: "tierra", duracion: 10,
    reparto: grupo("charapa", "grupo", 5, (i) => [p(0, "andar", [i * 0.9 - 1.8, 0, -1], 0), p(3, "calma", [i * 0.9 - 1.8, 0, -0.2 + (i % 2) * 0.3]), p(6, "dormir")]),
    momentos: momentos([[0, "Salen del agua"], [3, "Al sol, juntas"]]),
  },
  {
    id: "eclosion", especie: "charapa", categoria: "nacimiento", nombre: "Se llaman dentro del huevo",
    describe: "Las crías emiten sonidos aún dentro del huevo y siguen llamando mientras suben por la arena del nido; esos sonidos podrían hacer que salgan todas a la vez, y las hembras les responden desde el agua.",
    fuente: real(`${FERRARA_2014}; ${FERRARA_2013}`), medio: "tierra", duracion: 10,
    reparto: [cosa("huevo", "huevo", "huevo", 0.06, [p(0, "quieto", [0, 0, 0]), p(4, "abrir")]), ...grupo("tortuguita", "cria", 3, (i) => [p(0, "quieto", [0.1 * i, 0, 0], 0, { visible: false }), p(5, "andar", [0.1 * i, 0, 0.2], 0, { visible: true }), p(10, undefined, [0.1 * i, 0, 1.5])], () => CRIA_CHA)],
    momentos: momentos([[0, "Bajo la arena, se llaman"], [4, "Salen todas"], [6, "Al agua"]]),
  },
  {
    id: "esperar", especie: "charapa", categoria: "crianza", nombre: "Las madres esperan a sus crías",
    describe: "Las hembras esperan en el agua frente a la playa y llaman a las crías recién salidas; luego se van juntas, crías y madres, al bosque inundado: el primer cuidado de las crías conocido en una tortuga.",
    fuente: real(FERRARA_2013), medio: "agua", superficie: 0.4, duracion: 12,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0.1, 1], PI), p(6, "nadar", [0, 0.1, 2.5], 0)]), ...grupo("tortuguita", "cria", 3, (i) => [p(0, "andar", [0.2 * i - 0.2, 0.3, -1], 0), p(4, "nadar", [0.2 * i - 0.2, 0.2, 0.7]), p(12, undefined, [0.2 * i - 0.2, 0.2, 2.8])], () => CRIA_CHA)],
    momentos: momentos([[0, "La madre las llama"], [6, "Juntas, al bosque inundado"]]),
  },
  {
    id: "frutos", especie: "charapa", categoria: "alimentacion", nombre: "Come los frutos que caen al agua",
    describe: "De adulta come sobre todo plantas: frutos, semillas y hojas que caen al agua en el bosque inundado; las jóvenes comen también peces.",
    fuente: real(CHA_W), medio: "agua", superficie: 0.4, duracion: 8,
    reparto: [actor("charapa", "adulto", [p(0, "nadar", [0, 0.2, -0.6], 0), p(3, "comer", [0, 0.25, 0])]), cosa("fruto", "planta", "fruta", 0.1, fijo([0, 0.38, 0.35]))],
    momentos: momentos([[0, "Cae un fruto"], [3, "Lo come"]]),
  },
];

// ── Hoatzín ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const HOA_W = W("Hoatzin");
const CRIA_HOA = cria(0.3, supuesto("nuestro: un pollo de unas semanas"), "pollo");
const HOATZIN: Conducta[] = [
  {
    id: "hojas", especie: "hoatzin", categoria: "alimentacion", nombre: "Come hojas y las fermenta",
    describe: "Come casi solo hojas y brotes, que fermenta en su buche enorme con bacterias, como una vaca en la panza; por eso huele a estiércol y pasa horas quieto digiriendo.",
    fuente: real(`${HOA_W}; Grajal, Strahl, Parra, Domínguez y Neher 1989, «Foregut fermentation in the hoatzin, a neotropical leaf-eating bird», Science 245: 1236`), medio: "tronco", pared: true, duracion: 8,
    reparto: [actor("hoatzin", "adulto", [p(0, "comer", [0, 0, 0], 0), p(5, "calma")]), cosa("hojas", "planta", "planta", 0.4, fijo([0, 0.1, 0.4]))],
    momentos: momentos([[0, "Hojas tiernas"], [5, "Digiere"]]),
  },
  {
    id: "nido", especie: "hoatzin", categoria: "nido", tambien: ["reproduccion"], nombre: "Un nido de palos sobre el agua",
    describe: "Hace un nido plano de palos en una rama que cuelga sobre el agua del bosque inundado, en pequeñas colonias; si llega un peligro, los pollos tienen por dónde escapar.",
    fuente: real(HOA_W), medio: "tronco", pared: true, duracion: 10,
    reparto: [actor("hoatzin", "adulto", [p(0, "andar", [0, 0, -0.8], 0), p(4, "incubar", [0, 0, 0])]), cosa("nido", "nido", "nido-palos", 0.5, fijo([0, 0, 0])), cosa("huevos", "huevo", "huevos", 0.12, fijo([0, 0.02, 0]))],
    momentos: momentos([[0, "Sobre el agua"], [4, "Incuba"]]),
  },
  {
    id: "garras-ala", especie: "hoatzin", categoria: "defensa", nombre: "El pollo se tira al agua y trepa con las garras de las alas",
    describe: "Si un depredador se acerca al nido, el pollo se deja caer al agua, bucea, y luego trepa de vuelta por las ramas usando las dos garras que tiene en cada ala, que pierde de adulto.",
    fuente: real(HOA_W), medio: "agua", superficie: 0.3, duracion: 12,
    reparto: [
      actor("pollo", "cria", [p(0, "alerta", [0, 1.4, 0], 0), p(3, "saltar", [0, 0.6, 0.2]), p(5, "nadar", [0, 0.1, 0.3]), p(8, "trepar", [0, 0.8, 0.1]), p(12, "calma", [0, 1.4, 0])], CRIA_HOA),
      actor("adulto", "adulto", [p(0, "alerta", [0.4, 1.5, -0.2], 0)]),
      cosa("rama", "planta", "arbol", 2, fijo([0, 0, -0.3])),
    ],
    momentos: momentos([[0, "Peligro"], [3, "¡Al agua!"], [8, "Trepa con las garras de las alas"]]),
  },
  {
    id: "ayudantes", especie: "hoatzin", categoria: "crianza", nombre: "Los ayudantes ceban a los pollos",
    describe: "La pareja cría con ayuda de otros hoatzines, a menudo sus hijos de años anteriores, que incuban, defienden el nido y ceban a los pollos con hojas fermentadas regurgitadas.",
    fuente: real(`Strahl y Schmitz 1990, «Hoatzins: cooperative breeding in a folivorous neotropical bird», en Stacey y Koenig (eds.), Cooperative Breeding in Birds (Cambridge University Press); ${HOA_W}`), medio: "tronco", pared: true, duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, -0.4], 0)]), actor("ayudante", "adulto", [p(0, "andar", [0.6, 0, -0.6], 0), p(4, "comer", [0.25, 0, 0.1])]), actor("pollo", "cria", [p(0, "alerta", [0, 0, 0.3], PI), p(4, "mamar")], CRIA_HOA), cosa("nido", "nido", "nido-palos", 0.5, fijo([0, 0, 0.2]))],
    momentos: momentos([[0, "La familia y sus ayudantes"], [4, "Lo ceban"]]),
  },
  {
    id: "colonia", especie: "hoatzin", categoria: "social", nombre: "Gregarios y ruidosos",
    describe: "Son gregarios: viven en grupos que se posan juntos en las ramas sobre el agua y se avisan con gruñidos roncos y siseos; vuelan poco, a trechos cortos de árbol en árbol.",
    fuente: real(HOA_W), medio: "tronco", pared: true, duracion: 10,
    reparto: grupo("hoatzin", "grupo", 4, (i) => [p(0, "calma", [i * 0.5 - 0.75, 0, (i % 2) * 0.3], 0), p(4, "alerta"), p(6, i === 0 ? "volar" : "calma", i === 0 ? [0, 0, 1.5] : undefined)]),
    momentos: momentos([[0, "Posados juntos"], [4, "Se avisan"]]),
  },
];

// ── Pirarucú ────────────────────────────────────────────────────────────────────────────────────────────────────────
const PIR_W = W("Arapaima_gigas");
const CASTELLO = "Castello 2004, «A method to count pirarucu Arapaima gigas: fishers, assessment, and management», North American Journal of Fisheries Management 24: 379 (en Mamirauá se cuentan cuando suben a respirar)";
const CRIA_PIR = cria(0.03, supuesto("nuestro: alevines de pocos centímetros"), "alevín");
const PIRARUCU: Conducta[] = [
  {
    id: "aspirar", especie: "pirarucu", categoria: "caza", tambien: ["alimentacion"], nombre: "Aspira a su presa y sube a respirar",
    describe: "Acecha peces cerca de la superficie y los aspira de golpe abriendo la boca; cada 5–15 minutos sube a tragar aire con un sorbo ruidoso: respira con la vejiga como un pulmón, y así lo cuentan los pescadores de Mamirauá.",
    fuente: real(`${PIR_W}; ${CASTELLO}`), medio: "agua", superficie: 0.5, duracion: 12,
    reparto: [actor("pirarucu", "adulto", [p(0, "nadar", [0, 0.2, -0.8], 0), p(4, "comer", [0, 0.2, 0]), p(8, "nadar", [0, 0.48, 0.3]), p(10, "nadar", [0, 0.25, 0.6])]), cosa("pez", "presa", "pez", 0.08, [p(0, "nadar", [0.1, 0.2, 0.4], PI), p(4, "nadar", [0, 0.2, 0.15], PI, { visible: false })])],
    momentos: momentos([[0, "Acecha"], [4, "Lo aspira"], [8, "Sube a tragar aire"]]),
  },
  {
    id: "nido", especie: "pirarucu", categoria: "nido", nombre: "Cava el nido con la boca",
    describe: "En la vaciante la pareja cava con la boca un nido en el fondo de arena o barro de un lago o canal poco hondo, y los dos lo guardan.",
    fuente: real(`${PIR_W}; Castello 2008, «Nesting habitat of Arapaima gigas (Schinz) in Amazonian floodplains», Journal of Fish Biology 72: 1520`), medio: "agua", superficie: 0.6, duracion: 10,
    reparto: [actor("pirarucu", "adulto", [p(0, "nadar", [0, 0.1, -0.6], 0), p(3, "excavar", [0, 0.05, 0])]), cosa("nido", "nido", "barro", 0.25, fijo([0, 0, 0.4]))],
    momentos: momentos([[0, "En el fondo"], [3, "Cava con la boca"]]),
  },
  {
    id: "puesta", especie: "pirarucu", categoria: "reproduccion", nombre: "La pareja desova en el nido",
    describe: "De agosto a marzo, con el agua baja, la pareja desova en el nido: menos de 500 huevos de media. Los machos se ponen rojos con la madurez.",
    fuente: real(PIR_W), medio: "agua", superficie: 0.6, duracion: 10,
    reparto: [actor("macho", "adulto", [p(0, "nadar", [0.2, 0.1, -0.3], 0), p(4, "calma")]), actor("hembra", "pareja", [p(0, "nadar", [-0.2, 0.1, -0.2], 0), p(3, "poner")]), cosa("huevos", "huevo", "huevos", 0.1, [p(0, "quieto", [0, 0, 0.4], 0, { visible: false }), p(4, "quieto", undefined, undefined, { visible: true })])],
    momentos: momentos([[0, "El agua baja"], [3, "Desovan"]]),
  },
  {
    id: "alevines", especie: "pirarucu", categoria: "crianza", tambien: ["nacimiento"], nombre: "El padre lleva a las crías junto a la cabeza",
    describe: "El macho guarda a sus alevines de tres a seis meses: nadan en una nube oscura junto a su cabeza, que segrega sustancias que los mantienen juntos y los alimentan; suben con él a respirar.",
    fuente: real(PIR_W), medio: "agua", superficie: 0.5, duracion: 12,
    reparto: [actor("macho", "padre", [p(0, "nadar", [0, 0.2, -0.8], 0), p(6, "nadar", [0, 0.45, 0.2]), p(9, "nadar", [0, 0.25, 0.6])]), ...grupo("alevin", "cria", 5, (i) => [p(0, "nadar", [(i % 3) * 0.04 - 0.04, 0.28 + (i % 2) * 0.03, -0.6 + i * 0.02], 0), p(6, "nadar", [(i % 3) * 0.04 - 0.04, 0.5, 0.4 + i * 0.02]), p(9, "nadar", [(i % 3) * 0.04 - 0.04, 0.3, 0.8 + i * 0.02])], () => CRIA_PIR)],
    momentos: momentos([[0, "La nube de crías, junto a la cabeza"], [6, "Suben con él a respirar"]]),
  },
  {
    id: "defender", especie: "pirarucu", categoria: "defensa", nombre: "El padre defiende a sus crías",
    describe: "Mientras guarda a las crías el macho se queda cerca de la superficie y ataca a lo que se acerca; por eso es fácil de ver y de pescar en esa época, y en Mamirauá su pesca se cuenta y se limita.",
    fuente: real(`${PIR_W}; ${CASTELLO}`), medio: "agua", superficie: 0.5, duracion: 10,
    reparto: [actor("macho", "padre", [p(0, "nadar", [0, 0.3, 0], 0), p(4, "embestir", [0, 0.3, 0.5]), p(7, "calma", [0, 0.3, 0])]), ...grupo("alevin", "cria", 3, (i) => [p(0, "nadar", [i * 0.04 - 0.04, 0.38, 0.1], 0)], () => CRIA_PIR), actor("caiman", "depredador", [p(0, "nadar", [0, 0.4, 1.5], PI), p(5, "nadar", [0, 0.4, 2.5], 0)], { especie: "caiman-negro", mide: 0.6, nombre: "un caimán joven" })],
    momentos: momentos([[0, "Guarda a sus crías"], [4, "¡Embiste!"]]),
  },
];

/** Las conductas de la fauna de la selva (la anaconda, aparte: conductas-anaconda.ts). */
export const CONDUCTAS_SELVA: readonly Conducta[] = [...BOTO, ...MANATI, ...CAIMAN, ...JAGUAR, ...UACARI, ...CAPIBARA, ...CHARAPA, ...HOATZIN, ...PIRARUCU];
