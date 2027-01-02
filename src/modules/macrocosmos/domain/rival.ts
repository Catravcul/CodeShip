import { HORARIO } from "../data/horario";
import { ECONOMIA } from "../data/economia";
import { TERMINAL, VEHICULOS } from "../data/turismo";
import { endurecimiento } from "./ejercito";
import { POBLACION, GASTABLES, MULTIESPECIE, edificio, llegaCon, nivel, type Nivel, type Rol } from "../data/ejercito";
import { FORMACION, LECCIONES, NEVAEH } from "../data/heroes";
import { investigacion } from "../data/investigaciones";
import { QUIMERA } from "../data/quimeras";
import { COMANDANTE } from "../data/mapa";
import { PARTIDA, REPETIBLES, RIVAL } from "../data/partida";
import { conPuestos } from "../data/trabajo";
import { PRIMER_SOLAR_PUNTO, solidezDe, claseDe, enCampo, esHeroe, esNucleo, vivencia, type BandoGuerra, type EdificioGuerra, type Partida, type UnidadGuerra } from "./partida";
import { TOPE_DUELOS } from "./heroe";
import { haVencido } from "../data/grupos-fauna";
import type { Animal, Manada } from "./fauna-campo";
import type { Punto } from "./terreno";

/**
 * THE RIVAL'S HEAD (data/partida.ts `RIVAL`): a side played by the machine asks for the same things, at the same price, as
 * a person. It raises its plan in order, saves for what comes next, takes on people with what is left, comes in waves that
 * grow, and goes home when someone visits. It sees through the same fog (niebla.ts): it sends someone to look, goes only
 * for what it has seen, and settles the key places as a person would. No tricks and no chance: the same match, with the same number, gives the same rival.
 */
export class Rival {
  private proximo = 0;
  private oleada = 0;
  private ultima = 0;
  private oficio: number;
  /** Those who hold a key place until something of its own stands there. */
  private guardia: number[] = [];
  /** Those out for the animals, and the group they go for. */
  private cazan: number[] = [];
  /** Those helping an ally at its base. */
  private ayudan: number[] = [];
  private presa: Manada | undefined;
  /** The next hunt (an easy one) is short of people. */
  private faltan = false;
  /** It is saving for its fallen terminal: nothing else is paid for meanwhile. */
  private junta = false;
  /** The easy group it is on now, and how many times each one has sent its people home. */
  private atacada: Manada | undefined;
  private readonly perdidas = new Map<Manada, number>();
  /** The key places, from the nearest to its base. */
  private readonly puntos: readonly number[];
  private vuelta = 0;
  /** When it last saw each of Nevaeh's hiding places. */
  private readonly mirados = new Map<number, number>();
  /** Of its hero and its Wendigos, those who went out with a wave: they stay with it until they give up and rest, or have nothing left to do there. */
  private readonly conLaOla = new Set<number>();
  /** The kinds of building it asked something of (a research, someone to join) and found nobody inside (Berón 2026-12-31 14:03): `trabajo` sends someone in. */
  private readonly sinNadie = new Set<string>();
  /** A wave under way: it gathers outside first (until everyone is there, or for so long), then goes on together. */
  private marcha: { readonly ids: readonly number[]; readonly en: Punto; readonly desde: number } | undefined;

  constructor(
    private readonly p: Partida,
    private readonly b: BandoGuerra,
    /** The match's number: which of its insignias it calls first (the only thing that changes from one match to the next). */
    private readonly suerte = 0,
  ) {
    // Each side starts its round of trades elsewhere: two rivals are not mirrors.
    this.oficio = b.id * 3;
    const lejos = p.terreno.puntos.map((q) => p.terreno.distancia(q.x, q.z, b));
    this.puntos = lejos.map((_, i) => i).sort((x, y) => lejos[x]! - lejos[y]!);
  }

  /** Called every frame: it thinks every `piensaS`. */
  piensa(): void {
    const { p, b } = this;
    if (b.fuera || p.tiempo < this.proximo) return;
    this.proximo = p.tiempo + RIVAL.piensaS;
    this.trabajo();
    const punto = this.asienta();
    this.casa(punto);
    this.obras();
    this.explora();
    this.caza();
    for (const u of p.crecientes(b)) this.crece(u);
    this.forma();
    this.tropa();
    this.endurece();
  }

  /**
   * With plenty left over, its buildings harder (Berón 2026-12-30 17:41), the least hard first and of those its cores:
   * after everything else and only with `RIVAL.duroCon` times the price at hand, so never instead of what its plan saves for.
   */
  private endurece(): void {
    const { p, b } = this;
    const [e] = p.edificios
      .filter((x) => x.bando === b.id && x.obra >= 1 && !x.endurece && (endurecimiento(x.tipo, x.dureza)?.grado ?? 9) <= b.grado)
      .sort((x, y) => x.dureza - y.dureza || Number(esNucleo(y.tipo)) - Number(esNucleo(x.tipo)));
    const pide = e && endurecimiento(e.tipo, e.dureza)!.coste;
    if (e && pide && !GASTABLES.some((k) => b.recursos[k] < (pide[k] ?? 0) * RIVAL.duroCon)) p.endurecer(b, e.id);
  }

