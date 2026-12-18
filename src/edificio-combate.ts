import * as THREE from "three";
import { personFigure, type CubeFigure, type PoseAngles } from "./adapters/three/interior/figure";
import { GuideBeacon } from "./adapters/three/guide-beacon";
import { APOTEMA, ARENA, DELANTAL, ESCALERA, ISLA, LONA_Y, MESAS, MESAS_JUECES, PUERTA_MEDIA, SALA, arena, enIsla, octa, restaurante, GRADAS, alturaGradas } from "./adapters/three/edificio-combate-art";
import { Paseo, type AlAlcance, type EscenaPropia, type Mando, type Sitio, type Terreno } from "./escena-propia";
import { PosturaView } from "./ui/postura-view";
import { cuerpo, encaje, mezcla, moverPunto, P, PUNTOS, type Eje, type Postura, type Punto } from "@modules/combate/domain/postura";
import { INICIO_ASALTO, juzgar, tarjeta, terminado, type EstadoAsalto } from "@modules/combate/domain/ronda";
import { POSTURAS } from "@modules/combate/data/posturas";
import { ASALTO_2, DESPERTAR, DESPERTAR_POSTURAS, GESTOS_RIVAL, RIVAL, SALUDO_KUSHAL } from "@modules/combate/data/ring";
import { STAFF } from "@modules/sanctuary-one/data/site";

/**
 * EL EDIFICIO DEL RING (Berón 2026-12-17), two compartments with a door between them (only one drawn at a time): the
 * arena with the Octagon and the restaurant with its kitchen in the middle (adapters/three/edificio-combate-art.ts).
 *
 * The fight (docs/design/ring-combate.md): with `historia` (she arrives from the Sun's star lake) the wake-up plays at
 * once: the dream fades, she is in a rear naked choke on the canvas, escapes, strikes back, the bell; then round 2 is her
 * first mission as a human, the posture challenge (fase 1: the rival waits for her). Won, she leaves the cage and goes
 * down to greet Kushal. From the Mapa (no story), the cage has its luminous point and the orange button opens round 2.
 */
type Compartimento = "arena" | "restaurante";
type Modo = "libre" | "despertar" | "asalto" | "veredicto" | "salida";

export interface EdificioOpciones {
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly root: HTMLElement;
  say(text: string, s?: number): void;
  readonly historia: boolean;
  /** Free missions (the start screen's switch): the ring's mission is open from the Mapa too, as it always is here. */
  readonly libres: boolean;
  /** The story goes on after the greeting (to sanctuary 1). */
  siguiente?(): void;
  /** Inside the Casa Santuario (Berón 2026-12-18: «el edificio es el mismo que el ring… el ring irá bajo suelo»): the
   * arena is its basement, drawn in the casa's scene with its walk; the east door is the lift up to the lobby, and the
   * restaurant is the casa's first floor (this building's own restaurant is not drawn). */
  readonly casa?: { readonly scene: THREE.Scene; readonly paseo: Paseo; readonly tercera: { readonly g: THREE.Group; readonly f: CubeFigure }; subir(): void };
}

/** A posture as the figure's joint angles (its own arrays). */
const ang = (p: Postura): PoseAngles => ({ ...p, shoulderX: [...p.shoulderX], shoulderZ: [...p.shoulderZ], elbow: [...p.elbow], hip: [...p.hip], knee: [...p.knee], hipZ: [...p.hipZ] });

const ghostMat = new THREE.MeshBasicMaterial({ color: 0x8fe6ff, transparent: true, opacity: 0.38, depthWrite: false, depthTest: false });
/** A see-through copy of a figure: the silhouette. */
function silueta(f: CubeFigure): void {
  f.root.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.material = ghostMat;
      o.renderOrder = 4;
    }
  });
}

/** Her place in the cage and the rival's (she faces +Z, toward the rival). */
const ELLA = new THREE.Vector3(0, LONA_Y, -1.05);
const ELLA_RIVAL = new THREE.Vector3(0, LONA_Y, 1.05);

