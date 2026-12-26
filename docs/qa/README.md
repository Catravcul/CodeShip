# QA: casos, convivencia y evidencia

Cómo se captura qué tiene que pasar en el juego, cómo se prueba que dos procesos conviven y dónde se
deja la evidencia. Copia el sistema de QA del otro proyecto del diseñador (catálogo con IDs estables,
registro con «sin evidencia no hay probado», run logs y base de conocimiento), adaptado a un juego:
sin tiendas ni webhooks, con relojes, cámara rápida y perfiles de dispositivo.

| Fichero | Qué es |
|---|---|
| [casos.md](casos.md) | Catálogo: casos por área con ID estable, qué tiene que pasar y qué test lo cubre; bugs `B-nn` y huecos `HC-nn` |
| [entrelazamiento.md](entrelazamiento.md) | Mapa de estado compartido: relojes, almacén, posiciones, créditos, energía… y quién escribe cada uno |
| [registro.md](registro.md) | Estado por caso, con fecha, commit y run log |
| [runs/](runs/) | Un run log por ejecución ([PLANTILLA.md](runs/PLANTILLA.md)) |
| [hallazgos.md](hallazgos.md) | Lo que se vio en una ejecución (`Hn`, H1–H57, hasta 2026-11-17) y en qué acabó; ya no se añaden |
| [revision-en-vivo.md](revision-en-vivo.md) | Todo lo creado y si se ha revisado en vivo, con fecha y lo visto (generado de `src/modules/qa-vivo/data/revisado.ts`) |
| [animaciones.md](animaciones.md) | Hoja de contactos de la auditoría de animaciones (PX-20): una fila por paso de cada reto, con captura y resultado |
| [animaciones-brazo.md](animaciones-brazo.md) | Lo mismo para el brazo robótico y el paseo espacial (PX-39), escrito por `tools/experiencia/brazo-eva.mjs` |
| `src/qa/convivencia/` | Tests de los casos CV (Vitest, capa de aplicación, sin DOM ni Three.js) |
| `scripts/qa-check.mjs` | `npm run qa:check`: que catálogo, registro y tests cuadren |
| `src/modules/qa-vivo/` | La lista de lo creado y su revisión en vivo; una prueba falla si [revision-en-vivo.md](revision-en-vivo.md) no está al día |
| [../conocimiento/](../conocimiento/README.md) | Lo aprendido que volverá a morder (Three.js, Chromium, simulación, ramas, nuestro juego) |

## Flujo

1. **Funcionalidad nueva → primero el caso.** Se añade a [casos.md](casos.md) con el siguiente ID
   libre de su área. Se mira [entrelazamiento.md](entrelazamiento.md): si el proceso escribe algo que
   otro ya escribe (o lee algo que otro mueve), se añade su fila y un caso **CV** por cada cruce.
2. **Test en rojo** con el ID en el título (`it("CV-18 …")`). Los CV van en `src/qa/convivencia/` y se
   arman con `mundo.ts` como los arma `main.ts`. Si la lógica entre procesos solo está en `main.ts`, se
   saca a una función pura con test (como `frameClocks`).
3. **Arreglo.** Si el test enseña un fallo pequeño y claro, se arregla (TDD). Si no, el test queda como
   `it.fails` (o `it.todo`) con el `B-nn` en el título y el bug en la tabla de casos.md. Si el
   comportamiento no está decidido, el test fija lo actual y el caso apunta a un `HC-nn`.
4. **QA con run log.** Se ejecuta (la suite, o jugando con el perfil iPhone 13 / escritorio) y se
   deja un run log en [runs/](runs/) con el commit. El registro pasa a `Probado` solo con ese run log.
   Lo visto que queda por hacer va a [pendientes.md](../pendientes.md); lo revisado en vivo, a
   `src/modules/qa-vivo/data/revisado.ts` (regenera [revision-en-vivo.md](revision-en-vivo.md)); si es general, a la
   base de conocimiento. [hallazgos.md](hallazgos.md) ya no recibe entradas nuevas.