  /**
   * Its buildings, with their posts taken (Berón 2026-12-30 17:05: nothing is made without people inside; 2026-12-31
   * 14:03: nor researched, nor anyone called in or taught, without whoever attends each): those of its
   * people with nothing else to do go in, the nearest building first. Its first ones stay on the field to fight: short
   * of people for a post, one more joins for it. With rivals at a building's door, its workers come out to defend it.
   */
  private trabajo(): void {
    const { p, b } = this;
    const lejos = (q: Punto) => Math.hypot(q.x - b.x, q.z - b.z);
    const suyos = p.unidades.filter((u) => u.bando === b.id && claseDe(u) <= 2 && !u.heroe && enCampo(u) && u.plantilla === undefined);
    // (Whoever is in their free time takes on no post: `Partida.trabajar`.)
    const sobran = () => suyos.filter((u) => p.turno(u) !== "libre" && u.orden.tipo === "quieto" && u.rival === undefined && u.profesion !== "explorador" && !this.guardia.includes(u.id) && !this.cazan.includes(u.id) && !this.conLaOla.has(u.id) && lejos(u) < PARTIDA.casaM * 1.5);
    let quedan = suyos.length - PARTIDA.inicio.gente.length;
    // Its main building first: with nobody there to receive them, nobody else can join (Berón 2026-12-31 14:03). Then what
    // gives it an income, and last whoever attends the rest.
    const antes = (e: EdificioGuerra) => (edificio(e.tipo)?.papel === "principal" ? 0 : conPuestos(e.tipo) ? 1 : 2);
    const arde = p.edificios.some((e) => e.bando === b.id && p.arde(e));
    for (const e of p.edificios.filter((x) => x.bando === b.id && x.obra >= 1).sort((x, y) => antes(x) - antes(y) || lejos(x) - lejos(y))) {
      const t = p.trabajo(e);
      // One that makes nothing is attended only when it wants something of it (`sinNadie`) or, the hospital, when its insurance pays for it, or, the one with the fire engine, while something burns; and one of each kind is enough:
      // each one inside is one fewer on the field, and one more to pay for.
      if (antes(e) === 2) {
        if (p.edificios.some((x) => x !== e && x.bando === b.id && x.tipo === e.tipo && (p.atiende(x) || p.trabajo(x).vienen))) {
          this.sinNadie.delete(e.tipo);
          continue;
        }
        if (!this.sinNadie.has(e.tipo) && !e.investiga && e.tipo !== TERMINAL.edificio && !(arde && e.tipo === VEHICULOS.bomberos.de) && !p.compensaHospital(b, e)) {
          // (Nothing more to do there: no more hours are paid.)
          while (p.despedirExterno(b, e.id));
          continue;
        }
        if (t.dentro.length + t.vienen + t.contratados > 0) this.sinNadie.delete(e.tipo);
      }
      // Rivals at its door and it has been hit: whoever works there comes out to defend it, and goes back in when they
      // are gone (someone only passing by, a scout, empties nothing).
      // Not whoever attends one that makes nothing: one more fighter is little, and with nobody there it could call nobody in.
      if (conPuestos(e.tipo) && p.asediado(e)) {
        p.defiende(b, e.id);
        continue;
      }
      // Its posts taken, by turns: of its own people, those off duty come back by themselves.
      const plantilla = p.unidades.filter((u) => u.plantilla === e.id).length;
      const faltan = Math.min(t.puestos - t.dentro.length - t.vienen - t.contratados, t.puestos * HORARIO.turnos - plantilla - t.vienen);
      if (faltan <= 0) continue;
      // (Its main building takes whoever is nearest, even one of its first or of its guard: nobody joins without it. All
      // of them are offered: `trabajar` takes the nearest who can, as many as it has posts free.)
      const maestro = !antes(e);
      const quien = maestro && !sobran().length ? [...suyos].sort((x, y) => Math.hypot(x.x - e.x, x.z - e.z) - Math.hypot(y.x - e.x, y.z - e.z)) : sobran();
      const van = quedan > 0 || maestro ? p.trabajar(b, (maestro ? quien : quien.slice(0, Math.min(faltan, quedan))).map((u) => u.id), e.id) : [];
      quedan -= van.length;
      // Nobody to spare: one more joins for it, one at a time. Not through `une`, whose limit is for
      // those of the field: whoever arrives for a post goes straight into it (this runs first), so at most one per post.
      // (Or an outsider, with money to spare for some hours.)
      if (van.length < faltan && b.dinero >= ECONOMIA.salarioH * RIVAL.horasExternos && p.contratar(b, e.id).ok) continue;
      if (van.length < faltan && !b.colas.some((c) => c.nivel <= 2) && !(b.grado >= MULTIESPECIE.grado && this.bastanMaestros())) p.reclutar(b, llegaCon(b.grado), "guerrero");
      if (van.length < faltan) return;
    }
  }

  /** The rivals' buildings it has seen (and those sides still in). */
  private conocidos(): readonly { readonly tipo: string; readonly x: number; readonly z: number }[] {
    return [...this.p.niebla.recuerdos[this.b.id]!.values()].filter((r) => !this.p.bandos[r.bando]!.fuera);
  }

  /** What it has not seen yet of where someone may be: the other bases' places and the key places. */
  private sinVer(): readonly Punto[] {
    const { terreno, niebla } = this.p;
    const d = (q: Punto) => terreno.distancia(q.x, q.z, this.b);
    const nuevos = (qs: readonly Punto[]) => qs.filter((q) => !niebla.conoce(this.b.id, q.x, q.z)).sort((x, y) => d(x) - d(y));
    return [...nuevos(terreno.puntos), ...nuevos(terreno.bases)];
  }

  /** Whoever scouts goes to the nearest thing not seen; all seen, round the key places again. */
  private explora(): void {
    const { p, b } = this;
    const suyos = p.unidades.filter((u) => u.bando === b.id && claseDe(u) <= 2 && !u.heroe && u.plantilla === undefined);
    // Nobody at it: one of its people with nothing else to do takes the role.
    if (!suyos.some((u) => u.profesion === "explorador")) {
      const libre = suyos.find((u) => u.profesion === "guerrero" && enCampo(u) && u.orden.tipo === "quieto" && u.rival === undefined && !this.guardia.includes(u.id) && !this.cazan.includes(u.id));
      if (libre) p.ponRol(b, [libre.id], "explorador");
    }
    const quien = suyos.find((u) => u.profesion === "explorador" && enCampo(u));
    if (!quien || quien.orden.tipo !== "quieto") return;
    p.mandar(b, [quien.id], this.sinVer()[0] ?? p.terreno.puntos[this.vuelta++ % p.terreno.puntos.length]!);
  }

