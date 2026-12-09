import { actor, cosa, fijo, grupo, momentos, p, type Actor, type Conducta, type Forma, type Medio } from "./conductas";
import { faseDe } from "./insecto-fases";
import { real, type Fuente } from "./tipos";

/**
 * LAS CONDUCTAS DE LOS 17 INSECTOS DE LA NAVE (T18, docs/design/morfologia.md §Conductas). Medidas en largos del adulto
 * (su L de `insectos-nave.ts`). Cada uno tiene su metamorfosis (completa: huevo, larva, pupa, adulto; o incompleta:
 * huevo, ninfas, adulto) con formas mínimas de larva, ninfa y pupa hasta que T19a haga las fases a detalle.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const FASES = "las formas de larva, ninfa y pupa son mínimas: las de la librería están en insecto-fases.ts (T19a)";

interface MetaSpec {
  readonly especie: string;
  readonly completa: boolean;
  readonly medio: Medio;
  readonly describe: string;
  readonly fuente: Fuente;
  /** El huevo (o la puesta) y su tamaño. */
  readonly huevo?: Forma;
  readonly mideHuevo?: number;
  /** La larva (completa) y su tamaño ya crecida; o la ninfa (incompleta: por defecto la figura del adulto, pequeña). */
  readonly larva?: Forma;
  readonly mideLarva?: number;
  readonly colorLarva?: number;
  readonly pupa?: Forma;
  readonly colorPupa?: number;
  /** Dónde vive la larva: la celda, la flor, la boñiga… */
  readonly sustrato?: readonly Actor[];
  /** Agua: la larva o la ninfa vive debajo de la superficie (la libélula). */
  readonly superficie?: number;
  /** T38: en el panal vertical (la abeja). */
  readonly pared?: boolean;
  readonly textos: readonly [string, string, string, string?];
}

/**
 * La metamorfosis de un insecto, como escena: huevo → larva (crece) → pupa → adulto; o huevo → ninfa (mudas) → adulto.
 * La larva, la pupa y la ninfa son las de la librería (`insecto-fases.ts`, T19a) a su tamaño real; si una especie no
 * tuviera la suya, una forma mínima.
 */
function metamorfosis(m: MetaSpec): Conducta {
  const r: Actor[] = [];
  const S = m.superficie;
  const larva = faseDe(m.especie, "larva");
  const pupa = faseDe(m.especie, "pupa");
  const ninfa = faseDe(m.especie, "ninfa");
  r.push(cosa("huevo", "huevo", m.huevo ?? "huevo", m.mideHuevo ?? 0.12, [p(0, "latir", [0, 0.02, 0]), p(3, "abrir"), p(4.5, undefined, undefined, undefined, { visible: false })]));
  if (m.completa) {
    const pasosLarva = [p(0, "quieto", [0, 0, 0], 0, { visible: false, escala: 0.15 }), p(3.5, larva ? "comer" : "retorcerse", undefined, undefined, { visible: true }), p(8, undefined, undefined, undefined, { escala: 1 }), p(8.5, undefined, undefined, undefined, { visible: false })];
    r.push(larva ? actor("larva", "fase", pasosLarva, { especie: larva.id, nombre: larva.nombre }) : cosa("larva", "fase", m.larva ?? "larva", m.mideLarva ?? 0.8, pasosLarva, { ...(m.colorLarva ? { color: m.colorLarva } : {}), nombre: m.larva === "oruga" ? "oruga" : "larva" }));
    const pasosPupa = [p(0, pupa ? "calma" : "quieto", [0, 0, 0], 0, { visible: false }), p(8.5, pupa ? "calma" : "latir", undefined, undefined, { visible: true }), p(12, pupa ? "alerta" : "abrir"), p(13.5, undefined, undefined, undefined, { visible: false })];
    r.push(pupa ? actor("pupa", "fase", pasosPupa, { especie: pupa.id, nombre: pupa.nombre }) : cosa("pupa", "fase", m.pupa ?? "pupa", (m.mideLarva ?? 0.8) * 0.85, pasosPupa, { ...(m.colorPupa ? { color: m.colorPupa } : {}), nombre: m.pupa === "crisalida" ? "crisálida" : "pupa" }));
    r.push(actor("adulto", "adulto", [p(0, "quieto", [0, 0, 0.15], 0, { visible: false, escala: 0.85 }), p(12.3, "calma", undefined, undefined, { visible: true }), p(13.5, "acicalar", undefined, undefined, { escala: 1 }), p(15, "andar", [0, 0, 0.5])]));
  } else if (S !== undefined) {
    // La ninfa acuática (la libélula): vive en el fondo, sube por un tallo, muda fuera del agua y deja la exuvia.
    const sube = S + 0.15;
    const pasos = [p(0, "quieto", [0, 0, -0.3], 0, { visible: false, escala: 0.2 }), p(3.5, ninfa ? "andar" : "retorcerse", undefined, undefined, { visible: true }), p(9, undefined, [0, 0, 0.3], 0, { escala: 1 }), p(10.5, undefined, [0, sube, 0.42], 0, { pitch: -1.3 }), p(11.5, ninfa ? "calma" : "quieto")];
    r.push(ninfa ? actor("ninfa", "fase", pasos, { especie: ninfa.id, nombre: ninfa.nombre }) : cosa("ninfa", "fase", m.larva ?? "ninfa", m.mideLarva ?? 0.7, pasos, { nombre: "ninfa" }));
    r.push(actor("adulto", "adulto", [p(0, "quieto", [0, sube + 0.15, 0.48], 0, { visible: false, escala: 0.8, pitch: -1.3 }), p(12, "calma", undefined, undefined, { visible: true }), p(13.5, "volar", [0, sube + 0.4, 0.7], 0, { escala: 1, pitch: 0 }), p(15, undefined, [0, sube + 0.7, 1.4])]));
  } else {
    // La ninfa es como el adulto en pequeño y sin alas: muda y crece a saltos; en la última muda salen las alas.
    const crece = [p(0, "quieto", [0, 0, 0.1], 0, { visible: false, escala: 0.4 }), p(3.5, "andar", undefined, undefined, { visible: true }), p(6, "quieto", [0, 0, 0.3], 0, { escala: 0.6 }), p(7, "andar"), p(9, "quieto", [0, 0, 0.5], 0, { escala: 0.8 }), p(10, "andar"), p(12, "quieto", [0, 0, 0.7], 0, { escala: 1, visible: !ninfa })];
    r.push(actor("ninfa", "fase", ninfa ? crece : [...crece.slice(0, -1), p(12, "quieto", [0, 0, 0.7], 0, { escala: 0.8 }), p(13, "acicalar", undefined, undefined, { escala: 1 }), p(15, "andar", [0, 0, 1])], ninfa ? { especie: ninfa.id, nombre: ninfa.nombre } : {}));
    if (ninfa) r.push(actor("adulto", "adulto", [p(0, "quieto", [0, 0, 0.8], 0, { visible: false, escala: 0.85 }), p(12, "acicalar", undefined, undefined, { visible: true }), p(13.5, undefined, undefined, undefined, { escala: 1 }), p(15, "andar", [0, 0, 1.1])]));
    for (const [i, t] of [6, 9, 12].entries()) r.push(cosa(`exuvia-${i + 1}`, "fase", "exuvia", 0.2 + 0.2 * (i + 1), [p(0, "quieto", [0, 0, 0.3 + 0.2 * i], 0, { visible: false }), p(t, undefined, undefined, undefined, { visible: true })]));
  }
  r.push(...(m.sustrato ?? []));
  const [a, b, c, d] = m.textos;
  const minimas = r.some((x) => x.forma && ["larva", "oruga", "ninfa", "pupa", "crisalida"].includes(x.forma));
  return {
    id: "metamorfosis", especie: m.especie, categoria: "metamorfosis", tambien: ["nacimiento"], nombre: m.completa ? "Metamorfosis completa" : "Metamorfosis incompleta",
    describe: m.describe, fuente: m.fuente, medio: m.medio, ...(S !== undefined ? { superficie: S } : {}), ...(m.pared ? { pared: true } : {}), duracion: 16, reparto: r,
    momentos: momentos([[0, a], [3.5, b], [m.completa ? 8.5 : 6, c], ...(d ? ([[12.3, d]] as const) : [])]),
    ...(minimas ? { pendiente: FASES } : {}),
  };
}

/** Una flor (para libar), en el sitio dado. */
const flor = (id: string, en: [number, number, number], mide = 2.2, color = 0xf2d24a): Actor => cosa(id, "planta", "flor", mide, [p(0, "ondear", en)], { color });

