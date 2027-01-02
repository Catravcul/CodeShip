import * as THREE from "three";
import type { FaunaRetable } from "./duelos-fauna";
import type { MedioReto, Retable } from "@modules/duelo-amistoso/application/fauna";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { TratosHumano, alcanzaEnAltura, type AnimalCerca, type Golpe } from "@modules/fauna/application/tratos-humano";
import { FAUNA_POLO, FUERA_POLO, type MedioPolo } from "@modules/polo/data/hinlopen";
import { TRATOS_POLO } from "@modules/polo/data/tratos-polo";
import { bordeAlkefjellet, h01, lugar, suelo as sueloPolo, agua as aguaPolo, type Opciones } from "@modules/polo/domain/hielo";
import { dentro, type Ventana } from "@modules/compartimentos/domain/compartimentos";
import type { SeccionPolo } from "@modules/polo/domain/secciones";
import { apartar, centroFamilia, dondeFuera, hogaresPolo, marAbierto, type Fuera } from "@modules/polo/domain/hogares";

/**
 * LOS ANIMALES DEL POLO: UNA FAMILIA POR ESPECIE, EN SU HOGAR (Berón 2026-12-17 14:58: «solo una familia por cada animal,
 * pues así cada familia tiene su hogar»). Quién forma cada familia y dónde vive: polo/domain/hogares.ts. Se dibujan las
 * familias cuyo hogar cae en la ventana de su sección (compartimentos), cada miembro con su figura de la librería
 * (fauna/data/morfologia) al ×2 de fuera (reglas.md §6.3) y a su tamaño de cría. Cómo la tratan: fauna/application/
 * tratos-humano.ts con polo/data/tratos-polo.ts (la osa con oseznos acecha y ataca de verdad).
 */
export const FUERA = FUERA_POLO;

/** One animal in the Fauna window. */
export interface FichaAnimal {
  readonly id: string;
  readonly especie: string;
  readonly rol: string;
  /** Its family in the home's pack (0 the first); −1 the father's group away. */
  readonly familia: number;
  readonly x: number;
  readonly z: number;
  /** At home, or its father away: near it or roaming. */
  readonly donde: "casa" | "cerca" | "nomada";
  /** Drawn now (its home in her window, or a nomad). */
  readonly vivo: boolean;
}
const TRATOS_S = 0.25;

/** Where the friendly duel with each is played (those of the cliff come down to her). */
const MEDIO: Readonly<Record<MedioPolo, MedioReto>> = { agua: "agua", anfibio: "ambos", hielo: "tierra", tierra: "tierra", acantilado: "tierra", aire: "aire" };
/** Said with «la». */
const UNA: ReadonlySet<string> = new Set(["foca-anillada", "orca", "ballena", "morsa", "beluga", "gaviota-marfil"]);
const CRIA = /cría|osezn|cachorr|pollo|pollit|ternero/i;

interface Animal {
  /** Stable while it lives: `<kind>:<n>` for the family at home, `<kind>:padre` for the father away. */
  readonly id: string;
  readonly rol: string;
  /** A father away (phase 2): his spot or his loop. */
  readonly fuera?: Fuera;
  /** His place behind the first of his group on the loop, rad. */
  readonly fase?: number;
  readonly f: FiguraMorfologica;
  readonly especie: string;
  readonly medio: MedioPolo;
  readonly largo: number;
  c: { x: number; z: number };
  readonly r: number;
  a: number;
  v: number;
  /** The height it keeps (a ledge, its flight). */
  readonly alto?: number;
  p: { x: number; z: number };
  /** What it does now. */
  gesto?: GestoId;
}

export class FaunaPolo implements FaunaRetable {
  readonly root = new THREE.Group();
  private animales: Animal[] = [];
  private readonly tratos = new TratosHumano(
    TRATOS_POLO,
    Object.fromEntries(FAUNA_POLO.map((f) => [f.id, `${UNA.has(f.id) ? "una" : "un"} ${f.nombre.toLowerCase().replace(/ de svalbard$/, "")}`])),
    () => undefined,
    (sp, p) => this.habitat(sp, p.x, p.z),
  );
  private tratosT = 0;
  private ultimas: ReturnType<TratosHumano["paso"]>["acciones"] = new Map();
  aviso: string | undefined;
  private t = 0;

  /** Her bond with a kind (the friendly duels, polo-santuario.ts): with enough of it they let her be. */
  vinculo: (especie: string) => number = () => 0;
  /** Nobody warns or charges now (a duel, a challenge). */
  quieto = false;
  /** Those someone else draws now (the ones in a friendly duel). */
  ocultos: ReadonlySet<string> = new Set();

