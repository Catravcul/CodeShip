import * as THREE from "three";
import { ElementalVivo, type Elemento, type Lanzador, type Mar } from "@modules/magia/domain/elementales";
import type { Grimorio, NoSePuede } from "@modules/magia/domain/grimorio";
import { chispaTextura } from "./hechizo-marcas";

/**
 * LOS ELEMENTALES EN LA ESCENA (T31; magia/domain/elementales.ts; docs/design/grimorio.md §Elementales). Cualquier
 * integrante los lanza (D1: humano o insecto, la jugadora o un maestro), en cualquier sitio (D38):
 * `lanzar(quien, elemento, { mar, grimorio })` lo paga con su grimorio (si se da) y lo dibuja hasta que acaba, abriéndose
 * en lo primero que toca del mundo `mar` (su agua y lo sólido; si se da); `update(dt)` cada fotograma. El fuego, una bola
 * que arde y se abre en llamarada; el agua, una esfera que se deshace en lluvia que cae al suelo o al agua; el aire, un
 * remolino que se abre en torbellino; la tierra, una roca que se forma en las manos y cae hasta quedarse sobre el suelo o
 * el agua. Materiales y geometrías compartidos; cada uno, su grupo y sus partículas.
 */
const PARTICULAS = 48;
/** Los que vuelan a la vez como mucho (los más viejos dejan sitio). */
const MAX = 12;

interface Dibujo {
  readonly v: ElementalVivo;
  readonly g: THREE.Group;
  readonly nucleo: THREE.Mesh;
  readonly halo: THREE.Mesh;
  readonly puntos: THREE.Points;
  readonly semilla: Float32Array;
}

export type LanzaElemental = { readonly ok: true; readonly vivo: ElementalVivo } | { readonly ok: false; readonly por: NoSePuede };

let compartido: { esfera: THREE.SphereGeometry; roca: THREE.IcosahedronGeometry; anillo: THREE.TorusGeometry } | undefined;
const geos = () =>
  (compartido ??= {
    esfera: new THREE.SphereGeometry(1, 20, 14),
    roca: new THREE.IcosahedronGeometry(1, 1),
    anillo: new THREE.TorusGeometry(1, 0.12, 6, 32),
  });

export class ElementalesVista {
  readonly root = new THREE.Group();
  private readonly dibujos: Dibujo[] = [];
  private n = 0;

  constructor(parent: THREE.Object3D) {
    this.root.name = "elementales";
    parent.add(this.root);
  }

  /** Los que están en el aire ahora. */
  get vivos(): readonly ElementalVivo[] {
    return this.dibujos.map((d) => d.v);
  }

  /**
   * Lanza un elemental desde `quien` (sus manos y hacia dónde mira), en cualquier sitio (D38); con `mar` (el mundo: su
   * agua y lo sólido), se abre en lo primero que toca y lo que cae se queda sobre el suelo o el agua; con `grimorio`,
   * si lo conoce, está frío y le queda energía (y lo paga). Si no, nada.
   */
  lanzar(quien: Lanzador, e: Elemento, o: { readonly mar?: Mar; readonly grimorio?: Grimorio; readonly ajuste?: { readonly intensidad?: number; readonly alcanceM?: number } } = {}): LanzaElemental {
    const vivo = new ElementalVivo(quien, e, o.mar, o.ajuste);
    if (o.grimorio) {
      const r = o.grimorio.lanzar(vivo.def.hechizo);
      if (!r.ok) return r;
    }
    if (this.dibujos.length >= MAX) this.quitar(this.dibujos[0]!);
    this.dibujos.push(this.dibujo(vivo));
    return { ok: true, vivo };
  }

