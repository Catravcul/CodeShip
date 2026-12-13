import { BALANCE_S2, CONSOLA_PLANTA, RESIDENTES_S2 } from "@modules/aerial-sanctuary/data/fondo-marino";
import { plantaEnMundo } from "@modules/aerial-sanctuary/data/planta-s2";
import { LUZ, balanceEnHora } from "@modules/aerial-sanctuary/domain/autosustento-s2";
import { energiaS2 } from "@modules/aerial-sanctuary/domain/planta-nuclear";
import { PLANTA_NUCLEAR } from "@modules/aerial-sanctuary/data/planta-nuclear";

/**
 * THE PLANT'S CONSOLE IN SANCTUARY 2 (D103, T80; relevo de T65: «llevar en vivo el balance de la planta (O2, agua, kWh)
 * a un panel»): standing at the console of the Planta de autosustento (data/fondo-marino.ts CONSOLA_PLANTA), its card
 * shows the balance of this hour (domain/autosustento-s2.ts balanceEnHora), like the census board: never a modal at a
 * door (Berón: «en su consola»). It refreshes every game minute.
 */
const n1 = (v: number) => (Math.round(v * 10) / 10).toLocaleString("es-ES");
const n2 = (v: number) => (Math.round(v * 100) / 100).toLocaleString("es-ES");
const n0 = (v: number) => Math.round(v).toLocaleString("es-ES");

export class S2ConsolaPlanta {
  readonly card = document.createElement("div");
  private readonly at: { x: number; y: number; z: number };
  private key = "";
  near = false;

  constructor(ui: HTMLElement, hx: number, hz: number) {
    const P = plantaEnMundo(hx, hz);
    const p = P.piezas.find((q) => q.id === CONSOLA_PLANTA.id)!;
    this.at = { x: p.wx, y: P.y, z: p.wz };
    this.card.className = "cab-machine s3-censo s2-consola hidden";
    this.card.setAttribute("role", "region");
    this.card.setAttribute("aria-label", CONSOLA_PLANTA.nombre);
    ui.appendChild(this.card);
  }

  update(body: { x: number; y: number; z: number }, hora: number): void {
    this.near = Math.hypot(body.x - this.at.x, body.z - this.at.z) < 2.6 && Math.abs(body.y - this.at.y) < 1.2;
    const key = this.near ? String(Math.floor(hora * 60)) : "";
    if (key === this.key) return;
    this.key = key;
    this.card.classList.toggle("hidden", !this.near);
    if (this.near) this.card.innerHTML = consolaHtml(hora);
  }
}

/** The console's screens at `hora` (0–24). */
export function consolaHtml(hora: number): string {
  const B = BALANCE_S2;
  const v = balanceEnHora(B, hora);
  const hh = Math.floor(hora) % 24;
  const mm = Math.floor((hora * 60) % 60);
  const neto = v.o2.plantas + v.o2.electrolisis - v.o2.respiran;
  // T97 (D125): who gives the power: the plant's microreactor (domain/planta-nuclear.ts energiaS2).
  const E = energiaS2(B, PLANTA_NUCLEAR.microrreactorMWe.value * 1000);
  return `<div class="cm-head"><b>${CONSOLA_PLANTA.nombre}</b><small>Planta de autosustento · ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · ${RESIDENTES_S2.value} residentes · LED ${v.luz ? "encendidos" : "apagados"} (de ${LUZ.desde}:00 a ${(LUZ.desde + LUZ.horas) % 24}:00)</small></div>
<div class="cz-body">
<h4>Oxígeno ahora (kg/h)</h4><ul class="cz-list">
<li><span>Respiran: <b class="cz-n">${n2(v.o2.respiran)}</b></span></li>
<li><span>Plantas y espirulina: <b class="cz-n">${n2(v.o2.plantas)}</b>${v.luz ? "" : " <small>(de noche no dan)</small>"}</span></li>
<li><span>Electrolizador: <b class="cz-n">${n2(v.o2.electrolisis)}</b></span></li>
<li><span>Tanque de O₂: <b class="cz-n">${n1(v.o2.tanque)} kg</b> <small>${neto >= 0 ? `se llena ${n2(neto)} kg/h` : `cubre ${n2(-neto)} kg/h`}</small></span></li>
</ul>
<h4>Agua ahora (kg/h)</h4><ul class="cz-list">
<li><span>Usan: <b class="cz-n">${n2(v.agua.usan)}</b> · recuperada: <b class="cz-n">${n2(v.agua.recupera)}</b> (${n0(B.recuperaAgua * 100)} %)</span></li>
<li><span>Al electrolizador: <b class="cz-n">${n2(v.agua.electrolisis)}</b> · desalada del mar: <b class="cz-n">${n2(v.agua.osmosis)}</b></span></li>
</ul>
<h4>Energía</h4><ul class="cz-list">
<li><span>Ahora: <b class="cz-n">${n1(v.kw.electrolisis + v.kw.osmosis)} kW</b> <small>(electrolizador ${n1(v.kw.electrolisis)}, ósmosis ${n2(v.kw.osmosis)})</small></span></li>
<li><span>Hoy desde las 0:00: <b class="cz-n">${n0(v.kwhHoy)} kWh</b> de ${n0(B.electrolisisKwh + B.osmosisKwh)} al día</span></li>
<li><span>La da la planta nuclear (tras su compuerta): el microrreactor eVinci, <b class="cz-n">${n0(E.daKw)} kW</b>; la nave usa <b class="cz-n">${n0(E.usaKw)} kW</b> de media (${n0(E.parte * 100)} %: ${E.cargas.map((c) => `${c.nombre.split(" (")[0]} ${n0(c.kw)}`).join(", ")})</span></li>
</ul>
<p class="cz-note"><small>El día: O₂ ${n1(B.o2.necesita)} kg (plantas ${n1(B.o2.cultivos)}, espirulina ${n1(B.o2.espirulina)}, electrólisis ${n1(B.o2.electrolisis)}); CO₂ ${n1(B.co2.exhala)} kg, el depurador quita ${n1(B.co2.depurador)}. Fuentes: NASA BVAD, ECLSS de la ISS, Cold Sanctuary.</small></p>
</div>`;
}
