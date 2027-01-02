import * as THREE from "three";
import { COLOSAL_POLAR, giroPolar, SITIOS_POLARES, type SitioPolar } from "@modules/polo/data/polares";
import { AZUL_BANDERA, luzPolar, materialPolar, modeloPolar, veloPolar, vidrioPolar } from "./polar-modelos";

/**
 * LOS EDIFICIOS POLARES EN LA ESCENA (el Terreno Polar, docs/design/terreno-polar.md): cada modelo detallado en su nodo
 * del plano v04, sobre el mar (su línea de flotación es el cero del modelo), girado hacia el Comandante Solar colosal.
 * Se descargan uno tras otro, el más cercano a ella primero, y cada uno aparece al llegar; con tres materiales para los
 * seis (el cuerpo, la tela de las banderas en el azul de las láminas y el cristal). Con ellos, el Comandante Solar colosal
 * del estudio v02 en su témpano (`colosal`), que llega el primero: lo que es luz, sin sombra; su témpano, a la luz del día.
 */
export class PolaresVista {
  readonly root = new THREE.Group();
  /** Resolves when all six are in the scene (a test, or a picture, waits for it). */
  readonly listos: Promise<void>;
  /** What is inside each building, by its place's id, and which are drawn (`interiores`). */
  private readonly dentro = new Map<string, THREE.Mesh>();
  private aLaVista: string | null | undefined;
  private readonly cuerpo = materialPolar();
  private readonly tela = materialPolar();
  private readonly vidrio = vidrioPolar();

  constructor(cerca: { readonly x: number; readonly z: number } = { x: 0, z: 0 }, sitios: readonly SitioPolar[] = SITIOS_POLARES, colosal = true) {
    this.root.name = "edificios-polares";
    this.tela.color.set(AZUL_BANDERA);
    const orden = [...sitios].sort((a, b) => Math.hypot(a.x - cerca.x, a.z - cerca.z) - Math.hypot(b.x - cerca.x, b.z - cerca.z));
    this.listos = (async () => {
      // (If the colossal does not come, the six still do; who waits on `listos` is told at the end.)
      let fallo: unknown;
      const suyo = colosal ? await modeloPolar(COLOSAL_POLAR.modelo).catch((e: unknown) => void (fallo = e)) : undefined;
      if (suyo) {
        const m = suyo;
        const g = new THREE.Group();
        g.name = "polar:comandante";
        g.position.set(COLOSAL_POLAR.x, 0, COLOSAL_POLAR.z);
        g.add(new THREE.Mesh(m.cuerpo, luzPolar()));
        if (m.tela) g.add(new THREE.Mesh(m.tela, this.cuerpo));
        if (m.vidrio) {
          const v = new THREE.Mesh(m.vidrio, veloPolar());
          v.renderOrder = 3;
          g.add(v);
        }
        this.root.add(g);
      }
      for (const s of orden) {
        const m = await modeloPolar(s.modelo);
        const g = new THREE.Group();
        g.name = `polar:${s.id}`;
        g.position.set(s.x, 0, s.z);
        g.rotation.y = giroPolar(s);
        g.add(new THREE.Mesh(m.cuerpo, this.cuerpo));
        if (m.dentro) {
          const d = new THREE.Mesh(m.dentro, this.cuerpo);
          d.visible = this.aLaVista === undefined || this.aLaVista === s.id;
          this.dentro.set(s.id, d);
          g.add(d);
        }
        if (m.tela) g.add(new THREE.Mesh(m.tela, this.tela));
        if (m.vidrio) {
          const v = new THREE.Mesh(m.vidrio, this.vidrio);
          v.renderOrder = 2; // after the sea and the ice seen through it
          g.add(v);
        }
        this.root.add(g);
      }
      if (fallo) throw fallo;
    })();
    this.listos.catch(() => undefined);
  }

  /** Whose inside is drawn: everyone's (undefined), one building's, or none (null): settings/domain/detalle.ts `interiorALaVista`. */
  interiores(de: string | null | undefined): void {
    this.aLaVista = de;
    for (const [id, m] of this.dentro) m.visible = de === undefined || de === id;
  }
}
