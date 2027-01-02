import * as THREE from "three";
import type { SerEnEscena } from "./grimorio-jugadora";
import { FUERA, type FaunaPolo } from "./polo-fauna";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { AnimalNow, Wildlife } from "@modules/sanctuary-one/application/wildlife";
import type { S1Layout } from "@modules/sanctuary-one/data/layout";
import { model } from "@modules/sanctuary-one/data/catalog";
import { PODEROSOS } from "@modules/sanctuary-one/data/poderosos";
import { LOBO_SOLITARIO } from "@modules/sanctuary-one/data/site";
import { LOBOS_INVITADOS } from "@modules/polo/data/lobos-invitados";

type It = S1Layout["instances"][number];

/** The wolves, guests of the pole (polo/data/lobos-invitados.ts): each walks its little round on the pack and rests. */
export class LobosPolo {
  readonly root = new THREE.Group();
  private readonly lobos: { readonly id: string; readonly x: number; readonly z: number; readonly r: number; readonly f: FiguraMorfologica }[] = [];
  ocultos: ReadonlySet<string> = new Set();
  private t = 0;
  readonly largo: number;

  constructor(private readonly suelo: (x: number, z: number) => number) {
    this.root.name = "lobos-invitados";
    const m = morfologia("lobo-artico")!;
    this.largo = m.largo.valor * FUERA;
    for (const l of LOBOS_INVITADOS) {
      const f = new FiguraMorfologica(m, { escala: FUERA });
      this.root.add(f.root);
      this.lobos.push({ ...l, f });
    }
  }

  frame(dt: number, ella: { readonly x: number; readonly z: number }): void {
    this.t += dt;
    this.lobos.forEach((l, i) => {
      l.f.root.visible = !this.ocultos.has(l.id) && Math.hypot(l.x - ella.x, l.z - ella.z) < 250;
      if (!l.f.root.visible) return;
      const q = this.donde(i);
      l.f.root.position.set(q.x, this.suelo(q.x, q.z), q.z);
      l.f.root.rotation.y = q.yaw;
      l.f.animar(q.anda ? "andar" : "calma", this.t);
    });
  }

  /** Half of the time walking its round, half resting, each at its own moment. */
  private donde(i: number): { x: number; z: number; yaw: number; anda: boolean } {
    const l = this.lobos[i]!;
    const T = 40;
    const u = this.t / T + i * 0.37;
    const anda = u % 1 < 0.5;
    const a = i + (Math.floor(u) + Math.min(1, (u % 1) * 2)) * 2;
    return { x: l.x + l.r * Math.cos(a), z: l.z + l.r * Math.sin(a), yaw: Math.atan2(-Math.sin(a), Math.cos(a)), anda };
  }

  ahora(id: string): { x: number; y: number; z: number; yaw: number; anda: boolean } | undefined {
    const i = this.lobos.findIndex((l) => l.id === id);
    if (i < 0) return undefined;
    const q = this.donde(i);
    return { ...q, y: this.suelo(q.x, q.z) };
  }

  seres(): (SerEnEscena & { readonly especie: string; readonly objeto: THREE.Object3D; readonly largoM: number })[] {
    return this.lobos.filter((l) => l.f.root.visible).map((l) => ({ nombre: "Lobo ártico", clase: "animal" as const, especie: "lobo-artico", x: l.f.root.position.x, y: l.f.root.position.y, z: l.f.root.position.z, objeto: l.f.root, largoM: this.largo }));
  }
}

/**
 * THE POLE'S ANIMALS AS THE FRIENDLY DUELS ASK FOR THEM (s1-poderosos.ts `PoderososPlay`, made for sanctuary 1's herds):
 * each of the powerful kinds' members with where it is now, its size and whether it rests. Its fauna's families
 * (polo-fauna.ts) and the guest wolves.
 */
export class PoderososDelPolo implements Pick<Wildlife, "get"> {
  readonly animals: { readonly herd: { hide(i: number): void }; readonly index: number; readonly it: It }[] = [];
  private readonly ids = new Map<It, string>();
  /** The model's longest side, m: its scale is its length now over it. */
  private readonly modelo = (id: string): number => Math.max(model(id).size.z, model(id).size.y);

  constructor(
    private readonly fauna: FaunaPolo,
    private readonly lobos: LobosPolo,
  ) {
    const especies = new Set(PODEROSOS.map((p) => p.morf));
    const poner = (id: string, especie: string, nido: { x: number; z: number }) => {
      const it: It = { model: especie, x: nido.x, y: 0, z: nido.z, rot: 0, area: "polo", wander: { x: nido.x, z: nido.z, r: 1, seed: 0, speed: 0 } } as It;
      this.ids.set(it, id);
      this.animals.push({ herd: { hide: () => {} }, index: this.animals.length, it });
    };
    for (const a of fauna.lista()) if (especies.has(a.especie)) poner(a.id, a.especie, a);
    // (The lone wolf is told from the pack's by its nest: data/poderosos.ts `poderosoDe`.)
    for (const l of LOBOS_INVITADOS) poner(l.id, "lobo-artico", l.grupo === "solitario" ? LOBO_SOLITARIO : l);
  }

  get(it: It): AnimalNow | undefined {
    const id = this.ids.get(it);
    if (!id) return undefined;
    const lobo = this.lobos.ahora(id);
    if (lobo) return { ...lobo, moving: lobo.anda, scale: this.lobos.largo / this.modelo(it.model), label: "Lobo ártico", stage: "adulto", intent: this.intent(!lobo.anda, "anda por la banquisa") };
    const a = this.fauna.ahora(id);
    if (!a) {
      // Not drawn (its home is out of her window): where it lives, for «Ir».
      const p = this.fauna.posDe(id);
      return p && { ...p, yaw: 0, moving: false, scale: 1, label: "", stage: this.cria(id) ? "cria" : "adulto", intent: this.intent(false, "está lejos") };
    }
    const relajado = a.gesto === "calma";
    return { x: a.x, y: a.y, z: a.z, yaw: a.yaw, moving: !relajado, scale: a.largo / this.modelo(it.model), label: "", stage: this.cria(id) ? "cria" : "adulto", intent: this.intent(relajado, a.gesto === "nadar" ? "nada con los suyos" : a.gesto === "comer" ? "está comiendo" : a.gesto === "alerta" ? "vigila" : "anda por su sitio") };
  }

  private readonly crias = new Map<string, boolean>();
  private cria(id: string): boolean {
    let c = this.crias.get(id);
    if (c === undefined) this.crias.set(id, (c = /cría|osezn|cachorr|pollo/.test(this.fauna.lista().find((q) => q.id === id)?.rol.split(",")[0] ?? "")));
    return c;
  }

  private intent(descansa: boolean, verb: string): AnimalNow["intent"] {
    return { doing: descansa ? "descansar" : "habito", speed: 0, verb: descansa ? "descansa" : verb };
  }

  /** Those in a duel are drawn by it. */
  ocultar(oculto: (it: It) => boolean): void {
    const ids = new Set(this.animals.filter((a) => oculto(a.it)).map((a) => this.ids.get(a.it)!));
    this.fauna.ocultos = ids;
    this.lobos.ocultos = ids;
  }
}
