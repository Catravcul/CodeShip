import { ChoreRun, type Chore } from "@modules/chores/domain/chore";
import type { Answer } from "@modules/mind-duel/domain/exercise";
import { compoundForChore } from "@modules/aerial-sanctuary/data/retos-trazos";
import type { DuelView, SessionText } from "./duel-view";
import { openTraceChallenge, type TraceView } from "./trace-view";

/**
 * A machine's or a post's challenge on the challenges' sheet (the same as on board): a traced compound if the chore has
 * one, else its steps; `beat(index, part)` at each step answered right (to act it out), `done(ok)` when it closes. Shared
 * by the 2/3's scene and the escenarios loaded on their own (src/escena-suelta.ts).
 */
export function abrirRetoHoja(v: { readonly duel: DuelView; readonly trace: TraceView; readonly sheet: SessionText }, chore: Chore, beat: (index: number, part: number) => void, done: (ok: boolean) => void): void {
  const { duel, trace } = v;
  const compound = compoundForChore(chore.id);
  if (compound) return openTraceChallenge(trace, chore, compound, beat, done);
  const run = new ChoreRun(chore);
  const seen = new Map<number, number>();
  duel.onClose = () => {
    duel.onClose = undefined;
    duel.onRightPick = undefined;
    done(run.status === "done");
  };
  duel.show(
    {
      get current() {
        return run.current;
      },
      get progress() {
        return run.step;
      },
      goal: run.steps,
      get lives() {
        return run.mistakesLeft;
      },
      maxLives: run.maxMistakes,
    },
    { ...v.sheet, title: chore.title },
    (ans: Answer) => {
      const index = run.step;
      const ok = run.submit(ans);
      if (ok) {
        // The parts of an order not yet seen step by step, then the rest.
        const ex = chore.exercises[index]!;
        const parts = ex.kind === "order" ? ex.solution.length : 1;
        for (let p = seen.get(index) ?? 0; p < parts; p++) beat(index, p);
        seen.set(index, parts);
      }
      return { ok };
    },
  );
  duel.onRightPick = (id, slot) => {
    const index = run.step;
    if (run.current?.id !== id) return;
    const from = seen.get(index) ?? 0;
    for (let p = from; p <= slot; p++) beat(index, p);
    seen.set(index, Math.max(from, slot + 1));
  };
}

