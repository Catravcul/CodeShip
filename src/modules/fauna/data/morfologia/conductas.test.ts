import { describe, expect, it } from "vitest";
import { MORFOLOGIAS, morfologia } from "./index";
import { CONDUCTAS, conductaDe, conductasDe, enCategoria } from "./conductas-catalogo";
import { ACCIONES_EXTRA, ACCIONES_FORMA, CATEGORIAS, PAPELES_ESPECIE, estadoActor, momentoEn, p, type Actor, type Conducta, type Papel } from "./conductas";
import { poseAccion } from "./conductas-poses";
import { GESTO_NOMBRE } from "./tipos";
import { REPOSO } from "@modules/fauna/domain/posadero";

/** Las especies de la librería cuando se hizo T18; las de T19a/b tendrán sus conductas en T20. */
const T18 = ["abeja", "abejorro", "avispon", "mariposa", "saltamontes", "drosophila", "mosca", "cucaracha", "carronero", "pelotero", "mariquita", "crisopa", "sirfido", "hormiga", "asilido", "libelula", "mantis", "ballena", "orca", "delfin", "foca", "oso-polar", "petrel-niveo", "pulpo"];
/** T20: las especies de T19a (santuario 1) y de T19b (fuera del santuario 3). */
const T20 = ["morsa", "lobo-artico", "zorro-artico", "liebre-artica", "reno", "buey-almizclero", "pinguino", "pinguino-emperador", "ibice", "markhor", "bharal", "marmota", "pika", "ardilla", "zorro", "leopardo", "quebrantahuesos", "buitre", "aguila", "cernicalo", "chova", "treparriscos", "perdiz", "paloma", "vencejo", "ansar"];
const PAPELES: readonly Papel[] = ["adulto", "madre", "padre", "cria", "pareja", "grupo", "rival", "presa", "depredador", "otra-especie", "planta", "nido", "huevo", "fase"];
const hay = (c: Conducta, ...ps: Papel[]): boolean => c.reparto.some((a) => ps.includes(a.papel));

