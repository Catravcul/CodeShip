import * as THREE from "three";
import { FiguraMorfologica } from "./morfologia";
import { ESPECIES_FORMA, insectoConRasgosHumanos, type RasgosPersona } from "@modules/fauna/data/morfologia/rasgos-forma";
import { morfologia } from "@modules/fauna/data/morfologia";
import { gestoDeForma, pasoBaseHz, pasoVisibleHz, poseDeForma, seMueve, type EstadoForma } from "@modules/fauna/data/morfologia/gesto-forma";
import { HUMANA } from "@modules/magia/domain/formas";
import type { Look } from "@modules/sanctuary-one/data/looks";

/**
 * LA FORMA DE ELLA CON EL «CAMBIO DE FORMA» (T54, D49; docs/design/grimorio.md §Cambio de forma). En su forma natural
 * (humana) se ve su figura de siempre; en la de un insecto, el insecto de la librería de morfología con sus rasgos
 * humanos (rasgos-forma.ts: su pelo, su cara y su ropa), del largo de su estatura por su talla, en el mismo `rig` (sigue
 * su sitio, su giro y la primera persona). Una figura por forma, hecha la primera vez que se toma (≈ 150 bloques); se
 * anima con el gesto de lo que hace (T79, D101: fauna/data/morfologia/gesto-forma.ts): con «Volar», en el aire o bajo
 * el agua, las aladas vuelan con sus alas y las patas recogidas y las demás nadan en el aire; andando, el paso va al
 * ritmo de lo que avanza (con las marchas) y no salta de andar a quieta al chocar.
 */
export class FormaFigura {
  private fig: FiguraMorfologica | undefined;
  private readonly hechas = new Map<string, FiguraMorfologica>();
  /** T78: lo que se escala cada forma para que su medida mayor sea su estatura (1 en los insectos: su largo). */
  private readonly medida = new Map<string, number>();
  private k = 1;
  private t = 0;
  /** El reloj del paso: avanza al ritmo de lo que anda (`pasoVisibleHz`), así el paso no salta al cambiar de marcha. */
  private tPaso = 0;
  private anda = false;
  /** El gesto del último fotograma (para las pruebas en vivo). */
  gesto = "";
  /** La forma que se ve ahora (`humana` = su figura de siempre). */
  forma = HUMANA;

  constructor(
    private readonly rig: THREE.Object3D,
    /** Su figura humana de siempre (se esconde en otra forma). */
    private readonly humana: THREE.Object3D,
    private readonly rasgos: RasgosPersona,
  ) {}

  /** Cambia a la forma `id` (la humana, la de un insecto de la nave o, T78, la de cualquier especie de la librería). */
  poner(id: string): void {
    if (id === this.forma) return;
    this.forma = id;
    if (this.fig) this.fig.root.visible = false;
    this.fig = undefined;
    if (id !== HUMANA) {
      let f = this.hechas.get(id);
      if (!f) {
        // T78 (D99): un insecto de la nave, con sus rasgos; cualquier otra especie de la librería, tal cual.
        const m = ESPECIES_FORMA.includes(id) ? insectoConRasgosHumanos(id, this.rasgos) : morfologia(id);
        if (!m) return void (this.humana.visible = true);
        f = new FiguraMorfologica(m);
        f.root.name = `forma-${id}`;
        // T78: un insecto mide su largo (sin patas ni antenas, como en T54); otra especie, su medida mayor entera (el
        // pulpo con sus brazos, la ballena con su cola), para que ninguna tape la escena.
        f.root.scale.setScalar(1);
        f.root.updateMatrixWorld(true);
        const t = new THREE.Box3().setFromObject(f.root).getSize(new THREE.Vector3());
        this.medida.set(id, ESPECIES_FORMA.includes(id) ? 1 : 1 / Math.max(0.2, t.x, t.y, t.z));
        this.rig.add(f.root);
        this.hechas.set(id, f);
      }
      f.root.visible = true;
      this.fig = f;
      this.k = this.medida.get(id) ?? 1;
    }
    this.humana.visible = !this.fig;
  }

  /**
   * Cada fotograma: su largo (m: su estatura por su talla), dónde está su cuerpo (suelo, agua, aire), si vuela con
   * «Volar» o cae, y su rapidez (m/s, la de sus pies).
   */
  update(dt: number, largoM: number, c: { readonly en: EstadoForma["en"]; readonly vuela: boolean; readonly cae?: boolean; readonly rapidezMs: number }): void {
    const f = this.fig;
    if (!f) return;
    this.t += dt;
    this.anda = seMueve(this.anda, c.rapidezMs);
    const g = gestoDeForma(f.m, { en: c.en, vuela: c.vuela, cae: c.cae ?? false, anda: this.anda });
    this.gesto = g;
    if (g === "andar") this.tPaso += (dt * pasoVisibleHz(f.m, c.rapidezMs, largoM * this.k)) / pasoBaseHz(f.m);
    f.root.scale.setScalar(largoM * this.k);
    f.aplicar(poseDeForma(f.m, g, g === "andar" ? this.tPaso : this.t));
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