5. `npm run qa:check` en verde.

## Antes de fusionar una rama

1. Lista las áreas que toca el diff (`git diff --stat integracion...`).
2. Corre sus casos: los tests citados en casos.md para esas áreas, y **todos los CV cuya columna
   «Áreas» cita alguna de ellas** (en la práctica, `npx vitest run src/qa`, que tarda segundos).
3. Mira los `B-nn` y `HC-nn` que cuelgan de esos casos: si la rama los toca, actualiza su estado.
4. `npx tsc --noEmit`, `npx vitest run <lo tocado>` (la suite entera tarda más de 10 min), `npm run lint:arch`,
   `npm run qa:check`, `npm run check:docs`, `npm run build`.
5. Si la rama añade estado compartido, el caso CV va en la misma rama.

## Experiencia del jugador

Los recorridos jugados (Playwright, perfil iPhone 13 con CPU ×4, capturas y rendimiento) son los casos `PX-nn` de
[casos.md](casos.md), en `tools/experiencia/`; cómo se corren, en [docs/testing.md](../testing.md) (`npm run experiencia`
o `EXPERIENCIA_SIN_REGISTRO=1 node tools/experiencia/run.mjs PX-nn` tras `npx vite build`). Sus run logs usan la misma
[plantilla](runs/PLANTILLA.md) con los números de rendimiento.

## Animaciones de los retos

**Todo reto nuevo, y todo visual de paso nuevo o cambiado** (`step-visual.ts`, `kitchen-visuals.ts`,
`step-visuals.ts`, `step-show.ts`, `plan-overlay.ts`, el acuario), **debe pasar la auditoría de animaciones**
antes de fusionarse: `npm run experiencia -- PX-20` (o `ANIM_SOLO=<id de la tarea>` para iterar) y la hoja de
contactos [animaciones.md](animaciones.md) sin filas ✗ nuevas. La auditoría juega cada paso con toques y mide en
la escena 3D que sus objetos estén a ≤ 0,8 m de las manos de Doménica (o sobre el puesto que tiene delante), a la
vista sobre la hoja del reto, sin atravesar muebles, y que su gesto se note. Mira también las capturas: que algo
pase la medida no quiere decir que se lea bien. Los objetos se anclan a los puestos de la sala (`GALLEY` en
`room.ts`, el objetivo del reto), nunca a coordenadas fijas: la sala puede dibujarse a otra escala.
Un objeto que se deja en el suelo (el cuenco de comida) nunca se mete en nada de la escena: `StepShow.clearOf`
(`clearOfScene`, `step-audit.ts`) le busca un hueco libre al alcance de su mano.

## Dónde va cada cosa

| Si es… | Va a |
|---|---|
| Qué tiene que pasar (un comportamiento con ID) | [casos.md](casos.md) |
| Dos procesos que tocan el mismo estado | [entrelazamiento.md](entrelazamiento.md) y un caso CV |
| El test de un caso de convivencia | `src/qa/convivencia/<tema>.test.ts`, con el ID en el título |
| El test de un caso de un solo módulo | Junto al código, `src/modules/<módulo>/…/*.test.ts` |
| Si un caso está probado | [registro.md](registro.md) |
| La salida de una ejecución | [runs/](runs/) (`AAAA-MM-DD-HHMM-<qué>-<modo>.md`) |
| Lo que se vio al probar y queda por hacer | [pendientes.md](../pendientes.md) (antes, [hallazgos.md](hallazgos.md) `Hn`) |
| Lo revisado en vivo, con su fecha | `src/modules/qa-vivo/data/revisado.ts` → [revision-en-vivo.md](revision-en-vivo.md) |
| Un fallo o un hueco | Tabla «Bugs y huecos» de [casos.md](casos.md) (`B-nn`, `HC-nn`) |
| Un gotcha del motor, el navegador o la simulación | [docs/conocimiento/](../conocimiento/README.md) |
| Cómo funciona una mecánica y sus fuentes | [docs/design/](../design/) |
| Datos reales | [docs/research/](../research/) |
