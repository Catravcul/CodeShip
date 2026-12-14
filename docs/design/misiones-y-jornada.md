# Misiones y jornada: lo que hay, cómo se reutiliza y la jornada diaria aleatoria de todos los santuarios

Resumen para retomar sin releer el código (2026-11-18). Dos sistemas: las **misiones a bordo** de Codeship (retiradas del
juego en el reinicio del 2026-11-16, código conservado) y la **jornada laboral** de Cold Sanctuary. Al final, el diseño
propuesto para la modal de misiones de jornada del santuario 1 (no construida aún).

## 1. Misiones a bordo de Codeship (2026-11-11 → 2026-11-16)

**Idea.** Todo lo que se hace a bordo es un **reto de código**: cada paso de una tarea es un ejercicio (elegir la
instrucción correcta u ordenar los pasos). La tarea existe por un **escenario** (un gato mordió la lechuga, una sacudida
del asteroide volcó una maceta) y su recompensa mueve las necesidades de Doménica.

**Piezas (siguen en el repo, sin cablear tras el reinicio):**

| Pieza | Dónde | Qué hace |
| --- | --- | --- |
| `Chore` y `ChoreRun` | `src/modules/chores/domain/chore.ts` | Una tarea = lista ordenada de ejercicios. Fallos máximos 2; una respuesta errónea repetida no cuenta dos veces («Esa ya falló») |
| `ChoreKind` y `CHORE_CATEGORY` | idem | ~50 tipos agrupados en comida, plantas, animales, nave, salud y misiones |
| Generadores | `src/modules/chores/application/catalog.ts` | Convierten datos reales en retos: `plantChores`, `catChores`, `dogChores`, `henChores`, `cookingChore` (un paso de receta = un reto), `processChore` (molino, soja), `bioreactorChores` (carne cultivada), `yogaChore` (una postura = un reto), `workoutChore`, `sleepChore`, `procedureChore` (asearse, refugio, médico), `patientChore` (protocolos ABCDE), `repairChore` y `swapChore` (piezas de la nave), `machineRepairChore`, `lessonChore` (programar la mente de un animal) |
| Animación de cada paso | `src/modules/chores/domain/step-visual.ts`, `application/step-visuals.ts` | Qué se ve en la escena en cada paso (portado de `StepVisual` de Cold Sanctuary) |
| Necesidades | `src/modules/crew/domain/crew-member.ts` | `satiety` (hambre), `fitness` (fuerza), `stress` (calma), `loneliness` (compañía) y `health` (heridas y enfermedades). `wellbeing` resume las cuatro |
| Recompensas | `CREW_TUNING` en el mismo archivo | Comida: +0,45 de saciedad (2 comidas al día). Yoga: +0,25 forma y −0,3 estrés. Ejercicio: +0,35 forma y −0,1 estrés. Dormir: −0,25 estrés. Animales: la compañía baja la soledad (`companyCalmPerDay`). Curar: baja `health.burden` |
| Misiones de historia | `src/modules/missions/` | Las cartas de Nevaeh por radio, con misiones de nano_net |
| Lista de tareas | `src/ui/task-board.ts`, `src/modules/tasks/` | Todas las tareas con «Ir», filtros de grupo y ajustes (viajar o teletransportarse) |

**Objetivo de juego** (el mismo que se quiere en el santuario 1): que el jugador no pase hambre, se sienta acompañado y
esté fuerte y sano. Cada misión mueve una de esas necesidades.

**Por qué se retiraron:** el reinicio pidió naves y procesos reales; las granjas, los gatos y el santuario a bordo eran
ficción (ver [naves-reales.md](naves-reales.md) y [pendientes.md](../pendientes.md)). En el santuario 1 (Tierra, con su
magia de Cold Sanctuary) vuelven a encajar.

## 2. La jornada de Cold Sanctuary

