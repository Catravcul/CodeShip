import { LOBES, isCoast, lobeAt } from "./site";
import type { TRAINING_FLOORS, WORK_FLOORS } from "./jornada";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { Reality } from "@core/reality";

/**
 * LOS MAESTROS DEL SANTUARIO 1 (D81; Berón 2026-12-11 08:10: «se supone que necesitamos los reemplazos a los
 * insectomaestros en cada sanctuary, en el 1 la gallina es solo uno de ellos, podemos agregar un miembro de cada otra
 * especie explotada, por ejemplo la vaca o el bisonte? Investiga los animales explotados para carne, piel y experimentos
 * y se toma uno de cada para hacer de maestro de sanctuary1 con sus hechizos y capacidad para adquirir forma humana y
 * cumplir con las tareas de sanctuary1»; docs/design/maestros-s1.md).
 *
 * Uno de cada especie que más explotamos, por lo que se le quita: la carne (y los huevos, la leche), la piel (el cuero, la
 * lana, las plumas, el pelo) y los experimentos. FICCIÓN: aquí son gigantes, con inteligencia humana y la forma humana
 * por el hechizo de **Cambio de forma** (como los insectos del 3 y las criaturas del 2): de día, en forma humana y a
 * talla humana, hacen la jornada del santuario 1 como los demás integrantes (desayuno, entrenamiento, tareas en su piso,
 * comida, tiempo libre y sueño: domain/motion.ts WORKDAY); duermen en su cama de la Residencia en forma humana (T77,
 * D98); su tiempo libre, en su forma de animal y gigantes, en la costa libre de hielo junto a la lengua del glaciar (K8; hasta K6, la isla de tierra: «la isla de los maestros»). Cada uno enseña su hechizo (una opción de Rastrear,
 * Impulso o Cuidar: magia/data/hechizos.ts, D53 el mínimo de hechizos).
 *
 * El cerdo es la criatura emblema (nace en el globo, D80: domain/cerdo.ts) y no está aquí; la gallina sí (D81: «en el 1
 * la gallina es solo uno de ellos»). El bisonte no: casi no se cría (se caza); la vaca lo representa.
 */
export type Uso = "carne" | "huevos" | "leche" | "piel" | "lana" | "plumas" | "experimentos";
export type Piso = (typeof WORK_FLOORS)[number];
export type PisoEntreno = (typeof TRAINING_FLOORS)[number];

export interface MaestroS1 {
  /** Su especie en la librería de morfología (fauna/data/morfologia). */
  readonly id: string;
  /** «La vaca»; con artículo en minúscula, `el`. */
  readonly nombre: string;
  readonly el: string;
  readonly usos: readonly Uso[];
  /** Cuántos explotamos y para qué (lo real, con su fuente). */
  readonly explotacion: { readonly texto: string; readonly fuente: string; readonly reality: Reality };
  /** Cuánto vive y a qué edad la matan en una granja o en un laboratorio. */
  readonly vida: string;
  /** Lo que dirige en el santuario 1: su piso de tareas (data/jornada.ts) y por qué (ficción sobre lo real). */
  readonly trabajo: Piso;
  readonly entreno: PisoEntreno;
  readonly materia: string;
  /** El hechizo que enseña: la clave de su opción («rastrear:alarma»). */
  readonly hechizo: string;
  /** Su forma humana: la estatura (m), el color de su pelo o plumas (su piel) y el de su ropa de calle. */
  readonly humana: { readonly altura: number; readonly piel: number; readonly ropa: number; readonly pantalon: number };
}

const OWID = "Our World in Data / FAOSTAT 2022, «More than 80 billion land animals are slaughtered for meat every year», https://ourworldindata.org/data-insights/billions-of-chickens-ducks-and-pigs-are-slaughtered-for-meat-every-year";
const UE = "Comisión Europea, estadísticas de animales usados con fines científicos en la UE y Noruega, 2022 (≈ 8,4 millones de usos: ratones ≈ 50 %, ratas ≈ 8 %, conejos ≈ 4 %, cobayas ≈ 1,6 %, perros ≈ 0,2 %, monos ≈ 0,1 %), https://www.understandinganimalresearch.org.uk/news/eu-wide-animal-research-statistics-2022";
const PIEL = "Wikipedia, Fur farming (https://en.wikipedia.org/wiki/Fur_farm) y Humane World for Animals, «Facts about the fur trade» (https://www.humaneworld.org/en/issue/facts-about-fur-trade): unos 100 millones de animales al año, sobre todo visones, zorros, perros mapache y chinchillas";
const r = (texto: string, fuente: string) => ({ texto, fuente, reality: "real" as const });

