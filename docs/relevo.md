# Relevo entre sesiones y agentes

Para seguir el trabajo sin perder nada cuando una sesión se acaba o se reparte entre agentes. Con esto, `CLAUDE.md`,
[pendientes.md](pendientes.md) y los `docs/` del proyecto, una sesión nueva puede continuar sin explorar el código otra vez.

## Cuándo se escribe

- Cuando la sesión pasa de **~400k tokens**, o antes de que se corte.
- Al terminar una tarea larga sin acabar todo lo pedido.
- Cada agente de un worktree, **si deja algo pendiente** ([agentes.md](agentes.md)); si acabó todo, basta su PR, su
  línea del CHANGELOG y sus ítems `[x]` en `pendientes.md`.

## Antes de escribirlo: cerrar procesos

Un relevo no hereda procesos. Antes de escribirlo, la sesión que se va:

1. **Para lo que ella dejó corriendo**: `vite` / `npm run dev`, `vite preview`, Playwright, vigilantes (`--watch`),
   tareas en segundo plano. Comprueba que no queda ninguno suyo (`jobs`, `ps aux | grep -E "vite|node|playwright"`) y
   los para por su id: nunca `pkill` amplio, puede haber servidores de otros agentes.
2. Anota en el relevo qué había arrancado y cómo se vuelve a arrancar (el comando, no el proceso).
3. Deja el árbol limpio: todo en commits y empujado a su rama, o dicho en el relevo qué queda sin commit y por qué.

La sesión nueva arranca sus propios procesos con esos comandos; nunca da por hecho que algo sigue en marcha.

## Qué lleva (plantilla)

Se escribe al final de este archivo, en una sección con la fecha. Aquí quedan solo esta cabecera y los relevos
**abiertos** (con algo pendiente o sin fusionar). Un relevo terminado se archiva así: sus lecciones generales pasan a
[conocimiento/](conocimiento/README.md), lo que le quede a [pendientes.md](pendientes.md), y la sección entera se mueve
a [relevos-archivo.md](relevos-archivo.md) (no se borra).

```md
## Relevo AAAA-MM-DD HH:MM — <tema>

- **Rama / worktree:** `<rama>` (PR #n hacia `integracion`, o sin PR)
- **Pedido de Berón:** <en sus palabras, o el enlace a la lista de docs/design/<sistema>.md>
- **Hecho:** <lo terminado, con commits o PR>
- **Cambios mínimos fuera de lo mío:** <archivos ajenos tocados y por qué, si los hay>
- **Pendiente:** <lista corta, en orden>
- **Decisiones de Berón:** <lo que dijo y cambia cómo se hace>
- **Cómo seguir:** <comandos: pruebas que tocan, cómo levantar y revisar en vivo>
- **Procesos:** ninguno corriendo (o: estaba `npm run dev`; se vuelve a arrancar con `npm run dev`)
- **Ojo:** <trampas encontradas, lo que no funcionó>
```

## Varios agentes a la vez (worktrees)

Solo para tareas **independientes** (sistemas o edificios distintos, sin archivos en común): cada agente empieza de cero
y relee el contexto, así que repartir ahorra tiempo, no tokens. Los comandos exactos, cuándo no repartir y el tope de
4 agentes a la vez, en [agentes.md](agentes.md).

1. La sesión principal reparte: una tarea por agente, con su rama desde `integracion`, su worktree
   `../codeship-<rama>` y su puerto de vite.
2. Cada agente trabaja solo en su worktree, corre solo las pruebas de lo suyo y abre su PR hacia `integracion`
   (no lo fusiona); escribe relevo si deja algo pendiente, cerrando antes sus procesos.
3. La sesión principal fusiona cada PR tras comprobarlo en local (el CI solo corre en el PR `integracion` → `main`: no se espera; [agentes.md](agentes.md) «Ramas y CI»); la web de pruebas
   se publica sola (`.github/workflows/pages.yml`) y se revisa en vivo.
