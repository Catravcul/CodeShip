import * as THREE from "three";
import type { JointId } from "@modules/body/domain/skeleton";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { lookOf } from "@modules/sanctuary-one/data/looks";
import type { Figuras } from "./figura";
import { cargarPartes, estrechar, montarPartes, TALLE, urlModeloPersona, type Cargado, type PersonaModelada } from "./persona-modelo";

/**
 * WORK UNIFORMS AS GARMENTS OF THEIR OWN (Berón 2026-12-20: «crear los uniformes de manera que sea fácil colocarlos
 * sobre personas»; docs/design/personajes.md, «Uniformes como prendas sueltas»). Each uniform of Berón's sheets
 * (PER-001.x) is a glTF made by tools/blender/uniformes.py on the game's skeleton, once per base body (public/modelos/
 * uniformes/<id>-<hombre|mujer>.glb): its garments and the skin it leaves showing below the head.
 *
 * Put on a person's Blender model (persona-modelo.ts), it shows their own head (face, eyes, teeth, earrings and, unless
 * the uniform covers it, hair) over the uniform's body; the rest of the person (their own clothes and body) hides. The
 * uniform's skin takes the person's own skin material: both bodies come from the same base mesh, with the same UVs.
 * The uniform is made on a mannequin, so it is FITTED to whoever wears it (Berón 2026-12-27: «las ropas deben hacerse
 * para que se peguen a los cuerpos de los personajes y no cambiarles el cuerpo»): figuras.json has everyone's build,
 * measured on their bare body, and the garment goes from the mannequin's to theirs (figura.ts, `estrechar`).
 * Only the realistic models (fase 3) can wear one; the older ones keep the sculpted figure's outfit.
 */
export type Base = "hombre" | "mujer";

/** The tone the mannequins' skin was painted at (componentes.py `TONO_BASE`). */
const TONO_BASE = new THREE.Color(0xe8bfa0);
/** What multiplies that painted skin to give it this colour. */
export const tinteDe = (c: THREE.Color): THREE.Color => c.setRGB(c.r / TONO_BASE.r, c.g / TONO_BASE.g, c.b / TONO_BASE.b);

/** The uniforms that cover the hair (a hard hat, a surgeon's cap, the nuclear helmet): the person's hair hides under them. */
export const CUBRE_PELO: ReadonlySet<UniformeId> = new Set<UniformeId>(["obra", "quirofano", "electricista", "nuclear"]);