export const MAESTROS_S1: readonly MaestroS1[] = [
  {
    id: "gallina", nombre: "La gallina", el: "la gallina", usos: ["carne", "huevos"],
    explotacion: r("el animal que más matamos: unos 75 000 millones de pollos al año, y 7 000 millones de gallinas ponedoras en jaulas y naves", OWID),
    vida: "vive 8–10 años; un pollo de engorde, 6 semanas; una ponedora, año y medio",
    trabajo: "hospital-veterinario", entreno: "funcional",
    materia: "cuidar: la clueca y su llamada de comida; dirige el hospital veterinario",
    hechizo: "rastrear:alarma",
    humana: { altura: 1.62, piel: 0x9a4e24, ropa: 0xf0e8d8, pantalon: 0x6a3418 },
  },
  {
    id: "vaca", nombre: "La vaca", el: "la vaca", usos: ["carne", "leche", "piel"],
    explotacion: r("unos 300 millones de vacas y terneros al año por su carne; las lecheras, preñadas cada año y separadas de su ternero; casi todo el cuero es suyo", `${OWID}; Wikipedia, Leather`),
    vida: "vive unos 20 años; una lechera, 4–6; un ternero de carne, 1,5–2",
    trabajo: "campos-huerto", entreno: "gimnasio",
    materia: "la paciencia y la amistad (su mejor amiga le baja el estrés); dirige los campos del huerto",
    hechizo: "cuidar:amiga",
    humana: { altura: 1.92, piel: 0xf4f2ec, ropa: 0x3a5a2a, pantalon: 0x3a3028 },
  },
  {
    id: "oveja", nombre: "La oveja", el: "la oveja", usos: ["carne", "lana", "piel"],
    explotacion: r("unos 600 millones de ovejas y corderos al año; la lana de las merinas, criadas para que no deje de crecer", `${OWID}; Wikipedia, Merino`),
    vida: "vive 10–12 años; un cordero, 3–6 meses",
    trabajo: "textil-huerto", entreno: "salas",
    materia: "recordar caras (reconoce 50 durante dos años); dirige el taller textil, con fibras vegetales",
    hechizo: "rastrear:caras",
    humana: { altura: 1.68, piel: 0xf2ecdc, ropa: 0x7a5a8a, pantalon: 0x3a302a },
  },
  {
    id: "cabra", nombre: "La cabra", el: "la cabra", usos: ["carne", "leche", "piel"],
    explotacion: r("unos 500 millones de cabras al año; su leche, su carne y su piel (el cuero fino)", OWID),
    vida: "vive 15–18 años; un cabrito, 2–3 meses",
    trabajo: "construccion", entreno: "combate",
    materia: "trepar y resolver (pide ayuda mirando a la persona); dirige la construcción",
    hechizo: "impulso:risco",
    humana: { altura: 1.7, piel: 0x8a5a34, ropa: 0xd88a2a, pantalon: 0x4a3a2a },
  },
  {
    id: "pato", nombre: "El pato", el: "el pato", usos: ["carne", "plumas"],
    explotacion: r("unos 3 000 millones de patos al año; el foie gras, cebándolos a la fuerza; el plumón de los edredones", `${OWID}; Wikipedia, Foie gras`),
    vida: "vive 8–12 años; uno de engorde, 7 semanas",
    trabajo: "restaurante", entreno: "funcional",
    materia: "el agua y la limpieza; dirige la cocina del restaurante (vegana, como todo el santuario)",
    hechizo: "impulso:remo",
    humana: { altura: 1.66, piel: 0xf6f4ee, ropa: 0xf0f0f0, pantalon: 0x2a3a5a },
  },
  {
    id: "pavo", nombre: "El pavo", el: "el pavo", usos: ["carne"],
    explotacion: r("unos 600 millones de pavos al año; el blanco de engorde crece tan deprisa que ya no puede volar ni aparearse", `${OWID}; Wikipedia, Broad Breasted White turkey`),
    vida: "vive unos 10 años; uno de engorde, 3–5 meses",
    trabajo: "asambleas-guardia", entreno: "gimnasio",
    materia: "vigilar y correr (40 km/h); dirige las asambleas",
    hechizo: "impulso:carrera",
    humana: { altura: 1.78, piel: 0xf2f0ea, ropa: 0x8a2a2a, pantalon: 0x2a2a2a },
  },
  {
    id: "conejo", nombre: "El conejo", el: "el conejo", usos: ["carne", "piel", "experimentos"],
    explotacion: r("de los tres a la vez: cientos de millones al año por su carne y su piel, y el de los ojos rojos en los ensayos de cosméticos y fármacos (la prueba de Draize)", `${OWID}; ${UE}; Wikipedia, Draize test`),
    vida: "vive 8–12 años; uno de carne, 10–12 semanas",
    trabajo: "cria-carne-cultivada", entreno: "salas",
    materia: "la alegría (el brinco del «binky»); dirige la cría de carne cultivada, la que no mata a nadie",
    hechizo: "impulso:brinco",
    humana: { altura: 1.6, piel: 0xf6f4f0, ropa: 0x5a8aa8, pantalon: 0x3a3a4a },
  },
  {
    id: "vison", nombre: "El visón", el: "el visón", usos: ["piel"],
    explotacion: r("el más criado por su piel: decenas de millones al año en jaulas de alambre, sin agua donde nadar (su mayor deseo)", `${PIEL}; Mason et al. 2001, Nature 410: 35`),
    vida: "vive unos 10 años; en una granja de pieles, 7 meses",
    trabajo: "mecanica-garaje", entreno: "combate",
    materia: "bucear y arreglar; dirige el taller mecánico",
    hechizo: "impulso:buceo",
    humana: { altura: 1.64, piel: 0x2e1c12, ropa: 0x4a6a7a, pantalon: 0x2a2a2a },
  },
  {
    id: "zorro-artico", nombre: "El zorro ártico", el: "el zorro ártico", usos: ["piel"],
    explotacion: r("criado por su piel blanca y azul en granjas de Finlandia, Noruega y China, millones al año", `${PIEL}; Wikipedia, Arctic fox`),
    vida: "vive 10–14 años en cautividad; en una granja de pieles, 7 meses",
    trabajo: "asambleas-guardia", entreno: "funcional",
    materia: "escuchar (oye a un lemming bajo la nieve); hace la guardia",
    hechizo: "rastrear:oido",
    humana: { altura: 1.7, piel: 0xf4f4f2, ropa: 0x3a4a6a, pantalon: 0x2a2a3a },
  },
  {
    id: "raton", nombre: "El ratón", el: "el ratón", usos: ["experimentos"],
    explotacion: r("la mitad de los animales de los laboratorios: millones al año solo en Europa, decenas de millones en el mundo", UE),
    vida: "vive 2–3 años; en un experimento, lo que dure el experimento",
    trabajo: "informatica", entreno: "salas",
    materia: "sentir con los demás (el contagio del dolor) y cantar en ultrasonidos; dirige la informática",
    hechizo: "cuidar:empatia",
    humana: { altura: 1.58, piel: 0xf4f2ee, ropa: 0x2a2a2a, pantalon: 0x4a4a5a },
  },
  {
    id: "rata", nombre: "La rata", el: "la rata", usos: ["experimentos"],
    explotacion: r("la segunda especie de los laboratorios (≈ 8 % en la UE): la Wistar blanca, desde 1906", `${UE}; Wikipedia, Laboratory rat`),
    vida: "vive 2–3 años",
    trabajo: "laboratorios", entreno: "gimnasio",
    materia: "reír y ayudar (libera a la compañera encerrada); dirige los laboratorios, donde ya nadie es el experimento",
    hechizo: "cuidar:risa",
    humana: { altura: 1.66, piel: 0xf4f2ee, ropa: 0xf4f4f4, pantalon: 0x3a4a5a },
  },
  {
    id: "cobaya", nombre: "La cobaya", el: "la cobaya", usos: ["experimentos", "carne"],
    explotacion: r("tanto que «conejillo de Indias» es «sujeto de pruebas»; y en los Andes, comida (el cuy)", `${UE}; Wikipedia, Guinea pig`),
    vida: "vive 4–8 años",
    trabajo: "hospital", entreno: "funcional",
    materia: "cuidar el cuerpo (como nosotros, necesita vitamina C de la comida); trabaja en el hospital",
    hechizo: "cuidar:vitamina",
    humana: { altura: 1.56, piel: 0xf2ece0, ropa: 0x7ab0a0, pantalon: 0x5a7a70 },
  },
  {
    id: "beagle", nombre: "El beagle", el: "el beagle", usos: ["experimentos"],
    explotacion: r("la raza de perro de los laboratorios (los ensayos de toxicidad): miles al año en Europa, decenas de miles en el mundo", `${UE}; Wikipedia, Beagle`),
    vida: "vive 12–15 años",
    trabajo: "hospital-veterinario", entreno: "combate",
    materia: "el olfato y la lealtad; trabaja en el hospital veterinario",
    hechizo: "rastrear:sabueso",
    humana: { altura: 1.74, piel: 0xb87a3a, ropa: 0xe8e0c8, pantalon: 0x1e1a16 },
  },
  {
    id: "macaco", nombre: "El macaco", el: "el macaco", usos: ["experimentos"],
    explotacion: r("el primate de los laboratorios: miles al año en Europa, decenas de miles en el mundo", `${UE}; Wikipedia, Rhesus macaque`),
    vida: "vive unos 25 años",
    trabajo: "laboratorios", entreno: "salas",
    materia: "acicalarse y calmar a otros; trabaja en los laboratorios",
    hechizo: "cuidar:acicalar",
    humana: { altura: 1.7, piel: 0x9a7a52, ropa: 0xa86a2a, pantalon: 0x4a3a2a },
  },
];

