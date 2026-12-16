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
