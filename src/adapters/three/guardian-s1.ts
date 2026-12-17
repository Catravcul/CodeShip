import type * as THREE from "three";
import type { Floor } from "@modules/aerial-sanctuary/domain/walk";
import { EMBLEMA_S1, GUARDIANES_S1, type GuardianS1Id } from "@modules/sanctuary-one/application/personajes";
import { recepcionDe } from "@modules/fauna/application/guardias";
import { tramoAnaconda } from "@modules/sanctuary-one/domain/anaconda";
import { ALTO_WENDIGO } from "@modules/sanctuary-one/domain/wendigo";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { AnacondaVista, ESCALA_ANACONDA } from "./s1-anaconda";
import { Wendigo } from "./wendigo";

/**
 * R9 (Berón 2026-12-17 11:25: «se supone que debemos poder hacer cambios fáciles entre emblemas y guardianes»): THE 1's
 * GUARDIAN IN ITS SCENE, whichever it is. The scene (src/sanctuary-one.ts) only talks to this: where its head is, its
 * guard's clock (the pigs follow it), whether it is receiving a newborn, its HUD line, its body for the eco vision and,
 * if it has one, a back to walk and ride on. `guardianS1(GUARDIAN_DE_EMBLEMA_S1, …)` picks the Wendigo (today) or the
 * anaconda (application/personajes.ts): the one not picked is not in the glacier.
 */
export interface GuardianS1 {
  readonly id: GuardianS1Id;
  /** Its «Personajes» row. */
  readonly personaje: (typeof GUARDIANES_S1)[GuardianS1Id];
  /** Its head now (world m). */
  readonly cabeza: { readonly x: number; readonly y: number; readonly z: number };
  /** K2: its guard's clock while it is on its guard (fauna/application/guardias.ts); undefined while it waits elsewhere. */
  readonly enGuardia: number | undefined;
  /** K2: on its way to receive a newborn pig, or waiting for it there (the pig is born only once it waits). */
  readonly recibe: "va" | "espera" | undefined;
  /** Its figure (the eco vision's body). */
  readonly objeto: THREE.Object3D;
  /** Floors of its back round (x, z), if one walks on it (the anaconda's, D30); none for the Wendigo. */
  pisos(x: number, z: number): Floor[];
  /** How far it carried what stands on its back at (x, z) since the last frame. */
  lleva(x: number, z: number): { x: number; z: number };
  /** Each frame: the clock (s), the hour, whether the pig's sac is in the globe and whether a pig is being born. */
  update(dt: number, t: number, hour: number, huevo: boolean, parto: boolean): void;
  /** What it does now, in words (the Map, «Personajes»). */
  que(hour: number, parto: boolean): string;
  /** Its line in the HUD when one is near it (its head within `r` m), or "". */
  linea(hour: number, parto: boolean, x: number, z: number): string;
}

const near = (c: { x: number; z: number }, x: number, z: number, r: number): boolean => Math.hypot(c.x - x, c.z - z) <= r;

function anaconda(root: THREE.Object3D): GuardianS1 {
  const v = new AnacondaVista(root);
  const que = (hour: number, parto: boolean) => tramoAnaconda(hour, [], false, parto).label;
  return {
    id: "anaconda",
    personaje: GUARDIANES_S1.anaconda,
    get cabeza() {
      return v.cabeza;
    },
    get enGuardia() {
      return v.enGuardia;
    },
    get recibe() {
      return v.recibe;
    },
    get objeto() {
      return v.figura.root;
    },
    pisos: (x, z) => v.pisos(x, z),
    lleva: (x, z) => v.lleva(x, z),
    update: (dt, t, hour, huevo, parto) => v.update(dt, t, hour, [], huevo, parto),
    que,
    linea(hour, parto, x, z) {
      if (!near(v.cabeza, x, z, 300)) return "";
      const t = v.tam;
      return ` · Anaconda (${t.real.toFixed(1).replace(".", ",")} m reales, ${Math.round(t.largo)} m aquí): ${que(hour, parto)}`;
    },
  };
}

function wendigo(scene: THREE.Object3D): GuardianS1 {
  const w = new Wendigo(ESCALA_ANACONDA, { x: GLOBE.x, z: GLOBE.z });
  scene.add(w.root);
  (window as unknown as { codeshipWendigo?: Wendigo }).codeshipWendigo = w;
  // Its place nearest the globe on its ring (the guard register's own: where the common test checks it receives).
  const tRecibe = recepcionDe(EMBLEMA_S1.id).t;
  const que = () =>
    w.recibe === "espera"
      ? "de rodillas junto a la esfera de agua, la mano tendida bajo ella: espera al cerdo que va a nacer"
      : w.recibe === "va"
        ? "va por el mar a su sitio junto a la esfera de agua, a recibir al cerdo que va a nacer"
        : w.volando
          ? "vuela sobre el santuario con el grimorio de la magnate"
          : "anda su guardia por el mar, alrededor de los casquetes y de los edificios-árbol";
  return {
    id: "wendigo",
    personaje: GUARDIANES_S1.wendigo,
    get cabeza() {
      const c = w.cabezaEn;
      return { x: c.x, y: c.y, z: c.z };
    },
    get enGuardia() {
      return w.enGuardia;
    },
    get recibe() {
      return w.recibe;
    },
    objeto: w.root,
    pisos: () => [],
    lleva: () => ({ x: 0, z: 0 }),
    update: (dt, _t, _hour, _huevo, parto) => w.frame(dt, parto, tRecibe),
    que,
    // Its head is kilometres up: near its feet (within a few hundred metres).
    linea: (_h, _p, x, z) => (near(w.pos, x, z, 500) ? ` · El Wendigo (ficción, ${(ALTO_WENDIGO / 1000).toFixed(1).replace(".", ",")} km): ${que()}` : ""),
  };
}

/** The 1's guardian `id` in the scene: the anaconda swims in the sea's `root`; the Wendigo stands in the `scene` (past the fog). */
export function guardianS1(id: GuardianS1Id, root: THREE.Object3D, scene: THREE.Object3D): GuardianS1 {
  return id === "anaconda" ? anaconda(root) : wendigo(scene);
}
