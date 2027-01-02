import { EXPLOTADOS } from "./explotados";
import { FAUNA_SABANA_MORF } from "./santuario1-sabana";
import { FAUNA_SABANA_MAP_MORF } from "./sabana-map";
import { FAUNA_SABANA_MAP_MORF_2 } from "./sabana-map-2";
import { FAUNA_SELVA_MORF } from "./santuario1-selva";
import { describe, expect, it } from "vitest";
import { DEL_CRETACICO, MORFOLOGIAS, PENDIENTES, morfologia } from "./index";
import { pose, gestoDe } from "./gestos";
import type { GestoId, Hueso, Morfologia, Rol } from "./tipos";
import { SPECIES, INSECT_LENGTH } from "@modules/aerial-sanctuary/data/bioma";
import { REAL_SPECIES } from "@modules/aerial-sanctuary/data/bioma-real";
import { SPECIES_MODEL } from "@modules/sanctuary-one/data/site";
import { model } from "@modules/sanctuary-one/data/catalog";

const insectos = MORFOLOGIAS.filter((m) => m.plan === "insecto");
/** Los de cuatro patas o aletas (la serpiente, sin patas ni párpados, tiene su prueba: conductas.test.ts T38). */
/** T64: los del santuario 2 sin huesos de vertebrado (plan «segmentado») tienen su prueba en santuario2.test.ts. */
const vertebrados = MORFOLOGIAS.filter((m) => m.plan !== "insecto" && m.plan !== "cefalopodo" && m.plan !== "insecto-fase" && m.plan !== "serpiente" && m.plan !== "segmentado");
/** Las pupas no comen ni andan (insecto-fases.ts, con su propia prueba); la mariposa de la seda, adulta, tampoco come (bombyx.ts). */
const comen = MORFOLOGIAS.filter((m) => m.fase?.etapa !== "pupa" && m.id !== "bombyx");
const n = (m: Morfologia, rol: Rol): number => m.esqueleto.filter((h) => h.rol === rol).length;
const de = (m: Morfologia, id: string): Hueso => {
  const h = m.esqueleto.find((x) => x.id === id);
  if (!h) throw new Error(`${m.id}: falta ${id}`);
  return h;
};
const T = [0, 0.13, 0.31, 0.5, 0.77, 1.1, 1.9, 2.6];