  /** Some of its people go for the animals of its own land, the easiest group first, one species after another: as many as that group asks for, together, since it answers together. Where a chimera or an abomination goes with them, only for whom its next level asks (`grandeQueToca`), and with people to spare. */
  private caza(): void {
    const { p, b } = this;
    const suyo = (id: number) => p.blanco(id)?.u;
    const entero = (u: UnidadGuerra, k: number) => u.energia >= p.lleno(u) * k;
    this.cazan = this.cazan.filter((id) => suyo(id));
    this.faltan = false;
    // At it already: with that group until one of the two gives up, whatever species has fallen; whoever is worn out, home.
    const enElla = this.cazan.map((id) => suyo(id)!).filter((u) => enCampo(u) && u.orden.tipo === "atacar");
    if (this.presa?.grupo.some((a) => a.duelo && !a.duelo.descansa) && enElla.length) return this.aCasa(enElla.filter((u) => !entero(u, 0.3)));
    // Its people came back from it with nothing: one more goes the next time.
    if (this.atacada && !enElla.length) {
      if (!this.atacada.grupo.some((a) => b.vencidos.includes(a.especie))) this.perdidas.set(this.atacada, (this.perdidas.get(this.atacada) ?? 0) + 1);
      this.atacada = undefined;
    }
    // Beaten, they feed them before anything else.
    if (this.cazan.some((id) => suyo(id)!.orden.tipo === "alimentar")) return;
    if (p.tiempo < RIVAL.caza.desdeS || this.marcha) return this.dejaCaza();
    const grande = this.grandeQueToca();
    // (An easy hunt under way goes on first.)
    if (grande && (!this.cazan.length || this.presa === grande.manada) && this.reune(grande, (m) => this.pide(m))) return;
    // Too few at home for it, those of the last wave left with nothing to do out there come back.
    if (grande && p.tiempo - this.ultima > RIVAL.cadaS) this.aCasa(this.libres().filter((u) => u.orden.tipo === "quieto" && u.rival === undefined && Math.hypot(u.x - b.x, u.z - b.z) >= RIVAL.caza.cercaM));
    const presa = b.vencidos.length >= RIVAL.caza.especies ? undefined : p.fauna.animales
      .filter((a) => a.manada.casa.lado === b.lado && a.manada.nivel < QUIMERA.nivel && a.ataca === undefined && !b.vencidos.includes(a.especie) && p.duelos.puede(a))
      .sort((x, y) => p.duelos.energiaGrupo(x.manada) - p.duelos.energiaGrupo(y.manada) || y.id - x.id)[0];
    if (!presa) return this.dejaCaza();
    this.reune(presa);
  }

  /** The energy it wants to have together before going for a hard group. */
  private pide(m: Manada): number {
    return RIVAL.caza.sobra * this.p.duelos.energiaGrupo(m);
  }

  /** Those free near home: whoever went out with a wave stays with it. */
  private deCasa(): UnidadGuerra[] {
    return this.libres().filter((u) => !this.conLaOla.has(u.id) && Math.hypot(u.x - this.b.x, u.z - this.b.z) < RIVAL.caza.cercaM);
  }

  private dejaCaza(): void {
    this.cazan = [];
    this.presa = undefined;
  }

  /** Whom it has to beat for its next level (`NIVELES`.vence), once it has the masters' animals and its tier is near: the easiest group with one. */
  private grandeQueToca(): Animal | undefined {
    const { p, b } = this;
    const cual = ([3, 4] as const).map((n) => nivel(n)).find((v) => v.vence && !haVencido(b.vencidos, v.vence));
    if (!cual || b.vencidos.length < RIVAL.caza.antes || b.grado < cual.grado - 1) return undefined;
    const [m] = p.fauna.manadas
      .filter((g) => g.casa.lado === b.lado && g.grupo.some((a) => a.grande === cual.vence && a.ataca === undefined && p.duelos.puede(a)))
      .sort((x, y) => p.duelos.energiaGrupo(x) - p.duelos.energiaGrupo(y));
    return m && p.duelos.siguiente(m.grupo.find((a) => a.ataca === undefined)!);
  }

  /**
   * Gathers a hunt for that animal's group and sends it, all together; false, if there are not enough. As many as add up to what an
   * easy group asks for, of its first levels; `pide`, for a hard one: whoever it has, the strongest first, until they add up to that energy.
   */
  private reune(presa: Animal, pide?: (m: Manada) => number): boolean {
    const { p, b } = this;
    const sano = (u: UnidadGuerra) => u.energia >= p.lleno(u) * 0.6;
    const suma = (us: readonly UnidadGuerra[]) => us.reduce((n, u) => n + u.energia, 0);
    this.presa = presa.manada;
    // As many as that group asks for, or nobody: those who would only wait are left free for the rest.
    const ya = this.cazan.map((id) => p.blanco(id)!.u!).filter((u) => enCampo(u) && u.rival === undefined);
    this.aCasa(ya.filter((u) => !sano(u)));
    const nuevos = (pide ? this.deCasa() : this.libres().filter((u) => claseDe(u) <= 2)).filter((u) => u.orden.tipo === "quieto" && u.rival === undefined);
    nuevos.sort((x, y) => y.energia - x.energia);
    const listos = [...ya, ...nuevos].filter(sano);
    // By their energy, not by heads: one of level 2 is worth three of level 1, and animals of a harder map are born with more.
    // Its first species, on which its second tier waits, without risking it: with more of them.
    const aTiro = p.domesticadas(b).length ? 1 : RIVAL.caza.primera;
    const falta = pide ? pide(presa.manada) : (aTiro * p.duelos.energiaGrupo(presa.manada) * nivel(1).energia) / RIVAL.caza.porCada;
    const bastan = listos.findIndex((_, i) => suma(listos.slice(0, i + 1)) >= falta) + 1;
    const hacen = bastan && !pide ? Math.max(RIVAL.caza.van, bastan) + Math.min(RIVAL.caza.refuerzo, this.perdidas.get(presa.manada) ?? 0) : bastan;
    // (Far from enough, as against the animals of a harder map, they had better train meanwhile than wait.)
    this.faltan = !pide && (!hacen || listos.length < hacen) && suma(listos) >= falta * RIVAL.caza.casi;
    if (!hacen || listos.length < hacen) return this.dejaCaza(), false;
    const van = listos.slice(0, hacen);
    this.cazan = van.map((u) => u.id);
    // Out of sight, to where that animal lives (its own land it knows), and there they wait for the last ones; all there, at it.
    const casa = presa.manada.viaje === "casa" ? presa.manada : presa.manada.casa;
    const juntos = van.every((u) => Math.hypot(u.x - presa.x, u.z - presa.z) < RIVAL.caza.juntosM);
    if (juntos && !pide && p.niebla.ve(b.id, presa.x, presa.z)) this.atacada = presa.manada;
    if (juntos && p.niebla.ve(b.id, presa.x, presa.z)) return p.mandar(b, this.cazan, { id: presa.id }), true;
    const parados = van.filter((u) => u.orden.tipo !== "ir" && Math.hypot(u.x - casa.x, u.z - casa.z) > RIVAL.caza.juntosM / 2);
    if (parados.length) p.mandar(b, parados.map((u) => u.id), casa);
    return true;
  }

