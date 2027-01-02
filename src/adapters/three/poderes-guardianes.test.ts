import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { LEY_ESCENARIOS } from "@modules/levels/data/ley-santuarios";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { CATASTROFES } from "@modules/macrocosmos/data/catastrofe";
import { techo } from "@modules/oasis/domain/caverna";
import { RONDA_DRAGON_OASIS, LARGO_DRAGON_OASIS } from "@modules/oasis/data/dragon";
import { enSuCamino } from "@modules/oasis/domain/dragon";
import { ELEMENTOS, PUESTOS_FANTASMA, dondeFantasma } from "@modules/poderes/domain/poder";
import { PODERES, PODER_EN_GUERRA, poderDe } from "@modules/poderes/data/poderes";
import { CATALOGO_GUARDIANES } from "../../guardianes-catalogo";
import { formaFantasma, juntaFantasmas } from "./fantasmas-ambiente";
import { CABE_OASIS, lomoDe, poderDeHuesos, poderDeLigero } from "./poderes-guardianes";
import { PoderVista, porHuesos } from "./poder-guardian";

/** Berón 2026-12-30: no guardian without its power (docs/design/poder-guardianes.md). */
describe("el poder de los guardianes, dibujado", () => {
  it("lo tiene el guardián de cada santuario y cada catástrofe natural", () => {
    const con = CATALOGO_GUARDIANES.filter((e) => e.parte === "guardianes");
    expect(con.length).toBe(LEY_ESCENARIOS.filter((l) => l.guardian || SANTUARIOS_GUERRA.some((s) => s.escenario === l.escenario)).length + CATASTROFES.length);
    for (const e of con) {
      expect(poderDe(e.id), e.id).toBeDefined();
      expect(e.modos[0]!.datos.map(([k]) => k), e.id).toContain("Su poder");
    }
  });
  it("cada fantasma cabe en su sitio, con sus medidas buenas y sin pesar en el móvil", () => {
    for (const e of ELEMENTOS) {
      const g = formaFantasma(e);
      g.computeBoundingBox();
      const { min, max } = g.boundingBox!;
      expect(Number.isFinite(min.x + max.x + min.y + max.y + min.z + max.z), e).toBe(true);
      expect(Math.max(max.x, -min.x, max.z, -min.z), e).toBeLessThan(1);
      expect(max.y, e).toBeLessThan(1.35);
      expect(min.y, e).toBeGreaterThan(-0.3);
      const c = g.getAttribute("aC");
      // Something of it is manifested.
      expect(Math.min(...Array.from({ length: c.count }, (_, i) => c.getX(i))), e).toBeLessThan(0.3);
    }
    for (const p of Object.values(PODERES)) expect(juntaFantasmas(p.fantasmas).index!.count / 3).toBeLessThan(26_000);
  });
  it("en el oasis no atraviesan la bóveda", () => {
    const L = LARGO_DRAGON_OASIS.value;
    for (let t = 0; t < RONDA_DRAGON_OASIS.rondaS; t += 15) {
      const e = [0.35, 0.2, 0, -0.2, -0.4, -0.6].map((f) => enSuCamino(t, f * L).en);
      PUESTOS_FANTASMA.forEach((p, i) => {
        const s = dondeFantasma(p, i, t, e, L, CABE_OASIS);
        expect(s.y + s.talla, `${i} a ${t} s`).toBeLessThan(techo(s.x, s.z));
      });
    }
  });
  it("sigue a su cuerpo, y sin él no se ve", () => {
    const escena = new THREE.Group();
    const cuerpo = new THREE.Group();
    const v = new PoderVista({ poder: PODERES.dragon, largo: 10, espina: porHuesos(cuerpo, ["a", "b"]) });
    escena.add(cuerpo, v.root);
    v.acompana(0, 0.1, false);
    expect(v.root.visible).toBe(false);
    for (const [n, z] of [["a", 5], ["b", -5]] as const) cuerpo.add(Object.assign(new THREE.Object3D(), { name: n }).translateZ(z));
    cuerpo.position.set(100, 20, 0);
    v.acompana(0, 0.1, false);
    expect(v.root.visible).toBe(true);
    expect(v.root.position.x).toBeCloseTo(100);
    expect(v.root.position.y).toBeCloseTo(20);
  });
  it("colosal en su santuario no se ve; el que vive encogido, sí; y en las guerras, todos", () => {
    const quien = (id: "dragon-sabana" | "dragon-oasis", guerra?: string) => {
      const raiz = new THREE.Group();
      new THREE.Group().add(raiz);
      ["cabeza", "cuello", "cuello2", "pecho", "vientre", "cadera", "cola4", "cola5", "cola8", "cola10", "cola12", "cola15", "cola16", "cola19", "cola20", "cola22"].forEach((n, i) => raiz.add(Object.assign(new THREE.Object3D(), { name: n }).translateZ(-i)));
      const v = poderDeHuesos(id, raiz, guerra);
      v.acompana(0, 0.1, false);
      return v.root.visible;
    };
    expect(quien("dragon-sabana")).toBe(false);
    expect(quien("dragon-oasis")).toBe(true);
    expect(quien("dragon-sabana", "reino")).toBe(true);
    for (const s of SANTUARIOS_GUERRA) {
      expect(PODER_EN_GUERRA[s.escenario], s.escenario).toBeDefined();
      const v = poderDeLigero(s.escenario, new THREE.BoxGeometry(20, 2, 12, 1, 1, 12))!;
      v.update(0, 1);
      expect(v.root.visible, s.escenario).toBe(true);
    }
  });
  it("sin huesos sigue el cuerpo, también una cola que se tuerce, y no las alas", () => {
    // A body along z whose tail bends to -x and down, with a wing high at each side.
    const p: number[] = [];
    for (let i = 0; i <= 140; i++) {
      const z = 14 - i * 0.2;
      const b = Math.max(0, -z - 4) / 10;
      for (const [dx, dy] of [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]] as const) p.push(-3 * b + dx, -2 * b + dy, z);
    }
    for (const x of [-13, -8, 8, 13]) p.push(x, 6, 0);
    const lomo = lomoDe(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)), 8);
    expect(lomo[0]!.z).toBeCloseTo(14);
    expect(lomo[3]!.y).toBeCloseTo(0);
    expect(lomo[7]!.x).toBeLessThan(-2.5);
    expect(lomo[7]!.y).toBeLessThan(-1.6);
  });
  it("en el catálogo, cada guardián se ve de las dos tallas", () => {
    for (const e of CATALOGO_GUARDIANES.filter((e) => e.clase === "Guardián")) expect(e.modos.map((m) => m.id), e.id).toContain(e.id === "dragon-oasis" ? "colosal" : "encogido");
  });
});