/**
 * Su tamaño gigante, en su forma de animal (ficción, como el cerdo: domain/cerdo.ts `ESCALA`): ×40
 * su largo real, sin pasar de 24 m (sus lóbulos son pequeños) ni bajar de 4 m.
 */
export const ESCALA_MAESTRO = 40;
export const GIGANTE_MAX_M = 24;
export const GIGANTE_MIN_M = 4;
export function giganteM(id: string): number {
  const L = morfologia(id)?.largo.valor ?? 1;
  return Math.max(GIGANTE_MIN_M, Math.min(GIGANTE_MAX_M, L * ESCALA_MAESTRO));
}

/**
 * Dónde pasa su tiempo libre, en su forma de animal: K8 (Berón 2026-12-16: «renos, bueyes y liebres sobre un glaciar no
 * es real»), en la costa libre de hielo a los lados de la lengua del glaciar (su tundra; hasta K8, los lóbulos de la
 * lengua; hasta K6, la isla de tierra). Sus sitios, nuestros: los de la costa con tierra alrededor para el gigante
 * mayor (`PRADO_R`: medio `GIGANTE_MAX_M` y 1 m), a `PRADO_SEP` m unos de otros (uno de cada, sin compartir: lo
 * prueba maestros.test.ts), en orden fijo. T77 (D98): duerme en su cama de la Residencia (data/jornada.ts `camaLibre`).
 */