4. Al fusionar, se borran el worktree y la rama: `git worktree remove --force ../codeship-<rama>` y
   `git branch -D <rama>` (ver el porqué en [agentes.md](agentes.md)).

Dos agentes nunca tocan el mismo archivo a la vez; si hace falta, uno espera al PR del otro.

## Relevo 2026-12-27 02:45 — Los dos Wendigos del Polo: regla de liberación y bestia de ella

- **Rama / worktree:** `claude/project-thread-ahjsqd` (se reinicia desde `integracion` tras cada PR; fusionados 420,
  422, 424, 427 a 436, 439, 440 y 442 a 448, y el de esta vuelta).
- **Pedido de Berón:** bucles sin límite contra sus láminas; dos jefes finales por santuario. El 2026-12-27: la regla de
  liberación, la forma liberada de ella «parecida al hombre», tamaños similares en las dos formas, y el cuerpo de él más
  fino (el del jefe de la Sabana).
- **Hecho:** la regla (`jefes/domain/liberacion.ts`), los jefes guardan sin liberarse, el botón naranja es una muestra,
  él vuela de hombre; cuerpo fino de él (vuelta 10); ella liberada es una bestia como la de él (`wendigo_liberada.py`,
  `CUERPO_ELLA`), 1,92 m y 3,50 m. Detalle en [jefes-finales.md](design/jefes-finales.md) y
  [catalogo-personajes.md](design/catalogo-personajes.md).
- **Después (03:30):** Berón pidió la columna de hueso y la cola en la forma humana de ella (`espinazo` en
  `lamina_wendigo_ella.py`) y las formas liberadas del Polo en el catálogo de humanos (`PersonaCatalogo.bestia`); todos
  los jefes se llaman «Wendigo» de momento (el nombre de los de la Sabana lo cambia su hilo).
- **Después (15:40):** Berón: la liberada de él es la referencia de cómo debe verse una liberada (más animal) y a
  ella hay que darle su figura. Hecho: `CUERPO_ELLA` = `CUERPO_EL` con su modelo, `wendigo_liberada.py` sin postura
  propia y con cola; su ligero de la guerra, rehecho. La de él no se toca: es la referencia de los hilos de la Sabana
  y del aire.
- **Pendiente** (lo más visible primero):
  1. Ella liberada, novena vuelta de la bestia (hechas ocho: la 5, falda abierta y colmillos; la 6, grebas y corpiño;
     la 7, cráneo mayor y astas menos abiertas; la 8, el pie vestido): plumas entre las tiras de la falda y de los antebrazos.
  2. Él liberado: placas menos y más lisas que las de su lámina; runas azules; el modelo ligero de las guerras.
  3. Ella humana: proporciones (el esqueleto manda); piernas a la vista entre las tiras por detrás.
  4. Él humano: placas de la cadera más grandes; la falda cuelga solo de la cadera.
  5. La regla aún no libera a nadie sola: no hay enemigos de nivel 5 ni nada que gaste la energía de un jefe (el combate
     de jefes). En el Polo la fauna tampoco da `amenaza`.
- **Decisiones de Berón:** por confirmar, que la regla valga para los jefes de todos los santuarios (lectura del
  coordinador) y que el botón naranja se quede como muestra.
- **Cómo seguir:** `python3 tools/blender/lamina_wendigo.py <bundle.blend> salida.glb`,
  `lamina_wendigo_ella.py <bundle.blend> salida.glb`, `wendigo_liberado.py` y `wendigo_liberada.py salida.glb|salida.blend`,
  y `aligerar_glb.py` a `public/modelos/…`. Pruebas: `npx vitest run src/adapters/three/persona-modelo.test.ts
  src/adapters/three/jefes-modelos.test.ts src/modules/jefes src/modules/sanctuary-one/domain/wendigo.test.ts`. En vivo:
  `?guardianes=wendigo`, `?guardianes=wendigo-mujer`, y el Polo (`codeshipPropia.ir('jefe:wendigo-mujer')`, `ir('guardian')`, el botón
  naranja junto a cada uno). Los guiones de render y los recortes de las láminas no van al repositorio: están en los
  archivos del proyecto, carpeta `wendigos-herramientas`.