  /** Where a father away is: on his loop (hogares.ts `dondeFuera`), round what this scenario has in it. */
  private fuera(f: Fuera, tMin: number, fase = 0): { x: number; z: number } {
    // (`apartar`, not `rodear`: out of one clearing he may be in its neighbour's, where two nearly meet)
    return f.modo === "nomada" && this.o.evita ? apartar(dondeFuera(f, tMin, fase), 0, this.o.evita) : dondeFuera(f, tMin, fase);
  }

  /** `evita`: what is not sea in this scenario, for the nomads to go round (the Terreno Polar: the clearings of its buildings and of its colossal's floe). */
  constructor(private readonly o: { say(t: string, s?: number): void; golpe?(g: Golpe): void; estacion(): Opciones & { araosEnCornisa: boolean; nidosGaviota: boolean }; evita?: readonly { readonly x: number; readonly z: number; readonly r: number }[] }) {

    this.root.name = "fauna-polo";
  }

  private medioDe(sp: string): MedioPolo {
    const m = FAUNA_POLO.find((f) => f.id === sp)?.medio ?? "hielo";
    // Out of the breeding season the guillemots live at sea.
    return m === "acantilado" && !this.o.estacion().araosEnCornisa ? "agua" : m;
  }

  /** Can its kind be at this point? */
  habitat(sp: string, x: number, z: number): boolean {
    const l = lugar(x, z);
    switch (this.medioDe(sp)) {
      case "agua":
        return l === "mar" && (sueloPolo(x, z, this.o.estacion()) ?? 0) < -1.5;
      case "anfibio":
        return l === "mar" || l === "tempano" || l === "banquisa" || l === "playa" || l === "pedrera";
      case "hielo":
        return l === "tempano" || l === "banquisa" || l === "playa" || l === "pedrera";
      case "tierra":
        return l === "playa" || l === "pedrera";
      case "acantilado":
        return l === "pedrera" || l === "acantilado";
      case "aire":
        return true;
    }
  }

