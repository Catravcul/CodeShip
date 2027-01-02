import * as THREE from "three";
import type { FaunaRetable } from "./duelos-fauna";
import type { MedioReto, Retable } from "@modules/duelo-amistoso/application/fauna";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { TratosHumano, alcanzaEnAltura, type AnimalCerca, type Golpe } from "@modules/fauna/application/tratos-humano";
import { dondeFuera, type Fuera } from "@modules/polo/domain/hogares";
import { FAUNA_SAB_MAP, TRATOS_SAB_MAP, nombreFauna } from "@modules/sabana/data/fauna";
import { ESCALA_FUERA, HABITATS, enClaro, puedeEstar, sitioDe, type Habitat } from "@modules/sabana/domain/habitats";

/**
 * LOS ANIMALES DE LA SABANA NUEVA: UNA FAMILIA POR ESPECIE, EN SU HÁBITAT (modules/sabana/domain/habitats.ts). El mapa es
 * de 8 km y las familias están lejos unas de otras, así que cada una se dibuja solo cuando ella anda cerca de su hogar (y
 * el padre que vive aparte, cuando anda cerca de él); más lejos no cuestan nada y la ventana de Fauna las enseña en su
 * sitio. Cada miembro, con su figura de la librería (fauna/data/morfologia) al ×2 de fuera (reglas.md §6.3) y a su
 * tamaño de cría. Cómo la tratan: fauna/application/tratos-humano.ts con los tratos de la sabana del Serengeti.
 */
export const FUERA = ESCALA_FUERA;
/** A grown one is «with young» when one of its own group's is within this, m (as in sanctuary 1: s1-tratos.ts). */
const CRIAS_M = 60;
const TRATOS_S = 0.25;
const VER_S = 0.5;