describe("la librería de morfología", () => {
  it("tiene todos los insectos gigantes de la nave, con su largo real de bioma.ts", () => {
    const nave = SPECIES.filter((s) => s.kind === "animal" && s.shape === "insecto").map((s) => s.id);
    expect(nave.length).toBeGreaterThanOrEqual(17);
    for (const id of nave) {
      const m = morfologia(id);
      expect(m, id).toBeDefined();
      expect(m!.plan).toBe("insecto");
      expect(m!.largo.valor, id).toBeCloseTo(INSECT_LENGTH[id]!.value, 5);
    }
  });

  it("tiene al menos cuatro animales del santuario 1, del largo de su modelo", () => {
    // El pulpo y la anaconda no están en el catálogo: nacen en el globo y los dibujan s1-pulpo.ts y s1-anaconda.ts a su
    // tamaño (pulpo.test.ts, anaconda.test.ts).
    // El malamute (T38) tampoco: en el catálogo está su cachorro (`cachorro-malamute`), no el adulto. Ni el cerdo gigante
    // (T63), que dibuja s1-cerdo.ts a su tamaño (domain/cerdo.ts), ni la gallina, maestra desde T77 (D97).
    // Ni los maestros del 1 (D81, explotados.ts), que dibuja s1-maestros.ts a su tamaño gigante (data/maestros.ts).
    // Ni la fauna de la sabana del Serengeti (K7), que dibuja s1-segunda-area.ts al doble de su largo real, ni la de la selva
    // amazónica (Mamirauá), que dibuja su escena.
    // Ni el Wendigo (R9), que dibuja wendigo.ts a su talla de guardián. Ni las que añade la sabana nueva (SM4b), que dibuja
    // sabana-fauna.ts. Ni los de Hell Creek (earth medio), con su propio largo real (cretacicos.ts).
    const fuera = ["pulpo", "anaconda", "wendigo", "malamute", "cerdo", "gallina", ...EXPLOTADOS.map((m) => m.id), ...FAUNA_SABANA_MORF.map((m) => m.id), ...FAUNA_SABANA_MAP_MORF.map((m) => m.id), ...FAUNA_SABANA_MAP_MORF_2.map((m) => m.id), ...FAUNA_SELVA_MORF.map((m) => m.id), ...DEL_CRETACICO];
    const s1 = MORFOLOGIAS.filter((m) => m.santuario === 1 && !fuera.includes(m.id));
    expect(s1.length).toBeGreaterThanOrEqual(4);
    for (const m of s1) expect(m.largo.valor, m.id).toBeCloseTo(Math.max(model(m.id).size.z, model(m.id).size.y), 3);
  });

  it("lo que falta está en la lista de pendientes: la fauna del 1 y la de fuera del 3", () => {
    const hechos = new Set(MORFOLOGIAS.map((m) => m.id));
    const pend = new Set(PENDIENTES.map((p) => p.id));
    for (const id of Object.values(SPECIES_MODEL)) expect(hechos.has(id) || pend.has(id), id).toBe(true);
    for (const s of REAL_SPECIES.filter((x) => x.kind === "animal")) expect(hechos.has(s.id) || pend.has(s.id), s.id).toBe(true);
    for (const id of pend) expect(hechos.has(id), `${id} está hecho y pendiente`).toBe(false);
  });

  it("cada esqueleto es un árbol: una raíz, padres que existen antes que sus hijos, ids únicos", () => {
    for (const m of MORFOLOGIAS) {
      const visto = new Set<string>();
      expect(m.esqueleto.filter((h) => h.padre === null).length, m.id).toBe(1);
      for (const h of m.esqueleto) {
        expect(visto.has(h.id), `${m.id}: ${h.id} repetido`).toBe(false);
        if (h.padre !== null) expect(visto.has(h.padre), `${m.id}: ${h.id} antes que su padre ${h.padre}`).toBe(true);
        visto.add(h.id);
        expect(h.tam.every((v) => v > 0 && Number.isFinite(v)), `${m.id}: ${h.id}`).toBe(true);
        expect(m.paleta[h.color], `${m.id}: color ${h.color}`).toBeDefined();
      }
    }
  });

  it("cada medida y cada ritmo llevan su fuente; las reales, una cita", () => {
    for (const m of MORFOLOGIAS) {
      expect(m.medidas.length, m.id).toBeGreaterThanOrEqual(4);
      const fuentes = [m.largo.fuente, m.movimiento.marcha.fuente, m.movimiento.come.fuente, ...m.medidas.map((x) => x.fuente)];
      for (const f of fuentes) {
        expect(f.texto.length, m.id).toBeGreaterThan(8);
        if (f.etiqueta === "real") expect(f.texto, `${m.id}: «${f.texto}»`).toMatch(/https?:|\d{4}|Wikipedia|ADW|NOAA/);
      }
      expect(fuentes.some((f) => f.etiqueta === "real"), `${m.id} sin ningún dato real`).toBe(true);
    }
  });
});

