import { cuadrupedo, type CuadrupedoSpec } from "./vertebrado";
import { dato, type Fuente, type GestoId, type Morfologia, type Movimiento } from "./tipos";
import { BLOQUES, PROP, W, adornoPar, ampliar, garras, med, real, supuesto, type Nuevo } from "./santuario3-comun";
import { aveS3 } from "./santuario3-aves";

/**
 * LA FAUNA DE GALÁPAGOS DE LA ISLA DE LAS ALTURAS (T81, D103; aerial-sanctuary/data/bioma-real.ts): la tortuga gigante de
 * Santa Cruz (caparazón en cúpula por capas y escudos, plastrón, cuello largo, patas de elefante), la iguana terrestre, la
 * iguana marina y la lagartija de lava (cuerpo de lagarto: patas cortas, cola larga por tramos, cresta de espinas), el
 * pinzón terrestre mediano, el cucuve, el piquero de patas azules, la fragata magnífica y el gavilán de Galápagos (sobre
 * el ave de `santuario3-aves.ts`: primarias, rectrices y dedos por huesos; con alas, vuelan con «Volar», T79). Sobre el
 * cuadrúpedo de `vertebrado.ts` con las piezas de `santuario3-comun.ts`. L es el largo de cabeza y cuerpo sin la cola
 * (el caparazón en la tortuga), el `size.z` de bioma-real.ts; en las aves, el largo total.
 */
const mov = (gestos: readonly GestoId[], paso: [number, Fuente], marcha: [string, Fuente], come: [string, Fuente], extra: Partial<Movimiento> = {}): Movimiento => ({
  gestos,
  pasoHz: dato(paso[0], paso[1]),
  marcha: dato(marcha[0], marcha[1]),
  come: dato(come[0], come[1]),
  ...extra,
});
const REPTIL = real(`${W("Squamata")}; ${W("Lizard")}: patas a los lados del cuerpo, cola larga, piel de escamas; los lagartos andan ondulando el cuerpo`);

