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

## Relevo 2026-12-26 21:30 — Los dos Wendigos del Polo, bucle contra sus láminas

- **Rama / worktree:** `claude/project-thread-ahjsqd` (se reinicia desde `integracion` tras cada PR; fusionados 420,
  422, 424 y 427 a 434, y el de esta vuelta).
- **Pedido de Berón:** «recuerda que debes realizar bucles sin limite de iteración para dejarlos completamente
  iguales»; en cada santuario, dos jefes finales, hombre y mujer; la forma «humana-desatada» de ella no se hace.
- **Hecho:** las cuatro formas en el juego y en el Polo con sus espíritus y su postura
  ([jefes-finales.md](design/jefes-finales.md) «En el Polo»). Vueltas: hombre humano 8, hombre liberado 7, mujer humana
  6, mujer liberada 7; qué hizo cada una, en [catalogo-personajes.md](design/catalogo-personajes.md).
- **Pendiente** (diferencias que aún se ven, por forma, lo más visible primero):
  1. Hombre liberado: de frente la lámina lo dibuja erguido y en el juego siempre anda encorvado o vuela (haría falta
     una postura de reposo en `wendigo.ts`); sus placas son menos y más lisas que las de la lámina; runas azules en el
     tendón; el modelo ligero de las guerras (`HEROES` en `macrocosmos/data/ejercito.ts` aún dice 3 m).
  2. Mujer liberada: más hueso claro en torso y brazos; brazos y garras tan largos como en la lámina (el esqueleto de
     las personas manda); la melena menos lisa por delante.
  3. Mujer humana: proporciones (piernas más largas, cabeza menor: el esqueleto manda); piernas a la vista entre las
     tiras por detrás.
  4. Hombre humano: sombra de ojos; placas de la cadera más grandes; la falda cuelga solo de la cadera.
  5. En el Polo los jefes no se liberan ante un animal (FaunaPolo no da `amenaza`).
- **Decisiones de Berón:** sin contestar, la altura de ella (1,80 m humana; 2,75 m a la coronilla liberada: son
  estimaciones mías sobre la lámina). El coordinador eligió, y es fácil de cambiar, que él vaya liberado al volar con el
  grimorio y en el duelo de jefe final, y de hombre en las guerras.
- **Cómo seguir:** `python3 tools/blender/lamina_wendigo.py <bundle.blend> salida.glb`,
  `lamina_wendigo_ella.py <bundle.blend> salida.glb [libre]`, `wendigo_liberado.py salida.glb|salida.blend`, y
  `aligerar_glb.py` a `public/modelos/…`. Pruebas: `npx vitest run src/adapters/three/persona-modelo.test.ts
  src/adapters/three/jefes-modelos.test.ts src/modules/sanctuary-one/domain/wendigo.test.ts`. En vivo:
  `?personas=Wendigo`, `Wendigo mujer`, `Wendigo mujer libre`, y el Polo (`codeshipPropia.ir('jefe:wendigo-mujer')`,
  `ir('guardian')`). Los guiones de render y de comparación con la lámina y los recortes de las láminas no van al
  repositorio: están en los archivos del proyecto, carpeta `wendigos-herramientas`.
- **Procesos:** ninguno corriendo (estaba `npx vite --port 5199 --strictPort` para las vistas en vivo).
- **Ojo:** la cola de la bestia no puede colgar a plomo tras las patas (su vaivén la cruza con la espinilla): sus
  números salen de la cuenta de la zancada. Si cambian astas o postura de la bestia, medir otra vez `ALTO_ESCULPIDO`.
  Lo que cuelga solo de la espinilla no debe acercarse al gozne de la rodilla más que el grueso del muslo.
