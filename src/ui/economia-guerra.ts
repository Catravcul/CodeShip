import { CARTA, COCINA, GRUPOS, INGREDIENTES, MICROS, RESTAURANTES, ingrediente, type Grupo } from "@modules/macrocosmos/data/despensa";
import { ECONOMIA, HOSPITAL, PLAZA, SERVICIOS } from "@modules/macrocosmos/data/economia";
import { HORARIO } from "@modules/macrocosmos/data/horario";
import { edificio, rinde, type Precio } from "@modules/macrocosmos/data/ejercito";
import { dieta, leFalta } from "@modules/macrocosmos/domain/despensa";
import { subidos } from "@modules/macrocosmos/domain/visitas";
import { TERMINAL, VEHICULOS } from "@modules/macrocosmos/data/turismo";
import { pagan } from "@modules/macrocosmos/domain/economia";
import type { BandoGuerra, EdificioGuerra, Partida } from "@modules/macrocosmos/domain/partida";

/** The sanctuary's money, restaurant and larder in the war's sheets (docs/design/macrocosmos.md §3.1 and §3.2). */
export const DINERO = "💰";
const alMin = (porHora: number): number => Math.round((porHora * 60) / HORARIO.horaS);
const kilos = (g: number): string => (g < 9950 ? (g / 1000).toFixed(1).replace(".", ",") : String(Math.round(g / 1000)));

/** What of that price of a work is bought outside, beside it: written apart (`ponDinero`), for it changes by the second and the card must stay under the finger. */
export const conDinero = (c: Precio): string => `<span class="gu-precio" data-suple="${Object.entries(c).flat().join(" ")}" title="Lo que falta se compra fuera"></span>`;
export function ponDinero(hoja: Element, p: Partida, b: BandoGuerra): void {
  for (const el of hoja.querySelectorAll<HTMLElement>("[data-suple]")) {
    const x = el.dataset.suple!.split(" ");
    const d = p.compra(b, Object.fromEntries(x.flatMap((k, i) => (i % 2 ? [] : [[k, Number(x[i + 1])]]))) as Precio);
    // (With no terminal there is nowhere to buy it.)
    const texto = d === Infinity ? "sin Terminal" : d ? `+${DINERO}${d}` : "";
    if (el.textContent !== texto) el.textContent = texto;
    el.classList.toggle("falta", d > b.dinero);
  }
}

/** How many visit that building now and what they leave (by the second: a part of its own). */
export function htmlVisitas(p: Partida, b: BandoGuerra, e: EdificioGuerra): string {
  if (e.tipo === TERMINAL.edificio) return htmlVuelos(p, b, e);
  if (e.tipo === VEHICULOS.bomberos.de) return htmlBomberos(p, b, e);
  const s = SERVICIOS[e.tipo];
  if (!s) return "";
  // (The hospital's patients pay no more than their insurance, which all the visitors pay: that is what it earns.)
  const c = e.tipo === HOSPITAL.edificio ? p.cuentas(b).visitas : 0;
  const por = c && p.atiende(e) ? `seguro de ${c}: +${DINERO}${alMin(c * p.seguro(b))}/min` : e.visitas ? `+${DINERO}${alMin(pagan(e.tipo, e.visitas))}/min` : p.enPeligro(b) ? "a salvo mientras os atacan" : !p.atiende(e) ? "sin nadie dentro no hay quien las reciba" : p.terminal(b) ? "van llegando" : "sin Terminal de Vuelo no llega nadie";
  const plaza = e.tipo === PLAZA.edificio ? `<br>🎡 <b>Su plaza</b> · +${(PLAZA.turistas * rinde(e.paso)).toLocaleString("es")} a cada edificio con visitas` : "";
  const v = p.turismo[b.id]!.vehiculos.find((x) => x.de === e.id);
  const lleva = v ? `<br>${VEHICULO[v.tipo]} <b>${VEHICULOS[v.tipo].nombre}</b> · ${v.fase === "casa" ? "en casa" : v.fase === "recoge" ? "va a la Terminal" : v.fase === "vuelve" ? "de vuelta" : `lleva a ${subidos(v)}`}` : "";
  return `<b>${s.icono} Visitas ${e.visitas} de ${p.plazasVisita(b, e)}</b> · ${por}${plaza}${lleva}`;
}
const VEHICULO = { bus: "🚌", ambulancia: "🚑", bomberos: "🚒" } as const;

