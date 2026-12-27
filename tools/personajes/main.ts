// Looks at people made from recipes (docs/design/creador-personajes.md): npx vite, then /tools/personajes/?n=6&vista=cara
// (vista: cuerpo | cara | lado | espalda; tropa=<santuario>: its faces; cuerpos=1: one of each build; rasgo=<id>: from −1 to 1).
import * as THREE from "three";
import { CubeFigure } from "../../src/adapters/three/interior/figure";
import { montarPartes } from "../../src/adapters/three/persona-modelo";
import { escalaDe, partesDe } from "../../src/adapters/three/personaje";
import { CUERPOS, ROPAS, type Rasgo } from "../../src/modules/personajes/data/piezas";
import { alAzar, azar, carasDe, normaliza, type Receta } from "../../src/modules/personajes/domain/receta";

const q = new URLSearchParams(location.search);
const vista = q.get("vista") ?? "cuerpo";
const n = Number(q.get("n") ?? 6);
const r = azar(Number(q.get("semilla") ?? 1));
const rasgo = q.get("rasgo") as Rasgo | null;
const base = (q.get("base") ?? undefined) as Receta["base"] | undefined;
const recetas: readonly Receta[] = q.get("tropa")
  ? carasDe(q.get("tropa")!).map((x, i) => ({ ...x, ropa: ROPAS[i]!.id }))
  : q.get("cuerpos")
    ? CUERPOS.map((c) => normaliza({ base, cuerpo: c.id, ropa: q.get("ropa") ?? undefined }))
    : rasgo
      ? [-1, 0, 1].flatMap((k) => (["mujer", "hombre"] as const).map((b) => normaliza({ base: b, rasgos: { [rasgo]: k } })))
      : Array.from({ length: n }, (_, i) => alAzar(r, { ropa: ROPAS[i % ROPAS.length]!.id, ...(base ? { base } : {}) }));
const lienzo = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
lienzo.setSize(innerWidth, innerHeight);
document.body.append(lienzo.domElement);
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x6a6a70);
escena.add(new THREE.HemisphereLight(0xffffff, 0x665544, 1.8));
const sol = new THREE.DirectionalLight(0xffffff, 2.2);
sol.position.set(2, 4, 5);
escena.add(sol);
const cara = vista === "cara";
const paso = cara ? 0.42 : 0.95;
await Promise.all(recetas.map(async (x, i) => {
  const f = new CubeFigure();
  const partes = await partesDe(x);
  for (const o of f.root.children) o.traverse((h) => void ((h as THREE.Mesh).isMesh && (h.visible = false)));
  const m = montarPartes("propio", partes, f.articulaciones);
  const caja = new THREE.Group();
  caja.add(f.root);
  f.root.add(m);
  caja.position.x = (i - (recetas.length - 1) / 2) * paso;
  caja.rotation.y = vista === "lado" ? Math.PI / 2 : vista === "espalda" ? Math.PI : 0;
  if (!cara) caja.scale.setScalar(escalaDe(x));
  if (q.get("anda")) f.walk(i, 1);
  for (let k = 0; k < 60; k++) f.update(1 / 30, 8);
  escena.add(caja);
}));
const ancho = recetas.length * paso;
const cam = new THREE.PerspectiveCamera(20, innerWidth / innerHeight, 0.05, 100);
const lejos = Math.max(ancho / 2 / Math.tan(((20 * Math.PI) / 360)) / cam.aspect, cara ? 1.2 : 6.2);
cam.position.set(0, cara ? 1.66 : 1.05, lejos);
cam.lookAt(0, cara ? 1.62 : 0.95, 0);
lienzo.render(escena, cam);
Object.assign(window, { ready: true, info: lienzo.info.render });
