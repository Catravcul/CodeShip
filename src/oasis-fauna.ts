import * as THREE from "three";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import type { SerEnEscena } from "./grimorio-jugadora";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { TratosHumano, alcanzaEnAltura, type AnimalCerca, type Golpe } from "@modules/fauna/application/tratos-humano";
import { FAUNA_OASIS, FUERA_OASIS, TRATOS_OASIS, type EspecieOasis } from "@modules/oasis/data/fauna";
import { agua, buceo, suelo } from "@modules/oasis/domain/caverna";

/**
 * THE OASIS'S ANIMALS IN THEIR PLACES (modules/oasis/data/fauna.ts), each with its library figure at the outdoor ×2
 * (reglas.md §6.3): on the lake's bed, in its water, on the rock or in the air, going round their place, and how they
 * treat her. Each figure is made when she first comes near enough to see it.
 */
const TRATOS_S = 0.25;
const GESTO: Readonly<Record<EspecieOasis["medio"], GestoId>> = { fondo: "nadar", agua: "nadar", suelo: "andar", aire: "volar" };

const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Whether a kind can be there. */
export function habita(medio: EspecieOasis["medio"], x: number, z: number): boolean {
  const y = suelo(x, z);
  if (y === undefined) return false;
  const w = agua(x, z);
  return medio === "aire" ? true : medio === "suelo" ? w === undefined || w < y : buceo(x, z) && w !== undefined && w - y > 3;
}

/** How high it goes there: `alza` is its own (0–1), `ola` its sway now (−1 to 1). */
export function altura(medio: EspecieOasis["medio"], largo: number, x: number, z: number, alza: number, ola: number): number {
  const y = suelo(x, z) ?? 0;
  const w = agua(x, z);
  if (medio === "suelo") return y;
  if (medio === "aire") return Math.max(y, w ?? -Infinity) + 3 + 5 * alza + 0.8 * ola;
  const hondo = (w ?? 0) - y;
  return medio === "fondo" ? y + largo * 0.4 + 0.3 + Math.min(1.6, hondo * 0.2) * alza + 0.15 * ola : y + hondo * (0.35 + 0.35 * alza) + 0.3 * ola;
}

interface Animal {
  readonly id: string;
  readonly e: EspecieOasis;
  readonly largo: number;
  /** Its round: about where, how wide, its angle and which way. */
  c: { x: number; z: number };
  readonly r: number;
  a: number;
  sentido: number;
  readonly alza: number;
  p: { x: number; y: number; z: number };
  f?: FiguraMorfologica;
}

export class FaunaOasis {
  readonly root = new THREE.Group();
  private readonly animales: Animal[] = [];
  private readonly tratos: TratosHumano;
  private tratosT = 0;
  private ultimas: ReturnType<TratosHumano["paso"]>["acciones"] = new Map();
  aviso: string | undefined;
  private t = 0;

  constructor(private readonly o: { say(t: string, s?: number): void; golpe?(g: Golpe): void }) {
    this.root.name = "fauna-oasis";
    this.tratos = new TratosHumano(TRATOS_OASIS, Object.fromEntries(FAUNA_OASIS.map((e) => [e.id, `un ${e.nombre.toLowerCase()}`])), () => undefined, (sp, p) => habita(FAUNA_OASIS.find((e) => e.id === sp)!.medio, p.x, p.z));
    FAUNA_OASIS.forEach((e, n) => {
      const largo = morfologia(e.id)!.largo.valor * FUERA_OASIS;
      e.sitios.forEach((s, g) => {
        for (let i = 0; i < e.grupo; i++) {
          const k = n * 100 + g * 20 + i;
          // Its own round inside the group's place; the first try that is all where its kind lives.
          for (let q = 0; q < 30; q++) {
            const [u, v] = [h01(k, q), h01(q, k + 0.5)];
            const r = s.r * (0.3 + 0.35 * u);
            const c = { x: s.x + Math.cos(v * 6.283) * (s.r - r) * 0.8, z: s.z + Math.sin(v * 6.283) * (s.r - r) * 0.8 };
            if (![0, 1, 2, 3, 4, 5].every((w) => habita(e.medio, c.x + r * Math.cos(w * 1.047), c.z + r * Math.sin(w * 1.047)))) continue;
            const a = h01(k, 9) * Math.PI * 2;
            this.animales.push({ id: `${e.id}:${g}:${i}`, e, largo, c, r, a, sentido: g % 2 ? 1 : -1, alza: h01(k, 5), p: { x: c.x + r * Math.cos(a), y: 0, z: c.z + r * Math.sin(a) } });
            break;
          }
        }
      });
    });
  }