- **Procesos:** ninguno corriendo (estaba `npx vite --port 5199 --strictPort` para las vistas en vivo).
- **Ojo:** tras fusionar un PR, comprobar que se fusionó ANTES de reiniciar la rama (el 441 se cerró vacío por
  encadenar las dos órdenes). Al quitar o añadir una persona del catálogo, `MODELOS` en `src/ui/catalogo-marco.ts`
  ([guardas.md](guardas.md)). La cola de la bestia de él no puede colgar a plomo tras las patas: sus números salen de la cuenta de la
  zancada. Si cambian astas o postura de una bestia, poner en su `altoEsculpido` el `ALTO` que dice el script al armarla.
  La postura de cada bestia está dos veces, en su script y en `CUERPO_EL` / `CUERPO_ELLA`: cambiarlas juntas.
  Lo que cuelga del cinto de una bestia no puede bajar a plomo por los costados: el muslo sale de x 0,26 y se abre
  hacia fuera (las tiras, por encima de la cadera: `caida`; las esquirlas, por detrás).
  Lo que cuelga solo de la espinilla no debe acercarse al gozne de la rodilla más que el grueso del muslo.

## Relevo 2026-12-30 09:10 — Terreno Polar, el santuario de hielo nuevo

- **Rama / worktree:** `claude/project-thread-ukli4n` (PR 517, 518 y 519 fusionados; los mandos SIC, en su PR hacia `integracion`).
- **Pedido de Berón:** una copia del santuario de hielo en el mundo abierto desde la carpeta earth/ice, sin perder el
  actual; «los modelos con bucles sin límite de iteración para que cada elemento esté hecho con lujo de detalles», con
  renders «en mismas vistas que plantillas para comprobar igualdad». Los guardianes y el RTS van en otros hilos.
- **Hecho:** el escenario `terreno-polar` (seis edificios en los nodos del plano v04, pisos, muelles, alfombras), los
  seis modelos detallados y su bucle ([terreno-polar.md](design/terreno-polar.md)); el Centro de Entrenamiento con sus
  salas por ficha; los otros cinco con muebles de sus fichas dentro de los invernaderos y en las terrazas libres; el
  Comandante Solar colosal del estudio v02 en su témpano caminable (`tools/blender/polar_solar.py`); los mandos del
  cuerpo SIC en la sala de Yoga ([sic-yoga.md](design/sic-yoga.md): `src/modules/sic/`, `src/sic-yoga.ts`); las
  reservas de la matriz (`modules/polo/domain/reservas-polares.ts`, `adapters/three/reservas-polares-vista.ts`).
- **Cambios mínimos fuera de lo mío:** `src/polo.ts` y `src/escena-suelta.ts` (la opción `edificios: "polares"`),
  `escenarios.ts`, `boot.ts`, portadas y sus pruebas (el escenario nuevo). `tools/blender/rts_polo.py` es la forma común con la guerra: el
  generador lo usa y le cambia la clase y `terraza` mientras corre (de él salieron `TRONCO`, `MURO`, `crece` y `mas`).
