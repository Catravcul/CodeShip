/** So far apart, at least, the signs of the groups of animals on the war's round map (px of its canvas): one tells each from the next. */
export const SIGNO_PX = 11;

/** Pushes those that lie on each other apart, each as little as it can, always to the same places. */
export function aparta(qs: readonly { x: number; z: number }[], entre: number): void {
  for (let vuelta = 0; vuelta < 24; vuelta++) {
    let quietos = true;
    qs.forEach((a, i) => {
      for (const b of qs.slice(i + 1)) {
        const d = Math.hypot(b.x - a.x, b.z - a.z);
        if (d >= entre - 0.01) continue;
        quietos = false;
        const [ux, uz] = d > 0.01 ? [(b.x - a.x) / d, (b.z - a.z) / d] : [Math.cos(i), Math.sin(i)];
        const k = (entre - d) / 2;
        (a.x -= ux * k), (a.z -= uz * k), (b.x += ux * k), (b.z += uz * k);
      }
    });
    if (quietos) return;
  }
}