// ── Abeja melífera asiática (Apis cerana) ──────────────────────────────────────────────────────────────────────────
const ABEJA: Conducta[] = [
  {
    id: "danza", especie: "abeja", categoria: "social", nombre: "La danza del contoneo",
    describe: "Una pecoreadora que ha encontrado flores baila sobre el panal, que es vertical: corre en línea recta contoneando el abdomen y vuelve en semicírculo, alternando lados. El ángulo de la carrera con la vertical es el de la flor con el sol; su duración, la distancia. Las otras la siguen con las antenas.",
    fuente: real(`${W("Waggle_dance")} (von Frisch; también en Apis cerana)`), medio: "colmena", pared: true, duracion: 12,
    reparto: [
      actor("bailarina", "adulto", [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5].flatMap((t, k) => {
        const lado = k % 2 ? 1 : -1;
        return [p(t, "danzar", [0, 0, -0.9], 0), p(t + 0.9, "andar", [0, 0, 0.9], 0), p(t + 1.2, undefined, [lado * 0.9, 0, 0], lado * PI / 2 + PI / 2)];
      })),
      ...grupo("seguidora", "grupo", 3, (i) => [p(0, "alerta", [(i - 1) * 1.6, 0, 1.6 - Math.abs(i - 1) * 0.6], PI + (i - 1) * 0.6)]),
      cosa("panal", "nido", "panal", 6, fijo([0, -0.05, 0])),
    ],
    momentos: momentos([[0, "Contonea el abdomen en línea recta"], [1, "Vuelve en semicírculo y repite"], [6, "Las otras la siguen con las antenas"]]),
  },
  {
    id: "celdas", especie: "abeja", categoria: "nido", tambien: ["social"], nombre: "Construyen las celdas",
    describe: "Las obreras jóvenes segregan escamas de cera por las glándulas del abdomen, las mastican y levantan celdas hexagonales de paredes finísimas, unas junto a otras, colgando del techo.",
    fuente: real(`${W("Honeycomb")}; ${W("Beeswax")}`), medio: "colmena", pared: true, duracion: 12,
    reparto: [
      ...grupo("obrera", "grupo", 3, (i) => [p(0, "morder", [(i - 1) * 1.1, 0, 0.9], PI), p(4 + i, "acicalar"), p(6 + i, "morder", [(i - 1) * 1.1, 0, 0.8])]),
      ...[-1, 0, 1].map((x, i) => cosa(`celda-${i + 1}`, "nido", "celda", 0.5, [p(0, "quieto", [x * 1.1, 0, -0.1], 0, { escala: 0.2 }), p(10, undefined, undefined, undefined, { escala: 1 })])),
    ],
    momentos: momentos([[0, "Mastican la cera"], [4, "Sacan escamas de cera del abdomen"], [8, "Celdas hexagonales"]]),
  },
  {
    id: "nodriza", especie: "abeja", categoria: "crianza", tambien: ["social"], nombre: "Las nodrizas ceban a las larvas",
    describe: "Las obreras nodrizas visitan cada larva cientos de veces al día y le dan jalea de sus glándulas; a la que será reina la ceban solo de jalea real.",
    fuente: real(`${W("Honey_bee")}; ${W("Royal_jelly")}`), medio: "colmena", pared: true, duracion: 10,
    reparto: [
      actor("nodriza", "adulto", [p(0, "andar", [-1.6, 0, 0], PI / 2), p(2, "comer", [-0.7, 0, 0], PI / 2), p(5, "andar", [0, 0, 0.6], PI / 2), p(6.5, "comer", [0.6, 0, 0.6], PI / 2)]),
      cosa("celda-1", "nido", "celda", 0.7, fijo([0, 0, 0])),
      actor("larva-1", "cria", [p(0, "comer", [0, 0.02, 0])], { especie: "larva-abeja", nombre: "larva de 5 días" }),
      cosa("celda-2", "nido", "celda", 0.7, fijo([1.2, 0, 0.6])),
      actor("larva-2", "cria", [p(0, "calma", [1.2, 0.02, 0.6], 1)], { especie: "larva-abeja", mide: 0.6, nombre: "larva de 3 días" }),
    ],
  },
  {
    id: "bola-calor", especie: "abeja", categoria: "defensa", tambien: ["social"], nombre: "Bola de calor contra el avispón",
    describe: "Cuando un avispón asiático acecha la entrada, las guardianas agitan el abdomen en ola; si se posa, decenas de obreras lo envuelven en una bola y calientan los músculos del vuelo hasta 45–46 °C: el avispón muere de calor y de CO₂, las abejas aguantan.",
    fuente: real(`Tan et al. 2010, Journal of Insect Science 10: 142 («Wasp hawking induces endothermic heat production in guard bees»); ${W("Asian_hornet")}`), medio: "colmena", pared: true, duracion: 12,
    reparto: [
      actor("avispon", "depredador", [p(0, "volar", [0, 0.5, 3.5], PI), p(3, undefined, [0, 0.4, 1.4]), p(4.5, "alerta", [0, 0, 0.6]), p(6, "quieto")], { especie: "avispon" }),
      ...grupo("guardiana", "grupo", 7, (i) => {
        const a = (i / 7) * 2 * PI;
        return [p(0, "alerta", [Math.sin(a) * 1.6, 0, Math.cos(a) * 1.6 - 1.2], a + PI), p(2, "danzar"), p(4.8, "andar"), p(6, "vibrar", [Math.sin(a) * 0.65, 0.15 + 0.25 * (i % 3), 0.6 + Math.cos(a) * 0.55], a + PI)];
      }),
    ],
    momentos: momentos([[0, "Un avispón acecha la entrada"], [2, "Las guardianas agitan el abdomen en ola"], [6, "Lo envuelven y lo calientan a 46 °C"]]),
  },
  {
    id: "libar", especie: "abeja", categoria: "alimentacion", nombre: "Liba y recoge polen",
    describe: "Liba el néctar con la lengua (glosa) y lo guarda en el buche; el polen que se le pega lo peina con las patas a las corbículas de las traseras, y así poliniza la flor.",
    fuente: real(`${W("Honey_bee")}; ${W("Pollen_basket")}`), medio: "flores", duracion: 10,
    reparto: [actor("abeja", "adulto", [p(0, "volar", [-2, 1.5, -1], 1.2), p(2.5, "comer", [0, 1.2, 0], 0.4), p(6, "acicalar"), p(8, "volar", [2, 1.8, 1], 0.8)]), flor("flor", [0, 0, 0])],
  },
  {
    id: "puesta", especie: "abeja", categoria: "reproduccion", nombre: "La reina pone en las celdas",
    describe: "La reina recorre el panal, mete la cabeza en cada celda para comprobar que está limpia y pone un huevo en el fondo; las obreras la rodean, la limpian y la alimentan (su corte).",
    fuente: real(W("Queen_bee")), medio: "colmena", pared: true, duracion: 12,
    reparto: [
      actor("reina", "madre", [p(0, "andar", [-1.2, 0, 0], PI / 2), p(2, "comer", [-0.6, 0, 0]), p(3.5, "poner", [-0.4, 0, 0]), p(6, "andar", [0.6, 0, 0]), p(8, "poner", [0.8, 0, 0])], { mide: 1.5, nombre: "reina (más larga)" }),
      ...grupo("corte", "grupo", 3, (i) => [p(0, "acicalar", [-1.5 + i * 0.4, 0, 1.0 - i * 0.1], PI), p(6, "andar", [0.4 + i * 0.3, 0, 1.0], PI)]),
      cosa("celda-1", "nido", "celda", 0.7, fijo([0, 0, 0])),
      cosa("celda-2", "nido", "celda", 0.7, fijo([1.2, 0, 0])),
      cosa("huevo-1", "huevo", "huevo", 0.15, [p(0, "quieto", [0, 0.02, 0], 0, { visible: false }), p(5, undefined, undefined, undefined, { visible: true })]),
    ],
  },
  metamorfosis({
    especie: "abeja", completa: true, medio: "colmena", pared: true, describe: "En su celda: huevo (3 días), larva que las nodrizas ceban (6 días), la celda se opercula con cera y dentro hila su capullo y es pupa; la obrera sale a los ~20 días mordiendo el opérculo.",
    fuente: real(`${W("Honey_bee_life_cycle")}; Apis cerana, desarrollo de la obrera ~19–20 días`), sustrato: [cosa("celda", "nido", "celda", 0.9, fijo([0, -0.02, 0]))], colorLarva: 0xf5f0e0, mideLarva: 0.6,
    textos: ["Huevo en el fondo de la celda (3 días)", "Larva: la ceban las nodrizas (6 días)", "Celda cerrada: pupa (unos 11 días)", "Sale la obrera"],
  }),
  {
    id: "dormir", especie: "abeja", categoria: "sueno", nombre: "Duerme en el panal",
    describe: "De noche las obreras duermen sobre el panal vertical: las viejas fuera de las celdas, colgadas a lo largo de la vertical con la cabeza arriba, las antenas caídas e inmóviles y las patas dobladas; las jóvenes, dentro de una celda vacía, con el abdomen asomando. Nunca en el suelo.",
    fuente: real("Klein et al. 2014, PLoS ONE 9: e102316 (dónde duermen las obreras en el nido); Kaiser 1988, Journal of Comparative Physiology A 163: 565 (el sueño de la abeja melífera)"), medio: "colmena", pared: true, duracion: 10,
    reparto: [
      ...grupo("obrera", "grupo", 3, (i) => [p(0, "dormir", [(i - 1) * 1.3, 0, (i % 2) * 0.6 - 0.3], (i - 1) * 0.12)]),
      cosa("celda", "nido", "celda", 0.7, fijo([0, 0, 1.4])),
      actor("joven", "grupo", [p(0, "dormir", [0, 0.3, 1.4], 0, { pitch: PI / 2 })], { nombre: "obrera joven, de cabeza dentro de una celda" }),
    ],
    momentos: momentos([[0, "Duermen colgadas del panal, cabeza arriba"], [5, "La joven, dentro de una celda vacía"]]),
  },
  {
    id: "enjambre", especie: "abeja", categoria: "social", tambien: ["nido", "reproduccion"], nombre: "El enjambre en el tronco",
    describe: "Cuando la colonia se divide, la reina vieja sale con miles de obreras y el enjambre se cuelga de una rama o de un tronco, apiñado y cabeza arriba, horas o días; las exploradoras buscan un hueco y, de vuelta, bailan sobre el propio enjambre dónde está; cuando se ponen de acuerdo, vuela entero a su casa nueva. Apis cerana enjambra y se muda a menudo.",
    fuente: real("Seeley 2010, Honeybee Democracy (Princeton): el enjambre colgado y las exploradoras que bailan sobre él; Oldroyd y Wongsiri 2006, Asian Honey Bees (Harvard): A. cerana anida en huecos de árboles y enjambra y se muda con frecuencia"), medio: "tronco", pared: true, duracion: 14,
    reparto: [
      ...grupo("obrera", "grupo", 11, (i) => {
        const a = i * 2.4;
        const r = 0.35 + 0.22 * Math.sqrt(i);
        return [p(0, i % 4 === 1 ? "vibrar" : "calma", [Math.sin(a) * r * 1.2, 0.08 * (i % 3), Math.cos(a) * r * 1.6], (i % 5 - 2) * 0.15)];
      }),
      actor("exploradora", "adulto", [p(0, "volar", [3, 0.8, 3], -2.2), p(3, undefined, [1.1, 0.25, 1.2], -2.6), p(4.5, "danzar", [0.9, 0.3, 0.2], 0), p(9, "volar", [-1, 0.9, 3.4], -0.5), p(13, undefined, [-3, 1.4, 4.2])], { nombre: "exploradora que vuelve y baila" }),
    ],
    momentos: momentos([[0, "Colgadas del tronco, apiñadas y cabeza arriba"], [4.5, "La exploradora baila sobre el enjambre dónde hay un hueco"], [9, "Vuelve a buscar"]]),
  },
];

