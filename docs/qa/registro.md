# Registro de QA

Estado y evidencia por caso de [casos.md](casos.md). **Sin evidencia no hay «probado»**: una fila solo
pasa a `Probado` con un run log de [runs/](runs/) y el commit contra el que se midió. Un `FAIL` se
anota como hallazgo en [hallazgos.md](hallazgos.md) y, si es un fallo, como `B-nn` en casos.md.
Se actualiza en el mismo commit que cambia el caso o que añade su run log.

Estados:

- `Probado (suite)`: run log de una ejecución de su suite de Vitest (los CV), con commit.
- `Probado (en vivo)`: run log de una partida jugada (a mano o con un recorrido PX), con commit, perfil y
  capturas.
- `Parcial`: el run log cubre una parte; la fila dice cuál.
- `FAIL`: la última ejecución falló (o un `.fails` sigue fallando como se espera); con su `B-nn`.
- `Solo test`: lo cubren tests que pasan en la suite completa, pero nadie lo ha jugado con run log.
- `Sin probar` · `No aplica` · `Retirado`.

Mantenerlo por debajo de 40 KB: si crece, la columna de evidencia guarda solo la última ejecución por
caso y las anteriores quedan en sus run logs.

## Interruptor «solo real» (2026-11-16)

Con `REAL_ONLY` (src/core/realism.ts, [pendientes.md](../pendientes.md)) la nodriza es una Starship sin
anillos, huerto, animales ni acuario. Los recorridos que juegan esa nave de ficción (**PX-01, PX-02, PX-13,
PX-14, PX-16, PX-20, PX-23, PX-25 y PX-27**) pasan al backlog: `npm run experiencia` los omite y `EXPERIENCIA_FICCION=1`
los juega con `?ficcion`. Su estado de abajo es el de la última ejecución con la nave de anillos. El recorrido
de la nave real es **PX-28** (`starship`); PX-03 y PX-04/05 leen la radio y auditan la Starship cuando no hay anillo.

## Estado por caso

