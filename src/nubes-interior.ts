import * as THREE from "three";
import { BalizaPaso } from "./adapters/three/baliza-paso";
import { textSign } from "./adapters/three/interior/sign";
import { SALAS_SUBE_M, salasDe, type IslaVista, type IslasVista, type SalasVista } from "./adapters/three/nubes-abierto-islas";
import type { AlAlcance, Sitio } from "./escena-propia";
import { PUERTA_ISLA } from "@modules/nubes-abierto/data/nubes-abierto";
import { ENTRA_M, INTERIORES_NUBES, llegadaSala, rotuloSala, salaEn, salidaDe, type InteriorNubes } from "@modules/nubes-abierto/domain/interiores";

/**
 * EN LOS EDIFICIOS DE LAS NUBES (docs/design/nubes-abierto.md «Los interiores»): por la puerta de cada uno (el aro naranja) se
 * entra en sus salas, que toman el sitio del edificio en su isla: por sus cristales se ven el cielo, las otras islas y el
 * dragón de verdad. Una a la vez; se sale por la puerta del atrio o echando a volar fuera de ellas. También los de earth medio, que
 * da sus propios planos, puertas y modelos (`EdificiosPorDentro`).
 */
type Pos = { readonly x: number; readonly y: number; readonly z: number };
/** From how near a door's ring is drawn; how near one goes through it; how high over the island the rooms are left behind, m. */
const [VER_M, PASO_M, ALTO_M] = [140, 2.4, 22];

/** (Standing in a ring its light would be all she saw.) */
const fueraDelAro = (b: BalizaPaso, p: Pos): boolean => Math.hypot(p.x - b.g.position.x, p.z - b.g.position.z) > 2;

/** The buildings of a sanctuary from inside: their plans, where the door of each is, and their rooms. An island with no plan has no inside. */
export interface EdificiosPorDentro {
  readonly interiores: Readonly<Record<string, InteriorNubes>>;
  readonly puertas: Readonly<Record<string, { readonly x: number; readonly z: number }>>;
  salas(id: string, radio: number): Promise<SalasVista>;
}
const LOS_DE_LAS_NUBES: EdificiosPorDentro = { interiores: INTERIORES_NUBES, puertas: PUERTA_ISLA, salas: salasDe };

interface Dentro {
  readonly w: IslaVista;
  readonly salas: SalasVista;
  readonly aro: BalizaPaso;
  /** The rooms' names, over their doors: read from the hall. */
  readonly rotulos: THREE.Group;
}

export class InterioresNubes {
  readonly root = new THREE.Group();
  private readonly puertas: readonly { readonly w: IslaVista; aro?: BalizaPaso }[];
  private dentro: Dentro | undefined;
  /** The one being opened: a later one, or going elsewhere, calls it off. */
  private abriendo: { readonly desde?: Pos } | undefined;
  /** Every island has its model, or will not have it: its rooms can be opened all the same. */
  private todas = false;

  constructor(
    private readonly islas: IslasVista,
    private readonly o: {
      say(t: string, s?: number): void;
      /** On her feet at a point, from just over `y`, looking at another. */
      poner(x: number, z: number, y: number, a: { readonly x: number; readonly z: number }): void;
      /** Its people, to their places at once: the building has just been opened or closed. */
      recolocar(zona: string): void;
    },
    private readonly de: EdificiosPorDentro = LOS_DE_LAS_NUBES,
  ) {
    this.root.name = "interiores";
    this.puertas = islas.islas.filter((w) => de.interiores[w.nodo.id]).map((w) => ({ w }));
    void islas.listo.then(() => void (this.todas = true));
  }

  /** The building she is in, if any. */
  get abierto(): IslaVista | undefined {
    return this.dentro?.w;
  }

  private async abre(w: IslaVista, x: number, z: number, a: { readonly x: number; readonly z: number }, desde?: Pos): Promise<void> {
    const id = w.nodo.id;
    if (!w.lista && !this.todas) return this.o.say(`${w.nodo.nombre}: su edificio todavía está llegando`);
    const esta = (this.abriendo = desde ? { desde } : {});
    let d = this.dentro?.w === w ? this.dentro : undefined;
    if (!d) {
      this.o.say(`Entrando: ${w.nodo.nombre}…`);
      let salas: Dentro["salas"];
      try {
        salas = await this.de.salas(id, w.r);
      } catch (e) {
        console.warn(`por dentro, ${id}`, e);
        if (this.abriendo === esta) this.o.say(`${w.nodo.nombre}: no se pudieron cargar sus salas. Prueba otra vez`);
        return;
      }
      if (this.abriendo !== esta) return salas.suelta();
      this.cierra();
      const i = this.de.interiores[id]!;
      const rotulos = new THREE.Group();
      salas.root.add(rotulos);
      for (const s of i.salas) {
        const c = textSign(s.nombre);
        const q = rotuloSala(i, s);
        c.scale.multiplyScalar(1.5);
        c.position.set(q.x, SALAS_SUBE_M + 4.2, q.z);
        rotulos.add(c);
      }
      const p = i.pozas[0];
      w.abre(salas, p ? { ...p, y: p.y + SALAS_SUBE_M, a: (p.a * Math.PI) / 180 } : { x: 0, z: 0, rx: 1e-3, rz: 1e-3, y: -99 });
      const s = salidaDe(i);
      const f = w.fuera(s.x, s.z);
      const aro = new BalizaPaso(f.x, w.nodo.y + SALAS_SUBE_M, f.z, 0.6);
      this.root.add(aro.g);
      this.dentro = d = { w, salas, aro, rotulos };
      this.o.recolocar(id);
    }
    this.abriendo = undefined;
    const [q, m] = [w.fuera(x, z), w.fuera(a.x, a.z)];
    this.o.poner(q.x, q.z, w.nodo.y + SALAS_SUBE_M + 0.3, m);
  }