// ── Abejorro de Gilgit (Bombus tunicatus) ──────────────────────────────────────────────────────────────────────────
const ABEJORRO: Conducta[] = [
  {
    id: "fundar", especie: "abejorro", categoria: "nido", tambien: ["crianza"], nombre: "La reina funda el nido",
    describe: "En primavera la reina sola busca un hueco (una madriguera vieja), hace una vasija de cera llena de miel y una bola de polen donde pone los primeros huevos.",
    fuente: real(`${W("Bumblebee")}: fundación por la reina, vasija de miel`), medio: "tierra", duracion: 12,
    reparto: [
      actor("reina", "madre", [p(0, "volar", [-2, 1.2, -2], 0.8), p(3, "andar", [-0.5, 0, -0.3], 0.8), p(5, "morder", [0, 0, -0.1], 0.6), p(9, "poner", [0.4, 0, 0.3], 0)], { mide: 1.15, nombre: "reina" }),
      cosa("vasija", "nido", "vasija-miel", 0.6, [p(0, "quieto", [0.3, 0, 0.6], 0, { escala: 0.3 }), p(8, undefined, undefined, undefined, { escala: 1 })]),
      cosa("polen", "nido", "nido-papel", 0.6, [p(0, "quieto", [0.4, 0, -0.2], 0, { visible: false }), p(5, undefined, undefined, undefined, { visible: true })], { color: 0xd8b040, nombre: "bola de polen" }),
    ],
  },
  {
    id: "incubar", especie: "abejorro", categoria: "crianza", nombre: "Incuba a la cría",
    describe: "La reina se tumba sobre la cría y tiembla con los músculos del vuelo, sin mover las alas, para darle calor (a más de 30 °C); bebe de la vasija de miel sin levantarse.",
    fuente: real(`${W("Bumblebee")}; Heinrich 1979, «Bumblebee economics»`), medio: "tierra", duracion: 10,
    reparto: [
      actor("reina", "madre", [p(0, "incubar", [0, 0.1, 0], 0), p(6, "comer", [0, 0.1, 0.1], 0)], { mide: 1.15, nombre: "reina" }),
      cosa("cria", "cria", "nido-papel", 0.9, fijo([0, 0, -0.05]), { color: 0xd8b040, nombre: "la cría en su bola de polen" }),
      cosa("vasija", "nido", "vasija-miel", 0.6, fijo([0, 0, 0.9])),
    ],
  },
  {
    id: "vibrar", especie: "abejorro", categoria: "alimentacion", nombre: "Hace vibrar la flor",
    describe: "Agarra la flor con las mandíbulas y hace vibrar los músculos del vuelo (polinización por zumbido): el polen sale de las anteras como de un salero. Liba néctar con su lengua larga.",
    fuente: real(W("Buzz_pollination")), medio: "flores", duracion: 10,
    reparto: [actor("abejorro", "adulto", [p(0, "volar", [-2, 1.4, -1.5], 0.8), p(2.5, "vibrar", [0, 1.15, 0], 0.4), p(6, "comer"), p(8.5, "volar", [2, 1.6, 1.5], 0.8)]), flor("flor", [0, 0, 0], 2.2, 0xb070d0)],
  },
  {
    id: "defensa", especie: "abejorro", categoria: "defensa", nombre: "Levanta la pata",
    describe: "Avisa antes de picar: levanta una pata media hacia la amenaza, luego se pone de espaldas con el aguijón fuera y zumba.",
    fuente: real(`${W("Bumblebee")}: postura defensiva`), medio: "tierra", duracion: 10,
    reparto: [actor("abejorro", "adulto", [p(0, "calma", [0, 0, 0], 0), p(2, "alerta"), p(5, "amenaza")]), actor("intruso", "otra-especie", [p(0, "andar", [0, 0, 3], PI), p(4, "alerta", [0, 0, 1.4]), p(7, "andar", [1, 0, 3], 0.6)], { especie: "carronero", nombre: "escarabajo que se acerca" })],
  },
  metamorfosis({
    especie: "abejorro", completa: true, medio: "tierra", describe: "Huevos en la bola de polen; las larvas crecen juntas en ella, hilan capullos de seda y se hacen pupas; salen obreras en 4–5 semanas.",
    fuente: real(W("Bumblebee")), sustrato: [cosa("polen", "nido", "nido-papel", 0.7, fijo([-1, -0.05, -0.8]), { color: 0xd8b040 })], colorLarva: 0xf0ead8, mideLarva: 0.7,
    textos: ["Huevos en la bola de polen", "Larvas que crecen juntas", "Capullos de seda: pupas", "Sale una obrera"],
  }),
  {
    id: "dormir", especie: "abejorro", categoria: "sueno", nombre: "Pasa la noche en una flor",
    describe: "Los machos, que ya no vuelven al nido, pasan la noche agarrados a una flor con las mandíbulas; con frío se quedan inmóviles hasta que calienta el sol.",
    fuente: real(W("Bumblebee")), medio: "flores", duracion: 10,
    reparto: [actor("macho", "adulto", [p(0, "dormir", [0, 1.15, 0], 0.5)], { mide: 0.9 }), flor("flor", [0, 0, 0], 2.2, 0xb070d0)],
  },
];

// ── Avispón asiático (Vespa velutina) ──────────────────────────────────────────────────────────────────────────────
const AVISPON: Conducta[] = [
  {
    id: "acecho", especie: "avispon", categoria: "caza", nombre: "Caza abejas en vuelo",
    describe: "Se cierne inmóvil frente a la colmena, de cara a la entrada, y atrapa en el aire a las abejas que vuelven cargadas; se lleva el tórax, rico en músculo, para sus larvas.",
    fuente: real(`${W("Asian_hornet")}: «hawking» frente a las colmenas; Tan et al. 2010`), medio: "colmena", duracion: 10,
    reparto: [
      actor("avispon", "adulto", [p(0, "volar", [0, 0.6, 1.4], PI), p(5, undefined, [0, 0.55, -0.2]), p(6, "morder", [0, 0.2, -0.3]), p(8, "volar", [1, 1.2, 1.5], 0.6)]),
      actor("abeja", "presa", [p(0, "volar", [-1.5, 0.8, -2.5], 0.6), p(5, undefined, [0, 0.55, -0.6]), p(6, "quieto", [0, 0.15, -0.55], 0, { roll: 1.5 }), p(8, undefined, [1, 1.0, 1.3], 0, { roll: 1.5 })], { especie: "abeja" }),
    ],
    momentos: momentos([[0, "Se cierne frente a la colmena"], [5, "¡La atrapa en el aire!"], [8, "Se la lleva a sus larvas"]]),
  },
  {
    id: "cebar", especie: "avispon", categoria: "crianza", tambien: ["alimentacion"], nombre: "Ceba a las larvas",
    describe: "Mastica la presa hasta hacer una bola de carne y la reparte a las larvas, que asoman la cabeza de las celdas; a cambio, las larvas le dan una gota azucarada.",
    fuente: real(`${W("Hornet")}: larvas carnívoras, trofalaxia con las adultas`), medio: "colmena", duracion: 10,
    reparto: [
      actor("obrera", "adulto", [p(0, "morder", [-0.8, 0, 0.4], PI / 2), p(4, "andar", [0, 0, 0.4]), p(5, "comer", [0, 0, 0.25], PI)]),
      cosa("celda", "nido", "celda", 0.75, fijo([0, 0, -0.3]), { color: 0xa08a6a }),
      actor("larva", "cria", [p(0, "comer", [0, 0.05, -0.3], 0)], { especie: "larva-avispon" }),
    ],
  },
  {
    id: "nido", especie: "avispon", categoria: "nido", tambien: ["social"], nombre: "Construye el nido de papel",
    describe: "Raspa fibra de madera, la mastica con saliva y la extiende en tiras: hace un nido de papel con panales dentro, a veces en lo alto de un árbol, con una entrada lateral.",
    fuente: real(`${W("Asian_hornet")}: nidos de papel en árboles`), medio: "tierra", duracion: 12,
    reparto: [
      ...grupo("obrera", "grupo", 2, (i) => [p(0, "morder", [(i ? 1 : -1) * 0.8, 0.3, 0.9], PI + (i ? -0.4 : 0.4)), p(5, "volar", [(i ? 1 : -1) * 1.5, 1.2, 1.5]), p(8, "morder", [(i ? 1 : -1) * 0.7, 0.6, 0.8])]),
      cosa("nido", "nido", "nido-papel", 2.2, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.4 }), p(12, undefined, undefined, undefined, { escala: 1 })], { color: 0xb89a70 }),
    ],
  },
  {
    id: "defensa", especie: "avispon", categoria: "defensa", nombre: "Defiende el nido",
    describe: "Si algo vibra o se acerca al nido, salen varias obreras, se ponen en alerta frente a la entrada y atacan en grupo con el aguijón.",
    fuente: real(W("Asian_hornet")), medio: "tierra", duracion: 10,
    reparto: [
      ...grupo("guardiana", "grupo", 3, (i) => [p(0, "calma", [(i - 1) * 0.8, 0.2, 1.2], 0), p(3, "amenaza"), p(6, "volar", [(i - 1) * 0.5, 0.7, 2.6])]),
      cosa("nido", "nido", "nido-papel", 2.2, fijo([0, 0, 0]), { color: 0xb89a70 }),
    ],
  },
  metamorfosis({
    especie: "avispon", completa: true, medio: "colmena", describe: "Huevo en una celda de papel, larva cebada con carne, la celda se tapa con seda y la pupa se hace adulta; las primeras obreras de la reina, en primavera.",
    fuente: real(W("Asian_hornet")), sustrato: [cosa("celda", "nido", "celda", 1.1, fijo([0, -0.02, 0]), { color: 0xa08a6a })], colorLarva: 0xf5f0e0,
    textos: ["Huevo pegado a la celda", "Larva cebada con carne", "Celda tapada con seda: pupa", "Sale una obrera"],
  }),
];

// ── Apolo del Himalaya (Parnassius epaphus) ────────────────────────────────────────────────────────────────────────
const APOLO_F = `${W("Parnassius_epaphus")}; ${W("Parnassius")} (el género)`;
const MARIPOSA: Conducta[] = [
  metamorfosis({
    especie: "mariposa", completa: true, medio: "roca", describe: "Pone los huevos cerca de las rodiolas y los sedos de los pedregales; la oruga, negra con manchas, come sus hojas y se hace crisálida en un capullo flojo de seda entre las piedras; la mariposa sale y extiende las alas.",
    fuente: real(`${APOLO_F}: plantas nutricias Rhodiola y Sedum; crisálida en un capullo laxo en el suelo`), larva: "oruga", pupa: "crisalida", colorLarva: 0x1a1a1a, colorPupa: 0x6a4a30, mideLarva: 1.4,
    sustrato: [cosa("rodiola", "planta", "planta", 2, fijo([0.8, 0, -0.6]), { color: 0x5a8a4a, nombre: "rodiola" })],
    textos: ["Huevo junto a la rodiola", "La oruga come y crece", "Crisálida en un capullo, entre piedras", "Sale la mariposa"],
  }),
  {
    id: "cortejo", especie: "mariposa", categoria: "reproduccion", tambien: ["social"], nombre: "Cortejo y esfragis",
    describe: "El macho patrulla las laderas y persigue a las hembras; al aparearse deja en la punta del abdomen de ella un tapón duro (la esfragis) que impide que otro macho se aparee.",
    fuente: real(`${W("Sphragis")}; ${APOLO_F}`), medio: "roca", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "volar", [-2, 1.2, -2], 0.8), p(4, undefined, [-0.3, 0.6, -0.3]), p(6, "calma", [0, 0, -0.35], 0)]),
      actor("hembra", "pareja", [p(0, "volar", [0, 0.8, 0], 0.4), p(5, "calma", [0, 0, 0.35], PI)]),
    ],
    momentos: momentos([[0, "El macho la persigue"], [6, "Se aparean"], [9, "Le deja la esfragis"]]),
  },
  {
    id: "puesta", especie: "mariposa", categoria: "reproduccion", nombre: "Pone los huevos",
    describe: "La hembra pone los huevos uno a uno sobre piedras y tallos secos cerca de la planta nutricia; pasan el invierno y las orugas salen en primavera.",
    fuente: real(`${W("Parnassius_apollo")} (el género: puesta aislada, invernan los huevos)`), medio: "roca", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "andar", [-0.8, 0, 0], PI / 2), p(2, "poner", [-0.2, 0, 0]), p(5, "andar", [0.4, 0, 0.2]), p(6.5, "poner", [0.6, 0, 0.3])]),
      cosa("huevo-1", "huevo", "huevo", 0.06, [p(0, "quieto", [-0.5, 0, 0], 0, { visible: false }), p(4, undefined, undefined, undefined, { visible: true })]),
      cosa("huevo-2", "huevo", "huevo", 0.06, [p(0, "quieto", [0.3, 0, 0.3], 0, { visible: false }), p(8, undefined, undefined, undefined, { visible: true })]),
      cosa("rodiola", "planta", "planta", 2, fijo([0.2, 0, -1]), { color: 0x5a8a4a, nombre: "rodiola" }),
    ],
  },
  {
    id: "libar", especie: "mariposa", categoria: "alimentacion", nombre: "Liba con la espiritrompa",
    describe: "Se posa en las flores de los prados alpinos y desenrolla la espiritrompa para sorber el néctar.",
    fuente: real(W("Proboscis")), medio: "flores", duracion: 10,
    reparto: [actor("mariposa", "adulto", [p(0, "volar", [-2, 1.4, -1.5], 0.8), p(3, "comer", [0, 1.0, 0], 0.5), p(8, "volar", [2, 1.6, 1.5], 0.7)]), flor("flor", [0, 0, 0], 1.6, 0xe070a0)],
  },
  {
    id: "defensa", especie: "mariposa", categoria: "defensa", nombre: "Enseña las manchas rojas",
    describe: "Si la molestan, se deja caer, abre las alas de golpe para enseñar las manchas rojas de las traseras y frota las patas contra las alas haciendo un ruido: aviso de que sabe mal.",
    fuente: real(`${W("Parnassius_apollo")}: exhibición de las manchas y ruido de defensa (en el género)`), medio: "roca", duracion: 10,
    reparto: [actor("mariposa", "adulto", [p(0, "calma", [0, 0, 0], 0), p(3, "amenaza"), p(8, "calma")])],
  },
  {
    id: "sol", especie: "mariposa", categoria: "sueno", nombre: "Toma el sol",
    describe: "A primera hora, con frío, no puede volar: se posa en una piedra con las alas abiertas hacia el sol hasta calentar los músculos; por la noche y con nubes descansa con las alas cerradas.",
    fuente: real(`${W("Parnassius")}: termorregulación al sol (mariposas de montaña)`), medio: "roca", duracion: 10,
    reparto: [actor("mariposa", "adulto", [p(0, "dormir", [0, 0, 0], 0), p(4, "amenaza"), p(8, "volar", [0, 1.2, 1.5])])],
  },
];