describe("insectos: el cuerpo completo", () => {
  it("cabeza con dos ojos compuestos, dos antenas y piezas bucales", () => {
    for (const m of insectos) {
      expect(n(m, "ojo-compuesto"), m.id).toBe(2);
      expect(n(m, "antena"), m.id).toBeGreaterThanOrEqual(2);
      expect(m.esqueleto.filter((h) => h.rol === "antena" && h.lado !== 0 && h.padre === "cabeza").length, m.id).toBe(2);
      expect(n(m, "mandibula-insecto") + n(m, "proboscide"), m.id).toBeGreaterThanOrEqual(1);
      expect(n(m, "palpo") + n(m, "labro") + n(m, "proboscide"), m.id).toBeGreaterThanOrEqual(1);
    }
  });

  it("tórax en tres segmentos y abdomen en segmentos", () => {
    for (const m of insectos) {
      expect(n(m, "protorax"), m.id).toBe(1);
      expect(n(m, "mesotorax"), m.id).toBe(1);
      expect(n(m, "metatorax"), m.id).toBe(1);
      expect(n(m, "abdomen"), m.id).toBeGreaterThanOrEqual(4);
    }
  });

  it("seis patas de cinco segmentos (coxa, trocánter, fémur, tibia, tarso), un par en cada segmento del tórax", () => {
    for (const m of insectos)
      for (const rol of ["coxa", "trocanter", "femur", "tibia", "tarso"] as const) {
        expect(n(m, rol), `${m.id} ${rol}`).toBe(6);
        for (const [par, seg] of [[0, "protorax"], [1, "mesotorax"], [2, "metatorax"]] as const)
          if (rol === "coxa") expect(m.esqueleto.filter((h) => h.rol === "coxa" && h.indice === par).every((h) => h.padre === seg), `${m.id} P${par + 1}`).toBe(true);
      }
  });

  it("las alas de su orden: dípteros 2 y halterios; escarabajos élitros; abejas, mariposas y libélulas 4", () => {
    const alas = (m: Morfologia): number => n(m, "ala-anterior") + n(m, "ala-posterior");
    for (const id of ["mosca", "drosophila", "sirfido", "asilido"]) {
      expect(alas(morfologia(id)!), id).toBe(2);
      expect(n(morfologia(id)!, "halterio"), id).toBe(2);
    }
    for (const id of ["mariquita", "carronero", "pelotero"]) expect(n(morfologia(id)!, "elitro"), id).toBe(2);
    for (const id of ["abeja", "abejorro", "avispon", "mariposa", "libelula", "crisopa"]) expect(alas(morfologia(id)!), id).toBe(4);
    // La reina de Formica pierde las alas tras el vuelo nupcial.
    expect(alas(morfologia("hormiga")!)).toBe(0);
  });

  it("los ejes suman el largo del cuerpo (cabeza + tórax + abdomen ≈ L)", () => {
    for (const m of insectos) {
      const eje = m.esqueleto.filter((h) => ["protorax", "mesotorax", "metatorax", "abdomen"].includes(h.rol) || h.id === "cabeza");
      const largo = eje.reduce((s, h) => s + h.tam[2], 0);
      expect(largo, m.id).toBeGreaterThan(0.9);
      expect(largo, m.id).toBeLessThan(1.1);
    }
  });

  it("los rasgos de cada uno: patas raptoras de la mantis, saltadoras de la langosta, cercos de la cucaracha, aguijón de abejas y avispón", () => {
    const fem = (id: string, par: number): number => de(morfologia(id)!, `pata-${par}-der-femur`).tam[1];
    expect(fem("saltamontes", 2)).toBeGreaterThan(2.5 * fem("saltamontes", 0));
    expect(de(morfologia("mantis")!, "pata-0-der-tibia").rango).toBeDefined();
    expect(n(morfologia("cucaracha")!, "cerco")).toBe(2);
    for (const id of ["abeja", "abejorro", "avispon"]) expect(n(morfologia(id)!, "aguijon"), id).toBe(1);
    expect(n(morfologia("mariposa")!, "proboscide")).toBeGreaterThanOrEqual(3);
    expect(n(morfologia("asilido")!, "barba")).toBe(1);
  });
});

