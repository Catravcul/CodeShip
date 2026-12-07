import * as THREE from "three";
import type { PupaPlan } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { ceilingAt } from "@modules/aerial-sanctuary/data/montana";
import { arbolDePolinizar, tamanoAbeja, tramoAbeja, type AbejaMiembro, type TareaAbeja } from "@modules/aerial-sanctuary/domain/abeja-miembro";
import { LECCIONES_ABEJA, type LeccionAbeja } from "@modules/aerial-sanctuary/data/abeja-lecciones";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import { FiguraMorfologica } from "./morfologia";

/**
 * The giant bees living in sanctuary 3 (domain/abeja-miembro.ts, Berón 2026-12-07): each born in the cell floating at
 * the pyramid's middle, flown down to her perch on the island, learning there, then going about her jornada: asleep clinging under her
 * cell, on watch in circles under the roof, pollinating the colossal trees' flowers one tree after another, carrying
 * loads between her perch and the shore's docks, dancing on her perch. Drawn with the morphology library's worker of
 * Apis cerana (fauna/data/morfologia, its blocks and gestures), at her size; her gesture shows what she does.
 */
const SPEED = 30;

interface Viva {
  readonly fig: FiguraMorfologica;
  readonly basket: THREE.Object3D;
  at: THREE.Vector3;
  yaw: number;
}

export interface SitioAbeja {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly que: TareaAbeja;
}

export class AbejasVivas {
  readonly root = new THREE.Group();
  private readonly vivas = new Map<number, Viva>();
  /** Her length, m (as the cell lets her: data/pupa-abeja.ts). */
  readonly largo: number;

  /** `trees`: where the colossal trees stand (their flowers); `docks`: the shore's docks she carries loads to. */
  constructor(
    private readonly P: PupaPlan,
    private readonly trees: () => readonly { readonly x: number; readonly z: number }[],
    private readonly docks: () => readonly { readonly x: number; readonly y: number; readonly z: number }[],
  ) {
    this.root.name = "abejas-miembro";
    this.largo = P.cell.beeLength;
  }

  /**
   * Where she rests by her perch: facing the lookout (south) with her head over the perch, half her length short of
   * the lookout (she is ~0,55 of her length tall: one standing there sees her face), her body over the garden.
   */
  reposo(): { x: number; y: number; z: number; yaw: number } {
    return { x: this.P.x, y: this.P.galleryY, z: this.P.gallery.z0 + 1 + 1.2 * this.largo, yaw: Math.PI };
  }

  /** Where her day takes her at an hour (world point of her feet, her heading). */
  donde(a: AbejaMiembro, hour: number): SitioAbeja {
    const t = tramoAbeja(a, LECCIONES_ABEJA, hour);
    const P = this.P;
    const C = P.cell;
    const L = this.largo;
    const rest = this.reposo();
    switch (t.que) {
      case "dormir":
        // Clinging under her cell's mouth, at the pyramid's middle.
        return { x: C.x, y: C.top - C.h - 0.35 * L, z: C.z, yaw: a.n, que: t.que };
      case "aprender":
      case "comer":
      case "bailar":
        return { ...rest, que: t.que };
      case "vigilar": {
        // Round the hall under the roof, one turn every two hours.
        const r = 220;
        const ang = (hour / 2) * Math.PI * 2 + a.n;
        const x = P.x + Math.cos(ang) * r;
        const z = P.z + Math.sin(ang) * r;
        return { x, y: ceilingAt(x, z) - 3 * L, z, yaw: -ang, que: t.que };
      }
      case "polinizar": {
        // At the crown of the tree whose turn it is, on its side towards the middle, under the roof.
        const ts = this.trees();
        if (!ts.length) return { ...rest, que: t.que };
        const tr = ts[arbolDePolinizar(hour, ts.length)]!;
        const dx = P.x - tr.x;
        const dz = P.z - tr.z;
        const d = Math.hypot(dx, dz) || 1;
        const x = tr.x + (dx / d) * (0.8 * L);
        const z = tr.z + (dz / d) * (0.8 * L);
        return { x, y: ceilingAt(x, z) - 2.5 * L, z, yaw: Math.atan2(-dx, -dz), que: t.que };
      }
      case "cargar": {
        // To and fro between her perch and the shore's docks, one round every half hour, high over the lake.
        const ds = this.docks();
        if (!ds.length) return { ...rest, que: t.que };
        const trip = hour * 2;
        const dock = ds[Math.floor(trip) % ds.length]!;
        const f = trip % 1;
        const go = f < 0.5 ? f * 2 : 2 - f * 2;
        const x = rest.x + (dock.x - rest.x) * go;
        const z = rest.z + (dock.z - rest.z) * go;
        const y = rest.y + (dock.y - rest.y) * go + Math.sin(Math.PI * go) * 120;
        return { x, y, z, yaw: Math.atan2(dock.x - rest.x, dock.z - rest.z) + (f < 0.5 ? 0 : Math.PI), que: t.que };
      }
    }
  }