  private dibujo(v: ElementalVivo): Dibujo {
    const G = geos();
    const e = v.elemento;
    const col = new THREE.Color(v.def.color);
    const nucleo = new THREE.Mesh(
      e === "tierra" ? G.roca : G.esfera,
      e === "tierra"
        ? new THREE.MeshLambertMaterial({ color: col, flatShading: true })
        : new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: e === "agua" ? 0.75 : 0.9, blending: e === "aire" ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false }),
    );
    const halo = new THREE.Mesh(G.anillo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.rotation.x = Math.PI / 2;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(PARTICULAS * 3), 3));
    const puntos = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: e === "fuego" ? 0xffb030 : e === "tierra" ? 0xc8a77a : col, size: e === "tierra" ? 0.6 : 0.55, map: chispaTextura(), transparent: true, opacity: 0.95, blending: e === "tierra" ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false }),
    );
    for (const o of [nucleo, halo, puntos]) o.frustumCulled = false;
    const g = new THREE.Group();
    g.name = `elemental-${e}`;
    g.add(nucleo, halo, puntos);
    this.root.add(g);
    const semilla = new Float32Array(PARTICULAS * 3);
    const k = ++this.n;
    for (let i = 0; i < semilla.length; i++) semilla[i] = (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 * 0.5 + 0.5;
    return { v, g, nucleo, halo, puntos, semilla };
  }

  private quitar(d: Dibujo): void {
    this.root.remove(d.g);
    (d.nucleo.material as THREE.Material).dispose();
    (d.halo.material as THREE.Material).dispose();
    (d.puntos.material as THREE.Material).dispose();
    d.puntos.geometry.dispose();
    this.dibujos.splice(this.dibujos.indexOf(d), 1);
  }

  /** Cada fotograma: cada uno avanza su fase y se dibuja; los acabados se van. */
  update(dt: number): void {
    for (const d of [...this.dibujos]) {
      d.v.tick(dt);
      if (d.v.acabado) {
        this.quitar(d);
        continue;
      }
      this.pinta(d);
    }
  }

  private pinta(d: Dibujo): void {
    const { v } = d;
    const f = v.fase;
    const u = v.u;
    const p = v.pos;
    const r = v.radio;
    const e = v.elemento;
    const t = v.t;
    d.g.position.set(p.x, p.y, p.z);
    const abierto = f === "abierto";
    const apaga = abierto ? Math.max(0, 1 - u) : 1;
    // El núcleo: se forma, vuela y, abierto, se deshace (la roca no: cae entera al mar).
    if (e === "tierra") {
      d.nucleo.visible = true;
      d.nucleo.scale.setScalar(abierto ? v.def.restoM : r);
      d.nucleo.position.y = -v.caida;
      d.nucleo.rotation.set(t * 1.3, t * 0.9, 0);
    } else {
      d.nucleo.visible = !abierto || u < 0.5;
      d.nucleo.scale.setScalar(abierto ? r * 0.35 * (1 - u) : r * (e === "fuego" ? 1 + 0.12 * Math.sin(t * 25) : 1));
      d.nucleo.position.y = 0;
      (d.nucleo.material as THREE.MeshBasicMaterial).opacity = (e === "agua" ? 0.75 : 0.9) * apaga;
    }
    // El halo: gira al nacer (el gesto en las manos) y se abre en un anillo al abrirse.
    d.halo.scale.setScalar(abierto ? r * 1.2 : r * 1.6);
    d.halo.rotation.set(Math.PI / 2 + (e === "aire" ? Math.sin(t * 4) * 0.4 : 0), 0, t * 6);
    (d.halo.material as THREE.MeshBasicMaterial).opacity = 0.6 * apaga * (f === "vuela" ? 0.4 : 1);
    // Las partículas: llamas que se quedan atrás y estallan; gotas que caen; un remolino; polvo.
    const pos = d.puntos.geometry.getAttribute("position") as THREE.BufferAttribute;
    const s = d.semilla;
    for (let i = 0; i < PARTICULAS; i++) {
      const a = s[i * 3]! * Math.PI * 2;
      const b = s[i * 3 + 1]!;
      const c = s[i * 3 + 2]!;
      let x = 0;
      let y = 0;
      let z = 0;
      if (e === "aire") {
        // Un torbellino: espiral que sube.
        const ang = a + t * (abierto ? 9 : 14);
        const rr = r * (0.4 + b) * (abierto ? 1 + u : 1);
        x = Math.cos(ang) * rr;
        z = Math.sin(ang) * rr;
        y = (c - 0.5) * r * (abierto ? 3 : 1.2);
      } else if (e === "agua" && abierto) {
        // La lluvia: cae de donde se abrió hasta el suelo o el agua de debajo (D38), sin atravesarlos.
        x = Math.cos(a) * r * b;
        z = Math.sin(a) * r * b;
        y = -((c * 3 + u * 9) % 1) * Math.max(0, Math.min(Math.max(4, v.caida + 2), v.caidaMax));
      } else if (abierto) {
        // La llamarada o el polvo: hacia fuera.
        const k = r * (0.3 + b) * Math.min(1, u * 3);
        x = Math.cos(a) * Math.cos((c - 0.5) * Math.PI) * k;
        z = Math.sin(a) * Math.cos((c - 0.5) * Math.PI) * k;
        y = Math.sin((c - 0.5) * Math.PI) * k + (e === "fuego" ? u * 2 : -v.caida);
      } else {
        // Nace y vuela: alrededor del núcleo; el fuego deja una estela de llamas.
        const rr = r * (0.8 + 0.5 * b);
        const ang = a + t * 5;
        x = Math.cos(ang) * rr;
        z = Math.sin(ang) * rr;
        y = (c - 0.5) * rr + (e === "fuego" ? ((t * 3 + c) % 1) * r : 0);
      }
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    (d.puntos.material as THREE.PointsMaterial).opacity = 0.95 * apaga;
  }

  /** Quita todos (al salir de la escena). */
  vaciar(): void {
    for (const d of [...this.dibujos]) this.quitar(d);
  }
}
