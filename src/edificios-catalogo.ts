import * as THREE from "three";
import { WORLD_SCALE } from "@core/scale";
import { ESCALA_MOLINO, MOLINO, buildMolinos, especsReino, recorteReino } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { PLACA } from "@modules/casa-santuario/data/casa";
import { alturaPlanta } from "@modules/casa-santuario/domain/casa";
import { MEDIDAS_GRANJA } from "@modules/casa-santuario/domain/granja-ecologica";
import { nombreEscenario } from "@modules/levels/data/escenarios";
import { EDIFICIOS, edificio } from "@modules/macrocosmos/data/ejercito";
import { SANTUARIOS_GUERRA, TIERRAS_ANTERIORES, colosalesDe, edificioDe, flotaDe, santuarioGuerra, sobreNube, type SantuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { COLOSALES as COLOSALES_OASIS, EDIFICIOS as EDIFICIOS_OASIS } from "@modules/oasis/data/oasis";
import { ARBOLES_POLO, SUBE_M, armarArboles } from "@modules/polo/data/arboles-polo";
import { COLOSAL_POLAR, SITIOS_POLARES } from "@modules/polo/data/polares";
import type { SalaInterior } from "@modules/lengai/domain/salas-interiores";
import { buildTowers } from "@modules/sanctuary-one/data/layout";
import { construir } from "./adapters/three/casa-santuario-arte";
import { CATALOGO_EDIFICIOS, type PuertaEdificio } from "./adapters/three/catalogo-edificios";
import type { EdificioArbolArte } from "./adapters/three/centro-entrenamiento";
import { MODELO_GRANJA_ECOLOGICA } from "./adapters/three/granja-ecologica";
import { aparte, cristalPuesto, edificioPuesto, encaja, ligero, materialGuerra, materialVidrio, nubeSuelo, pozaHielo, tallaEdificio, urlLigero } from "./adapters/three/guerra-modelos";
import { PisosCristalVista } from "./adapters/three/pisos-cristal";
import { AZUL_BANDERA, luzPolar, materialPolar, modeloPolar, urlPolar, veloPolar, vidrioPolar } from "./adapters/three/polar-modelos";
import { buildS1Scene } from "./adapters/three/s1-models";
import { buildMolinosVista } from "./adapters/three/s3-molinos";

/**
 * EVERY SANCTUARY'S BUILDINGS, for their catalogue (Berón 2026-12-30: «he entrado en el catálogo de edificios y parece que no
 * se ha agregado ninguno […] y falta filtro de santuario»): each once, in its sanctuary, with how it looks in the open world
 * and in the wars as views one picks. Nobody is listed by hand who is already in the game's data: the Sabana's come from their
 * table (adapters/three/catalogo-edificios.ts), the pole's trees, the polar six, the kingdom's molinos and the oasis's from
 * their scene's data, and the wars' from `SANTUARIOS_GUERRA` × `EDIFICIOS`, so a new one enters by itself
 * (edificios-catalogo.test.ts checks that none is missing). Shown by src/edificios-galeria.ts (`?edificios`).
 */
export interface Puesto {
  readonly root: THREE.Object3D;
  /** The files it waits for (descarga.ts), and whether it is all on. */
  readonly archivos: readonly string[];
  readonly cargada: boolean;
  /** It could not be put on, though its files may have come. */
  readonly fallo?: boolean;
  /** Settles when it is on, or when it could not be. */
  readonly listo: Promise<void>;
  /** The Sabana's: its levels of detail and its lanterns. */
  readonly arte?: EdificioArbolArte;
  /** Each frame, `dt` s: what moves in it. */
  mueve?(dt: number): void;
  /** Off the stage before it came: what is not made yet is not made. */
  deja?(): void;
}

export type VistaId = "mundo" | "guerra";
export const NOMBRE_VISTA: Readonly<Record<VistaId, string>> = { mundo: "Mundo abierto", guerra: "Guerra" };
export interface VistaEdificio {
  readonly id: VistaId;
  readonly desc: string;
  readonly donde: string;
  /** Width × depth × height; none, what its model measures once it is on. */
  readonly medidas?: string;
  readonly nota?: string;
  readonly puertas: readonly PuertaEdificio[];
  crea(): Puesto;
}

export interface FichaEdificio {
  readonly id: string;
  readonly nombre: string;
  readonly santuario: string;
  readonly clase: "Edificio" | "Comandante colosal";
  readonly salas: readonly SalaInterior[];
  /** One or two: the open world's first. */
  readonly vistas: readonly VistaEdificio[];
}

/** The filter: a sanctuary's buildings, and the ground and sky they are seen on. */
export interface SantuarioCatalogo {
  readonly id: string;
  readonly nombre: string;
  readonly suelo: number;
  readonly cielo: number;
}
export const SANTUARIOS_CATALOGO: readonly SantuarioCatalogo[] = [
  { id: "sabana", nombre: "Sabana", suelo: 0xb49a5a, cielo: 0x9cc4e4 },
  // (its two open worlds, the pole of the dragon and the Terreno Polar, are the same sanctuary)
  { id: "polo-dragon", nombre: "Polo", suelo: 0x2f6f8c, cielo: 0xbfd6e4 },
  { id: "reino", nombre: "Nubes", suelo: 0x8fa6bd, cielo: 0x8fb8e4 },
  { id: "fondo", nombre: "Fondo marino", suelo: 0x6f7f80, cielo: 0x2c6480 },
  { id: "oasis", nombre: "Oasis", suelo: 0x6e5a6c, cielo: 0x4a3f66 },
  { id: "earth-medium", nombre: "Earth medio", suelo: 0x6f9440, cielo: 0xa8c8d8 },
  { id: "ring", nombre: "Casa Santuario", suelo: 0x8a9a78, cielo: 0xbfd8ea },
];
export const santuarioCatalogo = (id: string): SantuarioCatalogo => SANTUARIOS_CATALOGO.find((s) => s.id === id)!;

// ── How each kind is put on the stage ──

/** One whose files come later: `monta` hangs it from the root. */
function alLlegar(archivos: readonly string[], monta: (root: THREE.Group) => Promise<void>): Puesto {
  const root = new THREE.Group();
  let cargada = false;
  let fallo = false;
  const listo = monta(root).then(
    () => void (cargada = true),
    (err: unknown) => {
      fallo = true;
      console.warn("catálogo de edificios:", archivos.join(), err);
    },
  );
  return {
    root,
    archivos,
    listo,
    get cargada() {
      return cargada;
    },
    get fallo() {
      return fallo;
    },
  };
}
const hecho = (root: THREE.Object3D): Puesto => ({ root, archivos: [], cargada: true, listo: Promise.resolve() });

const malla = (g: THREE.BufferGeometry, m: THREE.Material, orden = 0): THREE.Mesh => {
  const x = new THREE.Mesh(g, m);
  x.renderOrder = orden;
  return x;
};
const tela = (): THREE.Material => {
  const m = materialGuerra();
  m.color.set(AZUL_BANDERA);
  return m;
};

/** A light model with its banners, its glass, its small Commanders and the crag it grips, `talla` (m) or `escala` times as it comes. */
function conLigero(modelo: string, t: { readonly talla: { readonly ancho: number; readonly alto: number } } | { readonly escala: number }, base?: THREE.Object3D): Puesto {
  return alLlegar([urlLigero(modelo)], async (root) => {
    const [g, lienzo, vidrio, roca, mini] = await Promise.all([ligero(modelo), aparte(modelo, "tela"), aparte(modelo, "vidrio"), aparte(modelo, "roca"), aparte(modelo, "mini")]);
    const de = (x: THREE.BufferGeometry): THREE.BufferGeometry => ("talla" in t ? encaja(x, t.talla, true, g) : x.clone().scale(t.escala, t.escala, t.escala));
    root.add(malla(de(g), materialGuerra()));
    if (lienzo) root.add(malla(de(lienzo), tela()));
    for (const x of [roca, mini]) if (x) root.add(malla(de(x), materialGuerra()));
    if (vidrio) root.add(malla(de(vidrio), materialVidrio(), 3));
    if (base) root.add(base);
  });
}

/** The name of that base: it does not count in the building's measures. */
export const BASE_GUERRA = "base-guerra";
/** What a war building stands on in its own land: its bank of cloud, or its pool in the ice. */
function baseGuerra(s: SantuarioGuerra, tipo: string, ancho: number): THREE.Object3D | undefined {
  const r = ancho / 2;
  if (s.flotaM) {
    if (!sobreNube(s, tipo)) return undefined;
    const n = malla(nubeSuelo(), materialGuerra());
    n.name = BASE_GUERRA;
    n.scale.set(r * 1.08, s.flotaM * 0.6, r * 1.08);
    return n;
  }
  if (!s.enMar || edificio(tipo)?.nucleo) return undefined;
  const p = malla(pozaHielo(), materialGuerra());
  p.name = BASE_GUERRA;
  p.scale.setScalar(r * 1.04);
  p.position.y = 0.05;
  return p;
}

function guerra(s: SantuarioGuerra, tipo: string): VistaEdificio {
  const e = edificioDe(tipo, s.escenario)!;
  const modelo = s.modelos[tipo];
  return {
    id: "guerra",
    desc: `${e.da}.`,
    donde: `Las guerras, como ${e.nombre} de «${s.nombre}»`,
    nota: modelo ? `Su modelo: public/modelos/guerra/${modelo}.glb.gz. Las telas llevan el color de su bando; aquí, azul.` : "Aún no tiene lámina: está dibujado por código, provisional.",
    puertas: [],
    crea: () => {
      const talla = tallaEdificio(tipo, s.escenario);
      const base = baseGuerra(s, tipo, talla.ancho);
      const sube = (p: Puesto): Puesto => {
        // One of the kingdom's floats over the ground, on its cloud or its gas mini.
        p.root.position.y = flotaDe(s, tipo);
        return p;
      };
      if (modelo) return sube(conLigero(modelo, { talla }, base));
      const root = new THREE.Group();
      root.add(malla(edificioPuesto(tipo, s.escenario), materialGuerra()));
      const cristal = cristalPuesto(tipo, s.escenario);
      if (cristal) root.add(malla(cristal, materialVidrio(), 3));
      if (base) root.add(base);
      return sube(hecho(root));
    },
  };
}

/** One of the polar buildings of the Terreno Polar, or its colossal (whose light is drawn unlit). */
function polar(modelo: string, colosal: boolean): Puesto {
  return alLlegar([urlPolar(modelo)], async (root) => {
    const m = await modeloPolar(modelo);
    root.add(malla(m.cuerpo, colosal ? luzPolar() : materialPolar()));
    if (m.dentro) root.add(malla(m.dentro, materialPolar()));
    if (m.tela) {
      const t = materialPolar();
      if (!colosal) t.color.set(AZUL_BANDERA);
      root.add(malla(m.tela, t));
    }
    if (m.vidrio) root.add(malla(m.vidrio, colosal ? veloPolar() : vidrioPolar(), 3));
  });
}

/** One built by code that takes a while: the indicator is painted first, then it is made (its address, "": not a file). */
type Mueve = ((dt: number) => void) | undefined;
function construido(haz: (root: THREE.Group) => Mueve | Promise<Mueve>, archivos: readonly string[] = [""]): Puesto {
  let mueve: Mueve;
  let fuera = false;
  const p = alLlegar(archivos, async (root) => {
    await new Promise((ok) => setTimeout(ok, 60));
    if (!fuera) mueve = await haz(root);
  });
  // (not a copy: `cargada` and `fallo` are read as they go)
  return Object.assign(p, { mueve: (dt: number) => mueve?.(dt), deja: () => void (fuera = true) });
}

const arbolPolo = (id: string): Puesto => construido((root) => {
  const A = armarArboles([{ ...ARBOLES_POLO.find((t) => t.id === id)!, x: 0, z: 0 }]);
  const g = buildS1Scene(A.TL, { globe: false, merge: true }).root;
  for (const n of ["mar", "mar-desde-abajo"]) g.getObjectByName(n)?.removeFromParent();
  g.position.y = SUBE_M;
  root.add(g, new PisosCristalVista(A.cuartos).root);
  return undefined;
});

/** A molino-árbol of the kingdom: its top, from where the kingdom ends (its trunk goes on down to the sea). */
const molino = (id: string): Puesto => construido((root) => {
  const spec = especsReino().find((t) => t.id === id)!;
  const M = buildMolinos("reino", WORLD_SCALE);
  const torres = recorteReino(buildTowers([spec], WORLD_SCALE, undefined, { carpets: false, placer: { noBranches: true } }), ESCALA_MOLINO.corteReino);
  const v = buildMolinosVista({ ...M, torres, mecanismos: M.mecanismos.filter((m) => m.id === id) });
  v.root.position.set(-spec.x, -ESCALA_MOLINO.corteReino, -spec.z);
  root.add(v.root);
  return (dt) => v.update(dt);
});

// ── Who is who ──

type Abierto = Omit<FichaEdificio, "vistas"> & { readonly vista: VistaEdificio; /** The war's building that is this one (`EDIFICIOS` id). */ readonly enGuerra?: string };

const SABANA: readonly Abierto[] = CATALOGO_EDIFICIOS.map((e) => {
  const enGuerra = EDIFICIOS.find((q) => q.sab === e.id)?.id;
  return {
    id: e.id,
    nombre: e.nombre,
    santuario: "sabana",
    clase: "Edificio",
    salas: e.salas,
    vista: {
      id: "mundo",
      desc: e.desc,
      medidas: e.medidas,
      donde: e.donde,
      puertas: e.puertas,
      ...(e.nota ? { nota: e.nota } : {}),
      crea: () => {
        const x = e.exterior();
        return {
          root: x.root,
          arte: x.arte,
          listo: x.arte.primera,
          get archivos() {
            return x.arte.archivos;
          },
          get cargada() {
            return x.arte.cargada;
          },
        };
      },
    },
    ...(enGuerra ? { enGuerra } : {}),
  };
});

/** The plates of earth/ice that both the Terreno Polar and the war of the pole follow. */
const POLAR_EN_GUERRA: Readonly<Record<string, string>> = { maestro: "principal", residencias: "residencias", entrenamiento: "gimnasio", ciencias: "biblioteca", cultivo: "campos", convivencia: "convivencia" };
const POLARES: readonly Abierto[] = SITIOS_POLARES.map((s) => ({
  id: s.modelo,
  nombre: s.nombre,
  santuario: "polo-dragon",
  clase: "Edificio",
  salas: [],
  vista: { id: "mundo", desc: "Torre que flota alrededor de su tronco de mar, de las láminas de la carpeta de hielo, amueblada por dentro.", donde: `${nombreEscenario("terreno-polar")}: ${s.porque}`, puertas: [], crea: () => polar(s.modelo, false) },
  enGuerra: POLAR_EN_GUERRA[s.id]!,
}));
const SOLAR: Abierto = {
  id: COLOSAL_POLAR.modelo,
  nombre: COLOSAL_POLAR.nombre,
  santuario: "polo-dragon",
  clase: "Comandante colosal",
  salas: [],
  vista: { id: "mundo", desc: "El sol del santuario de hielo, sobre su témpano de nieve, que se camina.", donde: nombreEscenario("terreno-polar"), puertas: [], crea: () => polar(COLOSAL_POLAR.modelo, true) },
  enGuerra: "comandante",
};
const pisos = (t: { readonly floors: readonly { readonly name: string }[]; readonly cima?: { readonly name: string } }): string => [...t.floors.map((f) => f.name), t.cima?.name].filter(Boolean).join(", ");
const ARBOLES: readonly Abierto[] = ARBOLES_POLO.map((t) => ({
  id: `arbol-${t.id}`,
  nombre: `Edificio-árbol: ${t.building}`,
  santuario: "polo-dragon",
  clase: "Edificio",
  salas: [],
  vista: { id: "mundo", desc: `Edificio-árbol con su tronco de agua y sus pisos cerrados en cristal: ${pisos(t)}.`, donde: nombreEscenario("polo-dragon"), puertas: [], crea: () => arbolPolo(t.id) },
}));
const MOLINOS: readonly Abierto[] = especsReino().map((t) => ({
  id: `molino-${t.id}`,
  nombre: t.id.startsWith("molino") ? t.building : `Molino-árbol: ${t.building}`,
  santuario: "reino",
  clase: "Edificio",
  salas: [],
  vista: {
    id: "mundo",
    desc: `Edificio-árbol con la hélice de ${MOLINO.rotor.value.rotorM} m en una cara y sus pisos en las otras: ${pisos(t)}.`,
    medidas: `hélice de ${MOLINO.rotor.value.rotorM} m de diámetro`,
    donde: nombreEscenario("reino"),
    nota: "Se ve lo que asoma en el reino: su tronco sigue hacia abajo, hasta el mar de la isla.",
    puertas: [],
    crea: () => molino(t.id),
  },
}));

/** What the oasis's light models are high, m (tools/blender/rts_oasis.py). */
const ALTO_MODELO_OASIS = 100;
const OASIS: readonly Abierto[] = [...COLOSALES_OASIS.map((c) => ({ ...c, talla: c.alto })), ...EDIFICIOS_OASIS].map((e) => {
  const s = SANTUARIOS_GUERRA.find((q) => q.escenario === "oasis")!;
  const colosal = COLOSALES_OASIS.some((c) => c.id === e.id);
  const enGuerra = Object.entries(s.modelos).find(([, m]) => m === e.modelo)?.[0];
  return {
    id: e.modelo,
    nombre: e.nombre,
    santuario: "oasis",
    clase: colosal ? "Comandante colosal" : "Edificio",
    salas: [],
    vista: { id: "mundo", desc: colosal ? "Uno de los dos colosales que crearon el oasis." : "Agarrado a la pared de la caverna, con la roca que lo sujeta.", donde: nombreEscenario("oasis"), puertas: [], crea: () => conLigero(e.modelo, { escala: e.talla / ALTO_MODELO_OASIS }) },
    ...(enGuerra ? { enGuerra } : {}),
  };
});

const CASA: Abierto = {
  id: "casa-santuario",
  nombre: nombreEscenario("ring"),
  santuario: "ring",
  clase: "Edificio",
  salas: [],
  vista: {
    id: "mundo",
    desc: `La torre de cristal con terrazas ajardinadas y, en su parcela, la granja ecológica (${MEDIDAS_GRANJA.ladoM} × ${MEDIDAS_GRANJA.ladoM} × ${MEDIDAS_GRANJA.altoM} m).`,
    medidas: `${PLACA.ancho.v + 2 * PLACA.vuelo.v} × ${PLACA.fondo.v + 2 * PLACA.vuelo.v} × ${Math.round(alturaPlanta("cubierta"))} m la torre con sus terrazas, hasta la cubierta`,
    donde: nombreEscenario("ring"),
    nota: "Sus plantas se recorren en su escenario; aquí, solo por fuera.",
    puertas: [],
    crea: () =>
      construido(
        async (root) => {
          const { kit, granja } = construir("exterior");
          root.add(kit.g);
          await granja!.listo;
          if (!granja!.cargada) throw new Error("sin la granja");
          return (dt) => granja!.frame(dt);
        },
        [MODELO_GRANJA_ECOLOGICA],
      ),
  },
};

const ABIERTOS: readonly Abierto[] = [...SABANA, ...POLARES, SOLAR, ...ARBOLES, ...MOLINOS, ...OASIS, CASA];

/** What a sanctuary builds in a war: all but another's colossals. */
const deGuerra = (s: SantuarioGuerra): readonly string[] => EDIFICIOS.filter((e) => !e.nucleo || colosalesDe(s.escenario).includes(e.id)).map((e) => e.id);
const soloGuerra = (s: SantuarioGuerra): readonly FichaEdificio[] =>
  deGuerra(s)
    .filter((t) => !ABIERTOS.some((a) => a.santuario === s.escenario && a.enGuerra === t))
    .map((t) => {
      const e = edificioDe(t, s.escenario)!;
      return { id: `guerra-${s.escenario}-${t}`, nombre: e.nombre, santuario: s.escenario, clase: e.nucleo ? "Comandante colosal" : "Edificio", salas: [], vistas: [guerra(s, t)] };
    });
/** Modelled from its plate, but no war raises it: its Workshop took its place. */
const INGENIERIA: FichaEdificio = {
  id: "abismo-ingenieria",
  nombre: "Centro de Ingeniería",
  santuario: "fondo",
  clase: "Edificio",
  salas: [],
  vistas: [{ id: "guerra", desc: "Modelado desde su lámina; el Taller, con la torre de la raya tejedora, ocupó su sitio en la guerra.", donde: "Solo en el catálogo", puertas: [], crea: () => conLigero("abismo-ingenieria", { talla: tallaEdificio("taller", "fondo") }) }],
};

/** Those the clouds had before their plates (Berón 2027-01-01: «mantén la existencia de los anteriores»), drawn by code on their cloud: with the land they stood on, `TIERRAS_ANTERIORES` (the Amazon never had any in a war). */
const ANTERIORES: readonly FichaEdificio[] = TIERRAS_ANTERIORES.filter((t) => t.escenario !== "selva").flatMap((t) => {
  const s = santuarioGuerra(t.antes!)!;
  return deGuerra(s)
    .filter((tipo) => s.modelos[tipo])
    .map((tipo): FichaEdificio => {
      const e = edificioDe(tipo, t.escenario)!;
      return { id: `anterior-${s.escenario}-${tipo}`, nombre: `${e.nombre} (anterior)`, santuario: s.escenario, clase: e.nucleo ? "Comandante colosal" : "Edificio", salas: [], vistas: [{ ...guerra(t, tipo), desc: `El que tenía «${s.nombre}» en las guerras antes de sus láminas.`, donde: e.nucleo ? `El mapa «${t.nombre}»` : "Solo en el catálogo" }] };
    });
});

/** The colossal the clouds had until the plate of their dragon came (Berón 2027-01-01). */
const MANTA: FichaEdificio = {
  id: "nubes-comandante",
  nombre: "Comandante del Gas, la manta (anterior)",
  santuario: "reino",
  clase: "Comandante colosal",
  salas: [],
  vistas: [{ id: "guerra", desc: "La manta gigante que fue el colosal de las nubes hasta la lámina del dragón.", donde: "Solo en el catálogo", puertas: [], crea: () => conLigero("nubes-comandante", { talla: tallaEdificio("comandante", "reino") }) }],
};

/** All of them, sanctuary by sanctuary: those of its open world first. */
export const FICHAS_EDIFICIOS: readonly FichaEdificio[] = SANTUARIOS_CATALOGO.flatMap(({ id }) => {
  const s = SANTUARIOS_GUERRA.find((q) => q.escenario === id);
  return [
    ...ABIERTOS.filter((a) => a.santuario === id).map(({ vista, enGuerra, ...f }): FichaEdificio => ({ ...f, vistas: s && enGuerra ? [vista, guerra(s, enGuerra)] : [vista] })),
    ...(s ? soloGuerra(s) : []),
    ...(id === "fondo" ? [INGENIERIA] : []),
    ...ANTERIORES.filter((f) => f.santuario === id),
    ...(id === MANTA.santuario ? [MANTA] : []),
  ];
});
