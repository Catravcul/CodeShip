import * as THREE from "three";
import { BASE_CATASTROFE } from "@modules/macrocosmos/data/catastrofe";
import type { Nivel } from "@modules/macrocosmos/data/ejercito";
import { actividadDe, comandanteDe, conJefes, edificioDe, guardianesDe, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { COMANDANTE } from "@modules/macrocosmos/data/mapa";
import { FORMA_LIBERADA, hechizo } from "@modules/macrocosmos/data/hechizos";
import { HEROE } from "@modules/macrocosmos/data/heroes";
import { TOPE } from "@modules/macrocosmos/domain/heroe";
import { investigacion } from "@modules/macrocosmos/data/investigaciones";
import { PARTIDA } from "@modules/macrocosmos/data/partida";
import { conPuestos } from "@modules/macrocosmos/data/trabajo";
import { PRIMER_SOLAR_PUNTO, Partida, claseDe, enCampo, vivencia, type BandoGuerra, type Suceso, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";
import type { Animo } from "@modules/macrocosmos/domain/ficha";
import { especialesDe } from "@modules/macrocosmos/domain/hechizos";
import { Rival } from "@modules/macrocosmos/domain/rival";
import { abominacion } from "@modules/macrocosmos/data/abominaciones";
import { quimera } from "@modules/macrocosmos/data/quimeras";
import { TRAGA_S } from "./adapters/three/agujero-guerra";
import { CAMARA_FUGA, GuerraVista } from "./adapters/three/guerra-vista";
import { DynamicResolution } from "./adapters/three/resolucion-dinamica";
import { MARCAS } from "@modules/macrocosmos/domain/ejercito";
import { claveAlumno, conNombre, quienCrece, vanJuntos, subenJuntos, type OpcionHeroe } from "./ui/heroe-guerra";
import { nombreEspecie as especie } from "./ui/marco-unidad";
import { GuerraHud, desbloquea, porque, type MandoGuerra } from "./ui/guerra-hud";

/**
 * LA GUERRA, JUGABLE (Berón 2026-12-26: «la vista jugable que falta tras “Crear sala”»; docs/design/macrocosmos.md §7): the
 * match (modules/macrocosmos/domain/partida.ts), the rivals' heads (rival.ts), its view (adapters/three/guerra-vista.ts)
 * and its controls (ui/guerra-hud.ts), put together. The first side is the person's; the others, the machine's.
 */
export interface BandoSala {
  readonly nombre: string;
  readonly escenario: string;
  readonly color: string;
  readonly ia: boolean;
  /** Its hero (data/heroes.ts), chosen in the room. */
  readonly heroe?: OpcionHeroe;
  /** Those with the same one are allies (macrocosmos.md §7.15); none, it goes alone. */
  readonly grupo?: number;
}

/** How long a finger rests on someone to look at them without letting go of one's own (ms). */
const MANTIENE_MS = 450;

/** The camera: how high it may be (m), its slope, and its speed with the joystick (its own height per second). */
const CAMARA = { min: 34, minCompletos: 9, max: 210, inicio: 118, fuga: CAMARA_FUGA, paso: 1.05, zoomS: 1.5, fov: 42 } as const;

/** How a war is drawn; `completos`: every unit with its whole model (docs/design/macrocosmos.md §7.4). */
export interface OpcionesGuerra {
  readonly completos?: boolean;
  /** The escenario whose land all of it is (docs/design/macrocosmos.md §7.10); none: each side's own. */
  readonly mapa?: string;
  /** How many the map is for, if it is more than play (§7.10b). */
  readonly plazas?: number;
}

export function empezarGuerra(bandos: readonly BandoSala[], volver: () => void, opciones: OpcionesGuerra = {}): void {
  document.body.classList.remove("in-start");
  const partida = new Partida({ bandos: bandos.map((b) => ({ nombre: b.nombre, santuario: b.escenario, ...(opciones.mapa ? { tierra: opciones.mapa } : {}), ia: b.ia, ...(b.heroe ? { heroe: b.heroe.id } : {}), ...(b.grupo === undefined ? {} : { grupo: b.grupo }) })), suerte: Math.floor(Math.random() * 1000), ...(opciones.plazas ? { plazas: opciones.plazas } : {}), conJefes: conJefes(bandos.map((b) => b.escenario)) });
  const mio = partida.bandos[0]!;
  // With whole models one may come down to look at them.
  const cerca = opciones.completos ? CAMARA.minCompletos : CAMARA.min;
  const rivales = partida.bandos.filter((b) => b !== mio).map((b) => new Rival(partida, b, Math.floor(Math.random() * 6)));
  const colores = bandos.map((b) => b.color);
  const propios = new Map(bandos.flatMap((b) => (b.heroe?.receta ? [[b.heroe.id, b.heroe.receta] as const] : [])));
  const vista = new GuerraVista(partida, colores, mio.id, bandos.map((b) => b.heroe?.cara), { todos: opciones.completos, propios });

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.domElement.className = "gu-lienzo";
  document.body.appendChild(renderer.domElement);
  const nitidez = new DynamicResolution(renderer);
  const camara = new THREE.PerspectiveCamera(CAMARA.fov, 1, opciones.completos ? 1 : 4, 1400);
  const mira = { x: mio.x * 0.93, z: mio.z * 0.93, alto: CAMARA.inicio as number };
  const tamano = () => {
    renderer.setPixelRatio(nitidez.pixelRatio);
    renderer.setSize(innerWidth, innerHeight, false);
    camara.aspect = innerWidth / innerHeight;
    camara.updateProjectionMatrix();
  };
  tamano();
  addEventListener("resize", tamano);

  const elegidas = new Set<number>();
  let obra: string | undefined;
  /** Whom the building chosen is for: those who were chosen (none: the nearest one goes). */
  const obreros = (): readonly number[] => suyas().filter((u) => elegidas.has(u.id)).map((u) => u.id);
  /** The spell waiting for a tap on the field to say where it goes, and who casts it. */
  let apunta: { readonly u: number; readonly id: string } | undefined;
  let velocidad = 1;
  let acabada = false;
  /** Its sanctuary is out, but its group plays on: she watches. */
  let mirando = false;
  /** The last side that was left out: the end is looked at from there. */
  let caido: BandoGuerra | undefined;

  /** The living face in the frame (retratos-guerra.ts), fetched the first time someone is looked at. */
  let caras: typeof import("./retratos-guerra") | undefined;
  let retrato: InstanceType<typeof import("./retratos-guerra").RetratoGuerra> | undefined;
  let trae: Promise<void> | undefined;
  let retratado: { readonly sitio: HTMLElement; readonly animo: Animo } | undefined;

  const suyas = (): UnidadGuerra[] => partida.unidades.filter((u) => u.bando === mio.id && enCampo(u));
  /** Looks at a rival or an animal: its frame, whoever is chosen still chosen. */
  const mirar = (id: number): void => {
    mando.construir(undefined);
    hud.abre({ tipo: "mira", id });
    retrato?.saluda();
  };
  const elige = (us: readonly UnidadGuerra[]): void => {
    elegidas.clear();
    for (const u of us) elegidas.add(u.id);
    hud.abre(us.length ? { tipo: "tropa" } : undefined);
  };
  /** Of one's own who grow, that one; none said (or gone), the first: the hero. */
  const crece = (id?: number): UnidadGuerra | undefined => {
    const us = partida.crecientes(mio);
    return us.find((u) => u.id === id) ?? us[0];
  };
  const nombreDe = (u: UnidadGuerra | undefined): string => (u ? quienCrece(bandos[0]!.heroe, mio, u).nombre : "Tu héroe");
  const mando: MandoGuerra = {
    partida,
    mio,
    colores,
    ...(bandos[0]!.heroe ? { heroe: bandos[0]!.heroe } : {}),
    heroes: bandos.map((b) => b.heroe),
    retrata(sitio, q, animo) {
      if (!sitio || !q || q.tipo === "foto") return void (retratado = undefined);
      retratado = { sitio, animo: animo ?? "paz" };
      if (retrato) {
        if (retrato.canvas.parentElement !== sitio) sitio.append(retrato.canvas);
        retrato.muestra(JSON.stringify(q), () => caras!.bustoDe(q));
      } else trae ??= import("./retratos-guerra").then((m) => {
        if (vivo) (caras = m), (retrato = new m.RetratoGuerra());
      }, (err: unknown) => {
        // Without it, its picture stays; it is asked for again in a while, not at each redraw.
        console.warn("retratos:", err);
        setTimeout(() => (trae = undefined), 6000);
      });
    },
    elegidas: () => suyas().filter((u) => elegidas.has(u.id)),
    construir(tipo) {
      obra = tipo;
      apunta = undefined;
      vista.apunta(undefined);
      if (!tipo) return hud.pista("");
      hud.hoja = undefined;
      // By a key place already in view, the camera stays there.
      const aqui = partida.libres(mio, tipo).some((i) => i >= PRIMER_SOLAR_PUNTO && Math.hypot(partida.solar(mio, i).x - mira.x, partida.solar(mio, i).z - mira.z) < 70);
      Object.assign(mira, { ...(aqui ? {} : { x: mio.x, z: mio.z }), alto: Math.max(mira.alto, 130) });
      const n = obreros().length;
      hud.pista(`${edificioDe(tipo, mio.tierra)!.nombre}: toca un solar amarillo. ${n ? (n === 1 ? "Lo levanta quien has elegido" : `Lo levantan tus ${n} elegidos`) : "Lo empieza el más cercano"}`, true);
    },
    reclutar(n: Nivel, jefe?: number) {
      const r = partida.reclutar(mio, n, undefined, jefe);
      if (!r.ok) hud.aviso(porque(r.motivo, partida, mio), "mal");
    },
    ponRol: (ids, rol) => partida.ponRol(mio, ids, rol),
    rotar: (ids, si) => partida.rotar(mio, ids, si),
    veA(id) {
      const u = partida.blanco(id)?.u;
      if (!u) return;
      mando.irA(u.x, u.z);
      if (enCampo(u)) elige([u]);
      else if (u.trabaja !== undefined) hud.abre({ tipo: "edificio", id: u.trabaja });
      else hud.aviso(u.descansa > 0 ? `${nombreDe(u)} descansa en casa: vuelve en ${Math.ceil(u.descansa)} s` : `${nombreDe(u)} se está formando`);
    },
    mejorar() {
      const r = partida.mejorar(mio);
      if (!r.ok) hud.aviso(porque(r.motivo, partida, mio), "mal");
    },
    investigar(id) {
      const r = partida.investigar(mio, id);
      if (!r.ok) hud.aviso(porque(r.motivo, partida, mio, 0, investigacion(id)?.requiere), "mal");
    },
    ampliar(id) {
      const r = partida.ampliar(mio, id);
      if (!r.ok) hud.aviso(porque(r.motivo, partida, mio), "mal");
    },
    endurecer(id) {
      const r = partida.endurecer(mio, id);
      if (!r.ok) hud.aviso(porque(r.motivo, partida, mio), "mal");
    },
    entrar(id) {
      const r = partida.entra(mio, id);
      if (!r.ok) hud.aviso({ edificio: "Aquí no se trabaja", automatico: "Ya funciona solo", lleno: "Sus puestos ya están tomados", nadie: "No hay nadie de servicio y sin tarea: une a un residente, o elige a alguien y toca el edificio" }[r.motivo], "mal");
    },
    sacar(id) {
      if (!partida.sacar(mio, id)) hud.aviso("No cabe fuera: la población está al tope", "mal");
    },
    contratar(id) {
      const r = partida.contratar(mio, id);
      if (!r.ok) hud.aviso({ edificio: "Aquí no se trabaja", automatico: "Ya funciona solo", lleno: "Sus puestos ya están tomados", dinero: "No hay dinero para su primera hora: lo dejan las visitas", terminal: "Sin Terminal de Vuelo no llega nadie de fuera: vuelve a levantarla" }[r.motivo], "mal");
    },
    despedirExterno(id) {
      partida.despedirExterno(mio, id);
    },
    trampa(cual, si) {
      partida.trampa(mio, cual, si);
      hud.aviso(`Trampa ${si ? "activada" : "quitada"}: ${{ vision: "ver todo el mapa", recursos: "recursos sin límite", prisa: "todo ultrarrápido", invencible: "tu gente y tus edificios, invencibles" }[cual]}`, si ? "bien" : "");
    },
    tropa() {
      mando.construir(undefined);
      // Whoever is on the way to train, or teaching, or at work on a building, goes on; the catastrophe stays in its base.
      const libres = suyas().filter((u) => partida.disponible(u) && !u.forma && u.orden.tipo !== "formarse" && u.orden.tipo !== "ensenar" && !vivencia(u)?.cola.length);
      const ociosas = libres.filter((u) => u.orden.tipo !== "obrar");
      // (All of them at work: those, then.)
      const us = ociosas.length ? ociosas : libres;
      if (!us.length) return hud.aviso("Aún no tienes tropa: los residentes salen del Edificio maestro", "mal");
      elige(us);
    },
    alHeroe(id) {
      const u = crece(id);
      if (!u) return;
      mando.construir(undefined);
      const { dentro: en } = vivencia(u)!;
      const dentro = en && partida.edificios.find((e) => e.id === en.edificio);
      const conNevaeh = en?.edificio === partida.nevaeh.id;
      mando.irA((dentro ?? u).x, (dentro ?? u).z);
      if (enCampo(u)) return elige([u]);
      elegidas.clear();
      hud.abre(dentro ? { tipo: "formaciones", id: dentro.id } : conNevaeh ? { tipo: "nevaeh" } : undefined);
      if (!dentro && !conNevaeh) hud.aviso(`${nombreDe(u)} descansa en casa: vuelve en ${Math.ceil(u.descansa)} s`);
    },
    formar(id, quienes) {
      const us = quienes.map((q) => partida.blanco(q)?.u).filter((u): u is UnidadGuerra => u?.bando === mio.id);
      const van = us.length > 1 ? vanJuntos(partida, mio, us, id).van : us;
      const pide = (u: UnidadGuerra) => {
        const s = partida.siguienteFormacion(mio, id, u);
        return s && partida.formar(mio, id, s.actividad.id, u).ok ? s.actividad.id : undefined;
      };
      const [que, ...mas] = van.map(pide).filter((x) => x !== undefined);
      if (que === undefined) return;
      const { nombre } = actividadDe(que, mio.tierra)!;
      if (us.length > 1) return hud.aviso(mas.length ? `Van ${mas.length + 1} a formarse` : `Va 1 a formarse: ${nombre}`);
      hud.aviso(partida.pendientes(us[0]!).length > 1 ? `${nombreDe(us[0])}, en cola: ${nombre}` : `${nombreDe(us[0])} va a formarse: ${nombre}`);
    },
    dejarFormarse(id) {
      const u = partida.blanco(id)?.u;
      if (u?.bando === mio.id) partida.dejaFormarse(mio, u);
    },
    llamar(id) {
      const u = partida.llama(mio, id);
      hud.aviso(u ? `Va ${nombreDe(u)}` : "Ahora no hay nadie libre: elige tú a quién mandar", u ? "" : "mal");
    },
    soltar: () => elegidas.clear(),
    soloNivel: (n) => elige(mando.elegidas().filter((u) => claseDe(u) === n)),
    aCasa() {
      const us = mando.elegidas();
      if (!us.length) return;
      partida.aCasa(mio, us.map((u) => u.id));
      hud.aviso(us.length === 1 ? "Vuelve a tu base; si no la llamas, seguirá con su jornada" : `${us.length} vuelven a tu base; si no los llamas, seguirán con su jornada`);
    },
    forma() {
      const u = mando.elegidas().find((x) => x.forma);
      if (u && !partida.cambiarForma(mio, u.id)) hud.aviso(`Podrá cambiar de forma en ${Math.ceil(u.recarga ?? 0)} s`);
    },
    hechizo(id) {
      const [u] = mando.elegidas();
      const h = hechizo(id);
      if (!u || !h) return;
      mando.construir(undefined);
      // What stops it now is said at once; where it lands, by the next tap.
      const r = partida.puedeLanzar(mio, u.id, id);
      if (!r.ok && r.motivo !== "lejos") return hud.aviso(`${h.nombre}: ${porque(r.motivo, partida, mio).toLowerCase()}`, "mal");
      if (h.donde === "propio") {
        partida.lanzar(mio, u.id, id);
        return hud.aviso(`${h.icono} ${h.nombre}: ${h.da}`, "bien");
      }
      apunta = { u: u.id, id };
      vista.apunta({ de: u.id, alcanceM: h.alcanceM!, radioM: h.radioM });
      hud.pista(`${h.icono} ${h.nombre}: toca dónde lanzarlo. ${h.da}`, true);
    },
    irA(x, z) {
      mira.x = x;
      mira.z = z;
    },
    velocidad: () => velocidad,
    cambiaVelocidad: () => void (velocidad = velocidad === 1 ? 2 : velocidad === 2 ? 3 : 1),
    otra: () => void (cierra(), empezarGuerra(bandos, volver, opciones)),
    salir: () => void (cierra(), volver()),
    mirada: () => ({ x: mira.x, z: mira.z, r: mira.alto * 0.45 }),
  };
  const hud = new GuerraHud(document.body, mando);

  // ── The finger on the field: a tap chooses or sends, a drag draws a box round one's people, two zoom ──
  const rayo = new THREE.Raycaster();
  const suelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const punto = (cx: number, cy: number): THREE.Vector3 | undefined => {
    rayo.setFromCamera(new THREE.Vector2((cx / innerWidth) * 2 - 1, 1 - (cy / innerHeight) * 2), camara);
    return rayo.ray.intersectPlane(suelo, new THREE.Vector3()) ?? undefined;
  };
  const toca = (cx: number, cy: number): void => {
    const q = punto(cx, cy);
    if (!q || acabada) return;
    if (obra) {
      const solar = vista.solares.map((i) => [i, partida.solar(mio, i)] as const).find(([, s]) => Math.hypot(s.x - q.x, s.z - q.z) < 10)?.[0];
      if (solar === undefined) return hud.pista("Toca uno de los solares amarillos", true);
      const r = partida.construir(mio, obra, solar, obreros());
      const burbuja = partida.burbuja({ bando: mio.id, ...partida.solar(mio, solar) });
      if (!r.ok) hud.aviso(porque(r.motivo, partida, mio), "mal");
      else if (burbuja) hud.aviso(burbuja === "aire" ? "Bajo el agua, tu edificio va dentro de una burbuja de aire" : "En la superficie, tu edificio flota dentro de su burbuja de agua", "bien");
      else if (santuarioGuerra(mio.santuario)?.flotaFueraM && !partida.agarra({ bando: mio.id, ...partida.solar(mio, solar) })) hud.aviso("Aquí no hay paredes ni techos a los que agarrarse: tu edificio flota", "bien");
      if (r.ok && partida.edificios.some((e) => e.bando === mio.id && e.solar === solar && e.espera)) hud.aviso("Nadie está libre: empezará el primero que pueda");
      mando.construir(undefined);
      if (obreros().length) hud.abre({ tipo: "tropa" });
      return;
    }
    if (apunta) {
      const { u: de, id } = apunta;
      const u = partida.blanco(de)?.u;
      const h = hechizo(id)!;
      mando.construir(undefined);
      if (!u) return;
      // Beyond its reach: as far that way as it gets.
      const d = Math.hypot(q.x - u.x, q.z - u.z);
      const k = Math.min(1, (h.alcanceM! - 0.01) / (d || 1));
      const r = partida.lanzar(mio, de, id, { x: u.x + (q.x - u.x) * k, z: u.z + (q.z - u.z) * k });
      if (!r.ok) hud.aviso(`${h.nombre}: ${porque(r.motivo, partida, mio).toLowerCase()}`, "mal");
      return;
    }
    const t = vista.bajo(q.x, q.z);
    if (!t && vista.nevaehBajo(q.x, q.z)) {
      elegidas.clear();
      return hud.abre({ tipo: "nevaeh" });
    }
    const mias = mando.elegidas().filter((u) => partida.disponible(u));
    // A building's people go nowhere with the troop: they are at their hours.
    if (!mias.length && mando.elegidas().length && !(t && t.bando === mio.id)) return hud.aviso("Trabaja en un edificio: para llevarlo, usa «Sale uno» en su ficha");
    if (t && t.bando !== mio.id && mias.length) {
      partida.mandar(mio, mias.map((u) => u.id), { id: t.id });
      hud.abre({ tipo: "tropa" });
      // (to an ally, beside them)
      return vista.senala(t.x, t.z, !partida.aliados(t.bando, mio.id));
    }
    if (t && "nivel" in t && t.bando === mio.id) return elige([t]);
    if (t && "nivel" in t) return mirar(t.id);
    // One of its own with work to do, and people chosen: they go to build it or to mend it.
    const suyo = t && "tipo" in t && t.bando === mio.id ? partida.blanco(t.id)?.e : undefined;
    if (t && suyo && partida.pideManos(suyo) && mias.length) {
      partida.mandar(mio, mias.map((u) => u.id), { id: t.id });
      const van = partida.obreros(suyo).length;
      hud.aviso(van ? `${van === 1 ? "Va 1" : `Van ${van}`} a ${suyo.obra < 1 ? "construir" : "reparar"}` : mias.every((u) => partida.turno(u) === "libre") ? "En su tiempo libre no aceptan trabajo" : "No pueden trabajar ahí", van ? "" : "mal");
      return vista.senala(t.x, t.z, false);
    }
    // One of its own that produces, with posts free: whoever of those chosen can goes in to work.
    const entran = t && suyo && !partida.pideManos(suyo) ? partida.trabajar(mio, mias.map((u) => u.id), t.id) : [];
    if (t && entran.length) {
      hud.aviso(!conPuestos(suyo!.tipo) ? "Entra a atenderlo" : entran.length > 1 ? `${entran.length} entran a trabajar: producirá más` : "Entra a trabajar: producirá más");
      elige(mias.filter((u) => !entran.includes(u)));
      return vista.senala(t.x, t.z, false);
    }
    if (t && "tipo" in t && !(mias.length && t.bando === mio.id && t.obra < 1)) {
      elegidas.clear();
      return hud.abre({ tipo: "edificio", id: t.id });
    }
    const animal = vista.animalBajo(q.x, q.z);
    if (animal && mias.length) {
      partida.mandar(mio, mias.map((u) => u.id), { id: animal.id });
      hud.abre({ tipo: "tropa" });
      return vista.senala(animal.x, animal.z, true);
    }
    if (animal) return mirar(animal.id);
    if (mias.length) {
      partida.mandar(mio, mias.map((u) => u.id), { x: q.x, z: q.z });
      if (hud.hoja?.tipo === "mira") hud.abre({ tipo: "tropa" });
      vista.senala(q.x, q.z, false);
      if (mias.some((u) => u.forma) && Math.hypot(q.x - mio.x, q.z - mio.z) > BASE_CATASTROFE.radioM) hud.aviso(`${santuarioGuerra(mio.santuario)!.catastrofe.nombre} no sale de tu base principal: espera en su borde (en catástrofe alcanza más lejos)`);
    } else if (hud.hoja) hud.abre(undefined);
    else {
      const c = partida.terreno.puntos.find((k) => Math.hypot(k.x - q.x, k.z - q.z) < COMANDANTE.radioM && partida.niebla.conoce(mio.id, k.x, k.z));
      const trae = c && partida.traeEn(c.x, c.z);
      if (c && trae) hud.aviso(`${comandanteDe(partida.santuarioClave(c.x, c.z)).nombre}: punto clave. Con un edificio tuyo a su lado te trae ${trae.agua} de agua${trae.energia ? ` y ${trae.energia * PARTIDA.ritmo} de energía` : ""} por minuto`);
    }
  };
  const recuadro = document.createElement("div");
  recuadro.className = "gu-recuadro";
  recuadro.hidden = true;
  document.body.appendChild(recuadro);
  const dedos = new Map<number, { x: number; y: number; x0: number; y0: number; /** Its long press, waiting. */ espera?: number; /** It has already looked at someone. */ miro?: boolean }>();
  /** The finger that rests on a rival or an animal: their frame, without sending anyone. */
  const mantiene = (id: number): void => {
    const d = dedos.get(id);
    if (!d || varios || obra || apunta || acabada || Math.hypot(d.x - d.x0, d.y - d.y0) >= 10) return;
    const q = punto(d.x, d.y);
    const t = q && vista.bajo(q.x, q.z);
    const quien = t && "nivel" in t && t.bando !== mio.id ? t.id : q && !t ? vista.animalBajo(q.x, q.z)?.id : undefined;
    if (quien === undefined) return;
    d.miro = true;
    mirar(quien);
  };
  let pellizco = 0;
  let varios = false;
  const abierto = () => {
    const [a, b] = [...dedos.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const lienzo = renderer.domElement;
  const alza = (e: PointerEvent, cancela: boolean): void => {
    const d = dedos.get(e.pointerId);
    dedos.delete(e.pointerId);
    clearTimeout(d?.espera);
    recuadro.hidden = true;
    if (!d || d.miro || cancela || varios) return void (varios = dedos.size > 0);
    if (Math.hypot(d.x - d.x0, d.y - d.y0) < 10) return toca(d.x, d.y);
    if (obra || acabada) return;
    const [x0, x1] = [Math.min(d.x, d.x0), Math.max(d.x, d.x0)];
    const [y0, y1] = [Math.min(d.y, d.y0), Math.max(d.y, d.y0)];
    const v = new THREE.Vector3();
    const dentro = suyas().filter((u) => {
      if (!partida.disponible(u)) return false;
      v.set(u.x, 1.5, u.z).project(camara);
      const x = ((v.x + 1) / 2) * innerWidth;
      const y = ((1 - v.y) / 2) * innerHeight;
      return x >= x0 && x <= x1 && y >= y0 && y <= y1;
    });
    if (dentro.length) elige(dentro);
  };
  lienzo.addEventListener("pointerdown", (e) => {
    lienzo.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, espera: window.setTimeout(mantiene, MANTIENE_MS, e.pointerId) });
    if (dedos.size === 2) (varios = true), (pellizco = abierto()), (recuadro.hidden = true);
  });
  lienzo.addEventListener("pointermove", (e) => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    d.x = e.clientX;
    d.y = e.clientY;
    if (varios) {
      const a = abierto();
      if (a && pellizco) mira.alto = Math.min(CAMARA.max, Math.max(cerca, (mira.alto * pellizco) / a));
      pellizco = a;
    } else if (!obra && !d.miro && Math.hypot(d.x - d.x0, d.y - d.y0) >= 10) {
      recuadro.hidden = false;
      Object.assign(recuadro.style, { left: `${Math.min(d.x, d.x0)}px`, top: `${Math.min(d.y, d.y0)}px`, width: `${Math.abs(d.x - d.x0)}px`, height: `${Math.abs(d.y - d.y0)}px` });
    }
  });
  lienzo.addEventListener("pointerup", (e) => alza(e, false));
  lienzo.addEventListener("pointercancel", (e) => alza(e, true));
  const rueda = (e: WheelEvent): void => void (mira.alto = Math.min(CAMARA.max, Math.max(cerca, mira.alto * (1 + e.deltaY * 0.001))));
  lienzo.addEventListener("wheel", rueda, { passive: true });
  // On a keyboard: the arrows or WASD move the camera, + and − zoom, Escape lets go.
  const teclas = new Set<string>();
  const tecla = (e: KeyboardEvent): void => {
    if (e.type === "keyup") return void teclas.delete(e.code);
    teclas.add(e.code);
    if (e.code === "Escape") mando.construir(undefined), elige([]);
  };
  addEventListener("keydown", tecla);
  addEventListener("keyup", tecla);
  const eje = (mas: readonly string[], menos: readonly string[]) => Number(mas.some((k) => teclas.has(k))) - Number(menos.some((k) => teclas.has(k)));

  // ── What happens, told ──
  const cuenta = (ss: readonly Suceso[]): void => {
    const de = (id: number) => partida.unidades.find((u) => u.id === id);
    const suben = new Map<string, { us: UnidadGuerra[]; s: Suceso & { tipo: "sube" } }>();
    for (const s of ss) {
      if (s.tipo === "fuera") {
        caido = partida.bandos[s.bando]!;
        hud.aviso(`${caido.nombre} pierde su ${edificioDe(s.por, caido.tierra)!.nombre.toLowerCase()} y queda fuera`, partida.aliados(s.bando, mio.id) ? "mal" : "bien");
      }
      if (s.tipo === "fusion") {
        hud.aviso(s.bando === mio.id ? "Tu Centro de convivencia es el nuevo maestro: la humanidad y las demás formas de vida ya son una sola raza" : `El Centro de convivencia de ${partida.bandos[s.bando]!.nombre} es su nuevo maestro: ahora es su núcleo`, partida.aliados(s.bando, mio.id) ? "bien" : "", s.bando === mio.id ? s : undefined);
        continue;
      }
      const aliado = s.bando !== mio.id && partida.aliados(s.bando, mio.id) ? partida.bandos[s.bando] : undefined;
      if (aliado && s.tipo === "ataque" && Math.hypot(s.x - aliado.x, s.z - aliado.z) < PARTIDA.casaM + 20) hud.aviso(`${aliado.nombre}, de tu grupo, tiene visita`, "mal", s);
      if (s.bando !== mio.id) continue;
      if (s.tipo === "ataque") {
        if (Math.hypot(s.x - mio.x, s.z - mio.z) < PARTIDA.casaM + 20) hud.aviso("Tienes visita", "mal", s);
        else if (partida.edificios.some((e) => e.bando === mio.id && Math.hypot(s.x - e.x, s.z - e.z) < COMANDANTE.claroM)) hud.aviso("Visita en tu punto clave", "mal", s);
      }
      else if (s.tipo === "nace") hud.aviso(`Nevaeh crea en tus tierras: ${especie(s.especie).replace(/^L/, "l")}. Va de camino a su puesto`, "", s);
      else if (s.tipo === "pack") hud.aviso(`${s.cuantos} criaturas dejan su hábitat para atacarte junto a tu titán`, "mal", s);
      else if (s.tipo === "titan") hud.aviso({ llega: `¡${especie(s.especie)} viene a retar a tu santuario!`, vencido: `${especie(s.especie)}, vencido: se va a descansar`, seVa: `${especie(s.especie)} se queda sin energía y se va a descansar` }[s.fase], s.fase === "llega" ? "mal" : "bien", s);
      else if (s.tipo === "hecho") hud.aviso(`${edificioDe(s.edificio, mio.tierra)!.nombre}: en pie. Mete a alguien dentro para que funcione`, "bien");
      else if (s.tipo === "absorbido") hud.aviso(`Un agujero negro se lleva: ${edificioDe(s.edificio, mio.tierra)!.nombre}`, "mal", s);
      else if (s.tipo === "nevaeh") hud.aviso(s.esta ? `Has encontrado a Nevaeh: enseña a cualquiera, hasta el nivel ${TOPE}` : "Nevaeh se ha ido a otro escondite", s.esta ? "bien" : "", s.esta ? s : undefined);
      else if (s.tipo === "mejora") hud.aviso(`Tu santuario ya es de grado ${s.n}`, "bien");
      else if (s.tipo === "investigada") hud.aviso(`Investigación terminada: ${investigacion(s.id)!.nombre}`, "bien");
      else if (s.tipo === "cuadrilla") hud.aviso(`Nadie libre: una cuadrilla de fuera levanta tu ${edificioDe(s.edificio, mio.tierra)!.nombre}`, "", s);
      else if (s.tipo === "externos-se-van") hud.aviso(`Sin dinero, ${s.cuantos === 1 ? "se va quien trabajaba" : `se van ${s.cuantos} que trabajaban`} en: ${edificioDe(s.edificio, mio.tierra)!.nombre}`, "mal", s);
      else if (s.tipo === "vencido" && s.primera && (quimera(s.especie) || abominacion(s.especie)))
        hud.aviso(`${especie(s.especie)}, vencida: ya cuenta para llamar a ${quimera(s.especie) ? "las insignias" : "los guardianes"}`, "bien", s);
      else if (s.tipo === "vencido" && s.primera) hud.aviso(`Primer duelo ganado: ${especie(s.especie).toLowerCase()} (${mio.vencidos.length === 1 ? "1 especie" : `${mio.vencidos.length} especies`})`, "bien", s);
      else if (s.tipo === "formada") {
        const u = de(s.id);
        // (of those of a trade, the building's sheet tells it)
        if (u && conNombre(u)) hud.aviso(`${nombreDe(u)} · ${actividadDe(s.actividad, mio.tierra)!.nombre}: +${String(s.da).replace(".", ",")} de experiencia`, "bien", s);
      }
      else if (s.tipo === "sin-instructor") {
        const u = de(s.id);
        if (u) hud.aviso(`${conNombre(u) ? nombreDe(u) : "Uno de los tuyos"} se queda sin instructor: recuperas lo pagado`, "mal", s);
      }
      else if (s.tipo === "sube") {
        const u = de(s.id);
        if (!u) continue;
        if (!conNombre(u)) {
          // Those of a trade who grow at once, in one line.
          const k = `${claveAlumno(u)}-${s.nivel}`;
          suben.set(k, { us: [...(suben.get(k)?.us ?? []), u], s });
          continue;
        }
        const nuevo = hechizo(especialesDe(mio.santuario, u.heroe ? "heroe" : claseDe(u), u.jefe ?? 0, s.nivel).filter((id) => !especialesDe(mio.santuario, u.heroe ? "heroe" : claseDe(u), u.jefe ?? 0, (s.nivel - 1) as Nivel).includes(id))[0] ?? "");
        const libera = u.secundario && s.nivel === HEROE.secundario.libera ? `, y ya puede tomar su ${FORMA_LIBERADA.nombre.toLowerCase()}` : "";
        hud.aviso(`${nombreDe(u)} sube al nivel ${s.nivel}${nuevo ? ` y aprende: ${nuevo.nombre}` : ""}${libera}`, "bien", s);
      }
      else if (s.tipo === "ampliado") hud.aviso(`${edificioDe(s.edificio, mio.tierra)!.nombre}: ampliado`, "bien", s);
      else if (s.tipo === "endurecido") hud.aviso(`${edificioDe(s.edificio, mio.tierra)!.nombre}: más duro`, "bien", s);
      else if (s.tipo === "desbloquea") hud.aviso(`Con ${MARCAS[s.marca]!.saber} de conocimiento se desbloquea: ${desbloquea(MARCAS[s.marca]!, mio.tierra)}`, "bien");
      else if (s.tipo === "liberado" && s.especie) hud.aviso(`Se libera ${especie(s.especie).replace(/^El /, "el ").replace(/^La /, "la ")}: recupera su energía y golpea el doble`, "mal", s);
      else if (s.tipo === "liberado") hud.aviso(`Se libera ${quien(mio, 5, partida.unidades.find((u) => u.id === s.id)?.jefe)}`, "bien", s);
      else if (s.tipo === "llega" && s.nivel >= 3) hud.aviso(`Se une ${quien(mio, s.nivel, s.jefe)}`, "bien", s);
    }
    for (const { us, s } of suben.values()) hud.aviso(subenJuntos(us, s.nivel), "bien", s);
  };
  const quien = (b: BandoGuerra, n: Nivel, jefe = 0): string => {
    const s = santuarioGuerra(b.santuario)!;
    return (n === 3 ? s.insignias[jefe]!.nombre : n === 4 ? guardianesDe(s)[jefe]!.nombre : (s.jefes?.[jefe]?.nombre ?? "")).replace(/^El /, "el ").replace(/^La /, "la ");
  };

  /** Stopped while its sheet (or the help) is open: whatever closes it goes on. */
  const parada = (): boolean => hud.hoja?.tipo === "pausa" || hud.hoja?.tipo === "ayuda";
  let antes = performance.now();
  let vivo = true;
  const cuadro = (ahora: number): void => {
    if (!vivo) return;
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.1, (ahora - antes) / 1000);
    antes = ahora;
    const quieta = parada();
    if (!quieta && !acabada) {
      partida.avanza(dt * velocidad);
      for (const r of rivales) r.piensa();
    }
    // What one sees changes where one may build.
    vista.solares = obra ? partida.libres(mio, obra) : [];
    const ss = partida.sucesos.splice(0);
    vista.sucede(ss);
    cuenta(ss);
    if (!mirando && mio.fuera && partida.sigue(mio)) {
      mirando = true;
      mando.construir(undefined);
      elige([]);
      hud.mira();
      hud.aviso("Tu santuario queda fuera, pero tu grupo sigue: mira cómo acaba, o deja la guerra en la pausa", "mal");
    }
    if (!acabada && (!partida.sigue(mio) || partida.ganador !== undefined)) {
      acabada = true;
      partida.niebla.despeja(mio.id);
      elegidas.clear();
      if (caido) Object.assign(mira, { x: caido.x, z: caido.z, alto: 90 });
      setTimeout(() => vivo && hud.acaba(partida.sigue(mio)), TRAGA_S * 1000 + 400);
    }
    const z = hud.zoom || eje(["Equal", "NumpadAdd"], ["Minus", "NumpadSubtract"]);
    mira.alto = Math.min(CAMARA.max, Math.max(cerca, mira.alto * CAMARA.zoomS ** (-z * dt * 2)));
    mira.x += (hud.palanca.x || eje(["ArrowRight", "KeyD"], ["ArrowLeft", "KeyA"])) * mira.alto * CAMARA.paso * dt;
    mira.z += (hud.palanca.y || eje(["ArrowDown", "KeyS"], ["ArrowUp", "KeyW"])) * mira.alto * CAMARA.paso * dt;
    const d = Math.hypot(mira.x, mira.z);
    if (d > partida.radio) (mira.x *= partida.radio / d), (mira.z *= partida.radio / d);
    camara.position.set(mira.x, mira.alto, mira.z + mira.alto * CAMARA.fuga);
    camara.lookAt(mira.x, 0, mira.z);
    vista.frame(quieta ? 0 : dt, elegidas, hud.hoja?.tipo === "edificio" || hud.hoja?.tipo === "mejoras" ? hud.hoja.id : undefined, camara, hud.hoja?.tipo === "mira" ? hud.hoja.id : undefined);
    renderer.render(vista.escena, camara);
    const antesR = nitidez.pixelRatio;
    nitidez.frame(ahora);
    if (nitidez.pixelRatio !== antesR) tamano();
    hud.frame(ahora);
    if (retratado?.sitio.isConnected) retrato?.frame(ahora, retratado.animo);
  };
  const cierra = (): void => {
    if (!vivo) return;
    vivo = false;
    removeEventListener("popstate", cierra);
    removeEventListener("resize", tamano);
    removeEventListener("keydown", tecla);
    removeEventListener("keyup", tecla);
    hud.cierra();
    retrato?.dispose();
    recuadro.remove();
    lienzo.remove();
    vista.dispose();
    vista.escena.traverse((o) => (o as THREE.InstancedMesh).isInstancedMesh && (o as THREE.InstancedMesh).dispose());
    renderer.dispose();
  };
  // The phone's «back»: the cover's own pages answer it; the war only leaves.
  addEventListener("popstate", cierra);
  hud.abre({ tipo: "ayuda" });
  const aliados = partida.bandos.filter((b) => b !== mio && partida.aliados(b.id, mio.id)).map((b) => b.nombre);
  if (aliados.length) hud.aviso(`Contigo: ${aliados.join(", ")}`, "bien");
  requestAnimationFrame(cuadro);
  if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) Object.assign(window as unknown as Record<string, unknown>, { codeshipGuerra: { partida, mio, vista, renderer, mira, camara, hud, mando, elige, mirar, retrato: () => retrato } });
}