Código en Cold Sanctuary: `Assets/Scripts/Progression/WorkRoster.cs` (lógica pura), `WorkdayDirector.cs` (en el juego),
`AreaWork.cs` (catálogo), `LeisureRoster.cs` (horario libre). Diseño: `docs/jornada-y-rotacion.md` y `docs/horario-libre.md`.

**El día (8 h, todos los días):**

| Hora | Qué |
| --- | --- |
| 8–9 | Entrenamiento para todos |
| 9–11 | Tareas (2 h) |
| 11–12 | Comida en el restaurante |
| 12–14 | Tareas (2 h) |
| 14–15 | Entrenamiento (yoga, gimnasio…) |
| 15–16 | Tareas (1 h) |
| 16 → | **Libre**: cada uno hace lo que quiere, el jugador también |

**Misión** (`WorkRoster.Mission`): área, id, título, horas, `mandatory` (debe cubrirse cada día), `optional` (si nadie
tiene tiempo, no se hace), `group` (se hacen juntas: la clase de yoga), `also` (otras áreas a las que hace ir: llevar la
cosecha a la cocina), `roams` (recorre todas), `lead` (dirige: no para recién llegados), `owner` (puesto fijo),
`divisible` (a trozos de 0,5–1 h).

**El reparto** (`WorkRoster.Plan`), cada día, 5 h de tareas por persona:
1. Pendientes de ayer, luego obligatorias, luego el resto.
2. Iniciaciones primero (`aprender_<id>`): lo que cada uno no sabe y pide saberse (tareas con riesgo). Primer día, hasta 5 h; luego 2 h. Clases de ≤ 6. Enseña un trabajador que sepa y sepa iniciar; si no hay, un clon de la Magnate.
3. Misiones de grupo a la vez (yoga, obras).
4. **Vueltas por áreas** (round-robin): de cada área una misión para la primera persona a la que le quepa; se elige la que nunca hizo, luego la que menos hizo, luego la que hace más días que no hace. El orden de áreas rota un puesto cada día.
5. Huecos: obligatorias sin cubrir → clones de la Magnate; el resto pasa a mañana.
6. Requisitos (`MissionRequirements`): conocimiento, área no en obras, seguridad, herramientas y materiales.

**Regla de oro (J30):** todos acaban sabiéndolo todo; ninguna tarea es exclusiva de nadie.
**Puesto:** durante la jornada cada uno se queda en el espacio de su tarea; si se va, la Magnate lo devuelve.
**Libre (16 h →):** el horario libre semanal reparte ocio y cuidado por igual, con la misma rotación.

## 3. Diseño para el santuario 1 (pendiente de construir)

Lo que pidió Berón el 2026-11-18, juntando lo anterior:

- **Modal de misiones de jornada** que reutiliza la ventana de mapa de Navegación/Áreas (`MapWindow`, reglas.md §5.7):
  arriba el mapa 3D del santuario con la misión elegida; debajo la lista con descripción, hora, recompensa e «Ir».
- **Bloqueo por hora y día:** en horas de jornada solo se puede hacer la misión que el reparto le dio a Doménica a esa
  hora; las demás se ven con su candado y la hora en que tocan. En las **horas libres** se muestran **todas** las
  misiones y se puede hacer cualquiera.
- **Cada humano tiene sus tareas del día** con el reparto de `WorkRoster` portado tal cual (lógica pura con sus pruebas,
  como se hizo con `PopulationPlan` en `src/modules/sanctuary-one/domain/population.ts`).
- **Misiones** de Berón: cocinar, yoga, ejercicio, alimentar animales, programar la mente de los animales, trabajar en
  el campo, curar personas, curar animales, cuidar las plantas de los edificios, limpieza… Cada una se hace con los
  generadores de retos de §1 (`cookingChore`, `yogaChore`, `workoutChore`, `lessonChore`, `patientChore`…), en la
  máquina de su piso.