  private aCasa(us: readonly UnidadGuerra[]): void {
    const { p, b } = this;
    if (us.length) p.mandar(b, us.map((u) => u.id), { x: b.x, z: b.z });
    this.cazan = this.cazan.filter((id) => !us.some((u) => u.id === id));
  }

  /** Its hero, and each of its Wendigos, trains wherever there is something left to learn, then goes for the animals of its land it can match; grown, it goes with the waves too. */
  private crece(u: UnidadGuerra): void {
    const { p, b } = this;
    // Lending a hand where the work has stopped, it is as good as free.
    // Working with little breath left, it stops to get it back.
    if (u.orden.tipo === "obrar" && u.energia < p.lleno(u) * 0.3) return p.mandar(b, [u.id], { x: u.x, z: u.z });
    const taller = u.orden.tipo === "obrar" ? p.blanco(u.orden.edificio)?.e : undefined;
    const parada = !!taller && !p.adelanta(taller);
    // (its wave over, and nobody before it, it is back to its training)
    if (u.descansa > 0 || (!this.marcha && u.orden.tipo === "quieto" && u.rival === undefined && p.tiempo - this.ultima > RIVAL.reuneS)) this.conLaOla.delete(u.id);
    if (this.conLaOla.has(u.id) || this.cazan.includes(u.id) || !enCampo(u) || !(u.orden.tipo === "quieto" || parada) || u.rival !== undefined || this.marcha) return;
    const lejos = (q: Punto) => Math.hypot(q.x - u.x, q.z - u.z);
    if (this.aprende(u) || this.buscaNevaeh(u)) return;
    // With nothing to learn, or to pay for it with, it goes hunting, and learns from it (past what animals teach, only whom its side has not beaten yet); before the hunts begin, or tired from one, it lends a hand in the works near home.
    const caza = p.tiempo >= RIVAL.caza.desdeS && u.energia >= p.lleno(u) * 0.8;
    const [obra] = p.edificios.filter((e) => e.bando === b.id && p.adelanta(e) && Math.hypot(e.x - b.x, e.z - b.z) < PARTIDA.casaM * 1.5).sort((x, y) => lejos(x) - lejos(y));
    // (Work tires: only with breath to spare.)
    if (obra && !caza && u.energia >= p.lleno(u) * 0.5) return p.mandar(b, [u.id], { id: obra.id });
    if (!caza) return;
    const toca = this.grandeQueToca()?.manada;
    const veces = (a: Animal) => vivencia(u)!.duelos.get(a.especie) ?? 0;
    const [presa] = p.fauna.animales
      .filter((a) => a.manada.casa.lado === b.lado && a.manada.viaje === "casa" && a.ataca === undefined && p.duelos.puede(a) && p.duelos.energiaGrupo(a.manada) <= p.lleno(u) && (u.nivel < TOPE_DUELOS || a.manada === toca || !b.vencidos.includes(a.especie)))
      // First, whom its side needs to beat for its next level; then, the species it has beaten the least, which teach it more.
      .sort((x, y) => Number(y.manada === toca) - Number(x.manada === toca) || veces(x) - veces(y) || lejos(x) - lejos(y));
    // No group it can match alone: with the hunters, from the start, at theirs.
    const suya = this.cazan.map((id) => p.blanco(id)?.u?.orden).find((o) => o?.tipo === "atacar");
    if (!presa && suya?.tipo === "atacar") return p.mandar(b, [u.id], { id: suya.a });
    if (!presa && this.cazan.length && this.presa && lejos(this.presa) > RIVAL.caza.juntosM / 2) return p.mandar(b, [u.id], this.presa.viaje === "casa" ? this.presa : this.presa.casa);
    if (presa) p.mandar(b, [u.id], p.niebla.ve(b.id, presa.x, presa.z) ? { id: presa.id } : presa);
  }

  /** Nothing goes up or is mended by itself: a few of those with nothing better to do go to each work near home, the nearest ones; and one to each further away, if nobody is at it. */
  private obras(): void {
    const { p, b } = this;
    if (this.marcha) return;
    const cerca = (q: Punto) => Math.hypot(q.x - b.x, q.z - b.z) < PARTIDA.casaM * 1.5;
    const libres = p.unidades.filter((u) => u.bando === b.id && enCampo(u) && u.plantilla === undefined && !u.forma && !u.cansada && !esHeroe(u) && u.orden.tipo === "quieto" && u.rival === undefined && cerca(u) && !this.guardia.includes(u.id) && !this.cazan.includes(u.id));
    for (const e of p.edificios.filter((x) => x.bando === b.id && p.adelanta(x)).sort((x, y) => Number(x.obra >= 1) - Number(y.obra >= 1))) {
      const lejos = (u: UnidadGuerra) => Math.hypot(u.x - e.x, u.z - e.z);
      const van = libres.sort((x, y) => lejos(x) - lejos(y)).splice(0, Math.max(0, (cerca(e) ? RIVAL.obreros : 1) - p.obreros(e).length));
      if (van.length) p.mandar(b, van.map((u) => u.id), { id: e.id });
    }
  }

