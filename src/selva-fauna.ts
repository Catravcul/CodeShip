import * as THREE from "three";
import type { FaunaRetable } from "./duelos-fauna";
import type { MedioReto, Retable } from "@modules/duelo-amistoso/application/fauna";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { TratosHumano, alcanzaEnAltura, type AnimalCerca, type Golpe } from "@modules/fauna/application/tratos-humano";
import { FAUNA_SELVA, FUERA_SELVA, type MedioSelva } from "@modules/selva/data/mamiraua";
import { TRATOS_SELVA } from "@modules/selva/data/tratos-selva";
import { alturaSuelo, aguaEn, bosque } from "@modules/selva/domain/varzea";
import { CUANTOS_SELVA } from "@modules/selva/data/cuantos";
import { SECCIONES, dentro, seccionDe, ventana, type Seccion, type Ventana } from "@modules/selva/domain/secciones";
import { HOGARES_SELVA } from "@modules/selva/data/hogares";
import { LIMITE_SELVA } from "@modules/protecciones/data/protecciones";
import type { VistaFauna } from "./escena-propia";

/**
 * THE SELVA'S ANIMALS IN ITS SECTION (2026-12-17, Berón: «le falta su fauna respectiva real»): the species of the section
 * she is in (modules/selva/domain/secciones.ts), each with its library figure (fauna/data/morfologia/santuario1-selva.ts)
 * drawn at the outdoor ×2 (reglas.md §6.3), where its kind lives (the river's in the water, the uacari and the hoatzin
 * in the crowns, the caiman, the turtle and the capybara on the shore), wandering with its library gestures; and how it
 * treats her (fauna/application/tratos-humano.ts with selva/data/tratos-selva.ts: warnings, charges, blows, play).
 */
export const FUERA = FUERA_SELVA;
const TRATOS_S = 0.25;

/**
 * Where on the tree it perches (m over the ground): the hoatzin low over the water's edge (2–5 m: Thomas 1996, «Family
 * Opisthocomidae», Handbook of the Birds of the World 3), the uacari in the middle storey and the lower crown of the
 * várzea (Bowler 2007, Ayres 1986), the jaguar on a low limb (Ramalho 2021: Mamirauá's jaguars live in the trees in the
 * flood). Scaled ×2 like the animals (the outdoor rule) but kept under the crown so she sees them.
 */
function alturaPercha(sp: string, alto: number, r: number): number {
  const real = sp === "hoatzin" ? 2 + 3 * r : sp === "jaguar" ? 3 + 3 * r : ((alto / FUERA) * (0.3 + 0.15 * r)) / FUERA;
  return Math.min(real * FUERA, alto * 0.55);
}

/** Said with «la». */
const UNA: ReadonlySet<string> = new Set(["anaconda", "charapa"]);
/** Where the friendly duel with each is played (those of the crowns come down to her). */
const MEDIO: Readonly<Record<MedioSelva, MedioReto>> = { agua: "agua", tierra: "tierra", anfibio: "ambos", arboreo: "tierra" };

/** Where an animal of a section starts, before it is drawn. */
interface Puesto {
  /** `<kind>:<section>:<n>`. */
  readonly id: string;
  readonly especie: string;
  readonly medio: MedioSelva;
  readonly largo: number;
  /** Its wander: a centre, radius, angle and speed (rad/s · r), and the height it keeps (crowns). */
  c: { x: number; z: number };
  readonly r: number;
  a: number;
  v: number;
  readonly alto?: number;
  p: { x: number; z: number };
}
type Animal = Puesto & { readonly f: FiguraMorfologica };
/** An animal as the «Fauna» window lists it (escena-propia.ts VistaFauna). */
type EnLista = ReturnType<VistaFauna["animales"]>[number];

const enFrase = (s: Seccion): string => s.nombre.charAt(0).toLowerCase() + s.nombre.slice(1);
/** The sections a kind lives in. */
const seccionesDe = (sp: string): Seccion[] => SECCIONES.filter((s) => s.fauna.includes(sp));

/** Its name without what goes in brackets. */
const nombreDe = (sp: string): string => (FAUNA_SELVA.find((f) => f.id === sp)?.nombre ?? sp).replace(/ \(.*\)$/, "");