const PRADO_R = GIGANTE_MAX_M / 2 + 1;
const PRADO_SEP = GIGANTE_MAX_M;
/** Cuántos sitios hay en la costa (≥ los maestros). */
export const NUM_PRADOS = (): number => PRADOS.length;
const PRADOS: readonly { readonly x: number; readonly z: number }[] = (() => {
  const enCosta = (x: number, z: number) => {
    const l = lobeAt(x, z);
    return !!l && isCoast(l);
  };
  const out: { x: number; z: number }[] = [];
  for (const c of LOBES.filter((l) => l.r > 0 && isCoast(l)))
    for (let dx = -c.r; dx <= c.r; dx += 3)
      for (let dz = -c.r; dz <= c.r; dz += 3) {
        const x = c.x + dx, z = c.z + dz;
        if (!enCosta(x, z) || [0, 1, 2, 3, 4, 5, 6, 7].some((k) => !enCosta(x + Math.cos((k * Math.PI) / 4) * PRADO_R, z + Math.sin((k * Math.PI) / 4) * PRADO_R))) continue;
        if (out.every((q) => Math.hypot(q.x - x, q.z - z) >= PRADO_SEP)) out.push({ x, z });
      }
  return out;
})();
export function pradoDe(i: number): { x: number; z: number; yaw: number } {
  const p = PRADOS[i % PRADOS.length]!;
  return { x: p.x, z: p.z, yaw: 0.7 + i * 0.9 };
}
