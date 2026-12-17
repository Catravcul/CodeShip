import * as THREE from "three";
import { personFigure } from "./adapters/three/interior/figure";
import { Paseo, type EscenaPropia, type Mando, type Sitio } from "./escena-propia";
import { ESTACIONES, HINLOPEN, ICEBERGS, type Estacion } from "@modules/polo/data/hinlopen";
import { agua as aguaPolo, bordeAlkefjellet, frenteGlaciar, lugar, suelo as sueloPolo, techo as techoPolo, h01, TORELLNESET, type Lugar } from "@modules/polo/domain/hielo";
import { enGuaridaOso, guaridaOso, madriguerasZorro, respiraderos } from "@modules/polo/domain/habitats";
import { COMPARTIMENTOS_POLO, SECCIONES_POLO, type SeccionPolo } from "@modules/polo/domain/secciones";
import { solReal } from "@modules/polo/domain/sol";
import type { Ventana } from "@modules/compartimentos/domain/compartimentos";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import { DayNight, cieloReal } from "./adapters/three/day-night";
import { FaunaPolo } from "./polo-fauna";
import { LIMITE_POLO, PROTECCIONES_SANTUARIOS } from "@modules/protecciones/data/protecciones";
import { giroCirculos, nieblaCirculos, nivelCirculos, vueltaCirculos, type NivelCirculos } from "@modules/protecciones/domain/bosque-en-circulos";
import {
  Cascadas,
  Colonia,
  Desprendimiento,
  alkefjelletArte,
  banquisaArte,
  detalleSeccion,
  floraArte,
  habitatsArte,
  glaciarArte,
  icebergsArte,
  lejosArte,
  mar,
  playaArte,
  tempanosArte,
  tempanosLejos,
} from "./adapters/three/polo-arte";

/**
 * EL POLO (Berón 2026-12-17: «crea un nuevo escenario solo del polo en base a las imágenes que te pase, sin reutilizar el
 * glacial actual, que sea al detalle y realista»), el cuarto escenario del 1: 1,4 × 1,4 km del estrecho de Hinlopen
 * (modules/polo/data/hinlopen.ts). Se pisa todo lo que se ve (modules/polo/domain/hielo.ts): los témpanos, la banquisa,
 * la playa, la pedrera; los icebergs y los acantilados son paredes que se suben volando. El cielo es el de 79,8° N
 * (polo/domain/sol.ts): en verano el sol de medianoche; en otoño la noche oscura con aurora (adapters/three/day-night.ts).
 * Por compartimentos (modules/compartimentos): lo menudo y los animales, solo los de su sección.
 */
const SALTO_HORA: Readonly<Record<string, number>> = { "hora:mediodia": 12, "hora:tarde": 18, "hora:medianoche": 0 };