  /**
   * The families whose home is in this section's window: one family per kind (hogares.ts), each where it lives. The
   * section only decides which are drawn; nobody is placed anywhere else.
   */
  poner(_s: SeccionPolo, v: Ventana, _cerca?: { readonly x: number; readonly z: number }): void {
    // The nomads stay (they go round the whole polo); the rest are the window's.
    for (const a of this.animales) {
      if (a.fuera?.modo === "nomada") continue;
      this.root.remove(a.f.root);
      a.f.dispose();
    }
    this.animales = this.animales.filter((a) => a.fuera?.modo === "nomada");
    this.tratos.calma();
    const est = this.o.estacion();
    for (const H of hogaresPolo()) {
      const h = H;
      // Phase 2: the father away. A nomad, once and for good; one by the home, with the window.
      for (const fu of h.fuera) {
        const m = morfologia(h.especie);
        if (!m) continue;
        const medio = this.medioDe(h.especie);
        // He and his group (the walrus bulls, the beluga males, the orca father's pod), one behind the other.
        [{ rol: fu.rol, escala: fu.escala }, ...(fu.grupo ?? [])].forEach((mi, k) => {
          const id = `${h.especie}:padre:${k}`;
          if (fu.modo === "nomada" ? this.animales.some((a) => a.id === id) : !dentro(v, fu.x, fu.z)) return;
          const f = new FiguraMorfologica(m, { escala: FUERA * mi.escala });
          const largo = m.largo.valor * FUERA * mi.escala;
          const fase = fu.ruta ? (-k * largo * 1.6) / fu.ruta.r : 0;
          const p0 = this.fuera(fu, this.t / 60, fase);
          const p = fu.modo === "cerca" ? { x: p0.x + (k % 3) * largo * 0.5, z: p0.z + Math.floor(k / 3) * largo * 0.5 } : p0;
          // The walrus bulls lie on the beach; the seal male by his hole; the reindeer bull grazes round his spot.
          const r = fu.modo === "cerca" && h.especie === "reno" ? 6 : 0.01;
          this.animales.push({ id, rol: mi.rol, fuera: fu, fase, f, especie: h.especie, medio, largo, c: { x: p.x, z: p.z }, r, a: 0, v: r > 1 ? 0.3 : 0, p: { x: p.x + r, z: p.z } });
          this.root.add(f.root);
        });
      }
      // Each family of its pack (one, for the kinds that live alone), at its own place by the home.
      for (let fam = 0; fam < H.manada.familias; fam++) {
        const cf = centroFamilia(H, fam);
        if (!dentro(v, cf.x, cf.z)) continue;
        const h = { ...H, x: cf.x, z: cf.z, ...(cf.alto !== undefined ? { alto: cf.alto } : {}) };
        const m = morfologia(h.especie);
        if (!m) continue;
        const medio = this.medioDe(h.especie);
        const n = h.miembros.length;
        h.miembros.forEach((mi, i) => {
          const f = new FiguraMorfologica(m, { escala: FUERA * mi.escala });
          const largo = m.largo.valor * FUERA * mi.escala;
          const cria = mi.escala < 1;
          const sp = h.especie;
          const push = (a: Omit<Animal, "f" | "especie" | "largo" | "p" | "id" | "rol"> & { p?: { x: number; z: number } }) => {
            const p = a.p ?? { x: a.c.x + a.r * Math.cos(a.a), z: a.c.z + a.r * Math.sin(a.a) };
            this.animales.push({ id: `${sp}:${fam}:${i}`, rol: mi.rol, f, especie: sp, largo, ...a, p });
            this.root.add(f.root);
          };
          if (sp === "arao" && medio === "acantilado") {
            // On their bare ledge, side by side, the chick between them.
            const z = h.z + (i - (n - 1) / 2) * 0.9;
            push({ medio, c: { x: h.x, z }, r: 0.01, a: 0, v: 0, alto: h.alto! });
            return;
          }
          if (sp === "arao") {
            // Out of the breeding season, the family at sea below its cliff (the father with the chick, Gaston 1998).
            const mar = marAbierto(bordeAlkefjellet(h.z) + 30, h.z, 4);
            push({ medio: "agua", c: mar, r: 4 + i * 1.5, a: i, v: 0.5 });
            return;
          }
          if (sp === "gaviota-marfil") {
            // On their moss nest on the nunatak, facing out.
            const a = (i / n) * Math.PI * 2;
            const x = h.x + Math.cos(a) * 0.5;
            const z = h.z + Math.sin(a) * 0.5;
            push({ medio: "acantilado", c: { x, z }, r: 0.01, a: 0, v: 0, alto: (sueloPolo(x, z, est) ?? h.alto ?? 0) + 0.15 });
            return;
          }
          if (medio === "agua") {
            // The family swims together round its home: the same circle, one behind the other, the calf at its mother's side.
            const r = sp === "orca" ? 28 : sp === "ballena" ? 22 : 14;
            const lado = cria ? 1 + largo * 0.6 : 0;
            // (Round what this scenario has in the sea: the Terreno Polar's buildings are wide, and the whales' water is by three of them.)
            push({ medio, c: apartar(h, r + 3 + m.largo.valor * FUERA * 0.6, this.o.evita ?? []), r: r + lado, a: -i * (largo * 1.4) / r, v: sp === "ballena" ? 0.9 : 1.4 });
            return;
          }
          if (sp === "morsa") {
            // Lying packed together on their floe.
            push({ medio, c: { x: h.x + (i - 1) * largo * 0.45, z: h.z + (i % 2) * largo * 0.3 }, r: 0.01, a: 0, v: 0 });
            return;
          }
          if (sp === "oso-polar") {
            // At the den's mouth: in spring the mother lies and the cubs play round her; the rest of the year they keep by it.
            const bx = h.x + i * 0.8;
            const bz = h.z + (i - 1) * 2.5;
            push({ medio: "tierra", c: { x: bx, z: bz }, r: cria ? 2 : est.guaridas ? 0.01 : 4, a: i * 2, v: cria ? 0.6 : est.guaridas ? 0 : 0.35 });
            return;
          }
          if (sp === "foca-anillada") {
            // The mother by her hole, the pup on the lair (in spring inside it; we leave it out on top so it is seen).
            push({ medio, c: { x: h.x + (cria ? 2.5 : 0.8), z: h.z }, r: 0.01, a: 0, v: 0 });
            return;
          }
          // The fox and the reindeer: round their home, the young near the mother.
          const r = cria ? 2 + i * 0.6 : sp === "reno" ? 7 : 4;
          push({ medio, c: { x: h.x, z: h.z }, r, a: i * 1.9, v: (sp === "reno" ? 0.3 : 0.5) * (i % 2 ? -1 : 1) });
        });
      }
    }
  }

