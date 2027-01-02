import { MEDIA_ENERGIA, PODER_LIBERADO } from "@modules/jefes/domain/liberacion";
import type { Precio } from "./ejercito";

/**
 * LOS HECHIZOS DE LA GUERRA (Berón 2026-12-27 10:01; docs/design/macrocosmos.md §4.2): «a los wendigos se les debe mostrar
 * una UI con hechizos, quizás podemos comenzar con las esferas elementales que tenemos definidas en el grimorio, esta sería
 * la implementación del hechizo proyectil para afectar a individuos golpeados… quizás este hechizo se podría colocar
 * también en los maestros nivel2 pero sería muy diferente el poder del hechizo y luego ya crearíamos hechizos propios de
 * los wendigos, quizás los de hielo pueden usar ventisca y los de sabana pueden utilizar ataques de planta como
 * encadenamiento con espinas o similar… podemos darle unos 4 a cada wendigo de momento».
 *
 * A spell is data: where it goes, how far round it reaches, how long it stays and what it does there. What each one
 * spends goes by who casts it (times its own strongest blow), so the same sphere in a master's hands is a small thing and
 * in a Wendigo's a great one. Nobody is hurt: like every blow of the war, they spend energy.
 * The four spheres are the grimorio's elementals (magia/domain/elementales.ts: fire, water, air, earth); the blizzard and
 * the chains of thorns are Berón's; the rest are ours (*propuesta nuestra*), and so are all the numbers.
 */
export interface EfectoHechizo {
  /** What it spends on each rival it reaches, in times the caster's strongest blow (each time it is felt). Buildings feel it too. */
  readonly fuerza?: number;
  /** Those rivals walk at this share of their pace for so long (0: held where they stand). */
  readonly frena?: { readonly s: number; readonly paso: number };
  /** Those rivals cannot strike or cast for so long (s). */
  readonly calla?: number;
  /** Its own within reach get back this share of their whole energy. */
  readonly cura?: number;
  /** Its own within reach feel only this share of what hits them, for so long. */
  readonly abriga?: { readonly s: number; readonly siente: number };
  /** Its own within reach walk this many times as fast, and spend this many times as much with each blow, for so long. */
  readonly anima?: { readonly s: number; readonly paso?: number; readonly fuerza?: number };
  /** The caster itself: its blows and spells spend this many times more, for so long. */
  readonly furia?: { readonly s: number; readonly fuerza: number };
  /** The caster itself gets back this share of its whole energy. */
  readonly recobra?: number;
  /** The caster itself looks like its animal, or like a person again: nothing else of it changes. */
  readonly transforma?: boolean;
}

export interface HechizoGuerra {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  /** What it does, for its button. */
  readonly da: string;
  /**
   * Where it goes: thrown at a place within `alcanceM`, or round the caster itself, with nothing to aim at; or passive (Berón
   * 2026-12-30 15:34: «los hechizos especiales pueden ser activos o pasivos»): nobody casts it, it is felt round whoever
   * has it all the time, every `cadaS`, for nothing.
   */
  readonly donde: "lugar" | "propio" | "pasivo";
  readonly alcanceM?: number;
  /** How far round where it lands (or round the caster) it reaches (m). */
  readonly radioM: number;
  /** It stays there for so long, felt every `cadaS`; none: once. */
  readonly duraS?: number;
  readonly cadaS?: number;
  /** Before the same caster may cast it again (s). */
  readonly enfriaS: number;
  /** What it costs the side. */
  readonly coste: Precio;
  readonly efecto: EfectoHechizo;
  /** How it looks on the field. */
  readonly color: number;
  readonly forma: "esfera" | "ventisca" | "espinas" | "onda";
}

export type Esfera = "fuego" | "agua" | "aire" | "tierra";

/**
 * The masters' spell (Berón 2027-01-01: «los maestros no participan en esta liberación, ellos simplemente tienen el hechizo
 * de transformación para verse como animal o persona»): of all of them, from the first day, and free, for it gives nothing.
 */
export const TRANSFORMACION = "transformacion";

