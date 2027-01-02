import * as THREE from "three";
import { bakeFigure, figureFarMaterial } from "./adapters/three/figura-lejana";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import type { FaunaRetable } from "./duelos-fauna";
import { MEDIO_RETO, type Retable } from "@modules/duelo-amistoso/application/fauna";
import type { SerEnEscena } from "./grimorio-jugadora";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import type { EspecieEnEscena, MedioAnimal } from "@modules/fauna/domain/especie-en-escena";
import { TratosHumano, alcanzaEnAltura, type AnimalCerca, type Golpe } from "@modules/fauna/application/tratos-humano";

/**
 * THE ANIMALS OF AN ESCENARIO IN THEIR PLACES (the oasis's, the clouds'), each with its library figure at the outdoor ×2
 * (reglas.md §6.3): each group in its place, each animal on its own round, and how they treat her. Each figure is made
 * when she first comes near; farther off, one mesh of its kind (figura-lejana.ts): one of these has up to 224 parts. The escenario says where each kind can be and how high it goes.
 */
const TRATOS_S = 0.25;
/** How near her one that threatened her goes on being a threat, m (as in the savanna). */
const AMENAZA_M = 55;
const GESTO: Readonly<Record<MedioAnimal, GestoId>> = { fondo: "nadar", agua: "nadar", suelo: "andar", orilla: "andar", aire: "volar" };

/** How far from her each is drawn in parts, m, by its length. */
const cercaDe = (largo: number): number => 8 + 3 * largo;
/** How many wing beats the far ones have, and how many a second they go through. */
const [BATIDAS, BATE_S] = [4, 9];

const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export interface LugarFauna {
  readonly nombre: string;
  readonly especies: readonly EspecieEnEscena[];
  readonly tratos: Readonly<Record<string, TratoHumano>>;
  /** How many times its real size each is drawn. */
  readonly fuera: number;
  /** Whether a kind can be there. */
  habita(medio: MedioAnimal, x: number, z: number): boolean;
  /** How high it goes there: `alza` is its own (0–1), `ola` its sway now (−1 to 1). */
  altura(medio: MedioAnimal, largo: number, x: number, z: number, alza: number, ola: number): number;
  /** Those that walk lie along the slope (uneven ground). */
  readonly cuestas?: boolean;
}

interface Animal {
  readonly id: string;
  readonly e: EspecieEnEscena;
  readonly largo: number;
  /** Its round: about where, how wide, its angle and which way. */
  c: { x: number; z: number };
  readonly r: number;
  a: number;
  sentido: number;
  readonly alza: number;
  p: { x: number; y: number; z: number };
  f?: FiguraMorfologica;
  /** Its far double, and which of the two is drawn now. */
  lejos?: THREE.Mesh;
  cuerpo?: THREE.Object3D;
}

export class FaunaPropia implements FaunaRetable {
  readonly root = new THREE.Group();
  private readonly animales: Animal[] = [];
  private readonly tratos: TratosHumano;
  private tratosT = 0;
  private readonly lejanas = new Map<string, THREE.BufferGeometry[]>();
  private ultimas: ReturnType<TratosHumano["paso"]>["acciones"] = new Map();
  aviso: string | undefined;
  /** The one she came to see from the Fauna window: at ease with her (it neither flees nor warns) until she moves. */
  tranquilo: string | undefined;
  private t = 0;
  /** The friendly duels (src/duelos-fauna.ts): her bond with each kind, nobody minds her while she is in one, and those it draws. */
  vinculo: (especie: string) => number = () => 0;
  quieto = false;
  ocultos: ReadonlySet<string> = new Set();
  /** Those that have threatened her or come at her, while they are still near her. */
  private readonly amenazan = new Set<Animal>();
  /** Whether some animal threatens her: also while someone guards her (`guardada`) and it is still there. */
  get amenaza(): boolean {
    return this.amenazan.size > 0;
  }

