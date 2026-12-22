import * as THREE from "three";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { TratosHumano, alcanzaEnAltura, type AnimalCerca, type Golpe } from "@modules/fauna/application/tratos-humano";
import { FAUNA_LENGAI } from "@modules/lengai/data/lengai";
import { TRATOS_LENGAI } from "@modules/lengai/data/tratos-lengai";
import { ALTO_NOMADA_M, HOGARES_LENGAI, LUGARES_DE, caminoNomada, dondeFuera, sitioMiembro, type Fuera, type Hogar } from "@modules/lengai/domain/hogares";
import { agua as aguaLengai, h01, lugar, pasoHacia, rodeaEdificios, suelo as sueloLengai, type Opciones } from "@modules/lengai/domain/terreno";
import { dentro, type Ventana } from "@modules/compartimentos/domain/compartimentos";

/**
 * LOS ANIMALES DE LA SABANA RECREADA: UNA FAMILIA POR ESPECIE, EN SU HOGAR (Berón 2026-12-17: «nos quedamos con un solo
 * pack o familia por especie de momento»). Quién forma cada familia y dónde vive: lengai/domain/hogares.ts. Se dibujan las
 * familias cuyo hogar cae en la ventana de su sección (compartimentos), cada miembro con su figura de la librería
 * (fauna/data/morfologia/santuario1-sabana.ts) al ×2 de fuera (reglas.md §6.3) y a su tamaño de cría. Cómo la tratan:
 * fauna/application/tratos-humano.ts con lengai/data/tratos-lengai.ts (la leona con cachorros, la elefanta con su cría y
 * la hipopótama cargan de verdad). El padre que no vive en casa (Berón 2026-12-17 21:03) se dibuja donde está: el de
 * `cerca` con la ventana de su sitio, el nómada siempre, en su vuelta (hogares.ts `fuera`, como en el polo).
 */
export const FUERA = 2;
const TRATOS_S = 0.25;

interface Animal {
  /** `<kind>:0:<member>` (one family per kind), or `<kind>:padre:<k>` for the father away and his group. */
  readonly id: string;
  readonly rol: string;
  readonly f: FiguraMorfologica;
  readonly especie: string;
  readonly largo: number;
  readonly cria: boolean;
  readonly hogar: Hogar;
  /** The father away from home (and his group), and his place on his loop. */
  readonly fuera?: Fuera;
  readonly fase?: number;
  /** Its own spot in the home, and where it wanders to now. */
  readonly base: { x: number; z: number };
  p: { x: number; z: number };
  meta: { x: number; z: number };
  espera: number;
  /** A nomad's height as drawn (twice its real size outside), and his loop round the tree-buildings he does not fit under. */
  alto?: number;
  camino?: (tMin: number, fase?: number) => { x: number; z: number };
  /** The way he is on back to his loop after a charge. */
  vuelta?: { x: number; z: number }[];
}

export class FaunaLengai {
  readonly root = new THREE.Group();
  private animales: Animal[] = [];
  private readonly tratos = new TratosHumano(
    TRATOS_LENGAI,
    Object.fromEntries(FAUNA_LENGAI.map((f) => [f.id, `${f.una ? "una" : "un"} ${f.nombre.toLowerCase()}`])),
    () => undefined,
    (sp, p) => this.puede(sp, p.x, p.z),
  );
  private tratosT = 0;
  private ultimas: ReturnType<TratosHumano["paso"]>["acciones"] = new Map();
  aviso: string | undefined;
  private t = 0;

  constructor(private readonly o: { say(t: string, s?: number): void; golpe?(g: Golpe): void; estacion(): Opciones }) {
    this.root.name = "fauna-lengai";
  }

  /** Can its kind be at this point (this season's waterhole)? */
  puede(sp: string, x: number, z: number): boolean {
    return (LUGARES_DE[sp] ?? []).includes(lugar(x, z, this.o.estacion()));
  }

