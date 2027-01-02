import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { MOTIONS, type MotionId } from "@modules/sanctuary-one/data/animaciones";
import { CUERPO, INICIACION, PASOS_INICIACION, REPOSO } from "@modules/sanctuary-one/data/iniciacion";
import { personFigure, type CubeFigure } from "./figure";
import { motion, poseDistance, StepShow } from "./step-show";
import { retoFrame } from "./reto-focus";

/**
 * The initiation's places on the posed figure (Berón 2026-12-07: «Domenica se estaba sentando del lado opuesto a la
 * silla y parecía sobreponerse en lugar de sentarse encima y me ha dado incluso la impresión de que se encogía»).
 * Doménica is the cube figure at 0,92 (sanctuary-one.ts `avatar`): the body sizes data/iniciacion.ts `CUERPO` uses for
 * her places are measured here on her, posed.
 */
const SCALE = 0.92;

/** Her figure in a rig (feet's origin at 0, facing +z), held in `id` at `clock` until it settles. */
function posed(id: string, clock = 0): { rig: THREE.Group; fig: CubeFigure } {
  const fig = personFigure("Doménica");
  fig.root.scale.setScalar(SCALE);
  const rig = new THREE.Group();
  rig.add(fig.root);
  fig.poseAngles(motion(id, clock));
  for (let i = 0; i < 90; i++) fig.update(0.1, 9);
  rig.updateMatrixWorld(true);
  return { rig, fig };
}

/** Every visible vertex of the figure, world. */
function points(rig: THREE.Object3D): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  rig.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.visible) return;
    const p = m.geometry.attributes.position!;
    for (let i = 0; i < p.count; i++) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
  });
  return out;
}
const minY = (ps: readonly THREE.Vector3[], keep: (p: THREE.Vector3) => boolean) => Math.min(...ps.filter(keep).map((p) => p.y));
const postura = (m: string) => (MOTIONS as Record<string, { postura?: string }>)[m]?.postura;

describe("La iniciación en su sitio: el cuerpo de Doménica posado (CUERPO de data/iniciacion.ts)", () => {
  it("sentada: los muslos 0,36 m sobre sus pies, las nalgas 0,15 m atrás y las rodillas 0,4 m delante", () => {
    const ps = points(posed(REPOSO.sentada).rig);
    const thighs = ps.filter((p) => p.y > 0.2);
    expect(minY(thighs, (p) => p.z > -0.05 && p.z < 0.3)).toBeCloseTo(CUERPO.sentada.debajo, 1);
    expect(Math.abs(minY(thighs, (p) => p.z > -0.05 && p.z < 0.3) - CUERPO.sentada.debajo)).toBeLessThan(0.02);
    const back = Math.min(...thighs.filter((p) => p.y < 0.6).map((p) => p.z));
    expect(Math.abs(-back - CUERPO.sentada.atras)).toBeLessThan(0.05);
    const knees = Math.max(...thighs.filter((p) => p.y < 0.6).map((p) => p.z));
    expect(Math.abs(knees - CUERPO.sentada.rodillas)).toBeLessThan(0.06);
  });

  it("tumbada boca arriba: la espalda 0,61 m sobre el origen, la cabeza detrás (0,8 m) y los talones delante (0,88 m)", () => {
    const ps = points(posed(REPOSO.tumbada).rig);
    expect(Math.abs(Math.min(...ps.map((p) => p.y)) - CUERPO.tumbada.debajo)).toBeLessThan(0.02);
    const zs = ps.map((p) => p.z);
    expect(Math.abs(-Math.min(...zs) - CUERPO.tumbada.cabeza)).toBeLessThan(0.05);
    expect(Math.abs(Math.max(...zs) - CUERPO.tumbada.talones)).toBeLessThan(0.05);
    // The head's underside, where it rests on the pillow.
    expect(Math.abs(minY(ps, (p) => p.z < -0.65) - CUERPO.tumbada.cabezaDebajo)).toBeLessThan(0.03);
  });

  it("de pie: las suelas 0,08 m sobre el origen (su figura a 0,92 con la cadera a 0,95)", () => {
    const ps = points(posed(REPOSO["de-pie"]).rig);
    expect(Math.abs(Math.min(...ps.map((p) => p.y)) - CUERPO["de-pie"].debajo)).toBeLessThan(0.02);
  });

  it("cada movimiento suyo de una postura apoya igual que su reposo (no se hunde ni se encoge al cambiar de paso)", () => {
    for (const q of INICIACION.filter((x) => x.reto && x.sitio && x.sitio.postura !== "de-pie")) {
      const kind = q.sitio!.postura as "sentada" | "tumbada";
      for (const m of PASOS_INICIACION[q.id]!) {
        expect(postura(m), m).toBe(kind);
        for (const clock of [0, 0.7, 1.4, 2.1]) {
          const ps = points(posed(m, clock).rig);
          const low = kind === "sentada" ? minY(ps, (p) => p.y > 0.2 && p.z > -0.05 && p.z < 0.3) : Math.min(...ps.map((p) => p.y));
          expect(Math.abs(low - CUERPO[kind].debajo), `${q.id}: ${m} a ${clock} s`).toBeLessThan(0.03);
        }
      }
    }
  });

  it("cada movimiento de la iniciación se ve: la pose cambia con el tiempo (respira o hace su parte)", () => {
    const ids = new Set<string>();
    for (const q of INICIACION.filter((x) => x.reto)) for (const m of [...PASOS_INICIACION[q.id]!, ...q.reto!.roles.flatMap((r) => [r.motion, ...(r.steps ?? [])])]) ids.add(m);
    for (const id of ids) {
      let most = 0;
      for (const t of [0.4, 0.9, 1.5, 2.2]) most = Math.max(most, poseDistance(motion(id, 0), motion(id, t)));
      expect(most, id).toBeGreaterThan(0.04);
    }
  });

  it("en su sitio se queda en él, mirando a donde toca, todo el reto: antes del primer paso, en cada paso y tras un fallo", () => {
    const show = new StepShow();
    const feet = new THREE.Vector3(2, 0.09, -1);
    const yaw = 1.2;
    const stand = new THREE.Vector3(3, 0, 0);
    show.begin(retoFrame(stand, { x: 2, y: 0, z: -1, sy: 1.2 }, { mount: { feet, yaw, rest: REPOSO.sentada } }));
    const cam = new THREE.PerspectiveCamera(70, 390 / 664, 0.03, 120);
    const fig = personFigure("Doménica");
    fig.root.scale.setScalar(SCALE);
    const rig = new THREE.Group();
    rig.add(fig.root);
    const run = (s: number) => {
      for (let t = 0; t < s; t += 1 / 30) show.frame(1 / 30, cam, rig, fig);
    };
    const there = (what: string) => {
      expect(rig.position.distanceTo(feet), what).toBeLessThan(0.02);
      const facing = new THREE.Vector3(0, 0, 1).applyQuaternion(rig.quaternion);
      expect(facing.angleTo(new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw))), what).toBeLessThan(0.01);
      // Seated (her pelvis 0,5 m over her feet), not standing.
      expect(fig.root.position.y, what).toBeLessThan(0.6);
      expect(rig.scale.x * fig.root.scale.x, `${what}: su escala`).toBeCloseTo(SCALE, 5);
    };
    run(2);
    there("antes del primer paso");
    show.play([{ action: "entrenar", place: "objetivo", vessel: `mov:${"cabeza-ladeada" satisfies MotionId}` }]);
    run(2.5);
    there("en un paso");
    show.rest();
    run(1);
    there("tras un fallo");
  });
});