export const HECHIZOS: readonly HechizoGuerra[] = [
  { id: TRANSFORMACION, nombre: "Transformación", icono: "🐾", da: "Toma la forma de su animal o vuelve a la de persona. Solo cambia su aspecto: ni su energía ni su fuerza", donde: "propio", radioM: 0, enfriaS: 2, coste: {}, efecto: { transforma: true }, color: 0xb8e08a, forma: "onda" },
  // The grimorio's four elementals, as projectiles: each opens where it lands.
  { id: "esfera-fuego", nombre: "Esfera de fuego", icono: "🔥", da: "Una bola que se abre en llamarada: la que más gasta", donde: "lugar", alcanceM: 30, radioM: 6, enfriaS: 8, coste: {}, efecto: { fuerza: 1.5 }, color: 0xff7a2e, forma: "esfera" },
  { id: "esfera-agua", nombre: "Esfera de agua", icono: "💧", da: "Se deshace en lluvia helada: gasta y deja lentos a quienes moja", donde: "lugar", alcanceM: 30, radioM: 6, enfriaS: 8, coste: {}, efecto: { fuerza: 1.1, frena: { s: 4, paso: 0.55 } }, color: 0x6fc4ff, forma: "esfera" },
  { id: "esfera-aire", nombre: "Esfera de aire", icono: "🌪️", da: "Un remolino que se abre en torbellino: alcanza a más y los deja sin poder golpear un momento", donde: "lugar", alcanceM: 30, radioM: 8, enfriaS: 8, coste: {}, efecto: { fuerza: 0.9, calla: 1.5 }, color: 0xdff3ee, forma: "esfera" },
  { id: "esfera-tierra", nombre: "Esfera de tierra", icono: "🪨", da: "Una roca que cae: gasta mucho en poco sitio y aturde", donde: "lugar", alcanceM: 28, radioM: 4.5, enfriaS: 8, coste: {}, efecto: { fuerza: 1.6, calla: 2 }, color: 0xb58a55, forma: "esfera" },
  // The pole's Wendigos: ice and hunger.
  { id: "ventisca", nombre: "Ventisca", icono: "❄️", da: "Una tormenta de nieve que se queda 6 s: gasta cada segundo y frena a quien la cruza", donde: "lugar", alcanceM: 28, radioM: 12, duraS: 6, cadaS: 1, enfriaS: 22, coste: { energia: 40 }, efecto: { fuerza: 0.35, frena: { s: 1.5, paso: 0.5 } }, color: 0xcfe9ff, forma: "ventisca" },
  { id: "aullido", nombre: "Aullido del hambre", icono: "💀", da: "A su alrededor nadie puede golpear ni lanzar durante 3 s", donde: "propio", radioM: 16, enfriaS: 30, coste: { energia: 40 }, efecto: { fuerza: 0.5, calla: 3 }, color: 0xbfd6e6, forma: "onda" },
  { id: "hambre", nombre: "Hambre sin fondo", icono: "🩸", da: "Recobra un tercio de su energía y golpea vez y media más fuerte durante 10 s", donde: "propio", radioM: 0, enfriaS: 45, coste: { energia: 60 }, efecto: { recobra: 0.35, furia: { s: 10, fuerza: 1.5 } }, color: 0xff5a46, forma: "onda" },
  { id: "manto-escarcha", nombre: "Manto de escarcha", icono: "🧊", da: "Los suyos a su alrededor sienten solo la mitad de cada golpe durante 8 s", donde: "propio", radioM: 16, enfriaS: 35, coste: { energia: 50 }, efecto: { abriga: { s: 8, siente: 0.5 } }, color: 0x9fdcff, forma: "onda" },
  { id: "astas-hielo", nombre: "Astas de hielo", icono: "🦌", da: "Brotan del suelo: gastan y dejan clavado en el sitio durante 4 s", donde: "lugar", alcanceM: 24, radioM: 7, enfriaS: 25, coste: { energia: 40 }, efecto: { fuerza: 1.4, frena: { s: 4, paso: 0 } }, color: 0xeaf6ff, forma: "espinas" },
  // The savanna's Wendigos: plants.
  { id: "cadenas-espinas", nombre: "Cadenas de espinas", icono: "🌿", da: "Zarzas que se quedan 5 s: atan al sitio a quien cogen y lo gastan cada segundo", donde: "lugar", alcanceM: 26, radioM: 9, duraS: 5, cadaS: 1, enfriaS: 22, coste: { energia: 40 }, efecto: { fuerza: 0.3, frena: { s: 1.2, paso: 0 } }, color: 0x4f9b3c, forma: "espinas" },
  { id: "temblor-raices", nombre: "Temblor de raíces", icono: "🌳", da: "Las raíces sacuden el suelo a su alrededor: gasta a gente y edificios y los deja lentos", donde: "propio", radioM: 14, enfriaS: 28, coste: { energia: 50 }, efecto: { fuerza: 1, frena: { s: 4, paso: 0.5 } }, color: 0x8a6a3a, forma: "onda" },
  { id: "corteza", nombre: "Corteza viva", icono: "🛡️", da: "Se cubre de corteza: siente solo un 40 % de cada golpe durante 10 s", donde: "propio", radioM: 0, enfriaS: 40, coste: { energia: 50 }, efecto: { abriga: { s: 10, siente: 0.4 } }, color: 0xa9793f, forma: "onda" },
  { id: "savia", nombre: "Savia", icono: "🍃", da: "Los suyos a su alrededor recobran un tercio de su energía", donde: "propio", radioM: 16, enfriaS: 35, coste: { energia: 60 }, efecto: { cura: 0.35 }, color: 0x9be36a, forma: "onda" },
  { id: "polen", nombre: "Polen dormidero", icono: "🌼", da: "Una nube de polen: a quien alcanza lo deja 4 s sin golpear ni lanzar", donde: "lugar", alcanceM: 24, radioM: 8, enfriaS: 30, coste: { energia: 40 }, efecto: { calla: 4 }, color: 0xf2d24a, forma: "esfera" },
  // The clouds' Wendigos: wind, clouds and birds (ours). The rain of bones comes from the name of his bird, the quebrantahuesos.
  { id: "mar-nubes", nombre: "Mar de nubes", icono: "☁️", da: "Una nube densa que se queda 4 s: gasta cada segundo, frena y no deja golpear a quien está dentro", donde: "lugar", alcanceM: 28, radioM: 11, duraS: 4, cadaS: 1, enfriaS: 30, coste: { energia: 45 }, efecto: { fuerza: 0.2, frena: { s: 1.5, paso: 0.6 }, calla: 1.2 }, color: 0xe6f4fa, forma: "ventisca" },
  { id: "lluvia-huesos", nombre: "Lluvia de huesos", icono: "🦴", da: "Deja caer huesos desde lo alto, como el quebrantahuesos: gasta muchísimo en poco sitio", donde: "lugar", alcanceM: 32, radioM: 6, enfriaS: 24, coste: { energia: 45 }, efecto: { fuerza: 2 }, color: 0xf0e6d0, forma: "esfera" },
  { id: "aletazo", nombre: "Aletazo", icono: "🪽", da: "Abre las alas de golpe: gasta a quienes tiene alrededor, los deja lentos y sin golpear un momento", donde: "propio", radioM: 14, enfriaS: 26, coste: { energia: 45 }, efecto: { fuerza: 0.9, frena: { s: 3, paso: 0.5 }, calla: 1.5 }, color: 0xbfd0dc, forma: "onda" },
  { id: "danza-grullas", nombre: "Danza de las grullas", icono: "🕊️", da: "Los suyos a su alrededor recobran una cuarta parte de su energía y sienten menos cada golpe durante 5 s", donde: "propio", radioM: 16, enfriaS: 35, coste: { energia: 60 }, efecto: { cura: 0.25, abriga: { s: 5, siente: 0.8 } }, color: 0xffffff, forma: "onda" },
  { id: "manto-plumas", nombre: "Manto de plumas", icono: "🪶", da: "Se envuelve en sus alas: siente solo un tercio de cada golpe durante 8 s y recobra algo de energía", donde: "propio", radioM: 0, enfriaS: 40, coste: { energia: 50 }, efecto: { abriga: { s: 8, siente: 0.35 }, recobra: 0.1 }, color: 0xeef6ff, forma: "onda" },
  // The trench's (ours): the currents that meet there, and the ink of who hides in the dark.
  { id: "corriente", nombre: "Corriente del abismo", icono: "🌊", da: "Un remolino de agua que se queda 6 s: gasta cada segundo y arrastra a quien lo cruza, que apenas avanza", donde: "lugar", alcanceM: 28, radioM: 11, duraS: 6, cadaS: 1, enfriaS: 22, coste: { energia: 40 }, efecto: { fuerza: 0.3, frena: { s: 1.5, paso: 0.4 } }, color: 0x2f9fd0, forma: "ventisca" },
  { id: "tinta", nombre: "Nube de tinta", icono: "🦑", da: "Tinta que lo tapa todo: a quien alcanza lo deja 3 s sin golpear ni lanzar, y lento", donde: "lugar", alcanceM: 24, radioM: 8, enfriaS: 30, coste: { energia: 40 }, efecto: { calla: 3, frena: { s: 3, paso: 0.6 } }, color: 0x2a2348, forma: "esfera" },
  // The sea floor's Wendigos: nets, teeth and the deep (ours). Lost nets do go on catching for years: ghost fishing.
  { id: "red-perdida", nombre: "Red perdida", icono: "🕸️", da: "Una red a la deriva que se queda 5 s: enreda a quien coge, no lo deja andar y lo gasta cada segundo", donde: "lugar", alcanceM: 28, radioM: 9, duraS: 5, cadaS: 1, enfriaS: 24, coste: { energia: 45 }, efecto: { fuerza: 0.25, frena: { s: 1.2, paso: 0 } }, color: 0x4fb8a0, forma: "espinas" },
  { id: "dentellada", nombre: "Dentellada", icono: "🦈", da: "Unas mandíbulas de tiburón se cierran sobre un sitio: gasta muchísimo a quien pilla", donde: "lugar", alcanceM: 24, radioM: 5, enfriaS: 22, coste: { energia: 45 }, efecto: { fuerza: 2.2 }, color: 0xeef4ea, forma: "esfera" },
  { id: "peso-abismo", nombre: "Peso del abismo", icono: "⚓", da: "La presión del fondo cae a su alrededor: gasta, y nadie anda deprisa ni golpea por un momento", donde: "propio", radioM: 14, enfriaS: 28, coste: { energia: 50 }, efecto: { fuerza: 0.9, frena: { s: 4, paso: 0.4 }, calla: 1 }, color: 0x2f7f8f, forma: "onda" },
  { id: "canto-dugongo", nombre: "Canto del dugongo", icono: "🎵", da: "Los suyos a su alrededor recobran un tercio de su energía", donde: "propio", radioM: 16, enfriaS: 35, coste: { energia: 60 }, efecto: { cura: 0.33 }, color: 0x7fffd0, forma: "onda" },
  { id: "caparazon-carey", nombre: "Caparazón de carey", icono: "🐢", da: "Los suyos a su alrededor sienten solo la mitad de cada golpe durante 7 s", donde: "propio", radioM: 15, enfriaS: 35, coste: { energia: 50 }, efecto: { abriga: { s: 7, siente: 0.5 } }, color: 0xd9a04a, forma: "onda" },
  // The Earth's Wendigo (ours): the jaws of the skull he wears.
  { id: "fauces-tirano", nombre: "Fauces del tirano", icono: "🦖", da: "Unas mandíbulas de tiranosaurio se cierran sobre un sitio: gasta muchísimo a quien pilla y lo deja lento", donde: "lugar", alcanceM: 24, radioM: 5.5, enfriaS: 24, coste: { energia: 45 }, efecto: { fuerza: 2, frena: { s: 2, paso: 0.6 } }, color: 0xe8dcb8, forma: "esfera" },
  // The underground oasis's Wendigos: the water and the fire that made it together (ours).
  { id: "vapor", nombre: "Vapor", icono: "♨️", da: "El agua y el fuego se juntan en una nube que se queda 6 s: quema, y dentro de ella nadie golpea", donde: "lugar", alcanceM: 28, radioM: 10, duraS: 6, cadaS: 1, enfriaS: 28, coste: { energia: 50 }, efecto: { fuerza: 0.25, calla: 1.2 }, color: 0xf3e4da, forma: "ventisca" },
  { id: "arbol-agua", nombre: "Árbol de agua", icono: "🌊", da: "Brota donde está y gotea 6 s: los suyos que siguen a su alrededor recobran energía cada segundo", donde: "propio", radioM: 14, duraS: 6, cadaS: 1, enfriaS: 35, coste: { energia: 60 }, efecto: { cura: 0.06 }, color: 0x5fd8ff, forma: "onda" },
  { id: "coraza-yacare", nombre: "Coraza de yacaré", icono: "🐊", da: "Se cubre de placas: siente solo un tercio de cada golpe y golpea algo más fuerte durante 8 s", donde: "propio", radioM: 0, enfriaS: 40, coste: { energia: 50 }, efecto: { abriga: { s: 8, siente: 0.35 }, furia: { s: 8, fuerza: 1.2 } }, color: 0x4fb0a8, forma: "onda" },
  { id: "lirios-brasa", nombre: "Lirios de brasa", icono: "🌺", da: "Un jardín de lirios que arden 5 s: gasta cada segundo y frena a quien lo cruza", donde: "lugar", alcanceM: 26, radioM: 10, duraS: 5, cadaS: 1, enfriaS: 24, coste: { energia: 45 }, efecto: { fuerza: 0.45, frena: { s: 1.2, paso: 0.6 } }, color: 0xff5a4a, forma: "espinas" },
  { id: "zarpazo-jaguar", nombre: "Zarpazo del jaguar", icono: "🐆", da: "Un jaguar de fuego cae sobre un sitio: gasta muchísimo a quien pilla y lo aturde un momento", donde: "lugar", alcanceM: 24, radioM: 5, enfriaS: 24, coste: { energia: 50 }, efecto: { fuerza: 2, calla: 1 }, color: 0xffa23a, forma: "esfera" },
  // The hero's, at its last level (ours): the four spheres in one.
  { id: "cuatro-elementos", nombre: "Los cuatro elementos", icono: "🌟", da: "Las cuatro esferas a la vez: gasta, frena y aturde a muchos", donde: "lugar", alcanceM: 34, radioM: 16, enfriaS: 40, coste: { energia: 80 }, efecto: { fuerza: 2, frena: { s: 4, paso: 0.5 }, calla: 2 }, color: 0xffd257, forma: "esfera" },
  // The insignias' (one each), by what each animal is known for, and the guardians' (two each). Ours, all of them.
  { id: "piel-dura", nombre: "Piel dura", icono: "🛡️", da: "Pasivo. Siente solo un 70 % de cada golpe", donde: "pasivo", radioM: 0, cadaS: 1, enfriaS: 0, coste: {}, efecto: { abriga: { s: 1.2, siente: 0.7 } }, color: 0xb39a72, forma: "onda" },
  { id: "pisoton", nombre: "Pisotón", icono: "🐘", da: "Golpea el suelo: gasta a quienes tiene alrededor y los deja lentos", donde: "propio", radioM: 13, enfriaS: 22, coste: { energia: 25 }, efecto: { fuerza: 1.1, frena: { s: 3, paso: 0.5 } }, color: 0xb59a78, forma: "onda" },
  { id: "cornada", nombre: "Cornada", icono: "🦏", da: "Una embestida que gasta muchísimo a quien pilla delante y lo aturde", donde: "lugar", alcanceM: 14, radioM: 4, enfriaS: 18, coste: { energia: 25 }, efecto: { fuerza: 2.2, calla: 1.5 }, color: 0x9a948c, forma: "esfera" },
  { id: "rugido", nombre: "Rugido de la manada", icono: "🦁", da: "Pasivo. Los tuyos a su alrededor golpean un 15 % más fuerte", donde: "pasivo", radioM: 16, cadaS: 1, enfriaS: 0, coste: {}, efecto: { anima: { s: 1.2, fuerza: 1.15 } }, color: 0xf0b04a, forma: "onda" },
  { id: "paso-manada", nombre: "Paso de manada", icono: "🐾", da: "Pasivo. Los tuyos a su alrededor andan un 20 % más rápido", donde: "pasivo", radioM: 16, cadaS: 1, enfriaS: 0, coste: {}, efecto: { anima: { s: 1.2, paso: 1.2 } }, color: 0xd8c08a, forma: "onda" },
  { id: "carrera", nombre: "Carrera", icono: "💨", da: "Corre a casi el doble durante 6 s y golpea algo más fuerte", donde: "propio", radioM: 0, enfriaS: 20, coste: { energia: 15 }, efecto: { anima: { s: 6, paso: 1.8 }, furia: { s: 6, fuerza: 1.25 } }, color: 0xffe08a, forma: "onda" },
  { id: "frio-polar", nombre: "Frío polar", icono: "🥶", da: "Pasivo. Los rivales a su alrededor andan un 25 % más despacio", donde: "pasivo", radioM: 15, cadaS: 1, enfriaS: 0, coste: {}, efecto: { frena: { s: 1.2, paso: 0.75 } }, color: 0xbfe6ff, forma: "onda" },
  { id: "canto-ballena", nombre: "Canto de la ballena", icono: "🐋", da: "Pasivo. Los tuyos a su alrededor recobran un 1 % de su energía cada segundo", donde: "pasivo", radioM: 18, cadaS: 1, enfriaS: 0, coste: {}, efecto: { cura: 0.01 }, color: 0x7fc4e8, forma: "onda" },
  { id: "ultrasonido", nombre: "Ultrasonido", icono: "📡", da: "Un pulso de sonido: a quien alcanza lo deja 2,5 s sin golpear ni lanzar", donde: "lugar", alcanceM: 24, radioM: 7, enfriaS: 22, coste: { energia: 25 }, efecto: { fuerza: 0.5, calla: 2.5 }, color: 0xd6e8f2, forma: "esfera" },
  { id: "bandada", nombre: "Bandada", icono: "🕊️", da: "Pasivo. Juntos se protegen: los tuyos a su alrededor sienten un 15 % menos cada golpe", donde: "pasivo", radioM: 15, cadaS: 1, enfriaS: 0, coste: {}, efecto: { abriga: { s: 1.2, siente: 0.85 } }, color: 0xdfe3ea, forma: "onda" },
  { id: "regenera", nombre: "Se regenera", icono: "♻️", da: "Pasivo. Recobra un 2 % de su energía cada segundo, también en pleno combate", donde: "pasivo", radioM: 0, cadaS: 1, enfriaS: 0, coste: {}, efecto: { cura: 0.02 }, color: 0xff9ec0, forma: "onda" },
  { id: "enjambre", nombre: "Enjambre", icono: "🦗", da: "Una nube de bichos que se queda 5 s: gasta cada segundo y frena a quien la cruza", donde: "lugar", alcanceM: 22, radioM: 8, duraS: 5, cadaS: 1, enfriaS: 24, coste: { energia: 30 }, efecto: { fuerza: 0.3, frena: { s: 1.2, paso: 0.7 } }, color: 0x9fb04a, forma: "ventisca" },
  { id: "aguijon", nombre: "Aguijón", icono: "🐝", da: "Un picotazo que gasta mucho a quien pilla y lo deja lento", donde: "lugar", alcanceM: 18, radioM: 3.5, enfriaS: 14, coste: { energia: 15 }, efecto: { fuerza: 1.9, frena: { s: 3, paso: 0.6 } }, color: 0xffc832, forma: "esfera" },
  { id: "zumbido", nombre: "Zumbido", icono: "🐝", da: "Pasivo. Da calor a los tuyos a su alrededor: andan y golpean un 10 % más", donde: "pasivo", radioM: 15, cadaS: 1, enfriaS: 0, coste: {}, efecto: { anima: { s: 1.2, paso: 1.1, fuerza: 1.1 } }, color: 0xf2b632, forma: "onda" },
  { id: "limpieza", nombre: "Limpieza del campo", icono: "🦅", da: "Pasivo. Evita enfermedades: los tuyos a su alrededor recobran un 1 % de su energía cada segundo", donde: "pasivo", radioM: 18, cadaS: 1, enfriaS: 0, coste: {}, efecto: { cura: 0.01 }, color: 0xc9d8a0, forma: "onda" },
  { id: "alarma", nombre: "Grito de alarma", icono: "📣", da: "Pasivo. Avisa a los tuyos a su alrededor: andan un 10 % más rápido y sienten un 10 % menos cada golpe", donde: "pasivo", radioM: 16, cadaS: 1, enfriaS: 0, coste: {}, efecto: { anima: { s: 1.2, paso: 1.1 }, abriga: { s: 1.2, siente: 0.9 } }, color: 0xe6b878, forma: "onda" },
  { id: "llamarada", nombre: "Llamarada", icono: "🔥", da: "Su aliento deja el suelo ardiendo 4 s: gasta cada segundo a quien lo pisa", donde: "lugar", alcanceM: 26, radioM: 9, duraS: 4, cadaS: 1, enfriaS: 20, coste: { energia: 45 }, efecto: { fuerza: 0.6 }, color: 0xff7a2e, forma: "ventisca" },
  { id: "presencia", nombre: "Presencia del guardián", icono: "🐉", da: "Pasivo. Los tuyos a su alrededor golpean un 10 % más fuerte y sienten un 10 % menos", donde: "pasivo", radioM: 20, cadaS: 1, enfriaS: 0, coste: {}, efecto: { anima: { s: 1.2, fuerza: 1.1 }, abriga: { s: 1.2, siente: 0.9 } }, color: 0xffb45a, forma: "onda" },
  { id: "rayo", nombre: "Rayo", icono: "⚡", da: "Un rayo cae sobre un sitio: gasta muchísimo a quien pilla y lo aturde", donde: "lugar", alcanceM: 30, radioM: 5, enfriaS: 18, coste: { energia: 45 }, efecto: { fuerza: 2, calla: 1.5 }, color: 0xdfe6ff, forma: "esfera" },
];

