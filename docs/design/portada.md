# La portada principal y el foco de los mapas (Berón 2026-12-26)

> «Vamos a cambiar la entrada al juego, tendremos una portada principal que lleve a los catálogos, simulaciones (la
> portada actual de santuarios), historia y guerras.» Plantilla provisional de Berón:
> `tools/civilizacion/index.html` y `docs/design/plantilla-civilizacion.md` (en su copia, aún sin subir). Manda sobre
> [santuario3-iniciacion.md §5](santuario3-iniciacion.md#5-pantalla-de-inicio-y-mapa-de-niveles) y
> [partidas.md](partidas.md) donde difieran.

## Las páginas

Cada carga abre la **portada principal**; el resto se llega desde ella. La dirección guarda la página (`#santuarios`,
`#historia`, `#guerras`), así que «atrás» del navegador o del móvil vuelve a la portada. Router en `src/boot.ts`.

| Página | Archivo | Qué tiene |
| --- | --- | --- |
| Portada | `src/ui/portada.ts` | «Codeship», «Jugar» (lleva a Historia), las entradas Simulación, Historia y Guerras, y los catálogos (morfología, personas, edificios: los `?morfologia`, `?personas`, `?edificios` de siempre). El engranaje abre los ajustes (pantalla completa, calidad) |
| Simulación (santuarios) | `src/ui/start-screen.ts` | El mapa del mundo de antes, **sin lista, sin botón de partidas y sin catálogos**: debajo, un **carrusel horizontal de elementos** en el orden del canon: tierra, agua, aire, fuego, núcleo, espacio y sol (`modules/levels/data/elementos.ts`). El mapa solo dibuja los santuarios del elemento elegido; un elemento puede tener varios |
| Historia | `src/ui/historia.ts` | **Las partidas guardadas** (antes bajo el engranaje del inicio): «Continuar» y «Borrar» (confirmado en la fila, nunca `window.confirm`), las dañadas con ⊘. Debajo, el carrusel de protagonistas: Doménica («Crear partida», que empieza en el Sol en la primera ranura libre), Kushal y Nevaeh con candado hasta que tengan campaña |
| Guerras | `src/ui/guerras.ts` | Preparar una guerra de 2 a 8 bandos (nombre, persona o IA, escenario por elemento y color) con una vista previa del mapa. «Crear sala» empieza la guerra (`src/guerra.ts`, [macrocosmos.md](macrocosmos.md) §7), o dice por qué no se puede |

Estilos comunes en `src/ui/portada.css` (`.pg-*`; objetivos de 44 px, móvil primero). Las fotos de los protagonistas
están en `public/portada/`.

## El foco de los mapas (compartido)

«Cuando se hace clic en uno de ellos se realiza un zoom automático al punto del mapa, se ocultan los demás y se
muestran diálogos alrededor con los datos del lugar y en el centro los botones de ir y cancelar; si se cancela se hace
zoom out y se vuelven a mostrar los demás puntos.» Y «este sistema también debería aplicarse en el mapa de fauna».

Una sola pieza, `src/ui/map-focus.ts` (`MapFocus`, con `map-focus.css`), sobre cualquier `MapWindow`:

- `abrir(foco)` gira la vista hasta poner el punto en el centro (`vistaHacia` en `map-window-model.ts`, por el camino
  corto) y acerca el zoom; quien la usa deja de dibujar los demás puntos y los nombres mientras está abierta.
- Alrededor del centro: los diálogos repartidos arriba y abajo, el nombre del sitio sobre el punto y, en el centro,
  los botones (`ir` azul, `seguir` naranja, `cancelar`). Un botón con candado sale apagado y con su ⊘ y su porqué.
- «Cancelar» (o Escape) vuelve a la vista de antes y quien la usa vuelve a dibujar todo.
- `seguir(dir)` mantiene en el centro un punto que se mueve (un animal).

| Mapa | Diálogos | Botones |
| --- | --- | --- |
| Santuarios (`start-screen.ts`) | Dónde, Qué es, el santuario (nombre, peligro, forma, fuente) y Estado | Ir; «Nueva» si ese santuario tiene partida guardada (entonces «Ir» la sigue); Cancelar |
| Fauna de la sabana (`fauna-window.ts`) | Un animal: dónde está, su hogar, por qué ahí, su manada y su padre. Un hogar: lo mismo sin el animal | Ir, Seguir (solo animales), Cancelar |

Sustituye al globo «ir / seguir / info» y a la hoja de información de la fauna.

## Pruebas

- Unitarias: `modules/levels/data/elementos.test.ts` (orden y un elemento por nivel) y `ui/map-window-model.test.ts`
  (la vista hacia un punto y el giro corto).
- Recorridos: PX-44 `tools/experiencia/inicio.mjs` (portada, carrusel, foco, Cancelar, candado del fuego, Ir y
  «Nueva»), PX-50 `partidas.mjs` (las partidas en Historia) y `entrarEscenario` en `tools/experiencia/lib.mjs`, que
  usan los demás recorridos para entrar en un escenario.
