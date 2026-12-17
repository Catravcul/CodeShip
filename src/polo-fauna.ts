import * as THREE from "three";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { TratosHumano, type AnimalCerca, type Golpe } from "@modules/fauna/application/tratos-humano";
import { FAUNA_POLO, type MedioPolo } from "@modules/polo/data/hinlopen";
import { TRATOS_POLO } from "@modules/polo/data/tratos-polo";
import { bordeAlkefjellet, h01, lugar, suelo as sueloPolo, agua as aguaPolo, PEDRERA_M, ALTO_ALKEFJELLET, type Opciones } from "@modules/polo/domain/hielo";
import { dentro, type Ventana } from "@modules/compartimentos/domain/compartimentos";
import type { SeccionPolo } from "@modules/polo/domain/secciones";
import { guaridaOso, madriguerasZorro, nidosGaviota, respiraderos, ventisquero } from "@modules/polo/domain/habitats";

/**
 * LOS ANIMALES DEL POLO EN SU SECCIÓN (Berón 2026-12-17: «guards que obliguen en la creación de animales a que se creen en
 * detalle visualmente y en comportamiento»; «me he acercado a varios osos polares y no me han atacado»). Los de la sección
 * en la que está (modules/polo/domain/secciones.ts), cada uno con su figura de la librería (fauna/data/morfologia) al ×2
 * de fuera (reglas.md §6.3), donde vive su especie: la ballena, las orcas y las belugas en el mar abierto, las morsas en la
 * playa y en el agua junto a ella, las focas en el borde de los témpanos y en el agua, el oso andando por el hielo y
 * nadando entre témpanos, el zorro por el hielo y la pedrera, los renos en el verdor bajo el acantilado, los araos en sus
 * cornisas (en verano; en otoño, en el mar) y las gaviotas marfil en el aire. Cómo la tratan: fauna/application/
 * tratos-humano.ts con polo/data/tratos-polo.ts (el oso acecha y ataca de verdad).
 */
export const FUERA = 2;
const TRATOS_S = 0.25;

interface Animal {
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
}

export class FaunaPolo {
  readonly root = new THREE.Group();
  private animales: Animal[] = [];
  private readonly tratos = new TratosHumano(
    TRATOS_POLO,
    Object.fromEntries(FAUNA_POLO.map((f) => [f.id, `${f.id === "foca-anillada" || f.id === "orca" || f.id === "ballena" || f.id === "morsa" || f.id === "beluga" || f.id === "gaviota-marfil" ? "una" : "un"} ${f.nombre.toLowerCase().replace(/ de svalbard$/, "")}`])),
    () => undefined,
    (sp, p) => this.habitat(sp, p.x, p.z),
  );
  private tratosT = 0;
  private ultimas: ReturnType<TratosHumano["paso"]>["acciones"] = new Map();
  aviso: string | undefined;
  private t = 0;

