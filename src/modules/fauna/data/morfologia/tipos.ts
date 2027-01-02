/**
 * LA LIBRERÍA DE MORFOLOGÍA (Berón 2026-12-07: «deberíamos tener una librería realista de la morfología de cada especie
 * para recrear sus huesos… los animales de sanctuary1 son creados con bloques para realizar movimientos naturales y
 * expresar emociones»; docs/design/morfologia.md). Cada especie es un ESQUELETO de bloques articulados: cada hueso (o
 * segmento, en los insectos) cuelga de su articulación, en el marco de su padre, con su bloque alrededor y su rango de
 * movimiento. Las medidas van en fracciones del largo del cuerpo L (sin antenas, patas ni cola); el dibujo multiplica
 * por el largo real (`largo`). Como en Cold Sanctuary (`InsectMorphology.cs`, `CubeCreature.cs`, `CubeFace.cs`).
 *
 * Ejes como en `fauna/domain/animal-body.ts`: x hacia la derecha del animal, y arriba, z hacia delante. Los giros son
 * ángulos de Euler en radianes, en el orden XYZ de three.js (primero z, luego y, luego x sobre el vector).
 */

/** Real: medido y citado. Supuesto: anatomía general o nuestro, a afinar (fase 2, con Blender). */
export type Etiqueta = "real" | "supuesto";

export interface Fuente {
  readonly etiqueta: Etiqueta;
  readonly texto: string;
}

export const real = (texto: string): Fuente => ({ etiqueta: "real", texto });
export const supuesto = (texto: string): Fuente => ({ etiqueta: "supuesto", texto });

/** Un dato con su fuente. */
export interface Dato<T> {
  readonly valor: T;
  readonly fuente: Fuente;
}
export const dato = <T>(valor: T, fuente: Fuente): Dato<T> => ({ valor, fuente });

export type V3 = readonly [number, number, number];

/** El cuerpo de la especie: decide qué huesos tiene y cómo se mueve. */
/** «insecto-humano»: un insecto erguido sobre su último par de patas, con las otras como brazos (`insecto-humano.ts`). */
/** «cefalopodo»: un pulpo, sin huesos: manto, cabeza y ocho brazos de segmentos blandos (`pulpo.ts`). */
/** «insecto-fase»: la larva, la pupa o la ninfa de un insecto de la nave (`insecto-fases.ts`); su adulto, en `fase.de`. */
/** «serpiente»: la anaconda del santuario 1 (`anaconda.ts`, T27): cabeza y una columna de vértebras en cadena, sin patas. */
/**
 * «segmentado»: los del santuario 2 sin huesos de vertebrado (T64, `santuario2.ts`): un cuerpo en cadena de segmentos
 * (la columna de la hydra, el tronco del tardígrado, de la hallucigenia y del isópodo, el del rape) con sus apéndices
 * en cadena (patas lobópodas o de crustáceo, tentáculos, aletas) y sus adornos (espinas, garras, la esca). Gestos:
 * `gestos-s2.ts`.
 */
export type Plan = "insecto" | "cetaceo" | "pinnipedo" | "cuadrupedo" | "ave" | "insecto-humano" | "cefalopodo" | "insecto-fase" | "serpiente" | "segmentado";

/**
 * Qué es cada hueso (los gestos mueven por papel, y las pruebas cuentan las piezas). Insectos: los segmentos del eje,
 * las piezas de la cabeza y los cinco de cada pata. Vertebrados: los huesos (o grupos de huesos) con su nombre real.
 */