export function crearPolo(o: { readonly camera: THREE.PerspectiveCamera; say(t: string, s?: number): void; golpe?(g: Golpe): void; seDefiende?(): boolean }): EscenaPropia & { readonly paseo: Paseo; readonly prueba: unknown } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9cc3dd);
  // Clear polar air: a light haze only (the far mountains carry their own blue).
  const NIEBLA = 0.00045;
  scene.fog = new THREE.FogExp2(0xbcd3e2, NIEBLA);
  let estacion: Estacion = ESTACIONES[0]!;
  const opciones = () => ({ charcasLiquidas: estacion.charcasLiquidas, araosEnCornisa: estacion.araosEnCornisa, guaridas: estacion.guaridas, nidosGaviota: estacion.nidosGaviota });

  const hemi = new THREE.HemisphereLight(0xdfeefa, 0x3a5468, 1.1);
  const sol = new THREE.DirectionalLight(0xfff1dc, 2.4);
  scene.add(hemi, sol);
  let hora = 17.5;
  const cielo = new DayNight(scene, hemi, sol, {
    fondo: true,
    diaCielo: 0x7fb3db,
    diaNiebla: 0xc4d8e6,
    solDia: 2.4,
    hemiDia: 1.1,
    aurora: true,
    cielo: (h) => {
      const s = solReal(h, HINLOPEN.lat, estacion.declinacion);
      return cieloReal(s.dir, s.altura);
    },
  });

  // --- What is big and seen from everywhere: drawn once ---
  const agua = mar();
  scene.add(agua.root, tempanosArte(), tempanosLejos(), icebergsArte(), glaciarArte(), playaArte(), lejosArte());
  let banquisa = banquisaArte(estacion.charcasLiquidas);
  let roca = alkefjelletArte(estacion.araosEnCornisa);
  let habitats = habitatsArte(estacion);
  let flora = floraArte(estacion.flora);
  scene.add(banquisa, roca, habitats, flora);
  const colonia = new Colonia();
  const cascadas = new Cascadas();
  const calving = new Desprendimiento();
  scene.add(colonia.root, cascadas.root, calving.root);
  function aplicarEstacion(e: Estacion): void {
    estacion = e;
    for (const m of [banquisa, roca, habitats, flora]) {
      scene.remove(m);
      m.traverse((n) => (n as THREE.Mesh).geometry?.dispose());
    }
    banquisa = banquisaArte(e.charcasLiquidas);
    roca = alkefjelletArte(e.araosEnCornisa);
    habitats = habitatsArte(e);
    flora = floraArte(e.flora);
    scene.add(banquisa, roca, habitats, flora);
    colonia.root.visible = e.araosEnCornisa;
    cascadas.root.visible = e.cascadas;
    abrir(seccion);
  }

  const avatar = { g: new THREE.Group(), f: personFigure("Doménica") };
  avatar.f.root.scale.setScalar(0.94);
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);
  const paseo = new Paseo(o.camera, { suelo: (x, z) => sueloPolo(x, z, opciones()), agua: (x, z) => aguaPolo(x, z, opciones()), techo: techoPolo }, avatar);
  // She starts on the pack's edge, looking north-east over the strait to the bergs (the photos' view).
  paseo.poner(-170, 210, Math.atan2(-(250 + 170), -(-330 - 210)));

  // --- The compartments: only her section's small things and animals ---
  const fauna = new FaunaPolo({ say: o.say, ...(o.golpe ? { golpe: o.golpe } : {}), estacion: opciones });
  scene.add(fauna.root);
  let seccion: SeccionPolo = COMPARTIMENTOS_POLO.de(paseo.x, paseo.z);
  let vent: Ventana = COMPARTIMENTOS_POLO.ventana(seccion);
  let detalle: THREE.Group | undefined;
  function abrir(s: SeccionPolo): void {
    if (detalle) {
      scene.remove(detalle);
      detalle.traverse((n) => {
        const m = n as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | undefined;
        if (mat && !Array.isArray(mat)) mat.dispose();
      });
    }
    seccion = s;
    vent = COMPARTIMENTOS_POLO.ventana(s);
    detalle = detalleSeccion(s.id, vent);
    scene.add(detalle);
    fauna.poner(s, vent, { x: paseo.x, z: paseo.z });
    // The colony's flying cloud only when she is by it (thousands of birds: the compartment's own).
    colonia.root.visible = estacion.araosEnCornisa && s.id === "alkefjellet";
  }
  abrir(seccion);
  aplicarEstacion(estacion);

  // --- The barrier: the whiteout (protecciones.ts LIMITE_POLO, the same circling as the selva's) ---
  const textosBarrera = PROTECCIONES_SANTUARIOS.find((q) => q.id === "polo")!.textos!.lado;
  let nivelAntes: NivelCirculos = 0;
  let antes = { x: paseo.x, z: paseo.z };
  let blanco = 0;
  function barrera(dt: number): void {
    const p = { x: paseo.x, y: paseo.y, z: paseo.z };
    if (Math.hypot(p.x - antes.x, p.z - antes.z) > 0.005) paseo.yaw += giroCirculos(LIMITE_POLO, p) * dt;
    blanco = nieblaCirculos(LIMITE_POLO, p);
    const v = vueltaCirculos(LIMITE_POLO, p);
    if (v) {
      paseo.poner(v.x, v.z, v.yaw);
      if (paseo.volando) paseo.y = v.y;
    }
    const n = v ? 3 : nivelCirculos(LIMITE_POLO, { x: paseo.x, y: paseo.y, z: paseo.z });
    if (n > nivelAntes) o.say(textosBarrera[n as 1 | 2 | 3], 4);
    nivelAntes = v ? 1 : n;
    antes = { x: paseo.x, z: paseo.z };
  }

  // The cold water (Giesbrecht's 1-10-1: a minute of cold shock, ten of useful movement, an hour to lose consciousness).
  let avisoFrio = false;
  let t = 0;
  let proximoBloque = 40;
  const nombreLugar: Readonly<Record<Lugar, string>> = { mar: "en el agua", tempano: "en un témpano", banquisa: "en la banquisa", iceberg: "sobre un iceberg", acantilado: "en el acantilado", pedrera: "en la pedrera", glaciar: "sobre el casquete", playa: "en la playa" };
  const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;

  const berg = (id: string) => ICEBERGS.find((b) => b.id === id)!;
  const SITIOS: Sitio[] = [
    ...SECCIONES_POLO.map((q) => ({ id: q.id, label: q.nombre, desc: q.desc, x: q.x, z: q.z, r: 30, cat: "Secciones" })),
    { id: "berg:piramide", label: "El iceberg pirámide", desc: "El pináculo de 42 m que se refleja en el agua quieta", x: berg("piramide").x, z: berg("piramide").z, r: 50, cat: "Icebergs" },
    { id: "berg:arco", label: "El iceberg del arco", desc: "Dos pilares de hielo unidos por arriba: bajo el arco pasa el mar", x: berg("arco").x, z: berg("arco").z, r: 40, cat: "Icebergs" },
    { id: "berg:alas", label: "El iceberg de las dos alas", desc: "Dos alas de hielo turquesa con agua entre ellas", x: berg("alas").x, z: berg("alas").z, r: 30, cat: "Icebergs" },
    { id: "berg:torres", label: "El iceberg de las dos torres", desc: "Dos torres de hielo glaciar azul de 36 m", x: berg("torres").x, z: berg("torres").z, r: 40, cat: "Icebergs" },
    { id: "berg:esculpido", label: "El iceberg esculpido", desc: "110 m de hielo en vetas y cuchillas azules", x: berg("esculpido").x, z: berg("esculpido").z, r: 60, cat: "Icebergs" },
    { id: "guarida-oso", label: "La guarida de parto del oso", desc: "El ventisquero al pie de Alkefjellet con su túnel y su cámara: se entra a pie (en primavera, la osa y sus oseznos a la puerta)", x: guaridaOso().x, z: guaridaOso().z, r: 14, cat: "Hábitats" },
    { id: "respiraderos", label: "Los respiraderos de las focas", desc: "Los agujeros que la foca anillada mantiene abiertos en la banquisa con sus garras; en primavera, sus guaridas de nieve encima", x: respiraderos()[0]!.x, z: respiraderos()[0]!.z, r: 6, cat: "Hábitats" },
    { id: "nunatak", label: "El nunatak de las gaviotas marfil", desc: "La roca que asoma del casquete tras el frente: allí anidan en verano", x: 612, z: -105, r: 26, cat: "Hábitats" },
    { id: "madrigueras", label: "Las madrigueras del zorro", desc: "En la pedrera bajo los araos, con varias bocas y más verde encima", x: madriguerasZorro()[1]!.x, z: madriguerasZorro()[1]!.z, r: 8, cat: "Hábitats" },
    { id: "oso", label: "El oso polar", desc: "Donde ronda el oso de esta sección (si hay uno)", x: 0, z: 0, r: 4, cat: "Personajes" },
    ...ESTACIONES.map((e) => ({ id: `estacion:${e.id}`, label: e.nombre, desc: "Cambia la estación: la altura del sol, las charcas, las cascadas y los araos", x: 0, z: 0, r: 1, cat: "Estación" })),
    { id: "hora:mediodia", label: "Ir al mediodía", desc: "El sol en lo más alto (en otoño, apenas 7°)", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:tarde", label: "Ir a la tarde (18:00)", desc: "El sol rasante del atardecer polar", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:medianoche", label: "Ir a la medianoche", desc: "En verano, el sol de medianoche; en otoño, la noche con aurora", x: 0, z: 0, r: 1, cat: "Hora" },
  ];

  function ponerJunto(x: number, z: number, r: number): void {
    // Beside it on something to stand on (ice or land), facing it; else in the water by it.
    for (const rr of [r, r * 0.5, r + 10, r + 25, r + 50, r + 90])
      for (let i = 0; i < 16; i++) {
        const px = x + Math.cos(i * 0.39) * rr;
        const pz = z + Math.sin(i * 0.39) * rr;
        const l = lugar(px, pz);
        if (l === "tempano" || l === "banquisa" || l === "playa" || l === "pedrera") {
          paseo.poner(px, pz, Math.atan2(-(x - px), -(z - pz)));
          return;
        }
      }
    paseo.poner(x + r, z, Math.atan2(r, 0));
  }

  return {
    scene,
    frame(dt: number, m: Mando) {
      t += dt;
      hora = (hora + (24 * dt) / S1_DAY_REAL_S) % 24;
      cielo.update(hora, o.camera);
      // The whiteout: the haze thickens to a white with no horizon.
      const f = scene.fog as THREE.FogExp2;
      f.density = NIEBLA + (0.06 - NIEBLA) * blanco;
      if (blanco > 0) {
        f.color.lerp(new THREE.Color(0xe9eef2), blanco);
        (scene.background as THREE.Color).lerp(new THREE.Color(0xe9eef2), blanco);
      }
      agua.frame(t);
      cascadas.frame(t);
      if (colonia.root.visible) colonia.frame(t);
      calving.frame(dt);
      // Calving: now and then a block falls from the front (heard far: a crack like a gunshot, then the splash).
      if (t > proximoBloque && !calving.activo) {
        const z = -400 + h01(t, 3) * 800;
        calving.empezar(z);
        proximoBloque = t + 70 + h01(3, t) * 120;
        if (Math.abs(paseo.x - frenteGlaciar(z)) < 400) o.say("¡Crac! Un bloque se desprende del frente del glaciar", 4);
      }
      paseo.frame(dt, m);
      barrera(dt);
      if (paseo.nada && !avisoFrio) {
        avisoFrio = true;
        o.say(`Agua a ${String(HINLOPEN.aguaC.value).replace(".", ",")} °C: sin el grimorio, el choque del frío corta el aliento el primer minuto`, 5);
      }
      if (!paseo.nada) avisoFrio = false;
      const s = COMPARTIMENTOS_POLO.ahora(seccion, paseo.x, paseo.z);
      if (s !== seccion) {
        abrir(s);
        o.say(s.nombre, 3);
      }
      fauna.frame(dt, { x: paseo.x, y: paseo.y, z: paseo.z, nada: paseo.nada, volando: paseo.volando }, o.seDefiende?.() ?? false);
    },
    linea: () =>
      `Polo · ${seccion.nombre} · ${paseo.volando ? "volando" : paseo.nada ? "nadando" : (enGuaridaOso(paseo.x, paseo.z) ? "en la guarida del oso" : nombreLugar[lugar(paseo.x, paseo.z)])} · ${estacion.id === "otono" ? "otoño" : estacion.id} ${hhmm(hora)}${fauna.aviso ? `\n⚠ ${fauna.aviso}` : ""}`,
    sitios: () => SITIOS,
    ir(id: string) {
      const e = ESTACIONES.find((q) => `estacion:${q.id}` === id);
      if (e) {
        aplicarEstacion(e);
        o.say(e.nombre, 3);
        return;
      }
      if (SALTO_HORA[id] !== undefined) {
        hora = SALTO_HORA[id]!;
        return;
      }
      if (id === "oso") {
        const p = fauna.donde("oso-polar");
        if (!p) {
          // To the pack, where the bear waits by the seals' holes.
          const b = SECCIONES_POLO.find((q) => q.id === "banquisa")!;
          paseo.poner(b.x + 40, b.z, Math.PI / 2);
          abrir(COMPARTIMENTOS_POLO.de(paseo.x, paseo.z));
          const q = fauna.donde("oso-polar");
          if (q) ponerJunto(q.x, q.z, 35);
        } else ponerJunto(p.x, p.z, 35);
      } else if (id === "guarida-oso") {
        // On the talus 70 m north of the drift, looking south at its mouth: a mother with cubs charges inside ~60 m
        // (Bear ataqueM 30 ×2 outdoors), so in spring you watch from here; the rest of the year the den is empty.
        // (South of the den the cliff foot bends away west, so the talus runs on north.)
        const G = guaridaOso();
        const z = G.z - 70;
        paseo.poner(bordeAlkefjellet(z) - 4, z, Math.PI);
      } else if (id === "nunatak") {
        paseo.poner(640, -60, Math.atan2(640 - 612, -60 + 105));
      } else if (id === "torellneset") {
        paseo.poner(TORELLNESET.x - 90, TORELLNESET.z - 20, -Math.PI / 2 - 0.2);
      } else {
        const s = SITIOS.find((q) => q.id === id);
        if (!s) return;
        ponerJunto(s.x, s.z, s.r);
      }
      const s = COMPARTIMENTOS_POLO.de(paseo.x, paseo.z);
      if (s !== seccion) abrir(s);
    },
    aqui: () => undefined,
    ocupada: () => false,
    paseo,
    seres: () => fauna.seres(),
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    // Live checks (dev / ?prueba): the section, its window, the hour, the season.
    prueba: {
      get seccion() {
        return seccion.id;
      },
      get ventana() {
        return vent;
      },
      get estacion() {
        return estacion.id;
      },
      fijarHora: (h: number) => void (hora = h),
      fauna,
    },
  };
}