  /** To the shortest training left for that one (Nevaeh's lessons first, if she is in sight), if its side can pay for it and still keep something for the rest (its hero's and its Wendigos' come first: they are paid with whatever there is). */
  private aprende(u: UnidadGuerra): boolean {
    const { p, b } = this;
    if (this.junta) return false;
    const lejos = (q: Punto) => Math.hypot(q.x - u.x, q.z - u.z);
    const guarda = esHeroe(u) ? 0 : RIVAL.guarda;
    // (Who comes from outside costs more, above all once one knows something: only when there is plenty; its heroes of the last level but one look for Nevaeh, who asks for nothing more and teaches more.)
    const sobra = (que: string, id: number) => {
      const deFuera = !!p.instructorDe(b, id, u.nivel, u)?.externo;
      if (deFuera && esHeroe(u) && u.nivel >= TOPE_DUELOS) return false;
      const caro = deFuera && u.nivel >= RIVAL.leoDesde ? RIVAL.sobraLeo : 1;
      return Object.entries(p.precioFormarse(u, que, id)).every(([k, v]) => b.recursos[k as "energia"] >= v * caro + guarda);
    };
    const [clase] = [p.nevaeh, ...p.edificios.filter((e) => e.bando === b.id)]
      .flatMap((e) => ("tipo" in e ? FORMACION.filter((a) => a.edificio === e.tipo) : LECCIONES).map((a) => ({ a, e })))
      // (Nevaeh does not wait for those who come from afar, unless they have been looking for her.)
      .filter(({ e }) => e !== p.nevaeh || (esHeroe(u) && (u.nivel >= TOPE_DUELOS || lejos(e) < RIVAL.nevaehM)))
      .filter(({ a, e }) => p.puedeFormarse(b, e.id, a.id, u).ok && sobra(a.id, e.id))
      .sort((x, y) => x.a.s - y.a.s || lejos(x.e) - lejos(y.e));
    return !!clase && p.formar(b, clase.e.id, clase.a.id, u).ok;
  }

  /** At the last level the duels teach, with nobody it can pay to teach it, it goes round Nevaeh's hiding places until its side sees her: the nearest it has not looked at for the longest. */
  private buscaNevaeh(u: UnidadGuerra): boolean {
    const { p, b } = this;
    if (u.nivel !== TOPE_DUELOS || u.energia < p.lleno(u) * 0.8) return false;
    const { puntos } = p.nevaeh;
    puntos.forEach((q, i) => p.niebla.ve(b.id, q.x, q.z) && this.mirados.set(i, p.tiempo));
    // (in sight, but it cannot pay yet: it waits)
    if (p.niebla.ve(b.id, p.nevaeh.x, p.nevaeh.z)) return true;
    const cuando = (i: number) => Math.floor((this.mirados.get(i) ?? -NEVAEH.quedaS) / NEVAEH.quedaS);
    const [i] = puntos.map((_, i) => i).sort((x, y) => cuando(x) - cuando(y) || p.terreno.distancia(u.x, u.z, puntos[x]!) - p.terreno.distancia(u.x, u.z, puntos[y]!));
    if (i !== undefined) p.mandar(b, [u.id], puntos[i]!);
    return i !== undefined;
  }

  /** Of the rest of its people, a few at a time go in to train while nobody needs them, those who know the least first. */
  private forma(): void {
    const { p, b } = this;
    // (Nobody new goes in while the hunt is short of people.)
    if (this.marcha || this.faltan) return;
    // (Nor while an insignia is only a price away: a training after another, it would never have it.)
    const insignia = p.puedeUnirse(b, 3, "guerrero");
    if (!insignia.ok && (GASTABLES as readonly string[]).includes(insignia.motivo)) return;
    const dentro = p.unidades.filter((u) => u.bando === b.id && !esHeroe(u) && (vivencia(u)!.dentro || u.orden.tipo === "formarse")).length;
    const libres = this.libres().filter((u) => !esHeroe(u) && u.orden.tipo === "quieto" && u.rival === undefined && Math.hypot(u.x - b.x, u.z - b.z) < PARTIDA.casaM * 1.5);
    let quedan = RIVAL.forman - dentro;
    for (const u of libres.sort((x, y) => x.nivel - y.nivel || x.id - y.id)) {
      if (quedan <= 0) return;
      if (this.aprende(u)) quedan--;
    }
  }

  /** The key place it wants next (with time, more of them); some of its people hold it until something stands there. */
  private asienta(): number | undefined {
    const { p, b } = this;
    const cuantos = Math.min(Math.round(RIVAL.puntos.maximo * this.holgura), Math.floor((p.tiempo - RIVAL.puntos.primeroS) / RIVAL.puntos.cadaS) + 1);
    const suyos = new Set(p.puntosDe(b));
    // Nor those an ally has: between them they hold more.
    const ajenos = [...this.conocidos(), ...p.edificios.filter((e) => e.bando !== b.id && p.aliados(e.bando, b.id) && p.enPie(e))];
    const punto = cuantos <= suyos.size ? undefined : this.puntos.find((i) => {
      const q = p.terreno.puntos[i]!;
      return !suyos.has(i) && !ajenos.some((e) => Math.hypot(e.x - q.x, e.z - q.z) < COMANDANTE.claroM);
    });
    this.guardia = punto === undefined ? [] : this.guardia.filter((id) => p.blanco(id));
    if (punto === undefined) return undefined;
    const q = p.terreno.puntos[punto]!;
    if (this.guardia.length < RIVAL.puntos.guardia) this.guardia.push(...this.libres().filter((u) => claseDe(u) <= 2 && u.orden.tipo === "quieto" && u.rival === undefined).slice(0, RIVAL.puntos.guardia - this.guardia.length).map((u) => u.id));
    const quietos = this.guardia.map((id) => p.blanco(id)!.u!).filter((u) => enCampo(u) && u.orden.tipo === "quieto");
    // Something of its own half up there (they were beaten, or called away): back to it.
    const obra = p.edificios.find((e) => e.bando === b.id && e.obra < 1 && Math.hypot(e.x - q.x, e.z - q.z) < COMANDANTE.claroM);
    if (obra) {
      if (quietos.length) p.mandar(b, quietos.map((u) => u.id), { id: obra.id });
      return punto;
    }
    const van = quietos.filter((u) => Math.hypot(u.x - q.x, u.z - q.z) > COMANDANTE.claroM);
    if (van.length) p.mandar(b, van.map((u) => u.id), q);
    return punto;
  }