  /** She has gone elsewhere: what was being opened is not. */
  cancela(): void {
    this.abriendo = undefined;
  }

  /** The building, back in its place (she, wherever she is). */
  cierra(): void {
    this.abriendo = undefined;
    const d = this.dentro;
    if (!d) return;
    this.dentro = undefined;
    d.w.cierra();
    d.aro.quitar();
    d.salas.suelta();
    this.o.recolocar(d.w.nodo.id);
  }

  private entra(w: IslaVista, desde: Pos): void {
    const s = salidaDe(this.de.interiores[w.nodo.id]!);
    void this.abre(w, 0, s.z - ENTRA_M, { x: 0, z: 0 }, desde);
  }
  private sale(): void {
    const w = this.dentro!.w;
    this.cierra();
    const p = this.de.puertas[w.nodo.id]!;
    const [q, m] = [w.fuera(p.x, p.z), w.fuera(p.x, p.z + 10)];
    this.o.poner(q.x, q.z, this.piso(w, p) + 0.3, m);
  }
  private piso(w: IslaVista, p: { readonly x: number; readonly z: number }): number {
    const s = w.solidosFuera.suelo(p.x, p.z, 1.2, 0.6);
    return w.nodo.y + (typeof s === "number" ? s : 0);
  }

  frame(t: number, p: Pos): void {
    // (She did not wait at the door.)
    const e = this.abriendo?.desde;
    if (e && Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z) > 6) this.cancela();
    for (const q of this.puertas) {
      const ve = q.w.lista && this.dentro?.w !== q.w && Math.hypot(p.x - q.w.nodo.x, p.y - q.w.nodo.y, p.z - q.w.nodo.z) < VER_M;
      if (ve && !q.aro) {
        const d = this.de.puertas[q.w.nodo.id]!;
        const f = q.w.fuera(d.x, d.z);
        q.aro = new BalizaPaso(f.x, this.piso(q.w, d), f.z);
        this.root.add(q.aro.g);
      }
      if (!q.aro) continue;
      q.aro.g.visible = ve && fueraDelAro(q.aro, p);
      if (ve) q.aro.frame(t);
    }
    const d = this.dentro;
    if (!d) return;
    d.aro.frame(t);
    d.aro.g.visible = fueraDelAro(d.aro, p);
    // Away from them (and not where a tower would come up round her): the building again.
    const l = d.w.dentro(p.x, p.z);
    const y = p.y - d.w.nodo.y;
    d.rotulos.visible = Math.hypot(l.x, l.z) < this.de.interiores[d.w.nodo.id]!.atrioM;
    if (Math.hypot(l.x, l.z) > d.w.r + 2 || y < -12 || (y > ALTO_M && d.w.solidosFuera.suelo(l.x, l.z, y) !== "pared")) this.cierra();
  }

  /** At hand on foot: a building's door, or the way out. */
  aqui(p: Pos): AlAlcance | undefined {
    const d = this.dentro;
    if (d) {
      const s = salidaDe(this.de.interiores[d.w.nodo.id]!);
      const l = d.w.dentro(p.x, p.z);
      return Math.hypot(l.x - s.x, l.z - s.z) < 1.6 ? { label: `Salir: ${d.w.nodo.nombre}`, word: "Salir", puerta: true, run: () => this.sale() } : undefined;
    }
    const q = this.puertas.find(({ w, aro }) => aro && w.lista && Math.abs(p.y - aro.g.position.y) < 2 && Math.hypot(p.x - aro.g.position.x, p.z - aro.g.position.z) < PASO_M);
    return q && { label: `Entrar: ${q.w.nodo.nombre}`, word: "Entrar", puerta: true, run: () => this.entra(q.w, { x: p.x, y: p.y, z: p.z }) };
  }

  /** Where in it she is, for the corner. */
  linea(p: Pos): string | undefined {
    const w = this.dentro?.w;
    if (!w || this.islas.en(p.x, p.z) !== w) return undefined;
    const i = this.de.interiores[w.nodo.id]!;
    const l = w.dentro(p.x, p.z);
    const s = salaEn(i, l.x, l.z);
    return `${w.nodo.nombre}, por dentro: ${s?.nombre ?? (Math.hypot(l.x, l.z) < i.atrioM ? "el atrio" : l.z > i.atrioM || Math.hypot(l.x, l.z) > i.radioM ? "su jardín" : "de paso")}`;
  }

  sitios(): Sitio[] {
    return this.puertas.flatMap(({ w }) =>
      this.de.interiores[w.nodo.id]!.salas.map((s) => {
        const q = w.fuera(s.x, s.z);
        return { id: `sala:${w.nodo.id}:${s.id}`, label: `${w.nodo.nombre} · ${s.nombre}`, desc: s.desc, x: q.x, z: q.z, r: s.r, cat: "Interiores" };
      }),
    );
  }
  /** To a room of the Mapa: whether it was one. */
  ir(id: string): boolean {
    const [que, edificio, sala] = id.split(":");
    const w = que === "sala" ? this.puertas.find((q) => q.w.nodo.id === edificio)?.w : undefined;
    const s = w && this.de.interiores[w.nodo.id]!.salas.find((q) => q.id === sala);
    if (!s) return false;
    const a = llegadaSala(s);
    void this.abre(w, a.x, a.z, s);
    return true;
  }
}