  constructor(private readonly l: LugarFauna, private readonly o: { say(t: string, s?: number): void; golpe?(g: Golpe): void }) {
    this.root.name = l.nombre;
    this.tratos = new TratosHumano(l.tratos, Object.fromEntries(this.l.especies.map((e) => [e.id, `${e.femenino ? "una" : "un"} ${e.nombre.toLowerCase()}`])), () => undefined, (sp, p) => this.l.habita(this.l.especies.find((e) => e.id === sp)!.medio, p.x, p.z));
    this.l.especies.forEach((e, n) => {
      const largo = morfologia(e.id)!.largo.valor * this.l.fuera;
      e.sitios.forEach((s, g) => {
        for (let i = 0; i < e.grupo; i++) {
          const k = n * 100 + g * 20 + i;
          // Its own round inside the group's place; the first try that is all where its kind lives.
          for (let q = 0; q < 60; q++) {
            const [u, v] = [h01(k, q), h01(q, k + 0.5)];
            const r = s.r * (0.3 + 0.35 * u);
            const c = { x: s.x + Math.cos(v * 6.283) * (s.r - r) * 0.8, z: s.z + Math.sin(v * 6.283) * (s.r - r) * 0.8 };
            if (![0, 1, 2, 3, 4, 5].every((w) => this.l.habita(e.medio, c.x + r * Math.cos(w * 1.047), c.z + r * Math.sin(w * 1.047)))) continue;
            const a = h01(k, 9) * Math.PI * 2;
            if (!this.l.habita(e.medio, c.x + r * Math.cos(a), c.z + r * Math.sin(a))) continue;
            this.animales.push({ id: `${e.id}:${g}:${i}`, e, largo, c, r, a, sentido: g % 2 ? 1 : -1, alza: h01(k, 5), p: { x: c.x + r * Math.cos(a), y: 0, z: c.z + r * Math.sin(a) } });
            break;
          }
        }
      });
    });
  }

  /** A kind's far shapes: one standing, or for those of the air a few of its wing beats. */
  private lejana(e: EspecieEnEscena): THREE.BufferGeometry[] {
    let gs = this.lejanas.get(e.id);
    if (gs) return gs;
    const f = new FiguraMorfologica(morfologia(e.id)!, {});
    const { gestos } = f.m.movimiento;
    gs = Array.from({ length: e.medio === "aire" ? BATIDAS : 1 }, (_, i) => {
      f.animar(gestos.includes(GESTO[e.medio]) ? GESTO[e.medio] : gestos[0]!, i * 0.13);
      return bakeFigure(f.root, f.root, true)!;
    });
    this.lejanas.set(e.id, gs);
    return gs;
  }