  /** A free plot of that key place it may build on now. */
  private solarEn(punto: number | undefined): number | undefined {
    if (punto === undefined) return undefined;
    const de = PRIMER_SOLAR_PUNTO + punto * COMANDANTE.solares;
    return this.p.libres(this.b).find((i) => i >= de && i < de + COMANDANTE.solares);
  }

  /** How many times the people of a map with a place for each side it may have here (plazas.ts `limiteDe`). */
  private get holgura(): number {
    return Math.max(1, this.p.limite / POBLACION.porPlaza);
  }

  /** Its plan done, and nearly full: room for more people, while the map allows it (on one for more than play, it allows much more). */
  private aloja(punto: number | undefined): void {
    const { p, b } = this;
    const { usado, tope } = p.gente(b);
    if (tope >= p.limite || usado < tope * RIVAL.lleno) return;
    const suyas = p.edificios.filter((e) => e.bando === b.id && e.tipo === "residencias");
    if (suyas.some((e) => e.obra < 1 || e.amplia)) return;
    if (suyas.some((e) => p.ampliar(b, e.id).ok)) return;
    const solar = this.solarEn(punto);
    p.construir(b, "residencias", solar, solar === undefined ? [] : this.guardia);
  }

  /** The next thing it saves for: what its plan still lacks (a building, a research or a step more), or the tier that asks for. */
  private casa(punto: number | undefined): void {
    const { p, b } = this;
    const tiene = new Map<string, number>();
    for (const e of p.edificios) if (e.bando === b.id) tiene.set(e.tipo, (tiene.get(e.tipo) ?? 0) + 1);
    // What it began with is not in the plan.
    for (const t of PARTIDA.inicio.edificios) tiene.set(t, (tiene.get(t) ?? 0) - 1);
    // Its terminal fallen, that first: nothing comes from outside without it.
    const cae = (tiene.get(TERMINAL.edificio) ?? 0) < 0 ? p.construir(b, TERMINAL.edificio) : undefined;
    if (cae?.ok) return;
    // (Short of its price, which there is nowhere to buy now: it saves for it, and for nothing else but what gives it an income, if that fell too.)
    this.junta = !!cae && !cae.ok && ESPERA.has(cae.motivo);
    const crecidos = new Map<string, number>();
    let ahorra = this.junta;
    let corto: string | undefined;
    let espera = false;
    let queda = this.junta;
    for (const t of this.junta ? PARTIDA.inicio.edificios.filter((x) => conPuestos(x) && tiene.get(x)! < 0) : RIVAL.plan) {
      let r: { readonly ok: true } | { readonly ok: false; readonly motivo: string };
      if (t.startsWith("grado:")) {
        if (b.grado >= Number(t.slice(6))) continue;
        r = { ok: false, motivo: "grado" };
      } else if (t.startsWith("inv:")) {
        const id = t.slice(4);
        if (b.investigadas.includes(id)) continue;
        // It pays for one research at a time in each building: no lines.
        r = p.salaLibre(b, id) ? p.investigar(b, id) : { ok: false, motivo: "ocupado" };
        // Nobody inside its building: someone goes in (`trabajo`), and it asks again.
        if (!r.ok && r.motivo === "nadie") this.sinNadie.add(investigacion(id)!.edificio);
      } else if (t.startsWith("amp:")) {
        // The nth time a kind is named: one of them at that step at least.
        const tipo = t.slice(4);
        const n = (crecidos.get(tipo) ?? 0) + 1;
        crecidos.set(tipo, n);
        const suyos = p.edificios.filter((e) => e.bando === b.id && e.tipo === tipo && e.obra >= 1).sort((x, y) => y.paso - x.paso);
        const e = suyos[0];
        if (!e || e.paso > n) continue;
        r = p.ampliar(b, e.id);
      } else {
        const n = tiene.get(t) ?? 0;
        if (n > 0) {
          tiene.set(t, n - 1);
          continue;
        }
        r = p.puedeConstruir(b, t);
        if (r.ok) {
          // At a key place, those who hold it; at home, `obras` sends more.
          const solar = REPETIBLES.has(t) ? this.solarEn(punto) : undefined;
          p.construir(b, t, solar, solar === undefined ? [] : this.guardia);
        }
      }
      // Done, or under way, or not its turn yet: on to the next. A tier or a price it lacks: it waits for it.
      if (r.ok && !t.includes(":")) {
        queda = true;
        break;
      }
      if (r.ok || !ESPERA.has(r.motivo)) continue;
      espera = r.motivo === "grado";
      ahorra = !espera;
      corto = r.motivo;
      queda = true;
      break;
    }
    if (!queda) this.aloja(punto);
    // A tier up when its plan asks for it; what it wants next, it saves for.
    const r = espera ? p.mejorar(b) : undefined;
    if (r && !r.ok && !["ocupado", "maximo", "domestica"].includes(r.motivo)) (ahorra = true), (corto = r.motivo);
    // People: the highest level it can; saving, only while it is short of them.
    const ensenan = p.unidades.filter((u) => u.bando === b.id && u.orden.tipo === "ensenar").length;
    // (Each worth the room they take: a master, three beginners. By heads, with masters alone it would be short of people for ever, and never save.)
    const valen = [...this.libres(), ...this.cazan.flatMap((id) => p.blanco(id)?.u ?? [])].reduce((n, u) => n + (u.heroe ? 1 : nivel(claseDe(u)).coste.poblacion), 0);
    const pocos = valen + ensenan < Math.min(RIVAL.gente[2], RIVAL.gente[0] + p.tiempo / RIVAL.gente[1]);
    // (Saving, one of its insignias still joins if it has all their price and that takes nothing of what it is short of.)
    const { coste: pide } = nivel(3);
    if (ahorra && !pocos) return void (corto && !(corto in pide) && GASTABLES.every((k) => b.recursos[k] >= (pide[k] ?? 0)) && this.une(3));
    // Its first insignia comes after its first one of more power (a final boss, or a guardian): a short match would end without any.
    const suyos = (n: Nivel) => p.unidades.filter((u) => u.bando === b.id && claseDe(u) === n && !u.heroe).length + b.colas.filter((c) => c.nivel === n).length;
    const primero = suyos(5) + suyos(4) > 0 && suyos(3) === 0;
    for (const n of primero ? ([3, 5, 4, 2, 1] as const) : ([5, 4, 3, 2, 1] as const)) {
      if (this.une(n)) break;
      // Someone of more power is only a price away: it saves for them (unless it is short of people).
      const r = n > 1 && !pocos ? p.puedeUnirse(b, n) : undefined;
      if (r && !r.ok && ESPERA.has(r.motivo) && r.motivo !== "grado") break;
    }
  }