- **Pendiente** (en orden): lo que earth/ice siga ganando (tiene git local desde el 30 a las 09:56, rama main, primer
  commit 095c194: `git status --short` y `git diff 095c194` dicen qué ha cambiado; los ejercicios de yoga nuevos entran
  copiando sus JSON y fichas y corriendo `tools/polar/sic_datos.py`); TP7 hecho (D-TP7, corregido por Berón: cada edificio es su lámina agrandada ENTERA hasta que su tronco deja Ø 34 m de agua; `polar_abierto.py` `AGUA_LAMINA`, `Lujo.real` para lo que no crece; 184–412 m de alto; recolocados a 10–120 m de sus nodos, campo `nodo`, con su huella real, `radio`/`sectores`/`huellaPolar`; cuatro icebergs apartados solo aquí, `ICEBERGS_POLARES` y `ponerIcebergs`; agua del tronco en cilindros, `cilindrosTronco`; la fauna rodea los claros, `apartar`); más ejercicios de yoga en camino (fichas 34 y 35, Prasarita Padottanasana A y B, aún sin JSON el 30 a las 10:40); TP6b lo que queda de los hábitats de la matriz y la jornada de los humanos; TP3b más vueltas del bucle (módulos uno a
  uno, cuartos encendidos por dentro, más verde, puntales del Centro de Entrenamiento); TP4b el colosal (que lata, halo,
  aurora, más capas en la campana); TP5b las otras rebanadas del ciclo de aprendizaje (jaula, cinta, anillas, remo).
- **Decisiones de Berón:** D-C11 (2026-12-30): los mandos del cuerpo se prueban en las salas de yoga; otras áreas,
  después. Las hojas negras del colosal nacen de los tentáculos. C12 (dónde vive el árbol carnívoro:
  [contradicciones](canon/contradicciones.md)) sigue abierta: se queda en W1 por elección del coordinador. D-TP7 (2026-12-30): troncos de Ø 34 m de agua libre agrandando el edificio entero, «las láminas deben coincidir» (nuestro: pared de medio metro, gente y muebles sin crecer, los sitios nuevos). Abierta para él: C13 (la Residencia sale cinco veces su lámina, 412 m, más que el colosal).
- **Cómo seguir:** `python3 tools/blender/polar_abierto.py [polar-<edificio> …]` (escribe `public/modelos/polar/` y
  `src/modules/polo/data/polares-pisos.ts`); `npx vite --port 5199 --strictPort` y
  `python3 tools/blender/polar_solar.py` (el colosal);
  `python3 tools/polar/comparar.py <carpeta de láminas> <salida> [ids] [--cerca]` (las láminas, en los archivos del
  proyecto, carpeta `laminas-polo-rts`); `VISTAS=<json> node tools/polar/ver.mjs <salida>` para vistas sueltas. Pruebas:
  `npx vitest run src/modules/polo/data/polares.test.ts src/modules/sic`. Los mandos SIC: `python3 tools/polar/sic_datos.py <carpeta yoga-SIC de los archivos del proyecto>`. En vivo: el escenario «Terreno Polar» del santuario 1
  (`sessionStorage["codeship.escenario"] = {"escenario":"terreno-polar"}`), `prueba.polaresVista.listos`.
- **Procesos:** ninguno corriendo (estaba `npx vite --port 5199 --strictPort` para el bucle).
- **Ojo:** quien nada solo alcanza un piso bajo con `salir` (TerrenoArboles; solo en el Terreno Polar); el témpano no es
  hielo del estrecho (`hielo.ts` no lo conoce: debajo se bucea). El suelo del paseo solo cuenta dentro de `cajas` (por eso el témpano tiene la suya, que no se da a los mini);
  `pisoBajoElla` descarta los pisos a menos de 1 m salvo el témpano. Las medidas de `invernadero` son medias (medio largo, medio ancho). Lo que `Lujo` añade tras una pieza de la
  lámina va con `_mudo` para no anotarse como ocupado. Si cambia `rts_polo.py` (hilo de la guerra), regenerar los seis:
  heredan su silueta. Si un edificio cambia de tamaño hay que volver a buscarle sitio (el buscador no está en el repositorio: claros en agua libre, sin pisar reservas ni colosal, a más de 300 m de W1; huellas a 10 m unas de otras y dentro de la calma; las pruebas de `polares.test.ts` dicen si un sitio vale). Lo que añadas al generador y sea de la gente, dentro de `with M.real(o)`. `polares-pisos.ts` se genera: no se edita a mano. Las alfombras no se han volado en vivo, solo
  sus rutas en la prueba.