const h01 = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export class FaunaSelva implements FaunaRetable {
  readonly root = new THREE.Group();
  private animales: Animal[] = [];
  private readonly tratos = new TratosHumano(
    TRATOS_SELVA,
    Object.fromEntries(FAUNA_SELVA.map((f) => [f.id, `un ${f.nombre.toLowerCase().replace(/ \(.*\)$/, "")}`])),
    () => undefined,
    (sp, p) => this.habitat(sp, p.x, p.z),
  );
  private tratosT = 0;
  private ultimas: ReturnType<TratosHumano["paso"]>["acciones"] = new Map();
  aviso: string | undefined;
  /** The one she came to see from the «Fauna» window: its kind neither flees nor warns her until she moves. */
  tranquilo: string | undefined;
  /** The one the scene moves itself (the small anaconda of the lake): it can be challenged as any other. */
  suelto: (() => Retable) | undefined;
  private seccion: Seccion | undefined;
  private readonly planes = new Map<string, readonly Puesto[]>();
  private t = 0;
  /** The friendly duels (src/duelos-fauna.ts): her bond with each kind, nobody minds her while she is in one, and those it draws. */
  vinculo: (especie: string) => number = () => 0;
  quieto = false;
  ocultos: ReadonlySet<string> = new Set();

  constructor(private readonly o: { say(t: string, s?: number): void; golpe?(g: Golpe): void }) {
    this.root.name = "fauna-selva";
  }

  private medioDe(sp: string): MedioSelva {
    return FAUNA_SELVA.find((f) => f.id === sp)?.medio ?? "tierra";
  }
  private habitat(sp: string, x: number, z: number): boolean {
    const m = this.medioDe(sp);
    const agua = aguaEn(x, z) !== undefined;
    return m === "agua" ? agua && alturaSuelo(x, z) < -1 : m === "tierra" || m === "arboreo" ? !agua : true;
  }

  /** The section's animals (the last section's go). The small anaconda is the scene's own (selva.ts). */
  poner(s: Seccion, v: Ventana, cerca?: { readonly x: number; readonly z: number }): void {
    for (const a of this.animales) {
      this.root.remove(a.f.root);
      a.f.dispose();
    }
    this.tratos.calma();
    this.ultimas = new Map();
    this.seccion = s;
    this.animales = (cerca ? this.planear(s, v, cerca) : this.plan(s)).map((q) => ({ ...q, c: { ...q.c }, p: { ...q.p }, f: new FiguraMorfologica(morfologia(q.especie)!, { escala: FUERA }) }));
    for (const a of this.animales) this.root.add(a.f.root);
  }

  /** Where the animals of a section are when she comes to it from the window: always the same spots. */
  private plan(s: Seccion): readonly Puesto[] {
    let q = this.planes.get(s.id);
    if (!q) this.planes.set(s.id, (q = this.planear(s, ventana(s))));
    return q;
  }

  private planear(s: Seccion, v: Ventana, cerca?: { readonly x: number; readonly z: number }): Puesto[] {
    const puestos: Puesto[] = [];
    const arboles = bosque().filter((q) => dentro(v, q.x, q.z) && (q.tipo === "dosel" || q.tipo === "ceiba" || q.tipo === "cecropia"));
    let semilla = s.x * 0.1 + s.z * 0.37;
    const azar = () => h01((semilla += 1.37), semilla * 0.7);
    for (const sp of s.fauna) {
      const m = morfologia(sp);
      if (!m) continue;
      const medio = this.medioDe(sp);
      const n = CUANTOS_SELVA[sp] ?? 2;
      // The group's centre: a point of its habitat in the window, near the section's point.
      let cx = s.x;
      let cz = s.z;
      let arbol: (typeof arboles)[number] | undefined;
      for (let k = 0; k < 400; k++) {
        // Within sight of her first (Berón 2026-12-17: «sigo sin ver ningún animal»: the mist and the trunks hid them past
        // ~40 m), then near the section's point, then anywhere in its window.
        const o = k < 150 && cerca ? cerca : s;
        const rr = k < 150 ? 10 + k * 0.5 : k < 300 ? 15 + (k - 150) * 0.3 : 0;
        const x = rr ? o.x + (azar() * 2 - 1) * rr : v.x0 + azar() * (v.x1 - v.x0);
        const z = rr ? o.z + (azar() * 2 - 1) * rr : v.z0 + azar() * (v.z1 - v.z0);
        // (In the section itself and inside the barrier: going to them never changes the section.)
        if (!dentro(v, x, z) || seccionDe(x, z) !== s || Math.hypot(x, z) > LIMITE_SELVA.radioCalma) continue;
        const h = alturaSuelo(x, z);
        const ok = medio === "agua" ? h < -1.5 : medio === "anfibio" ? h > -0.2 && h < 1.8 : h > 0.4;
        if (!ok) continue;
        if (medio === "arboreo") {
          arbol = arboles.reduce<(typeof arboles)[number] | undefined>((b, q) => (!b || Math.hypot(q.x - x, q.z - z) < Math.hypot(b.x - x, b.z - z) ? q : b), undefined);
          if (!arbol || seccionDe(arbol.x, arbol.z) !== s) continue;
          cx = arbol.x;
          cz = arbol.z;
        } else {
          cx = x;
          cz = z;
        }
        break;
      }
      for (let i = 0; i < n; i++) {
        const largo = m.largo.valor * FUERA;
        let r = medio === "arboreo" ? Math.max(1.5, (arbol?.copa ?? 6) * 0.3) : medio === "agua" ? 10 + azar() * 14 : 4 + azar() * 10;
        let a = azar() * Math.PI * 2;
        let c = { x: cx + (azar() - 0.5) * 6, z: cz + (azar() - 0.5) * 6 };
        // Its start in its own medium (Berón 2026-12-17: a boto on the bank, eating out of the water): a river animal
        // starts in the deep water, or stays at its group's centre (which is).
        if (medio === "agua") {
          let k = 0;
          while (k++ < 40 && !this.habitat(sp, c.x + r * Math.cos(a), c.z + r * Math.sin(a))) {
            a = azar() * Math.PI * 2;
            r = 4 + azar() * 20;
            c = { x: cx + (azar() - 0.5) * 6, z: cz + (azar() - 0.5) * 6 };
          }
          if (!this.habitat(sp, c.x + r * Math.cos(a), c.z + r * Math.sin(a))) {
            c = { x: cx, z: cz };
            r = 0.01;
          }
        }
        const vel = (medio === "agua" ? 0.9 : medio === "arboreo" ? 0.25 : 0.35) * (azar() < 0.5 ? -1 : 1);
        puestos.push({ id: `${sp}:${s.id}:${i}`, especie: sp, medio, largo, c, r, a, v: vel, ...(medio === "arboreo" && arbol ? { alto: alturaSuelo(arbol.x, arbol.z) + alturaPercha(sp, arbol.alto, azar()) } : {}), p: { x: c.x + r * Math.cos(a), z: c.z + r * Math.sin(a) } });
      }
    }
    return puestos;
  }

  /** All the animals of the selva for the «Fauna» window: the open section's where they are now, the others' at their start. */
  lista(): EnLista[] {
    return SECCIONES.flatMap((s) =>
      (s === this.seccion ? this.animales : this.plan(s)).map((a) => {
        const n = CUANTOS_SELVA[a.especie] ?? 2;
        return { id: a.id, especie: a.especie, nombreEspecie: nombreDe(a.especie), rol: n > 1 ? `el ${Number(a.id.split(":")[2]) + 1} de ${n}` : "en solitario", familia: seccionesDe(a.especie).indexOf(s), donde: "casa" as const, x: a.p.x, z: a.p.z };
      }),
    );
  }

  /** The first of a kind, in the open section if it lives there. */
  primero(sp: string): string | undefined {
    const s = this.seccion?.fauna.includes(sp) ? this.seccion : seccionesDe(sp)[0];
    return s && `${sp}:${s.id}:0`;
  }

  /** Each kind's home, in the open section if it lives there. */
  hogares(): ReturnType<VistaFauna["hogares"]>[number][] {
    const todos = this.lista();
    return FAUNA_SELVA.flatMap((f) => {
      const en = seccionesDe(f.id);
      const h = HOGARES_SELVA[f.id];
      const a = todos.find((q) => q.id === this.primero(f.id));
      if (!h || !a) return [];
      const s = en[a.familia]!;
      const n = CUANTOS_SELVA[f.id] ?? 2;
      return [{
        id: `hogar:${f.id}`, especie: f.id, nombreEspecie: nombreDe(f.id), nombre: h.nombre,
        desc: en.length > 1 ? `Vive en ${en.length} secciones de la selva: ${en.map(enFrase).join("; ")}` : `En ${enFrase(s)}`,
        padre: h.padre, caben: n * en.length, manada: { familias: en.length, nombre: h.nombre, porque: h.porque }, seguridad: h.seguridad, fuente: f.fuente, x: a.x, z: a.z,
      }];
    });
  }

  /** One of the open section, where it is now: its feet, its length and the medium it lives in. */
  uno(id: string): { readonly x: number; readonly y: number; readonly z: number; readonly largo: number; readonly medio: MedioSelva } | undefined {
    const a = this.animales.find((q) => q.id === id);
    return a && { x: a.p.x, y: a.alto ?? Math.max(alturaSuelo(a.p.x, a.p.z), 0), z: a.p.z, largo: a.largo, medio: a.medio };
  }

  retables(): Retable[] {
    return [...(this.suelto ? [this.suelto()] : []), ...this.animales.map((a) => ({ id: a.id, especie: a.especie, nombre: nombreDe(a.especie), una: UNA.has(a.especie), medio: MEDIO[a.medio], grupo: a.especie, cria: false, largo: a.largo, x: a.p.x, y: a.f.root.position.y, z: a.p.z }))];
  }
  especiesRetables(): string[] {
    return [...new Set(SECCIONES.flatMap((s) => s.fauna))].filter((sp) => morfologia(sp));
  }
  avisa(especie: string): number {
    return (TRATOS_SELVA[especie]?.avisoM ?? 0) * FUERA;
  }
  deja(id: string, x: number, z: number): void {
    const a = this.animales.find((q) => q.id === id);
    // (Those of the crowns go back up to theirs.)
    if (!a || a.alto !== undefined || !this.habitat(a.especie, x, z)) return;
    a.p = { x, z };
    a.c = { x: x - a.r * Math.cos(a.a), z: z - a.r * Math.sin(a.a) };
  }

  /** Who is here (the grimorio's revealing spells and the echo). */
  seres(): { nombre: string; clase: "animal"; especie: string; x: number; y: number; z: number; objeto: THREE.Object3D; largoM: number }[] {
    return this.animales.map((a) => ({ nombre: FAUNA_SELVA.find((f) => f.id === a.especie)?.nombre ?? a.especie, clase: "animal" as const, especie: a.especie, x: a.p.x, y: a.f.root.position.y, z: a.p.z, objeto: a.f.root, largoM: a.largo }));
  }

  frame(dt: number, ella: { x: number; y: number; z: number; nada: boolean; volando: boolean }, seDefiende = false): void {
    this.t += dt;
    this.tratosT += dt;
    if (this.quieto) {
      this.tratos.calma();
      this.ultimas = new Map();
      this.aviso = undefined;
      this.tratosT = 0;
    } else if (this.tratosT >= TRATOS_S) {
      const near: AnimalCerca[] = [];
      const calma = this.tranquilo?.split(":")[0];
      this.animales.forEach((a, id) => {
        if (a.especie === calma) return;
        // Out of reach above it (flying high, or it high in a crown and she under it) it leaves her be.
        // Flying over its reach, it cannot touch her (nor threaten to): tratos-humano.ts alcanzaEnAltura.
        if (!alcanzaEnAltura({ ellaY: ella.y, ellaVuela: ella.volando, animalY: a.f.root.position.y, largoM: a.largo, animalVuela: a.medio === "arboreo", escala: FUERA })) return;
        if (Math.hypot(a.p.x - ella.x, a.p.z - ella.z) > this.tratos.alcance(a.especie, FUERA)) return;
        near.push({ id, especie: a.especie, x: a.p.x, z: a.p.z, escala: FUERA, vinculo: this.vinculo(a.especie), hambre: 0.2 + 0.6 * h01(id, Math.floor(this.t / 120)), radio: a.largo / 2 });
      });
      const r = this.tratos.paso(this.tratosT, { x: ella.x, z: ella.z, medio: ella.nada ? "agua" : "tierra", seDefiende }, near);
      this.tratosT = 0;
      this.ultimas = r.acciones;
      for (const g of r.golpes) this.o.golpe?.(g);
      if (r.mensajes.length) this.o.say(r.mensajes[r.mensajes.length - 1]!, 5);
      this.aviso = r.aviso;
    }
    this.animales.forEach((a, id) => {
      const ac = this.ultimas.get(id);
      const g = a.f.root;
      let gesto: GestoId = a.medio === "agua" ? "nadar" : "andar";
      if (ac) {
        if (ac.hacia && ac.speed > 0) {
          const dx = ac.hacia.x - a.p.x;
          const dz = ac.hacia.z - a.p.z;
          const d = Math.hypot(dx, dz) || 1;
          const paso = Math.min(d, ac.speed * dt);
          const nx = a.p.x + (dx / d) * paso;
          const nz = a.p.z + (dz / d) * paso;
          if (this.habitat(a.especie, nx, nz) || a.medio === "anfibio") a.p = { x: nx, z: nz };
          g.rotation.y = Math.atan2(dx, dz);
        } else g.rotation.y = Math.atan2(ac.encara.x - a.p.x, ac.encara.z - a.p.z);
        gesto = ac.fase === "amenaza" || ac.fase === "vigila" ? "alerta" : ac.fase === "carga" || ac.fase === "huye" || ac.fase === "ataca" ? (a.medio === "agua" ? "nadar" : "correr") : ac.fase === "carino" || ac.fase === "tolera" ? "calma" : gesto;
        a.c = { x: a.p.x - a.r * Math.cos(a.a), z: a.p.z - a.r * Math.sin(a.a) };
      } else {
        // Its own day: wander, and now and then stop to eat or look round (the library's gestures).
        const pausa = Math.sin(this.t * 0.11 + id * 1.7) > 0.55;
        if (!pausa) {
          const na = a.a + (a.v * dt) / Math.max(1, a.r);
          const np = { x: a.c.x + a.r * Math.cos(na), z: a.c.z + a.r * Math.sin(na) };
          if (this.habitat(a.especie, np.x, np.z) || a.medio === "anfibio" || a.medio === "arboreo") {
            a.a = na;
            a.p = np;
          } else a.v = -a.v;
          g.rotation.y = Math.atan2(-Math.sin(a.a) * Math.sign(a.v), Math.cos(a.a) * Math.sign(a.v));
        } else gesto = Math.sin(this.t * 0.37 + id) > 0 ? "comer" : "alerta";
      }
      const gestos = a.f.m.movimiento.gestos;
      if (!gestos.includes(gesto)) gesto = gestos.includes("andar") ? "andar" : gestos[0]!;
      const suelo = alturaSuelo(a.p.x, a.p.z);
      const agua = aguaEn(a.p.x, a.p.z);
      let y = Math.max(suelo, 0);
      if (a.alto !== undefined) y = a.alto;
      else if (agua !== undefined && suelo < -0.3) {
        // In the water: the river's just under the top (the pirarucu and the boto come up to breathe), the others swim at it.
        const sube = a.especie === "pirarucu" || a.especie === "boto" || a.especie === "manati-amazonico" ? Math.max(0, Math.sin(this.t * 0.4 + id * 2.1)) : 1;
        y = agua - a.largo * (a.medio === "agua" ? 0.35 - 0.25 * sube : 0.15);
        if (gestos.includes("nadar")) gesto = gesto === "alerta" || gesto === "comer" ? gesto : "nadar";
      }
      g.position.set(a.p.x, y, a.p.z);
      g.visible = !this.ocultos.has(a.id);
      a.f.animar(gesto, this.t);
    });
  }

  dispose(): void {
    for (const a of this.animales) a.f.dispose();
    this.animales = [];
  }
}