describe("vertebrados: el esqueleto", () => {
  it("cráneo, mandíbula, cuello, columna en bloques, cola y cara (ojos con párpados)", () => {
    for (const m of vertebrados) {
      expect(n(m, "craneo"), m.id).toBe(1);
      expect(n(m, "mandibula") + n(m, "pico"), m.id).toBeGreaterThanOrEqual(1);
      expect(n(m, "cuello"), m.id).toBeGreaterThanOrEqual(1);
      expect(n(m, "columna"), m.id).toBeGreaterThanOrEqual(2);
      expect(n(m, "cola") + n(m, "aleta-caudal"), m.id).toBeGreaterThanOrEqual(1);
      expect(n(m, "ojo"), m.id).toBe(2);
      expect(n(m, "parpado"), m.id).toBe(2);
    }
  });

  it("los ojos asoman del cráneo: se ven de lado (T18: «el oso polar no tiene cara»)", () => {
    for (const m of vertebrados) {
      const K = de(m, "craneo");
      for (const l of ["izq", "der"]) {
        const o = de(m, `ojo-${l}`);
        const p = de(m, `parpado-${l}`);
        const fuera = Math.abs(o.en[0]) + o.tam[0] / 2 - K.tam[0] / 2;
        // Al menos una décima del ojo por fuera del cráneo; el párpado, por fuera del ojo.
        expect(fuera, `${m.id} ${l}`).toBeGreaterThan(o.tam[1] * 0.1);
        expect(Math.abs(p.en[0]) + p.tam[0] / 2, `${m.id} párpado ${l}`).toBeGreaterThanOrEqual(Math.abs(o.en[0]) + o.tam[0] / 2);
        // En una cabeza clara (el oso, el petrel) el ojo es oscuro; en una oscura se ve por su brillo blanco.
        const luz = (c: number): number => ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11;
        if (luz(m.paleta[K.color]!) > 150) expect(luz(m.paleta[K.color]!) - luz(m.paleta[o.color]!), `${m.id} contraste del ojo`).toBeGreaterThan(100);
      }
    }
  });

  it("las extremidades por huesos: húmero, radio y cúbito y mano en las cuatro (también en la aleta de la ballena)", () => {
    for (const m of vertebrados) {
      for (const rol of ["escapula", "humero", "radio-cubito", "mano"] as const) expect(n(m, rol), `${m.id} ${rol}`).toBe(2);
      if (m.plan !== "cetaceo") for (const rol of ["femur-v", "tibia-v", "pie"] as const) expect(n(m, rol), `${m.id} ${rol}`).toBe(2);
      expect(n(m, "pelvis"), m.id).toBe(1);
    }
  });

  it("la ballena jorobada tiene aletas de un tercio de su largo; la orca, la aleta dorsal alta", () => {
    const b = morfologia("ballena")!;
    const aleta = ["humero", "radio-cubito", "mano"].reduce((s, r) => s + de(b, `${r}-der`).tam[0], 0);
    expect(aleta).toBeGreaterThan(0.28);
    expect(aleta).toBeLessThan(0.38);
    const o = morfologia("orca")!;
    expect(de(o, "aleta-dorsal").tam[1] * o.largo.valor).toBeGreaterThan(1.2);
  });
});