  /** Each frame: the members alive, the hour, and whether one is being taught (by her number). */
  update(dt: number, t: number, members: readonly AbejaMiembro[], hour: number, now: number, teaching?: { n: number; leccion: LeccionAbeja }): void {
    for (const [n, v] of this.vivas)
      if (!members.some((m) => m.n === n)) {
        v.fig.dispose();
        this.vivas.delete(n);
      }
    for (const m of members) {
      let v = this.vivas.get(m.n);
      const want = this.donde(m, hour);
      if (!v) {
        v = this.build();
        // Born: she has just landed in the middle of her perch (s3-bee-pupa.ts brought her down).
        v.at.set(this.P.x, this.P.galleryY, this.P.z);
        this.vivas.set(m.n, v);
        this.root.add(v.fig.root);
      }
      const lesson = teaching?.n === m.n ? teaching.leccion : undefined;
      const to = new THREE.Vector3(want.x, want.y, want.z);
      // Shown a lesson: flying her drawing in loops over her perch.
      if (lesson?.muestra === "vuelo") to.add(new THREE.Vector3(Math.cos(t * 0.6) * this.largo, this.largo * 0.8, Math.sin(t * 1.2) * this.largo * 0.5));
      const d = to.clone().sub(v.at);
      const dist = d.length();
      let moving = false;
      // Far behind (a jump of hours), she is simply there.
      if (dist > 1500) v.at.copy(to);
      else if (dist > 0.5) {
        v.at.addScaledVector(d.normalize(), Math.min(dist, SPEED * dt));
        if (Math.hypot(d.x, d.z) > 0.1) v.yaw = Math.atan2(d.x, d.z);
        moving = true;
      } else v.yaw = want.yaw;
      const fig = v.fig;
      fig.root.position.copy(v.at);
      // Dancing: the waggle run, her body swinging side to side as she walks straight (von Frisch 1967).
      const waggle = want.que === "bailar" || lesson?.muestra === "danza";
      fig.root.rotation.set(0, v.yaw + (waggle ? 0.25 * Math.sin(t * 13) : 0), lesson?.muestra === "alarma" ? 0.12 * Math.sin(t * 20) : 0);
      fig.root.scale.setScalar(this.largo * tamanoAbeja(m, now));
      v.basket.visible = want.que === "cargar" || lesson?.muestra === "carga";
      fig.animar(this.gesto(want.que, moving, lesson), t + m.n * 3);
    }
  }

  private gesto(que: TareaAbeja, moving: boolean, lesson?: LeccionAbeja): GestoId {
    if (lesson) return lesson.muestra === "vuelo" || lesson.muestra === "carga" ? "volar" : lesson.muestra === "flores" ? "comer" : lesson.muestra === "danza" ? "andar" : "alerta";
    if (moving || que === "vigilar" || que === "cargar" || que === "polinizar") return que === "polinizar" && !moving ? "comer" : "volar";
    if (que === "bailar") return "andar";
    if (que === "comer") return "comer";
    return "calma";
  }

  /** One bee: the morphology library's Apis cerana, length 1 (scaled to hers), and a basket she carries. */
  private build(): Viva {
    const fig = new FiguraMorfologica(morfologia("abeja")!);
    fig.root.name = "abeja-miembro";
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: 0x8a5a2a, roughness: 0.9 }));
    // Under her body, between her legs (her length is 1 here: the root's scale is her length).
    basket.position.set(0, -0.06, 0);
    basket.visible = false;
    basket.name = "abeja-cesta";
    fig.root.add(basket);
    return { fig, basket, at: new THREE.Vector3(), yaw: 0 };
  }
}