  /** The families whose home is in this section's window. */
  poner(v: Ventana): void {
    // The nomads stay (they go round the whole sabana); the rest are the window's.
    for (const a of this.animales) {
      if (a.fuera?.modo === "nomada") continue;
      this.root.remove(a.f.root);
      a.f.dispose();
    }
    this.animales = this.animales.filter((a) => a.fuera?.modo === "nomada");
    this.tratos.calma();
    for (const h of HOGARES_LENGAI) {
      const m = morfologia(h.especie);
      if (!m) continue;
      for (const fu of h.fuera)
        [{ rol: fu.rol, escala: fu.escala }, ...(fu.grupo ?? [])].forEach((mi, k) => {
          const id = `${h.especie}:padre:${k}`;
          if (fu.modo === "nomada" ? this.animales.some((a) => a.id === id) : !dentro(v, fu.x, fu.z)) return;
          const f = new FiguraMorfologica(m, { escala: FUERA * mi.escala });
          const largo = m.largo.valor * FUERA * mi.escala;
          const fase = fu.ruta ? (-k * largo * 1.6) / fu.ruta.r : 0;
          // A nomad's way round the tree-buildings where he does not fit, worked out once for his height (hogares.ts caminoNomada).
          const alto = fu.modo !== "nomada" ? undefined : ALTO_NOMADA_M[h.especie] !== undefined ? ALTO_NOMADA_M[h.especie]! * FUERA * mi.escala : 1.1 * new THREE.Box3().setFromObject(f.root).getSize(new THREE.Vector3()).y;
          const camino = alto !== undefined ? caminoNomada(fu, alto) : undefined;
          const p0 = camino ? camino(this.t / 60, fase) : dondeFuera(fu, this.t / 60, fase);
          const p = fu.modo === "cerca" ? { x: p0.x + k * largo * 0.8, z: p0.z + k * largo * 0.3 } : p0;
          this.animales.push({ id, rol: mi.rol, f, especie: h.especie, largo, cria: false, hogar: h, fuera: fu, fase, base: p, p: { ...p }, meta: { ...p }, espera: 4 + 8 * h01(k, h.z), ...(camino ? { alto, camino } : {}) });
          this.root.add(f.root);
        });
      if (!dentro(v, h.x, h.z)) continue;
      h.miembros.forEach((mi, i) => {
        const f = new FiguraMorfologica(m, { escala: FUERA * mi.escala });
        const p = sitioMiembro(h, i);
        this.animales.push({ id: `${h.especie}:0:${i}`, rol: mi.rol, f, especie: h.especie, largo: m.largo.valor * FUERA * mi.escala, cria: mi.escala < 0.5, hogar: h, base: p, p: { ...p }, meta: { ...p }, espera: 2 + 6 * h01(i, h.x) });
        this.root.add(f.root);
      });
    }
  }

  /** The Fauna window: every member of every family, where it is now (at home if not drawn). */
  lista(): { id: string; especie: string; rol: string; familia: number; x: number; z: number; donde: "casa" | "cerca" | "nomada"; vivo: boolean }[] {
    return HOGARES_LENGAI.flatMap((h) => [
      ...h.miembros.map((mi, i) => {
        const id = `${h.especie}:0:${i}`;
        const a = this.animales.find((q) => q.id === id);
        const p = a?.p ?? sitioMiembro(h, i);
        return { id, especie: h.especie, rol: mi.rol, familia: 0, x: p.x, z: p.z, donde: "casa" as const, vivo: !!a };
      }),
      ...h.fuera.flatMap((fu) =>
        [{ rol: fu.rol }, ...(fu.grupo ?? [])].map((mi, k) => {
          const id = `${h.especie}:padre:${k}`;
          const a = this.animales.find((q) => q.id === id);
          const p = a?.p ?? dondeFuera(fu, this.t / 60, a?.fase ?? 0);
          return { id, especie: h.especie, rol: mi.rol, familia: -1, x: p.x, z: p.z, donde: fu.modo, vivo: !!a };
        }),
      ),
    ]);
  }