  constructor(private readonly o: { say(t: string, s?: number): void; golpe?(g: Golpe): void; estacion(): Opciones & { araosEnCornisa: boolean; nidosGaviota: boolean } }) {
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

  /** The section's animals (the last section's go). */
  poner(s: SeccionPolo, v: Ventana, cerca?: { readonly x: number; readonly z: number }): void {
    for (const a of this.animales) {
      this.root.remove(a.f.root);
      a.f.dispose();
    }
    this.animales = [];
    this.tratos.calma();
    let semilla = s.x * 0.1 + s.z * 0.37;
    const azar = () => h01((semilla += 1.37), semilla * 0.7);
    const est = this.o.estacion();
    // Spring at the cliff: the mother bear just out of her den with her two cubs (they stay by it some two weeks).
    const especies = est.guaridas && s.id === "alkefjellet" && !s.fauna.includes("oso-polar") ? [...s.fauna, "oso-polar"] : s.fauna;
    for (const sp of especies) {
      const m = morfologia(sp);
      const datos = FAUNA_POLO.find((f) => f.id === sp);
      if (!m || !datos) continue;
      const medio = this.medioDe(sp);
      // The group's centre: a point of its habitat in the window, within sight of her first, then near the section's point.
      let cx = s.x;
      let cz = s.z;
      for (let k = 0; k < 600; k++) {
        const o = k < 200 && cerca ? cerca : s;
        const rr = k < 200 ? 50 + k * 0.8 : k < 400 ? 20 + (k - 200) * 0.8 : 0;
        const x = rr ? o.x + (azar() * 2 - 1) * rr : v.x0 + azar() * (v.x1 - v.x0);
        const z = rr ? o.z + (azar() * 2 - 1) * rr : v.z0 + azar() * (v.z1 - v.z0);
        if (!dentro(v, x, z) || !this.habitat(sp, x, z)) continue;
        // In sight but not on top of her: a bear appearing at her side would charge at once (its warning distance).
        if (cerca && Math.hypot(x - cerca.x, z - cerca.z) < 45) continue;
        cx = x;
        cz = z;
        break;
      }
      // Where its kind lives (polo/domain/habitats.ts): the seals by their breathing holes, the bear family at its den,
      // the gulls on their nests, the fox at its den.
      const sitio = this.sitioPropio(sp, s, est, cerca);
      if (sitio) {
        cx = sitio.x;
        cz = sitio.z;
      }
      const familiaOso = sp === "oso-polar" && est.guaridas && s.id === "alkefjellet";
      const cuantos = familiaOso ? 3 : sp === "gaviota-marfil" && sitio ? nidosGaviota().length : datos.cuantos;
      for (let i = 0; i < cuantos; i++) {
        // Cubs of ~3 months: ~10–15 kg, ~0,7 m long (×2 like her); the mother full size.
        const cria = familiaOso && i > 0;
        const f = new FiguraMorfologica(m, { escala: FUERA * (cria ? 0.33 : 1) });
        const largo = m.largo.valor * FUERA * (cria ? 0.33 : 1);
        // The walruses lie packed together (their haul-out); the guillemots stand in rows on their ledge.
        const junto = sp === "morsa" || medio === "acantilado";
        let r = junto ? 0.01 : medio === "agua" ? 12 + azar() * 25 : medio === "aire" ? 15 + azar() * 25 : 5 + azar() * 12;
        let a = azar() * Math.PI * 2;
        let c = { x: cx + (azar() - 0.5) * (junto ? largo * 3 : 8), z: cz + (azar() - 0.5) * (junto ? largo * 3 : 8) };
        const nido = sp === "gaviota-marfil" && sitio ? nidosGaviota()[i] : undefined;
        if (nido) {
          this.animales.push({ f, especie: sp, medio: "acantilado", largo, c: { x: nido.x, z: nido.z }, r: 0.01, a: 0, v: 0, alto: sueloPolo(nido.x, nido.z, est)! + 0.15, p: { x: nido.x, z: nido.z } });
          this.root.add(f.root);
          continue;
        }
        if (familiaOso) {
          // By the den's mouth: the mother lies, the cubs play round her.
          const bx = ventisquero().x + ventisquero().ancho / 2 + 1.5 + i * 0.8;
          const bz = guaridaOso().z + (i - 1) * 2.5;
          this.animales.push({ f, especie: sp, medio: "tierra", largo, c: { x: bx, z: bz }, r: cria ? 2 : 0.01, a: i * 2, v: cria ? 0.6 : 0, p: { x: bx, z: bz } });
          this.root.add(f.root);
          continue;
        }
        if (medio === "acantilado") {
          // A ledge on the cliff face: over the talus, at a height of the dolerite columns.
          const z = cz + (i - datos.cuantos / 2) * 1.4;
          // Its ledge's height (below) sets how far in the face is there: (y − 11)/16 m west of the talus top.
          c = { x: bordeAlkefjellet(z) - PEDRERA_M - (14 + (i % 4) * 9 + 2 - 11) / 16 + 0.5, z };
        }
        let k = 0;
        while (medio !== "aire" && medio !== "acantilado" && k++ < 40 && !this.habitat(sp, c.x + r * Math.cos(a), c.z + r * Math.sin(a))) {
          a = azar() * Math.PI * 2;
          r = junto ? 0.01 : 3 + azar() * 14;
          c = { x: cx + (azar() - 0.5) * 6, z: cz + (azar() - 0.5) * 6 };
        }
        if (medio !== "aire" && medio !== "acantilado" && !this.habitat(sp, c.x + r * Math.cos(a), c.z + r * Math.sin(a))) {
          c = { x: cx, z: cz };
          r = 0.01;
        }
        const vel = (medio === "agua" ? 1.2 : medio === "aire" ? 4 : sp === "morsa" ? 0 : 0.45) * (azar() < 0.5 ? -1 : 1);
        const alto = medio === "acantilado" ? 14 + (i % 4) * 9 + azar() * 4 : medio === "aire" ? 10 + azar() * 22 : undefined;
        this.animales.push({ f, especie: sp, medio, largo, c, r, a, v: vel, ...(alto !== undefined ? { alto: Math.min(alto, ALTO_ALKEFJELLET - 5) } : {}), p: { x: c.x + r * Math.cos(a), z: c.z + r * Math.sin(a) } });
        this.root.add(f.root);
      }
    }
  }

  /** Its own place in this section, if its kind has one (habitats.ts). */
  private sitioPropio(sp: string, s: SeccionPolo, est: { nidosGaviota: boolean }, cerca?: { readonly x: number; readonly z: number }): { x: number; z: number } | undefined {
    if (sp === "foca-anillada" && s.id === "banquisa") {
      const rs = respiraderos();
      return rs[Math.floor(h01(s.x, rs.length) * rs.length)];
    }
    if (sp === "zorro-artico" && s.id === "alkefjellet") return madriguerasZorro()[1];
    if (sp === "gaviota-marfil" && s.id === "frente" && est.nidosGaviota) return nidosGaviota()[0];
    if (sp === "oso-polar" && s.id === "banquisa") {
      // Still-hunting: the bear lies by a breathing hole, waiting for a seal to come up (Stirling 1974).
      // The hole farthest from her (a bear just by her would charge at once).
      const rs = respiraderos();
      const lejos = cerca ? [...rs].sort((a, b) => Math.hypot(b.x - cerca.x, b.z - cerca.z) - Math.hypot(a.x - cerca.x, a.z - cerca.z))[0]! : rs[0]!;
      return { x: lejos.x + 4, z: lejos.z };
    }
    return undefined;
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
    if (this.tratosT >= TRATOS_S) {
      const near: AnimalCerca[] = [];
      this.animales.forEach((a, id) => {
        if (Math.abs(a.f.root.position.y - ella.y) > 6 * FUERA) return;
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
      a.f.animar(gesto, this.t);
    });
  }

  dispose(): void {
    for (const a of this.animales) a.f.dispose();
    this.animales = [];
  }
}
