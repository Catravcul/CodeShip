import type * as THREE from "three";
import { GentePropia, type PuestoGente } from "./gente-propia";
import { SALAS_SUBE_M, enElLago, type IslaVista, type IslasVista } from "./adapters/three/nubes-abierto-islas";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import { ABRE_H, CAMPO, CIERRA_H, grupoDe, type CampoId, type HaceNubes } from "@modules/nubes-abierto/data/gente";
import { INTERIORES_NUBES, PUESTOS_NUBES, caminoSalas, type PuestoSala } from "@modules/nubes-abierto/domain/interiores";
import { MAR_DE_NUBES_Y, PARADA_ISLA, giroDe } from "@modules/nubes-abierto/data/nubes-abierto";

/**
 * THE PEOPLE OF THE CLOUDS (docs/design/nubes-abierto.md «Su gente»): those of every sanctuary (gente-propia.ts), at the
 * places of modules/nubes-abierto/data/gente.ts. On an island their spots come from its own model: level, in the open and
 * out of its lake; they are looked for when she comes near it.
 */
type Punto = { readonly x: number; readonly y: number; readonly z: number };
/** From how near an island's spots are looked for, m. */
const BUSCA_M = 330;
const CARA_M = 2.6;
const ESPIRAL = 2.39996;

export class GenteNubes extends GentePropia {
  /** The hour here (also her masters'). */
  hora = 9.2;
  private jornada = 0;
  constructor(tierra: { suelo(x: number, z: number): number | undefined; libre(x: number, z: number): boolean }, { islas, listo }: Pick<IslasVista, "islas" | "listo">) {
    // (One whose model never came keeps the ground made for it.)
    let todas = false;
    void listo.then(() => void (todas = true));
    const cerca = new Set<IslaVista>();
    const enIsla = new Map<IslaVista, readonly Punto[]>();
    const enCampo = new Map<CampoId, readonly Punto[]>();
    /** Ring by ring round the middle of a spot, where one can stand. */
    const campo = (c: CampoId): readonly Punto[] => {
      let ps = enCampo.get(c);
      if (!ps) {
        const out: Punto[] = [];
        const o = CAMPO[c];
        for (let k = 0; k < 400 && out.length < 10; k++) {
          const r = CARA_M * (0.75 + 0.42 * Math.sqrt(k));
          const [x, z] = [o.x + Math.cos(k * ESPIRAL) * r, o.z + Math.sin(k * ESPIRAL) * r];
          const y = tierra.suelo(x, z);
          if (y === undefined || !tierra.libre(x, z) || out.some((q) => Math.hypot(q.x - x, q.z - z) < 1.9)) continue;
          if (Math.abs((tierra.suelo(x + 1, z) ?? 99) - y) > 0.6 || Math.abs((tierra.suelo(x, z + 1) ?? 99) - y) > 0.6) continue;
          out.push({ x, y, z });
        }
        enCampo.set(c, (ps = out));
      }
      return ps;
    };
    /** The open level ground of an island before its building, from its plaza out. */
    const isla = (w: IslaVista): readonly Punto[] => {
      let ps = enIsla.get(w);
      if (!ps) {
        const out: Punto[] = [];
        const s = w.solidos;
        const llano = (x: number, z: number): number | undefined => {
          const t = s.tramos(x, z);
          const y = t[t.length - 1];
          return y === undefined || y < -1.5 || y > 3 || Math.hypot((x - w.lago.x) / (w.lago.rx + 2), (z - w.lago.z) / (w.lago.rz + 2)) < 1 ? undefined : y;
        };
        for (let k = 0; k < 2600 && out.length < 20; k++) {
          const r = 1.35 * Math.sqrt(k);
          const [x, z] = [Math.cos(k * ESPIRAL) * r, w.tierra.rz * 0.55 + Math.sin(k * ESPIRAL) * r];
          if (Math.hypot(x / w.tierra.rx, z / w.tierra.rz) > 0.9) continue;
          const y = llano(x, z);
          // (Not where the carpets land.)
          const a = PARADA_ISLA[w.nodo.id]!;
          if (y === undefined || Math.hypot(x - a.x, z - a.z) < 5 || [0, 1, 2, 3, 4, 5, 6, 7].some((a) => Math.abs((llano(x + 1.3 * Math.cos(a * 0.785), z + 1.3 * Math.sin(a * 0.785)) ?? 99) - y) > 0.35)) continue;
          const q = w.fuera(x, z);
          if (out.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < 2.6)) continue;
          out.push({ x: q.x, y: w.nodo.y + y, z: q.z });
        }
        enIsla.set(w, (ps = out));
      }
      return ps;
    };
    super({
      nombre: "gente-nubes",
      // (Over the tallest of the buildings, whose towers stand 123 m over their ground.)
      vuelo: 135,
      puesto(_, i, act, dia): PuestoGente | undefined {
        if (act === "dormir") return undefined;
        const { g, k, hace } = grupoDe(act, i, dia);
        if (g.campo) {
          const [o, ps] = [CAMPO[g.campo], campo(g.campo)];
          const q = ps[k % ps.length]!;
          return { ...q, zona: g.campo, sitio: o.sitio, yaw: hace === "mirar" ? k * 1.7 : Math.atan2(o.x - q.x, o.z - q.z), hace };
        }
        const w = islas.find((v) => v.nodo.id === g.en)!;
        const base = { zona: w.nodo.id, sitio: nombreIsla(w), hace };
        if (w.abierta) {
          // She is in it: in its rooms, each at what is done there.
          const ps = PUESTOS_NUBES[w.nodo.id]!;
          const p = ps[k % ps.length]!;
          const q = w.fuera(p.x, p.z);
          return { ...base, x: q.x, y: w.nodo.y + SALAS_SUBE_M + p.y, z: q.z, yaw: giroDe(w.nodo) + (p.a * Math.PI) / 180, hace: hace === "comer" ? hace : (p.hace as HaceNubes), dentro: p };
        }
        const ps = cerca.has(w) ? isla(w) : [];
        const q = ps[k % ps.length];
        // (Far, or not there yet: about there, and not drawn.)
        if (!q) return { ...base, x: w.nodo.x, y: w.nodo.y, z: w.nodo.z, yaw: 0, provisional: true };
        // In twos, each to the other.
        const v = ps[(k ^ 1) % ps.length]!;
        return { ...base, ...q, yaw: hace === "charlar" && Math.hypot(v.x - q.x, v.z - q.z) < 8 ? Math.atan2(v.x - q.x, v.z - q.z) : k * 1.3 };
      },
      ruta(de, a) {
        // In the building she is in, by its doors: never over its roof.
        const w = islas.find((v) => v.abierta);
        const [p, q] = [de, a].map((o) => (o.zona === w?.nodo.id ? (o.dentro as PuestoSala | undefined) : undefined));
        if (!w || (!p && !q)) return undefined;
        return caminoSalas(INTERIORES_NUBES[w.nodo.id]!, p, q).map((o) => ({ ...w.fuera(o.x, o.z), y: w.nodo.y + SALAS_SUBE_M + o.y }));
      },
      suelo(x, z, y) {
        const w = islas.find((v) => cerca.has(v) && Math.hypot(x - v.nodo.x, z - v.nodo.z) < v.r);
        if (!w) return tierra.suelo(x, z);
        const p = w.dentro(x, z);
        const s = w.solidos.suelo(p.x, p.z, y - w.nodo.y, 0.6);
        return typeof s === "number" ? w.nodo.y + s : undefined;
      },
      libre(x, z, y) {
        const w = islas.find((v) => cerca.has(v) && Math.hypot(x - v.nodo.x, z - v.nodo.z) < v.r);
        if (!w) return tierra.libre(x, z);
        const p = w.dentro(x, z);
        return enElLago(w.lago, p) > 1 && y > MAR_DE_NUBES_Y;
      },
    });
    this.mira = (cam) => {
      for (const w of islas) if ((w.lista || todas) && !cerca.has(w) && Math.hypot(cam.x - w.nodo.x, cam.y - w.nodo.y, cam.z - w.nodo.z) < BUSCA_M) return void cerca.add(w);
    };
  }
  private readonly mira: (cam: THREE.Vector3) => void;
  /** With the clock of the workday. */
  pasa(dt: number, cam: THREE.Vector3): void {
    this.hora += (24 * dt) / S1_DAY_REAL_S;
    if (this.hora >= CIERRA_H) {
      this.hora = ABRE_H;
      this.jornada++;
    }
    this.mira(cam);
    this.frame(dt, this.hora, this.jornada, cam);
  }
  /** Live checks: to an hour. */
  ponerHora(h: number): void {
    this.hora = h;
  }
}
const nombreIsla = (w: IslaVista): string => {
  const n = w.nodo.nombre;
  return n === "Residencias" ? "las Residencias" : n.startsWith("Gestión") ? `la ${n}` : `el ${n}`;
};