  posDe(id: string): { x: number; y: number; z: number } | undefined {
    const a = this.animales.find((q) => q.id === id);
    if (a) return { x: a.p.x, y: a.f.root.position.y, z: a.p.z };
    const f = this.lista().find((q) => q.id === id);
    return f ? { x: f.x, y: 0, z: f.z } : undefined;
  }

  seres(): { nombre: string; clase: "animal"; especie: string; x: number; y: number; z: number; objeto: THREE.Object3D; largoM: number }[] {
    return this.animales.map((a) => ({ nombre: FAUNA_LENGAI.find((f) => f.id === a.especie)?.nombre ?? a.especie, clase: "animal" as const, especie: a.especie, x: a.p.x, y: a.f.root.position.y, z: a.p.z, objeto: a.f.root, largoM: a.largo }));
  }

  /** A new spot to wander to, inside its home and where its kind can be; the young keep near their mother. */
  private nuevaMeta(a: Animal, i: number): void {
    const madre = this.animales.find((q) => q.hogar === a.hogar && !q.cria && !q.fuera);
    // A father away keeps round his own spot; the young near their mother; the rest in the home.
    const casa = a.fuera ? { x: a.base.x, z: a.base.z, areaM: 15 } : a.hogar;
    const c = a.cria && madre ? madre.p : casa;
    const r = a.cria ? 3 + a.largo : casa.areaM * 0.8;
    for (let k = 0; k < 8; k++) {
      const ang = h01(this.t * 0.37 + k, i) * Math.PI * 2;
      const d = Math.sqrt(h01(i, this.t * 0.21 + k)) * r;
      const x = c.x + Math.cos(ang) * d;
      const z = c.z + Math.sin(ang) * d;
      if (this.puede(a.especie, x, z) && Math.hypot(x - casa.x, z - casa.z) < casa.areaM) {
        a.meta = { x, z };
        return;
      }
    }
    a.meta = { ...a.base };
  }