describe("gestos: andar, volar, nadar, comer, alerta, calma", () => {
  it("cada especie tiene comer, alerta y calma, y una forma de moverse", () => {
    for (const m of comen) {
      for (const g of ["comer", "alerta", "calma"] as const) expect(m.movimiento.gestos, m.id).toContain(g);
      expect(m.movimiento.gestos.some((g) => g === "andar" || g === "nadar" || g === "volar"), m.id).toBe(true);
    }
    for (const m of insectos) expect(m.movimiento.gestos, m.id).toContain("andar");
  });

  it("ningún gesto saca una articulación de su rango, y lo que no tiene rango no se mueve", () => {
    for (const m of MORFOLOGIAS)
      for (const g of m.movimiento.gestos)
        for (const t of T) {
          const p = pose(m, g, t);
          for (const h of m.esqueleto) {
            const d = p.giro[h.id];
            if (!d) continue;
            const moved = d.some((v) => Math.abs(v) > 1e-9);
            if (!moved) continue;
            expect(h.rango, `${m.id} ${g}: ${h.id} se mueve sin rango`).toBeDefined();
            for (let k = 0; k < 3; k++) {
              expect(d[k]!, `${m.id} ${g} t=${t}: ${h.id}[${k}]`).toBeGreaterThanOrEqual(h.rango![0][k]! - 1e-6);
              expect(d[k]!, `${m.id} ${g} t=${t}: ${h.id}[${k}]`).toBeLessThanOrEqual(h.rango![1][k]! + 1e-6);
            }
          }
        }
  });

  it("los insectos andan en trípode alterno: P1 y P3 de un lado con P2 del otro", () => {
    for (const m of insectos)
      for (const t of T) {
        const p = pose(m, "andar", t);
        const y = (par: number, lado: string): number => p.giro[`pata-${par}-${lado}-coxa`]?.[1] ?? 0;
        // El mismo sentido de avance (izquierda y derecha giran al revés en y): el avance de la derecha es −y.
        const a = [-y(0, "der"), y(1, "izq"), -y(2, "der")];
        const b = [y(0, "izq"), -y(1, "der"), y(2, "izq")];
        expect(a[0]!).toBeCloseTo(a[1]!, 6);
        expect(a[1]!).toBeCloseTo(a[2]!, 6);
        expect(b[0]!).toBeCloseTo(b[1]!, 6);
        expect(a[0]!).toBeCloseTo(-b[0]!, 6);
      }
  });

  it("al volar baten las alas; en los dípteros los halterios van a contratiempo", () => {
    for (const m of insectos.filter((x) => x.movimiento.gestos.includes("volar"))) {
      // Los escarabajos vuelan con las alas traseras (los élitros se abren y quedan quietos).
      const amp = Math.max(...T.flatMap((t) => ["ala-anterior-der", "ala-posterior-der"].map((id) => Math.abs(pose(m, "volar", t).giro[id]?.[2] ?? 0))));
      expect(amp, m.id).toBeGreaterThan(0.3);
    }
    const mosca = morfologia("mosca")!;
    for (const t of [0.05, 0.4, 1.3]) {
      const p = pose(mosca, "volar", t);
      const ala = p.giro["ala-anterior-der"]![2];
      const hal = p.giro["halterio-der"]![2];
      if (Math.abs(ala) > 0.05) expect(Math.sign(hal)).toBe(-Math.sign(ala));
    }
  });

  it("alerta levanta antenas y cabeza más que calma; los vertebrados abren más los ojos", () => {
    for (const m of insectos) {
      const al = pose(m, "alerta", 0.5).giro["antena-der"]![0];
      const ca = pose(m, "calma", 0.5).giro["antena-der"]![0];
      expect(al, m.id).toBeLessThan(ca); // x negativo = arriba
    }
    for (const m of vertebrados) {
      expect(pose(m, "alerta", 0.5).escala["parpado-der"]![1], m.id).toBeLessThan(pose(m, "calma", 0.5).escala["parpado-der"]![1]);
    }
  });

  it("comer mueve la boca: mandíbulas, probóscide o la mandíbula de los vertebrados", () => {
    // (Salvo quien no tiene boca: el kraken, D164.)
    for (const m of comen.filter((x) => !x.sinBoca)) {
      const bocas = m.esqueleto.filter((h) => ["mandibula-insecto", "proboscide", "mandibula", "pico"].includes(h.rol) && h.rango);
      expect(bocas.length, m.id).toBeGreaterThan(0);
      // H8: comer va por fases (comer.ts) en ciclos de hasta 14 s: se mira el ciclo entero.
      const mueve = [...T, 3.3, 4.1, 5.2, 7.5, 9.8, 12.1].some((t) => bocas.some((h) => (pose(m, "comer", t).giro[h.id] ?? [0, 0, 0]).some((v) => Math.abs(v) > 0.05)));
      expect(mueve, m.id).toBe(true);
    }
  });

  it("los cetáceos nadan con la cola: la amplitud crece hacia la aleta caudal", () => {
    for (const m of vertebrados.filter((x) => x.plan === "cetaceo")) {
      const amp = (id: string): number => Math.max(...T.map((t) => Math.abs(pose(m, "nadar", t).giro[id]?.[0] ?? 0)));
      const colas = m.esqueleto.filter((h) => h.rol === "cola").map((h) => h.id);
      expect(amp("aleta-caudal"), m.id).toBeGreaterThan(amp(colas[0]!));
    }
  });

  it("un gesto que la especie no tiene cae en uno suyo", () => {
    expect(gestoDe(morfologia("ballena")!, "andar")).toBe("nadar");
    expect(gestoDe(morfologia("hormiga")!, "volar")).toBe("andar");
    expect(gestoDe(morfologia("abeja")!, "volar")).toBe("volar");
    const todos: GestoId[] = ["andar", "volar", "nadar", "comer", "alerta", "calma"];
    for (const m of MORFOLOGIAS) for (const g of todos) expect(m.movimiento.gestos).toContain(gestoDe(m, g));
  });
});
