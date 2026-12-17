import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";

/**
 * HOW EACH ANIMAL OF THE AMAZON SELVA (Mamirauá, sanctuary 1) TREATS A PERSON (K4; fauna/domain/ataque-humano.ts;
 * reglas.md §1.8). Real behaviour with its source; the warning and charge distances are ours (licencia, said in the
 * source line). Most flee: the manatee, hunted for centuries, the uakari, the capybara into the water, the turtle and
 * the pirarucu diving. The boto is curious and stays. Only three can attack, and rarely: the black caiman (a predator of
 * whatever comes to the water's edge, people included), the jaguar (cornered, with cubs, or very rarely as prey) and the
 * green anaconda (very rarely).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const NO = { aviso: "", ataque: "", dano: { kind: "contusion" as const, severidad: 0 } };

export const TRATOS_SELVA: Readonly<Record<string, TratoHumano>> = {
  "caiman-negro": {
    sinMotivo: "tolera", motivos: ["presa", "crias"], medios: ["agua"], avisoM: 15, ataqueM: 5, avisoS: 3, cargaMs: 8, faroles: 0,
    aviso: "sisea con la boca abierta junto a su montículo de hojas", acecho: "se hunde y solo asoman sus ojos, que se acercan sin ruido a la orilla",
    ataque: "sale del agua de un golpe y te muerde", dano: { kind: "herida", severidad: 0.6, mordedura: true },
    acoso: { golpes: 5, cadenciaS: 2, como: "te sujeta con las mandíbulas y tira de ti hacia el agua, sacudiéndote", despues: "vigila", vigilaS: 60 }, hambrePresa: 0.5,
    fuente: `${W("Black_caiman")} (de vez en cuando caza personas: casos mal documentados pero a menudo mortales por su tamaño); Haddad y Fonseca 2011, «A fatal attack on a child by a black caiman (Melanosuchus niger)», Wilderness and Environmental Medicine 22: 62; la hembra guarda el nido y las crías; distancias, licencia`,
    reality: "real",
  },
  jaguar: {
    sinMotivo: "huye", motivos: ["crias", "acorralado", "presa"], medios: ["tierra", "agua"], avisoM: 30, ataqueM: 8, avisoS: 5, cargaMs: 14, faroles: 1,
    aviso: "gruñe con las orejas atrás y enseña los colmillos", acecho: "se agacha entre las raíces y avanza sin quitarte la vista",
    ataque: "salta sobre ti y te muerde la cabeza", dano: { kind: "herida", severidad: 0.65, mordedura: true },
    acoso: { golpes: 4, cadenciaS: 2.5, como: "te sujeta por la nuca con los colmillos y no te suelta", despues: "vigila", vigilaS: 45 }, hambrePresa: 0.85,
    juego: "se revuelca a tu lado y te da topetazos con la cabeza", carino: "frota la mejilla contra ti y te saluda con un resoplido suave (no ronronea: ruge)",
    fuente: `${W("Jaguar")} (evita a la gente; ataca sobre todo si lo acorralan, lo hieren o defiende a sus cachorros; muy rara vez caza a una persona); Neto, Garrone Neto y Haddad 2011, «Attacks by jaguars (Panthera onca) on humans in central Brazil», Wilderness and Environmental Medicine 22: 130 (muerde la cabeza y la nuca, como a sus presas); distancias, licencia`,
    reality: "real",
  },
  anaconda: {
    sinMotivo: "tolera", motivos: ["presa", "acorralado"], medios: ["agua"], avisoM: 6, ataqueM: 2, avisoS: 3, cargaMs: 3, faroles: 0,
    aviso: "sisea fuerte y echa atrás la cabeza en S", acecho: "se queda inmóvil en el agua con los ojos y la nariz fuera, y se acerca despacio",
    ataque: "golpea, te muerde y te envuelve con su cuerpo", dano: { kind: "herida", severidad: 0.5, mordedura: true },
    acoso: { golpes: 4, cadenciaS: 3, como: "te aprieta en sus anillos cada vez que sueltas el aire", despues: "vigila", vigilaS: 30 }, hambrePresa: 0.95,
    fuente: `Rivas 2015, «Natural history of the green anaconda» (acecha en el agua y caza por constricción presas de hasta su propio peso; los ataques a personas son rarísimos y casi siempre cuando se la molesta o se la coge); ${W("Green_anaconda")}; distancias, licencia`,
    reality: "real",
  },
  boto: {
    sinMotivo: "tolera", motivos: [], medios: ["agua"], avisoM: 10, ataqueM: 1, avisoS: 5, cargaMs: 6, faroles: 0, ...NO,
    juego: "nada a tu alrededor, gira el cuello para mirarte y te empuja con el rostro", carino: "se queda a tu lado y te roza con la aleta",
    fuente: `${W("Amazon_river_dolphin")} (muy curioso y sin miedo a lo desconocido; se acerca a los barcos y a los bañistas)`,
    reality: "real",
  },
  "manati-amazonico": {
    sinMotivo: "huye", motivos: [], medios: ["agua"], avisoM: 30, ataqueM: 1, avisoS: 5, cargaMs: 2, faroles: 0, ...NO,
    carino: "sube a respirar a tu lado, tranquilo",
    fuente: `${W("Amazonian_manatee")} (lento y dócil; cazado siglos con arpones y redes, huye y se esconde bajo el agua)`,
    reality: "real",
  },
  "uacari-blanco": {
    sinMotivo: "huye", motivos: [], medios: ["tierra"], avisoM: 30, ataqueM: 1, avisoS: 5, cargaMs: 5, faroles: 0, ...NO,
    carino: "baja a una rama cerca de ti y te mira con su cara roja",
    fuente: `${W("Bald_uakari")} (cazado y amenazado; se va por las copas)`,
    reality: "real",
  },
  capibara: {
    sinMotivo: "huye", motivos: [], medios: ["tierra", "agua"], avisoM: 25, ataqueM: 1, avisoS: 5, cargaMs: 9, faroles: 0, ...NO,
    carino: "se tumba a tu lado y deja que lo rasques",
    fuente: `${W("Capybara")} (ladra la alarma y el grupo huye al agua; donde no se le caza es muy manso)`,
    reality: "real",
  },
  charapa: {
    sinMotivo: "huye", motivos: [], medios: ["tierra", "agua"], avisoM: 20, ataqueM: 1, avisoS: 5, cargaMs: 1, faroles: 0, ...NO,
    fuente: `${W("Arrau_turtle")} (se lanza al agua y bucea; sus huevos y ella misma, cazados por la gente)`,
    reality: "real",
  },
  hoatzin: {
    sinMotivo: "huye", motivos: [], medios: ["tierra"], avisoM: 15, ataqueM: 1, avisoS: 5, cargaMs: 4, faroles: 0, ...NO,
    fuente: `${W("Hoatzin")} (sisea y gruñe y se aparta torpe por las ramas; los pollos se tiran al agua)`,
    reality: "real",
  },
  pirarucu: {
    sinMotivo: "huye", motivos: [], medios: ["agua"], avisoM: 10, ataqueM: 1, avisoS: 5, cargaMs: 3, faroles: 0, ...NO,
    fuente: `${W("Arapaima_gigas")} (se hunde; muy pescado, en Mamirauá su pesca se cuenta y se limita)`,
    reality: "real",
  },
};