- **Recompensas:** hambre (comer en el restaurante), compañía (animales y personas), fuerza (gimnasio, campo, obras) y
  salud (yoga, sueño, hospital), con las cifras de `CREW_TUNING` como punto de partida.

Orden propuesto: (1) portar `WorkRoster` + `AreaWork` como dominio puro con pruebas; (2) reloj de jornada en la escena;
(3) la modal; (4) cada misión en su piso a medida que ese piso se porta con detalle.

**2026-11-28:** la ventana de Misiones del santuario 1 es ya la guía de misiones del microcosmos (plano de colores, lista con «Ir», flecha y haz): [hud.md](hud.md) §2.

## 4. La rotación de las áreas y la carrera (T53, 2026-12-10)

- **D45** (Berón: «en lugar de ser horas estáticas para todo el mundo se pueden juntar a la rotación de tareas, de modo que
  nunca se llenarían»): en el santuario 3 el entrenamiento (8–9 y 14–15), el yoga y la clase ya no juntan a todos en un
  piso: los integrantes de la nave van en 4 grupos mezclados (maestros, personas y abejas, D1) y cada hora cada grupo está
  en un área distinta (la sala de yoga, el gimnasio, la calistenia o el aula), que rota cada hora y cada día
  (`aerial-sanctuary/application/rotacion.ts` `areaDe`). Quien no tiene turno en un bloque de tareas también va a su área.
  Cada área tiene su aforo y nunca se supera (`areas-aforo.test.ts`). Detalle: [santuario3-puestos.md](santuario3-puestos.md)
  «La rotación de las áreas».
- **D46**: los maestros comen, entrenan, hacen el yoga y dan clase en esos pisos humanos, a talla humana; comen todos a la
  vez en el comedor del Restaurante (para 30). Las ramas, solo para dormir y descansar.
- **D47** («todos los miembros de los sanctuarys deben correr a sus puestos de trabajo a máxima velocidad»): en los
  santuarios 1 y 3 nadie va andando por su jornada: corren a la velocidad más alta del juego, el sprint ×9 (58,5 m/s;
  nadando 18 m/s, volando 72 m/s; `aerial-sanctuary/domain/carrera.ts`). El «salen antes, sin andar más deprisa» de la
  jornada del 3 sigue midiendo el camino, ahora a la carrera.

## 5. La jornada diaria aleatoria de todos los santuarios (T112, D148, 2026-12-14)

> Berón, 2026-12-14: «me ha dado la impresión de que los maestros de sanctuary2 van todos juntos de un lado a otro? Se
> supone que todos los miembros del santuario son otorgados una jornada diaria aleatoria para repartir a todos el
> personal en las áreas del santuario y mezclarlos para que varíen los compañeros, se supone que esto también debería
> tener su test para asegurar que nuevos miembros se acoplen al modelo en cada sanctuary».

**Qué pasaba.** En el 2 y el 3 iban en 4 grupos fijos que rotaban por las áreas (D45, §4); el maestro k del 2 tomaba el
sitio del maestro k del 3, y como en la lista mezclada del 3 los maestros caían casi todos en las posiciones de dos
grupos, en el 2 iban 7 y 6 juntos, siempre los mismos, de área en área. En el 1, cada persona tenía su piso de tareas y
de entrenamiento fijos (por su orden): los mismos compañeros todos los días.