// ── Langosta migratoria (Locusta migratoria) ───────────────────────────────────────────────────────────────────────
const LANGOSTA: Conducta[] = [
  {
    id: "puesta", especie: "saltamontes", categoria: "reproduccion", nombre: "Pone en el suelo",
    describe: "La hembra hunde el abdomen en la arena, estirándolo hasta casi el doble con las válvulas del ovipositor, y deja una cápsula de 50–100 huevos envuelta en espuma que se endurece.",
    fuente: real(`${W("Migratory_locust")}; ${W("Locust")}`), medio: "tierra", duracion: 12,
    reparto: [
      actor("hembra", "madre", [p(0, "andar", [0, 0, -1], 0), p(2.5, "excavar", [0, 0, 0]), p(4, "poner"), p(10, "andar", [0, 0, 0.8])]),
      cosa("capsula", "huevo", "capsula-huevos", 0.5, [p(0, "quieto", [0, 0, -0.45], 0, { visible: false }), p(6, undefined, undefined, undefined, { visible: true })]),
    ],
    momentos: momentos([[0, "Busca arena húmeda"], [4, "Hunde el abdomen y pone"], [9, "Deja una cápsula de 50–100 huevos con espuma"]]),
  },
  {
    id: "enjambre", especie: "saltamontes", categoria: "social", tambien: ["alimentacion"], nombre: "Se vuelven gregarias",
    describe: "Cuando se juntan muchas, el roce de las patas traseras las cambia: se vuelven gregarias, cambian de color, marchan juntas en bandas y luego vuelan en enjambres que lo comen todo.",
    fuente: real(`${W("Locust")}: fase gregaria por contacto en las patas traseras (serotonina, Anstey et al. 2009, Science 323: 627)`), medio: "tierra", duracion: 12,
    reparto: [
      ...grupo("langosta", "grupo", 6, (i) => [p(0, "andar", [(i % 3 - 1) * 0.9, 0, -2 + Math.floor(i / 3) * 0.8], 0), p(6, "volar", [(i % 3 - 1) * 0.9, 0.8 + 0.3 * (i % 2), 0.5 + Math.floor(i / 3) * 0.8]), p(12, undefined, [(i % 3 - 1) * 0.9, 1.4, 3 + Math.floor(i / 3) * 0.8])]),
      cosa("hierba", "planta", "hierba", 3, fijo([0, 0, 0])),
    ],
  },
  {
    id: "salto", especie: "saltamontes", categoria: "defensa", nombre: "Salta y huye",
    describe: "Carga la energía doblando la tibia contra el fémur de las patas traseras (un muelle) y la suelta de golpe: salta muchas veces su largo y abre las alas para huir.",
    fuente: real("Bennet-Clark 1975, Journal of Experimental Biology 63: 53 (la energía del salto de la langosta)"), medio: "tierra", duracion: 8,
    reparto: [actor("langosta", "adulto", [p(0, "alerta", [0, 0, -1.5], 0), p(2, "quieto"), p(2.5, "volar", [0, 1.2, 0.5]), p(4, undefined, [0, 0.4, 2.5]), p(5, "calma", [0, 0, 3])])],
  },
  {
    id: "comer", especie: "saltamontes", categoria: "alimentacion", nombre: "Come hierba",
    describe: "Corta las hojas de las gramíneas con las mandíbulas, de lado a lado; una langosta come cada día casi su peso.",
    fuente: real(W("Migratory_locust")), medio: "tierra", duracion: 8,
    reparto: [actor("langosta", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 1.1, fijo([-0.2, 0, 0.9]))],
  },
  metamorfosis({ especie: "saltamontes", completa: false, medio: "tierra", describe: "De la cápsula salen ninfas sin alas (saltones) que mudan cinco veces; los esbozos de las alas crecen en cada muda hasta el adulto alado.", fuente: real(W("Migratory_locust")), huevo: "capsula-huevos", mideHuevo: 0.4, textos: ["La cápsula de huevos", "Sale el saltón, sin alas", "Muda y crece (cinco mudas)", "Adulto alado"] }),
];

// ── Mosca de la fruta (Drosophila melanogaster) ────────────────────────────────────────────────────────────────────
const DROSO: Conducta[] = [
  {
    id: "cortejo", especie: "drosophila", categoria: "social", tambien: ["reproduccion"], nombre: "Canta con un ala",
    describe: "El macho sigue a la hembra, la toca con las patas delanteras (huele su cutícula) y extiende un ala que hace vibrar: un canto de pulsos que ella escucha antes de aceptarlo.",
    fuente: real(`${W("Drosophila_melanogaster")}: cortejo y canto de ala`), medio: "hojarasca", duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [-1.5, 0, -1.5], 0.8), p(3, "acicalar", [-0.2, 0, -0.9], 0.1), p(4, "vibrar"), p(8, "andar", [0, 0, -0.5])], { mide: 0.9 }),
      actor("hembra", "pareja", [p(0, "andar", [0, 0, -0.5], 0), p(3, "calma", [0, 0, 0])], { mide: 1.05 }),
      cosa("fruta", "planta", "fruta", 3, fijo([-2.4, 0, -2.4])),
    ],
  },
  {
    id: "puesta", especie: "drosophila", categoria: "reproduccion", nombre: "Pone en la fruta",
    describe: "La hembra busca fruta madura que fermenta, la prueba con las patas y la probóscide y clava allí los huevos, que asoman con dos filamentos para respirar.",
    fuente: real(W("Drosophila_melanogaster")), medio: "hojarasca", duracion: 10,
    reparto: [actor("hembra", "madre", [p(0, "andar", [-0.6, 2.65, -0.6], 0.8), p(2, "comer", [0, 2.7, 0]), p(4, "poner")]), cosa("fruta", "planta", "fruta", 3, fijo([0, 0, 0])), cosa("huevos", "huevo", "huevos", 0.3, [p(0, "quieto", [0, 2.68, -0.45], 0, { visible: false }), p(6, undefined, undefined, undefined, { visible: true })])],
  },
  {
    id: "comer", especie: "drosophila", categoria: "alimentacion", nombre: "Come levaduras",
    describe: "Lame con el labelo las levaduras que crecen en la fruta que fermenta.",
    fuente: real(W("Drosophila_melanogaster")), medio: "hojarasca", duracion: 8,
    reparto: [actor("mosca", "adulto", [p(0, "comer", [0, 2.7, 0.1], 0.3)]), cosa("fruta", "planta", "fruta", 3, fijo([0, 0, 0]))],
  },
  {
    id: "dormir", especie: "drosophila", categoria: "sueno", nombre: "Duerme de noche",
    describe: "Duerme sobre todo de noche: se queda quieta, con un umbral de despertar más alto; si no la dejan dormir, al día siguiente duerme más. Es un modelo del sueño.",
    fuente: real("Shaw et al. 2000, Science 287: 1834; Hendricks et al. 2000, Neuron 25: 129"), medio: "hojarasca", duracion: 8,
    reparto: [actor("mosca", "adulto", [p(0, "dormir", [0, 0, 0], 0.4)])],
  },
  metamorfosis({ especie: "drosophila", completa: true, medio: "hojarasca", describe: "A 25 °C: huevo un día, larva que come dentro de la fruta 4 días (tres estadios), pupa en su pupario 4 días; sale el adulto a los ~10 días.", fuente: real(W("Drosophila_melanogaster")), sustrato: [cosa("fruta", "planta", "fruta", 3, fijo([0, 0, -2]))], colorLarva: 0xf5f0e0, colorPupa: 0x9a6a3a, textos: ["Huevo (1 día)", "Larva en la fruta (4 días)", "Pupa en el pupario (4 días)", "Sale el adulto"] }),
];