/** Whether that building has something of who comes and goes to tell (`htmlVisitas`). */
export const cuentaVisitas = (tipo: string): boolean => !!SERVICIOS[tipo] || tipo === TERMINAL.edificio || tipo === VEHICULOS.bomberos.de;

/** What the fire engine is at. */
function htmlBomberos(p: Partida, b: BandoGuerra, e: EdificioGuerra): string {
  const v = p.turismo[b.id]!.vehiculos.find((x) => x.de === e.id);
  // (None for one out of the base while there is one in it.)
  if (!v) return "Su camión de bomberos es el de la base";
  const a = v.fuego && p.edificios.find((x) => x.id === v.fuego!.en);
  const que = a ? `${v.fuego!.echa ? "apaga" : "va a"} ${edificio(a.tipo)!.nombre}` : v.fase === "vuelve" ? "de vuelta" : !p.atiende(e) ? "sin nadie dentro no sale" : p.enPeligro(b) ? "sale cuando os dejen en paz" : "en casa";
  return `<b>${VEHICULO.bomberos} ${VEHICULOS.bomberos.nombre}</b> · ${que}<br>Deja lo que arde a media solidez, gratis`;
}

/** What the terminal has on: its flights, the tourists on their way and, counted apart, who works here from outside. Always as many lines. */
function htmlVuelos(p: Partida, b: BandoGuerra, e: EdificioGuerra): string {
  const t = p.turismo[b.id]!;
  const c = p.cuentas(b);
  const falta = Math.ceil(t.proximoS);
  const vuelo = t.vuelo?.trae ? `llega uno con ${t.vuelo.trae}` : t.vuelo ? "uno en la pista" : p.enPeligro(b) ? "ninguno mientras os atacan" : !p.atiende(e) ? "sin nadie dentro no llegan" : falta ? `el próximo, en ${falta} s` : "espera a que haya sitio";
  const van = t.vehiculos.reduce((s, v) => s + subidos(v), 0);
  return `<b>🛬 Vuelos</b> · ${vuelo}<br><b>🧳 Turistas ${c.visitas}</b> · ${t.enTerminal} en la Terminal, ${van} de camino<br><b>🧰 De fuera, trabajando</b> · ${c.contratados}`;
}

/** The two buttons of the outsiders at a building's posts. */
export function htmlExternos(p: Partida, e: EdificioGuerra): string {
  const t = p.trabajo(e);
  const lleno = t.automatico || t.dentro.length + t.vienen + t.contratados >= t.puestos;
  return `<div class="gu-fila"><button data-contrata="${e.id}"${lleno ? " disabled" : ""}>Pagar a alguien de fuera · ${DINERO}${ECONOMIA.salarioH}/h</button><button data-despide-externo="${e.id}"${t.contratados ? "" : " disabled"}>Se va</button></div>`;
}

const barra = (nombre: string, parte: number, dice: string): string => `<li><span>${nombre}</span><i style="--k:${Math.min(1, parte).toFixed(2)}"></i><b>${dice}</b></li>`;