export type Edificio = EscenaPropia & { readonly prueba: unknown; entrarArena(en?: { x: number; z: number; yaw: number }): void; quitar(): void };
export function crearEdificio(o: EdificioOpciones): Edificio {
  const scene = o.casa?.scene ?? new THREE.Scene();
  if (!o.casa) scene.background = new THREE.Color(0x050507);
  const camera = o.camera;
  const comps: Partial<Record<Compartimento, THREE.Group>> = {};
  let actual: Compartimento = "arena";
  const hojas: Record<Compartimento, THREE.Group> = { arena: new THREE.Group(), restaurante: new THREE.Group() };
  /** Things that belong to one compartment (its people). */
  const gente: Record<Compartimento, THREE.Group> = { arena: new THREE.Group(), restaurante: new THREE.Group() };

  // --- Doors: a leaf in each compartment, hinged at one jamb ---
  {
    const madera = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.6 });
    for (const c of ["arena", "restaurante"] as const) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 1.56), madera);
      leaf.position.set(0, 1.1, 0.78);
      const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: 0xb08a4a, metalness: 0.9, roughness: 0.3 }));
      pomo.position.set(c === "arena" ? -0.06 : 0.06, 1.05, 1.4);
      hojas[c].add(leaf, pomo);
      if (c === "arena") hojas[c].position.set(ARENA.x1 - 0.1, 0, ARENA.puerta.z - 0.78);
      else hojas[c].position.set(SALA.x0 + 0.1, 0, SALA.puerta.z - 0.78);
    }
  }

  // --- People (each figure in its own group: the figure sets its root's height from its pose) ---
  const enGrupo = (f: CubeFigure): THREE.Group => {
    const g = new THREE.Group();
    g.add(f.root);
    return g;
  };
  const ella = personFigure("Doménica");
  ella.root.scale.setScalar(0.94);
  const ellaG = new THREE.Group();
  ellaG.add(ella.root);
  const rival = personFigure("Valeska");
  rival.dress({ hairStyle: "largo", hair: 0x1b120c, skin: 0xb07a52, eyes: 0x3a2a1e, beard: "ninguna", build: 0.3, top: 0x111111, pants: 0x7a1f1f, shoes: 0xb07a52, jaw: 0.75, feminine: true });
  const rivalG = new THREE.Group();
  rivalG.add(rival.root);
  const arbitro = personFigure("Árbitro");
  arbitro.dress({ hairStyle: "corto", hair: 0x2a1e14, skin: 0xd8a27c, eyes: 0x3a2a1e, beard: "ninguna", build: 0.2, top: 0x111111, pants: 0x222222, shoes: 0x111111, jaw: 0.85, feminine: false });
  const arbitroG = enGrupo(arbitro);
  arbitroG.position.set(2.6, LONA_Y, 0);
  arbitroG.rotation.y = -Math.PI / 2;
  const kushal = personFigure("Kushal");
  const kushalG = enGrupo(kushal);
  const KUSHAL = new THREE.Vector3(1.5, 0, ESCALERA.z0 - 1.4);
  kushalG.position.copy(KUSHAL);
  kushalG.rotation.y = Math.PI * 0.15;
  gente.arena.add(ellaG, rivalG, arbitroG, kushalG);
  // The fight's silhouette and its points of control.
  const fantasma = personFigure("Doménica");
  silueta(fantasma);
  fantasma.root.scale.setScalar(0.94);
  const fantasmaG = new THREE.Group();
  fantasmaG.add(fantasma.root);
  fantasmaG.visible = false;
  gente.arena.add(fantasmaG);
  const luces: Record<Punto, THREE.Mesh> = Object.fromEntries(
    PUNTOS.map((p) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0.95, depthTest: false }));
      m.renderOrder = 5;
      m.visible = false;
      m.userData.punto = p;
      gente.arena.add(m);
      return [p, m];
    }),
  ) as unknown as Record<Punto, THREE.Mesh>;
  // Kitchen staff and diners in the restaurant.
  const cocineros = ["Chef", "Cocinera"].map((n, i) => {
    const f = personFigure(n);
    f.dress({ hairStyle: "corto", hair: 0x2a1e14, skin: i ? 0xc68e62 : 0xe0b48c, eyes: 0x3a2a1e, beard: "ninguna", build: 0.1, top: 0xf5f5f5, pants: 0x222222, shoes: 0x111111, jaw: 0.8, feminine: i === 1 });
    const g = enGrupo(f);
    g.position.set(-0.8 + i * 1.6, 0, -0.65);
    // Working at the line: hands forward over the pans.
    f.poseAngles(ang(P({ torso: 0.2, shoulderX: [-0.9, -0.7], shoulderZ: [-0.1, 0.1], elbow: [-1.1, -1.3] })));
    gente.restaurante.add(g);
    return f;
  });
  const comensales: CubeFigure[] = [];
  for (const [i, [x, z]] of MESAS.slice(0, 8).entries()) {
    // Diners from the city (the sanctuary's people are at the fight, in the stands).
    const f = personFigure(`Comensal ${i + 1}`);
    const a = 0.4 + (i % 3) * ((2 * Math.PI) / 3);
    const g = enGrupo(f);
    g.position.set(x + Math.cos(a) * 0.85, 0, z + Math.sin(a) * 0.85);
    // Facing the table's centre.
    g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
    f.pose("sit");
    gente.restaurante.add(g);
    comensales.push(f);
  }

  // --- The audience: the sanctuary's own people in the front rows (Berón 2026-12-17: «el público del mma serán también
  // los humanos del sanctuary»); Kushal waits below. The rest of the stands, the instanced crowd (edificio-combate-art.ts).
  const publico: CubeFigure[] = [];
  const quienes = STAFF.filter((n) => n !== "Kushal");
  quienes.forEach((n, k) => {
    const side = k % 4;
    const fila = Math.floor(k / 4) % 2;
    let x = -6 + (Math.floor(k / 8) % 6) * 2.3 + (fila ? 1.1 : 0);
    // The east stand is split by the aisle to the restaurant door: nobody sits in it.
    if (side === 3 && Math.abs(x) < GRADAS.pasillo + 0.3) x = (x < 0 ? -1 : 1) * (GRADAS.pasillo + 0.6);
    const rot = (side * Math.PI) / 2;
    const d = GRADAS.desde + fila * GRADAS.fondo + GRADAS.fondo / 2;
    const f = personFigure(n);
    const g = enGrupo(f);
    const p = new THREE.Vector3(x, 0, -d).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot);
    g.position.set(p.x, (fila + 1) * GRADAS.sube, p.z);
    g.rotation.y = rot;
    f.pose("sit");
    gente.arena.add(g);
    publico.push(f);
  });

  // --- The cage's luminous point (its mission) ---
  const baliza = new GuideBeacon(0.5);
  gente.arena.add(baliza.root);

  // --- Floors ---
  const terrenoArena: Terreno = {
    suelo(x, z) {
      if (x < ARENA.x0 + 0.4 || z < ARENA.z0 + 0.4 || z > ARENA.z1 - 0.4) return undefined;
      // The door's gap on the east wall.
      if (x > ARENA.x1 - 0.4) return Math.abs(z - ARENA.puerta.z) < 0.7 && x < ARENA.x1 + 0.3 ? 0 : undefined;
      const d = octa(x, z);
      if (d < APOTEMA - 0.15) return LONA_Y;
      if (d < APOTEMA + 0.15) return Math.abs(x) < PUERTA_MEDIA - 0.1 && z < 0 && puertaAbierta ? LONA_Y : undefined;
      if (d < APOTEMA + DELANTAL) return LONA_Y;
      if (x > ESCALERA.x0 && x < ESCALERA.x1 && z > ESCALERA.z0 && z < ESCALERA.z1) return (LONA_Y / ESCALERA.peldanos) * Math.ceil(((z - ESCALERA.z0) / (ESCALERA.z1 - ESCALERA.z0)) * ESCALERA.peldanos - 1e-6);
      if (d < APOTEMA + DELANTAL + 0.25) return undefined;
      for (const m of MESAS_JUECES) if (Math.abs(x - m.x) < m.w / 2 + 0.1 && Math.abs(z - m.z) < m.d / 2 + 0.1) return undefined;
      // The stands: she can climb them row by row (0,45 m) or cross by the east aisle to the concourse and the door.
      const tier = alturaGradas(x, z);
      if (tier !== undefined) return tier;
      return 0;
    },
    techo: () => ARENA.alto,
  };
  const puertaAbierta = true;
  const terrenoSala: Terreno = {
    suelo(x, z) {
      if (z < SALA.z0 + 0.7 || z > SALA.z1 - 0.3 || x > SALA.x1 - 0.3) return undefined;
      if (x < SALA.x0 + 0.3) return Math.abs(z - SALA.puerta.z) < 0.7 && x > SALA.x0 - 0.4 ? 0 : undefined;
      // The counter is a band: outside it the floor, inside the kitchen (in by the staff gap on the +X end).
      if (enIsla(x, z, 0.15) && !enIsla(x, z, -ISLA.banda - 0.1)) return x > ISLA.hx - 1.2 && z > ISLA.hueco.z0 && z < ISLA.hueco.z1 ? 0 : undefined;
      if (Math.abs(x) < 2.0 && Math.abs(z) < 0.5) return undefined; // the cooking line
      for (const [mx, mz] of MESAS) if (Math.hypot(x - mx, z - mz) < 0.6) return undefined;
      return 0;
    },
    techo: () => SALA.alto,
  };
  // The kitchen's gap: open the counter band there (drawn as a gap: a hinged flap is ours to add).

  const tercera = o.casa?.tercera ?? { g: new THREE.Group(), f: personFigure("Doménica") };
  if (!o.casa) {
    tercera.f.root.scale.setScalar(0.94);
    tercera.g.add(tercera.f.root);
  }
  const paseo = o.casa?.paseo ?? new Paseo(camera, terrenoArena, tercera);

  function entrar(c: Compartimento, en?: { x: number; z: number; yaw: number }): void {
    for (const k of Object.keys(comps) as Compartimento[]) if (comps[k]) scene.remove(comps[k]!);
    if (!comps[c]) {
      comps[c] = c === "arena" ? arena() : restaurante();
      comps[c]!.add(hojas[c], gente[c]);
    }
    scene.add(comps[c]!);
    scene.add(tercera.g);
    actual = c;
    paseo.terreno = c === "arena" ? terrenoArena : terrenoSala;
    scene.fog = c === "arena" ? new THREE.FogExp2(0x0a0a10, 0.012) : null;
    scene.background = new THREE.Color(c === "arena" ? 0x050507 : 0xd9cfbf);
    if (en) paseo.poner(en.x, en.z, en.yaw);
  }

  // --- Doors: open, swap, come in by the other side ---
  let puerta: { t: number; a: Compartimento } | undefined;
  function cruzar(): void {
    if (puerta) return;
    puerta = { t: 0, a: actual };
  }
  function puertaFrame(dt: number): void {
    if (!puerta) return;
    puerta.t += dt;
    const k = Math.min(1, puerta.t / 0.7);
    hojas[puerta.a].rotation.y = (puerta.a === "arena" ? -1 : 1) * k * 1.4;
    if (k >= 1) {
      hojas[puerta.a].rotation.y = 0;
      const a = puerta.a;
      puerta = undefined;
      if (a === "arena") entrar("restaurante", { x: SALA.x0 + 1.2, z: SALA.puerta.z, yaw: -Math.PI / 2 });
      else entrar("arena", { x: ARENA.x1 - 1.2, z: ARENA.puerta.z, yaw: Math.PI / 2 });
      o.say(actual === "restaurante" ? "El restaurante: la cocina, en el centro, tras la barra" : "La arena", 3);
    }
  }

  // --- The fight ---
  let modo: Modo = "libre";
  let hecho = false;
  const view = new PosturaView(o.root, {
    elegir: (p) => (sel = p),
    flecha: (e, d) => (flecha = d ? { e, d } : undefined),
    listo: () => listo(),
    salir: () => {
      view.close();
      modo = "libre";
      colocarLibre();
      o.say("Has dejado el asalto: vuelve a la jaula cuando quieras", 4);
    },
  });
  let sel: Punto = "manoI";
  let flecha: { e: Eje; d: 1 | -1 } | undefined;
  let pose: Postura = POSTURAS.guardia.postura;
  let asalto: EstadoAsalto = INICIO_ASALTO;
  /** A move playing: her pose and the rival's toward these, for `t` s, then `luego`. */
  let jugada: { t: number; ella: Postura; rival: Postura; ellaX?: number; luego: () => void } | undefined;
  let rivalPose: Postura = GESTOS_RIVAL.guardia;

  function colocarPelea(): void {
    ellaG.position.copy(ELLA);
    ellaG.rotation.set(0, 0, 0);
    rivalG.position.copy(ELLA_RIVAL);
    rivalG.rotation.set(0, Math.PI, 0);
  }
  function colocarLibre(): void {
    fantasmaG.visible = false;
    for (const l of Object.values(luces)) l.visible = false;
    ellaG.visible = false;
    rivalG.position.set(2.2, LONA_Y, 2.6);
    rivalG.rotation.set(0, -2.4, 0);
    rival.pose("stand");
  }

  function abrirAsalto(): void {
    modo = "asalto";
    asalto = INICIO_ASALTO;
    pose = POSTURAS.guardia.postura;
    rivalPose = GESTOS_RIVAL.guardia;
    colocarPelea();
    ellaG.visible = true;
    rivalG.visible = true;
    tercera.g.visible = false;
    fantasmaG.position.copy(ELLA);
    fantasmaG.visible = true;
    for (const l of Object.values(luces)) l.visible = true;
    view.open();
    mostrarIntercambio();
  }

  function mostrarIntercambio(): void {
    const x = ASALTO_2[asalto.i]!;
    const t = POSTURAS[x.tecnica];
    fantasma.poseAngles(ang(t.postura));
    fantasma.update(1, 60);
    rivalPose = x.gesto === "abre" ? GESTOS_RIVAL.abre : GESTOS_RIVAL.guardia;
    view.cabecera(`<small>Asalto 2 · misión · ${asalto.i + 1} de ${ASALTO_2.length} · tú ${asalto.ella} – ${asalto.rival} ${RIVAL.nombre.split(" ")[0]}</small><p>${x.rival}</p><b>${t.nombre}</b><p>${t.como}</p>`);
  }

  function listo(): void {
    if (jugada) return;
    const x = ASALTO_2[asalto.i]!;
    const t = POSTURAS[x.tecnica];
    const e = encaje(pose, t.postura);
    view.bloquear(true);
    const gesto = GESTOS_RIVAL[x.gesto];
    if (e.ok) {
      // Her move lands or stops the rival's: the rival attacks into her block, or takes her strike.
      const ataque = t.tipo === "ataque";
      jugada = {
        t: 1.1,
        ella: t.postura,
        rival: ataque ? GESTOS_RIVAL.golpeada : gesto,
        luego: () => {
          asalto = juzgar(asalto, true);
          o.say(ataque ? `${t.nombre}: ¡conecta!` : `${t.nombre}: ¡bien parado!`, 2);
          siguiente();
        },
      };
    } else {
      jugada = {
        t: 1.1,
        ella: mezcla(pose, GESTOS_RIVAL.golpeada, 0.6),
        rival: x.gesto === "abre" ? GESTOS_RIVAL.guardia : gesto,
        luego: () => {
          asalto = juzgar(asalto, false);
          o.say(`No encaja: ${x.gesto === "abre" ? "Valeska se recupera" : "el golpe entra"}. Ajusta los puntos rojos y vuelve a intentarlo`, 4);
          rivalPose = x.gesto === "abre" ? GESTOS_RIVAL.abre : GESTOS_RIVAL.guardia;
          view.bloquear(false);
          mostrarIntercambio();
        },
      };
    }
  }

  function siguiente(): void {
    rivalPose = GESTOS_RIVAL.guardia;
    view.bloquear(false);
    if (!terminado(ASALTO_2, asalto)) return mostrarIntercambio();
    view.close();
    const c = tarjeta(asalto);
    fantasmaG.visible = false;
    for (const l of Object.values(luces)) l.visible = false;
    if (c.gana === "rival") {
      modo = "libre";
      o.say(`Fin del asalto: ${c.ella}-${c.rival} para Valeska. Vuelve a la jaula para repetirlo`, 7);
      colocarLibre();
      return;
    }
    modo = "veredicto";
    hecho = true;
    veredictoT = 0;
    o.say(`Asalto 2: ${c.ella}-${c.rival} para ti. En el descanso, la esquina de Valeska tira la toalla: ganas por abandono (TKO)`, 8);
    // The referee at her side raises her arm (the winner's announcement).
    arbitroG.position.set(-0.55, LONA_Y, ELLA.z);
    arbitroG.rotation.y = 0;
    arbitro.poseAngles(ang(P({ shoulderX: [-2.9, 0], shoulderZ: [-0.2, -0.08] })));
    document.body.classList.add("in-postura");
    ella.poseAngles(ang(GESTOS_RIVAL.celebra));
    rival.pose("stand");
  }
  let veredictoT = 0;

  // The wake-up (story): beats in order, its own camera, «Saltar».
  let beat = 0;
  let beatT = 0;
  const velo = document.createElement("div");
  velo.className = "ring-velo";
  const texto = document.createElement("div");
  texto.className = "ring-texto";
  const saltar = document.createElement("button");
  saltar.className = "ring-saltar";
  saltar.textContent = "Saltar";
  saltar.hidden = true;
  saltar.addEventListener("click", () => acabarDespertar());
  o.root.append(velo, texto, saltar);

  function empezarDespertar(): void {
    modo = "despertar";
    beat = 0;
    beatT = 0;
    tercera.g.visible = false;
    ellaG.visible = rivalG.visible = true;
    // On the canvas: the rival behind her, both facing +Z.
    ellaG.position.set(0, LONA_Y, 0.1);
    rivalG.position.set(0, LONA_Y, -0.32);
    ellaG.rotation.set(0, 0, 0);
    rivalG.rotation.set(0, 0, 0);
    ella.poseAngles(ang(DESPERTAR_POSTURAS.ahogo!.ella));
    rival.poseAngles(ang(DESPERTAR_POSTURAS.ahogo!.rival));
    ella.update(1, 60);
    rival.update(1, 60);
    velo.style.opacity = "1";
    velo.classList.remove("negro");
    saltar.hidden = false;
    document.body.classList.add("in-postura");
  }
  function acabarDespertar(): void {
    velo.style.opacity = "0";
    texto.textContent = "";
    saltar.hidden = true;
    document.body.classList.remove("in-postura");
    o.say("Campana: fin del primer asalto. El segundo es tu misión: pon a Doménica en cada postura de la silueta", 7);
    abrirAsalto();
  }
  function despertarFrame(dt: number): void {
    beatT += dt;
    const b = DESPERTAR[beat];
    if (!b) return acabarDespertar();
    if (texto.textContent !== b.texto) texto.textContent = b.texto;
    if (b.id === "sueno" && beatT > 1.2) {
      velo.classList.add("negro");
      velo.style.opacity = beatT > 3 ? "0" : "1";
    }
    const D = DESPERTAR_POSTURAS[b.id === "ojos" || b.id === "sueno" ? "ahogo" : b.id];
    if (D) {
      ella.poseAngles(ang(D.ella));
      rival.poseAngles(ang(D.rival));
      if (b.id === "deslizar") ellaG.position.x += (0.35 - ellaG.position.x) * dt * 2;
      if (b.id === "girar") {
        ellaG.rotation.y += (Math.PI - ellaG.rotation.y) * dt * 3;
        ellaG.position.z += (-0.1 - ellaG.position.z) * dt * 2;
      }
    }
    if (b.id === "golpes") {
      colocarPelea();
      const k = Math.floor(beatT / 0.6) % 4;
      ella.poseAngles(ang((k === 0 ? POSTURAS.jab : k === 1 ? POSTURAS.directo : k === 2 ? POSTURAS.jab : POSTURAS.guardia).postura));
      rival.poseAngles(ang((k === 3 ? GESTOS_RIVAL.guardia : GESTOS_RIVAL.golpeada)));
    }
    if (b.id === "campana") {
      ella.poseAngles(ang(POSTURAS.guardia.postura));
      rival.poseAngles(ang(GESTOS_RIVAL.guardia));
      arbitroG.position.set(0.3, LONA_Y, 0);
      arbitro.poseAngles(ang(P({ shoulderX: [-1.5, -1.5], shoulderZ: [1.2, -1.2], elbow: [0, 0] })));
    }
    ella.update(dt, 4);
    rival.update(dt, 4);
    // Its camera: a slow orbit round the pair.
    const a = 0.6 + performance.now() / 9000;
    camera.position.set(Math.cos(a) * 3.6, LONA_Y + 1.6, Math.sin(a) * 3.6);
    camera.lookAt(0, LONA_Y + 0.6, 0);
    if (beatT >= b.s) {
      beat++;
      beatT = 0;
    }
  }

  // The way out: to the gate, down the steps, to Kushal.
  const SALIDA = [new THREE.Vector3(0, LONA_Y, -APOTEMA + 0.6), new THREE.Vector3(0, LONA_Y, -APOTEMA - DELANTAL + 0.1), new THREE.Vector3(0, 0, ESCALERA.z0 - 0.4), new THREE.Vector3(KUSHAL.x - 0.8, 0, KUSHAL.z + 0.4)];
  let salidaI = 0;
  let saludoT = 0;
  function salidaFrame(dt: number): void {
    const w = SALIDA[salidaI];
    if (w) {
      const d = new THREE.Vector3(w.x - ellaG.position.x, 0, w.z - ellaG.position.z);
      const l = d.length();
      const step = Math.min(l, 1.3 * dt);
      if (l > 0.05) {
        ellaG.position.addScaledVector(d.normalize(), step);
        ellaG.rotation.y = Math.atan2(d.x, d.z);
      } else salidaI++;
      const g = terrenoArena.suelo(ellaG.position.x, ellaG.position.z);
      if (g !== undefined) ellaG.position.y += (g - ellaG.position.y) * Math.min(1, dt * 8);
      ella.walk(performance.now() / 160, 1);
    } else {
      saludoT += dt;
      ellaG.rotation.y = Math.atan2(KUSHAL.x - ellaG.position.x, KUSHAL.z - ellaG.position.z);
      kushalG.rotation.y = Math.atan2(ellaG.position.x - KUSHAL.x, ellaG.position.z - KUSHAL.z);
      const saluda = P({ shoulderX: [0, -2.6], shoulderZ: [0.08, -0.5], elbow: [0, -0.6] });
      ella.poseAngles(ang(saluda));
      kushal.poseAngles(ang(saluda));
      if (saludoT < dt * 1.5) o.say(`${SALUDO_KUSHAL.dice}   ${SALUDO_KUSHAL.ella}`, 8);
      if (saludoT > 6) {
        modo = "libre";
        document.body.classList.remove("in-postura");
        ellaG.visible = false;
        kushal.pose("stand");
        paseo.poner(ellaG.position.x, ellaG.position.z, Math.PI);
        tercera.g.visible = true;
        o.say(o.casa ? "Misión hecha: has ganado el combate. El ascensor del este sube al vestíbulo; el restaurante, en la planta 1" : "Misión hecha: has ganado el combate. El restaurante está tras la puerta del este", 6);
        o.siguiente?.();
      }
    }
    ella.update(dt, 5);
    kushal.update(dt, 5);
    camera.position.set(ellaG.position.x + 2.6, ellaG.position.y + 2.4, ellaG.position.z - 3.2);
    camera.lookAt(ellaG.position.x, ellaG.position.y + 1.1, ellaG.position.z);
  }

  // Tapping a light on her body picks that point.
  const ray = new THREE.Raycaster();
  o.renderer.domElement.addEventListener("pointerdown", (e) => {
    if (modo !== "asalto") return;
    const r = o.renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    ray.params.Points = { threshold: 0.1 };
    let best: Punto | undefined;
    let bestD = 0.12;
    for (const p of PUNTOS) {
      const d = ray.ray.distanceToPoint(luces[p].getWorldPosition(new THREE.Vector3()));
      if (d < bestD) [best, bestD] = [p, d];
    }
    if (best) sel = best;
  });

  function asaltoFrame(dt: number): void {
    if (flecha && !jugada) pose = moverPunto(pose, sel, flecha.e, flecha.d * 0.45 * dt);
    if (jugada) {
      jugada.t -= dt;
      ella.poseAngles(ang(jugada.ella));
      rival.poseAngles(ang(jugada.rival));
      if (jugada.t <= 0) {
        const j = jugada;
        jugada = undefined;
        if (j.ella !== pose) ella.poseAngles(ang(pose));
        j.luego();
      }
    } else {
      ella.poseAngles(ang(pose));
      rival.poseAngles(ang(rivalPose));
    }
    ella.update(dt, jugada ? 7 : 30);
    rival.update(dt, 6);
    fantasma.update(dt, 30);
    // The lights at her points (in the figure's frame, scaled like her).
    const c = cuerpo(pose);
    const x = ASALTO_2[Math.min(asalto.i, ASALTO_2.length - 1)]!;
    const e = encaje(pose, POSTURAS[x.tecnica].postura);
    for (const p of PUNTOS) {
      const v = c[p];
      const l = luces[p];
      l.position.set(ELLA.x + v.x * 0.94, ELLA.y + v.y * 0.94, ELLA.z + v.z * 0.94);
      const on = p === sel;
      l.scale.setScalar(on ? 1.7 : 1);
      (l.material as THREE.MeshBasicMaterial).color.setHex(on ? 0xff8a1f : e.fuera.includes(p) ? 0xff5a5a : 0x7dffb0);
    }
    view.estado(sel, e.fuera, e.nota);
    // Its camera: behind her right shoulder, the rival in front (her left is the screen's left).
    camera.position.set(ELLA.x - 1.7, ELLA.y + 2.3, ELLA.z - 1.9);
    camera.lookAt(ELLA.x, ELLA.y + 1.15, ELLA.z + 0.35);
  }

  // Start (inside the casa, only with the story: otherwise she comes down by the lift).
  if (!o.casa || o.historia) entrar("arena", { x: 0, z: ESCALERA.z0 - 3, yaw: Math.PI });
  colocarLibre();
  if (o.historia) empezarDespertar();

  const enJaula = () => actual === "arena" && paseo.y > LONA_Y - 0.1 && octa(paseo.x, paseo.z) < APOTEMA + DELANTAL;
  const SITIOS: Record<Compartimento, Sitio[]> = {
    arena: [
      { id: "jaula", label: "La jaula (octágono)", desc: "El ring de MMA a tamaño real: 9,1 m, valla de 1,8 m sobre una plataforma de 1,2 m. Su misión: el asalto 2", x: 0, z: 0, r: APOTEMA, cat: "Arena" },
      { id: "jueces", label: "La mesa de los jueces", desc: "Tres jueces puntúan cada asalto (10-9)", x: 0, z: MESAS_JUECES[0]!.z, r: 3, cat: "Arena" },
      { id: "kushal", label: "Kushal", desc: "Te espera abajo, junto a la escalera", x: KUSHAL.x, z: KUSHAL.z, r: 1, cat: "Arena" },
      ...(o.casa ? [] : [{ id: "puerta-restaurante", label: "Puerta al restaurante", desc: "En la pared del este: cruza a la otra sala", x: ARENA.x1 - 1, z: ARENA.puerta.z, r: 1, cat: "Arena" }]),
    ],
    restaurante: [
      { id: "barra", label: "La barra", desc: "La barra de mármol y roble estriado, con los taburetes de terciopelo", x: 0, z: -ISLA.hz - 0.9, r: 2, cat: "Restaurante" },
      { id: "cocina", label: "La cocina (centro)", desc: "Dentro de la barra: línea de inducción y plancha bajo la campana, horno mixto, salamandra, cajones refrigerados", x: 0, z: -1.1, r: 2, cat: "Restaurante" },
      { id: "comedor", label: "El comedor", desc: "Mesas redondas con mantel y sillones de terciopelo, junto a los ventanales", x: 3.5, z: 4.6, r: 3, cat: "Restaurante" },
      { id: "puerta-arena", label: "Puerta a la arena", desc: "Vuelve a la sala del ring", x: SALA.x0 + 1, z: SALA.puerta.z, r: 1, cat: "Restaurante" },
    ],
  };
  const DONDE: Record<string, { c: Compartimento; x: number; z: number; yaw: number }> = {
    jaula: { c: "arena", x: 0, z: -APOTEMA + 1.2, yaw: Math.PI },
    jueces: { c: "arena", x: 0, z: MESAS_JUECES[0]!.z - 1.6, yaw: Math.PI },
    kushal: { c: "arena", x: KUSHAL.x - 0.6, z: KUSHAL.z - 1.2, yaw: Math.PI },
    "puerta-restaurante": { c: "arena", x: ARENA.x1 - 1.4, z: ARENA.puerta.z, yaw: -Math.PI / 2 },
    barra: { c: "restaurante", x: 0, z: -ISLA.hz - 1.2, yaw: Math.PI },
    cocina: { c: "restaurante", x: ISLA.hx - 1.6, z: 0, yaw: Math.PI / 2 },
    comedor: { c: "restaurante", x: 3.5, z: 4.4, yaw: 0 },
    "puerta-arena": { c: "restaurante", x: SALA.x0 + 1.4, z: SALA.puerta.z, yaw: Math.PI / 2 },
  };

  return {
    scene,
    frame(dt: number, m: Mando) {
      puertaFrame(dt);
      if (modo === "despertar") return despertarFrame(dt);
      if (modo === "asalto") return asaltoFrame(dt);
      if (modo === "salida") return salidaFrame(dt);
      if (modo === "veredicto") {
        veredictoT += dt;
        ella.update(dt, 4);
        rival.update(dt, 4);
        arbitro.update(dt, 4);
        camera.position.set(0.9, LONA_Y + 1.6, ELLA.z + 2.4);
        camera.lookAt(-0.2, LONA_Y + 1.2, ELLA.z);
        if (veredictoT > 4) {
          modo = "salida";
          salidaI = 0;
          saludoT = 0;
          arbitroG.position.set(2.6, LONA_Y, 0);
          arbitroG.rotation.y = -Math.PI / 2;
          arbitro.pose("stand");
        }
        return;
      }
      paseo.frame(dt, m);
      // The cage's luminous point while its mission is open (always open from the Mapa: missions in any order).
      baliza.update(dt, actual === "arena" && !enJaula() ? { x: 0, y: LONA_Y, z: 0 } : undefined);
      for (const f of cocineros) f.update(dt, 3);
      for (const f of comensales) f.update(dt, 3);
      if (actual === "arena") for (const f of publico) f.update(dt, 3);
      arbitro.update(dt, 3);
      kushal.update(dt, 3);
      rival.update(dt, 3);
    },
    linea() {
      if (o.casa && modo !== "asalto") return `Casa Santuario · sótano · el ring${hecho ? " · combate ganado" : ""}`;
      if (actual === "restaurante") return "Edificio del ring · restaurante";
      return modo === "asalto" ? `Asalto 2 · ${asalto.ella}-${asalto.rival}` : `Edificio del ring · arena${hecho ? " · combate ganado" : ""}`;
    },
    sitios: () => (o.casa ? SITIOS.arena : [...SITIOS.arena, ...SITIOS.restaurante]).map((s) => ({ ...s, x: s.x + (SITIOS.restaurante.includes(s) ? 60 : 0) })),
    ir(id: string) {
      const d = DONDE[id];
      if (!d || modo !== "libre" || (o.casa && d.c !== "arena")) return;
      if (d.c !== actual) entrar(d.c, d);
      else paseo.poner(d.x, d.z, d.yaw);
    },
    aqui(): AlAlcance | undefined {
      if (modo !== "libre" || puerta) return undefined;
      if (actual === "arena" && Math.hypot(paseo.x - (ARENA.x1 - 0.8), paseo.z - ARENA.puerta.z) < 1.6)
        return o.casa ? { label: "Ascensor: subir a la planta 0 (vestíbulo)", word: "Subir", puerta: true, run: () => o.casa!.subir() } : { label: "Puerta: al restaurante", word: "Puerta", puerta: true, run: cruzar };
      if (actual === "restaurante" && Math.hypot(paseo.x - (SALA.x0 + 0.8), paseo.z - SALA.puerta.z) < 1.6) return { label: "Puerta: a la arena", word: "Puerta", puerta: true, run: cruzar };
      if (enJaula()) return { label: hecho ? "Reto: repetir el asalto 2" : "Reto: ganar el asalto 2 (misión)", word: "Combate", run: abrirAsalto };
      return undefined;
    },
    ocupada: () => modo !== "libre",
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    paseo,
    /** Inside the casa: she comes down by the lift (to its door, facing west), and leaves (the arena taken out). */
    entrarArena: (en: { x: number; z: number; yaw: number } = { x: ARENA.x1 - 1.5, z: ARENA.puerta.z, yaw: Math.PI / 2 }) => entrar("arena", en),
    quitar: () => {
      if (comps.arena) scene.remove(comps.arena);
      scene.fog = null;
    },
    // Live checks (dev / ?prueba): the fight's state, fitting the silhouette at once, her walk.
    prueba: {
      get modo() {
        return modo;
      },
      get asalto() {
        return asalto;
      },
      encajar: () => void (pose = POSTURAS[ASALTO_2[Math.min(asalto.i, ASALTO_2.length - 1)]!.tecnica].postura),
      listo,
      abrirAsalto,
      saltar: acabarDespertar,
      paseo,
    },
  };
}