  frame(dt: number, ella: { readonly x: number; readonly y: number; readonly z: number; readonly nada: boolean; readonly volando: boolean }, seDefiende = false): void {
    this.t += dt;
    this.tratosT += dt;
    if (this.tratosT >= TRATOS_S) {
      const near: AnimalCerca[] = [];
      this.animales.forEach((a, id) => {
        if (Math.hypot(a.p.x - ella.x, a.p.z - ella.z) > this.tratos.alcance(a.e.id, FUERA_OASIS)) return;
        if (Math.abs(a.p.y - ella.y) > 4 || !alcanzaEnAltura({ ellaY: ella.y, ellaVuela: ella.volando, animalY: a.p.y, largoM: a.largo, animalVuela: a.e.medio === "aire", escala: FUERA_OASIS })) return;
        near.push({ id, especie: a.e.id, x: a.p.x, z: a.p.z, escala: FUERA_OASIS, vinculo: 0, hambre: 0, radio: a.largo / 2 });
      });
      const r = this.tratos.paso(this.tratosT, { x: ella.x, z: ella.z, medio: ella.nada ? "agua" : "tierra", seDefiende }, near);
      this.tratosT = 0;
      this.ultimas = r.acciones;
      for (const g of r.golpes) this.o.golpe?.(g);
      if (r.mensajes.length) this.o.say(r.mensajes[r.mensajes.length - 1]!, 5);
      this.aviso = r.aviso;
    }
    this.animales.forEach((a, id) => {
      const d = Math.hypot(a.p.x - ella.x, a.p.y - ella.y, a.p.z - ella.z);
      const ve = d < a.e.verM;
      if (a.f) a.f.root.visible = ve;
      const ac = this.ultimas.get(id);
      let gesto = GESTO[a.e.medio];
      let mira: number | undefined;
      if (ac?.hacia && ac.speed > 0) {
        const [dx, dz] = [ac.hacia.x - a.p.x, ac.hacia.z - a.p.z];
        const l = Math.hypot(dx, dz) || 1;
        const paso = Math.min(l, ac.speed * dt);
        const [x, z] = [a.p.x + (dx / l) * paso, a.p.z + (dz / l) * paso];
        if (habita(a.e.medio, x, z)) {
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
          if (habita(a.e.medio, x, z)) {
            a.a = na;
            a.p.x = x;
            a.p.z = z;
          } else a.sentido = -a.sentido;
        }
        mira = Math.atan2(-Math.sin(a.a) * a.sentido, Math.cos(a.a) * a.sentido);
      }
      a.p.y = altura(a.e.medio, a.largo, a.p.x, a.p.z, a.alza, Math.sin(this.t * 0.6 + id));
      if (!ve) return;
      if (!a.f) {
        a.f = new FiguraMorfologica(morfologia(a.e.id)!, { escala: FUERA_OASIS });
        a.f.root.name = a.id;
        this.root.add(a.f.root);
      }
      const { gestos } = a.f.m.movimiento;
      a.f.root.position.set(a.p.x, a.p.y, a.p.z);
      a.f.root.rotation.y = mira;
      a.f.animar(gestos.includes(gesto) ? gesto : gestos.includes(GESTO[a.e.medio]) ? GESTO[a.e.medio] : gestos[0]!, this.t + id * 0.37);
    });
  }

  seres(): SerEnEscena[] {
    return this.animales.flatMap((a) => (a.f?.root.visible ? [{ nombre: a.e.nombre, clase: "animal" as const, especie: a.e.id, x: a.p.x, y: a.p.y, z: a.p.z, objeto: a.f.root, largoM: a.largo }] : []));
  }
  lista(): { readonly id: string; readonly especie: string; readonly nombreEspecie: string; readonly rol: string; readonly familia: number; readonly donde: "casa"; readonly x: number; readonly z: number }[] {
    return this.animales.map((a) => ({ id: a.id, especie: a.e.id, nombreEspecie: a.e.nombre, rol: a.e.hogar.manada.toLowerCase(), familia: Number(a.id.split(":")[1]), donde: "casa" as const, x: a.p.x, z: a.p.z }));
  }
  /** Each kind's home: its groups' first place. */
  hogares(): { id: string; especie: string; nombreEspecie: string; nombre: string; desc: string; padre: string; caben: number; manada: { familias: number; nombre: string; porque: string }; seguridad: string; fuente: string; x: number; z: number }[] {
    return FAUNA_OASIS.map((e) => ({
      id: `hogar:${e.id}`, especie: e.id, nombreEspecie: e.nombre, nombre: e.hogar.nombre, desc: e.hogar.desc, padre: "", caben: e.grupo * e.sitios.length,
      manada: { familias: e.sitios.length, nombre: e.hogar.manada, porque: e.hogar.porque }, seguridad: e.hogar.seguridad, fuente: e.fuente, x: e.sitios[0]!.x, z: e.sitios[0]!.z,
    }));
  }
  posDe(id: string): { readonly x: number; readonly y: number; readonly z: number } | undefined {
    return this.animales.find((a) => a.id === id)?.p;
  }
}