  frame(dt: number, ella: { x: number; y: number; z: number; nada: boolean; volando: boolean }, seDefiende = false): void {
    this.t += dt;
    this.tratosT += dt;
    const est = this.o.estacion();
    if (this.tratosT >= TRATOS_S) {
      const near: AnimalCerca[] = [];
      this.animales.forEach((a, id) => {
        if (!alcanzaEnAltura({ ellaY: ella.y, ellaVuela: ella.volando, animalY: a.f.root.position.y, largoM: a.largo, animalVuela: false, escala: FUERA })) return;
        if (Math.hypot(a.p.x - ella.x, a.p.z - ella.z) > this.tratos.alcance(a.especie, FUERA)) return;
        near.push({ id, especie: a.especie, x: a.p.x, z: a.p.z, escala: FUERA, vinculo: 0, hambre: 0.2 + 0.6 * h01(id, Math.floor(this.t / 120)), radio: a.largo / 2 });
      });
      const r = this.tratos.paso(this.tratosT, { x: ella.x, z: ella.z, medio: ella.nada ? "agua" : "tierra", seDefiende }, near);
      this.tratosT = 0;
      this.ultimas = r.acciones;
      for (const g of r.golpes) this.o.golpe?.(g);
      if (r.mensajes.length) this.o.say(r.mensajes[r.mensajes.length - 1]!, 5);
      this.aviso = r.aviso;
    }
    this.animales.forEach((a, id) => {
      const g = a.f.root;
      const ac = this.ultimas.get(id);
      let gesto: GestoId = "andar";
      if (ac) {
        if (ac.hacia && ac.speed > 0) {
          const dx = ac.hacia.x - a.p.x;
          const dz = ac.hacia.z - a.p.z;
          const d = Math.hypot(dx, dz) || 1;
          const paso = Math.min(d, ac.speed * dt);
          const antes = a.p;
          a.p = { x: a.p.x + (dx / d) * paso, z: a.p.z + (dz / d) * paso };
          // A nomad bull charging or fleeing does not go into a building where he does not fit either.
          if (a.alto !== undefined) a.p = rodeaEdificios(a.p, a.alto, antes, paso);
          g.rotation.y = Math.atan2(dx, dz);
        } else g.rotation.y = Math.atan2(ac.encara.x - a.p.x, ac.encara.z - a.p.z);
        gesto = ac.fase === "amenaza" || ac.fase === "vigila" ? "alerta" : ac.fase === "carga" || ac.fase === "huye" || ac.fase === "ataca" ? "correr" : ac.fase === "carino" || ac.fase === "tolera" ? "calma" : gesto;
        a.meta = { ...a.p };
      } else if (a.fuera?.modo === "nomada") {
        // A nomad father on his loop (hogares.ts dondeFuera), facing the way he goes.
        const antes = a.p;
        // Round the tree-buildings where he does not fit under their floors (caminoNomada); after a charge, back onto it at a
        // trot by a clear way round them (pasoHacia).
        const camino = a.camino?.(this.t / 60, a.fase ?? 0) ?? dondeFuera(a.fuera, this.t / 60, a.fase ?? 0);
        if (a.alto === undefined) a.p = camino;
        else ({ p: a.p, ruta: a.vuelta } = pasoHacia(a.p, camino, a.alto, 2 * FUERA * Math.max(dt, 1 / 60), a.vuelta));
        if (Math.hypot(a.p.x - antes.x, a.p.z - antes.z) > 1e-4) g.rotation.y = Math.atan2(a.p.x - antes.x, a.p.z - antes.z);
        else gesto = "calma";
      } else {
        // Its own day: walk to a spot of its home, stop there to graze, browse or rest, then another.
        const dx = a.meta.x - a.p.x;
        const dz = a.meta.z - a.p.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.3) {
          const v = (a.cria ? 0.9 : 0.6) * FUERA * (a.especie === "elefante-africano" || a.especie === "jirafa" ? 1.2 : 1);
          const paso = Math.min(d, v * dt);
          const nx = a.p.x + (dx / d) * paso;
          const nz = a.p.z + (dz / d) * paso;
          if (this.puede(a.especie, nx, nz)) a.p = { x: nx, z: nz };
          else a.meta = { ...a.p };
          g.rotation.y = Math.atan2(dx, dz);
        } else {
          a.espera -= dt;
          // The lions mostly rest (some 20 h a day); the grazers eat; now and then they look round.
          gesto = a.especie === "leon" || a.especie === "hipopotamo" ? "calma" : Math.sin(this.t * 0.4 + id) > -0.3 ? "comer" : "alerta";
          if (a.espera <= 0) {
            this.nuevaMeta(a, id);
            a.espera = (a.especie === "leon" ? 30 : 8) + 14 * h01(id, this.t);
          }
        }
      }
      const s = sueloLengai(a.p.x, a.p.z, est) ?? 0;
      const w = aguaLengai(a.p.x, a.p.z, est);
      let y = s;
      const gestos = a.f.m.movimiento.gestos;
      if (w !== undefined && w - s > 0.3) {
        // In the water: the hippos with only eyes, ears and nostrils out; the rest wade.
        y = a.especie === "hipopotamo" ? w - a.largo * 0.16 : s;
        if (a.especie === "hipopotamo" && gestos.includes("nadar") && gesto === "andar") gesto = "nadar";
      }
      if (!gestos.includes(gesto)) gesto = gestos.includes("andar") ? "andar" : gestos[0]!;
      g.position.set(a.p.x, y, a.p.z);
      a.f.animar(gesto, this.t);
    });
  }

  dispose(): void {
    for (const a of this.animales) a.f.dispose();
    this.animales = [];
  }
}
