# El menú árbol

Berón (2026-12-11, D69): «la idea sería utilizar los menú árbol, deben estar documentados, que se muestra al user
opciones y cada opción oculta las demás y muestra sus subopciones, de modo que se podría mostrar solo los botones de
filtro y según lo que el user escoge se muestran los hechizos respectivos y un botón para volver a los
filtros/catálogos».

Es la forma de todo menú con niveles del juego (reglas.md §5.8: el engranaje que brota es su primer caso). Un solo
código: `src/ui/menu-arbol.ts` (puro, con pruebas en `ui/spell-pad-model.test.ts`). Nunca una copia.

## Cómo funciona

**Todo va en los casilleros** (T74, D88; Berón: «los botones de catálogo en el grimorio se supone que ocupan los
mismos slots de los demás hechizos, no tienen un área propia y lo mismo pasaría para el botón de "volver"»): no hay
fila aparte.

| Nivel | Los casilleros |
| --- | --- |
| Raíz | Las opciones de la raíz (los catálogos), luego libres |
| Dentro de una opción | El primero, **Volver** con el nombre de donde se está; luego sus subopciones y lo que guarda |
| Una hoja con opciones propias | **Volver** con el nombre de la hoja; luego sus opciones (o sus grupos, T78) |
| Un grupo de opciones (T78) | **Volver** con el nombre del grupo; luego sus opciones |
| Un hechizo con ranges (T82) | **Volver**; el botón de ejecución, «Todas», una por opción; sus ranges encima de los casilleros |

- `filaArbol(raiz, ruta)` dice qué va en la fila; `nodoEn`, dónde está; `entrar` y `volver` mueven la ruta;
  `rutaValida` corta una ruta que ya no existe (un catálogo que se va lleva un nivel arriba, nunca a la nada).
- **Casilleros fijos**: debajo, siempre los mismos casilleros para una pantalla (como los botones del mando, asignados
  o «sin asignar»); solo cambia lo que hay en ellos. Si no caben, el último es «Más» (página siguiente). T82 (D106): en
  la última página, con menos que casilleros, los que sobran también salen «sin asignar» (`libres` en
  `ui/spell-pad-model.ts`), entre lo suyo y «Más».
- Se recuerda la ruta al cerrar y abrir (se vuelve a donde se estaba).
- Teclas: 1–9 y 0, los diez primeros casilleros (en la raíz, las opciones de la fila); «,», Esc o Retroceso, Volver;
  «.», Más.

## Dónde se usa

- **El grimorio** (`ui/spell-pad.ts`, [grimorio.md](grimorio.md), [ux-acciones.md](ux-acciones.md) «El modo hechizos»):
  raíz = los catálogos (Estado, Mundo, Cuerpo, Elementos; sin «Todos», D69: «debemos estar preparados para tener
  cientos de hechizos»); un catálogo = sus hechizos en los casilleros; un hechizo con opciones (Talla, Cambio de forma,
  Rastrear, Impulso, Cuidar, Elemental) = sus opciones en los casilleros. Un catálogo vacío se ve atenuado.
- T78: en la raíz, tras los catálogos, **Formación** (abre la ventana del árbol de los hechizos, [grimorio.md](grimorio.md)
  §La formación). Las opciones de un hechizo pueden ir en **grupos** (`PadGrimorio.grupos`, `filaOpciones` en
  `ui/spell-pad-model.ts`): el primer nivel, las sueltas (su forma natural) y un casillero por grupo (encendido el que
  guarda la de ahora); dentro, «Volver» con el nombre del grupo y sus opciones (el Cambio de forma: Insectos, Tierra,
  Agua, Alturas). **Elegir una talla o una forma no cierra el nivel** (D100): queda encendida y se puede cambiar otra
  vez; «Volver» sale. Una opción que se lanza (Rastrear, Elemental…) vuelve al catálogo, donde se ve su enfriamiento. Cada opción enseña su nota bajo el nombre («150 m», «4,4 m»).
- Un catálogo puede tener subcatálogos (`Catalogo.hijos` en `ui/spell-pad-model.ts`): salen en sus casilleros, antes
  de sus hechizos.