// ── Mosca común (Musca domestica) ──────────────────────────────────────────────────────────────────────────────────
const MOSCA: Conducta[] = [
  { id: "puesta", especie: "mosca", categoria: "reproduccion", nombre: "Pone en el estiércol", describe: "La hembra pone lotes de unos 100 huevos en estiércol o materia que se pudre, donde comerán las larvas.", fuente: real(W("Housefly")), medio: "tierra", duracion: 10, reparto: [actor("hembra", "madre", [p(0, "volar", [-2, 1.2, -1], 0.8), p(3, "andar", [0, 0.3, 0]), p(4.5, "poner")]), cosa("estiercol", "nido", "estiercol", 3, fijo([0, 0, 0])), cosa("huevos", "huevo", "huevos", 0.4, [p(0, "quieto", [0, 0.35, -0.4], 0, { visible: false }), p(7, undefined, undefined, undefined, { visible: true })])] },
  { id: "comer", especie: "mosca", categoria: "alimentacion", nombre: "Disuelve y lame", describe: "No puede masticar: echa saliva sobre la comida sólida para disolverla y la sorbe con el labelo, una esponja con canales.", fuente: real(W("Housefly")), medio: "tierra", duracion: 8, reparto: [actor("mosca", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("fruta", "planta", "fruta", 1, fijo([0, 0, 0.8]))] },
  { id: "acicalar", especie: "mosca", categoria: "sueno", tambien: ["defensa"], nombre: "Se limpia", describe: "Se frota las patas delanteras entre sí y por la cabeza y los ojos, y las traseras por las alas: mantiene limpios los sensores del gusto de las patas.", fuente: real(W("Housefly")), medio: "tierra", duracion: 8, reparto: [actor("mosca", "adulto", [p(0, "acicalar", [0, 0, 0], 0.5)])] },
  {
    id: "reposo", especie: "mosca", categoria: "sueno", nombre: "Reposa de noche en lo vertical",
    describe: "De noche y con frío deja de volar y reposa quieta, con las alas plegadas sobre el abdomen, en superficies verticales y techos (postes, paredes, cables, ramas), por encima del suelo; de día, al sol, en las mismas superficies.",
    fuente: real("Keiding 1986, The house-fly: biology and control (OMS, WHO/VBC/86.937): lugares de reposo nocturno en techos, paredes, postes, cables y vegetación"), medio: "tronco", pared: true, duracion: 10,
    reparto: grupo("mosca", "adulto", 3, (i) => [p(0, "volar", [2.5 - i, 0.8, 3 - i * 0.4], PI + 0.5), p(2 + i, "calma", [(i - 1) * 1.4, 0, (i - 1) * 0.9], [0.4, PI, -0.9][i]!), p(5 + i, "dormir")]),
    momentos: momentos([[0, "Anochece: se posan en el poste"], [5, "Reposan quietas, por encima del suelo"]]),
  },
  { id: "huida", especie: "mosca", categoria: "defensa", nombre: "Huye antes del golpe", describe: "Ve venir la amenaza y en menos de 200 ms coloca las patas para saltar en la dirección contraria y despegar.", fuente: real("Card y Dickinson 2008, Current Biology 18: 1300 (la huida de la mosca)"), medio: "tierra", duracion: 8, reparto: [actor("mosca", "adulto", [p(0, "calma", [0, 0, 0], 0), p(2.5, "alerta"), p(3, "volar", [0, 1, -1.5], PI), p(5, undefined, [0, 1.5, -3])])] },
  metamorfosis({ especie: "mosca", completa: true, medio: "tierra", describe: "Huevo (menos de un día), larva o cresa que come en el estiércol y muda dos veces (una semana), pupa dentro de la última piel endurecida (pupario); el adulto sale empujando con una bolsa de la cabeza.", fuente: real(W("Housefly")), sustrato: [cosa("estiercol", "nido", "estiercol", 2.5, fijo([0, -0.05, -1.5]))], colorLarva: 0xf5f0e0, colorPupa: 0x7a3a20, textos: ["Huevo", "La cresa come y crece", "Pupa en su pupario", "Sale la mosca"] }),
];

// ── Cucaracha americana (Periplaneta americana) ────────────────────────────────────────────────────────────────────
const CUCARACHA: Conducta[] = [
  { id: "ooteca", especie: "cucaracha", categoria: "reproduccion", nombre: "Deja la ooteca", describe: "La hembra lleva un día o dos la ooteca (una cápsula dura con 14–16 huevos) asomando del abdomen y luego la pega en un rincón húmedo y la tapa con restos.", fuente: real(W("American_cockroach")), medio: "hojarasca", duracion: 10, reparto: [actor("hembra", "madre", [p(0, "andar", [0, 0, -1], 0), p(3, "poner", [0, 0, 0]), p(7, "andar", [0, 0, 1])]), cosa("ooteca", "huevo", "ooteca", 0.25, [p(0, "quieto", [0, 0.05, -0.6], 0), p(5, undefined, [0, 0, -0.55])])] },
  { id: "agregarse", especie: "cucaracha", categoria: "social", tambien: ["sueno"], nombre: "Descansan juntas", describe: "Son nocturnas: de día descansan juntas en grietas oscuras, atraídas por la feromona de agregación de sus heces; de noche salen a comer.", fuente: real(W("American_cockroach")), medio: "hojarasca", duracion: 10, reparto: grupo("cucaracha", "grupo", 4, (i) => [p(0, "andar", [(i - 1.5) * 1.5, 0, 2], PI), p(5, "dormir", [(i - 1.5) * 0.45, 0, (i % 2) * 0.4], PI + (i - 1.5) * 0.3)]) },
  { id: "huida", especie: "cucaracha", categoria: "defensa", nombre: "Siente el soplo y huye", describe: "Los pelos de los cercos notan el soplo de aire de un ataque y en ~50 ms gira y corre en dirección contraria, hasta 1,5 m/s.", fuente: real(`Camhi 1980 (la huida guiada por el viento); ${W("American_cockroach")}`), medio: "hojarasca", duracion: 8, reparto: [actor("cucaracha", "adulto", [p(0, "calma", [0, 0, 0], 0), p(2.5, "alerta"), p(3, "andar", [0, 0, 0], PI), p(5, undefined, [0, 0, -3])])] },
  { id: "comer", especie: "cucaracha", categoria: "alimentacion", nombre: "Come de todo", describe: "Omnívora y carroñera: mastica restos vegetales, hongos, papel, cuero; puede aguantar un mes sin comer.", fuente: real(W("American_cockroach")), medio: "hojarasca", duracion: 8, reparto: [actor("cucaracha", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("fruta", "planta", "fruta", 0.6, fijo([0, 0, 0.7]))] },
  metamorfosis({ especie: "cucaracha", completa: false, medio: "hojarasca", describe: "De la ooteca salen ninfas blancas que se oscurecen; mudan de 10 a 13 veces en unos meses hasta el adulto alado.", fuente: real(W("American_cockroach")), huevo: "ooteca", mideHuevo: 0.25, textos: ["La ooteca", "Salen las ninfas", "Mudan 10–13 veces", "Adulta con alas"] }),
];

// ── Escarabajo enterrador (Nicrophorus nepalensis) ─────────────────────────────────────────────────────────────────
const ENTERRADOR = `${W("Burying_beetle")}; Sun et al. 2014, Nature Communications 5: 3436 (cría cooperativa de N. nepalensis)`;
const CARRONERO: Conducta[] = [
  { id: "enterrar", especie: "carronero", categoria: "nido", tambien: ["social"], nombre: "Entierran el cadáver", describe: "Una pareja (o varias, en N. nepalensis, que crían en grupo) encuentra un ratón muerto con las antenas, cava debajo hasta enterrarlo, le quita el pelo y lo hace una bola que untan con secreciones que frenan la putrefacción.", fuente: real(ENTERRADOR), medio: "tierra", duracion: 14, reparto: [actor("macho", "pareja", [p(0, "volar", [-3, 1.5, -2], 0.9), p(3, "excavar", [-0.6, 0, -0.2], 1.3)]), actor("hembra", "pareja", [p(0, "andar", [2, 0, 1.5], -2.2), p(3, "excavar", [0.6, 0, 0.2], -1.9)]), cosa("raton", "nido", "carrona", 3, [p(0, "quieto", [0, 0.1, 0], 0.3), p(12, undefined, [0, -0.25, 0], 0.3, { escala: 0.7 })], { nombre: "ratón muerto" })], momentos: momentos([[0, "Encuentran un ratón muerto"], [3, "Cavan debajo"], [10, "Lo entierran y lo preparan"]]) },
  { id: "cebar", especie: "carronero", categoria: "crianza", nombre: "Ceban a las larvas", describe: "Los dos padres se quedan con la cría: las larvas piden levantando la cabeza y tocando las mandíbulas del padre, que les regurgita carne predigerida.", fuente: real(ENTERRADOR), medio: "tierra", duracion: 10, reparto: [actor("madre", "madre", [p(0, "comer", [0.4, 0, 0.2], 0)]), actor("padre", "padre", [p(0, "andar", [-1.6, 0, 0], PI / 2), p(3, "comer", [-0.45, 0, 0.25], 0)]), cosa("raton", "nido", "carrona", 2.4, fijo([0, -0.2, -1.2])), ...grupo("larva", "cria", 3, (i) => [p(0, "comer", [(i - 1) * 0.5, 0, 1.15 + (i % 2) * 0.25], PI)], () => ({ especie: "larva-carronero", mide: 0.5 }))] },
  { id: "rivalidad", especie: "carronero", categoria: "defensa", tambien: ["social"], nombre: "Pelean por el cadáver", describe: "Un cadáver vale una cría entera: si llega otro escarabajo, el residente del mismo sexo lo ataca con las mandíbulas hasta echarlo.", fuente: real(W("Burying_beetle")), medio: "tierra", duracion: 10, reparto: [actor("residente", "adulto", [p(0, "calma", [0, 0, -0.5], 0), p(3, "luchar", [0, 0, 0.1]), p(7, "alerta", [0, 0, -0.2])]), actor("intruso", "rival", [p(0, "andar", [0.5, 0, 3], PI), p(3, "luchar", [0, 0, 0.6]), p(6, "andar", [1, 0, 3], 0.4)], { mide: 0.9 }), cosa("raton", "nido", "carrona", 2.4, fijo([0, 0, -1.6]))] },
  { id: "puesta", especie: "carronero", categoria: "reproduccion", nombre: "Pone junto a la cripta", describe: "La hembra pone los huevos en la tierra alrededor de la cripta con el cadáver; las larvas nacen y se arrastran hasta él.", fuente: real(W("Burying_beetle")), medio: "tierra", duracion: 10, reparto: [actor("hembra", "madre", [p(0, "andar", [-0.8, 0, 0.8], 2), p(2, "poner", [0, 0, 0.8])]), cosa("raton", "nido", "carrona", 2.4, fijo([0, -0.2, -0.6])), cosa("huevos", "huevo", "huevos", 0.4, [p(0, "quieto", [0, 0, 0.4], 0, { visible: false }), p(5, undefined, undefined, undefined, { visible: true })])] },
  metamorfosis({ especie: "carronero", completa: true, medio: "tierra", describe: "Huevos en la tierra, larvas que comen del cadáver con los padres (una semana), pupa en la tierra; el adulto sale en unas semanas.", fuente: real(W("Burying_beetle")), sustrato: [cosa("raton", "nido", "carrona", 2.4, fijo([0, -0.2, -1.6]))], colorLarva: 0xf0ead8, textos: ["Huevo en la tierra", "Larva sobre el cadáver", "Pupa en la tierra", "Sale el escarabajo"] }),
];

// ── Escarabajo del estiércol (Aphodius) ────────────────────────────────────────────────────────────────────────────
const APHODIUS = `${W("Aphodiinae")}; ${W("Dung_beetle")}: los «moradores» (endocópridos) viven y crían dentro de la boñiga`;
const PELOTERO: Conducta[] = [
  { id: "llegar", especie: "pelotero", categoria: "alimentacion", nombre: "Llega a la boñiga fresca", describe: "Huele la boñiga recién puesta desde lejos, llega volando en minutos y se mete dentro; no hace bolas ni la entierra: vive en ella (es «morador»). Filtra las partículas finas y el líquido con las piezas de la boca.", fuente: real(APHODIUS), medio: "tierra", duracion: 10, reparto: [actor("escarabajo", "adulto", [p(0, "volar", [-3, 1.6, -2], 1), p(3, "andar", [-0.6, 0.6, -0.3], 1), p(5, "comer", [0, 0.7, 0]), p(8, "excavar", [0, 0.55, 0])]), cosa("boniga", "nido", "estiercol", 4, fijo([0, 0, 0]))] },
  { id: "puesta", especie: "pelotero", categoria: "reproduccion", tambien: ["nido"], nombre: "Pone dentro de la boñiga", describe: "La hembra pone los huevos dentro de la boñiga o en la tierra justo debajo: la boñiga es la casa y la comida de las larvas.", fuente: real(APHODIUS), medio: "tierra", duracion: 10, reparto: [actor("hembra", "madre", [p(0, "andar", [-1.2, 0.6, 0], PI / 2), p(2, "excavar", [0, 0.6, 0]), p(5, "poner", [0, 0.55, 0])]), cosa("boniga", "nido", "estiercol", 4, fijo([0, 0, 0])), cosa("huevos", "huevo", "huevos", 0.5, [p(0, "quieto", [0.4, 0.6, -0.3], 0, { visible: false }), p(7, undefined, undefined, undefined, { visible: true })])] },
  { id: "grupo", especie: "pelotero", categoria: "social", nombre: "Muchos en la misma boñiga", describe: "Decenas de escarabajos de varias especies comparten una boñiga; cuando se seca, se van volando a otra.", fuente: real(APHODIUS), medio: "tierra", duracion: 10, reparto: [...grupo("escarabajo", "grupo", 4, (i) => [p(0, "comer", [(i - 1.5) * 0.6, 0.65, (i % 2) * 0.5 - 0.2], i), p(6 + i * 0.5, "volar", [(i - 1.5) * 1.5, 1.5, 2])]), cosa("boniga", "nido", "estiercol", 4, fijo([0, 0, 0]))] },
  { id: "defensa", especie: "pelotero", categoria: "defensa", nombre: "Se hace el muerto", describe: "Si lo molestan, recoge las patas y las antenas y se queda inmóvil (tanatosis); su armadura de élitros lo protege.", fuente: real(W("Apparent_death")), medio: "tierra", duracion: 8, reparto: [actor("escarabajo", "adulto", [p(0, "andar", [0, 0, -1], 0), p(3, "dormir", [0, 0, 0], 0, { roll: PI * 0.9 })])] },
  metamorfosis({ especie: "pelotero", completa: true, medio: "tierra", describe: "Huevo en la boñiga, larva en forma de C que come el estiércol, pupa en la tierra debajo; el adulto sale a buscar otra boñiga.", fuente: real(APHODIUS), sustrato: [cosa("boniga", "nido", "estiercol", 3, fijo([0, -0.05, -1.6]))], colorLarva: 0xf0ead8, textos: ["Huevo en la boñiga", "Larva en C que come estiércol", "Pupa en la tierra", "Sale el escarabajo"] }),
];

// ── Mariquita de siete puntos (Coccinella septempunctata) ──────────────────────────────────────────────────────────
const MARIQUITA: Conducta[] = [
  { id: "caza", especie: "mariquita", categoria: "caza", tambien: ["alimentacion"], nombre: "Come pulgones", describe: "Recorre los tallos y se come los pulgones uno a uno con las mandíbulas; una adulta come unos 50 al día y una larva cientos en su vida.", fuente: real(W("Coccinella_septempunctata")), medio: "flores", duracion: 10, reparto: [actor("mariquita", "adulto", [p(0, "andar", [0, 0.9, -1.2], 0), p(3, "morder", [0, 1.05, -0.2]), p(7, "comer")]), cosa("tallo", "planta", "planta", 2.5, fijo([0, 0, 0]), { color: 0x5a9a4a }), cosa("pulgones", "presa", "pulgones", 0.8, [p(0, "quieto", [0, 1.1, 0.2]), p(4, undefined, undefined, undefined, { escala: 0.6 })])] },
  { id: "puesta", especie: "mariquita", categoria: "reproduccion", tambien: ["crianza"], nombre: "Pone junto a los pulgones", describe: "Pone grupos de 10–50 huevos amarillos de pie bajo una hoja, junto a una colonia de pulgones: las larvas tendrán comida al nacer.", fuente: real(W("Coccinella_septempunctata")), medio: "flores", duracion: 10, reparto: [actor("hembra", "madre", [p(0, "andar", [-1, 0.8, 0], PI / 2), p(2, "poner", [-0.2, 0.8, 0])]), cosa("tallo", "planta", "planta", 2.5, fijo([0, 0, 0]), { color: 0x5a9a4a }), cosa("huevos", "huevo", "huevos", 0.4, [p(0, "quieto", [-0.5, 0.8, 0], 0, { visible: false }), p(5, undefined, undefined, undefined, { visible: true })], { color: 0xf0c020 }), cosa("pulgones", "presa", "pulgones", 0.8, fijo([0.6, 1.1, 0.2]))] },
  { id: "defensa", especie: "mariquita", categoria: "defensa", nombre: "Sangre amarga", describe: "Si la atacan se hace la muerta y suelta por las rodillas gotas de hemolinfa amarilla y amarga (sangrado reflejo); sus colores avisan de que sabe mal.", fuente: real(`${W("Coccinellidae")}: «reflex bleeding» y aposematismo`), medio: "flores", duracion: 8, reparto: [actor("mariquita", "adulto", [p(0, "andar", [0, 0, -0.8], 0), p(2.5, "quieto", [0, 0, 0], 0, { roll: PI * 0.9 }), p(6, "andar", [0, 0, 0.6], 0, { roll: 0 })]), cosa("gota", "otra-especie", "aceite", 0.15, [p(0, "quieto", [0.25, 0.05, 0], 0, { visible: false }), p(3, "latir", undefined, undefined, { visible: true }), p(6, undefined, undefined, undefined, { visible: false })], { color: 0xf0c020, nombre: "hemolinfa" })] },
  { id: "invernar", especie: "mariquita", categoria: "sueno", tambien: ["social"], nombre: "Invernan en grupo", describe: "En otoño se juntan cientos bajo piedras, cortezas u hojarasca y pasan el invierno quietas (diapausa) hasta la primavera.", fuente: real(W("Coccinella_septempunctata")), medio: "hojarasca", duracion: 10, reparto: grupo("mariquita", "grupo", 6, (i) => [p(0, "dormir", [(i % 3 - 1) * 0.9, 0, Math.floor(i / 3) * 0.9 - 0.4], i * 0.9)]) },
  metamorfosis({ especie: "mariquita", completa: true, medio: "flores", describe: "Huevo amarillo, larva gris con manchas naranjas que caza pulgones (4 estadios, unas 3 semanas), pupa pegada a una hoja; sale amarilla y en horas se vuelve roja con siete puntos.", fuente: real(W("Coccinella_septempunctata")), colorLarva: 0x3a3a48, colorPupa: 0xd86a20, mideLarva: 1.2, sustrato: [cosa("pulgones", "presa", "pulgones", 0.8, fijo([1, 0, -0.6]))], textos: ["Huevos amarillos", "Larva que caza pulgones", "Pupa en una hoja", "Sale la mariquita"] }),
];

// ── Crisopa verde (Chrysoperla carnea) ─────────────────────────────────────────────────────────────────────────────
const CRISOPA: Conducta[] = [
  { id: "puesta", especie: "crisopa", categoria: "reproduccion", tambien: ["crianza"], nombre: "Huevos en un tallo de seda", describe: "La hembra toca la hoja con la punta del abdomen, estira un hilo de seda que se endurece y pone el huevo en la punta: así las larvas, que se comen entre ellas, no se alcanzan al nacer.", fuente: real(`${W("Chrysoperla_carnea")}; ${W("Chrysopidae")}`), medio: "flores", duracion: 10, reparto: [actor("hembra", "madre", [p(0, "andar", [-1, 0, 0], PI / 2), p(2, "poner", [-0.3, 0, 0]), p(5, "andar", [0.3, 0, 0.2]), p(6, "poner", [0.5, 0, 0.3])]), ...[0, 1].map((i) => cosa(`huevo-${i + 1}`, "huevo", "huevo-tallo", 0.5, [p(0, "quieto", [i ? 0.2 : -0.6, 0, i ? 0.4 : 0], 0, { visible: false }), p(i ? 8 : 4, undefined, undefined, undefined, { visible: true })]))] },
  { id: "leon-afidos", especie: "crisopa", categoria: "caza", nombre: "La larva, león de los pulgones", describe: "La larva clava sus mandíbulas huecas, en forma de hoz, en el pulgón y le sorbe el interior; algunas se cubren con los restos de sus presas.", fuente: real(`${W("Chrysopidae")}: larvas «aphid lions»`), medio: "flores", duracion: 10, reparto: [actor("larva", "fase", [p(0, "andar", [0, 0.9, -1], 0), p(3, undefined, [0, 1.0, 0]), p(4, "comer")], { especie: "larva-crisopa" }), cosa("tallo", "planta", "planta", 2.5, fijo([0, 0, 0]), { color: 0x5a9a4a }), cosa("pulgones", "presa", "pulgones", 0.8, [p(0, "quieto", [0, 1.1, 0.4]), p(5, undefined, undefined, undefined, { escala: 0.5 })])] },
  { id: "canto", especie: "crisopa", categoria: "social", tambien: ["reproduccion"], nombre: "Se cantan con el abdomen", describe: "Macho y hembra hacen vibrar el abdomen sobre la hoja y la vibración viaja por ella: cantan a dúo, y cada especie tiene su canción.", fuente: real("Henry 1994, Annual Review of Entomology 39: 241 (los cantos de las crisopas)"), medio: "flores", duracion: 10, reparto: [actor("macho", "adulto", [p(0, "vibrar", [-0.5, 0, 0], PI / 2), p(4, "calma"), p(6, "vibrar")]), actor("hembra", "pareja", [p(0, "calma", [0.6, 0, 0.1], -PI / 2), p(2, "vibrar"), p(5, "calma"), p(8, "vibrar")])] },
  { id: "libar", especie: "crisopa", categoria: "alimentacion", nombre: "La adulta come polen y néctar", describe: "La adulta de Chrysoperla no caza: come polen, néctar y la melaza de los pulgones.", fuente: real(W("Chrysoperla_carnea")), medio: "flores", duracion: 8, reparto: [actor("crisopa", "adulto", [p(0, "volar", [-2, 1.4, -1.5], 0.8), p(3, "comer", [0, 1.0, 0], 0.4)]), flor("flor", [0, 0, 0], 1.6, 0xf0f0f0)] },
  metamorfosis({ especie: "crisopa", completa: true, medio: "flores", describe: "Huevo en su tallo de seda, larva cazadora (3 estadios), capullo redondo de seda blanca; la adulta sale por una tapa.", fuente: real(W("Chrysoperla_carnea")), huevo: "huevo-tallo", mideHuevo: 0.5, colorLarva: 0xb09070, colorPupa: 0xf0f0e0, textos: ["Huevo en su tallo", "Larva cazadora", "Capullo de seda", "Sale la crisopa"] }),
  { id: "invernar", especie: "crisopa", categoria: "sueno", nombre: "Inverna parda", describe: "Pasa el invierno de adulta en un rincón seco; se vuelve parda y en primavera recupera el verde.", fuente: real(W("Chrysoperla_carnea")), medio: "hojarasca", duracion: 8, reparto: [actor("crisopa", "adulto", [p(0, "dormir", [0, 0, 0], 0.3)])] },
];

// ── Sírfido de bandas (Episyrphus balteatus) ───────────────────────────────────────────────────────────────────────
const SIRFIDO: Conducta[] = [
  { id: "cernirse", especie: "sirfido", categoria: "social", tambien: ["reproduccion"], nombre: "Se cierne en el aire", describe: "El macho se queda quieto en el aire, inmóvil como colgado, en un claro de sol: vigila su sitio y se lanza sobre las hembras (y los rivales) que pasan.", fuente: real(`${W("Episyrphus_balteatus")}; ${W("Hoverfly")}`), medio: "flores", duracion: 10, reparto: [actor("macho", "adulto", [p(0, "volar", [0, 1.4, 0], 0), p(5, undefined, [0, 1.42, 0.05]), p(6, undefined, [1.5, 1.3, 1.2], 0.9), p(8, undefined, [0, 1.4, 0], 0)]), actor("otro", "rival", [p(0, "volar", [-3, 1.2, 2], 2), p(6, undefined, [1.6, 1.3, 1.3], 2), p(8, undefined, [4, 1.5, 3])])] },
  { id: "mimetismo", especie: "sirfido", categoria: "defensa", nombre: "Disfrazado de avispa", describe: "No pica ni muerde, pero sus bandas negras y amarillas imitan a una avispa: los pájaros lo evitan (mimetismo batesiano).", fuente: real(`${W("Hoverfly")}: mimetismo batesiano`), medio: "flores", duracion: 8, reparto: [actor("sirfido", "adulto", [p(0, "calma", [-0.7, 1.0, 0], 0.4)]), actor("avispon", "otra-especie", [p(0, "calma", [-2.2, 0, -1.2], 0.7)], { especie: "avispon", nombre: "el modelo: un avispón" }), flor("flor", [-0.7, 0, -0.2], 1.6)] },
  { id: "larva-caza", especie: "sirfido", categoria: "caza", tambien: ["crianza"], nombre: "La larva caza pulgones", describe: "La hembra pone cada huevo junto a una colonia de pulgones; la larva, ciega y sin patas, los busca palpando y se come cientos.", fuente: real(W("Episyrphus_balteatus")), medio: "flores", duracion: 10, reparto: [cosa("larva", "fase", "larva", 1, [p(0, "retorcerse", [0, 0.9, -1], 0), p(4, undefined, [0, 1.0, 0])], { color: 0xd0e0b0, nombre: "larva" }), cosa("tallo", "planta", "planta", 2.5, fijo([0, 0, 0]), { color: 0x5a9a4a }), cosa("pulgones", "presa", "pulgones", 0.8, [p(0, "quieto", [0, 1.1, 0.3]), p(6, undefined, undefined, undefined, { escala: 0.5 })])], pendiente: FASES },
  { id: "libar", especie: "sirfido", categoria: "alimentacion", nombre: "Come polen", describe: "El adulto come polen y néctar de flores abiertas, como las umbelas; es un gran polinizador.", fuente: real(W("Episyrphus_balteatus")), medio: "flores", duracion: 8, reparto: [actor("sirfido", "adulto", [p(0, "volar", [-2, 1.4, -1], 0.8), p(3, "comer", [0, 1.0, 0], 0.4)]), flor("flor", [0, 0, 0], 1.6, 0xf0f0f0)] },
  metamorfosis({ especie: "sirfido", completa: true, medio: "flores", describe: "Huevo blanco junto a los pulgones, larva cazadora (3 estadios), pupa en forma de gota pegada a una hoja; algunos migran en millones.", fuente: real(W("Episyrphus_balteatus")), colorLarva: 0xd0e0b0, colorPupa: 0xa08060, sustrato: [cosa("pulgones", "presa", "pulgones", 0.8, fijo([1, 0, -0.6]))], textos: ["Huevo junto a los pulgones", "Larva cazadora", "Pupa en gota", "Sale el sírfido"] }),
];

// ── Hormiga de los bosques (Formica) ───────────────────────────────────────────────────────────────────────────────
const FORMICA = `${W("Formica")}; ${W("Formica_rufa")}`;
const HORMIGA: Conducta[] = [
  { id: "vuelo-nupcial", especie: "hormiga", categoria: "reproduccion", tambien: ["social"], nombre: "Vuelo nupcial", describe: "Un día cálido salen a la vez reinas y machos alados de muchos hormigueros y se aparean; los machos mueren pronto y la reina se arranca las alas para fundar o entrar en un hormiguero.", fuente: real(`${W("Nuptial_flight")}; ${FORMICA}`), medio: "tierra", duracion: 12, reparto: [actor("reina", "adulto", [p(0, "volar", [0, 1.5, -1], 0), p(5, "calma", [0, 0, 0]), p(8, "acicalar")]), ...grupo("macho", "pareja", 2, (i) => [p(0, "volar", [(i ? 1 : -1) * 1.2, 1.7, -1.5], 0), p(5, undefined, [(i ? 1 : -1) * 0.5, 0.3, 0]), p(7, "volar", [(i ? 1 : -1) * 2, 2, 2])], () => ({ mide: 0.7 }))], momentos: momentos([[0, "Reinas y machos vuelan a la vez"], [5, "Se aparean"], [8, "La reina se quita las alas"]]) },
  { id: "cuidar-cria", especie: "hormiga", categoria: "crianza", tambien: ["social"], nombre: "Las obreras cuidan la cría", describe: "Las obreras lamen y alimentan a las larvas y llevan los capullos (pupas) de una cámara a otra según el calor y la humedad del día.", fuente: real(FORMICA), medio: "hojarasca", duracion: 12, reparto: [actor("reina", "madre", [p(0, "poner", [0, 0, -1], 0)], { nombre: "reina" }), ...grupo("obrera", "grupo", 2, (i) => [p(0, "comer", [(i ? 1 : -1) * 0.6, 0, 0.3], i ? -2 : 2), p(5, "andar", [(i ? 1 : -1) * 1.5, 0, 1.5]), p(9, "comer", [(i ? 1 : -1) * 0.6, 0, 0.3])], () => ({ mide: 0.6 })), actor("larvas", "cria", [p(0, "comer", [0, 0, 0.3], 0)], { especie: "larva-hormiga" }), actor("capullo", "cria", [p(0, "calma", [0.6, 0, 0.6]), p(5, undefined, [1.5, 0.3, 1.5]), p(9, undefined, [0.6, 0, 0.6])], { especie: "pupa-hormiga", nombre: "capullo" })] },
  { id: "trofalaxia", especie: "hormiga", categoria: "social", tambien: ["alimentacion"], nombre: "Comparten la comida boca a boca", describe: "Una obrera regurgita a otra una gota del buche social: así reparten la comida y la información por todo el hormiguero (trofalaxia).", fuente: real(W("Trophallaxis")), medio: "hojarasca", duracion: 8, reparto: [actor("obrera-1", "adulto", [p(0, "comer", [0, 0, -0.35], 0)], { mide: 0.6 }), actor("obrera-2", "grupo", [p(0, "comer", [0, 0, 0.35], PI)], { mide: 0.6 })] },
  { id: "acido", especie: "hormiga", categoria: "defensa", nombre: "Rocía ácido fórmico", describe: "Se alza, dobla el gáster hacia delante entre las patas y rocía ácido fórmico al atacante; muchas acuden a la vez.", fuente: real(`${FORMICA}: defensa con ácido fórmico`), medio: "hojarasca", duracion: 8, reparto: [...grupo("obrera", "grupo", 3, (i) => [p(0, "andar", [(i - 1) * 0.8, 0, 1.6], PI), p(3, "amenaza", [(i - 1) * 0.6, 0, 0.5])], () => ({ mide: 0.6 })), actor("intruso", "depredador", [p(0, "andar", [0, 0, -2.6], 0), p(3, "alerta", [0, 0, -0.9]), p(5, "andar", [-1, 0, -3.4], PI + 0.4)], { especie: "carronero" })] },
  { id: "pulgones", especie: "hormiga", categoria: "alimentacion", tambien: ["social"], nombre: "Ordeñan a los pulgones", describe: "Acarician a los pulgones con las antenas para que suelten una gota de melaza y se la beben; a cambio los defienden de mariquitas y crisopas.", fuente: real(`${W("Aphid")}: mutualismo con hormigas; ${W("Myrmecophily")}`), medio: "flores", duracion: 10, reparto: [actor("obrera", "adulto", [p(0, "andar", [0, 0.6, -1], 0), p(3, "comer", [0, 1.0, 0.1])], { mide: 0.6 }), cosa("tallo", "planta", "planta", 2.5, fijo([0, 0, 0]), { color: 0x5a9a4a }), cosa("pulgones", "presa", "pulgones", 0.8, fijo([0, 1.1, 0.4]))] },
  metamorfosis({ especie: "hormiga", completa: true, medio: "hojarasca", describe: "Huevo, larva sin patas que las obreras alimentan, pupa en capullo de seda (Formica lo hila); la mayoría salen obreras.", fuente: real(FORMICA), colorLarva: 0xf5f0e0, colorPupa: 0xe0c890, textos: ["Huevo", "Larva alimentada por las obreras", "Pupa en capullo", "Sale una hormiga"] }),
];

// ── Mosca ladrona (Asilidae) ───────────────────────────────────────────────────────────────────────────────────────
const ASILIDO: Conducta[] = [
  { id: "caza", especie: "asilido", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza al vuelo desde su percha", describe: "Espera en una percha soleada; cuando pasa un insecto, sale, lo atrapa en el aire con las patas espinosas, le clava la probóscide e inyecta saliva que lo paraliza y lo disuelve, y se lo bebe en la percha.", fuente: real(W("Asilidae")), medio: "flores", duracion: 10, reparto: [actor("asilido", "adulto", [p(0, "alerta", [0, 1.3, 0], 0.8), p(3, "volar", [1.2, 1.8, 1.2]), p(4, undefined, [0.2, 1.4, 0.1]), p(5, "comer", [0, 1.3, 0], 0.8)]), actor("presa", "presa", [p(0, "volar", [-3, 1.8, 3], 2.2), p(3.5, undefined, [1.2, 1.8, 1.3]), p(4, "quieto", [0.2, 1.4, 0.15]), p(5, undefined, [0.08, 1.25, 0.2], 0, { roll: 1.5 })], { especie: "mosca" }), cosa("percha", "planta", "planta", 2.6, fijo([0, 0, -0.2]), { color: 0x7a6a4a, nombre: "tallo seco" })], momentos: momentos([[0, "Vigila desde la percha"], [3, "Sale y la atrapa en el aire"], [5, "La paraliza y se la bebe"]]) },
  { id: "apareamiento", especie: "asilido", categoria: "reproduccion", tambien: ["social"], nombre: "Aparearse en tándem", describe: "Macho y hembra se aparean unidos por la punta del abdomen, mirando en direcciones opuestas; pueden volar así.", fuente: real(W("Asilidae")), medio: "flores", duracion: 8, reparto: [actor("macho", "adulto", [p(0, "calma", [0, 0, -0.55], PI)], { mide: 0.9 }), actor("hembra", "pareja", [p(0, "calma", [0, 0, 0.55], 0)])] },
  { id: "puesta", especie: "asilido", categoria: "reproduccion", nombre: "Pone en el suelo", describe: "La hembra mete el ovipositor en grietas del suelo o en tallos y pone allí; las larvas viven en la tierra y cazan larvas de escarabajo.", fuente: real(W("Asilidae")), medio: "tierra", duracion: 8, reparto: [actor("hembra", "madre", [p(0, "andar", [0, 0, -1], 0), p(2, "poner", [0, 0, 0])]), cosa("huevos", "huevo", "huevos", 0.3, [p(0, "quieto", [0, 0, -0.6], 0, { visible: false }), p(5, undefined, undefined, undefined, { visible: true })])] },
  { id: "percha", especie: "asilido", categoria: "sueno", nombre: "Descansa en la percha", describe: "De noche y con nubes descansa agarrado a un tallo, con las patas recogidas.", fuente: real(W("Asilidae")), medio: "flores", duracion: 8, reparto: [actor("asilido", "adulto", [p(0, "dormir", [0, 1.3, 0], 0.8)]), cosa("percha", "planta", "planta", 2.6, fijo([0, 0, -0.2]), { color: 0x7a6a4a })] },
  metamorfosis({ especie: "asilido", completa: true, medio: "tierra", describe: "Huevos en el suelo, larvas depredadoras en la tierra (uno a tres años), pupa con espinas que se abre paso hasta la superficie para que salga el adulto.", fuente: real(W("Asilidae")), colorLarva: 0xf0ead8, colorPupa: 0x8a6a4a, textos: ["Huevos en el suelo", "Larva cazadora en la tierra", "Pupa que sube a la superficie", "Sale la mosca ladrona"] }),
];

// ── Libélula migradora (Pantala flavescens) ────────────────────────────────────────────────────────────────────────
const PANTALA = `${W("Pantala_flavescens")}`;
const LIBELULA: Conducta[] = [
  { id: "caza", especie: "libelula", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza al vuelo", describe: "Patrulla volando y atrapa mosquitos y moscas pequeñas en el aire, con las seis patas en forma de cesta; ve casi en todas direcciones con sus ojos enormes.", fuente: real(`${PANTALA}; ${W("Dragonfly")}`), medio: "flores", duracion: 10, reparto: [actor("libelula", "adulto", [p(0, "volar", [-3, 1.6, -2], 1), p(4, undefined, [0, 1.6, 0]), p(5, "morder", [0.3, 1.6, 0.4]), p(7, "volar", [3, 1.8, 2])]), actor("presa", "presa", [p(0, "volar", [2, 1.5, -1], -1.8), p(4.5, undefined, [0.3, 1.55, 0.3]), p(5, "quieto", [0.35, 1.45, 0.5], 0, { visible: false })], { especie: "drosophila" })] },
  { id: "rueda", especie: "libelula", categoria: "reproduccion", tambien: ["social"], nombre: "Tándem y puesta en el agua", describe: "El macho agarra a la hembra por detrás de la cabeza con los apéndices del abdomen y vuelan en tándem; ella pone golpeando el agua con la punta del abdomen, a menudo en charcas de lluvia que se secan.", fuente: real(`${PANTALA}: puesta en tándem en charcas temporales`), medio: "agua", superficie: 0.2, duracion: 10, reparto: [actor("macho", "adulto", [p(0, "volar", [0, 1.3, -2.5], 0), p(4, undefined, [0, 0.75, -0.9]), p(5, undefined, [0, 0.9, 0.0]), p(6, undefined, [0, 0.75, 0.9]), p(10, undefined, [0, 1.4, 3])]), actor("hembra", "pareja", [p(0, "volar", [0, 1.15, -3.4], 0), p(4, "poner", [0, 0.3, -1.8]), p(5, undefined, [0, 0.55, -0.9]), p(6, undefined, [0, 0.3, 0.0]), p(7, "volar"), p(10, undefined, [0, 1.25, 2.1])])] },
  { id: "migrar", especie: "libelula", categoria: "social", nombre: "Migran en enjambres", describe: "Vuelan en grandes grupos con los vientos de los monzones, de la India a África cruzando el océano: 14 000–18 000 km en varias generaciones, el viaje más largo de un insecto.", fuente: real(`${PANTALA}; Anderson 2009, Journal of Tropical Ecology 25: 347`), medio: "flores", duracion: 10, reparto: grupo("libelula", "grupo", 5, (i) => [p(0, "volar", [(i - 2) * 0.9, 1.5 + (i % 2) * 0.4, -3 - i * 0.3], 0), p(10, undefined, [(i - 2) * 0.9, 1.6 + (i % 2) * 0.4, 3 - i * 0.3])]) },
  { id: "percha", especie: "libelula", categoria: "sueno", nombre: "Descansa colgada", describe: "Para descansar se cuelga de una ramita casi vertical, con las alas abiertas; de noche duerme así.", fuente: real(PANTALA), medio: "flores", duracion: 8, reparto: [actor("libelula", "adulto", [p(0, "dormir", [0, 1.2, 0], 0, { pitch: 1.2 })]), cosa("ramita", "planta", "planta", 2.4, fijo([0, 0, 0.3]), { color: 0x7a6a4a })] },
  metamorfosis({ especie: "libelula", completa: false, medio: "agua", superficie: 0.9, describe: "Los huevos caen al agua; la ninfa acuática caza con su máscara (un labio que se dispara) y crece muy deprisa, en 5–6 semanas; sube por un tallo, se abre la piel por la espalda y sale la libélula, que deja la exuvia vacía.", fuente: real(`${PANTALA}; ${W("Dragonfly")}`), larva: "ninfa", mideLarva: 0.6, sustrato: [cosa("tallo", "planta", "planta", 2.2, fijo([0, 0, 0.5]), { color: 0x5a9a4a })], textos: ["Huevo en el agua", "Ninfa que caza bajo el agua", "Sube por un tallo y muda", "Sale la libélula"] }),
];

// ── Mantis religiosa ───────────────────────────────────────────────────────────────────────────────────────────────
const MANTIS_F = `${W("European_mantis")}; ${W("Mantis")}`;
const MANTIS: Conducta[] = [
  { id: "caza", especie: "mantis", categoria: "caza", tambien: ["alimentacion"], nombre: "Acecho y golpe", describe: "Espera inmóvil, se balancea como una hoja al viento y sigue a la presa girando la cabeza; cuando está a su alcance dispara las patas raptoras en una fracción de segundo y la sujeta con las espinas.", fuente: real(MANTIS_F), medio: "flores", duracion: 10, reparto: [actor("mantis", "adulto", [p(0, "calma", [0, 0.9, 0], 0), p(2, "alerta"), p(5, "morder"), p(6, "comer")]), actor("mosca", "presa", [p(0, "andar", [-0.3, 0.95, 1.4], PI), p(4.5, "quieto", [0, 0.95, 0.55]), p(5.2, undefined, [0, 1.05, 0.35], 0, { roll: 1.4 })], { especie: "mosca" }), cosa("rama", "planta", "planta", 1.8, fijo([0, 0, 0]), { color: 0x6a8a4a })], momentos: momentos([[0, "Inmóvil, se balancea como una hoja"], [2, "Sigue a la presa con la cabeza"], [5, "¡Golpe!"]]) },
  { id: "amenaza", especie: "mantis", categoria: "defensa", nombre: "Exhibición de amenaza", describe: "Si la amenaza algo grande, se alza, abre las alas y las patas raptoras y enseña las manchas negras con centro blanco de la cara interna de las patas delanteras (como ojos); a veces sisea frotando el abdomen con las alas.", fuente: real(`${W("European_mantis")}: las manchas de las coxas y la exhibición deimática`), medio: "flores", duracion: 8, reparto: [actor("mantis", "adulto", [p(0, "calma", [0, 0, 0], 0), p(2, "amenaza"), p(7, "calma")])] },
  { id: "cortejo", especie: "mantis", categoria: "reproduccion", tambien: ["social"], nombre: "Cortejo y canibalismo", describe: "El macho, más pequeño, se acerca muy despacio por detrás y salta sobre la hembra; a veces ella se lo come (canibalismo sexual), lo que le da comida para los huevos.", fuente: real(`${MANTIS_F}; ${W("Sexual_cannibalism")}`), medio: "flores", duracion: 12, reparto: [actor("hembra", "pareja", [p(0, "calma", [0, 0, 0], 0), p(9, "alerta")]), actor("macho", "adulto", [p(0, "andar", [0, 0, -2.5], 0), p(2, "quieto"), p(3, "andar", [0, 0, -1.5]), p(4, "quieto"), p(5, "andar", [0, 0, -0.8]), p(6, "calma", [0, 0.22, -0.1])], { mide: 0.8 })] },
  { id: "ooteca", especie: "mantis", categoria: "reproduccion", tambien: ["nido"], nombre: "Hace la ooteca", describe: "En otoño la hembra, cabeza abajo en una ramita, bate con la punta del abdomen una espuma que se endurece: la ooteca, con 100–300 huevos que pasan el invierno.", fuente: real(MANTIS_F), medio: "flores", duracion: 12, reparto: [actor("hembra", "madre", [p(0, "poner", [0, 0.7, 0], 0)]), cosa("ooteca", "huevo", "ooteca", 0.4, [p(0, "quieto", [0, 0.6, -0.4], 0, { escala: 0.2 }), p(10, undefined, undefined, undefined, { escala: 1 })]), cosa("rama", "planta", "planta", 1.6, fijo([0, 0, -0.3]), { color: 0x7a6a4a })] },
  metamorfosis({ especie: "mantis", completa: false, medio: "flores", describe: "En primavera salen de la ooteca decenas de ninfas a la vez, colgando de un hilo; ya son mantis pequeñas sin alas que cazan, mudan 6–9 veces y en la última les salen las alas.", fuente: real(MANTIS_F), huevo: "ooteca", mideHuevo: 0.4, textos: ["La ooteca pasa el invierno", "Salen las ninfas", "Mudan y crecen", "Adulta con alas"] }),
];

export const CONDUCTAS_INSECTOS: readonly Conducta[] = [...ABEJA, ...ABEJORRO, ...AVISPON, ...MARIPOSA, ...LANGOSTA, ...DROSO, ...MOSCA, ...CUCARACHA, ...CARRONERO, ...PELOTERO, ...MARIQUITA, ...CRISOPA, ...SIRFIDO, ...HORMIGA, ...ASILIDO, ...LIBELULA, ...MANTIS];
