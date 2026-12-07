/**
 * The free band above (or between) the sheet's blocks, measured (Berón 2026-11-23: the HUD and panel views leave
 * different room): the tallest screen-wide stretch no block of the sheet covers, in px from the top.
 */
export function sheetBand(): { top: number; bottom: number } | undefined {
  // The drawn challenge (trace-view.ts) takes the sheet's place in sanctuary 3: measured the same way.
  const d = document.querySelector(".trace:not(.hidden)") ?? document.querySelector(".duel:not(.hidden)");
  if (!d) return undefined;
  const h = window.innerHeight;
  const blocks = [...d.querySelectorAll<HTMLElement>(":scope > *, :scope > * > *")].map((e) => shown(e, d)).filter((r) => r.width > 40 && r.height > 8 && r.bottom > 0 && r.top < h);
  const cuts = [0, h];
  for (const r of blocks) cuts.push(Math.max(0, r.top), Math.min(h, r.bottom));
  const ys = [...new Set(cuts)].sort((a, b) => a - b);
  let best = { top: 0, bottom: 0 };
  for (let i = 0; i + 1 < ys.length; i++) {
    const mid = (ys[i]! + ys[i + 1]!) / 2;
    if (blocks.some((r) => r.top <= mid && r.bottom >= mid)) continue;
    // Join the free stretches that touch.
    let j = i;
    while (j + 2 < ys.length && !blocks.some((r) => r.top <= (ys[j + 1]! + ys[j + 2]!) / 2 && r.bottom >= (ys[j + 1]! + ys[j + 2]!) / 2)) j++;
    // The stage is shown above the sheet (or between its head and its body): a band starting in the top half.
    if (ys[i]! < h * 0.5 && ys[j + 1]! - ys[i]! > best.bottom - best.top) best = { top: ys[i]!, bottom: ys[j + 1]! };
  }
  return best.bottom - best.top > 80 ? best : undefined;
}

/**
 * The part of `e` that shows: its box cut by every scrolling or clipping box it is in, up to `root` (the sheet's body
 * scrolls its steps up under its head: those rows are hidden, and counted whole they shrank the free band, so the stage
 * was drawn smaller for a step, Berón 2026-12-07: «me ha dado incluso la impresión de que se encogía»).
 */
function shown(e: Element, root: Element): { top: number; bottom: number; width: number; height: number } {
  const r = e.getBoundingClientRect();
  let top = r.top;
  let bottom = r.bottom;
  for (let p = e.parentElement; p && p !== root.parentElement; p = p.parentElement) {
    if (getComputedStyle(p).overflowY === "visible") continue;
    const c = p.getBoundingClientRect();
    top = Math.max(top, c.top);
    bottom = Math.min(bottom, c.bottom);
  }
  return { top, bottom, width: r.width, height: Math.max(0, bottom - top) };
}
