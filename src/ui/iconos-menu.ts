/**
 * THE MENUS' GLYPHS (Berón 2026-12-26, docs/design/referencias/menus/): solid gold drawings, 24 × 24, painted with
 * currentColor. Apart from the game's line icons (icons.ts, with its own catalogue): these are only the start pages'.
 */
const relleno = (d: string) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
const linea = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/** The eight-pointed star shared by the compass and the protagonists' emblems. */
const estrella8 = '<path fill="currentColor" stroke="none" d="M12 2.5l1.6 7.1 5-3.2-3.2 5 7.1 1.6-7.1 1.6 3.2 5-5-3.2L12 23.5l-1.6-7.1-5 3.2 3.2-5L1.5 13l7.1-1.6-3.2-5 5 3.2z" transform="translate(1.2 .6) scale(.9)"/>';

export const GLIFO = {
  /** The brand: the tree with its roots, in its ring. */
  marca: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><circle cx="32" cy="32" r="29.5" stroke-width="1.6"/><circle cx="32" cy="32" r="26.5" stroke-width=".7" opacity=".6"/><path stroke-width="3.6" d="M32 48V30"/><path stroke-width="2.2" d="M32 34c-2-6-8-7-12-11M32 33c2-6 8-7 12-11M32 30c0-6-3-9-5-14M32 28c0-5 3-8 5-12M25 27c-4 0-8 1-11 3M39 27c4 0 8 1 11 3"/><path stroke-width="1.8" d="M32 47c-3 4-8 4-12 7M32 47c3 4 8 4 12 7M32 47v9M30 47c-5 1-10 0-14 2M34 47c5 1 10 0 14 2"/><g fill="currentColor" stroke="none"><circle cx="19" cy="21" r="3.4"/><circle cx="45" cy="21" r="3.4"/><circle cx="26" cy="14" r="3.6"/><circle cx="38" cy="14" r="3.6"/><circle cx="32" cy="11" r="3"/><circle cx="13" cy="30" r="3"/><circle cx="51" cy="30" r="3"/><circle cx="24" cy="24" r="2.6"/><circle cx="40" cy="24" r="2.6"/><circle cx="32" cy="20" r="3.4"/><circle cx="18" cy="35" r="2.2"/><circle cx="46" cy="35" r="2.2"/></g></svg>`,
  arbol: relleno('<path d="M12 2.2c2.3 0 4 1.3 4.5 3 2.4.1 4.3 1.8 4.3 4 0 2.3-2 4.1-4.5 4.1-.8 0-1.6-.2-2.2-.5-.3 1-.4 2-.4 3.2 0 1.9.9 3.3 3.3 4.800H7c2.4-1.5 3.3-2.9 3.3-4.8 0-1.2-.1-2.2-.4-3.2-.6.3-1.4.5-2.2.5-2.5 0-4.5-1.8-4.5-4.1 0-2.2 1.9-3.9 4.3-4 .5-1.7 2.2-3 4.5-3z"/>'),
  hoja: relleno('<path d="M20.500 3C10 3 4.500 7.500 4.500 14c0 1.500.3 2.800 1 4l-2 3 1.500 1 2-3c1.200.700 2.500 1 4 1C18 20 21 13 20.500 3zM8 17c1.500-4 4-7 8-9.500C13.500 11 11 14 8 17z"/>'),
  copo: linea('<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.500L12 6l2.5-2.500M9.5 20.500L12 18l2.5 2.500M3.6 10.500l3.4-1-.9-3.400M20.4 13.500l-3.4 1 .9 3.400M20.4 10.500l-3.4-1 .9-3.400M3.6 13.500l3.4 1-.9 3.4"/>'),
  espadas: linea('<path d="M4 3l11.5 12.500M20 3L8.5 15.500M4 3l1 3.500L15 17M20 3l-1 3.500L9 17M12.5 18.500l5-5M11.5 18.500l-5-5M16 17l4 4M8 17l-4 4"/>'),
  cubo: linea('<path d="M12 2.500l8.5 4.800v9.400L12 21.500l-8.5-4.800V7.300zM3.5 7.300L12 12l8.5-4.700M12 12v9.5"/>'),
  brujula: linea(`<circle cx="12" cy="12" r="10"/><path fill="currentColor" stroke="none" d="M12 3.500l1.9 6.6 6.6 1.9-6.6 1.900L12 20.500l-1.9-6.600L3.5 12l6.6-1.900z"/><circle cx="12" cy="12" r="6" stroke-width=".8"/>`),
  libro: linea('<path d="M12 6.500C10 4.8 7 4.3 3 4.500v14c4-.2 7 .3 9 2 2-1.7 5-2.2 9-2v-14c-4-.2-7 .3-9 2zM12 6.500v14"/>'),
  globo: linea('<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.500c3.2 3 4.3 6 4.3 9.500s-1.1 6.5-4.3 9.500c-3.2-3-4.3-6-4.3-9.500S8.8 5.5 12 2.500z"/>'),
  ola: linea('<path d="M2 8c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2M2 13c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2M2 18c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2"/>'),
  lugar: relleno('<path fill-rule="evenodd" d="M12 1.800a7 7 0 0 1 7 7c0 4.700-4.300 9.400-7 13.400-2.700-4-7-8.700-7-13.400a7 7 0 0 1 7-7zm0 4.200a2.800 2.800 0 1 0 0 5.600 2.800 2.800 0 0 0 0-5.600z"/>'),
  montes: relleno('<path d="M1.500 20L9 6l4 7 2.500-4L22.500 20zM7.600 11.600L9 13l1.500-1.300L9 9z"/>'),
  // The elements.
  agua: relleno('<path fill="#5db8f2" d="M12 2c4 5.3 6.5 8.6 6.5 12.200A6.4 6.4 0 0 1 12 21.500a6.4 6.4 0 0 1-6.5-7.300C5.5 10.6 8 7.3 12 2z"/><path fill="#d8f1ff" d="M8.6 14.500c.2 2 1.3 3.2 3 3.6-2.6.6-4.4-1.2-3-3.600z"/>'),
  aire: linea('<g stroke="#bfe0ee"><path d="M2.5 9h11.200a2.8 2.8 0 1 0-2.7-3.600M2.5 12.500h16a2.7 2.7 0 1 1-2.6 3.500M2.5 16h8a2.5 2.5 0 1 1-2.4 3.2"/></g>'),
  fuego: relleno('<path fill="#f0632f" d="M12.5 1.800c.6 4 5.9 6.2 5.9 12a6.5 6.5 0 0 1-6.4 7.7 6.5 6.5 0 0 1-6.4-6.900c0-3 1.7-4.6 2.5-7 1.2.8 1.8 1.9 2 3.2 1.7-2.2 2.6-5 2.4-9z"/><path fill="#ffc65a" d="M12.3 11.500c.4 2 2.7 3 2.7 5.700a3 3 0 0 1-3 3.1 3 3 0 0 1-3-3.200c0-1.5.9-2.2 1.3-3.5.6.4.9.9 1 1.5.6-1 1-2.2 1-3.600z"/>'),
  nucleo: linea('<g stroke="#c9b6f2"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2.5" fill="#c9b6f2"/></g>'),
  espacio: relleno('<path fill="#eaf0ff" d="M12 1.500l2 8.5 8.5 2-8.5 2-2 8.5-2-8.500L1.5 12 10 10z"/>'),
  sol: linea('<g stroke="#ffc83d" stroke-width="2"><circle cx="12" cy="12" r="4.6" fill="#ffc83d"/><path d="M12 1.800v2.700M12 19.500v2.700M1.8 12h2.700M19.5 12h2.700M4.8 4.800l1.9 1.900M17.3 17.300l1.9 1.900M19.2 4.800l-1.9 1.900M6.7 17.300l-1.9 1.9"/></g>'),
  // The catalogues.
  huella: relleno('<ellipse cx="5" cy="11" rx="2.2" ry="2.9" transform="rotate(-18 5 11)"/><ellipse cx="9.3" cy="6.5" rx="2.2" ry="3.1"/><ellipse cx="14.7" cy="6.5" rx="2.2" ry="3.1"/><ellipse cx="19" cy="11" rx="2.2" ry="2.9" transform="rotate(18 19 11)"/><path d="M12 11.500c2.7 0 6 3.6 6 6.3 0 1.9-1.3 2.7-2.9 2.7-1.3 0-2-.6-3.1-.6s-1.8.6-3.1.6c-1.6 0-2.9-.8-2.9-2.7 0-2.7 3.3-6.3 6-6.300z"/>'),
  dado: relleno('<path fill-rule="evenodd" d="M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm2 3.300a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400zm8 0a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400zm-4 4a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400zm-4 4a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400zm8 0a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400z"/>'),
  persona: relleno('<circle cx="12" cy="7.2" r="4.7"/><path d="M3.5 21.500c0-5 3.3-8 8.5-8s8.5 3 8.5 8z"/>'),
  escudo: relleno('<path fill-rule="evenodd" d="M12 1.500l9 3.200v6.800c0 5-3.600 9-9 11-5.400-2-9-6-9-11V4.700zM12 6l-1.500 4-4 1.500 4 1.500L12 17l1.500-4 4-1.500-4-1.500z"/>'),
  edificio: relleno('<path d="M12 2l10 5v2H2V7zM4 10.500h3V18H4zm4.5 0h3V18h-3zm4.2 0h3V18h-3zm4.3 0h3V18h-3zM2 19.300h20V22H2z"/>'),
  // Guerras.
  corona: relleno('<path d="M2.5 7l5 4L12 4l4.5 7 5-4-1.8 10.500H4.300zM4.3 19h15.400v2H4.300z"/>'),
  insignia: linea('<rect x="3" y="3" width="18" height="18" rx="4"/><path fill="currentColor" stroke="none" d="M12 6.500l1.6 3.7 4 .4-3 2.7.9 4L12 15.200l-3.5 2.1.9-4-3-2.7 4-.4z"/>'),
  robot: linea('<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M1.8 12v4M22.2 12v4M9 16h6"/><circle cx="12" cy="3.3" r="1.2" fill="currentColor"/><circle cx="8.7" cy="12.3" r="1.2" fill="currentColor"/><circle cx="15.3" cy="12.3" r="1.2" fill="currentColor"/>'),
  grupo: relleno('<circle cx="8" cy="8" r="3.5"/><circle cx="16.5" cy="8.5" r="3"/><path d="M1.5 20c0-4.3 2.5-7 6.5-7s6.5 2.7 6.5 7zM15.8 20c0-2.8-.8-5-2.2-6.6.8-.4 1.8-.6 2.9-.6 3.7 0 6 2.6 6 7.200z"/>'),
  reloj: linea('<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2.5"/>'),
  mapa: linea('<circle cx="12" cy="12" r="9.5"/><path d="M7 13.500a5 5 0 0 1 8.5-4.800M17 10.500a5 5 0 0 1-8.5 4.800M15.7 5.500v3.300h-3.300M8.3 18.500v-3.300h3.3"/>'),
  mas: linea('<path d="M12 4v16M4 12h16"/>'),
  papelera: linea('<path d="M4 6.500h16M9 6.500V4h6v2.500M6 6.500l1 14h10l1-14M10 10v7M14 10v7"/>'),
  // The protagonists' emblems.
  ojo: linea(`<circle cx="12" cy="12" r="10.5" stroke-width="1"/>${estrella8}<circle cx="12" cy="12" r="2.6" fill="#1a1408" stroke="none"/>`),
  estrella: linea('<circle cx="12" cy="12" r="10.5" stroke-width="1"/><path d="M12 3.500l2.5 5.9 6 2.6-6 2.6-2.5 5.9-2.5-5.9-6-2.6 6-2.600zM6 6l3.5 3.500M18 6l-3.5 3.500M6 18l3.5-3.500M18 18l-3.5-3.5"/>'),
  espiral: linea('<circle cx="12" cy="12" r="10.5" stroke-width="1"/><path stroke-width="2" d="M12 12c0-1.3 2-1.3 2 .4 0 2.2-3.2 2.8-4.4.8C8 10.3 10.3 7.5 13.3 8c3.7.6 5 5 2.7 7.7-2.5 3-7.5 2.5-9.5-.7"/>'),
  // Controls.
  volver: linea('<path stroke-width="2.2" d="M20 12H4M10.5 5L4 12l6.5 7"/>'),
  siguiente: linea('<path stroke-width="2.2" d="M9 4.500l7 7.5-7 7.5"/>'),
  anterior: linea('<path stroke-width="2.2" d="M15 4.500L8 12l7 7.5"/>'),
  lupa: linea('<circle cx="10.5" cy="10.5" r="7"/><path d="M15.8 15.800L21.5 21.5"/>'),
  acercar: linea('<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5.5 5.500M10.5 7v7M7 10.500h7"/>'),
  alejar: linea('<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5.5 5.500M7 10.500h7"/>'),
  girar: linea('<path d="M20.5 11A8.7 8.7 0 0 0 5 6.800M3.5 13A8.7 8.7 0 0 0 19 17.200M5 2.500v4.300h4.300M19 21.500v-4.300h-4.3"/>'),
  ampliar: linea('<path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6M3 3l6.5 6.500M21 3l-6.5 6.500M3 21l6.5-6.500M21 21l-6.5-6.5"/>'),
  info: relleno('<path fill-rule="evenodd" d="M12 1.500a10.5 10.5 0 1 1 0 21 10.5 10.5 0 0 1 0-21zM10.5 10h3v8h-3zM12 5.500a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.400z"/>'),
} as const;

export type Glifo = keyof typeof GLIFO;

/** Each element's glyph (levels/data/elementos.ts): earth is the tree. */
export const GLIFO_ELEMENTO = { tierra: GLIFO.arbol, agua: GLIFO.agua, aire: GLIFO.aire, fuego: GLIFO.fuego, nucleo: GLIFO.nucleo, espacio: GLIFO.espacio, sol: GLIFO.sol } as const;
