# La portada principal y el foco de los mapas (Berón 2026-12-26)

> «Vamos a cambiar la entrada al juego, tendremos una portada principal que lleve a los catálogos, simulaciones (la
> portada actual de santuarios), historia y guerras.» Plantilla provisional de Berón:
> `tools/civilizacion/index.html` y `docs/design/plantilla-civilizacion.md` (en su copia, aún sin subir). Manda sobre
> [santuario3-iniciacion.md §5](santuario3-iniciacion.md#5-pantalla-de-inicio-y-mapa-de-niveles) y
> [partidas.md](partidas.md) donde difieran.

## El diseño (Berón 2026-12-26)

Cuatro láminas mandan: [El Mundo](referencias/menus/el-mundo.jpg), [Historia](referencias/menus/historia.jpg),
[Guerras](referencias/menus/guerras.jpg) y [Catálogos 3D](referencias/menus/catalogos.jpg). Simulación y El Mundo en el
móvil no tienen lámina: siguen el estilo de las otras. Donde la lámina pone cifras o partidas de ejemplo, el juego pone
las suyas. «CastLove» es el nombre en los menús (`MARCA` en `src/ui/marco.ts`); en el resto del juego sigue «Codeship»
hasta que Berón lo decida.

- **El marco común**: `src/ui/marco.ts` y `marco.css` (marca, las cinco páginas, vuelta, ajustes; en el móvil, las páginas
  en una barra abajo; paneles `.mc-panel`, botón dorado `.mc-oro`, colores `--mc-*`). Letra Crimson Pro (SIL OFL,
  `src/assets/fuentes/`). Los dibujos dorados, en `src/ui/iconos-menu.ts`.
- **Las ilustraciones** (`public/portada/*.webp`) son **recortes provisionales de las láminas**, con sus textos borrados.
  Cuando Berón dé las limpias se cambian con el mismo nombre: `mundo` y `historia` (fondo con los tres), `guerras` (fondo),
  `modo-*` (las cuatro entradas), `retrato-*` (cada protagonista, móvil), `cara-*` (Guerras y catálogo), `mini-*` (partidas),
  `flores` (el pie).

## Las páginas

Cada carga abre la **portada principal**; el resto se llega desde ella o desde el marco. La dirección guarda la página
(`#santuarios`, `#historia`, `#guerras`), así que «atrás» del navegador o del móvil vuelve a la portada. Router en
`src/boot.ts`.

| Página | Archivo | Qué tiene |
| --- | --- | --- |
| El Mundo (portada) | `src/ui/portada.ts` | «Explorar el mundo» (Simulación en el elemento elegido abajo), las entradas Simulación, Historia, Guerras y Catálogos 3D, y el filtro por elemento, que dice qué escenarios tiene |
| Simulación (santuarios) | `src/ui/start-screen.ts` | El mapa del mundo y, debajo, un **carrusel horizontal de elementos** en el orden del canon: tierra, agua, aire, fuego, núcleo, espacio y sol (`modules/levels/data/elementos.ts`). El mapa solo dibuja los santuarios del elemento elegido; un elemento puede tener varios |
| Historia | `src/ui/historia.ts` | Los protagonistas: Doménica («Nueva Aventura», que empieza en el Sol en la primera ranura libre), Kushal y Nevaeh sin campaña todavía; en el móvil, de uno en uno con flechas. Debajo, **las partidas guardadas**: «Continuar» y «Borrar» (confirmado en la fila, nunca `window.confirm`), las dañadas con ⊘ |
| Guerras | `src/ui/guerras.ts` | Preparar una guerra de 2 a 8 jugadores (nombre, humano o IA, santuario y color), con la isla de sus biomas dibujada (`src/ui/mapa-guerra.ts`) y el resumen. «Crear partida» empieza la guerra (`src/guerra.ts`, [macrocosmos.md](macrocosmos.md) §7), o dice por qué no se puede. El nombre de la partida solo se ve al prepararla |
| Catálogos 3D | `src/ui/catalogo-marco.ts` | El marco de los tres (`?morfologia`, `?personas`, `?edificios`): categorías con sus modelos contados (`MODELOS`, los vigila `catalogo-marco.test.ts`), buscador, el modelo con sus mandos, su ficha, «Ver detalles» y la tira de todos; las miniaturas de los animales se dibujan solas (`src/morfologia-miniaturas.ts`) |

Estilos de las páginas en `src/ui/portada.css` y `catalogo-marco.css` (objetivos de 44 px, móvil primero; el diseño de
escritorio, desde 900 px).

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