  /**
   * The Fauna window (ui/fauna-window.ts): every member of every family, where it is now; those not drawn (their home
   * out of the window) at their home or their father's spot.
   */
  lista(): FichaAnimal[] {
    const out: FichaAnimal[] = [];
    for (const h of hogaresPolo()) {
      for (let fam = 0; fam < h.manada.familias; fam++) {
        const c = centroFamilia(h, fam);
        h.miembros.forEach((mi, i) => {
          const id = `${h.especie}:${fam}:${i}`;
          const a = this.animales.find((q) => q.id === id);
          out.push({ id, especie: h.especie, rol: mi.rol, familia: fam, x: a?.p.x ?? c.x, z: a?.p.z ?? c.z, donde: "casa", vivo: !!a });
        });
      }
      for (const fu of h.fuera)
        [{ rol: fu.rol }, ...(fu.grupo ?? [])].forEach((mi, k) => {
          const id = `${h.especie}:padre:${k}`;
          const a = this.animales.find((q) => q.id === id);
          const p = a?.p ?? this.fuera(fu, this.t / 60, a?.fase ?? 0);
          out.push({ id, especie: h.especie, rol: mi.rol, familia: -1, x: p.x, z: p.z, donde: fu.modo, vivo: !!a });
        });
    }
    return out;
  }

  /** One drawn now: where it is and what it does (the friendly duels). */
  ahora(id: string): { x: number; y: number; z: number; yaw: number; largo: number; gesto: GestoId } | undefined {
    const a = this.animales.find((q) => q.id === id);
    return a && { x: a.p.x, y: a.f.root.position.y, z: a.p.z, yaw: a.f.root.rotation.y, largo: a.largo, gesto: a.gesto ?? "calma" };
  }

  retables(): Retable[] {
    return this.animales.map((a) => ({ id: a.id, especie: a.especie, nombre: FAUNA_POLO.find((f) => f.id === a.especie)?.nombre ?? a.especie, una: UNA.has(a.especie), medio: MEDIO[a.medio], grupo: a.id.slice(0, a.id.lastIndexOf(":")), cria: CRIA.test(a.rol.split(",")[0]!), largo: a.largo, x: a.p.x, y: a.f.root.position.y, z: a.p.z }));
  }
  especiesRetables(): string[] {
    return [...new Set(hogaresPolo().map((h) => h.especie))].filter((sp) => morfologia(sp));
  }
  avisa(especie: string): number {
    return (TRATOS_POLO[especie]?.avisoM ?? 0) * FUERA;
  }

  /** Where one of them is now (following it), drawn or not. */
  posDe(id: string): { x: number; y: number; z: number } | undefined {
    const a = this.animales.find((q) => q.id === id);
    if (a) return { x: a.p.x, y: a.f.root.position.y, z: a.p.z };
    const f = this.lista().find((q) => q.id === id);
    return f ? { x: f.x, y: 0, z: f.z } : undefined;
  }

  /** Who is here (the grimorio's revealing spells and the echo). */
  seres(): { nombre: string; clase: "animal"; especie: string; x: number; y: number; z: number; objeto: THREE.Object3D; largoM: number }[] {
    return this.animales.map((a) => ({ nombre: FAUNA_POLO.find((f) => f.id === a.especie)?.nombre ?? a.especie, clase: "animal" as const, especie: a.especie, x: a.p.x, y: a.f.root.position.y, z: a.p.z, objeto: a.f.root, largoM: a.largo }));
  }

  /** Where they are (the Mapa's «Personajes» and the scene's checks). */
  donde(especie: string): { x: number; z: number } | undefined {
    return this.animales.find((a) => a.especie === especie)?.p;
  }

