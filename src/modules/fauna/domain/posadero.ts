/**
 * DÓNDE REPOSA CADA ESPECIE Y CÓMO SE POSA EN UNA SUPERFICIE VERTICAL (T38; Berón 2026-12-09, D20: «la abeja colosal se
 * debería parar sobre el tronco de estos árboles, era muy raro verla en tierra firme, parece un fallo de
 * comportamiento»). Puro: los santuarios dicen dónde está la superficie (el tronco de un árbol, la pared de una celda de
 * cera, una roca) y esto da el punto y la postura con que el animal se agarra a ella.
 *
 * Real: una abeja melífera no reposa en el suelo. Vive sobre el panal, que es vertical (láminas de cera paralelas que
 * cuelgan del techo de la cavidad; *Apis cerana* anida en huecos de árboles y rocas: Oldroyd y Wongsiri 2006), baila en
 * él orientándose con la vertical (von Frisch 1967) y duerme en él colgando a lo largo de la vertical (Klein et al.
 * 2014, PLoS ONE 9: e102316; Kaiser 1988); fuera del nido, el enjambre se cuelga de una rama o un tronco mientras las
 * exploradoras buscan casa (Seeley 2010, *Honeybee Democracy*).
 *
 * Ejes como la librería de morfología y three.js: +z la cabeza, +y el dorso; la postura es un Euler «YXZ» (rumbo, luego
 * cabeceo).
 */

export type Superficie = "vertical" | "suelo" | "agua" | "aire";
export interface FuenteReposo {
  readonly etiqueta: "real" | "supuesto";
  readonly texto: string;
}

/** Dónde reposa una especie (la superficie y hacia dónde la cabeza) y su fuente. */
export interface Reposo {
  readonly especie: string;
  readonly superficie: Superficie;
  readonly cabeza: "arriba" | "abajo" | "cualquiera" | "horizontal";
  readonly fuente: FuenteReposo;
}

/**
 * Las especies que no reposan en el suelo (lo demás reposa donde lo dicen sus conductas de la galería). Las que se
 * dibujan grandes en las escenas y podrían quedar «en tierra firme» por error.
 */
export const REPOSO: readonly Reposo[] = [
  {
    especie: "abeja",
    superficie: "vertical",
    cabeza: "arriba",
    fuente: {
      etiqueta: "real",
      texto:
        "Klein et al. 2014, PLoS ONE 9: e102316 (la obrera que duerme fuera de una celda «cuelga en la dirección de la gravedad», sobre el panal); von Frisch 1967 (el panal es vertical y la danza se orienta con la vertical); Seeley 2010, Honeybee Democracy (el enjambre se cuelga de una rama o un tronco)",
    },
  },
  {
    especie: "mosca",
    superficie: "vertical",
    cabeza: "cualquiera",
    fuente: {
      etiqueta: "real",
      texto: "Keiding 1986, The house-fly: biology and control (OMS, WHO/VBC/86.937): de noche reposa en techos, paredes, postes, cables y vegetación, sobre todo por encima del suelo",
    },
  },
];
export const reposoDe = (especie: string): Reposo | undefined => REPOSO.find((r) => r.especie === especie);

/** Un posadero en una superficie vertical: el punto de la superficie (m) y su normal horizontal hacia fuera. */
export interface PosaderoVertical {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly nx: number;
  readonly nz: number;
  /** Qué superficie es (el tronco de un árbol, la pared de un panal o de una celda, una roca, el flanco de una nube: D64; la esfera de la abeja: D120). */
  readonly superficie: "tronco" | "panal" | "roca" | "nube" | "esfera";
}

/**
 * En el tronco de un árbol: el punto de su corteza a la altura `y`, en el lado que mira hacia `hacia` (el centro de la
 * nave, quien mira). `ancho(y)` es el ancho del tronco a esa altura (su corteza a la mitad del eje).
 */
export function posaderoEnTronco(t: { readonly x: number; readonly z: number; ancho(y: number): number }, y: number, hacia: { readonly x: number; readonly z: number }): PosaderoVertical {
  const dx = hacia.x - t.x;
  const dz = hacia.z - t.z;
  const d = Math.hypot(dx, dz) || 1;
  const nx = dx / d;
  const nz = dz / d;
  const r = t.ancho(y) / 2;
  return { x: t.x + nx * r, y, z: t.z + nz * r, nx, nz, superficie: "tronco" };
}

/**
 * En la pared de un prisma recto de `lados` caras (una celda de cera hexagonal), a la altura `y`, en la cara más cercana
 * al rumbo `ang` (rad, desde +x hacia +z; `giro`, el rumbo de su primera cara): en el centro de esa cara, con su normal.
 */
export function posaderoEnPrisma(p: { readonly x: number; readonly z: number; readonly apotema: number; readonly lados: number; readonly giro?: number }, y: number, ang: number): PosaderoVertical {
  const paso = (2 * Math.PI) / p.lados;
  const g = p.giro ?? 0;
  const cara = g + Math.round((ang - g) / paso) * paso;
  const nx = Math.cos(cara);
  const nz = Math.sin(cara);
  return { x: p.x + nx * p.apotema, y, z: p.z + nz * p.apotema, nx, nz, superficie: "panal" };
}

/** Dónde va la raíz de la figura (sus patas) y su postura (Euler «YXZ»): agarrada a la superficie, la cabeza arriba. */
export interface PoseEnPosadero {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly pitch: number;
}

/**
 * La postura sobre un posadero vertical: de cara a la superficie (el rumbo hacia ella), girada −90° de cabeceo (la
 * cabeza arriba, el dorso hacia fuera, las patas contra la superficie), y `separa` m fuera de ella (lo que sobresalen
 * sus patas, para que no se hundan en la corteza).
 */
export function poseEnPosadero(p: PosaderoVertical, separa = 0): PoseEnPosadero {
  return { x: p.x + p.nx * separa, y: p.y, z: p.z + p.nz * separa, yaw: Math.atan2(-p.nx, -p.nz), pitch: -Math.PI / 2 };
}