**Un módulo para todos** (`src/modules/jornada/domain/reparto.ts`, puro). Cada santuario da su **modelo**: sus áreas
con su aforo, sus bloques del día y sus miembros, con lo **fijo** de cada uno (un puesto, un turno) y lo que **puede**
hacer. Cada día y cada bloque se baraja el orden de los miembros con una semilla de santuario, día, bloque y miembro
(determinista: el mismo día sale siempre lo mismo, también al cargar una partida) y cada uno toma el área con sitio que
menos pesa: una vez más por cada vez que ya estuvo allí hoy, y lo llena que va para su parte justa del aforo. Si un área
queda vacía, pasa a ella el que menos la ha hecho de la más llena. **T120 (D158): la parte justa es a partes iguales** (`partesIguales`: lo mismo para
cada área sin pasar de su aforo, como agua que llena), no por el aforo, y lo lleno pesa ×3 (`LLENO`) frente a lo ya hecho:
antes la calistenia y el gimnasio se llenaban más (6 de 15 en la calistenia a las 9 en el 2); ahora 3–5 en cada área.
Prueba: ningún área pasa de su parte igual más dos en ningún santuario, y en el 2 la calistenia de las 9, de 5. Cada uno tiene su **hueco** en el área (0…aforo−1),
que la escena usa para su sitio (su esterilla, su máquina, su pupitre). Lo fijo no se baraja. Nuestro (licencia).

| Santuario | Modelo | Áreas (aforo) | Bloques | Fijo |
| --- | --- | --- | --- | --- |
| 1 | `sanctuary-one/data/jornada.ts` `JORNADA_S1_ENTRENO`, `JORNADA_S1_TAREAS` | entrenamiento: gimnasio 30, funcional 20, combate 16, salas 9; tareas: los 11 pisos de trabajo, 10 cada uno (nuestro) | el entrenamiento (8 y 14 h) y las tareas (9–16 h): uno de cada por día | Sadhguru en las salas, la Magnate y Neo en la cima de la Residencia; cada maestro del 1 en su piso de tareas, que dirige (nuestro) |
| 2 | `aerial-sanctuary/application/rotacion.ts` `JORNADA_S2` | sala de yoga 9, gimnasio 30, calistenia 20, aula 25 (data/areas-nave.ts) | cada hora de 7 a 19 salvo la comida | Irosene y Lizmibet en la planta (su turno, data/planta-nuclear.ts) |
| 3 | `JORNADA_S3` | las mismas | las mismas | los maestros y las entrenadoras en el puesto de su turno (D1: rotan cada día); la abeja, en el aula una de sus horas de clase (16 o 17) |

Dormir en su cama, comer a sus horas en el comedor, la clase de elementales sobre el mar y el tiempo libre siguen siendo
lo de su jornada (`JORNADA_MAESTRO`, `WORKDAY`): no se reparten. Los cerdos del 1 nacen en el globo y llevan su jornada
propia; las entrenadoras del glaciar viven en su campamento.

**En escena.** En el 2 y el 3, `areaDe(id, hora, día)` y `huecoDe(id, hora, día)` salen del modelo y el rótulo de cada
maestro dice el área que le da hoy su jornada y con quién está («hoy con la hydra y el nautilo y 2 más»). En el 1 los
planes de cada persona y cada maestro se rehacen a medianoche y al cargar (sanctuary-one.ts `refreshPlans`).

**La prueba de todos** (`src/modules/jornada/santuarios.test.ts`): el censo de cada santuario sale de sus listas de
miembros (el personal, los maestros, las entrenadoras, el personal de la planta, la forma humana del emblema); si se
añade uno que no entra en el modelo, falla (fuera, solo lo dicho y por qué). Durante 30 días: cada uno en un sitio y
solo uno en cada bloque, ningún área por encima de su aforo ni dos en el mismo hueco, ningún área vacía mientras haya
gente suelta ni con más de la mitad, los compañeros cambian de un día a otro y ninguna pareja va junta todos los días.

**El desalojo (T121, D158)**: `conDesalojo(modelo, { refugio, cierra })` da el mismo modelo con las áreas dentro de la
distancia de un lanzamiento cerradas y quien iba a ellas (por el reparto o por lo fijo) en el refugio; quien iba a lo abierto
sigue repartido; un miembro nuevo entra sin más; al acabar, el modelo de siempre. El 3 lo usa en el reto «Despegue»
(`rotacion.ts` `desalojarS3`); prueba en `reparto.test.ts` y `rotacion.test.ts`.