  frame(dt: number, ella: { x: number; y: number; z: number; nada: boolean; volando: boolean }, seDefiende = false): void {
    this.t += dt;
    this.tratosT += dt;
    const est = this.o.estacion();
    if (this.quieto) {
      this.tratos.calma();
      this.ultimas = new Map();
      this.aviso = undefined;
      this.tratosT = 0;
    }
    if (this.tratosT >= TRATOS_S) {
      const near: AnimalCerca[] = [];
      this.animales.forEach((a, id) => {
        // Flying over its reach, it cannot touch her (nor threaten to): tratos-humano.ts alcanzaEnAltura.
        if (!alcanzaEnAltura({ ellaY: ella.y, ellaVuela: ella.volando, animalY: a.f.root.position.y, largoM: a.largo, animalVuela: a.medio === "aire" || a.medio === "acantilado", escala: FUERA })) return;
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
      let gesto: GestoId = a.medio === "agua" ? "nadar" : a.medio === "aire" ? "volar" : "andar";
      if (ac) {
        if (ac.hacia && ac.speed > 0) {
          const dx = ac.hacia.x - a.p.x;
          const dz = ac.hacia.z - a.p.z;
          const d = Math.hypot(dx, dz) || 1;
          const paso = Math.min(d, ac.speed * dt);
          const nx = a.p.x + (dx / d) * paso;
          const nz = a.p.z + (dz / d) * paso;
          // A charging bear crosses floes and water alike; the others keep to their kind of place.
          if (this.habitat(a.especie, nx, nz) || a.medio === "anfibio") a.p = { x: nx, z: nz };
          g.rotation.y = Math.atan2(dx, dz);
        } else g.rotation.y = Math.atan2(ac.encara.x - a.p.x, ac.encara.z - a.p.z);
        gesto = ac.fase === "amenaza" || ac.fase === "vigila" ? "alerta" : ac.fase === "carga" || ac.fase === "huye" || ac.fase === "ataca" ? (a.medio === "agua" ? "nadar" : a.medio === "aire" ? "volar" : "correr") : ac.fase === "carino" || ac.fase === "tolera" ? "calma" : gesto;
        a.c = { x: a.p.x - a.r * Math.cos(a.a), z: a.p.z - a.r * Math.sin(a.a) };
      } else if (a.fuera?.modo === "nomada") {
        // A nomad father on his loop (hogares.ts dondeFuera), facing the way he goes.
        const antes = a.p;
        a.p = this.fuera(a.fuera, this.t / 60, a.fase ?? 0);
        g.rotation.y = Math.atan2(a.p.x - antes.x, a.p.z - antes.z);
      } else if (a.medio === "acantilado") {
        // On its ledge: it stands, preens, bows to its mate (the library's gestures), facing the sea.
        g.rotation.y = Math.PI / 2;
        gesto = Math.sin(this.t * 0.3 + id * 1.3) > 0.3 ? "comer" : "calma";
      } else {
        // Its own day: wander, and now and then stop to eat or look round. The walruses mostly lie and doze.
        const pausa = a.especie === "morsa" ? Math.sin(this.t * 0.05 + id) > -0.7 : Math.sin(this.t * 0.11 + id * 1.7) > 0.55;
        if (!pausa && a.v !== 0) {
          const na = a.a + (a.v * dt) / Math.max(1, a.r);
          const np = { x: a.c.x + a.r * Math.cos(na), z: a.c.z + a.r * Math.sin(na) };
          if (this.habitat(a.especie, np.x, np.z) || a.medio === "aire") {
            a.a = na;
            a.p = np;
          } else a.v = -a.v;
          g.rotation.y = Math.atan2(-Math.sin(a.a) * Math.sign(a.v), Math.cos(a.a) * Math.sign(a.v));
        } else if (a.medio !== "aire") gesto = a.especie === "morsa" ? "calma" : Math.sin(this.t * 0.37 + id) > 0 ? "comer" : "alerta";
      }
      const gestos = a.f.m.movimiento.gestos;
      const s = sueloPolo(a.p.x, a.p.z, est) ?? 0;
      const w = aguaPolo(a.p.x, a.p.z, est);
      let y = Math.max(s, 0);
      g.rotation.x = 0;
      if (a.alto !== undefined) y = a.medio === "aire" ? Math.max(s, 0) + a.alto + Math.sin(this.t * 0.5 + id) * 2 : a.alto;
      else if (w !== undefined && s < -0.5) {
        // In the sea: the whales and the seals come up to breathe and go down; the others swim at the top.
        const cetaceo = a.especie === "ballena" || a.especie === "orca" || a.especie === "beluga";
        const ciclo = Math.sin(this.t * (a.especie === "ballena" ? 0.12 : 0.3) + id * 2.1);
        const sube = cetaceo || a.especie === "foca-anillada" || a.especie === "morsa" ? Math.max(0, ciclo) : 1;
        y = w - a.largo * (cetaceo ? 0.32 - 0.24 * sube : 0.14);
        // The humpback's dive: it arches and its fluke comes up (Berón's photo of the tail).
        if (a.especie === "ballena" && ciclo < 0 && ciclo > -0.35) g.rotation.x = 0.9 * (1 + ciclo / 0.35) * Math.sin((-ciclo / 0.35) * Math.PI);
        if (gestos.includes("nadar")) gesto = gesto === "alerta" || gesto === "comer" ? gesto : "nadar";
      }
      if (!gestos.includes(gesto)) gesto = gestos.includes("andar") ? "andar" : gestos.includes("nadar") ? "nadar" : gestos[0]!;
      g.position.set(a.p.x, y, a.p.z);
      a.gesto = gesto;
      g.visible = !this.ocultos.has(a.id);
      a.f.animar(gesto, this.t);
    });
  }

  dispose(): void {
    for (const a of this.animales) a.f.dispose();
    this.animales = [];
  }
}