export type Rol =
  // Insectos
  | "cabeza" | "protorax" | "mesotorax" | "metatorax" | "abdomen" | "pronoto"
  | "ojo-compuesto" | "ocelo" | "antena" | "mandibula-insecto" | "labro" | "palpo" | "proboscide"
  | "coxa" | "trocanter" | "femur" | "tibia" | "tarso"
  // Insecto-humanos: los dedos de las manos (el tarso de los brazos es la «mano»; el de las piernas, el «pie»)
  | "dedo"
  | "ala-anterior" | "ala-posterior" | "elitro" | "halterio" | "cerco" | "aguijon" | "barba"
  // Vertebrados
  | "craneo" | "mandibula" | "cuello" | "columna" | "cola"
  | "escapula" | "humero" | "radio-cubito" | "mano"
  | "pelvis" | "femur-v" | "tibia-v" | "pie"
  | "aleta-dorsal" | "aleta-caudal" | "pico"
  // Cara de los vertebrados (cara de cubos, CubeFace.cs)
  | "ojo" | "pupila" | "parpado" | "oreja" | "nariz" | "lengua"
  // Cefalópodos (pulpo.ts): el pico (lo único duro) va con «pico»; los ojos, con «ojo» y «pupila»
  | "manto" | "sifon" | "brazo" | "ventosa" | "membrana"
  // T19b (santuario3-*.ts): cuernos por tramos, plumas de vuelo y de la cola una a una, el patagio de la ardilla voladora
  | "cuerno" | "pluma" | "patagio"
  // Lo que es solo aspecto (bandas, manchas, pliegues): sigue a su padre, sin articulación propia.
  // Lo propio de algunos vertebrados (T19a): cuernos y cornamentas, colmillos, pezuñas
  | "cuerno" | "colmillo" | "pezuna"
  // T64, los del santuario 2 (santuario2.ts): segmentos del tronco, tentáculos, espinas, garras, la esca del rape
  | "segmento" | "tentaculo" | "espina" | "garra" | "esca"
  // Larvas, pupas y ninfas (insecto-fases.ts): falsas patas de las orugas, la máscara de la ninfa de libélula, el
  // osmeterio de la oruga del Apolo, el capullo de seda
  | "falsa-pata" | "mascara" | "osmeterio" | "capullo"
  // T104 (D135): las alas de membrana del dragón (brazo y antebrazo, los dedos largos que tienden el patagio)
  | "ala-brazo" | "ala-dedo"
  | "adorno";

export interface Hueso {
  /** Único en la especie: «pata-1-izq-tibia», «craneo», «abdomen-3». */
  readonly id: string;
  readonly padre: string | null;
  readonly rol: Rol;
  /** −1 izquierda, 1 derecha, 0 en el eje. */
  readonly lado: -1 | 0 | 1;
  /** Par de patas (0 delantero) o segmento del abdomen o de la columna, si lo tiene. */
  readonly indice?: number;
  /** La articulación, en el marco del padre (o del suelo, la raíz), en L. */
  readonly en: V3;
  /** El giro de reposo (rad). */
  readonly reposo: V3;
  /** El bloque: su centro desde la articulación y su tamaño, en el marco del hueso, en L. */
  readonly centro: V3;
  readonly tam: V3;
  /** Clave de la paleta de la especie. */
  readonly color: string;
  /** Lo que puede girar desde el reposo (rad): mínimo y máximo por eje. Sin rango, el gesto no lo mueve. */
  readonly rango?: readonly [V3, V3];
  /** Ala que se pliega bajo los élitros: su ancho en reposo (fracción); al volar se despliega entera. */
  readonly plegado?: number;
  /** Bloque translúcido (alas membranosas). */
  readonly translucido?: boolean;
  /** Cuerpo blando (el pulpo): el bloque es un elipsoide inscrito en su caja. */
  readonly blando?: boolean;
}

export type GestoId = "andar" | "volar" | "nadar" | "comer" | "alerta" | "calma"
  // T19b (gestos-mas.ts): galope o brincos, planear con las alas quietas, cernerse en el sitio, trepar por la roca
  | "correr" | "planear" | "cernirse" | "trepar";

export const GESTO_NOMBRE: Readonly<Record<GestoId, string>> = {
  andar: "Andar",
  volar: "Volar",
  nadar: "Nadar",
  comer: "Comer",
  alerta: "Alerta",
  calma: "Calma",
  correr: "Correr",
  planear: "Planear",
  cernirse: "Cernirse",
  trepar: "Trepar",
};

