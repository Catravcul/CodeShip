import * as THREE from "three";
import { descomprimir } from "./centro-entrenamiento";
import { descargar, montarGlb } from "./descarga";

/**
 * LOS EDIFICIOS POLARES DEL MUNDO ABIERTO (docs/design/terreno-polar.md «Los modelos»): los seis de cast-love/earth/ice a todo
 * detalle (tools/blender/polar_abierto.py → public/modelos/polar/<id>.glb.gz), cada uno su malla, la tela de sus banderas
 * (`-tela`), su cristal (`-vidrio`) y lo que tiene dentro (`-dentro`: muebles y aparatos, que se pueden dejar de dibujar,
 * ajuste «Interiores unidos»), con el color en las esquinas.
 */
export const urlPolar = (id: string): string => `${import.meta.env.BASE_URL}modelos/polar/${id}.glb.gz`;

export interface ModeloPolar {
  readonly cuerpo: THREE.BufferGeometry;
  readonly tela?: THREE.BufferGeometry;
  readonly vidrio?: THREE.BufferGeometry;
  readonly dentro?: THREE.BufferGeometry;
}

const cargas = new Map<string, Promise<ModeloPolar>>();

/** A building's meshes, fetched once (`descargar`: whoever waits on screen sees how far it is, and whether it failed). */
export function modeloPolar(id: string): Promise<ModeloPolar> {
  let c = cargas.get(id);
  if (!c) {
    c = descargar(urlPolar(id), async (datos, texturas) => {
      const { scene } = await montarGlb(await descomprimir(datos), texturas);
      const ms = new Map<string, THREE.BufferGeometry>();
      scene.traverse((o) => void ((o as THREE.Mesh).isMesh && ms.set(o.name, (o as THREE.Mesh).geometry)));
      const cuerpo = ms.get(id);
      if (!cuerpo) throw new Error(`${id}: sin malla`);
      const tela = ms.get(`${id}-tela`);
      const vidrio = ms.get(`${id}-vidrio`);
      const dentro = ms.get(`${id}-dentro`);
      return { cuerpo, ...(dentro ? { dentro } : {}), ...(tela ? { tela } : {}), ...(vidrio ? { vidrio } : {}) };
    });
    c.catch(() => cargas.delete(id));
    cargas.set(id, c);
  }
  return c;
}

/** Their materials: matt and faceted like everything built by hand here, and a glass one sees through. */
export const materialPolar = (): THREE.MeshLambertMaterial => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
export const vidrioPolar = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.2, depthWrite: false });
/** The colossal Solar Commander's (tools/blender/polar_solar.py): what is light is drawn unlit; its veil is seen through. */
export const COLOSAL_POLAR_MODELO = "polar-comandante";
export const luzPolar = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
export const veloPolar = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.24, depthWrite: false });
/** The blue of the plates' banners (in the war, its side's colour). */
export const AZUL_BANDERA = 0x0f4a86;
