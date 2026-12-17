# El polo del santuario 1 (estrecho de Hinlopen)

Berón 2026-12-17: «crea un nuevo escenario solo del polo en base a las imágenes que te pase, sin reutilizar el glacial
actual, que sea al detalle y realista». Escenario `polo` (nivel terrestre, carga `s1-polo`), aparte del glaciar: no usa
nada de su escena. Se abre desde el mapa del mundo o desde el Mapa de la selva y el ring.

## El sitio

El estrecho de Hinlopen, Svalbard (79,8° N), porque reúne todo lo de sus fotos: el acantilado de aves de Alkefjellet
(dolerita en columnas, ~100 m, >60 000 parejas de arao de Brünnich), el frente de Bråsvellbreen (la lengua de Austfonna,
20–30 m, cascadas de deshielo en verano) que suelta los icebergs, la playa de grava de Torellneset con sus morsas y, en
medio, el hielo a la deriva. Fuentes y cifras: `modules/polo/data/hinlopen.ts` (`FUENTES_POLO`). **Nuestro**: juntarlos en
1,4 × 1,4 km (de verdad están a decenas de km) y la forma de cada pieza.

## Código

| Qué | Dónde |
| --- | --- |
| Datos (sitio, estaciones, fauna, icebergs de las fotos) | `src/modules/polo/data/hinlopen.ts` |
| Tratos con la persona (los del Ártico del 1, sin copias; la beluga, nueva) | `src/modules/polo/data/tratos-polo.ts` |
| El suelo: témpanos, banquisa con charcas/grietas/crestas, icebergs, acantilado, frente, playa | `src/modules/polo/domain/hielo.ts` |
| El Sol real a 79,8° N (y `cieloReal` en `adapters/three/day-night.ts`) | `src/modules/polo/domain/sol.ts` |
| Las seis secciones (compartimentos) | `src/modules/polo/domain/secciones.ts` |
| **Compartimentos comunes** (la selva ya los usa) | `src/modules/compartimentos/domain/compartimentos.ts` |
| El dibujo | `src/adapters/three/polo-arte.ts` |
| La escena y la fauna | `src/polo.ts`, `src/polo-fauna.ts` |
| La barrera: el whiteout (esfera, la misma mecánica de círculos que la selva) | `protecciones.ts` `LIMITE_POLO` |

Lo que se ve es lo que se pisa: témpanos y banquisa se andan, los icebergs y los acantilados son paredes (se suben
volando), bajo el arco del iceberg pasa el mar.

## Secciones (compartimentos)

La banquisa con sus charcas · el estrecho y el hielo a la deriva · el campo de icebergs · el frente de Bråsvellbreen ·
el acantilado de Alkefjellet · la playa de las morsas. Lo grande se dibuja una vez (se ve de lejos en el aire claro); lo
menudo (bloques de las crestas, hielo triturado, troncos de deriva, la nube de araos) y los animales, solo en su sección.

## Cielo y estaciones

El Mapa tiene «Estación» y «Hora». **Otoño** (finales de septiembre, por defecto): el Sol de 7° a mediodía a −13° a
medianoche: noche oscura con aurora, charcas heladas, sin araos en el acantilado. **Verano** (finales de julio): sol de
medianoche (no baja de 9°), charcas turquesa líquidas, cascadas en el frente, la colonia en sus cornisas. Cada rato se
desprende un bloque del frente (calving) con su ola.

## Fauna

Oso polar, foca anillada, morsa, beluga, ballena jorobada (la cola al sumergirse), orca, arao de Brünnich, gaviota
marfil, zorro ártico y reno de Svalbard: figuras de la librería al ×2, con sus conductas y tratos (el oso acecha, avisa
y ataca de verdad). Guardas: `fauna-escenarios.test.ts`, `especies-en-escena.test.ts`.

## Pendiente

- La selva aún tiene su propia clase de fauna (`selva-fauna.ts`); juntarla con la del polo en una común.
- El guardián: su portada usa el del glaciar (`GUARDIAN_DE_EMBLEMA_S1`); en la escena aún no vuela ninguno.
- El reflejo de los icebergs en el agua quieta (las fotos): hoy el mar refleja el cielo, no los icebergs.