/** Cómo se mueve la especie, con sus ritmos reales (lo que se anima se ralentiza para el ojo: `gestos.ts`). */
export interface Movimiento {
  readonly gestos: readonly GestoId[];
  /** Pasos por segundo al andar (a su tamaño real) o golpes de cola al nadar. */
  readonly pasoHz?: Dato<number>;
  /** Aleteos por segundo. */
  readonly aleteoHz?: Dato<number>;
  /** Amplitud del aleteo (rad, de arriba abajo). */
  readonly aleteoAmp?: Dato<number>;
  /** Desfase de las alas traseras respecto a las delanteras (rad; las libélulas las mueven por separado). */
  readonly desfaseAlas?: number;
  /** Cómo anda: trípode alterno (insectos), paso lateral (cuadrúpedos), galope de foca sobre el hielo… */
  readonly marcha: Dato<string>;
  /** Cómo come (lo que mueve el gesto «comer»). */
  readonly come: Dato<string>;
  /** T19b: cómo corre: galope (patas a destiempo) o brincos (las traseras juntas, como la pika y la marmota). */
  readonly carrera?: "galope" | "brinco";
  /** T19b: en alerta se yergue sobre las patas traseras (la marmota vigila así). */
  readonly erguido?: boolean;
  /** T19b: al acecho salta sobre la presa cada pocos segundos (el zorro sobre los ratones que oye). */
  readonly saltaAlAcecho?: boolean;
  /** T19b: las alas al planear: diedro (rad, las puntas arriba, como el águila) y barrido de la mano atrás (el vencejo, en hoz). */
  readonly planeo?: { readonly diedro: number; readonly barrido: number };
  /**
   * Cómo hace sus gestos, si no es lo de su plan (T19a): «salto» (la liebre: las traseras juntas), «bamboleo» (los
   * pingüinos erguidos), «cuatro-aletas» (la morsa gira las traseras bajo el cuerpo); en alerta, «erguirse» (la liebre
   * sobre las traseras), «cornear» (el buey almizclero baja los cuernos), «colmillos» (la morsa alza la cabeza).
   */
  readonly estilo?: { readonly andar?: "salto" | "bamboleo" | "cuatro-aletas"; readonly alerta?: "erguirse" | "cornear" | "colmillos" };
}

/** La fase de un insecto antes de adulto (insecto-fases.ts). */
export interface Fase {
  /** El id del adulto (insectos-nave.ts). */
  readonly de: string;
  readonly etapa: "larva" | "pupa" | "ninfa";
  /** Metamorfosis completa (huevo, larva, pupa, adulto) o incompleta (huevo, ninfas, adulto). */
  readonly desarrollo: "completo" | "incompleto";
  /** El tipo de larva (ápoda, eruciforme, escarabeiforme, campodeiforme) o de pupa (exarata, obtecta, coartada). */
  readonly tipo: string;
}

/** Una medida de la especie con su fuente (la ficha de la galería y el documento). */
export interface Medida {
  readonly que: string;
  readonly fuente: Fuente;
}

export interface Morfologia {
  /** El id de la especie en su santuario (bioma.ts del 3, catálogo de modelos del 1). */
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  /** El 4, el subterráneo: el oasis (oasis.ts). */
  readonly santuario: 1 | 2 | 3 | 4;
  /** Dónde vive en el santuario («nave», «fuera», «mar»…). */
  readonly donde: string;
  /** Sin boca (ficción: el kraken, D164): «comer» no mueve boca alguna. */
  readonly sinBoca?: true;
  readonly plan: Plan;
  /** Largo del cuerpo (m): L. */
  readonly largo: Dato<number>;
  readonly esqueleto: readonly Hueso[];
  readonly paleta: Readonly<Record<string, number>>;
  readonly movimiento: Movimiento;
  /** Las proporciones y piezas, cada una con su fuente. */
  readonly medidas: readonly Medida[];
  /** Solo las larvas, pupas y ninfas (plan «insecto-fase»). */
  readonly fase?: Fase;
  /**
   * D149 (T114): de qué está hecho al dibujarse, si no de bloques. «nube-electrica»: de bocanadas de nube que siguen
   * sus huesos, con ojos que brillan, rayos por dentro y bigotes de luz (el dragón; adapters/three/cuerpo-nube.ts).
   */
  readonly aspecto?: "nube-electrica";
}

/** El lado como sufijo de un id. */
export const LADO = (s: -1 | 1): string => (s < 0 ? "izq" : "der");