export const hechizo = (id: string): HechizoGuerra | undefined => HECHIZOS.find((h) => h.id === id);

/**
 * WHO CARRIES WHAT (Berón 2026-12-30 15:34): «lo que diferenciaría a un héroe o guardián o insignia o residente es las
 * habilidades que tiene, los residentes (humanos y maestros) tienen el rol, los insignia tienen el rol y un hechizo
 * especial, los guardianes tienen dos hechizos especiales, los wendigos 3 y los héroes 4… lo único que cambiaría son los
 * hechizos especiales (pueden ser activos o pasivos)». The Wendigos' third is their freed form (`FORMA_LIBERADA`), passive.
 * The level each one is learnt at is ours: an insignia's and a guardian's first, from birth.
 */
export const APRENDE = { insignia: [3], guardian: [4, 6], jefe: [2, 5], heroe: [2, 4, 6, 8] } as const;

/** The insignias', by their species (insignias/data/insignias.ts). */
export const HECHIZO_DE_INSIGNIA: Readonly<Record<string, string>> = {
  "pangolin-terrestre": "piel-dura", "elefante-africano": "pisoton", "rinoceronte-negro": "cornada", leon: "rugido", licaon: "paso-manada", guepardo: "carrera",
  morsa: "piel-dura", "oso-polar": "frio-polar", ballena: "canto-ballena", beluga: "ultrasonido", reno: "paso-manada", "zorro-artico": "carrera",
  "pez-borron": "peso-abismo", keratoisis: "bandada", bathypathes: "regenera", "hirondellea-dubia": "enjambre", "gamba-hidrotermal": "vapor", "tiburon-duende": "dentellada",
  abeja: "aguijon", "paloma-migratoria": "bandada", abejorro: "zumbido", mariposa: "polen", "buitre-dorsiblanco": "limpieza", saltamontes: "enjambre",
  "manati-amazonico": "canto-ballena", "caiman-negro": "dentellada", pirarucu: "piel-dura", jaguar: "zarpazo-jaguar", charapa: "caparazon-carey", boto: "ultrasonido",
  proteo: "arbol-agua", ajolote: "regenera", "murcielago-moreno": "ultrasonido", salangana: "bandada", "perrito-pradera": "alarma", conejo: "carrera",
};

