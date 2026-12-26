import type * as THREE from "three";
import { SALAS_SAB002 } from "@modules/lengai/data/sab002-salas";
import { SALAS_SAB006 } from "@modules/lengai/data/sab006-salas";
import { PUERTA_PLANO_SAB001, PUERTA_PLANO_SAB002, puertaPlanoSab006, puertasModelo } from "@modules/sabana/domain/edificios";
import { EDIFICIO_SAB002, EDIFICIO_SAB006, SALAS_INTERIORES, SALAS_INTERIOR_SAB002, SALAS_INTERIOR_SAB006, type SalaInterior } from "@modules/lengai/domain/salas-interiores";
import { CentroEntrenamiento, Convivencia, EdificioArbolArte, Escuela, MatrizFundacional, Residencias, Sab002, Sab006 } from "./centro-entrenamiento";

/**
 * THE BUILDINGS' CATALOG (Berón 2026-12-25: «nos falta un catálogo de edificios para que me sea más fácil validar los que
 * se vayan agregando»). One entry per tree-building, the one table that the catalog scene (edificios-galeria.ts) and any
 * scene placing them (the new savanna's EMPLAZAMIENTOS) read: its exterior with its levels of detail, its doors and its
 * rooms (each a scene apart, escena-interior.ts). A new building is one entry here.
 *
 * Model space: metres, +Y up, y = 0 its ground, the origin at its middle; its way in to the south (+z).
 */
export interface PuertaEdificio {
  /** Where she stands at it and where she looks (model space). */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly mira: { readonly x: number; readonly z: number };
  /** The room it opens (an id of `salas`); none: the building's own way in, from the ground. */
  readonly sala?: string;
}

export interface ExteriorEdificio {
  readonly root: THREE.Object3D;
  /** Each frame: its lanterns by the sun's height (degrees). Its levels of detail pick themselves by the camera. */
  frame?(camara: THREE.Camera, alturaSol: number): void;
  /** Resolves when the first file is on (media, lejos) and when the close detail is too. */
  readonly listo: Promise<void>;
  readonly arte: EdificioArbolArte;
}

export interface EdificioCatalogo {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  /** Width × depth × height (m), as its sheet gives it. */
  readonly medidas: string;
  /** Where it stands today (or «solo en el catálogo»). */
  readonly donde: string;
  exterior(): ExteriorEdificio;
  readonly puertas: readonly PuertaEdificio[];
  readonly salas: readonly SalaInterior[];
  /** What is new or still to check, for the one reviewing it. */
  readonly nota?: string;
}

/** The training centre wears its pictures to the others: one for all of them. */
let centro: CentroEntrenamiento | undefined;
const elCentro = (): CentroEntrenamiento => (centro ??= new CentroEntrenamiento());

/** A building's art set at the model's own origin (the savanna's site and turn undone). */
function aqui(arte: EdificioArbolArte): ExteriorEdificio {
  arte.root.position.set(0, 0, 0);
  arte.root.rotation.set(0, 0, 0);
  return { root: arte.root, arte, listo: arte.listo, frame: (_c, alturaSol) => arte.frame(alturaSol) };
}

/** A room's door on its floor (the plan's middle and floor: model x = bx, z = −by), where she arrives in it. */
const puertaSala = (s: SalaInterior, bx: number, by: number, z: number): PuertaEdificio => ({
  x: bx + s.llegada.x,
  y: z,
  z: -(by + s.llegada.y),
  mira: { x: bx, z: -by },
  sala: s.id,
});

const delEdificio = (nombre: string): readonly SalaInterior[] => SALAS_INTERIORES.filter((s) => s.edificio === nombre);


