import * as THREE from "three";
import { poseDeBolas } from "@modules/fauna/application/guardias";
import type { Bola } from "@modules/fauna/domain/guardia";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { ESCULTURAS_GALERIA } from "@modules/fauna/data/morfologia/esculturas-tiburones";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { CuerpoEsculpido } from "./esculpido";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { FiguraMorfologica } from "./morfologia";

/**
 * LA INSIGNIA DE UN ESCENARIO, JUNTO A SU GUARDIÁN (O1, O16; fauna/application/guardias.ts `PAREJAS`): el animal explotado
 * que el santuario defiende, a la escala de los emblemas (×776), jugando junto a la cabeza del dragón en su ronda; y la
 * esfera translúcida donde se gesta la siguiente cría (O3), con ella dentro. La escena le da el cuerpo de `enLaEstela`,
 * el mismo que mira la prueba común.
 */
export interface OpcionesInsignia {
  readonly especie: string;
  /** Su cuerpo en cada momento: el de `enLaEstela` con su emblema. */
  readonly cuerpo: (t: number) => readonly Bola[];
  readonly adulto: number;
  readonly nace: number;
  /** La esfera de su vientre, con la cría dentro; ninguna si se gesta en otra parte (la Sabana: en el lago del Comandante). */
  readonly esfera?: { readonly x: number; readonly y: number; readonly z: number; readonly r: number };
  /** Cómo se mueve al volar (a la hora `t` de la escena); si no, su `gesto` (andar). */
  readonly pose?: (t: number) => Parameters<FiguraMorfologica["aplicar"]>[0];
  readonly gesto?: GestoId;
  /** Sin la bruma de la escena (donde es tan densa que no se vería). */
  readonly sinNiebla?: boolean;
}

export class InsigniaVuelo {
  readonly root = new THREE.Group();
  private readonly fig: FiguraMorfologica;
  private readonly cuerpos: CuerpoEsculpido[] = [];

  constructor(private readonly o: OpcionesInsignia) {
    this.root.name = `insignia-${o.especie}`;
    this.fig = this.figura(o.adulto);
    const e = o.esfera;
    if (e) this.vientre(e, o.nace);
    for (const c of this.cuerpos) c.update();
    // It is seen whole from afar, like its guardian: the scene's haze (its storm is far nearer) does not cover it.
    // (Its own copies: the blocks' materials are shared with every animal of that colour.)
    const propios = new Map<THREE.Material, THREE.Material>();
    const propio = (m: THREE.Material): THREE.Material => {
      let q = propios.get(m);
      if (!q) {
        propios.set(m, (q = m.clone()));
        (q as THREE.MeshStandardMaterial).fog = false;
      }
      return q;
    };
    if (o.sinNiebla)
      this.root.traverse((n) => {
        const k = n as THREE.Mesh;
        if (k.material) k.material = Array.isArray(k.material) ? k.material.map(propio) : propio(k.material);
      });
  }

  /** The womb's sphere: water and light, the young seen through it. */
  private vientre(e: NonNullable<OpcionesInsignia["esfera"]>, nace: number): void {
    const cria = this.figura(nace);
    cria.root.position.set(e.x, e.y - 0.2 * nace, e.z);
    const agua = new THREE.Mesh(new THREE.SphereGeometry(e.r, 40, 28), new THREE.MeshStandardMaterial({ color: 0x9fd4e8, emissive: 0x2a6a86, emissiveIntensity: 0.6, transparent: true, opacity: 0.32, roughness: 0.15, depthWrite: false }));
    agua.position.set(e.x, e.y, e.z);
    this.root.add(agua);
  }

  private figura(largo: number): FiguraMorfologica {
    const m = figuraDeEspecie(this.o.especie)!;
    const f = new FiguraMorfologica(m, { escala: ESCALA_EMBLEMA });
    f.root.scale.setScalar(largo);
    if (this.o.pose) f.aplicar(this.o.pose(0), 0);
    const esc = ESCULTURAS_GALERIA[m.id];
    if (esc) this.cuerpos.push(new CuerpoEsculpido(f, esc, { sombras: false }));
    this.root.add(f.root);
    return f;
  }

  /** Dónde está ahora (su centro). */
  en(out = new THREE.Vector3()): THREE.Vector3 {
    return out.copy(this.fig.root.position);
  }

  /** Cada fotograma, con el reloj de la ronda de su guardián. */
  update(t: number): void {
    const p = poseDeBolas(this.o.cuerpo(t));
    const r = this.fig.root;
    r.position.set(p.x, p.y, p.z);
    r.rotation.set(-p.cabeceo, p.rumbo, 0, "YXZ");
    if (this.o.pose) this.fig.aplicar(this.o.pose(t), t);
    else this.fig.animar(this.o.gesto ?? "andar", t);
    this.cuerpos[0]?.update();
  }
}
