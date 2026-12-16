import { onLand } from "@modules/sanctuary-one/data/site";
import type { Body } from "@modules/aerial-sanctuary/domain/walk";
import type { Instance } from "@modules/sanctuary-one/data/layout";
import type { TratoAhora, Wildlife } from "@modules/sanctuary-one/application/wildlife";
import { model } from "@modules/sanctuary-one/data/catalog";
import { escalaFuera } from "@modules/sanctuary-one/data/overrides";
import { NAMES } from "@modules/sanctuary-one/data/rasgos";
import { PODEROSOS } from "@modules/sanctuary-one/data/poderosos";
import { TRATOS_S1 } from "@modules/sanctuary-one/data/tratos-humano";
import { TratosHumano, type AnimalCerca, type PasoTratos } from "@modules/fauna/application/tratos-humano";
import type { Health } from "@modules/medical/domain/health";

/**
 * K4 in sanctuary 1 (fauna/application/tratos-humano.ts with data/tratos-humano.ts): the wild animals near Doménica
 * treat her as their real kind would. The polar bear mother huffs over her cubs, the musk ox snorts and paws the
 * ground if she comes too close, the starving bear stalks her; the warning stands in the corner while it lasts and she
 * can back off, or raise its bond (caring for it, the friendly duel of s1-poderosos.ts: the powerful ones' bonds are
 * their species' here), and from 0,6 it lets her be and plays, from 0,9 it nuzzles her. A blow is a bruise or a wound
 * in her health (medical/domain/health.ts), to treat.
 */
export interface Vinculos {
  vinculo(id: string): number;
  readonly superados: ReadonlySet<string>;
}

/** Animals more than this above or below her (she up a tree, it in the sea under the ice) leave her be, m. */
const ALTO_M = 6;

export class TratosS1 {
  private readonly t = new TratosHumano(
    TRATOS_S1,
    NAMES,
    (sp) => (PODEROSOS.some((p) => p.especie === sp) ? "con vínculo no te atacaría: cuídale o el duelo amistoso" : undefined),
    // Its habitat: a land animal stays on the ice and the land, a swimmer in the sea.
    (sp, p) => {
      const m = TRATOS_S1[sp]?.medios ?? [];
      if (m.includes("tierra") && m.includes("agua")) return true;
      return m.includes("tierra") ? onLand(p.x, p.z) : !onLand(p.x, p.z);
    },
  );
  private readonly aviso: HTMLElement;
  private ultimo?: PasoTratos;

  constructor(
    ui: HTMLElement,
    private readonly animals: readonly Instance[],
    private readonly wild: Wildlife,
    private readonly vinculos: Vinculos,
    private readonly health: Health,
    private readonly say: (text: string, seconds?: number) => void,
  ) {
    // A standing corner line (ui/corner-hud.ts moves `.hud-aviso` there), in a warm red while an animal warns her.
    this.aviso = document.createElement("div");
    this.aviso.className = "s1-trato hud-aviso hidden";
    this.aviso.setAttribute("role", "alert");
    this.aviso.style.color = "#ffb3a6";
    ui.appendChild(this.aviso);
  }

  /** The species' bond with her: its powerful one's (overcome: 1). */
  vinculo(especie: string): number {
    let v = 0;
    for (const p of PODEROSOS) if (p.especie === especie) v = Math.max(v, this.vinculos.superados.has(p.id) ? 1 : this.vinculos.vinculo(p.id));
    return v;
  }

  /** Each frame before the animals move; `quieto`: a challenge or a duel is on (nobody attacks then). */
  frame(dt: number, body: Body, quieto: boolean, seDefiende = false): void {
    if (quieto) {
      this.t.calma();
      this.wild.tratos = new Map();
      this.aviso.classList.add("hidden");
      return;
    }
    const near: AnimalCerca[] = [];
    const byId = new Map<number, Instance>();
    for (let id = 0; id < this.animals.length; id++) {
      const it = this.animals[id]!;
      const a = this.wild.get(it);
      const sp = it.life?.species;
      if (!a || !sp || a.scale <= 0 || a.stage === "cria" || a.viaje) continue;
      const escala = escalaFuera(model(it.model));
      if (Math.abs(a.x - body.x) > this.t.alcance(sp, escala) || Math.abs(a.z - body.z) > this.t.alcance(sp, escala) || Math.abs(a.y - body.y) > ALTO_M * escala) continue;
      byId.set(id, it);
      near.push({ id, especie: sp, x: a.x, z: a.z, escala, vinculo: this.vinculo(sp), conCrias: this.wild.conCrias(it), hambre: this.wild.needsOf(it)?.hunger, radio: (model(it.model).size.z * a.scale) / 2 });
    }
    const r = this.t.paso(dt, { x: body.x, z: body.z, medio: body.motion === "agua" ? "agua" : "tierra", seDefiende }, near);
    this.ultimo = r;
    const tratos = new Map<Instance, TratoAhora>();
    for (const [id, acc] of r.acciones) tratos.set(byId.get(id)!, acc);
    this.wild.tratos = tratos;
    for (const g of r.golpes) if (g.dano.severidad > 0) this.health.add(g.dano.kind, g.dano.severidad, g.causa, !!g.dano.mordedura);
    if (r.mensajes.length) this.say(r.mensajes[r.mensajes.length - 1]!, 5);
    this.aviso.textContent = r.aviso ? `⚠ ${r.aviso}` : "";
    this.aviso.classList.toggle("hidden", !r.aviso);
  }

  /** The tests' hook: the last step and each one's state. */
  get paso(): PasoTratos | undefined {
    return this.ultimo;
  }
  estado(it: Instance) {
    return this.t.estado(this.animals.indexOf(it));
  }
}