export const CATALOGO_EDIFICIOS: readonly EdificioCatalogo[] = [
  {
    id: "SAB-002",
    nombre: EDIFICIO_SAB002,
    desc: "La variación del edificio de estudio: la escuela con sus materiales rehechos (madera, piedra, corteza, musgo, tela y cristal con su relieve) y tres niveles de detalle. Sus cinco salas cerradas son escenas aparte: lo de dentro no se dibuja desde fuera, y desde dentro no se dibuja el exterior.",
    medidas: "94 × 53 × 60 m (lámina 01: 76 × 54 × 68)",
    donde: "Sabana nueva, en su claro del sector D2",
    exterior: () => aqui(new Sab002()),
    puertas: [
      { x: PUERTA_PLANO_SAB002.bx, y: 0, z: -PUERTA_PLANO_SAB002.by, mira: { x: 0, z: 0 } }, // (out from the foot of its ramp, as in the sabana)
      ...SALAS_INTERIOR_SAB002.map((s, i) => puertaSala(s, SALAS_SAB002[i]!.bx, SALAS_SAB002[i]!.by, SALAS_SAB002[i]!.z)),
    ],
    salas: SALAS_INTERIOR_SAB002,
    nota: "435 265 / 244 173 / 77 524 polígonos (cerca, media, lejos). La colisión del GLB es solo una caja: dentro se anda con el plano de la escuela.",
  },
  {
    id: "SAB-006",
    nombre: EDIFICIO_SAB006,
    desc: "El Centro de Alimentación: tres manzanos vivos con sus terrazas, los invernaderos de cúpula, la membrana y las hojas solares, la gran manzana de su emblema y la cascada que cae al lago. Sus once salas redondas son escenas aparte, cada una según su lámina: lo de dentro no se dibuja desde fuera.",
    medidas: "111 × 90 × 60 m (dossier, provisional: 108 × 108 × 85)",
    donde: "Sabana nueva, en su claro del sector G3",
    exterior: () => aqui(new Sab006()),
    puertas: [
      // the way in from the ground: the gate of the winding stair under the hall (sab006.py, caracol)
      { x: 6.6, y: 0, z: -1.7, mira: { x: 0, z: -1 } },
      // Each on its room's own deck, just outside it (not the arrival point inside the room: off the smaller decks).
      ...SALAS_INTERIOR_SAB006.map((s, i) => {
        const d = SALAS_SAB006[i]!;
        const p = puertaPlanoSab006(d);
        return { x: p.bx, y: d.z, z: -p.by, mira: { x: d.bx, z: -d.by }, sala: s.id };
      }),
    ],
    salas: SALAS_INTERIOR_SAB006,
    nota: "330 496 / 210 370 / 145 952 triángulos (cerca, media, lejos); cada sala, de 31 000 a 50 000 más la sabana de fondo. Cada sala es la de su lámina hecha más ancha (1,3 veces; el comedor, la cámara fría y el invernadero, 1,45) con los muebles a su tamaño, para que pasen tres personas juntas, y comunica con sus vecinas por puertas (luz azul; la salida, luz naranja). Medidas de la imagen, no del dossier. En la sabana nueva se anda por él con su plano de pisar (el caracol bajo el salón hasta N0 y N1, pasarelas y escaleras) y cada sala tiene su puerta en su terraza.",
  },
  {
    id: "escuela",
    nombre: "Centro de Formación Intelectual (la escuela)",
    desc: "La escuela de la sabana: tres árboles vivos con laboratorios, biblioteca y observatorio. La versión que está hoy en la sabana.",
    medidas: "76 × 54 × 48 m",
    donde: "Sabana, en su claro",
    exterior: () => aqui(new Escuela(elCentro())),
    puertas: [{ x: -1.5, y: 0, z: 46, mira: { x: 0, z: 0 } }],
    salas: [],
  },
  {
    id: "SAB-001",
    nombre: "Centro de entrenamiento físico",
    desc: "El primer edificio-árbol: plataforma, torre, yoga, gimnasio, marciales y observación. Todo se recorre andando, al aire libre: no tiene salas aparte.",
    medidas: "72 × 65 × 48 m",
    donde: "Sabana nueva, en su claro del sector C7",
    exterior: () => aqui(elCentro()),
    puertas: [{ x: PUERTA_PLANO_SAB001.bx, y: 0, z: -PUERTA_PLANO_SAB001.by, mira: { x: 0, z: 0 } }],
    salas: [],
  },
  {
    id: "SAB-003",
    nombre: "Matriz Fundacional",
    desc: "El núcleo del santuario, con sus nueve salas de cristal.",
    medidas: "260 × 200 × 180 m",
    donde: "Sabana nueva, en su claro del sector B2 (sobre la gran meseta); y en la sabana de Lengai",
    exterior: () => aqui(new MatrizFundacional(elCentro())),
    // Its way in on the ground and its rooms' doors on their decks, as the new savanna has them (sabana/domain/edificios.ts).
    puertas: puertasModelo("SAB-003"),
    salas: delEdificio("Matriz Fundacional"),
  },
  {
    id: "SAB-004",
    nombre: "Residencias Comunitarias",
    desc: "Las viviendas de los humanos: dieciocho cápsulas, comedor, cocina, salón, baño, crianza e invernaderos.",
    medidas: "110 × 57 × 52 m",
    donde: "Sabana nueva, en su claro del sector B4; y en la sabana de Lengai",
    exterior: () => aqui(new Residencias(elCentro())),
    puertas: puertasModelo("SAB-004"),
    salas: delEdificio("Residencias Comunitarias"),
  },
  {
    id: "SAB-005",
    nombre: "Centro de Convivencia",
    desc: "Talleres, teatro, juegos, lectura, comedor, cocina y jardines; sus quince salas, aparte.",
    medidas: "85 × 50 × 45 m",
    donde: "Sabana nueva, en su claro del sector F7; y en la sabana de Lengai",
    exterior: () => aqui(new Convivencia(elCentro())),
    puertas: puertasModelo("SAB-005"),
    salas: delEdificio("Centro de Convivencia"),
  },
];