describe("las conductas de cada especie (T18)", () => {
  it("cada especie de T18 y de T20 tiene al menos cinco conductas de al menos cuatro categorías", () => {
    for (const id of [...T18, ...T20]) {
      expect(morfologia(id), id).toBeDefined();
      const cs = conductasDe(id);
      expect(cs.length, id).toBeGreaterThanOrEqual(5);
      expect(new Set(cs.map((c) => c.categoria)).size, id).toBeGreaterThanOrEqual(4);
    }
  });

  it("todas las categorías tienen conductas, y cada una está en varias especies", () => {
    for (const k of CATEGORIAS) {
      const especies = new Set(CONDUCTAS.filter((c) => enCategoria(c, k.id)).map((c) => c.especie));
      expect(especies.size, k.id).toBeGreaterThanOrEqual(k.id === "metamorfosis" ? 17 : 4);
    }
  });

  it("cada conducta: su especie existe, id único, descripción y fuente con su etiqueta (las reales, citadas)", () => {
    const vistos = new Set<string>();
    for (const c of CONDUCTAS) {
      const k = `${c.especie}/${c.id}`;
      expect(vistos.has(k), `${k} repetida`).toBe(false);
      vistos.add(k);
      expect(morfologia(c.especie), k).toBeDefined();
      expect(c.describe.length, k).toBeGreaterThan(40);
      expect(["real", "supuesto"]).toContain(c.fuente.etiqueta);
      if (c.fuente.etiqueta === "real") expect(c.fuente.texto, k).toMatch(/https?:\/\/|\b(1[89]|20)\d\d\b/);
      expect(c.duracion, k).toBeGreaterThan(4);
      expect(c.id, k).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("cada reparto es válido: ids únicos, una especie de la librería o una forma, papeles y pasos en orden", () => {
    for (const c of CONDUCTAS) {
      const k = `${c.especie}/${c.id}`;
      expect(c.reparto.length, k).toBeGreaterThanOrEqual(1);
      expect(new Set(c.reparto.map((a) => a.id)).size, `${k}: ids repetidos`).toBe(c.reparto.length);
      for (const a of c.reparto) {
        const ka = `${k}/${a.id}`;
        expect(PAPELES, ka).toContain(a.papel);
        expect(!!a.forma && !!a.especie, `${ka}: forma o especie, no las dos`).toBe(false);
        if (a.especie) expect(morfologia(a.especie), ka).toBeDefined();
        if (a.forma) expect(a.mide, `${ka}: una forma dice su tamaño`).toBeGreaterThan(0);
        expect(a.pasos.length, ka).toBeGreaterThanOrEqual(1);
        expect(a.pasos[0]!.t, `${ka}: empieza en 0`).toBe(0);
        for (let i = 1; i < a.pasos.length; i++) expect(a.pasos[i]!.t, `${ka}: pasos en orden`).toBeGreaterThanOrEqual(a.pasos[i - 1]!.t);
        for (const ps of a.pasos) {
          expect(ps.t, ka).toBeLessThanOrEqual(c.duracion);
          if (ps.hace === undefined) continue;
          if (a.forma) expect(ACCIONES_FORMA, `${ka}: ${ps.hace}`).toContain(ps.hace);
          else expect([...Object.keys(GESTO_NOMBRE), ...ACCIONES_EXTRA], `${ka}: ${ps.hace}`).toContain(ps.hace);
        }
      }
    }
  });

  it("el reparto corresponde a su categoría: crías en la crianza, presa en la caza, nido en el nido…", () => {
    for (const c of CONDUCTAS) {
      const k = `${c.especie}/${c.id}`;
      const especie = c.reparto.filter((a) => !a.forma && PAPELES_ESPECIE.has(a.papel) && !a.especie).length;
      switch (c.categoria) {
        case "crianza":
          expect(hay(c, "cria", "huevo", "fase"), k).toBe(true);
          expect(hay(c, "madre", "padre", "adulto", "grupo"), k).toBe(true);
          break;
        case "social":
          expect(especie, `${k}: con otros de su especie`).toBeGreaterThanOrEqual(2);
          break;
        case "caza":
          expect(hay(c, "presa"), k).toBe(true);
          break;
        case "reproduccion":
          expect(hay(c, "pareja", "huevo", "cria", "fase"), k).toBe(true);
          break;
        case "nido":
          expect(hay(c, "nido"), k).toBe(true);
          break;
        case "nacimiento":
          expect(hay(c, "huevo", "cria", "fase"), k).toBe(true);
          break;
        case "metamorfosis":
          expect(hay(c, "huevo"), k).toBe(true);
          expect(hay(c, "fase"), k).toBe(true);
          // El adulto (o la ninfa que se hace adulta: la figura de la especie).
          expect(c.reparto.some((a) => (a.papel === "adulto" || a.papel === "fase") && !a.forma), k).toBe(true);
          break;
        case "alimentacion":
          expect(hay(c, "planta", "presa", "nido", "otra-especie"), `${k}: come algo`).toBe(true);
          break;
        default:
          break;
      }
    }
  });

  it("las crías son más pequeñas que sus padres (escalas relativas reales)", () => {
    for (const c of CONDUCTAS) {
      const padres = c.reparto.filter((a) => (a.papel === "madre" || a.papel === "padre") && !a.especie && !a.forma);
      for (const cr of c.reparto.filter((a) => a.papel === "cria" && !a.forma && !a.especie)) {
        expect(cr.mide, `${c.especie}/${c.id}/${cr.id}`).toBeLessThan(1);
        for (const pa of padres) expect(cr.mide!, `${c.especie}/${c.id}/${cr.id}`).toBeLessThan(pa.mide ?? 1);
      }
    }
  });

  it("las especializadas que pidió Berón están", () => {
    const tiene = (e: string, id: string): Conducta => {
      const c = conductaDe(e, id);
      expect(c, `${e}/${id}`).toBeDefined();
      return c!;
    };
    // La osa en la guarida pariendo y amamantando.
    expect(tiene("oso-polar", "parto").reparto.filter((a) => a.papel === "cria").length).toBeGreaterThanOrEqual(2);
    expect(tiene("oso-polar", "amamantar").reparto.some((a) => a.forma === "guarida-nieve")).toBe(true);
    // La foca de Weddell abre agujeros con los dientes.
    const ag = tiene("foca", "agujero");
    expect(ag.reparto.some((a) => a.pasos.some((x) => x.hace === "excavar"))).toBe(true);
    expect(ag.reparto.some((a) => a.forma === "agujero-hielo")).toBe(true);
    // La orca caza en grupo con olas.
    const ola = tiene("orca", "ola");
    expect(ola.reparto.filter((a) => a.papel === "grupo").length).toBeGreaterThanOrEqual(3);
    expect(ola.reparto.some((a) => a.forma === "ola")).toBe(true);
    // La abeja danza y construye celdas; la hormiga cuida la cría; la mantis caza.
    expect(tiene("abeja", "danza").reparto.some((a) => a.pasos.some((x) => x.hace === "danzar"))).toBe(true);
    expect(tiene("abeja", "celdas").reparto.some((a) => a.forma === "celda")).toBe(true);
    expect(tiene("hormiga", "cuidar-cria").categoria).toBe("crianza");
    expect(tiene("mantis", "caza").reparto.some((a) => a.papel === "presa" && a.especie)).toBe(true);
    // Las metamorfosis: mariposa (oruga y crisálida) y libélula (ninfa).
    // Con las fases de la librería (T19a): la oruga y la crisálida del Apolo, la ninfa de la libélula.
    const mar = tiene("mariposa", "metamorfosis").reparto.map((a) => a.especie);
    expect(mar).toContain("larva-mariposa");
    expect(mar).toContain("pupa-mariposa");
    expect(tiene("libelula", "metamorfosis").reparto.map((a) => a.especie)).toContain("libelula-ninfa");
    // El pulpo madre cuida los huevos.
    expect(tiene("pulpo", "cuidar-huevos").reparto.some((a) => a.forma === "racimo-huevos")).toBe(true);
  });

  it("las especializadas de T20 que pidió la sesión están, con su reparto", () => {
    const c = (e: string, id: string): Conducta => {
      const x = conductaDe(e, id);
      expect(x, `${e}/${id}`).toBeDefined();
      return x!;
    };
    const hace = (x: Conducta, a: string): boolean => x.reparto.some((r) => r.pasos.some((ps) => ps.hace === a));
    const forma = (x: Conducta, f: string): boolean => x.reparto.some((r) => r.forma === f);
    // El buey almizclero en círculo con los terneros dentro, contra los lobos.
    const circulo = c("buey-almizclero", "circulo");
    expect(circulo.reparto.filter((a) => a.papel === "grupo").length).toBeGreaterThanOrEqual(6);
    expect(circulo.reparto.filter((a) => a.papel === "cria").length).toBeGreaterThanOrEqual(1);
    expect(circulo.reparto.filter((a) => a.especie === "lobo-artico").length).toBeGreaterThanOrEqual(2);
    // Los lobos cazan en manada; el zorro ártico salta de cabeza a la nieve; la liebre boxea.
    expect(c("lobo-artico", "caza-buey").reparto.filter((a) => a.papel === "grupo").length).toBeGreaterThanOrEqual(3);
    expect(hace(c("zorro-artico", "salto-nieve"), "abalanzarse")).toBe(true);
    expect(hace(c("liebre-artica", "boxeo"), "luchar")).toBe(true);
    // Los renos migran y paren; la morsa sube al hielo con los colmillos.
    expect(c("reno", "migracion").reparto.length).toBeGreaterThanOrEqual(5);
    expect(c("reno", "parto").categoria).toBe("reproduccion");
    expect(forma(c("morsa", "subir-hielo"), "tempano")).toBe(true);
    // El emperador incuba el huevo sobre los pies y hace la tortuga; el Adelia roba piedras.
    expect(forma(c("pinguino-emperador", "incubar-pies"), "huevo")).toBe(true);
    expect(c("pinguino-emperador", "tortuga").reparto.length).toBeGreaterThanOrEqual(10);
    expect(forma(c("pinguino", "robar-piedras"), "piedra")).toBe(true);
    // Las cabras chocan los cuernos y suben a los riscos; la marmota vigila; la pika hace su almiar; la ardilla planea.
    for (const [e, id] of [["ibice", "choque"], ["markhor", "lucha"], ["bharal", "celo"]] as const) expect(hace(c(e, id), "embestir"), `${e}/${id}`).toBe(true);
    expect(forma(c("ibice", "riscos"), "risco")).toBe(true);
    expect(hace(c("marmota", "centinela"), "erguido")).toBe(true);
    expect(forma(c("pika", "almiar"), "almiar")).toBe(true);
    expect(hace(c("ardilla", "planeo"), "planear")).toBe(true);
    // El leopardo caza en la ladera; el quebrantahuesos suelta huesos; los buitres en la carroña; el cernícalo se cierne.
    expect(c("leopardo", "acecho-ladera").reparto.some((a) => a.papel === "presa" && a.especie === "bharal-hembra")).toBe(true);
    expect(forma(c("quebrantahuesos", "romper-huesos"), "hueso")).toBe(true);
    expect(forma(c("buitre", "carrona"), "carcasa")).toBe(true);
    expect(hace(c("cernicalo", "cernirse"), "cernirse")).toBe(true);
    // El vencejo duerme volando; el ánsar cruza el Himalaya en uve.
    expect(c("vencejo", "dormir-volando").categoria).toBe("sueno");
    expect(c("ansar", "cruzar-himalaya").reparto.filter((a) => a.papel === "grupo").length).toBeGreaterThanOrEqual(5);
  });

  it("cada metamorfosis usa las fases de la librería (T19a); si queda alguna forma mínima, lo dice", () => {
    for (const c of CONDUCTAS.filter((x) => x.categoria === "metamorfosis")) expect(c.reparto.some((a) => a.papel === "fase" && a.especie && morfologia(a.especie)?.plan === "insecto-fase"), `${c.especie}`).toBe(true);
    for (const c of CONDUCTAS) if (c.reparto.some((a) => a.forma && ["larva", "oruga", "ninfa", "pupa", "crisalida"].includes(a.forma))) expect(c.pendiente, `${c.especie}/${c.id}`).toBeTruthy();
  });
});

describe("la secuencia en el tiempo", () => {
  const a: Actor = { id: "x", papel: "adulto", pasos: [p(0, "andar", [0, 0, 0], 0), p(2, "comer"), p(4, undefined, [4, 0, 0], Math.PI / 2, { visible: false })] };
  it("la acción es la del último paso empezado; la posición y el rumbo se interpolan", () => {
    expect(estadoActor(a, 1, 10).hace).toBe("andar");
    expect(estadoActor(a, 3, 10).hace).toBe("comer");
    expect(estadoActor(a, 3, 10).desde).toBeCloseTo(1, 5);
    expect(estadoActor(a, 2, 10).en[0]).toBeCloseTo(2, 5);
    expect(estadoActor(a, 6, 10).en[0]).toBe(4);
    expect(estadoActor(a, 2, 10).rumbo).toBeCloseTo(Math.PI / 4, 5);
    expect(estadoActor(a, 5, 10).visible).toBe(false);
  });
  it("se repite cada duración", () => {
    expect(estadoActor(a, 12, 10).en[0]).toBeCloseTo(estadoActor(a, 2, 10).en[0], 5);
    expect(estadoActor(a, 11, 10).visible).toBe(true);
  });
  it("los momentos se narran en orden", () => {
    const c = conductaDe("oso-polar", "parto")!;
    expect(momentoEn(c, 0.5)).toMatch(/Diciembre/);
    expect(momentoEn(c, 5)).toMatch(/primera/);
  });
});

describe("las poses de las conductas", () => {
  it("ninguna acción saca una articulación de su rango, en ninguna especie", () => {
    // SM4b: lo mismo que antes, pero juntando lo que falla en vez de una comprobación por número: con la librería
    // crecida eran millones de `expect` y rozaba los 30 s del límite con la máquina cargada.
    const mal: string[] = [];
    for (const m of MORFOLOGIAS) {
      const by = new Map(m.esqueleto.map((h) => [h.id, h]));
      for (const ac of ACCIONES_EXTRA)
        for (const t of [0, 0.4, 1.3, 2.7]) {
          const ps = poseAccion(m, ac, t);
          for (const [id, d] of Object.entries(ps.giro)) {
            const r = by.get(id)?.rango;
            if (!r) mal.push(`${m.id} ${ac} ${id}: sin rango`);
            else for (let k = 0; k < 3; k++) if (!(d[k]! >= r[0][k]! - 1e-9 && d[k]! <= r[1][k]! + 1e-9)) mal.push(`${m.id} ${ac} ${id}[${k}] = ${d[k]}`);
          }
          if (!Number.isFinite(ps.cuerpo.y + ps.cuerpo.pitch + ps.cuerpo.roll)) mal.push(`${m.id} ${ac}: el cuerpo`);
        }
    }
    expect(mal).toEqual([]);
  }, 30_000);
  it("dormir cierra los ojos; los cetáceos, solo uno (duermen con medio cerebro)", () => {
    const oso = morfologia("oso-polar")!;
    const delfin = morfologia("delfin")!;
    expect(poseAccion(oso, "dormir", 1).escala["parpado-der"]![1]).toBeGreaterThan(4);
    expect(poseAccion(oso, "dormir", 1).escala["parpado-izq"]![1]).toBeGreaterThan(4);
    expect(poseAccion(delfin, "dormir", 1).escala["parpado-izq"]![1]).toBeGreaterThan(4);
    expect(poseAccion(delfin, "dormir", 1).escala["parpado-der"]![1]).toBeLessThan(4);
  });
  it("la madre se tumba de lado; el oso se alza sobre las patas traseras", () => {
    expect(Math.abs(poseAccion(morfologia("oso-polar")!, "tumbado", 0).cuerpo.roll)).toBeGreaterThan(1);
    expect(poseAccion(morfologia("oso-polar")!, "erguido", 0).cuerpo.pitch).toBeLessThan(-1);
  });
  it("la abeja contonea el abdomen al danzar", () => {
    const abeja = morfologia("abeja")!;
    const a = poseAccion(abeja, "danzar", 0.02).giro["abdomen-0"]![1];
    const b = poseAccion(abeja, "danzar", 0.1).giro["abdomen-0"]![1];
    expect(Math.abs(a - b)).toBeGreaterThan(0.05);
  });
});

describe("T28: las hembras de las cabras tienen sus conductas", () => {
  it("la hembra de íbice, markhor y bharal tiene como suyas aquellas en las que es la madre (el parto, el cabrito)", () => {
    for (const h of ["ibice-hembra", "markhor-hembra", "bharal-hembra"]) {
      const xs = conductasDe(h);
      expect(xs.length, h).toBeGreaterThan(0);
      for (const c of xs) expect(c.reparto.some((a) => a.especie === h && (a.papel === "madre" || a.papel === "adulto")), `${h}: ${c.id}`).toBe(true);
    }
    expect(conductasDe("ibice-hembra").map((c) => c.id)).toContain("parto");
  });
});

describe("T38: conductas fieles (D20, D21, D22)", () => {
  it("la abeja vive en el panal vertical: lo de la colmena pasa en una pared, y nunca duerme ni reposa en el suelo (D20)", () => {
    const cs = conductasDe("abeja");
    for (const c of cs.filter((x) => x.medio === "colmena")) expect(c.pared, `abeja/${c.id}`).toBe(true);
    for (const c of cs.filter((x) => x.categoria === "sueno")) expect(c.pared, `abeja/${c.id}`).toBe(true);
    // The swarm hangs from a trunk (Seeley 2010); the dance tells the angle to the vertical (von Frisch 1967).
    const e = conductaDe("abeja", "enjambre")!;
    expect(e.medio).toBe("tronco");
    expect(e.pared).toBe(true);
    expect(e.reparto.filter((a) => a.papel === "grupo").length).toBeGreaterThanOrEqual(8);
    expect(e.reparto.some((a) => a.pasos.some((ps) => ps.hace === "danzar"))).toBe(true);
    expect(conductaDe("abeja", "danza")!.describe).toMatch(/vertical/);
  });

  it("cada especie que reposa en lo vertical (fauna/domain/posadero.ts REPOSO) tiene su descanso en una pared", () => {
    for (const r of REPOSO.filter((x) => x.superficie === "vertical")) {
      const sueno = conductasDe(r.especie).filter((c) => c.categoria === "sueno" && c.pared);
      expect(sueno.length, r.especie).toBeGreaterThanOrEqual(1);
    }
  });

  it("la anaconda (D22) está en la librería y en la galería: cinco conductas o más, de cuatro categorías o más, con fuente", () => {
    expect(morfologia("anaconda")).toBeDefined();
    const cs = conductasDe("anaconda");
    expect(cs.length).toBeGreaterThanOrEqual(5);
    expect(new Set(cs.map((c) => c.categoria)).size).toBeGreaterThanOrEqual(4);
    // Lo suyo (ADW): la bola de apareamiento, el parto de crías vivas en el agua somera, la emboscada y la constricción,
    // la defensa enroscada, el letargo en el barro.
    for (const id of ["bola", "parto", "emboscada", "defensa", "barro"]) expect(conductaDe("anaconda", id), id).toBeDefined();
    expect(conductaDe("anaconda", "bola")!.reparto.filter((a) => a.papel === "pareja" || a.papel === "grupo").length).toBeGreaterThanOrEqual(4);
    expect(conductaDe("anaconda", "parto")!.reparto.filter((a) => a.papel === "cria").length).toBeGreaterThanOrEqual(3);
  });

  it("la serpiente: sin párpados (duerme con los ojos abiertos), ondula al nadar, se enrosca al constreñir y alza la cabeza en alerta", () => {
    const m = morfologia("anaconda")!;
    expect(m.esqueleto.some((h) => h.rol === "parpado")).toBe(false);
    const a = poseAccion(m, "nadar", 0.3).giro["columna-20"]![1];
    const b = poseAccion(m, "nadar", 0.8).giro["columna-20"]![1];
    expect(Math.abs(a - b)).toBeGreaterThan(0.02);
    const enrosca = poseAccion(m, "luchar", 1).giro;
    const curva = Object.entries(enrosca).filter(([id]) => /^(columna|cola)-/.test(id)).reduce((t, [, d]) => t + Math.abs(d[1]), 0);
    expect(curva).toBeGreaterThan(2 * Math.PI);
    expect(poseAccion(m, "alerta", 0.5).cuerpo.pitch).toBeLessThan(-0.2);
  });
});