  /** Whether its masters, who are all that join from the second tier on, and its beginners take all the room it gives them: the rest is for those of more power. */
  private bastanMaestros(): boolean {
    const suyos = this.p.unidades.filter((u) => u.bando === this.b.id && claseDe(u) <= 2 && !u.heroe && u.plantilla === undefined);
    return suyos.reduce((k, u) => k + nivel(claseDe(u)).coste.poblacion, 0) >= this.p.limite * RIVAL.maestros;
  }

  private une(n: Nivel): boolean {
    // The first ones are many and small: past these, room is kept for those of more power.
    if (n === 1 && this.p.unidades.filter((u) => u.bando === this.b.id && claseDe(u) === 1 && !u.heroe && u.plantilla === undefined).length >= RIVAL.iniciados * this.holgura) return false;
    if (n === 2 && this.bastanMaestros()) return false;
    const oficio: Rol = n <= 2 ? RIVAL.oficios[this.oficio % RIVAL.oficios.length]! : "guerrero";
    // Which insignia: one it lacks, starting at another one in each match and on each side.
    const r = this.p.reclutar(this.b, n, oficio, n === 3 ? this.p.jefeQueFalta(this.b, 3, this.suerte + this.b.id) : undefined);
    // Nobody to receive them where they would come from: someone goes in (`trabajo`), and it asks again.
    if (!r.ok && r.motivo === "nadie") this.sinNadie.add(this.p.casa(this.b, n, oficio, n === 5 ? this.p.jefeQueFalta(this.b, 5) : undefined) ?? "");
    if (!r.ok) {
      // No room for someone of more power: two of its smallest fighters go home, one turn at a time.
      const menor = n >= 2 && r.motivo === "poblacion" ? this.libres().filter((u) => claseDe(u) < 3 && u.nivel < n && !u.heroe).sort((x, y) => x.nivel - y.nivel || x.energia - y.energia).slice(0, 2) : [];
      for (const u of menor) this.p.despide(this.b, u.id);
      return menor.length > 0;
    }
    if (n <= 2) this.oficio++;
    return true;
  }

  /** Whether one goes with the waves: its hero and its Wendigos, once grown enough, unless they are on their way to train. */
  private sale(u: UnidadGuerra): boolean {
    return !esHeroe(u) || (u.nivel >= RIVAL.heroe.sale && u.orden.tipo !== "formarse" && !vivencia(u)!.cola.length);
  }

  /** Its fighters on the field (scouts stay at their work, whoever teaches, at their lesson, those who hold a key place, there, the catastrophe, in its base, and whoever is on the way to a post goes on to it). */
  private libres(): UnidadGuerra[] {
    return this.p.unidades.filter((u) => u.bando === this.b.id && enCampo(u) && u.plantilla === undefined && !u.forma && u.orden.tipo !== "trabajar" && u.orden.tipo !== "ensenar" && u.orden.tipo !== "alimentar" && this.sale(u) && !this.guardia.includes(u.id) && !this.cazan.includes(u.id) && !this.ayudan.includes(u.id) && !this.alumno(u) && (pelea(u.profesion) || claseDe(u) >= 3));
  }
  /** Whether that one is with Nevaeh and has still something to learn of her: between two lessons nobody calls it away. */
  private alumno(u: UnidadGuerra): boolean {
    const { nevaeh } = this.p;
    return u.nivel === TOPE_DUELOS && esHeroe(u) && Math.hypot(u.x - nevaeh.x, u.z - nevaeh.z) < NEVAEH.cercaM * 2 && this.p.niebla.ve(this.b.id, nevaeh.x, nevaeh.z);
  }

  /** Its catastrophe takes the shape that takes most from who is near; with nobody, the storm, which is faster (`formaQueConviene`). */
  private formas(): void {
    for (const u of this.p.unidades) {
      if (u.bando !== this.b.id || !u.forma || u.descansa > 0) continue;
      if (this.p.formaQueConviene(u) !== u.forma) this.p.cambiarForma(this.b, u.id);
    }
  }

  /**
   * An ally's base under attack (a building of its hit just now, and rivals there in sight): half of its best who are
   * free go and help, apart from its waves, and come home once it is over. Someone only passing by calls nobody.
   */
  private ayuda(): void {
    const { p, b } = this;
    this.ayudan = this.ayudan.filter((id) => p.blanco(id));
    const casas = p.bandos.filter((o) => o !== b && !o.fuera && p.aliados(o.id, b.id) && p.edificios.some((e) => e.bando === o.id && e.calma < PARTIDA.calmaS && e.solidez < solidezDe(e) && Math.hypot(e.x - o.x, e.z - o.z) < PARTIDA.casaM));
    const alli = casas.length ? p.unidades.find((u) => !p.aliados(u.bando, b.id) && enCampo(u) && p.niebla.ve(b.id, u.x, u.z) && casas.some((o) => Math.hypot(u.x - o.x, u.z - o.z) < PARTIDA.casaM)) : undefined;
    if (alli && !this.ayudan.length) {
      const libres = this.libres().filter((u) => (claseDe(u) > 1 || u.heroe) && !this.marcha?.ids.includes(u.id) && u.orden.tipo === "quieto" && u.rival === undefined);
      this.ayudan = libres.sort((x, y) => y.energia - x.energia).slice(0, Math.ceil(libres.length / 2)).map((u) => u.id);
    }
    if (!this.ayudan.length) return;
    const quietos = this.ayudan.map((id) => p.blanco(id)!.u!).filter((u) => enCampo(u) && u.orden.tipo === "quieto" && u.rival === undefined).map((u) => u.id);
    if (alli) return p.mandar(b, quietos, { x: alli.x, z: alli.z });
    p.aCasa(b, this.ayudan);
    this.ayudan = [];
  }

