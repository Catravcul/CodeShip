import * as THREE from "three";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { ESCULTURAS_GALERIA } from "@modules/fauna/data/morfologia/esculturas-tiburones";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";

/**
 * The pictures of the animals' strip (ui/catalogo-marco.ts): each species' own figure, seen three quarters from the
 * front, drawn once when it comes in sight, one at a time so the page never stops for long.
 */
const W = 246;
const H = 183;
let taller: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera } | undefined;
let cola: Promise<unknown> = Promise.resolve();
const hechas = new Map<string, Promise<string | undefined>>();

function preparar(): NonNullable<typeof taller> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(W, H, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x4a4030, 1.9));
  const sol = new THREE.DirectionalLight(0xfff0d8, 2.4);
  sol.position.set(3, 5, 4);
  scene.add(sol);
  return { renderer, scene, camera: new THREE.PerspectiveCamera(30, W / H, 0.01, 200) };
}

function dibujar(m: Morfologia): string {
  const { renderer, scene, camera } = (taller ??= preparar());
  const fig = new FiguraMorfologica(m, { escala: 2 / m.largo.valor });
  try {
    scene.add(fig.root);
    const esc = ESCULTURAS_GALERIA[m.id];
    const cuerpo = esc ? new CuerpoEsculpido(fig, esc) : undefined;
    fig.animar(m.movimiento.gestos.includes("calma") ? "calma" : m.movimiento.gestos[0]!, 0.4);
    cuerpo?.update();
    const s = new THREE.Box3().setFromObject(fig.root).getBoundingSphere(new THREE.Sphere());
    const r = (s.radius / Math.sin((camera.fov * Math.PI) / 360)) * 0.86;
    camera.position.set(s.center.x + r * 0.74, s.center.y + r * 0.24, s.center.z + r * 0.63);
    camera.lookAt(s.center);
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL("image/webp", 0.85);
  } finally {
    scene.remove(fig.root);
    fig.dispose();
  }
}

export function miniaturaDe(m: Morfologia): Promise<string | undefined> {
  let p = hechas.get(m.id);
  if (!p) {
    p = cola.then(() => new Promise<string | undefined>((listo) => setTimeout(() => {
      try {
        listo(dibujar(m));
      } catch {
        // Without its picture, the strip keeps the paw.
        listo(undefined);
      }
    }, 30)));
    cola = p;
    hechas.set(m.id, p);
  }
  return p;
}
