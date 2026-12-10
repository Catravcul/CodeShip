import type * as THREE from "three";
import { FiguraMorfologica } from "./morfologia";
import { insectoConRasgosHumanos, type RasgosPersona } from "@modules/fauna/data/morfologia/rasgos-forma";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { HUMANA } from "@modules/magia/domain/formas";
import type { Look } from "@modules/sanctuary-one/data/looks";

/**
 * LA FORMA DE ELLA CON EL «CAMBIO DE FORMA» (T54, D49; docs/design/grimorio.md §Cambio de forma). En su forma natural
 * (humana) se ve su figura de siempre; en la de un insecto, el insecto de la librería de morfología con sus rasgos
 * humanos (rasgos-forma.ts: su pelo, su cara y su ropa), del largo de su estatura por su talla, en el mismo `rig` (sigue
 * su sitio, su giro y la primera persona). Una figura por forma, hecha la primera vez que se toma (≈ 150 bloques); se
 * anima con el gesto de lo que hace (andar, volar, calma; nadando, el de su especie más cercano).
 */
export class FormaFigura {
  private fig: FiguraMorfologica | undefined;
  private readonly hechas = new Map<string, FiguraMorfologica>();
  private t = 0;
  /** La forma que se ve ahora (`humana` = su figura de siempre). */
  forma = HUMANA;

  constructor(
    private readonly rig: THREE.Object3D,
    /** Su figura humana de siempre (se esconde en otra forma). */
    private readonly humana: THREE.Object3D,
    private readonly rasgos: RasgosPersona,
  ) {}

  /** Cambia a la forma `id` (la humana o la de un insecto de la nave). */
  poner(id: string): void {
    if (id === this.forma) return;
    this.forma = id;
    if (this.fig) this.fig.root.visible = false;
    this.fig = undefined;
    if (id !== HUMANA) {
      let f = this.hechas.get(id);
      if (!f) {
        f = new FiguraMorfologica(insectoConRasgosHumanos(id, this.rasgos));
        f.root.name = `forma-${id}`;
        this.rig.add(f.root);
        this.hechas.set(id, f);
      }
      f.root.visible = true;
      this.fig = f;
    }
    this.humana.visible = !this.fig;
  }

  /** Cada fotograma: su largo (m: su estatura por su talla) y el gesto de lo que hace. */
  update(dt: number, largoM: number, gesto: GestoId): void {
    const f = this.fig;
    if (!f) return;
    this.t += dt;
    f.root.scale.setScalar(largoM);
    f.animar(gesto, this.t);
  }
}

/** Los rasgos de una persona de su `Look` (sanctuary-one/data/looks.ts): pelo, piel, ojos, labios, camiseta. */
export function rasgosDeLook(id: string, l: Look): RasgosPersona {
  return {
    id,
    pelo: l.hair,
    piel: l.skin,
    ojos: l.eyes,
    ...(l.lips !== undefined ? { labios: l.lips } : {}),
    ropa: l.top,
    peloLargo: /largo|melena|rizado|bob/.test(l.hairStyle ?? ""),
  };
}