  frame(dt: number, ella: { readonly x: number; readonly y: number; readonly z: number; readonly nada: boolean; readonly volando: boolean }, seDefiende = false, guardada = false): void {
    this.t += dt;
    this.tratosT += dt;
    for (const a of this.amenazan) if (Math.hypot(a.p.x - ella.x, a.p.z - ella.z) > AMENAZA_M) this.amenazan.delete(a);
    if (guardada || this.quieto) {
      // One of the two bosses guards her, or she is in a friendly duel: they leave her be.
      if (this.ultimas.size || this.aviso) {
        this.tratos.calma();
        this.ultimas = new Map();
        this.aviso = undefined;
      }
      this.tratosT = 0;
    } else if (this.tratosT >= TRATOS_S) {
      const near: AnimalCerca[] = [];
      this.animales.forEach((a, id) => {
        if (a.id === this.tranquilo) return;
        if (Math.hypot(a.p.x - ella.x, a.p.z - ella.z) > this.tratos.alcance(a.e.id, this.l.fuera)) return;
        if (Math.abs(a.p.y - ella.y) > 4 || !alcanzaEnAltura({ ellaY: ella.y, ellaVuela: ella.volando, animalY: a.p.y, largoM: a.largo, animalVuela: a.e.medio === "aire", escala: this.l.fuera })) return;
        near.push({ id, especie: a.e.id, x: a.p.x, z: a.p.z, escala: this.l.fuera, vinculo: this.vinculo(a.e.id), hambre: 0, radio: a.largo / 2 });
      });
      const r = this.tratos.paso(this.tratosT, { x: ella.x, z: ella.z, medio: ella.nada ? "agua" : "tierra", seDefiende }, near);
      this.tratosT = 0;
      this.ultimas = r.acciones;
      this.amenazan.clear();
      for (const [id, { fase }] of r.acciones) if (fase === "amenaza" || fase === "carga" || fase === "ataca") this.amenazan.add(this.animales[id]!);
      for (const g of r.golpes) this.o.golpe?.(g);
      if (r.mensajes.length) this.o.say(r.mensajes[r.mensajes.length - 1]!, 5);
      this.aviso = r.aviso;
    }
    this.animales.forEach((a, id) => {
      const d = Math.hypot(a.p.x - ella.x, a.p.y - ella.y, a.p.z - ella.z);
      const ve = d < a.e.verM && !this.ocultos.has(a.id);
      // (A little farther to go back to the single mesh, so that it does not flicker between the two.)
      const cerca = ve && d < cercaDe(a.largo) * (a.cuerpo && a.cuerpo === a.f?.root ? 1.15 : 1);
      if (a.f) a.f.root.visible = cerca;
      if (a.lejos) a.lejos.visible = ve && !cerca;
      if (!ve) a.cuerpo = undefined;
      const ac = this.ultimas.get(id);
      let gesto = GESTO[a.e.medio];
      let mira: number | undefined;
      if (ac?.hacia && ac.speed > 0) {
        const [dx, dz] = [ac.hacia.x - a.p.x, ac.hacia.z - a.p.z];
        const l = Math.hypot(dx, dz) || 1;
        const paso = Math.min(l, ac.speed * dt);
        const [x, z] = [a.p.x + (dx / l) * paso, a.p.z + (dz / l) * paso];
        if (this.l.habita(a.e.medio, x, z)) {
          a.p.x = x;
          a.p.z = z;
          // It takes up its round again from where it fled to.
          a.c = { x: x - a.r * Math.cos(a.a), z: z - a.r * Math.sin(a.a) };
        }
        mira = Math.atan2(dx, dz);
      } else {
        // Now and then it stops: to eat, or to feel about (those of the air never do).
        const para = a.e.medio !== "aire" && Math.sin(this.t * 0.13 + id * 1.7) > 0.5;
        if (para) gesto = Math.sin(this.t * 0.31 + id) > 0 ? "comer" : "calma";
        else {
          const na = a.a + (a.sentido * a.e.paso * dt) / Math.max(0.3, a.r);
          const [x, z] = [a.c.x + a.r * Math.cos(na), a.c.z + a.r * Math.sin(na)];
          if (this.l.habita(a.e.medio, x, z)) {
            a.a = na;
            a.p.x = x;
            a.p.z = z;
          } else a.sentido = -a.sentido;
        }
        mira = Math.atan2(-Math.sin(a.a) * a.sentido, Math.cos(a.a) * a.sentido);
      }
      a.p.y = this.l.altura(a.e.medio, a.largo, a.p.x, a.p.z, a.alza, Math.sin(this.t * 0.6 + id));
      if (!ve) return;
      if (cerca && !a.f) {
        a.f = new FiguraMorfologica(morfologia(a.e.id)!, { escala: this.l.fuera });
        a.f.root.name = a.id;
        this.root.add(a.f.root);
      } else if (!cerca && !a.lejos) {
        a.lejos = new THREE.Mesh(this.lejana(a.e)[0], figureFarMaterial());
        a.lejos.name = `${a.id}:lejos`;
        a.lejos.scale.setScalar(a.largo);
        this.root.add(a.lejos);
      }
      const cuerpo = (a.cuerpo = cerca ? a.f!.root : a.lejos!);
      cuerpo.position.set(a.p.x, a.p.y, a.p.z);
      let cae = 0;
      if (this.l.cuestas && a.e.medio !== "aire") {
        const [ux, uz, m] = [Math.sin(mira), Math.cos(mira), a.largo * 0.4];
        const y = (k: number): number => this.l.altura(a.e.medio, a.largo, a.p.x + ux * k, a.p.z + uz * k, a.alza, 0);
        cae = -Math.atan2(y(m) - y(-m), 2 * m);
      }
      cuerpo.rotation.set(cae, mira, 0, "YXZ");
      if (!cerca) {
        const gs = this.lejana(a.e);
        a.lejos!.geometry = gs[Math.floor(this.t * BATE_S + id) % gs.length]!;
        return;
      }
      const { gestos } = a.f!.m.movimiento;
      a.f!.animar(gestos.includes(gesto) ? gesto : gestos.includes(GESTO[a.e.medio]) ? GESTO[a.e.medio] : gestos[0]!, this.t + id * 0.37);
    });
  }