| ID | Estado | Fecha | Commit | Evidencia / run |
|---|---|---|---|---|
| 2026-11-16 19:44 | PX-28 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1944-PX-28.md) |
| 2026-11-16 19:39 | PX-28 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-1939-PX-28.md) |
| 2026-11-16 19:32 | PX-28 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-1932-PX-28.md) |
| 2026-11-16 19:25 | PX-28 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-1925-PX-28.md) |
| VUE-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-06 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-07 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-08 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-09 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-10 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-11 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VUE-20 | Sin probar | | | Adaptador; lo juega PX-41 |
| NAV-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-06 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-07 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-08 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-09 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-10 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-11 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NAV-12 | Sin probar | | | Adaptador; lo juega PX-36 |
| NAV-13 | Sin probar | | | Adaptador; lo juegan PX-36 y PX-28 |
| NAV-14 | Solo test | | | `starship.test.ts` (verde en la suite completa); lo juega PX-28 |
| NAV-15 | Solo test | | | `panels.test.ts`, `mothership-equipment.test.ts` (verdes en la suite completa); lo juegan PX-28 y PX-36 |
| NAV-16 | Solo test | | | `free-carrier.test.ts` (verde en la suite completa); lo juega PX-40 |
| NAV-17 | Sin probar | | | Adaptador; lo juegan PX-07, PX-16 y PX-36 |
| NAV-18 | Sin probar | | | Adaptador; lo juega PX-07 |
| NAV-24 | Solo test | | | `manual-berthing.test.ts`, `dock-trip.test.ts`; lo juega PX-40 |
| NAV-25 | Solo test | | | `manual-berthing.test.ts`, `dock-trip.test.ts`; lo juega PX-40 |
| NAV-26 | Solo test | | | `berth-chore.test.ts`; lo juega PX-40 |
| NAV-27 | Solo test | | | `carrier-attitude.test.ts`; lo juega PX-40 |
| NAV-32 | Solo test | | | `flight-computer.test.ts`; lo juega PX-41 |
| NAV-33 | Solo test | | | `free-carrier.test.ts`; lo juega PX-40 |
| NAV-34 | Solo test | | | `nearby.test.ts`; lo juega PX-41 |
| NAV-30 | Solo test | | | `nearby.test.ts` verde; lo juega PX-41 |
| NAV-31 | Solo test | | | `navigator.test.ts` verde; lo juega PX-41 |
| SON-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SON-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SON-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SON-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SON-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SON-06 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SON-07 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SON-08 | Solo test | | | `probe-ops.test.ts`, `probe-trip.test.ts` verdes; lo juega PX-41 |
| SON-09 | Solo test | | | `probe-ops.test.ts` verde; lo juega PX-41 |
| SUB-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SUB-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SUB-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SUB-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NIV-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NIV-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NIV-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NIV-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IRA-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IRA-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IRA-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IRA-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IRA-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); capturas `embestida-*` con Playwright (iPhone 13 y 1280×800, sin errores de página) |
| EST-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-45 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-06 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-07 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-08 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-09 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EST-20 | Probado (en vivo) | 2026-11-14 | `f1df8fc` | [run](runs/2026-11-14-1806-PX-04-PX-10-PX-12.md): PX-12 y la suite |
| EST-21 | Probado (en vivo) | 2026-11-14 | `f1df8fc` | [run](runs/2026-11-14-1806-PX-04-PX-10-PX-12.md): PX-12 y la suite |
| EST-22 | Retirado | 2026-11-16 | | La estación es la ISS, sin hangar ([estacion-real.md](../design/estacion-real.md)); lo sustituye EST-44 |
| EST-23 | Probado (en vivo) | 2026-11-14 | `f1df8fc` | [run](runs/2026-11-14-1806-PX-04-PX-10-PX-12.md): PX-12 y la suite |
| EST-24 | Probado (en vivo) | 2026-11-14 | `f1df8fc` | [run](runs/2026-11-14-1806-PX-04-PX-10-PX-12.md): PX-12 y la suite |
| EST-25 | Probado (en vivo) | 2026-11-16 | `ee051ea` | [run](runs/2026-11-16-1500-PX-16.md): PX-16 y `dry-dock.test.ts` |
| EST-26 | Solo test | | | `dry-dock.test.ts` (verde en la suite completa) |
| EST-28 | Solo test | | | `vehicle-catalogue.test.ts` |
| EST-29 | Solo test | | | `vehicle-yard.test.ts`; en vivo, PX-24 |
| EST-30 | Solo test | | | `vehicle-catalogue.test.ts` |
| EST-50 | Solo test | | | `component-supply.test.ts` |
| EST-51 | Solo test | | | `compartments.test.ts`, `crew-areas.test.ts`, `interior.test.ts`; jugado en PX-35 |
| EST-52 | Solo test | | | `compartments.test.ts`; jugado en PX-35, PX-33 y PX-04 |
| EST-53 | Solo test | | | `arm.test.ts`, `arm-chores.test.ts`; lo juega PX-39 |
| EST-54 | Solo test | | | `arm.test.ts`, `cargo-resupply.test.ts`; lo juega PX-39 |
| EST-55 | Solo test | | | `exterior-work.test.ts`; lo juega PX-39 |
| EST-56 | Solo test | | | `arm.test.ts`, `cargo-resupply.test.ts`; lo juega PX-39 |
| EST-57 | Solo test | | | `exterior-work.test.ts`; lo juegan PX-39 y PX-33 |
| EST-58 | Sin probar | | | lo juega PX-39 |
| EST-27 | Probado (en vivo) | 2026-11-16 | `ee051ea` | [run](runs/2026-11-16-1500-PX-16.md): PX-16, `dock-trip.test.ts` y `journey-world.test.ts` |
| EST-41 | Probado (en vivo) | 2026-11-16 | `ba77230` | [run](runs/2026-11-16-2011-PX-29.md): `cargo-airlock.test.ts` y PX-29 |
| EST-42 | Probado (en vivo) | 2026-11-16 | `ba77230` | [run](runs/2026-11-16-2011-PX-29.md): `iss.test.ts`, `structure.test.ts`, `interior.test.ts` y PX-29 |
| EST-43 | Solo test | | | `outfit.test.ts` |
| EST-44 | Probado (en vivo) | 2026-11-16 | `ba77230` | [run](runs/2026-11-16-2011-PX-29.md): `hangar-berth.test.ts`, PX-12 y PX-29 |
| EST-05 | Parcial | 2026-11-13 | `c21eebe` | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md): suite OK; en vivo solo la tarjeta del almacén lleno (`hc-almacen-mobile.png`) |
| REF-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| REF-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| REF-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| REF-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| REF-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| BIO-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| BIO-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| BIO-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| BIO-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-06 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-07 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-08 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-09 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-10 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-11 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-12 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-13 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-14 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-15 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-16 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| SV-17 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IMP-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IMP-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IMP-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IMP-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| IMP-10 | Solo test | | | `component-imports.test.ts` |
| IMP-11 | Solo test | | | `component-imports.test.ts` |
| VID-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VID-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VID-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VID-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VID-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VID-06 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VID-07 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| VID-08 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-02 lo juega |
| VID-09 | Solo test | | | `kitchen-visuals.test.ts`; jugado en PX-01 |
| VID-10 | Solo test | | | `step-visuals.test.ts`; jugado en PX-01 |
| VID-11 | Solo test | | | `aquarium.test.ts`, `aquarium-ops.test.ts`; jugado en PX-13 |
| VID-12 | Solo test | | | `aquarium.test.ts`, `aquarium-ops.test.ts`; jugado en PX-13 |
| VID-13 | Solo test | | | `aquarium.test.ts`, `aquarium-ops.test.ts`; jugado en PX-13 |
| VID-20 | Solo test | | | `crew-member.test.ts` y los CV de relojes (verdes en la suite completa); sin run log jugado |
| VID-24 | Solo test | | | `body-solver.test.ts`, `asana-player.test.ts`, `figure.test.ts`; jugado en PX-23 |
| VID-30 | Solo test | | | `adoption-ops.test.ts`, `aquarium.test.ts`; jugado en PX-27 |
| VID-31 | Solo test | | | `catalog.test.ts`; jugado en PX-27 |
| VID-32 | Solo test | | | `adoption-ops.test.ts`, `import-ops.test.ts`; jugado en PX-27 |
| VID-33 | Solo test | | | `sleep.test.ts`; jugado en PX-35 y PX-20 |
| VID-40 | Probado (en vivo) | 2026-11-17 | `1e45fe6` | [run](runs/2026-11-17-0459-PX-28-PX-31-PX-35-PX-37-PX-20.md): PX-20 133/133 pasos y PX-37 OK; `space-galley-visuals.test.ts` |
| VID-41 | Probado (en vivo) | 2026-11-17 | `438bb9d` | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md): PX-38 |
| VID-42 | Probado (en vivo) | 2026-11-17 | `438bb9d` | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md): PX-38 |
| VID-43 | Probado (en vivo) | 2026-11-17 | `438bb9d` | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md): PX-38 |
| VID-44 | Probado (en vivo) | 2026-11-17 | `438bb9d` | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md): PX-38 |
| VID-45 | Probado (en vivo) | 2026-11-17 | `438bb9d` | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md): PX-38 |
| VID-46 | Probado (en vivo) | 2026-11-17 | `438bb9d` | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md): PX-38 |
| VID-47 | Probado (en vivo) | 2026-11-17 | `438bb9d` | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md): PX-38 |
| VID-48 | Probado (en vivo) | 2026-11-17 | `438bb9d` | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md): PX-38 |
| VID-49 | Solo test | | | `species-catalog.test.ts` verde; lo juega PX-43 |
| VID-50 | Solo test | | | `aqh-model.test.ts` verde; lo juega PX-43 |
| VID-51 | Sin probar | | | Adaptador; lo juega PX-43 |
| EVA-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EVA-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EVA-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| EVA-04 | Solo test | | | `quest-eva.test.ts`; lo juega PX-39 |
| EVA-05 | Solo test | | | `eva.test.ts` (verde en la suite completa) |
| EVA-06 | Solo test | | | `station-eva.test.ts`; lo juega PX-39 |
| ING-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| ING-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| ING-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-02 lo juega |
| ING-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); capturas `flechas-*` |
| ING-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-02 lo juega |
| ING-06 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-02 lo juega |
| ING-07 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-02 lo juega |
| ING-08 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-02 lo juega |
| NNT-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NNT-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| NNT-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| MIS-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| MIS-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| MIS-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| UI-01 | Sin probar | | | Sin test: es un adaptador del DOM |
| UI-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| UI-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| UI-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| UI-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| UI-06 | Probado (en vivo) | 2026-11-17 | `1e45fe6` | [run](runs/2026-11-17-0459-PX-28-PX-31-PX-35-PX-37-PX-20.md): PX-37 OK |
| UI-07 | Solo test | | | `camera-stick.test.ts` verde; lo juega PX-43 |
| UI-08 | Solo test | | | `camera-stick.test.ts` verde; lo juega PX-43 |
| UI-09 | Probado (en vivo) | 2026-11-18 | | `orbit-around.test.ts` verde; PX-43 lo juega en cada área en 1ª y 3ª persona |
| UI-10 | Solo test | | | `level.test.ts` verde; lo juega PX-44 |
| UI-11 | Solo test | | | `map-window-model.test.ts`, `camera-stick.test.ts` verdes; lo juegan PX-44, PX-42, PX-40 y PX-36 |
| UI-12 | Probado (en vivo) | 2026-11-18 | `90ba319` | [run](runs/2026-11-18-1140-PX-10-PX-44-PX-50.md) (PX-50); `save-book.test.ts`, `auto-save.test.ts`, `round-trip.test.ts`, `space-state.test.ts` verdes |
| UI-13 | Probado (en vivo) | 2026-11-18 | `90ba319` | [run](runs/2026-11-18-1140-PX-10-PX-44-PX-50.md) (PX-50); `save-book.test.ts` verde |
| UI-14 | Probado (en vivo) | 2026-11-18 | `90ba319` | [run](runs/2026-11-18-1140-PX-10-PX-44-PX-50.md) (PX-50, ranura dañada); `save-slot.test.ts`, `save-book.test.ts`, `round-trip.test.ts` verdes |
| HAB-01 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-02 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-03 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-04 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-05 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-06 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-07 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-08 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-02 lo juega |
| HAB-12 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-15 lo juega |
| HAB-13 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-15 lo juega |
| HAB-14 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-15 lo juega |
| HAB-20 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-14 lo juega |
| HAB-21 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); el recorrido PX-14 lo juega |
| HAB-22 | Sin probar | | | Sin test: es un adaptador; el recorrido PX-14 lo juega |
| HAB-23 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-24 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-25 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-26 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-27 | Solo test | | | `crew-station.test.ts` verde; recorrido PX-32 pendiente de run log |
| HAB-36 | Solo test | | | Tests citados en casos.md (verdes en la suite completa); sin run log jugado |
| HAB-37 | Sin probar | | | Adaptador; lo juega PX-36 |
| HAB-38 | Sin probar | | | Adaptador; lo juega PX-36 |
| HAB-39 | Solo test | | | `journey.test.ts` (verde en la suite completa); lo juegan PX-16 y PX-36 |
| HAB-40 | Sin probar | | | Lo juega PX-38 |
| HAB-41 | Solo test | | | `settings.test.ts`, `task-list.test.ts`; lo juega PX-42 |
| HAB-42 | Solo test | | | `areas.test.ts`; lo juega PX-42 |
| HAB-43 | Sin probar | | | Lo juegan PX-42 y PX-41 |
| HAB-44 | Sin probar | | | Lo juega PX-42 |
| HAB-45 | Solo test | | | `starship-deck.test.ts`, `spacing.test.ts`; lo juegan PX-15 y PX-40 |
| HAB-46 | Solo test | | | `room-hops.test.ts`, `journey-world.test.ts`; lo juegan PX-40 y PX-36 |
| HAB-50 | Solo test | | | `cabin.test.ts` verde; lo juega PX-41 |
| HAB-51 | Sin probar | | | Lo juega PX-42 (y todos los recorridos que usan una máquina, con «Panel» en `lib.mjs`) |
| HAB-28 | Solo test | | | `compartments.test.ts`, `starship-interior.test.ts`; jugado en PX-35 |
| HAB-30 | Probado (en vivo) | 2026-11-17 | `1e45fe6` | [run](runs/2026-11-17-0459-PX-28-PX-31-PX-35-PX-37-PX-20.md): PX-37 OK; `crew-areas.test.ts` |
| HAB-31 | Probado (en vivo) | 2026-11-17 | `1e45fe6` | [run](runs/2026-11-17-0459-PX-28-PX-31-PX-35-PX-37-PX-20.md): PX-37 OK |
| AER-01 | Probado (en vivo) | 2026-11-18 | `ccbf700` | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md) (PX-45); `layout.test.ts`, `camera-stick.test.ts`, `level.test.ts` verdes |
| AER-02 | Probado (en vivo) | 2026-11-18 | `ccbf700` | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md) (PX-45); `layout.test.ts` (escala 1 y 1,5), `rules.test.ts` verdes |
| AER-03 | Probado (en vivo) | 2026-11-18 | `ccbf700` | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md) (PX-45); `rules.test.ts` verde |
| AER-04 | Probado (en vivo) | 2026-11-18 | `ccbf700` | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md) (PX-45); `rules.test.ts`, `layout.test.ts` verdes |
| AER-05 | Probado (en vivo) | 2026-11-18 | `ccbf700` | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md) (PX-45); `initiation.test.ts` verde |
| AER-06 | Probado (en vivo) | 2026-11-18 | `ccbf700` | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md) (PX-45); `initiation.test.ts` verde |
| AER-07 | Probado (en vivo) | 2026-11-18 | `ccbf700` | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md) (PX-45); `layout.test.ts`, `rules.test.ts` verdes |
| AER-08 | Solo test | | | `rules.test.ts` (grupo 101) verde |
| AER-09 | Solo test | | | `aerial-state.test.ts` verde |
| AER-10 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1700-PX-46.md) (PX-46); `stations.test.ts`, `initiation.test.ts` verdes |
| AER-11 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1700-PX-46.md) (PX-46); `stages.test.ts`, `stations.test.ts` verdes |
| AER-12 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1700-PX-46.md) (PX-46); `roster.test.ts`, `stages.test.ts` verdes |
| AER-13 | Probado (en vivo) | 2026-11-18 | `f263157` | [run](runs/2026-11-18-1414-PX-44-PX-45-PX-46.md) (PX-46); `flight-program.test.ts`, `hand-flight.test.ts` verdes |
| AER-14 | Probado (en vivo) | 2026-11-18 | `f263157` | [run](runs/2026-11-18-1414-PX-44-PX-45-PX-46.md) (PX-46); `hand-flight.test.ts` verde |
| AER-15 | Solo test | | | `layout.test.ts` verde |
| AER-16 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1640-PX-47.md) (PX-47); `stations-phase5.test.ts`, `initiation.test.ts`, `roster.test.ts` verdes |
| AER-17 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1640-PX-47.md) (PX-47); `stages.test.ts` verde |
| AER-18 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1640-PX-47.md) (PX-47); `layout.test.ts`, `stages.test.ts` verdes |
| AER-19 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1640-PX-47.md) (PX-47); `dock-practice.test.ts` verde |
| AER-20 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1640-PX-47.md) (PX-47); `lm-sim.test.ts` verde |
| AER-21 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1640-PX-47.md) (PX-47); `stages.test.ts`, `stations-phase5.test.ts` verdes |
| AER-22 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1700-PX-46.md) (PX-46), [run](runs/2026-11-18-1640-PX-47.md) (PX-47); `roster.test.ts` verde |
| AER-23 | Probado (en vivo) | 2026-11-18 | `608fff3` | [run](runs/2026-11-18-1640-PX-47.md) (PX-47); `roster.test.ts` verde |
| AER-24 | Probado (en vivo) | 2026-11-18 | `ce1cc7d1` | [run](runs/2026-11-18-1907-PX-46-PX-49.md) (PX-49); `fixtures.test.ts` verde |
| AER-25 | Probado (en vivo) | 2026-11-18 | `ce1cc7d1` | [run](runs/2026-11-18-1842-PX-45.md) (PX-45), [run](runs/2026-11-18-1907-PX-46-PX-49.md) (PX-46, PX-49); `fixtures.test.ts`, `layout.test.ts` verdes |
| AER-26 | Probado (en vivo) | 2026-11-18 | `ce1cc7d1` | [run](runs/2026-11-18-1907-PX-46-PX-49.md) (PX-49): 482 llamadas; `fixtures.test.ts` verde |
| AER-27 | Probado (en vivo) | 2026-11-18 | `e2c1be2d` | [run](runs/2026-11-18-2155-PX-48.md) (PX-48); `launch.test.ts`, `roster.test.ts`, `initiation.test.ts` verdes |
| AER-28 | Probado (en vivo) | 2026-11-18 | `e2c1be2d` | [run](runs/2026-11-18-2155-PX-48.md) (PX-48); `launch.test.ts` verde |
| AER-29 | Probado (en vivo) | 2026-11-18 | `e2c1be2d` | [run](runs/2026-11-18-2155-PX-48.md) (PX-48); `launch.test.ts`, `launch-sequence.test.ts` verdes |
| AER-30 | Probado (en vivo) | 2026-11-18 | `e2c1be2d` | [run](runs/2026-11-18-2155-PX-48.md) (PX-48); `launch-handover.test.ts` verde |
| AER-31 | Probado (en vivo) | 2026-11-19 | `3bfdaf12` | [run](runs/2026-11-19-2129-PX-51.md) (PX-51); `bioma.test.ts`, `biome-life.test.ts`, `forage.test.ts` verdes |
| CV-01 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK |
| CV-02 | Probado (suite) | 2026-11-13 | `c21eebe` | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md): OK · **HC-01** cerrado |
| CV-03 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK · **B-01** arreglado |
| CV-04 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK · **B-01** arreglado |
| CV-05 | Probado (suite) | 2026-11-13 | `c21eebe` | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md): OK · **HC-02** cerrado; captura `hc-almacen-mobile.png` |
| CV-06 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK |
| CV-07 | Probado (suite) | 2026-11-13 | `c21eebe` | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md): OK sin `.fails` · **B-02** arreglado |
| CV-08 | Probado (suite) | 2026-11-13 | `c21eebe` | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md): OK · **HC-03** cerrado; en vivo `hc-viaje-amenaza-mobile.png` |
| CV-09 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK |
| CV-10 | Probado (suite) | 2026-11-13 | `c21eebe` | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md): OK · **HC-04** cerrado |
| CV-11 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK |
| CV-12 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK |
| CV-13 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK |
| CV-14 | Probado (suite) | 2026-11-13 | `99b1cef` | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md): OK |
| CV-15 | Probado (suite) | 2026-11-13 | `c21eebe` | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md): OK · **HC-05** cerrado; botón bloqueado en `hc-pedido-sin-creditos-mobile.png` |
| CV-16 | Solo test | | | `round-trip.test.ts` verde; el viaje a medias no se reanuda (partidas.md, **HC-06** cerrado) |
| CV-17 | Probado (suite) | 2026-11-13 | `c21eebe` | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md): OK · **HC-03** cerrado: el aviso dura 5 s reales en el tramo ×60 |
| CV-20 | Solo test | | | `comidas.test.ts` (verde en la suite completa) |
| PX-01 | Probado (en vivo) | 2026-11-18 | `ccbf700` | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md): 54 OK |
| PX-02 | FAIL | 2026-11-16 | `1c1b689` | [run](runs/2026-11-16-1923-PX-01-PX-02-PX-13-PX-27.md): 28 OK, 1 FALLA |
| PX-03 | Probado (en vivo) | 2026-11-18 | `69fb242` | [run](runs/2026-11-18-0606-PX-03-PX-04-PX-05-PX-10-PX-15-PX-31-PX-32-PX-41-PX-36-PX-42-PX-40.md): 18 OK |
| PX-04 | Probado (en vivo) | 2026-11-18 | `ea9c197` | [run](runs/2026-11-18-1210-PX-04-PX-05.md): 34 OK |
| PX-05 | Probado (en vivo) | 2026-11-18 | `ea9c197` | [run](runs/2026-11-18-1210-PX-04-PX-05.md): 34 OK |
| PX-06 | Probado (en vivo) | 2026-11-18 | `3f0d291` | [run](runs/2026-11-18-1337-PX-06-PX-07-PX-37-PX-38.md): 22 OK |
| PX-07 | Probado (en vivo) | 2026-11-18 | `3f0d291` | [run](runs/2026-11-18-1337-PX-06-PX-07-PX-37-PX-38.md): 21 OK |
| PX-08 | Probado (en vivo) | 2026-11-18 | `69fb242` | [run](runs/2026-11-18-0606-PX-06-PX-07-PX-08-PX-09-PX-11-PX-12-PX-24-PX-28-PX-29-PX-33-PX-35-PX-37-PX-38-PX-43-PX-20-PX-30-PX-39.md): 7 OK |
| PX-09 | Probado (en vivo) | 2026-11-18 | `3f0d291` | [run](runs/2026-11-18-1349-PX-09-PX-31-PX-32.md): 10 OK |
| PX-10 | Probado (en vivo) | 2026-11-18 | `90ba319` | [run](runs/2026-11-18-1140-PX-10-PX-44-PX-50.md): 29 OK |
| PX-11 | Probado (en vivo) | 2026-11-18 | `7b9d882` | [run](runs/2026-11-18-0736-PX-11-PX-12-PX-29-PX-35-PX-38-PX-30-PX-39.md): 29 OK |
| PX-12 | Probado (en vivo) | 2026-11-20 | `5322f1b` | [run](runs/2026-11-20-1929-PX-12-PX-31-PX-42-PX-44.md): 35 OK |
| PX-13 | Probado (en vivo) | 2026-11-16 | `1c1b689` | [run](runs/2026-11-16-1923-PX-01-PX-02-PX-13-PX-27.md): 42 OK |
| PX-14 | Probado (en vivo) | 2026-11-17 | `d9ffc9f` | [run](runs/2026-11-17-0616-PX-14-PX-16.md): 34 OK |
| PX-15 | Probado (en vivo) | 2026-11-18 | `a2665f9` | [run](runs/2026-11-18-0824-PX-15-PX-31-PX-32-PX-41.md): 51 OK |
| PX-16 | Probado (en vivo) | 2026-11-17 | `8ee6cc7` | [run](runs/2026-11-17-0910-PX-16.md): 32 OK |
| PX-23 | Probado (en vivo) | 2026-11-16 | `e3b90f0` | [run](runs/2026-11-16-1521-PX-01-PX-02-PX-23.md): 62 OK |
| PX-24 | Probado (en vivo) | 2026-11-20 | `5322f1b` | [run](runs/2026-11-20-1929-PX-24.md): 12 OK |
| PX-20 | Probado (en vivo) | 2026-11-18 | `1c81c52` | [run](runs/2026-11-18-0919-PX-07-PX-20.md): 190 OK |
| PX-25 | Probado (en vivo) | 2026-11-16 | `9de20b8` | [run](runs/2026-11-16-2058-PX-25.md): 41 OK |
| PX-30 | Probado (en vivo) | 2026-11-18 | `7b9d882` | [run](runs/2026-11-18-0821-PX-30.md): 45 OK |
| PX-32 | Probado (en vivo) | 2026-11-18 | `3f0d291` | [run](runs/2026-11-18-1349-PX-09-PX-31-PX-32.md): 22 OK |
| PX-31 | Probado (en vivo) | 2026-11-20 | `5322f1b` | [run](runs/2026-11-20-1929-PX-12-PX-31-PX-42-PX-44.md): 27 OK |
| PX-27 | Probado (en vivo) | 2026-11-17 | `65fbb2f` | [run](runs/2026-11-17-2125-PX-27.md): 29 OK |
| PX-28 | Probado (en vivo) | 2026-11-18 | `7b9d882` | [run](runs/2026-11-18-0812-PX-12-PX-28-PX-37.md): 38 OK |
| PX-29 | Probado (en vivo) | 2026-11-18 | `7b9d882` | [run](runs/2026-11-18-0736-PX-11-PX-12-PX-29-PX-35-PX-38-PX-30-PX-39.md): 52 OK |
| PX-33 | Probado (en vivo) | 2026-11-18 | `69fb242` | [run](runs/2026-11-18-0606-PX-06-PX-07-PX-08-PX-09-PX-11-PX-12-PX-24-PX-28-PX-29-PX-33-PX-35-PX-37-PX-38-PX-43-PX-20-PX-30-PX-39.md): 25 OK |
| PX-36 | Probado (en vivo) | 2026-11-18 | `70c6b5c` | [run](runs/2026-11-18-0952-PX-10-PX-41-PX-36-PX-42-PX-40-PX-44.md): 31 OK |
| PX-35 | Probado (en vivo) | 2026-11-18 | `7b9d882` | [run](runs/2026-11-18-0736-PX-11-PX-12-PX-29-PX-35-PX-38-PX-30-PX-39.md): 44 OK |
| PX-37 | Probado (en vivo) | 2026-11-18 | `3f0d291` | [run](runs/2026-11-18-1337-PX-06-PX-07-PX-37-PX-38.md): 26 OK |
| PX-39 | Probado (en vivo) | 2026-11-18 | `7b9d882` | [run](runs/2026-11-18-0736-PX-11-PX-12-PX-29-PX-35-PX-38-PX-30-PX-39.md): 128 OK |
| PX-40 | Probado (en vivo) | 2026-11-18 | `70c6b5c` | [run](runs/2026-11-18-0952-PX-10-PX-41-PX-36-PX-42-PX-40-PX-44.md): 58 OK |
| PX-41 | Probado (en vivo) | 2026-11-18 | `9d51b5a` | [run](runs/2026-11-18-1201-PX-31-PX-32-PX-41.md): 36 OK |
| PX-38 | Probado (en vivo) | 2026-11-18 | `3f0d291` | [run](runs/2026-11-18-1337-PX-06-PX-07-PX-37-PX-38.md): 77 OK |
| PX-42 | Probado (en vivo) | 2026-11-20 | `5322f1b` | [run](runs/2026-11-20-1929-PX-12-PX-31-PX-42-PX-44.md): 56 OK |
| PX-43 | Probado (en vivo) | 2026-11-18 | `5a82fe6` | [run](runs/2026-11-18-0613-PX-10-PX-15-PX-32-PX-43-PX-39-PX-40.md): 67 OK |
| PX-44 | Probado (en vivo) | 2026-12-17 | `d962ecbd` | [run](runs/2026-12-17-1000-PX-44.md): 24 OK |
| PX-45 | FAIL | 2026-12-11 | `44336815` | [run](runs/2026-12-11-0842-PX-45.md): 22 OK, 4 FALLA |
| PX-46 | Probado (en vivo) | 2026-11-18 | `e2c1be2d` | [run](runs/2026-11-18-2202-PX-46-PX-47.md): 54 OK |
| PX-50 | Probado (en vivo) | 2026-11-18 | `90ba319` | [run](runs/2026-11-18-1140-PX-10-PX-44-PX-50.md): 28 OK |
| PX-51 | Probado (en vivo) | 2026-12-16 | `903df99` | [run](runs/2026-12-16-2256-PX-51.md): 39 OK |
| PX-52 | Probado (en vivo) | 2026-12-17 | `a1c96d7` | [run](runs/2026-12-17-2210-PX-52.md): 42 OK |
| PX-53 | Probado (en vivo) | 2026-12-15 | `97cd2e9` | [run](runs/2026-12-15-0856-PX-53.md): 17 OK |
| PX-47 | Probado (en vivo) | 2026-11-18 | `e2c1be2d` | [run](runs/2026-11-18-2202-PX-46-PX-47.md): 51 OK |
| PX-49 | Probado (en vivo) | 2026-11-19 | `dc1c5ea4` | [run](runs/2026-11-19-2252-PX-49.md): 48 OK |
| PX-48 | Probado (en vivo) | 2026-12-01 | `850fd2c7` | [run](runs/2026-12-01-2213-PX-48.md): 26 OK |