  private tropa(): void {
    const { p, b } = this;
    this.formas();
    if (this.marcha) this.sigue(this.marcha);
    this.ayuda();
    const tropa = this.libres();
    const suyos = p.edificios.filter((e) => e.bando === b.id);
    const asalta = p.asaltan(b.id).find((a) => Math.hypot(a.x - b.x, a.z - b.z) < PARTIDA.casaM + 14);
    const visita = p.unidades.find((u) => !p.aliados(u.bando, b.id) && enCampo(u) && p.niebla.ve(b.id, u.x, u.z) && suyos.some((e) => Math.hypot(u.x - e.x, u.z - e.z) < (e.tipo === "principal" ? PARTIDA.casaM + 14 : 40)));
    if (visita) {
      // The hunters too.
      const cazan = this.cazan.splice(0).map((id) => p.blanco(id)?.u).filter((u): u is UnidadGuerra => !!u && enCampo(u));
      p.mandar(b, cazan.map((u) => u.id), { x: visita.x, z: visita.z });
      const cerca = [...tropa, ...p.unidades.filter((u) => u.bando === b.id && u.forma && enCampo(u))].filter((u) => (u.orden.tipo === "quieto" || u.orden.tipo === "obrar") && u.rival === undefined);
      return p.mandar(b, cerca.map((u) => u.id), { x: visita.x, z: visita.z });
    }
    // Its titan, or those who come with it: everyone near home, together, once they are upon them.
    if (asalta) {
      const van = [...this.deCasa(), ...p.unidades.filter((u) => u.bando === b.id && u.forma && enCampo(u))].filter((u) => (u.orden.tipo === "quieto" || u.orden.tipo === "obrar") && u.rival === undefined && u.energia >= p.lleno(u) * 0.3);
      return p.mandar(b, van.map((u) => u.id), { id: asalta.id });
    }
    const fuerza = tropa.reduce((s, u) => s + (u.energia >= nivel(u.nivel).energia * 0.6 ? nivel(u.nivel).energia : 0), 0);
    const espera = p.tiempo - this.ultima;
    if (p.tiempo < RIVAL.primeraS || espera < RIVAL.cadaS || this.marcha) return;
    // Someone to beat first for its next level, and nearly enough people for it: it gathers for that, but not for ever.
    const toca = espera < RIVAL.cadaS * RIVAL.caza.aguarda ? this.grandeQueToca() : undefined;
    if (toca && this.deCasa().reduce((n, u) => n + u.energia, 0) >= RIVAL.caza.casi * this.pide(toca.manada)) return;
    // It comes when it has gathered enough, more each time; at most, when most of those it has are rested.
    const todos = p.unidades.reduce((n, u) => n + (u.bando === b.id && !u.forma && u.plantilla === undefined && this.sale(u) && (pelea(u.profesion) || claseDe(u) >= 3) ? nivel(u.nivel).energia : 0), 0);
    const pide = Math.min(RIVAL.tropa * RIVAL.crece ** this.oleada, Math.max(RIVAL.tropa, todos * 0.75));
    if (fuerza < pide && (espera < RIVAL.cadaS * 3 || fuerza < todos * 0.7)) return;
    this.oleada++;
    for (const u of tropa) if (esHeroe(u)) this.conLaOla.add(u.id);
    this.ultima = p.tiempo;
    const en = p.terreno.puntos[this.puntos[0]!]!;
    // Those already out there go on; the others gather first.
    const a = this.destino();
    const lejos = new Set(a ? tropa.filter((u) => p.terreno.distancia(u.x, u.z, a) < p.terreno.distancia(en.x, en.z, a) - COMANDANTE.claroM) : []);
    if (a) p.mandar(b, [...lejos].filter((u) => u.orden.tipo === "quieto" && u.rival === undefined).map((u) => u.id), a);
    this.marcha = { ids: tropa.filter((u) => !lejos.has(u)).map((u) => u.id), en, desde: p.tiempo };
    p.mandar(b, this.marcha.ids, en);
  }

  /** The wave, gathered, goes on to whom it knows of. */
  private sigue(m: NonNullable<Rival["marcha"]>): void {
    const { p, b } = this;
    const van = m.ids.map((id) => p.blanco(id)?.u).filter((u): u is UnidadGuerra => !!u && enCampo(u));
    const estan = van.filter((u) => Math.hypot(u.x - m.en.x, u.z - m.en.z) < COMANDANTE.claroM);
    if (estan.length < van.length * 0.85 && p.tiempo - m.desde < RIVAL.reuneS) return;
    this.marcha = undefined;
    const a = this.destino();
    if (a) p.mandar(b, estan.map((u) => u.id), a);
  }

  /** Where a wave goes: to what it knows of; knowing nothing, to look for them. */
  private destino(): Punto | undefined {
    return this.masCercano() ?? this.sinVer()[0];
  }

  /** Of what it has seen of the others: the nearest main building (its people meet them on the way), else what it knows. */
  private masCercano(): Punto | undefined {
    const { terreno } = this.p;
    const d = (q: Punto) => terreno.distancia(q.x, q.z, this.b);
    const sabe = this.conocidos();
    const casas = sabe.filter((e) => e.tipo === "principal");
    const [r] = [...(casas.length ? casas : sabe)].sort((x, y) => d(x) - d(y));
    return r && { x: r.x, z: r.z };
  }
}

/** What makes it wait for a thing of its plan: the tier, or a resource it is short of (anything else, it goes on to the next). */
const ESPERA: ReadonlySet<string> = new Set(["grado", ...GASTABLES]);

/** The trades that go with a wave. */
const pelea = (o: Rol): boolean => o === "guerrero" || o === "adepto" || o === "medico" || o === "estratega";

/** Its plan names real buildings and its list, real researches (guarded by the tests). */
export const planValido = (): boolean =>
  RIVAL.plan.every((t) => (t.startsWith("grado:") ? [2, 3].includes(Number(t.slice(6))) : t.startsWith("inv:") ? !!investigacion(t.slice(4)) : !!edificio(t.replace(/^amp:/, "")) && (t.startsWith("amp:") || !esNucleo(t))));
