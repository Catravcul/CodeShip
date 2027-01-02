import * as THREE from "three";
import { CarpetStationsView } from "./adapters/three/carpet-stations";
import type { AlAlcance, Paseo, Sitio } from "./escena-propia";
import { CarpetStations } from "./ui/carpet-stations";
import type { CarpetStation } from "@modules/sanctuary-one/data/alfombras";
import { along, flightSpeed, route, type Route } from "@modules/sanctuary-one/domain/motion";
import { VUELO_ALFOMBRA, paradas, rutaAlfombra, type Parada } from "@modules/nubes-abierto/domain/alfombras";

/**
 * LAS ALFOMBRAS ENTRE LAS ISLAS (docs/design/nubes-abierto.md «Las alfombras»): las estaciones de los demás santuarios
 * (ui/carpet-stations.ts: «Volar», su ventana y su «viaje o teletransporte»), una en cada isla y otra en la pradera.
 */
export class AlfombrasNubes {
  readonly root = new THREE.Group();
  private readonly paradas: readonly Parada[];
  private readonly estaciones: CarpetStations;
  private readonly vista: CarpetStationsView;
  private readonly alfombra = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 2.6), new THREE.MeshStandardMaterial({ color: 0x6a3b8a, roughness: 0.8 }));
  private viaje: { readonly way: Route; s: number; readonly a: Parada } | undefined;

  constructor(
    private readonly o: {
      readonly root: HTMLElement;
      suelo(x: number, z: number): number | undefined;
      say(t: string, s?: number): void;
      /** Whether the stop is there now. */
      hay(id: string): boolean;
      /** Whether its island has its model on: its ground, until then, is another. */
      lista(id: string): boolean;
      /** She leaves on one. */
      sale(): void;
      /** She is set down at a stop. */
      llega(p: Parada): void;
      /** Another sanctuary's stops (earth-medium.ts): which, how high their ways go and what it is called. */
      readonly otras?: { readonly id: string; readonly nombre: string; readonly paradas: readonly Parada[]; readonly sube: { readonly isla: number; readonly llegada: number } };
    },
  ) {
    this.root.name = "alfombras";
    this.paradas = o.otras?.paradas ?? paradas(o.suelo);
    const stations = this.paradas.map((p): CarpetStation => ({ id: `${o.otras?.id ?? "nubes"}:${p.id}:alfombras`, area: p.id, tower: p.id, building: p.nombre, kind: "pie", label: p.nombre, x: p.x, y: p.y, z: p.z, out: p.sale, reach: "santuario", lane: { x: p.x, z: p.z, lo: p.y, hi: p.y } }));
    const de = (s: CarpetStation): Parada => this.paradas.find((p) => p.id === s.tower)!;
    this.vista = new CarpetStationsView(this.root, stations, { pads: true, hay: (q) => o.hay(q.tower) });
    this.estaciones = new CarpetStations(o.root, {
      vehicle: "entrenamiento",
      stations,
      whole: o.otras?.nombre ?? "Las nubes",
      node: (s) => ({ label: s.building, desc: de(s).desc, category: s.tower === "llegada" ? "Territorio" : "Islas" }),
      fly: (a, b) => {
        if (!this.llegable(de(b))) return;
        o.sale();
        this.viaje = { way: route(rutaAlfombra(de(a), de(b), o.otras?.sube)), s: 0, a: de(b) };
        o.say(`En alfombra hacia ${b.building}`, 3);
      },
      teleport: (b) => {
        if (!this.llegable(de(b))) return;
        o.sale();
        o.llega(de(b));
      },
    });
    this.alfombra.visible = false;
    this.root.add(this.alfombra);
  }

  private llegable(p: Parada): boolean {
    if (this.o.lista(p.id)) return true;
    this.o.say(`${p.nombre}: su isla todavía está llegando`);
    return false;
  }

  get viaja(): boolean {
    return this.viaje !== undefined;
  }
  /** Its window is open. */
  get ventana(): boolean {
    return this.estaciones.window.visible;
  }
  /** Off the carpet, wherever it is: she has gone elsewhere. */
  baja(): void {
    this.viaje = undefined;
  }

  /** On the carpet: a stretch of its way. She only turns her head. */
  lleva(dt: number, p: Paseo): void {
    const v = this.viaje;
    p.llevada = !!v;
    if (!v) return;
    const a = along(v.way, v.s);
    v.s += flightSpeed(v.way, v.s, VUELO_ALFOMBRA) * dt;
    const q = along(v.way, v.s);
    const giro = (y: number): number => Math.atan2(Math.sin(y), Math.cos(y));
    // (Her look goes round with the carpet.)
    if (!Number.isNaN(q.yaw) && !Number.isNaN(a.yaw)) p.yaw += v.s < 8 ? giro(q.yaw + Math.PI - p.yaw) * Math.min(1, dt * 3) : giro(q.yaw - a.yaw);
    [p.x, p.y, p.z] = [q.x, q.y, q.z];
    p.volando = true;
    if (!Number.isNaN(q.yaw)) this.alfombra.rotation.y = q.yaw;
    if (!q.done) return;
    this.viaje = undefined;
    p.llevada = false;
    this.o.llega(v.a);
    this.o.say(v.a.nombre, 3);
  }

  frame(dt: number, t: number, p: Paseo): void {
    if (this.viaje) {
      // (The walk only turns the view: the carpet holds her where its way is.)
      const q = along(this.viaje.way, this.viaje.s);
      [p.x, p.y, p.z] = [q.x, q.y, q.z];
      this.alfombra.position.set(q.x, q.y - 0.05, q.z);
    }
    this.alfombra.visible = !!this.viaje;
    this.vista.update(dt, t, p.x, p.y, p.z);
  }

  aqui(p: { readonly x: number; readonly y: number; readonly z: number }): AlAlcance | undefined {
    const s = this.estaciones.at(p.x, p.y, p.z);
    if (!s || !this.o.hay(s.tower)) return undefined;
    const b = this.estaciones.button(s);
    return { label: b.label, word: "Volar", icon: b.icon, run: () => this.estaciones.open(s) };
  }

  sitios(): Sitio[] {
    return this.paradas.map((p) => ({ id: `alfombras:${p.id}`, label: `Alfombras: ${p.nombre}`, desc: "Su estación: desde aquí se vuela a las demás", x: p.x, z: p.z, r: 4, cat: "Alfombras" }));
  }
  /** To a stop of the Mapa: whether it was one. */
  ir(id: string): boolean {
    const p = id.startsWith("alfombras:") ? this.paradas.find((q) => q.id === id.slice(10)) : undefined;
    if (p && this.llegable(p)) {
      this.baja();
      this.o.llega(p);
    }
    return !!p;
  }
}