/** Everyone's build and the mannequins' (tools/blender/figura.py), fetched once; undefined if it cannot be. */
let figuras: Promise<Figuras | undefined> | undefined;
export const cargarFiguras = (): Promise<Figuras | undefined> =>
  (figuras ??= fetch(`${import.meta.env.BASE_URL}modelos/uniformes/figuras.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Figuras>) : undefined))
    .catch(() => undefined)
    .then((f) => {
      if (!f) figuras = undefined;                                      // (the next uniform asks again)
      return f;
    }));

export const urlUniforme = (id: UniformeId, base: Base): string => `${import.meta.env.BASE_URL}modelos/uniformes/${id}-${base}.glb`;

/** The file of the uniform `id` for this person's model; undefined, it cannot wear one (an older model). */
export function urlUniformePara(modelo: THREE.Object3D, id: UniformeId): string | undefined {
  const cuerpo = cuerpoDe(modelo);
  return cuerpo && urlUniforme(id, baseDe(cuerpo));
}

/** A model's body (its skin material is called «piel»), if it is a realistic one. */
function cuerpoDe(modelo: THREE.Object3D): THREE.SkinnedMesh | undefined {
  let out: THREE.SkinnedMesh | undefined;
  modelo.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh && !Array.isArray(m.material) && m.material.name === "piel") out = m;
  });
  return out;
}

/** Which base a realistic model was made on (Blender's female base mesh keeps its name). */
function baseDe(cuerpo: THREE.SkinnedMesh): Base {
  return /female_realistic/i.test(String(cuerpo.userData.parte ?? cuerpo.name)) ? "mujer" : "hombre";
}

/** The triangles of a body whose highest corner weight on the Head joint passes `vale`. */
function porCabeza(geo: THREE.BufferGeometry, huesos: readonly JointId[], vale: (peso: number) => boolean): THREE.BufferGeometry {
  const head = huesos.indexOf("Head");
  const si = geo.getAttribute("skinIndex");
  const sw = geo.getAttribute("skinWeight");
  const w = new Float32Array(si.count);
  for (let v = 0; v < si.count; v++) for (let k = 0; k < 4; k++) if (si.getComponent(v, k) === head) w[v]! += sw.getComponent(v, k);
  const idx = geo.getIndex();
  const n = idx ? idx.count : si.count;
  const at = (i: number) => (idx ? idx.getX(i) : i);
  const keep: number[] = [];
  for (let t = 0; t < n; t += 3) {
    const a = at(t), b = at(t + 1), c = at(t + 2);
    if (vale(Math.max(w[a]!, w[b]!, w[c]!))) keep.push(a, b, c);
  }
  const out = geo.clone();
  out.setIndex(keep);
  return out;
}

/** Only the head of a body: the triangles with a corner mostly on the Head joint (the neck overlaps the uniform's). */
const soloCabeza = (geo: THREE.BufferGeometry, huesos: readonly JointId[]) => porCabeza(geo, huesos, (w) => w > 0.6);

/** The uniform's skin up to the neck: its own jaw, wider than a slim face, would show through the person's. */
export const sinCabeza = (geo: THREE.BufferGeometry, huesos: readonly JointId[]) => porCabeza(geo, huesos, (w) => w <= 0.75);

/**
 * The uniform `id` for the person whose model is `modelo`, skinned on these joints: a group to add to the figure.
 * Undefined if the model cannot wear one (an older model) or the uniform cannot be fetched.
 */
export async function uniformeSobre(
  modelo: THREE.Object3D,
  id: UniformeId,
  articulaciones: Readonly<Record<JointId, THREE.Object3D>>,
): Promise<THREE.Object3D | undefined> {
  const cuerpo = cuerpoDe(modelo);
  if (!cuerpo) return undefined;
  try {
    const persona = modelo.userData.persona as PersonaModelada | undefined;
    const t = persona && TALLE[persona];
    const base = baseDe(cuerpo);
    const [enteras, F] = await Promise.all([cargarPartes(urlUniforme(id, base)), cargarFiguras()]);
    // their own body, from the mannequin's the uniform was made on: the same rule for everyone
    const de = F?.maniquies[base];
    const a = persona && F?.personas[persona];
    const figura = de && a ? { de, a } : undefined;
    const partes = enteras.map((p) => ({ ...p, geometry: estrechar(p.geometry, p.huesos, t, figura) }));
    const grupo = montarPartes(`uniforme-${id}`, partes, articulaciones, (p) => (p.nombre === "piel" ? cuerpo.material : undefined), persona);
    const piel = cuerpoDe(grupo);
    if (piel) piel.geometry = sinCabeza(piel.geometry, (piel.userData as { huesos?: readonly JointId[] }).huesos ?? []);
    return grupo;
  } catch {
    return undefined;
  }
}

/**
 * The uniform on someone whose model is an older one, all of a piece (Gohageneis): what hangs from their head, over the
 * uniform on the mannequin of their base, its skin in their tone.
 */
async function sobreAntiguo(persona: PersonaModelada, suyas: Cargado, id: UniformeId): Promise<Cargado> {
  const look = lookOf(persona);
  const prenda = await cargarPartes(urlUniforme(id, look.feminine ? "mujer" : "hombre")).catch(() => undefined);
  if (!prenda) return suyas;
  const cabeza = suyas.map((p) => ({ ...p, geometry: soloCabeza(p.geometry, p.huesos) })).filter((p) => p.geometry.getIndex()!.count > 0);
  return [...cabeza, ...prenda.map((p) => {
    if (p.nombre !== "piel") return p;
    const m = (p.material as THREE.MeshStandardMaterial).clone();
    m.color.copy(tinteDe(new THREE.Color(look.skin)));
    return { ...p, geometry: sinCabeza(p.geometry, p.huesos), material: m };
  })];
}

/** A person's model in the uniform `id`, as parts for a crowd (multitud.ts); one who cannot wear it, as they are. */
export async function partesConUniforme(persona: PersonaModelada, id: UniformeId, articulaciones: Readonly<Record<JointId, THREE.Object3D>>): Promise<Cargado> {
  const suyas = await cargarPartes(urlModeloPersona(persona));
  const modelo = montarPartes(persona, suyas, articulaciones, undefined, persona);
  const uniforme = await uniformeSobre(modelo, id, articulaciones);
  if (!uniforme) return cuerpoDe(modelo) ? suyas : sobreAntiguo(persona, suyas, id);
  vestirModelo(modelo, id);
  return [...modelo.children, ...uniforme.children]
    .filter((o) => o.visible)
    .map((o) => {
      const m = o as THREE.SkinnedMesh;
      return { nombre: String(m.userData.parte), geometry: m.geometry, material: m.material, huesos: m.userData.huesos as readonly JointId[] };
    });
}

/**
 * Show or hide the person's own parts for a uniform: with `id`, only their head (and their hair if the uniform leaves
 * it out); without, all of them again. What is partly their head (a bark mask, the antlers of a headdress) keeps that
 * share: someone whose face is not skin would lose their head otherwise.
 */
export function vestirModelo(modelo: THREE.Object3D, id: UniformeId | undefined): void {
  const cuerpo = cuerpoDe(modelo);
  if (!cuerpo) return;
  type Partes = { entero?: THREE.BufferGeometry; cabeza?: THREE.BufferGeometry; huesos?: readonly JointId[] };
  const soloSuCabeza = (m: THREE.Mesh): THREE.BufferGeometry => {
    const ud = m.userData as Partes;
    ud.entero ??= m.geometry;
    return (ud.cabeza ??= soloCabeza(ud.entero, ud.huesos ?? []));
  };
  const hay = (g: THREE.BufferGeometry): boolean => (g.getIndex()?.count ?? 0) > 0;
  const suCabeza = soloSuCabeza(cuerpo);
  cuerpo.geometry = id ? suCabeza : (cuerpo.userData as Partes).entero!;
  const pelo = !id || !CUBRE_PELO.has(id);
  for (const o of modelo.children) {
    if (o === cuerpo) continue;
    const m = o as THREE.Mesh;
    const ud = o.userData as Partes;
    if (ud.entero) m.geometry = ud.entero;
    const nombre = String(o.userData.parte ?? o.name);
    if (!id || /ojo|eye|diente|pestana/i.test(nombre)) o.visible = true;
    else if (/pelo|hair|rizo|mech/i.test(nombre)) o.visible = pelo;
    else {
      // what hangs only from the head (earrings, a headband, a flower) stays; a headband or flower goes under a cap
      const g = m.geometry;
      if (g && !g.boundingBox) g.computeBoundingBox();
      if (!g?.boundingBox) o.visible = false;
      else if (g.boundingBox.min.y > 1.45) o.visible = pelo || /pendiente|gota|aro/i.test(nombre);
      else {
        const suya = g.getAttribute("skinIndex") ? soloSuCabeza(m) : undefined;
        o.visible = !!suya && hay(suya) && (pelo || !hay(suCabeza));
        if (o.visible) m.geometry = suya!;
      }
    }
  }
}