/** The guardians', by their model: the dragons and the Ichthyotitan, and each natural catastrophe (which casts them from its base). */
export const HECHIZOS_DE_GUARDIAN: Readonly<Record<string, readonly string[]>> = {
  dragon: ["llamarada", "presencia"],
  "dragon-hielo": ["ventisca", "presencia"],
  "dragon-oasis": ["llamarada", "arbol-agua"],
  ichthyotitan: ["corriente", "presencia"],
  "tiranosaurio-colosal": ["temblor-raices", "presencia"],
  "gigante-sabana": ["rayo", "piel-dura"],
  "gigante-polo": ["frio-polar", "piel-dura"],
  "gigante-aire": ["rayo", "regenera"],
  "gigante-agua": ["peso-abismo", "piel-dura"],
  "gigante-selva": ["cadenas-espinas", "regenera"],
  "gigante-oasis": ["temblor-raices", "piel-dura"],
};

/** The Wendigos' two that are cast, by their light model's id (santuarios-guerra.ts `jefes`.modelo): their land's (the blizzard, the thorns), and one of their own. */
export const HECHIZOS_DE_JEFE: Readonly<Record<string, readonly string[]>> = {
  wendigo: ["ventisca", "hambre"],
  "wendigo-ella": ["ventisca", "astas-hielo"],
  "wendigo-sabana": ["cadenas-espinas", "temblor-raices"],
  "wendigo-sabana-ella": ["cadenas-espinas", "polen"],
  "wendigo-nubes": ["mar-nubes", "lluvia-huesos"],
  "wendigo-nubes-ella": ["mar-nubes", "danza-grullas"],
  "wendigo-mar": ["red-perdida", "dentellada"],
  "wendigo-mar-ella": ["red-perdida", "canto-dugongo"],
  "wendigo-tierra": ["temblor-raices", "fauces-tirano"],
  "wendigo-tierra-ella": ["temblor-raices", "cornada"],
  "wendigo-oasis": ["vapor", "coraza-yacare"],
  "wendigo-oasis-ella": ["vapor", "zarpazo-jaguar"],
};