  retables(): Retable[] {
    return this.animales.flatMap((a): Retable[] => (a.cuerpo ? [{ id: a.id, especie: a.e.id, nombre: a.e.nombre, una: !!a.e.femenino, medio: MEDIO_RETO[a.e.medio], grupo: a.id.slice(0, a.id.lastIndexOf(":")), cria: false, largo: a.largo, ...a.p }] : []));
  }
  especiesRetables(): string[] {
    return this.l.especies.map((e) => e.id);
  }
  avisa(especie: string): number {
    return (this.l.tratos[especie]?.avisoM ?? 0) * this.l.fuera;
  }
  deja(id: string, x: number, z: number): void {
    const a = this.animales.find((q) => q.id === id);
    if (!a || !this.l.habita(a.e.medio, x, z)) return;
    a.p = { ...a.p, x, z };
    a.c = { x: x - a.r * Math.cos(a.a), z: z - a.r * Math.sin(a.a) };
  }

  seres(): SerEnEscena[] {
    return this.animales.flatMap((a) => (a.cuerpo ? [{ nombre: a.e.nombre, clase: "animal" as const, especie: a.e.id, x: a.p.x, y: a.p.y, z: a.p.z, objeto: a.cuerpo, largoM: a.largo }] : []));
  }
  lista(): { readonly id: string; readonly especie: string; readonly nombreEspecie: string; readonly rol: string; readonly familia: number; readonly donde: "casa"; readonly x: number; readonly z: number }[] {
    return this.animales.map((a) => ({ id: a.id, especie: a.e.id, nombreEspecie: a.e.nombre, rol: a.e.hogar.manada.toLowerCase(), familia: Number(a.id.split(":")[1]), donde: "casa" as const, x: a.p.x, z: a.p.z }));
  }
  /** Each kind's home: its groups' first place. */
  hogares(): { id: string; especie: string; nombreEspecie: string; nombre: string; desc: string; padre: string; caben: number; manada: { familias: number; nombre: string; porque: string }; seguridad: string; fuente: string; x: number; z: number }[] {
    return this.l.especies.map((e) => ({
      id: `hogar:${e.id}`, especie: e.id, nombreEspecie: e.nombre, nombre: e.hogar.nombre, desc: e.hogar.desc, padre: "", caben: e.grupo * e.sitios.length,
      manada: { familias: e.sitios.length, nombre: e.hogar.manada, porque: e.hogar.porque }, seguridad: e.hogar.seguridad, fuente: e.fuente, x: e.sitios[0]!.x, z: e.sitios[0]!.z,
    }));
  }
  posDe(id: string): { readonly x: number; readonly y: number; readonly z: number } | undefined {
    return this.animales.find((a) => a.id === id)?.p;
  }
}