// ── Tortuga gigante de Santa Cruz (Chelonoidis porteri), L = 1,15 m (el caparazón de la hembra) ─────────────────────
const TG = W("Galápagos_tortoise");
const tortuga = ampliar(
  cuadrupedo({
    id: "tortuga", nombre: "Tortuga gigante de Santa Cruz", latin: "Chelonoidis porteri", donde: "pastos de las tierras altas, fuera",
    largo: dato(1.15, real(`bioma-real.ts; ${TG}: caparazón de hasta 1,87 m en los machos; las hembras, menores`)),
    cabeza: { craneo: { l: 0.11, w: 0.1, h: 0.085 }, hocico: { l: 0.035, w: 0.08, h: 0.06 }, mandibula: { l: 0.13, w: 0.08, h: 0.03 }, ojo: 0.022, ojoEn: [0.95, 0.15, 0.55] },
    cuello: { l: 0.28, w: 0.09, h: 0.09 }, cuelloAlza: 0.35,
    toracica: { l: 0.45, w: 0.62, h: 0.34 }, lumbar: { l: 0.3, w: 0.6, h: 0.34 }, pelvis: { l: 0.14, w: 0.5, h: 0.3 },
    cola: [{ l: 0.07, w: 0.06, h: 0.05 }],
    delanteras: [0.05, 0.11, 0.11, 0.05], traseras: [0.11, 0.11, 0.05], grosorPata: 0.1, plantigrado: true, colaReposo: -0.4,
    paleta: { pelo: 0x5a5448, cabeza: 0x6a6458, hocico: 0x6a6458, nariz: 0x1a1816, mandibula: 0x6a6458, pies: 0x5a5448, ojo: 0x14120e, parpado: 0x6a6458, boca: 0x7a4a40, lengua: 0xa06058, caparazon: 0x3a3630, escudo: 0x22201c, plastron: 0x8a7a5a, garras: 0x2a2620, piel: 0x6a6458 },
    movimiento: mov(["andar", "comer", "alerta", "calma"], [0.4, supuesto("nuestro: un paso cada ~2,5 s")], ["anda muy despacio, ~0,3 km/h, alzando el caparazón sobre sus cuatro patas de elefante", real(TG)], ["arranca hierba, juncias y pencas de Opuntia con el pico córneo sin dientes", real(TG)]),
    medidas: [
      med("caparazón en cúpula (las de las islas húmedas, como Santa Cruz) en capas y con sus escudos; el plastrón plano debajo", real(`${TG}: «domed» frente a «saddleback»; ${W("Chelonoidis_porteri")}`)),
      med("cuello largo que se esconde dentro del caparazón; las patas, gruesas como columnas y cubiertas de escamas duras", real(TG)),
      med("pico córneo, sin dientes; ojos pequeños", real(`${W("Turtle")}: «a beak, called rhamphotheca»`)),
      med("de cada pata delantera salen cinco uñas cortas (dibujadas cuatro)", supuesto("de fotos, nuestro")),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  {
    cambiar: { "columna-0": { color: "caparazon" }, "columna-1": { color: "caparazon" }, pelvis: { color: "caparazon" } },
    huesos: [
      { id: "caparazon-0", padre: "columna-0", rol: "adorno", en: [0, 0.02, -0.15], tam: [0.86, 0.24, 1.0], color: "caparazon" },
      { id: "caparazon-1", padre: "columna-0", rol: "adorno", en: [0, 0.2, -0.15], tam: [0.74, 0.16, 0.88], color: "caparazon" },
      { id: "caparazon-2", padre: "columna-0", rol: "adorno", en: [0, 0.33, -0.15], tam: [0.58, 0.12, 0.7], color: "caparazon" },
      { id: "caparazon-3", padre: "columna-0", rol: "adorno", en: [0, 0.42, -0.15], tam: [0.36, 0.08, 0.46], color: "caparazon" },
      { id: "caparazon-borde", padre: "columna-0", rol: "adorno", en: [0, -0.06, -0.15], tam: [0.9, 0.06, 1.04], color: "escudo" },
      // Los escudos: tres vertebrales en la cresta y las juntas entre las costales.
      ...[-0.38, -0.15, 0.08].map((z, i): Nuevo => ({ id: `escudo-${i}`, padre: "columna-0", rol: "adorno", en: [0, 0.465, z], tam: [0.3, 0.02, 0.02], color: "escudo" })),
      ...adornoPar("escudo-lado-0", "columna-0", [0.33, 0.25, -0.02], [0.08, 0.02, 0.02], "escudo"),
      ...adornoPar("escudo-lado-1", "columna-0", [0.33, 0.25, -0.3], [0.08, 0.02, 0.02], "escudo"),
      { id: "plastron", padre: "columna-0", rol: "adorno", en: [0, -0.14, -0.15], tam: [0.62, 0.04, 0.86], color: "plastron" },
      ...garras({ mano: 0.05, pie: 0.05, g: 0.1, n: 4, largo: 0.025, pies: true }),
    ],
  },
);

// ── Los lagartos: iguana terrestre, iguana marina y lagartija de lava ──────────────────────────────────────────────
interface Lagarto {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  readonly donde: string;
  readonly largo: [number, Fuente];
  readonly paleta: Readonly<Record<string, number>>;
  /** El hocico (la iguana marina lo tiene corto y romo) y cuántas espinas de cresta y lo altas (L). */
  readonly hocico: { l: number; w: number; h: number };
  readonly cresta: { n: number; alto: number };
  /** La cola por tramos (L de cada uno); aplanada a los lados (h/w) para nadar en la iguana marina. */
  readonly cola: readonly number[];
  readonly colaAlta?: number;
  readonly gestos: readonly GestoId[];
  readonly paso: [number, Fuente];
  readonly marcha: [string, Fuente];
  readonly come: [string, Fuente];
  readonly medidas: readonly ReturnType<typeof med>[];
  readonly mas?: readonly Nuevo[];
}

/** Un lagarto: cuerpo bajo y largo, patas cortas, cabeza ancha, cola de seis a ocho tramos, una cresta de espinas. */
function lagarto(g: Lagarto): Morfologia {
  const sp: CuadrupedoSpec = {
    id: g.id, nombre: g.nombre, latin: g.latin, donde: g.donde, largo: dato(g.largo[0], g.largo[1]),
    cabeza: { craneo: { l: 0.19, w: 0.16, h: 0.12 }, hocico: g.hocico, mandibula: { l: 0.25, w: 0.13, h: 0.04 }, ojo: 0.028, ojoEn: [0.96, 0.2, 0.55] },
    cuello: { l: 0.1, w: 0.15, h: 0.13 }, cuelloAlza: 0.22,
    toracica: { l: 0.34, w: 0.26, h: 0.18 }, lumbar: { l: 0.24, w: 0.24, h: 0.16 }, pelvis: { l: 0.12, w: 0.2, h: 0.14 },
    cola: g.cola.map((l, i) => {
      const k = 1 - i / g.cola.length;
      const w = 0.04 + 0.1 * k;
      return { l, w, h: w * (g.colaAlta ?? 0.9) };
    }),
    delanteras: [0.03, 0.08, 0.08, 0.05], traseras: [0.1, 0.09, 0.07], grosorPata: 0.045, plantigrado: true, colaReposo: -0.18,
    paleta: { nariz: 0x1a1612, ojo: 0x2a1a10, boca: 0xa05050, lengua: 0xc06070, garras: 0x2a2420, ...g.paleta },
    movimiento: mov(g.gestos, g.paso, g.marcha, g.come),
    medidas: [...g.medidas, med("patas cortas a los lados del cuerpo, cola larga por tramos, escamas", REPTIL), med("columna en bloques; cara de cubos", BLOQUES), med("proporciones del cuerpo", PROP)],
  };
  const base = cuadrupedo(sp);
  // La cola cae al suelo y se arrastra casi recta (el constructor la curva arriba: tramos de 0,2 rad).
  const cambiar = Object.fromEntries(g.cola.slice(1).map((_, i) => [`cola-${i + 1}`, { reposo: [0.03, 0, 0] as const }]));
  const espinas: Nuevo[] = Array.from({ length: g.cresta.n }, (_, i) => {
    const u = i / Math.max(1, g.cresta.n - 1);
    const padre = u < 0.2 ? "cuello" : u < 0.6 ? "columna-0" : "columna-1";
    const z = u < 0.2 ? 0.05 + u * 0.25 : u < 0.6 ? 0.15 - (u - 0.2) * 0.8 : -0.02 - (u - 0.6) * 0.5;
    const top = padre === "cuello" ? 0.065 : padre === "columna-0" ? 0.09 : 0.08;
    const h = g.cresta.alto * (1 - Math.abs(u - 0.3) * 0.8);
    return { id: `espina-${i}`, padre, rol: "espina", en: [0, top + h / 2, z], tam: [0.012, h, 0.02], color: "cresta" };
  });
  return { ...ampliar(base, { cambiar, huesos: [...espinas, ...garras({ mano: 0.05, pie: 0.07, g: 0.045, n: 5, largo: 0.03, pies: true }), ...(g.mas ?? [])] }), santuario: 3 };
}

const IT = W("Galápagos_land_iguana");
const iguanaTerrestre = lagarto({
  id: "iguana-terrestre", nombre: "Iguana terrestre de Galápagos", latin: "Conolophus subcristatus", donde: "zona árida de las Opuntias, fuera",
  largo: [0.5, real(`bioma-real.ts; ${IT}: 1–1,5 m con la cola, la mitad cabeza y cuerpo`)],
  paleta: { pelo: 0xc89a3a, cabeza: 0xd8b040, hocico: 0xd8b040, mandibula: 0xd0a43c, pies: 0xa0743a, parpado: 0xd8b040, cresta: 0xe0c060, papada: 0xd8a840, lomo: 0x8a5a2e },
  hocico: { l: 0.07, w: 0.12, h: 0.08 }, cresta: { n: 9, alto: 0.06 }, cola: [0.18, 0.17, 0.16, 0.15, 0.14, 0.12],
  gestos: ["andar", "correr", "comer", "alerta", "calma"], paso: [1.5, supuesto("nuestro")],
  marcha: ["anda despacio ondulando el cuerpo, la cola arrastrando; corre a su madriguera si se asusta", real(IT)],
  come: ["arranca pencas, flores y frutos de Opuntia caídos y se los traga con espinas y todo", real(IT)],
  medidas: [
    med("amarilla en la cabeza y las patas, parda rojiza en el lomo; una cresta de espinas cortas por la nuca y el lomo", real(`${IT}: «yellowish-orange underbelly and brownish-red back»; «spiky scales along its neck and back»`)),
    med("cabeza ancha y papada bajo la garganta", supuesto("de fotos, nuestro")),
  ],
  mas: [
    { id: "papada", padre: "mandibula", rol: "adorno", en: [0, -0.04, 0.1], tam: [0.06, 0.06, 0.12], color: "papada" },
    { id: "lomo", padre: "columna-0", rol: "adorno", en: [0, 0.091, -0.02], tam: [0.2, 0.004, 0.3], color: "lomo" },
  ],
});

const IM = W("Marine_iguana");
const iguanaMarina = lagarto({
  id: "iguana-marina", nombre: "Iguana marina", latin: "Amblyrhynchus cristatus", donde: "costa de lava, fuera",
  largo: [0.3, real(`bioma-real.ts; ${IM}: en Santa Cruz, de las pequeñas; 12–56 cm de cabeza y cuerpo según la isla`)],
  paleta: { pelo: 0x2e2c2a, cabeza: 0x3a3632, hocico: 0x3a3632, mandibula: 0x3a3632, pies: 0x2a2826, parpado: 0x3a3632, cresta: 0x4a4440, sal: 0xe8e4dc, rojo: 0x7a3a2a },
  hocico: { l: 0.03, w: 0.13, h: 0.09 }, cresta: { n: 13, alto: 0.08 }, cola: [0.2, 0.19, 0.18, 0.17, 0.16, 0.15, 0.13], colaAlta: 1.6,
  gestos: ["andar", "nadar", "comer", "alerta", "calma"], paso: [1.6, supuesto("nuestro")],
  marcha: ["anda despacio por la lava; nada ondulando la cola aplanada con las patas pegadas al cuerpo", real(IM)],
  come: ["arranca las algas de las rocas con el hocico romo y los dientes de tres puntas, de lado", real(`${IM}: «a short, blunt snout»; dientes tricúspides`)],
  medidas: [
    med("hocico corto y romo, para pastar algas pegadas a la roca", real(`${IM}: «blunt snout»`)),
    med("cola aplanada a los lados, para nadar", real(`${IM}: «its laterally flattened tail»`)),
    med("negra o gris oscura; en la época de celo los machos de algunas islas se vuelven rojos y verdes; la cabeza blanca de la sal que estornuda", real(IM)),
    med("cresta de espinas largas desde la nuca a la cola", real(`${IM}: «a row of spines along the back»`)),
  ],
  mas: [
    { id: "sal", padre: "craneo", rol: "adorno", en: [0, 0.062, 0.12], tam: [0.12, 0.012, 0.1], color: "sal" },
    ...adornoPar("tuberculo", "craneo", [0.06, 0.05, 0.06], [0.03, 0.025, 0.03], "cresta"),
  ],
});

const LL = W("Microlophus");
const lagartija = lagarto({
  id: "lagartija", nombre: "Lagartija de lava de Santa Cruz", latin: "Microlophus indefatigabilis", donde: "bosque de palo santo, fuera",
  largo: [0.09, real(`bioma-real.ts; ${LL}: de 10 a 15 cm de cabeza y cuerpo los machos; la cola, otro tanto`)],
  paleta: { pelo: 0x6a5e4c, cabeza: 0x5a5040, hocico: 0x5a5040, mandibula: 0x8a3a2a, pies: 0x4a4236, parpado: 0x5a5040, cresta: 0x3a342a, manchas: 0xc8b890 },
  hocico: { l: 0.08, w: 0.1, h: 0.07 }, cresta: { n: 8, alto: 0.025 }, cola: [0.2, 0.2, 0.19, 0.18, 0.17, 0.16],
  gestos: ["andar", "correr", "comer", "alerta", "calma"], paso: [4, supuesto("nuestro")],
  marcha: ["corre a rachas entre las piedras; se para y hace flexiones", real(LL)],
  come: ["caza insectos y arañas de un salto y los traga", real(LL)],
  medidas: [
    med("pardo grisácea con manchas claras; la garganta y la mandíbula, rojizas (más en las hembras)", real(`${W("Microlophus_indefatigabilis")}; ${LL}`)),
    med("una cresta baja de escamas por el lomo", supuesto("de fotos, nuestro")),
  ],
  mas: [...adornoPar("mancha", "columna-0", [0.12, 0.05, 0], [0.01, 0.04, 0.2], "manchas")],
});

// ── Aves ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const PZ = W("Medium_ground_finch");
const pinzon = aveS3({
  id: "pinzon", nombre: "Pinzón terrestre mediano", latin: "Geospiza fortis", donde: "zona árida, fuera",
  largo: [0.13, real(`bioma-real.ts; ${PZ}: 12–16 cm`)], envergadura: [0.22, supuesto("bioma-real.ts: del orden de los pinzones de su tamaño (la página no la da)")],
  craneo: { l: 0.13, w: 0.13, h: 0.13 }, pico: { l: 0.1, w: 0.08, h: 0.09 }, ojo: 0.035, cuello: [{ l: 0.04, w: 0.11, h: 0.11 }, { l: 0.03, w: 0.105, h: 0.105 }],
  toracica: { l: 0.24, w: 0.2, h: 0.19 }, lumbar: { l: 0.08, w: 0.17, h: 0.15 }, pelvis: { l: 0.05, w: 0.14, h: 0.13 }, cola: { l: 0.03, w: 0.1, h: 0.03 },
  ala: [0.13, 0.15, 0.08], cuerda: [0.22, 0.22, 0.18], primaria: 0.48, punta: "redonda", rectriz: 0.3, formaCola: "cuadrada",
  patas: [0.06, 0.1, 0.12], grosorPata: 0.02, dedos: { largo: 0.08, garra: 0.025 },
  paleta: { plumas: 0x1e1c1a, vientre: 0x2a2622, remeras: 0x141210, rectrices: 0x141210, patas: 0x2a2622, pico: 0x1a1816, cabeza: 0x1e1c1a, mandibula: 0x2a2826, parpado: 0x1e1c1a, ojo: 0x0a0806, infra: 0xe0dcd0 },
  gestos: ["andar", "volar", "comer", "alerta", "calma"], paso: [3, supuesto("nuestro: a saltitos")], aleteo: [15, supuesto("nuestro")], amp: 0.9,
  marcha: ["salta por el suelo buscando semillas; vuelos cortos a los arbustos", real(PZ)],
  come: ["parte semillas duras (el abrojo) con el pico grueso y cónico", real(`${PZ}; Grant y Grant 2002, Science 296: 707–711`)],
  medidas: [
    med("pico grueso y cónico, de hondo a ancho como un cascanueces (su tamaño cambió con las sequías: lo midieron los Grant)", real(`${PZ}; Grant y Grant 2002`)),
    med("el macho, negro entero; la hembra, parda con listas; las infracaudales blancas", real(PZ)),
  ],
  mas: [{ id: "infra", padre: "pelvis", rol: "adorno", en: [0, -0.06, -0.02], tam: [0.08, 0.02, 0.05], color: "infra" }],
});

const MO = W("Galápagos_mockingbird");
const cucuve = aveS3({
  id: "cucuve", nombre: "Cucuve de Galápagos", latin: "Mimus parvulus", donde: "zona árida, fuera",
  largo: [0.26, real(`bioma-real.ts; ${MO}: 25–26 cm`)], envergadura: [0.36, supuesto("bioma-real.ts: nuestro, del orden del género Mimus")],
  craneo: { l: 0.09, w: 0.09, h: 0.09 }, pico: { l: 0.12, w: 0.025, h: 0.028 }, ojo: 0.025, cuello: [{ l: 0.04, w: 0.08, h: 0.08 }, { l: 0.03, w: 0.075, h: 0.075 }],
  toracica: { l: 0.2, w: 0.14, h: 0.14 }, lumbar: { l: 0.07, w: 0.12, h: 0.11 }, pelvis: { l: 0.04, w: 0.1, h: 0.09 }, cola: { l: 0.03, w: 0.07, h: 0.02 },
  ala: [0.1, 0.12, 0.06], cuerda: [0.16, 0.16, 0.13], primaria: 0.36, punta: "redonda", rectriz: 0.42, formaCola: "redonda",
  patas: [0.07, 0.11, 0.14], grosorPata: 0.015, dedos: { largo: 0.07, garra: 0.02 },
  paleta: { plumas: 0x7a7064, vientre: 0xe8e2d4, remeras: 0x3a342e, rectrices: 0x3a342e, patas: 0x2a2622, pico: 0x1a1816, cabeza: 0x7a7064, mandibula: 0x1a1816, parpado: 0x7a7064, ojo: 0x8a6a20, antifaz: 0x2a2622 },
  pupila: true,
  gestos: ["andar", "correr", "volar", "comer", "alerta", "calma"], paso: [3, supuesto("nuestro")], aleteo: [9, supuesto("nuestro")], amp: 0.8,
  marcha: ["corre por el suelo con la cola alzada más que vuela", real(MO)],
  come: ["picotea insectos en el suelo y las flores y frutos de Opuntia con el pico largo y algo curvo", real(MO)],
  medidas: [
    med("pardo grisáceo por encima, blanco por debajo; antifaz oscuro tras el ojo; cola larga", real(MO)),
    med("pico largo, fino, algo curvo hacia abajo", supuesto("de fotos, nuestro")),
  ],
  cambiar: { pico: { reposo: [0.08, 0, 0] } },
  mas: [...adornoPar("antifaz", "craneo", [0.045, 0.01, 0.04], [0.004, 0.015, 0.05], "antifaz")],
});

const PI = W("Blue-footed_booby");
const piquero = aveS3({
  id: "piquero", nombre: "Piquero de patas azules", latin: "Sula nebouxii", donde: "costa, fuera",
  largo: [0.81, real(`bioma-real.ts; ${PI}: ~81 cm`)], envergadura: [1.5, real(`bioma-real.ts; ${PI}: ~1,5 m`)],
  craneo: { l: 0.08, w: 0.07, h: 0.07 }, pico: { l: 0.13, w: 0.04, h: 0.045 }, ojo: 0.016, ojoEn: [0.95, 0.15, 0.7], cuello: [{ l: 0.08, w: 0.07, h: 0.07 }, { l: 0.06, w: 0.065, h: 0.065 }],
  toracica: { l: 0.22, w: 0.14, h: 0.13 }, lumbar: { l: 0.08, w: 0.12, h: 0.11 }, pelvis: { l: 0.05, w: 0.1, h: 0.09 }, cola: { l: 0.04, w: 0.06, h: 0.03 },
  ala: [0.17, 0.21, 0.11], cuerda: [0.12, 0.12, 0.1], primaria: 0.42, punta: "punta", abanico: [0.2, 0.7], rectriz: 0.28, formaCola: "cuna",
  patas: [0.05, 0.07, 0.05], grosorPata: 0.022, dedos: { largo: 0.09, garra: 0.01, palmeados: true },
  paleta: { plumas: 0x6a4a32, vientre: 0xf2efe8, remeras: 0x3a2a1e, rectrices: 0x3a2a1e, patas: 0x3aa8e0, pico: 0x5a7a8a, cabeza: 0x9a8c78, mandibula: 0x5a7a8a, parpado: 0x5a7a8a, ojo: 0xe0d050, cuello: 0xd8c8b0 },
  pupila: true,
  gestos: ["andar", "volar", "planear", "nadar", "comer", "alerta", "calma"], paso: [1.6, supuesto("nuestro")], aleteo: [3, supuesto("nuestro")], amp: 0.55, planeo: { diedro: 0, barrido: 0.15 },
  marcha: ["anda torpe sobre sus patas azules palmeadas; vuela batiendo y planeando sobre el mar y se lanza en picado con las alas pegadas", real(PI)],
  come: ["se zambulle en picado desde 10–30 m y traga los peces bajo el agua", real(PI)],
  medidas: [
    med("patas palmeadas de un azul vivo, más azul cuanto mejor comido: las hembras eligen por ellas", real(`${PI}: el color de las patas viene de los carotenoides de la dieta`)),
    med("cabeza y cuello claros con listas pardas; el dorso pardo; el vientre blanco; el ojo amarillo", real(PI)),
    med("pico largo, recto y puntiagudo, gris azulado; cola en cuña", real(PI)),
  ],
  cambiar: { "cuello": { color: "cuello" }, "cuello-1": { color: "cuello" } },
});

const FR = W("Magnificent_frigatebird");
const fragata = aveS3({
  id: "fragata", nombre: "Fragata magnífica", latin: "Fregata magnificens", donde: "costa, fuera",
  largo: [1.0, real(`bioma-real.ts; ${FR}: 89–114 cm`)], envergadura: [2.3, real(`bioma-real.ts; ${FR}: 2,17–2,44 m`)],
  craneo: { l: 0.06, w: 0.055, h: 0.055 }, pico: { l: 0.11, w: 0.025, h: 0.03 }, ojo: 0.013, cuello: [{ l: 0.05, w: 0.06, h: 0.06 }, { l: 0.04, w: 0.055, h: 0.055 }],
  toracica: { l: 0.18, w: 0.11, h: 0.11 }, lumbar: { l: 0.07, w: 0.1, h: 0.09 }, pelvis: { l: 0.05, w: 0.08, h: 0.07 }, cola: { l: 0.04, w: 0.05, h: 0.02 },
  ala: [0.24, 0.3, 0.15], cuerda: [0.13, 0.13, 0.1], primaria: 0.5, punta: "punta", abanico: [0.2, 0.75], rectriz: 0.45, formaCola: "horquilla",
  patas: [0.03, 0.04, 0.025], grosorPata: 0.015, dedos: { largo: 0.04, garra: 0.012 },
  paleta: { plumas: 0x141414, vientre: 0x1a1a1c, remeras: 0x0e0e10, rectrices: 0x0e0e10, patas: 0x2a2a2a, pico: 0x6a6a70, cabeza: 0x141414, mandibula: 0x6a6a70, parpado: 0x141414, ojo: 0x1a1210, saco: 0xd8202a },
  gestos: ["volar", "planear", "comer", "alerta", "calma"], paso: [1, supuesto("nuestro: casi no anda")], aleteo: [2, supuesto("nuestro: casi siempre planea")], amp: 0.4, planeo: { diedro: -0.05, barrido: 0.25 },
  marcha: ["planea días enteros sin batir las alas largas y angulosas; sus patas, diminutas, casi no le sirven para andar, y no se posa en el agua", real(FR)],
  come: ["toma peces y calamares de la superficie al vuelo con el pico ganchudo; persigue a otras aves hasta que sueltan su comida", real(FR)],
  medidas: [
    med("cola larga y muy ahorquillada; alas largas y angulosas", real(FR)),
    med("el macho, negro con el saco de la garganta rojo, que infla como un globo para cortejar", real(`${FR}: «inflatable red gular pouch»`)),
    med("pico largo con gancho; patas muy cortas", real(FR)),
  ],
  mas: [{ id: "saco", padre: "cuello", rol: "adorno", en: [0, -0.04, 0.03], tam: [0.06, 0.06, 0.07], color: "saco" }],
});

const GV = W("Galápagos_hawk");
const gavilan = aveS3({
  id: "gavilan", nombre: "Gavilán de Galápagos", latin: "Buteo galapagoensis", donde: "garganta y cantiles, fuera",
  largo: [0.55, real(`bioma-real.ts; ${GV}: ~55 cm`)], envergadura: [1.3, real(`bioma-real.ts; ${GV}: ~1,2–1,4 m`)],
  craneo: { l: 0.11, w: 0.11, h: 0.1 }, pico: { l: 0.07, w: 0.04, h: 0.055 }, ojo: 0.025, ojoEn: [0.95, 0.12, 0.62], cuello: [{ l: 0.06, w: 0.1, h: 0.1 }, { l: 0.05, w: 0.095, h: 0.095 }],
  toracica: { l: 0.24, w: 0.2, h: 0.19 }, lumbar: { l: 0.1, w: 0.17, h: 0.16 }, pelvis: { l: 0.06, w: 0.15, h: 0.14 }, cola: { l: 0.04, w: 0.1, h: 0.03 },
  ala: [0.22, 0.26, 0.12], cuerda: [0.28, 0.28, 0.24], primaria: 0.55, punta: "dedos", rectriz: 0.36, formaCola: "redonda", banda: { color: "banda", en: 0.6 },
  patas: [0.09, 0.13, 0.13], grosorPata: 0.03, dedos: { largo: 0.08, garra: 0.05 },
  paleta: { plumas: 0x3a2e24, vientre: 0x342a20, remeras: 0x221a14, rectrices: 0x4a4038, patas: 0xe0c030, pico: 0x1e1c1a, cabeza: 0x3a2e24, mandibula: 0x1e1c1a, parpado: 0x3a2e24, ojo: 0x8a6a30, cera: 0xe0c030, banda: 0x8a8a8a },
  pupila: true,
  gestos: ["andar", "volar", "planear", "comer", "alerta", "calma"], paso: [1.4, supuesto("nuestro")], aleteo: [2.5, supuesto("nuestro")], amp: 0.5, planeo: { diedro: 0.1, barrido: 0.05 },
  marcha: ["planea en círculos sobre las laderas o espera en una percha alta; anda por el suelo tras los saltamontes", real(GV)],
  come: ["sujeta la presa con las garras y la desgarra con el pico ganchudo", real(W("Bird_of_prey"))],
  medidas: [
    med("pardo oscuro casi negro, la cola gris con bandas finas; cera y patas amarillas", real(GV)),
    med("la hembra, mayor que el macho; alas anchas de Buteo con los «dedos» abiertos al planear", real(`${GV}; ${W("Buteo")}`)),
  ],
  mas: [{ id: "cera", padre: "pico", rol: "adorno", en: [0, 0.01, 0.008], tam: [0.042, 0.04, 0.018], color: "cera" }],
});

export const GALAPAGOS_S3: readonly Morfologia[] = [{ ...tortuga, santuario: 3 }, iguanaTerrestre, iguanaMarina, lagartija, pinzon, cucuve, piquero, fragata, gavilan];