## Última ejecución por run log

La más reciente arriba.

| Fecha | Casos | Modo | Resultado | Run |
|---|---|---|---|---|
| 2026-12-17 22:10 | PX-52 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-12-17-2210-PX-52.md) |
| 2026-12-17 10:28 | PX-52 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-12-17-1028-PX-52.md) |
| 2026-12-17 10:00 | PX-44 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-12-17-1000-PX-44.md) |
| 2026-12-17 09:59 | PX-44 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-17-0959-PX-44.md) |
| 2026-12-16 22:56 | PX-51 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-12-16-2256-PX-51.md) |
| 2026-12-16 22:48 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2248-PX-51.md) |
| 2026-12-16 22:46 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2246-PX-51.md) |
| 2026-12-16 22:44 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2244-PX-51.md) |
| 2026-12-16 22:42 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2242-PX-51.md) |
| 2026-12-16 22:39 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2239-PX-51.md) |
| 2026-12-16 22:37 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2237-PX-51.md) |
| 2026-12-16 22:35 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2235-PX-51.md) |
| 2026-12-16 22:33 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2233-PX-51.md) |
| 2026-12-16 22:31 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2231-PX-51.md) |
| 2026-12-16 22:28 | PX-51 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-2228-PX-51.md) |
| 2026-12-16 04:58 | PX-52 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-12-16-0458-PX-52.md) |
| 2026-12-16 04:53 | PX-52 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-0453-PX-52.md) |
| 2026-12-16 04:48 | PX-52 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-0448-PX-52.md) |
| 2026-12-16 04:42 | PX-52 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-16-0442-PX-52.md) |
| 2026-12-15 08:56 | PX-53 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-12-15-0856-PX-53.md) |
| 2026-12-11 08:42 | PX-45 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-12-11-0842-PX-45.md) |
| 2026-12-11 08:25 | PX-45, PX-52 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-12-11-0825-PX-45-PX-52.md) |
| 2026-12-11 07:10 | PX-52 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-12-11-0710-PX-52.md) |
| 2026-12-01 22:13 | PX-48 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-12-01-2213-PX-48.md) |
| 2026-11-20 19:29 | PX-12, PX-31, PX-42, PX-44 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-20-1929-PX-12-PX-31-PX-42-PX-44.md) |
| 2026-11-20 19:29 | PX-24 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-20-1929-PX-24.md) |
| 2026-11-19 22:52 | PX-49 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-19-2252-PX-49.md) |
| 2026-11-19 22:46 | PX-51 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-19-2246-PX-51.md) |
| 2026-11-18 22:02 | PX-46, PX-47 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-18-2202-PX-46-PX-47.md) |
| 2026-11-18 21:55 | PX-48 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-2155-PX-48.md) |
| 2026-11-18 20:53 | PX-45, PX-49 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-18-2053-PX-45-PX-49.md) |
| 2026-11-18 20:36 | PX-46, PX-47 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-18-2036-PX-46-PX-47.md) |
| 2026-11-18 19:07 | PX-46, PX-49 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-18-1907-PX-46-PX-49.md) |
| 2026-11-18 18:42 | PX-45 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1842-PX-45.md) |
| 2026-11-18 17:28 | PX-45, PX-46, PX-47 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-18-1728-PX-45-PX-46-PX-47.md) |
| 2026-11-18 17:20 | PX-49 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1720-PX-49.md) |
| 2026-11-18 17:00 | PX-46 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1700-PX-46.md) |
| 2026-11-18 16:50 | PX-46 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-1650-PX-46.md) |
| 2026-11-18 16:40 | PX-47 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1640-PX-47.md) |
| 2026-11-18 16:37 | PX-46 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-1637-PX-46.md) |
| 2026-11-18 16:36 | PX-46 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-1636-PX-46.md) |
| 2026-11-18 16:27 | PX-47 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1627-PX-47.md) |
| 2026-11-18 16:08 | PX-47 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-1608-PX-47.md) |
| 2026-11-18 15:53 | PX-47 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-1553-PX-47.md) |
| 2026-11-18 15:45 | PX-47 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-1545-PX-47.md) |
| 2026-11-18 15:42 | PX-47 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-1542-PX-47.md) |
| 2026-11-18 15:40 | PX-47 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-1540-PX-47.md) |
| 2026-11-18 14:14 | PX-44, PX-45, PX-46 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-18-1414-PX-44-PX-45-PX-46.md) |
| 2026-11-18 13:49 | PX-09, PX-31, PX-32 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-18-1349-PX-09-PX-31-PX-32.md) |
| 2026-11-18 13:37 | PX-06, PX-07, PX-37, PX-38 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-18-1337-PX-06-PX-07-PX-37-PX-38.md) |
| 2026-11-18 12:21 | PX-01, PX-44, PX-45 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-18-1221-PX-01-PX-44-PX-45.md) |
| 2026-11-18 12:13 | PX-01, PX-44, PX-45 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-18-1213-PX-01-PX-44-PX-45.md) |
| 2026-11-18 12:10 | PX-04, PX-05 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-18-1210-PX-04-PX-05.md) |
| 2026-11-18 12:01 | PX-31, PX-32, PX-41 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-18-1201-PX-31-PX-32-PX-41.md) |
| 2026-11-18 11:53 | PX-04, PX-05 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-18-1153-PX-04-PX-05.md) |
| 2026-11-18 11:46 | PX-42 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1146-PX-42.md) |
| 2026-11-18 11:45 | PX-04, PX-05 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-18-1145-PX-04-PX-05.md) |
| 2026-11-18 11:44 | PX-01 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1144-PX-01.md) |
| 2026-11-19 21:29 | PX-51 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-19-2129-PX-51.md) |
| 2026-11-18 11:40 | PX-10, PX-44, PX-50 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-18-1140-PX-10-PX-44-PX-50.md) |
| 2026-11-18 11:37 | PX-50 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1137-PX-50.md) |
| 2026-11-18 10:16 | PX-01 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1016-PX-01.md) |
| 2026-11-18 10:14 | PX-10 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-1014-PX-10.md) |
| 2026-11-18 09:52 | PX-10, PX-41, PX-36, PX-42, PX-40, PX-44 | Experiencia (Playwright) | 5/6 recorridos bien | [run](runs/2026-11-18-0952-PX-10-PX-41-PX-36-PX-42-PX-40-PX-44.md) |
| 2026-11-18 09:19 | PX-07, PX-20 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-18-0919-PX-07-PX-20.md) |
| 2026-11-18 09:20 | PX-31 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-0920-PX-31.md) |
| 2026-11-18 09:10 | PX-09, PX-31, PX-32, PX-41, PX-42 | Experiencia (Playwright) | 5/5 recorridos bien | [run](runs/2026-11-18-0910-PX-09-PX-31-PX-32-PX-41-PX-42.md) |
| 2026-11-18 08:59 | PX-09, PX-31, PX-32, PX-41, PX-42 | Experiencia (Playwright) | 4/5 recorridos bien | [run](runs/2026-11-18-0859-PX-09-PX-31-PX-32-PX-41-PX-42.md) |
| 2026-11-18 08:53 | PX-31, PX-32 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-18-0853-PX-31-PX-32.md) |
| 2026-11-18 08:45 | PX-31, PX-32 | Experiencia (Playwright) | 0/2 recorridos bien | [run](runs/2026-11-18-0845-PX-31-PX-32.md) |
| 2026-11-18 08:40 | PX-31, PX-32 | Experiencia (Playwright) | 0/2 recorridos bien | [run](runs/2026-11-18-0840-PX-31-PX-32.md) |
| 2026-11-18 08:36 | PX-31 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-0836-PX-31.md) |
| 2026-11-18 08:36 | PX-32 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-0836-PX-32.md) |
| 2026-11-18 08:24 | PX-36, PX-42, PX-40 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-18-0824-PX-36-PX-42-PX-40.md) |
| 2026-11-18 08:24 | PX-15, PX-31, PX-32, PX-41 | Experiencia (Playwright) | 2/4 recorridos bien | [run](runs/2026-11-18-0824-PX-15-PX-31-PX-32-PX-41.md) |
| 2026-11-18 08:21 | PX-30 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-0821-PX-30.md) |
| 2026-11-18 08:12 | PX-12, PX-28, PX-37 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-18-0812-PX-12-PX-28-PX-37.md) |
| 2026-11-18 08:12 | PX-38, PX-30 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-18-0812-PX-38-PX-30.md) |
| 2026-11-18 07:36 | PX-11, PX-12, PX-29, PX-35, PX-38, PX-30, PX-39 | Experiencia (Playwright) | 6/7 recorridos bien | [run](runs/2026-11-18-0736-PX-11-PX-12-PX-29-PX-35-PX-38-PX-30-PX-39.md) |
| 2026-11-18 07:36 | PX-04, PX-10, PX-31, PX-32, PX-36, PX-42, PX-40 | Experiencia (Playwright) | 7/7 recorridos bien | [run](runs/2026-11-18-0736-PX-04-PX-10-PX-31-PX-32-PX-36-PX-42-PX-40.md) |
| 2026-11-18 06:06 | PX-06, PX-07, PX-08, PX-09, PX-11, PX-12, PX-24, PX-28, PX-29, PX-33, PX-35, PX-37, PX-38, PX-43, PX-20, PX-30, PX-39 | Experiencia (Playwright) | 13/17 recorridos bien | [run](runs/2026-11-18-0606-PX-06-PX-07-PX-08-PX-09-PX-11-PX-12-PX-24-PX-28-PX-29-PX-33-PX-35-PX-37-PX-38-PX-43-PX-20-PX-30-PX-39.md) |
| 2026-11-18 06:06 | PX-03, PX-04, PX-05, PX-10, PX-15, PX-31, PX-32, PX-41, PX-36, PX-42, PX-40 | Experiencia (Playwright) | 6/11 recorridos bien | [run](runs/2026-11-18-0606-PX-03-PX-04-PX-05-PX-10-PX-15-PX-31-PX-32-PX-41-PX-36-PX-42-PX-40.md) |
| 2026-11-18 06:04 | PX-42 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-18-0604-PX-42.md) |
| 2026-11-18 07:30 | PX-41, PX-36, PX-40 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-18-0730-PX-41-PX-36-PX-40.md) |
| 2026-11-18 07:27 | PX-41 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-0727-PX-41.md) |
| 2026-11-18 07:13 | PX-41, PX-36, PX-40 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-18-0713-PX-41-PX-36-PX-40.md) |
| 2026-11-18 07:11 | PX-41, PX-36, PX-40 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-18-0711-PX-41-PX-36-PX-40.md) |
| 2026-11-18 06:13 | PX-10, PX-15, PX-32, PX-43, PX-39, PX-40 | Experiencia (Playwright) | 6/6 recorridos bien | [run](runs/2026-11-18-0613-PX-10-PX-15-PX-32-PX-43-PX-39-PX-40.md) |
| 2026-11-18 06:06 | PX-43 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-18-0606-PX-43.md) |
| 2026-11-17 21:38 | PX-15, PX-36, PX-40 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-17-2138-PX-15-PX-36-PX-40.md) |
| 2026-11-17 21:26 | PX-15, PX-36, PX-40 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-17-2126-PX-15-PX-36-PX-40.md) |
| 2026-11-17 21:25 | PX-27 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-2125-PX-27.md) |
| 2026-11-17 21:22 | PX-27 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-2122-PX-27.md) |
| 2026-11-17 21:13 | PX-36, PX-40 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-2113-PX-36-PX-40.md) |
| 2026-11-17 21:11 | PX-28, PX-43, PX-36 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-17-2111-PX-28-PX-43-PX-36.md) |
| 2026-11-17 20:58 | PX-36, PX-40 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-2058-PX-36-PX-40.md) |
| 2026-11-17 20:31 | PX-10, PX-15, PX-28, PX-36, PX-40 | Experiencia (Playwright) | 5/5 recorridos bien | [run](runs/2026-11-17-2031-PX-10-PX-15-PX-28-PX-36-PX-40.md) |
| 2026-11-17 20:27 | PX-04, PX-41, PX-42, PX-40 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-17-2027-PX-04-PX-41-PX-42-PX-40.md) |
| 2026-11-17 20:19 | PX-04 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-2019-PX-04.md) |
| 2026-11-17 20:13 | PX-04, PX-41 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-2013-PX-04-PX-41.md) |
| 2026-11-17 19:59 | PX-04, PX-05, PX-41 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-17-1959-PX-04-PX-05-PX-41.md) |
| 2026-11-17 19:50 | PX-07, PX-10, PX-31, PX-32 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-17-1950-PX-07-PX-10-PX-31-PX-32.md) |
| 2026-11-17 19:45 | PX-36, PX-40 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-1945-PX-36-PX-40.md) |
| 2026-11-17 19:42 | PX-12, PX-42 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-1942-PX-12-PX-42.md) |
| 2026-11-17 19:41 | PX-07, PX-28, PX-32, PX-38, PX-36, PX-39 | Experiencia (Playwright) | 4/6 recorridos bien | [run](runs/2026-11-17-1941-PX-07-PX-28-PX-32-PX-38-PX-36-PX-39.md) |
| 2026-11-17 19:40 | PX-04, PX-41 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-1940-PX-04-PX-41.md) |
| 2026-11-17 19:35 | PX-43 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-1935-PX-43.md) |
| 2026-11-17 19:34 | PX-36, PX-40 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-17-1934-PX-36-PX-40.md) |
| 2026-11-17 19:05 | PX-07, PX-10, PX-31, PX-32, PX-41 | Experiencia (Playwright) | 2/5 recorridos bien | [run](runs/2026-11-17-1905-PX-07-PX-10-PX-31-PX-32-PX-41.md) |
| 2026-11-17 19:03 | PX-10, PX-15, PX-28, PX-32, PX-37, PX-41, PX-36, PX-40 | Experiencia (Playwright) | 6/8 recorridos bien | [run](runs/2026-11-17-1903-PX-10-PX-15-PX-28-PX-32-PX-37-PX-41-PX-36-PX-40.md) |
| 2026-11-17 19:01 | PX-04, PX-10, PX-12, PX-28, PX-41, PX-36, PX-42 | Experiencia (Playwright) | 5/7 recorridos bien | [run](runs/2026-11-17-1901-PX-04-PX-10-PX-12-PX-28-PX-41-PX-36-PX-42.md) |
| 2026-11-17 18:56 | PX-31, PX-32 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-17-1856-PX-31-PX-32.md) |
| 2026-11-17 18:50 | PX-40 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-1850-PX-40.md) |
| 2026-11-17 18:50 | PX-10, PX-41 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-1850-PX-10-PX-41.md) |
| 2026-11-17 18:43 | PX-10, PX-41 | Experiencia (Playwright) | 0/2 recorridos bien | [run](runs/2026-11-17-1843-PX-10-PX-41.md) |
| 2026-11-17 18:38 | PX-07 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-1838-PX-07.md) |
| 2026-11-17 18:20 | PX-10, PX-15, PX-28, PX-36, PX-40 | Experiencia (Playwright) | 4/5 recorridos bien | [run](runs/2026-11-17-1820-PX-10-PX-15-PX-28-PX-36-PX-40.md) |
| 2026-11-17 18:13 | PX-07, PX-10, PX-15, PX-31, PX-32, PX-41 | Experiencia (Playwright) | 5/6 recorridos bien | [run](runs/2026-11-17-1813-PX-07-PX-10-PX-15-PX-31-PX-32-PX-41.md) |
| 2026-11-17 18:10 | PX-40 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-1810-PX-40.md) |
| 2026-11-17 18:05 | PX-41 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-1805-PX-41.md) |
| 2026-11-17 17:21 | PX-20 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-1721-PX-20.md) |
| 2026-11-17 13:52 | PX-28, PX-38, PX-39 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-17-1352-PX-28-PX-38-PX-39.md) |
| 2026-11-17 13:46 | PX-20 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-1346-PX-20.md) |
| 2026-11-17 13:34 | PX-12, PX-29, PX-31, PX-33, PX-35, PX-30 | Experiencia (Playwright) | 6/6 recorridos bien | [run](runs/2026-11-17-1334-PX-12-PX-29-PX-31-PX-33-PX-35-PX-30.md) |
| 2026-11-17 13:20 | PX-39 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-1320-PX-39.md) |
| 2026-11-17 13:06 | PX-39 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-1306-PX-39.md) |
| 2026-11-17 12:49 | PX-39 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-1249-PX-39.md) |
| 2026-11-17 12:31 | PX-39 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-1231-PX-39.md) |
| 2026-11-17 11:54 | PX-28, PX-35, PX-38, PX-20, PX-30 | Experiencia (Playwright) | 5/5 recorridos bien | [run](runs/2026-11-17-1154-PX-28-PX-35-PX-38-PX-20-PX-30.md) |
| 2026-11-17 11:42 | PX-12, PX-28, PX-29, PX-31, PX-33, PX-35, PX-30, PX-39 | Experiencia (Playwright) | 7/8 recorridos bien | [run](runs/2026-11-17-1142-PX-12-PX-28-PX-29-PX-31-PX-33-PX-35-PX-30-PX-39.md) |
| 2026-11-17 11:25 | PX-39 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-1125-PX-39.md) |
| 2026-11-17 11:00 | PX-39 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-1100-PX-39.md) |
| 2026-11-17 10:48 | PX-38, PX-20, PX-39 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-17-1048-PX-38-PX-20-PX-39.md) |
| 2026-11-17 10:41 | PX-39 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-1041-PX-39.md) |
| 2026-11-17 10:22 | PX-38, PX-20 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-1022-PX-38-PX-20.md) |
| 2026-11-17 10:05 | PX-39 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-1005-PX-39.md) |
| 2026-11-17 09:32 | PX-12, PX-29, PX-31, PX-33, PX-35, PX-30, PX-39 | Experiencia (Playwright) | 6/7 recorridos bien | [run](runs/2026-11-17-0932-PX-12-PX-29-PX-31-PX-33-PX-35-PX-30-PX-39.md) |
| 2026-11-17 09:31 | PX-28, PX-35, PX-37, PX-38, PX-20, PX-30 | Experiencia (Playwright) | 5/6 recorridos bien | [run](runs/2026-11-17-0931-PX-28-PX-35-PX-37-PX-38-PX-20-PX-30.md) |
| 2026-11-17 09:10 | PX-16 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-0910-PX-16.md) |
| 2026-11-17 08:50 | PX-36 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-0850-PX-36.md) |
| 2026-11-17 07:40 | PX-03, PX-04, PX-06, PX-07, PX-10, PX-12, PX-28, PX-31, PX-32, PX-36 | Experiencia (Playwright) | 9/10 recorridos bien | [run](runs/2026-11-17-0740-PX-03-PX-04-PX-06-PX-07-PX-10-PX-12-PX-28-PX-31-PX-32-PX-36.md) |
| 2026-11-17 06:35 | PX-10, PX-12, PX-28, PX-29, PX-32, PX-35, PX-37, PX-36 | Experiencia (Playwright) | 8/8 recorridos bien | [run](runs/2026-11-17-0635-PX-10-PX-12-PX-28-PX-29-PX-32-PX-35-PX-37-PX-36.md) |
| 2026-11-17 06:16 | PX-14, PX-16 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-0616-PX-14-PX-16.md) |
| 2026-11-17 05:55 | PX-14, PX-16 | Experiencia (Playwright) | 0/2 recorridos bien | [run](runs/2026-11-17-0555-PX-14-PX-16.md) |
| 2026-11-17 05:51 | PX-37, PX-20 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-0551-PX-37-PX-20.md) |
| 2026-11-17 05:44 | PX-28, PX-35, PX-36 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-17-0544-PX-28-PX-35-PX-36.md) |
| 2026-11-17 05:39 | PX-10, PX-12, PX-33, PX-30 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-17-0539-PX-10-PX-12-PX-33-PX-30.md) |
| 2026-11-17 05:16 | PX-10, PX-12, PX-28, PX-29, PX-31, PX-32, PX-35, PX-36 | Experiencia (Playwright) | 7/8 recorridos bien | [run](runs/2026-11-17-0516-PX-10-PX-12-PX-28-PX-29-PX-31-PX-32-PX-35-PX-36.md) |
| 2026-11-17 04:59 | PX-28, PX-31, PX-35, PX-37, PX-20 | Experiencia (Playwright) | 5/5 recorridos bien | [run](runs/2026-11-17-0459-PX-28-PX-31-PX-35-PX-37-PX-20.md) |
| 2026-11-17 04:53 | PX-20 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-0453-PX-20.md) |
| 2026-11-17 04:35 | PX-04, PX-12, PX-24, PX-28, PX-29, PX-31, PX-33, PX-35, PX-20 | Experiencia (Playwright) | 8/9 recorridos bien | [run](runs/2026-11-17-0435-PX-04-PX-12-PX-24-PX-28-PX-29-PX-31-PX-33-PX-35-PX-20.md) |
| 2026-11-17 04:08 | PX-32 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-0408-PX-32.md) |
| 2026-11-17 03:59 | PX-30 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-0359-PX-30.md) |
| 2026-11-17 03:52 | PX-03, PX-04, PX-07, PX-12, PX-15, PX-24, PX-28, PX-29, PX-31, PX-32, PX-33, PX-20, PX-30, PX-36 | Experiencia (Playwright) | 13/14 recorridos bien | [run](runs/2026-11-17-0352-PX-03-PX-04-PX-07-PX-12-PX-15-PX-24-PX-28-PX-29-PX-31-PX-32-PX-33-PX-20-PX-30-PX-36.md) |
| 2026-11-17 03:52 | PX-30 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-0352-PX-30.md) |
| 2026-11-17 03:37 | PX-32 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-17-0337-PX-32.md) |
| 2026-11-17 03:00 | PX-10, PX-12, PX-24, PX-28, PX-29, PX-31, PX-32, PX-33, PX-35, PX-20, PX-30 | Experiencia (Playwright) | 9/11 recorridos bien | [run](runs/2026-11-17-0300-PX-10-PX-12-PX-24-PX-28-PX-29-PX-31-PX-32-PX-33-PX-35-PX-20-PX-30.md) |
| 2026-11-17 02:57 | PX-06, PX-10, PX-28, PX-31, PX-32, PX-36 | Experiencia (Playwright) | 2/6 recorridos bien | [run](runs/2026-11-17-0257-PX-06-PX-10-PX-28-PX-31-PX-32-PX-36.md) |
| 2026-11-17 02:44 | PX-08, PX-09 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-0244-PX-08-PX-09.md) |
| 2026-11-17 02:39 | PX-09 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-0239-PX-09.md) |
| 2026-11-17 02:35 | PX-36 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-0235-PX-36.md) |
| 2026-11-17 02:04 | PX-03, PX-07, PX-09, PX-10, PX-28, PX-31, PX-32, PX-20 | Experiencia (Playwright) | 7/8 recorridos bien | [run](runs/2026-11-17-0204-PX-03-PX-07-PX-09-PX-10-PX-28-PX-31-PX-32-PX-20.md) |
| 2026-11-17 01:43 | PX-04, PX-08, PX-09, PX-11, PX-15, PX-20 | Experiencia (Playwright) | 6/6 recorridos bien | [run](runs/2026-11-17-0143-PX-04-PX-08-PX-09-PX-11-PX-15-PX-20.md) |
| 2026-11-17 01:40 | PX-33, PX-30 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-0140-PX-33-PX-30.md) |
| 2026-11-17 01:31 | PX-04, PX-12 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-17-0131-PX-04-PX-12.md) |
| 2026-11-17 01:24 | PX-03, PX-07, PX-10, PX-28, PX-31, PX-32 | Experiencia (Playwright) | 6/6 recorridos bien | [run](runs/2026-11-17-0124-PX-03-PX-07-PX-10-PX-28-PX-31-PX-32.md) |
| 2026-11-17 01:24 | PX-12, PX-28, PX-29, PX-30 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-17-0124-PX-12-PX-28-PX-29-PX-30.md) |
| 2026-11-17 01:16 | PX-24, PX-31, PX-33, PX-20 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-17-0116-PX-24-PX-31-PX-33-PX-20.md) |
| 2026-11-17 01:11 | PX-33 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-17-0111-PX-33.md) |
| 2026-11-16 23:05 | PX-31 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-2305-PX-31.md) |
| 2026-11-16 22:39 | PX-03, PX-07, PX-09, PX-10, PX-12, PX-24, PX-28, PX-29, PX-31 | Experiencia (Playwright) | 8/9 recorridos bien | [run](runs/2026-11-16-2239-PX-03-PX-07-PX-09-PX-10-PX-12-PX-24-PX-28-PX-29-PX-31.md) |
| 2026-11-16 22:23 | PX-07, PX-09, PX-10, PX-24, PX-31 | Experiencia (Playwright) | 3/5 recorridos bien | [run](runs/2026-11-16-2223-PX-07-PX-09-PX-10-PX-24-PX-31.md) |
| 2026-11-16 21:17 | PX-04, PX-12, PX-28, PX-29, PX-30 | Experiencia (Playwright) | 5/5 recorridos bien | [run](runs/2026-11-16-2117-PX-04-PX-12-PX-28-PX-29-PX-30.md) |
| 2026-11-16 20:58 | PX-25 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-2058-PX-25.md) |
| 2026-11-16 20:46 | PX-03, PX-06, PX-28, PX-30 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-16-2046-PX-03-PX-06-PX-28-PX-30.md) |
| 2026-11-16 20:34 | PX-06, PX-10, PX-12, PX-15 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-16-2034-PX-06-PX-10-PX-12-PX-15.md) |
| 2026-11-16 20:24 | PX-03, PX-04, PX-06, PX-10, PX-12, PX-15 | Experiencia (Playwright) | 4/6 recorridos bien | [run](runs/2026-11-16-2024-PX-03-PX-04-PX-06-PX-10-PX-12-PX-15.md) |
| 2026-11-16 20:21 | PX-12 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-2021-PX-12.md) |
| 2026-11-16 20:19 | PX-28 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-2019-PX-28.md) |
| 2026-11-16 20:19 | PX-30 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-2019-PX-30.md) |
| 2026-11-16 20:16 | PX-28 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-2016-PX-28.md) |
| 2026-11-16 20:11 | PX-29 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-2011-PX-29.md) |
| 2026-11-16 20:11 | PX-28 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-2011-PX-28.md) |
| 2026-11-16 20:09 | PX-28 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-2009-PX-28.md) |
| 2026-11-16 20:05 | PX-03 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-2005-PX-03.md) |
| 2026-11-16 19:57 | PX-12, PX-29 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-16-1957-PX-12-PX-29.md) |
| 2026-11-16 19:52 | PX-03, PX-04, PX-06, PX-10, PX-12, PX-15 | Experiencia (Playwright) | 1/6 recorridos bien | [run](runs/2026-11-16-1952-PX-03-PX-04-PX-06-PX-10-PX-12-PX-15.md) |
| 2026-11-16 19:52 | PX-27 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1952-PX-27.md) |
| 2026-11-16 19:35 | PX-04, PX-12, PX-29 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-16-1935-PX-04-PX-12-PX-29.md) |
| 2026-11-16 19:24 | PX-12, PX-29 | Experiencia (Playwright) | 0/2 recorridos bien | [run](runs/2026-11-16-1924-PX-12-PX-29.md) |
| 2026-11-16 19:23 | PX-01, PX-02, PX-13, PX-27 | Experiencia (Playwright) | 2/4 recorridos bien | [run](runs/2026-11-16-1923-PX-01-PX-02-PX-13-PX-27.md) |
| 2026-11-16 19:06 | PX-01, PX-02 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-16-1906-PX-01-PX-02.md) |
| 2026-11-16 18:55 | PX-15 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1855-PX-15.md) |
| 2026-11-16 18:53 | PX-13, PX-27 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-16-1853-PX-13-PX-27.md) |
| 2026-11-16 18:46 | PX-20 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-1846-PX-20.md) |
| 2026-11-16 18:38 | PX-13 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1838-PX-13.md) |
| 2026-11-16 18:35 | PX-14, PX-15, PX-25 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-16-1835-PX-14-PX-15-PX-25.md) |
| 2026-11-16 18:26 | PX-13, PX-27 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-16-1826-PX-13-PX-27.md) |
| 2026-11-16 18:21 | PX-25 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1821-PX-25.md) |
| 2026-11-16 18:16 | PX-12 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1816-PX-12.md) |
| 2026-11-16 18:08 | PX-27 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-1808-PX-27.md) |
| 2026-11-16 18:05 | PX-04, PX-12 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-16-1805-PX-04-PX-12.md) |
| 2026-11-16 18:00 | PX-24 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1800-PX-24.md) |
| 2026-11-16 17:59 | PX-24 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-1759-PX-24.md) |
| 2026-11-16 17:02 | PX-20 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-1702-PX-20.md) |
| 2026-11-16 15:36 | PX-02, PX-10, PX-14 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-16-1536-PX-02-PX-10-PX-14.md) |
| 2026-11-16 15:21 | PX-01, PX-02, PX-23 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-16-1521-PX-01-PX-02-PX-23.md) |
| 2026-11-16 15:19 | PX-14, PX-16 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-16-1519-PX-14-PX-16.md) |
| 2026-11-16 15:00 | PX-02, PX-10, PX-11 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-16-1500-PX-02-PX-10-PX-11.md) |
| 2026-11-16 15:00 | PX-16 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1500-PX-16.md) |
| 2026-11-16 14:57 | PX-12 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1457-PX-12.md) |
| 2026-11-16 14:49 | PX-12 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-16-1449-PX-12.md) |
| 2026-11-16 14:47 | PX-01, PX-23 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-16-1447-PX-01-PX-23.md) |
| 2026-11-16 14:43 | PX-02, PX-11 | Experiencia (Playwright) | 0/2 recorridos bien | [run](runs/2026-11-16-1443-PX-02-PX-11.md) |
| 2026-11-16 14:30 | PX-12, PX-14, PX-16 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-16-1430-PX-12-PX-14-PX-16.md) |
| 2026-11-16 14:20 | PX-16 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-16-1420-PX-16.md) |
| 2026-11-16 14:10 | PX-01, PX-02, PX-10, PX-11, PX-13 | Experiencia (Playwright) | 3/5 recorridos bien | [run](runs/2026-11-16-1410-PX-01-PX-02-PX-10-PX-11-PX-13.md) |
| 2026-11-14 19:25 | PX-02, PX-10, PX-12, PX-14, PX-15 | Experiencia (Playwright) | 4/5 recorridos bien | [run](runs/2026-11-14-1925-PX-02-PX-10-PX-12-PX-14-PX-15.md) |
| 2026-11-14 18:38 | PX-02, PX-10, PX-15 | Experiencia (Playwright) | 2/3 recorridos bien | [run](runs/2026-11-14-1838-PX-02-PX-10-PX-15.md) |
| 2026-11-14 18:22 | PX-02, PX-04, PX-10, PX-12, PX-15 | Experiencia (Playwright) | 3/5 recorridos bien | [run](runs/2026-11-14-1822-PX-02-PX-04-PX-10-PX-12-PX-15.md) |
| 2026-11-14 18:19 | PX-04, PX-13 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-14-1819-PX-04-PX-13.md) |
| 2026-11-14 18:06 | PX-04, PX-10, PX-12 | Experiencia (Playwright) | 3/3 recorridos bien | [run](runs/2026-11-14-1806-PX-04-PX-10-PX-12.md) |
| 2026-11-14 18:00 | PX-12 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-14-1800-PX-12.md) |
| 2026-11-14 16:26 | PX-01, PX-02, PX-04, PX-05, PX-10, PX-11 | Experiencia (Playwright) | 6/6 recorridos bien | [run](runs/2026-11-14-1626-PX-01-PX-02-PX-04-PX-05-PX-10-PX-11.md) |
| 2026-11-13 17:13 | PX-01, PX-02, PX-03, PX-04, PX-05, PX-06, PX-07, PX-08, PX-09, PX-10, PX-11 | Experiencia (Playwright) | 11/11 recorridos bien | [run](runs/2026-11-13-1713-PX-01-PX-02-PX-03-PX-04-PX-05-PX-06-PX-07-PX-08-PX-09-PX-10-PX-11.md) |
| 2026-11-13 16:45 | PX-01, PX-02, PX-03, PX-04, PX-05, PX-06, PX-07, PX-08, PX-09 | Experiencia (Playwright) | 9/9 recorridos bien | [run](runs/2026-11-13-1645-PX-01-PX-02-PX-03-PX-04-PX-05-PX-06-PX-07-PX-08-PX-09.md) |
| 2026-11-13 16:32 | PX-02, PX-07, PX-08, PX-09 | Experiencia (Playwright) | 4/4 recorridos bien | [run](runs/2026-11-13-1632-PX-02-PX-07-PX-08-PX-09.md) |
| 2026-11-13 15:55 | PX-01, PX-02, PX-03, PX-04, PX-05, PX-06, PX-07, PX-08, PX-09 | Experiencia (Playwright) | 9/9 recorridos bien | [run](runs/2026-11-13-1555-PX-01-PX-02-PX-03-PX-04-PX-05-PX-06-PX-07-PX-08-PX-09.md) |
| 2026-11-13 15:46 | PX-01, PX-02, PX-03, PX-04, PX-05, PX-06 | Experiencia (Playwright) | 5/6 recorridos bien | [run](runs/2026-11-13-1546-PX-01-PX-02-PX-03-PX-04-PX-05-PX-06.md) |
| 2026-11-13 15:38 | PX-05 | Experiencia (Playwright) | 0/1 recorridos bien | [run](runs/2026-11-13-1538-PX-05.md) |
| 2026-11-13 15:37 | PX-05 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-13-1537-PX-05.md) |
| 2026-11-13 15:32 | PX-01, PX-05 | Experiencia (Playwright) | 1/2 recorridos bien | [run](runs/2026-11-13-1532-PX-01-PX-05.md) |
| 2026-11-13 15:14 | PX-01, PX-02, PX-03, PX-04, PX-05, PX-06 | Experiencia (Playwright) | 4/6 recorridos bien | [run](runs/2026-11-13-1514-PX-01-PX-02-PX-03-PX-04-PX-05-PX-06.md) |
| 2026-11-13 14:55 | PX-01, PX-02, PX-03, PX-04, PX-05 | Experiencia (Playwright) | 4/5 recorridos bien | [run](runs/2026-11-13-1455-PX-01-PX-02-PX-03-PX-04-PX-05.md) |
| 2026-11-13 14:15 | PX-01, PX-03 | Experiencia (Playwright) | 2/2 recorridos bien | [run](runs/2026-11-13-1415-PX-01-PX-03.md) |
| 2026-11-13 14:06 | PX-01 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-13-1406-PX-01.md) |
| 2026-11-13 12:00 | CV-01 a CV-17, EST-05 (decisiones HC-01 a HC-05 y B-02) | Vitest (`npx vitest run src/qa`) y Playwright iPhone 13 | 32 OK · 0 `.fails`; en vivo 3 capturas sin errores de página | [run](runs/2026-11-13-1200-hc-decisiones-vitest.md) |
| 2026-11-13 11:11 | PX-01 | Experiencia (Playwright) | 1/1 recorridos bien | [run](runs/2026-11-13-1111-PX-01.md) |
| 2026-11-13 11:00 | PX-01, PX-02, PX-03, PX-04, PX-05 | Experiencia (Playwright) | 5/5 recorridos bien | [run](runs/2026-11-13-1100-PX-01-PX-02-PX-03-PX-04-PX-05.md) |
| 2026-11-13 10:41 | PX-01, PX-02, PX-03, PX-04, PX-05 | Experiencia (Playwright) | 3/5 recorridos bien | [run](runs/2026-11-13-1041-PX-01-PX-02-PX-03-PX-04-PX-05.md) |
| 2026-11-13 10:18 | CV-01 a CV-15 | Vitest (`npx vitest run src/qa`) | 24 OK · 1 `.fails` esperado (CV-07, B-02) | [run](runs/2026-11-13-1018-cv-convivencia-vitest.md) |