/** The hero's four, by its sanctuary: its sphere, something for its own, its land's and, at the last level, the four spheres together (ours). At level 1 it has none: it is one more. */
export const HECHIZOS_DE_HEROE: Readonly<Record<string, readonly string[]>> = {
  sabana: ["esfera-tierra", "savia", "cadenas-espinas", "cuatro-elementos"],
  reino: ["esfera-aire", "polen", "ventisca", "cuatro-elementos"],
  "polo-dragon": ["esfera-agua", "manto-escarcha", "ventisca", "cuatro-elementos"],
  fondo: ["esfera-agua", "manto-escarcha", "corriente", "cuatro-elementos"],
  "earth-medium": ["esfera-tierra", "corteza", "temblor-raices", "cuatro-elementos"],
  oasis: ["esfera-fuego", "savia", "vapor", "cuatro-elementos"],
};

/**
 * The final bosses' passive spell (Berón 2026-12-27 12:11: «los wendigos deberían tener el hechizo pasivo de convertirse
 * en su forma liberada… solo lo hagan cuando baje del límite»): nobody casts it. Its rule, limit and power are those of
 * every final boss (modules/jefes/domain/liberacion.ts); here, what the war's panel says of it, and how long after its
 * last blow, given or taken, the fight is over (s): then, once its energy is whole again, it is a man or a woman again.
 */
export const FORMA_LIBERADA = {
  id: "forma-liberada",
  nombre: "Forma liberada",
  icono: "👹",
  da: "Pasivo. Al bajar de la mitad de su energía se libera: la recobra entera y sus golpes y hechizos gastan el doble. No vuelve a su forma humana hasta recuperarse del todo, en paz",
  limite: MEDIA_ENERGIA,
  poder: PODER_LIBERADO,
  calmaS: 8,
} as const;

export const CONJURO = {
  /** Between two spells of the same caster (s). */
  entreS: 1,
  /** Whoever casts by itself (see `Partida.solo`) looks for something to cast this often (s). */
  piensaS: 0.5,
  /** Cast by itself, a spell that gives energy back waits for someone under this share of theirs. */
  curaBajo: 0.6,
} as const;