/** The whole sheet, all of it by the second and with nothing to press. */
export function htmlEconomia(p: Partida, b: BandoGuerra): string {
  const c = p.cuentas(b);
  const d = b.despensa;
  const suyos = p.edificios.filter((e) => e.bando === b.id && e.obra >= 1);
  const servicios = Object.entries(SERVICIOS).map(([tipo, s]) => {
    const es = suyos.filter((e) => e.tipo === tipo);
    const n = es.reduce((k, e) => k + e.visitas, 0);
    const plazas = es.reduce((k, e) => k + p.plazasVisita(b, e), 0);
    return { ...s, hay: es.length > 0, n, plazas, da: pagan(tipo, n) + (tipo === HOSPITAL.edificio ? c.visitas * p.seguro(b) : 0) };
  });
  const que = [...new Set(servicios.map((s) => s.que))].map((q) => servicios.filter((s) => s.que === q).reduce((x, y) => ({ ...x, hay: x.hay || y.hay, n: x.n + y.n, plazas: x.plazas + y.plazas, da: x.da + y.da })));
  const cocinan = suyos.some((e) => RESTAURANTES.includes(e.tipo) && p.atiende(e));
  const estado = !cocinan ? "parado: nadie atiende el Edificio maestro ni el Centro de convivencia" : b.recursos.alimentos >= COCINA.listos ? "hay comida de sobra: los ingredientes se guardan" : "cocina solo lo que permite la despensa";
  const nutre = dieta(d);
  const N: readonly (readonly [keyof typeof nutre, string])[] = [["kcal", "Energía"], ["proteinG", "Proteínas"], ["carbsG", "Hidratos"], ["fatG", "Grasas"], ["fiberG", "Fibra"]];
  return `<h3 class="gu-titulo">${DINERO} ${Math.floor(b.dinero)} <em>+${Math.round(c.entra)}/min de visitas · −${Math.round(c.sale)}/min de sueldos</em></h3>
    <ul class="gu-economia">${que.map((s) => `<li${s.hay ? "" : ` class="no"`}><span>${s.icono} ${s.que[0]!.toUpperCase()}${s.que.slice(1)}</span><small>${s.hay ? `${s.n} de ${s.plazas}, ${s.vienen}` : `falta ${s.que === "ciencias" ? "el Centro de ciencias" : s.que === "salud" ? "el Hospital, que da el seguro de vida" : "el Centro de entrenamiento"}`}</small><b>+${alMin(s.da)}/min</b></li>`).join("")}</ul>
    <p class="gu-texto">${p.terminal(b) ? "" : "🛬 Sin Terminal de Vuelo no llega nadie ni nada de fuera. "}El dinero paga los recursos que falten para construir, una cuadrilla si no hay nadie libre y a quien cubra un puesto.</p>
    <h3 class="gu-titulo">🍽️ Restaurante <em>${estado} · raciones hechas</em></h3>
    <ul class="gu-economia">${CARTA.filter((x) => !x.sobras || d.cocinados[x.id]).map((x) => {
      const falta = leFalta(d, x);
      return `<li${falta.length ? ` class="no"` : ""}><span>${x.icono} ${x.nombre}</span><small>${falta.length ? `falta ${falta.map((i) => ingrediente(i)!.nombre.toLowerCase()).join(", ")}` : ""}</small><b>${d.cocinados[x.id]}</b></li>`;
    }).join("")}</ul>
    <h3 class="gu-titulo">🧺 Despensa <em>kilos de cada ingrediente</em></h3>
    ${(Object.keys(GRUPOS) as Grupo[]).map((g) => `<p class="gu-texto gu-despensa"><b>${GRUPOS[g].nombre}</b>${INGREDIENTES.filter((i) => i.grupo === g).map((i) => `<span>${i.icono} ${i.nombre} <b>${kilos(d.hay[i.id]!)}</b></span>`).join("")}</p>`).join("")}
    <h3 class="gu-titulo">💚 Nutrición <em>${d.nutridos >= 1 ? `${p.comensales(b)} personas comen bien` : d.nutridos > 0.5 ? "empieza a faltar comida" : "hay hambre: se recuperan más despacio"}</em></h3>
    <ul class="gu-economia gu-nutre">${N.map(([k, n]) => barra(n, nutre[k] * d.nutridos, `${Math.round(nutre[k] * d.nutridos * 100)} %`)).join("")}</ul>
    ${([["vitamina", "Vitaminas"], ["mineral", "Minerales"]] as const).map(([q, n]) => `<p class="gu-texto gu-despensa"><b>${n}</b>${MICROS.filter((m) => m.que === q).map((m) => `<span>${m.nombre} <b>${Math.round(nutre[m.id] * d.nutridos * 100)} %</b></span>`).join("")}</p>`).join("")}
    <p class="gu-texto">De lo que necesita un adulto al día.</p>`;
}
