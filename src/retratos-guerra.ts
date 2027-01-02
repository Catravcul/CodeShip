import * as THREE from "three";
import type { Forma } from "@modules/macrocosmos/data/catastrofe";
import { santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import type { Receta } from "@modules/personajes/domain/receta";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { ROSTROS, bustoAnimal, bustoCriatura, bustoMaestro, bustoPersona, cuelloVivo, parpadosDe, type Busto } from "./adapters/three/bustos";
import { CatastrofeVista, piezasGigante } from "./adapters/three/catastrofe-guerra";
import { partesHumanas } from "./adapters/three/criatura-humana";
import { BESTIAS_GUERRA } from "./adapters/three/guerra-completos";
import { materialGuerra } from "./adapters/three/guerra-modelos";
import { CubeFigure } from "./adapters/three/interior/figure";
import { cargarPartes, modeloDePersona, urlModeloPersona } from "./adapters/three/persona-modelo";
import { partesDe } from "./adapters/three/personaje";
import { RetratoGuerra } from "./adapters/three/retrato-guerra";
import { partesConUniforme } from "./adapters/three/uniforme-modelo";
import { CUERPO_EL, Wendigo } from "./adapters/three/wendigo";
import { CATALOGO_GUARDIANES } from "./guardianes-catalogo";
import type { Retratado } from "./ui/marco-unidad";

/**
 * WHOSE FACE GOES IN THE FRAME (docs/design/macrocosmos.md §7.12): from who a unit is (ui/marco-unidad.ts `Retratado`) to
 * its bust. Fetched the first time someone is chosen, so that the war does not wait for it.
 */
export { RetratoGuerra };

const ropa = (r: Receta, agua: boolean): Receta => (agua ? { ...r, ropa: "buceo" as UniformeId } : r);

export async function bustoDe(q: Exclude<Retratado, { tipo: "foto" }>): Promise<Busto> {
  switch (q.tipo) {
    case "receta":
      return bustoPersona(await partesDe(ropa(q.receta, q.agua)));
    case "persona": {
      const id = modeloDePersona(q.nombre);
      if (!id) throw new Error(`${q.nombre}: sin modelo`);
      const puesta = q.agua ? "buceo" : q.ropa;
      return bustoPersona(puesta ? await partesConUniforme(id, puesta, new CubeFigure().articulaciones) : await cargarPartes(urlModeloPersona(id)), id);
    }
    case "maestro":
      return bustoMaestro(q.especie, q.rol, q.esfera, q.agua);
    case "animal":
      return bustoAnimal(q.especie);
    case "criatura":
      return q.humana ? bustoPersona(await partesHumanas(q.id)) : bustoCriatura(q.id);
    case "guardian":
      return guardian(q.escenario);
    case "catastrofe":
      return catastrofe(q.escenario, q.forma);
    case "liberado":
      return liberado(q.modelo);
  }
}

/** How much of each guardian the frame takes in and how far over its head's bone it looks (in the catalogue's metres), by eye on each. */
const GUARDIAN: Readonly<Record<string, { readonly alto: number; readonly sube: number; readonly lado: number; readonly luz?: number; /** With no bones, where its head is. */ readonly en?: readonly [number, number, number] }>> = {
  "dragon-sabana": { alto: 0.9, sube: 0, lado: 0.6 },
  "dragon-hielo": { alto: 0.95, sube: -0.05, lado: 0.7 },
  // (White as it is, with less light its shapes show.)
  dragon: { alto: 0.8, sube: -0.1, lado: 1.2, luz: 0.62 },
  ichthyotitan: { alto: 1.5, sube: 0, lado: 0.75 },
  "dragon-oasis": { alto: 0.6, sube: 0, lado: 0.8 },
  "tiranosaurio-colosal": { alto: 2.1, sube: 0, lado: 0.8, en: [0, 0.42, 0.34] },
};

/** The dragons and the Ichthyotitan, as in their catalogue: they fly their round, and the camera stays with their head. */
async function guardian(escenario: string): Promise<Busto> {
  const e = CATALOGO_GUARDIANES.find((x) => x.escenario === escenario && x.parte === "guardianes" && !x.id.startsWith("catastrofe-"))!;
  const s = e.crea(GUARDIAN[e.id]?.en ? "descanso" : "ronda");
  const { alto, sube, lado, luz, en } = GUARDIAN[e.id] ?? { alto: 1, sube: 0, lado: 0.6 };
  await espera(() => !s.esperando);
  s.frame(0);
  const cabeza = s.root.getObjectByName("craneo") ?? s.root.getObjectByName("cabeza") ?? s.root;
  return {
    root: s.root,
    lado,
    ...(luz ? { luz } : {}),
    mira(out) {
      if (en) s.root.localToWorld(out.set(...en));
      else cabeza.getWorldPosition(out).y += sube;
      return alto;
    },
    frame: (_t, dt, animo) => s.frame(dt * (animo === "cansada" ? 0.5 : animo === "pelea" ? 1.4 : 1)),
    dispose: () => s.dispose?.(),
  };
}

/** The natural catastrophe, giant or storm, with the shape it has now. */
async function catastrofe(escenario: string, forma: Forma): Promise<Busto> {
  const { modelo } = santuarioGuerra(escenario)!.catastrofe;
  const piezas = await piezasGigante(modelo);
  const v = new CatastrofeVista(modelo, materialGuerra());
  v.sinPoder();
  await espera(() => v.listo);
  const estado = { x: 0, z: 0, yaw: 0, forma, cambia: 0, andando: false, golpe: Infinity };
  v.frame(0, estado);
  if (forma === "catastrofe") {
    const [y, z] = v.ojosEn;
    return { root: v.root, lado: 0.2, mira: (out) => (out.set(0, y, z), 11), frame: (_t, dt) => v.frame(dt, estado), dispose: () => v.dispose() };
  }
  const r = ROSTROS[modelo] ?? ROSTROS["gigante-sabana"]!;
  let cuerpo: THREE.Mesh | undefined;
  v.root.traverse((o) => void ((o as THREE.Mesh).geometry === piezas.cuerpo.geometry && (cuerpo = o as THREE.Mesh)));
  const parpados = parpadosDe(piezas.cuerpo.geometry, r);
  const gira = cuerpo && cuelloVivo(cuerpo, r);
  cuerpo?.add(parpados.root);
  return {
    root: v.root,
    lado: r.lado ?? 0.3,
    mira: (out) => ((cuerpo ?? v.root).localToWorld(out.set(...r.mira)), r.alto),
    frame(_t, dt, _animo, { giro: [x, y, z], parpado }) {
      v.frame(dt, estado);
      gira?.(x, y, z);
      parpados.mueve(x, y, z, parpado);
    },
    dispose: () => v.dispose(),
  };
}

/** A final boss freed: its jaw and its head move by themselves. */
async function liberado(modelo: string): Promise<Busto> {
  const w = new Wendigo(1, undefined, () => ({ x: 0, z: 0, rumbo: 0 }), { vueloM: 0, zancadaS: 1 }, BESTIAS_GUERRA[modelo]!);
  w.quieta = w.enTierra = true;
  await w.listo;
  // Without its pieces it would be the first Wendigo's body: its picture stays instead.
  if (!w.vestido && BESTIAS_GUERRA[modelo] !== CUERPO_EL) throw new Error(`${modelo}: sin sus piezas`);
  w.frame(0);
  return {
    root: w.root,
    lado: 0.45,
    mira(out) {
      out.copy(w.cabezaEn);
      return 1.5;
    },
    frame: (_t, dt, animo) => w.frame(dt * (animo === "pelea" ? 2.2 : 1)),
  };
}

const espera = async (ya: () => boolean, s = 30): Promise<void> => {
  for (let i = 0; !ya(); i++) {
    if (i > s * 10) throw new Error("no llega");
    await new Promise((r) => setTimeout(r, 100));
  }
};
