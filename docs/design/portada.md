# La portada principal y el foco de los mapas (Berón 2026-12-26)

> «Vamos a cambiar la entrada al juego, tendremos una portada principal que lleve a los catálogos, simulaciones (la
> portada actual de santuarios), historia y guerras.» Plantilla provisional de Berón:
> `tools/civilizacion/index.html` y `docs/design/plantilla-civilizacion.md` (en su copia, aún sin subir). Manda sobre
> [santuario3-iniciacion.md §5](santuario3-iniciacion.md#5-pantalla-de-inicio-y-mapa-de-niveles) y
> [partidas.md](partidas.md) donde difieran.

## El diseño (Berón 2026-12-26)

Cinco láminas mandan: [El Mundo](referencias/menus/el-mundo.jpg), [Historia](referencias/menus/historia.jpg),
[Guerras](referencias/menus/guerras.jpg), [Catálogos 3D](referencias/menus/catalogos.jpg) y
[el mapa del mundo](referencias/menus/mapa-del-mundo.jpg) (Simulación). El Mundo en el móvil no tiene lámina: sigue el
estilo de las otras. Donde la lámina pone cifras o partidas de ejemplo, el juego pone las suyas. El juego se llama
**CastLove** (Berón 2026-12-26: «castlove será el nuevo nombre del juego»): en todo lo que ve el jugador, el icono
(`public/icono-*.png`, el árbol de la marca) y la instalación; el repositorio, la dirección web y las claves de guardado
siguen siendo `codeship`.

- **El marco común**: `src/ui/marco.ts` y `marco.css` (marca, las seis páginas, vuelta, ajustes; en el móvil, las páginas
  en una barra abajo; paneles `.mc-panel`, botón dorado `.mc-oro`, colores `--mc-*`). Letra Crimson Pro (SIL OFL,
  `src/assets/fuentes/`). Los dibujos dorados, en `src/ui/iconos-menu.ts`.
- **Las ilustraciones** (`public/portada/*.webp`), recortadas de las que dio Berón el 2026-12-26: `mundo` y
  `mundo-movil` (los tres ante los santuarios), `historia` (los tres sobre las nubes), `modo-*` (las entradas; `modo-personaje` es nuestra, con tres personas del creador),
  `retrato-*` y `cara-*` (cada protagonista, con fondo transparente: Historia en el móvil, Guerras y el catálogo),
  `fondo-simulacion`, `fondo-historia`, `guerras` y `fondo-catalogos` (el fondo de cada página), `mini-*` (partidas y
  fichas del mapa) y `flores` (el pie). `tierra-nasa` es la Blue Marble de la NASA (dominio público).
  Van en AVIF (calidad 50) con WebP (70) para los navegadores sin él (`src/ui/imagenes-menu.ts`); `cara-*`, `mini-*` y
  `flores`, solo en WebP. Para que lleguen pronto: `index.html` pide la de la página que se abre antes que el código,
  la portada no monta las suyas hasta abrirse y, con la suya puesta, trae de fondo las de las demás. Una ilustración
  principal nueva se apunta en los dos sitios.

## Las páginas

Cada carga abre la **portada principal**; el resto se llega desde ella o desde el marco. La dirección guarda la página
(`#santuarios`, `#historia`, `#guerras`, `#personaje`), así que «atrás» del navegador o del móvil vuelve a la portada. Router en
`src/boot.ts`.

| Página | Archivo | Qué tiene |
| --- | --- | --- |
| El Mundo (portada) | `src/ui/portada.ts` | «Explorar el mundo» (Simulación en el elemento elegido abajo), las entradas Simulación, Historia, Guerras, Tu personaje y Catálogos 3D, y el filtro por elemento, que dice qué escenarios tiene |
| Simulación (mapa del mundo) | `src/ui/start-screen.ts` | La Tierra con su imagen real (`src/ui/globo-tierra.ts`, WebGL sin Three.js; sin él, su silueta) y, debajo, un **carrusel horizontal de elementos** en el orden del canon: tierra, agua, aire, fuego, núcleo, espacio y sol (`modules/levels/data/elementos.ts`). El mapa solo dibuja los santuarios del elemento elegido, cada uno con su emblema. Tocar uno gira el mapa hasta él, lo acerca un poco y abre su **ficha** (`src/ui/ficha-santuario.ts`): imagen, lugar, santuario, clima, una frase, «Más datos» plegado y «Entrar» («Continuar» si hay partida guardada, con «Nueva») y «Cancelar». Sigue su lámina: sin la barra de páginas, solo volver y ajustes |
| Historia | `src/ui/historia.ts` | Los protagonistas: Doménica («Nueva Aventura», que empieza en el Sol en la primera ranura libre), Kushal y Nevaeh sin campaña todavía; en el móvil, de uno en uno con flechas. Debajo, **las partidas guardadas**: «Continuar» y «Borrar» (confirmado en la fila, nunca `window.confirm`), las dañadas con ⊘ |
| Guerras | `src/ui/guerras.ts` | Preparar una guerra de 2 a 8 jugadores (nombre, humano o IA, santuario y color), todos contra todos o por grupos ([macrocosmos.md](macrocosmos.md) §7.15), y su mapa (el de cada santuario o uno elegido para todos, y para cuántos es, [macrocosmos.md](macrocosmos.md) §7.10 y §7.10b), con la isla de sus biomas dibujada (`src/ui/mapa-guerra.ts`) y el resumen. «Crear partida» empieza la guerra (`src/guerra.ts`, [macrocosmos.md](macrocosmos.md) §7), o dice por qué no se puede. El nombre de la partida solo se ve al prepararla |
| Tu personaje (`#personaje`) | `src/ui/creador-personaje.ts` | Crear, cambiar y borrar personajes propios, y jugar con ellos en modo libre o en Guerras; «volver» lleva a la página de la que se vino ([creador-personajes.md](creador-personajes.md)) |
| Catálogos 3D | `src/ui/catalogo-marco.ts` | El marco de los cuatro (`?morfologia`, `?personas`, `?guardianes`, `?edificios`): categorías con sus modelos contados (`MODELOS`, los vigila `catalogo-marco.test.ts`), buscador, el modelo con sus mandos, su ficha, «Ver detalles» y la tira de todos; las miniaturas de los animales se dibujan solas (`src/morfologia-miniaturas.ts`) |

**Guardianes, insignias y Wendigos** (Berón 2026-12-27: «una sección que sea justo para ellos […] en lugar de mostrar por
separado las formas, serían parte de sus modos»): `?guardianes` (`?guardianes=wendigo&modo=liberada`), con botones para ver
solo una de las cinco partes. Lista y cuerpos en `src/guardianes-catalogo.ts`, página en `src/guardianes-galeria.ts`.

| Parte | Quién | Modos |
| --- | --- | --- |
| Guardianes | el de cada santuario de la ley, con su cuerpo del juego | de guardia o descansando (*nuestro*) |
| Guardianes | la catástrofe natural de cada santuario que ya la tiene (`CATASTROFES`), esté o no en las guerras | gigante o catástrofe; al cambiar se ve su hechizo |
| Insignias | las 42, con lo que se les hizo y su fuente | uno solo; sus gestos, y un enlace a sus conductas en Animales |
| Wendigos | los jefes finales, con su altura | normal (la forma humana) o desatada (la liberada) |
| Quimeras | la de cada santuario en guerra, con lo que le da cada animal ([macrocosmos.md](macrocosmos.md) §7.8) | uno solo; quieta, andando o golpeando |
| Abominaciones | la de cada santuario en guerra, con lo que le da cada animal y cada planta ([macrocosmos.md](macrocosmos.md) §7.8b) | uno solo; quieta, andando o golpeando |
| Titanes | el de cada santuario en guerra, con lo que toma de su mundo y lo que hay de real en ello, con su fuente ([macrocosmos.md](macrocosmos.md) §7.8c) | uno solo; quieto, andando o golpeando |

Las catástrofes, las insignias y los Wendigos entran solos desde sus datos; un guardián nuevo es una entrada en
`GUARDIANES`. Los Wendigos con esqueleto de persona llevan la ropa y las animaciones de Personas (`src/persona-mandos.ts`);
el escenario con su luz y su cámara es común a los dos catálogos (`src/estudio-galeria.ts`). Las miniaturas de guardianes
y Wendigos son `public/portada/guardian-*.webp`. Gancho: `window.codeshipGuardianes` (`ver(id, modo)`, `modo(id)`, `listo()`).

**La carga de un modelo** (Berón 2026-12-26: «en los catálogos parece que para humanos se muestra la versión antigua hasta
que cargue el modelo 3d, en su lugar deberíamos tener un indicador de carga y lo mismo con los edificios»). Mientras
llega una persona, su uniforme, un edificio o una sala no se ve la escena: sale el árbol dorado de CastLove girando
sobre su pedestal, con un aro que se llena con los bytes que han llegado de verdad (`src/ui/indicador-carga.ts`, solo
CSS y SVG; `src/adapters/three/descarga.ts` lleva la cuenta). Si falla, el árbol se apaga y hay «Volver a intentar». La
figura esculpida queda para quien aún no tiene modelo, para la ropa que su modelo no lleva y para el botón «Esculpida».

Estilos de las páginas en `src/ui/portada.css` y `catalogo-marco.css` (objetivos de 44 px, móvil primero; el diseño de
escritorio, desde 900 px).

## El foco del mapa de fauna

«Cuando se hace clic en uno de ellos se realiza un zoom automático al punto del mapa, se ocultan los demás y se
muestran diálogos alrededor con los datos del lugar y en el centro los botones de ir y cancelar; si se cancela se hace
zoom out y se vuelven a mostrar los demás puntos.» Y «este sistema también debería aplicarse en el mapa de fauna».

Era también el del mapa de santuarios hasta su lámina, que lo cambia por la ficha. `src/ui/map-focus.ts` (`MapFocus`, con `map-focus.css`), sobre cualquier `MapWindow`:

- `abrir(foco)` gira la vista hasta poner el punto en el centro (`vistaHacia` en `map-window-model.ts`, por el camino
  corto) y acerca el zoom; quien la usa deja de dibujar los demás puntos y los nombres mientras está abierta.
- Alrededor del centro: los diálogos repartidos arriba y abajo, el nombre del sitio sobre el punto y, en el centro,
  los botones (`ir` azul, `seguir` naranja, `cancelar`). Un botón con candado sale apagado y con su ⊘ y su porqué.
- «Cancelar» (o Escape) vuelve a la vista de antes y quien la usa vuelve a dibujar todo.
- `seguir(dir)` mantiene en el centro un punto que se mueve (un animal).

| Mapa | Diálogos | Botones |
| --- | --- | --- |
| Fauna de la sabana (`fauna-window.ts`) | Un animal: dónde está, su hogar, por qué ahí, su manada y su padre. Un hogar: lo mismo sin el animal | Ir, Seguir (solo animales), Cancelar |

Sustituye al globo «ir / seguir / info» y a la hoja de información de la fauna.

## Pruebas

- Unitarias: `modules/levels/data/elementos.test.ts` (orden y un elemento por nivel) y `ui/map-window-model.test.ts`
  (la vista hacia un punto y el giro corto).
- Recorridos: PX-44 `tools/experiencia/inicio.mjs` (portada, carrusel, foco, Cancelar, candado del fuego, Ir y
  «Nueva»), PX-50 `partidas.mjs` (las partidas en Historia) y `entrarEscenario` en `tools/experiencia/lib.mjs`, que
  usan los demás recorridos para entrar en un escenario.