/** A cheap hash, 0 … 1. */
const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** One that threatened her goes on being a threat while it is this near her, m (a lion's comes at some 40). */
const AMENAZA_M = 55;

/** Where the friendly duel with each kind is played; the rest, on land. */
const MEDIO: Readonly<Record<string, MedioReto>> = { hipopotamo: "ambos", "cocodrilo-nilo": "ambos" };

interface Animal {
  /** `<kind>:0:<member>`, or `<kind>:padre:<k>` for the father away and his group. */
  readonly id: string;
  /** Its own number, never reused: its dealings with her are kept by it, whoever else comes and goes. */
  readonly n: number;
  /** Its group: the family at home, or the father's. */
  readonly grupo: string;
  readonly rol: string;
  readonly f: FiguraMorfologica;
  readonly especie: string;
  readonly largo: number;
  readonly cria: boolean;
  readonly hogar: Habitat;
  readonly fuera?: Fuera;
  readonly fase?: number;
  readonly base: { x: number; z: number };
  p: { x: number; z: number };
  meta: { x: number; z: number };
  espera: number;
}

export interface MundoFauna {
  say(t: string, s?: number): void;
  golpe?(g: Golpe): void;
  suelo(x: number, z: number): number;
  /** The water's top at a point this season, or undefined. */
  agua(x: number, z: number): number | undefined;
  pend(x: number, z: number): number;
  /** A tree's trunk stands at this point: they go round it. */
  tronco(x: number, z: number): boolean;
  /** Inside the barrier of the map: none leaves it. */
  dentro(x: number, z: number): boolean;
  /** From how far a family of a 2.5 m animal is drawn, m (bigger kinds from farther, up to twice; smaller from nearer). */
  readonly alcance: number;
  /** Each animal's figure as it is made: the scene dresses it its own way (the clouds' shade). */
  vestir?(figura: THREE.Object3D): void;
}

export class FaunaSabana implements FaunaRetable {
  readonly root = new THREE.Group();
  private animales: Animal[] = [];
  private readonly vivos = new Set<string>();
  private readonly tratos = new TratosHumano(
    TRATOS_SAB_MAP,
    Object.fromEntries(FAUNA_SAB_MAP.map((f) => [f.id, `${f.una ? "una" : "un"} ${f.nombre.toLowerCase()}`])),
    () => undefined,
    (sp, p) => this.puede(sp, p.x, p.z),
  );
  private tratosT = 0;
  private verT = VER_S;
  private ultimas: ReturnType<TratosHumano["paso"]>["acciones"] = new Map();
  aviso: string | undefined;
  /** The grown ones that have threatened her or come at her, while they are still near her. */
  private readonly amenazan = new Set<Animal>();
  /** Whether some animal threatens her: also while someone guards her (`observa`) and it is still there. */
  get amenaza(): boolean {
    return this.amenazan.size > 0;
  }
  /** The friendly duels (src/duelos-fauna.ts): her bond with each kind, nobody minds her while she is in one, and those it draws. */
  vinculo: (especie: string) => number = () => 0;
  quieto = false;
  ocultos: ReadonlySet<string> = new Set();
  private t = 0;
  private cuenta = 0;

  constructor(private readonly o: MundoFauna) {
    this.root.name = "fauna-sabana";
  }

  /** Can its kind be at this point, this season? */
  puede(sp: string, x: number, z: number): boolean {
    if (!this.o.dentro(x, z) || this.o.tronco(x, z)) return false;
    const s = this.o.suelo(x, z);
    const w = this.o.agua(x, z);
    return puedeEstar(sp, { hondo: w === undefined ? undefined : w - s, pend: this.o.pend(x, z), claro: enClaro(x, z) });
  }

  /** From how far a kind's family is drawn: by its size. */
  private alcanceDe(especie: string): number {
    const l = morfologia(especie)?.largo.valor ?? 2.5;
    return this.o.alcance * Math.min(2, Math.max(0.6, l / 2.5));
  }

  /** Where the k-th of a father's group is now: the others follow him along the loop, or stand by him. */
  private dePadre(fu: Fuera, k: number, largo: number): { fase: number; p: { x: number; z: number } } {
    const fase = fu.ruta ? (-k * largo * 1.6) / fu.ruta.r : 0;
    const p0 = dondeFuera(fu, this.t / 60, fase);
    return { fase, p: fu.modo === "cerca" ? { x: p0.x + k * largo * 0.8, z: p0.z + k * largo * 0.3 } : p0 };
  }

  /** The season changed (the water rose or fell): whoever is left where its kind cannot be moves on now. */
  inquietar(): void {
    for (const a of this.animales) a.espera = 0;
  }

  /** Draws the groups she is near and lets go of those she left behind (with slack, so that none flickers at the edge). */
  private ver(ella: { x: number; z: number }): void {
    for (const h of HABITATS) {
      const m = morfologia(h.especie);
      if (!m) continue;
      const r = this.alcanceDe(h.especie);
      const grupos: { id: string; x: number; z: number; poner(): void }[] = [
        {
          id: `${h.especie}:0`,
          x: h.x,
          z: h.z,
          poner: () =>
            h.miembros.forEach((mi, i) => {
              // Its own figure where its kind has more than one (the ostrich hen and the young, brown and shorter).
              const mm = (mi.figura ? morfologia(mi.figura) : undefined) ?? m;
              const f = new FiguraMorfologica(mm, { escala: FUERA * mi.escala });
              this.o.vestir?.(f.root);
              const p = sitioDe(h, i);
              this.animales.push({ id: `${h.especie}:0:${i}`, n: this.cuenta++, grupo: `${h.especie}:0`, rol: mi.rol, f, especie: h.especie, largo: mm.largo.valor * FUERA * mi.escala, cria: mi.escala < 0.5, hogar: h, base: p, p: { ...p }, meta: { ...p }, espera: 2 + 6 * h01(i, h.x) });
              this.root.add(f.root);
            }),
        },
        ...h.fuera.map((fu) => {
          const c = dondeFuera(fu, this.t / 60);
          return {
            id: `${h.especie}:padre`,
            x: c.x,
            z: c.z,
            poner: () =>
              [{ rol: fu.rol, escala: fu.escala }, ...(fu.grupo ?? [])].forEach((mi, k) => {
                const f = new FiguraMorfologica(m, { escala: FUERA * mi.escala });
                this.o.vestir?.(f.root);
                const largo = m.largo.valor * FUERA * mi.escala;
                const { fase, p } = this.dePadre(fu, k, largo);
                this.animales.push({ id: `${h.especie}:padre:${k}`, n: this.cuenta++, grupo: `${h.especie}:padre`, rol: mi.rol, f, especie: h.especie, largo, cria: false, hogar: h, fuera: fu, fase, base: p, p: { ...p }, meta: { ...p }, espera: 4 + 8 * h01(k, h.z) });
                this.root.add(f.root);
              }),
          };
        }),
      ];
      for (const g of grupos) {
        const d = Math.hypot(g.x - ella.x, g.z - ella.z);
        if (!this.vivos.has(g.id) && d < r) {
          this.vivos.add(g.id);
          g.poner();
        } else if (this.vivos.has(g.id) && d > r * 1.25) {
          this.vivos.delete(g.id);
          for (const a of this.animales) {
            if (a.grupo !== g.id) continue;
            this.root.remove(a.f.root);
            a.f.dispose();
          }
          // The dealings go by each animal's own number: those of the ones that stay are untouched.
          this.animales = this.animales.filter((a) => a.grupo !== g.id);
        }
      }
    }
  }

  /** The Fauna window: every member of every family, where it is now (at home if not drawn). */
  lista(): { id: string; especie: string; rol: string; familia: number; x: number; z: number; donde: "casa" | "cerca" | "nomada"; vivo: boolean }[] {
    return HABITATS.flatMap((h) => [
      ...h.miembros.map((mi, i) => {
        const id = `${h.especie}:0:${i}`;
        const a = this.animales.find((q) => q.id === id);
        const p = a?.p ?? sitioDe(h, i);
        return { id, especie: h.especie, rol: mi.rol, familia: 0, x: p.x, z: p.z, donde: "casa" as const, vivo: !!a };
      }),
      ...h.fuera.flatMap((fu) =>
        [{ rol: fu.rol, escala: fu.escala }, ...(fu.grupo ?? [])].map((mi, k) => {
          const id = `${h.especie}:padre:${k}`;
          const a = this.animales.find((q) => q.id === id);
          // Not drawn: where it will appear, the same sum.
          const p = a?.p ?? this.dePadre(fu, k, (morfologia(h.especie)?.largo.valor ?? 2.5) * FUERA * mi.escala).p;
          return { id, especie: h.especie, rol: mi.rol, familia: -1, x: p.x, z: p.z, donde: fu.modo, vivo: !!a };
        }),
      ),
    ]);
  }

  posDe(id: string): { x: number; y: number; z: number } | undefined {
    const a = this.animales.find((q) => q.id === id);
    if (a) return { x: a.p.x, y: a.f.root.position.y, z: a.p.z };
    const f = this.lista().find((q) => q.id === id);
    return f ? { x: f.x, y: this.o.suelo(f.x, f.z), z: f.z } : undefined;
  }

  seres(): { nombre: string; clase: "animal"; especie: string; x: number; y: number; z: number; objeto: THREE.Object3D; largoM: number }[] {
    return this.animales.map((a) => ({ nombre: nombreFauna(a.especie), clase: "animal" as const, especie: a.especie, x: a.p.x, y: a.f.root.position.y, z: a.p.z, objeto: a.f.root, largoM: a.largo }));
  }

  retables(): Retable[] {
    return this.animales.map((a) => ({ id: a.id, especie: a.especie, nombre: nombreFauna(a.especie), ...(a.f.m.id === a.especie ? {} : { figura: a.f.m.id }), una: !!FAUNA_SAB_MAP.find((f) => f.id === a.especie)?.una, medio: MEDIO[a.especie] ?? "tierra", grupo: a.grupo, cria: a.cria, largo: a.largo, x: a.p.x, y: a.f.root.position.y, z: a.p.z }));
  }
  especiesRetables(): string[] {
    return [...new Set(HABITATS.map((h) => h.especie))];
  }
  avisa(especie: string): number {
    return (TRATOS_SAB_MAP[especie]?.avisoM ?? 0) * FUERA;
  }
  deja(id: string, x: number, z: number): void {
    const a = this.animales.find((q) => q.id === id);
    if (!a || !this.puede(a.especie, x, z)) return;
    a.p = { x, z };
    a.meta = { x, z };
  }

  /** Its clock, real minutes: where the fathers away are on their loops (domain/habitats.ts `juntoAFauna`). */
  get minutos(): number {
    return this.t / 60;
  }

  /** How many are drawn now (the live checks). */
  get dibujados(): number {
    return this.animales.length;
  }

  /** A new spot to wander to, inside its home and where its kind can be; the young keep near their mother. */
  private nuevaMeta(a: Animal, i: number): void {
    const madre = this.animales.find((q) => q.hogar === a.hogar && !q.cria && !q.fuera);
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

  /**
   * `observa`: she is following one of them from the Fauna window, carried along at its side without a step of her own.
   * They take her for no one (else a followed gazelle would flee from her for ever, she always as near); when she
   * moves, the following ends and they deal with her again. `quietaCon`: the kind whose family the Mapa has just left
   * her by, while she stays there (habitats.ts `sigueQuieta`): those take her for no one; the rest, as ever.
   */
  frame(dt: number, ella: { x: number; y: number; z: number; nada: boolean; volando: boolean }, seDefiende = false, observa = false, quietaCon?: string): void {
    this.t += dt;
    this.tratosT += dt;
    this.verT += dt;
    if (this.verT >= VER_S) {
      this.verT = 0;
      this.ver(ella);
    }
    for (const a of this.amenazan) if (!this.animales.includes(a) || Math.hypot(a.p.x - ella.x, a.p.z - ella.z) > AMENAZA_M) this.amenazan.delete(a);
    if (observa || this.quieto) {
      if (this.ultimas.size || this.aviso) {
        this.tratos.calma();
        this.ultimas = new Map();
        this.aviso = undefined;
      }
      this.tratosT = 0;
    } else if (this.tratosT >= TRATOS_S) {
      const near: AnimalCerca[] = [];
      this.animales.forEach((a) => {
        const id = a.n;
        if (a.especie === quietaCon) return;
        if (!alcanzaEnAltura({ ellaY: ella.y, ellaVuela: ella.volando, animalY: a.f.root.position.y, largoM: a.largo, animalVuela: false, escala: FUERA })) return;
        if (Math.hypot(a.p.x - ella.x, a.p.z - ella.z) > this.tratos.alcance(a.especie, FUERA)) return;
        // With young: a grown one of a group whose young are near it (the leopard by her cubs, the pack by its den).
        const conCrias = !a.cria && this.animales.some((q) => q.cria && q.grupo === a.grupo && Math.hypot(q.p.x - a.p.x, q.p.z - a.p.z) < CRIAS_M);
        near.push({ id, especie: a.especie, x: a.p.x, z: a.p.z, escala: FUERA, vinculo: this.vinculo(a.especie), conCrias, hambre: 0.2 + 0.6 * h01(id, Math.floor(this.t / 120)), radio: a.largo / 2 });
      });
      const r = this.tratos.paso(this.tratosT, { x: ella.x, z: ella.z, medio: ella.nada ? "agua" : "tierra", seDefiende }, near);
      this.tratosT = 0;
      this.ultimas = r.acciones;
      this.amenazan.clear();
      this.animales.forEach((a) => {
        const fase = this.ultimas.get(a.n)?.fase;
        if (fase === "amenaza" || fase === "carga" || fase === "ataca") this.amenazan.add(a);
      });
      for (const g of r.golpes) this.o.golpe?.(g);
      if (r.mensajes.length) this.o.say(r.mensajes[r.mensajes.length - 1]!, 5);
      this.aviso = r.aviso;
    }
    this.animales.forEach((a) => {
      const id = a.n;
      const g = a.f.root;
      const ac = this.ultimas.get(id);
      // Left where its kind cannot be (the water rose or fell, a trunk where it appeared): any step out is good.
      const atrapado = !this.puede(a.especie, a.p.x, a.p.z);
      const delAgua = a.especie === "hipopotamo" || a.especie === "cocodrilo-nilo";
      let gesto: GestoId = "andar";
      if (ac) {
        if (ac.hacia && ac.speed > 0) {
          const dx = ac.hacia.x - a.p.x;
          const dz = ac.hacia.z - a.p.z;
          const d = Math.hypot(dx, dz) || 1;
          const paso = Math.min(d, ac.speed * dt);
          const nx = a.p.x + (dx / d) * paso;
          const nz = a.p.z + (dz / d) * paso;
          // A charge or a flight stops at the water, the cliff, a building's clearing or the barrier.
          if (atrapado || this.puede(a.especie, nx, nz)) a.p = { x: nx, z: nz };
          g.rotation.y = Math.atan2(dx, dz);
        } else g.rotation.y = Math.atan2(ac.encara.x - a.p.x, ac.encara.z - a.p.z);
        gesto = ac.fase === "amenaza" || ac.fase === "vigila" ? "alerta" : ac.fase === "carga" || ac.fase === "huye" || ac.fase === "ataca" ? "correr" : ac.fase === "carino" || ac.fase === "tolera" ? "calma" : gesto;
        a.meta = { ...a.p };
      } else if (a.fuera?.modo === "nomada") {
        // A nomad father on his loop, facing the way he goes; after a charge, back onto it at a walk.
        const camino = dondeFuera(a.fuera, this.t / 60, a.fase ?? 0);
        const dx = camino.x - a.p.x;
        const dz = camino.z - a.p.z;
        const d = Math.hypot(dx, dz);
        const paso = Math.min(d, 2.4 * FUERA * dt);
        if (d > 1e-3) {
          a.p = { x: a.p.x + (dx / d) * paso, z: a.p.z + (dz / d) * paso };
          g.rotation.y = Math.atan2(dx, dz);
        }
        if (paso / Math.max(dt, 1e-3) < 0.05) gesto = "calma";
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
          if (atrapado || this.puede(a.especie, nx, nz)) a.p = { x: nx, z: nz };
          else a.meta = { ...a.p };
          g.rotation.y = Math.atan2(dx, dz);
        } else {
          a.espera = atrapado ? 0 : a.espera - dt;
          // The lions mostly rest (some 20 h a day), like the hippos by day and the crocodiles in the sun; the grazers eat;
          // now and then they look round.
          gesto = a.especie === "leon" || delAgua ? "calma" : Math.sin(this.t * 0.4 + id) > -0.3 ? "comer" : "alerta";
          if (a.espera <= 0) {
            this.nuevaMeta(a, id);
            a.espera = (a.especie === "leon" || delAgua ? 30 : 8) + 14 * h01(id, this.t);
          }
        }
      }
      const s = this.o.suelo(a.p.x, a.p.z);
      const w = this.o.agua(a.p.x, a.p.z);
      let y = s;
      const gestos = a.f.m.movimiento.gestos;
      if (w !== undefined && w - s > 0.3 && delAgua) {
        // In the water: the hippo with only eyes, ears and nostrils out; the crocodile, its back awash. Neither under the bed.
        y = Math.max(s, w - a.largo * (a.especie === "hipopotamo" ? 0.16 : 0.035));
        if (gestos.includes("nadar") && gesto === "andar") gesto = "nadar";
      }
      if (!gestos.includes(gesto)) gesto = gestos.includes("andar") ? "andar" : gestos[0]!;
      g.position.set(a.p.x, y, a.p.z);
      g.visible = !this.ocultos.has(a.id);
      a.f.animar(gesto, this.t);
    });
  }

  dispose(): void {
    for (const a of this.animales) a.f.dispose();
    this.animales = [];
    this.vivos.clear();
  }
}
