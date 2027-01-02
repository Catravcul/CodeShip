# Contradicciones entre los maestros y lo construido (para Berón)

Revisión del 2026-12-25 con Universo V1.1, Sabana V4.8 y BIO-001 V1.0. Nada de esto se ha cambiado en el juego: cada
punto espera la decisión de Berón. Al decidir, se marca aquí y se anota en el documento de diseño que toque.

## RTS (macrocosmos, [../design/macrocosmos.md](../design/macrocosmos.md), `src/modules/macrocosmos/`)

- [x] **C1. Hechizos o combate físico.** *Decidido 2026-12-25 ([D-C1](decisiones.md)): el cuerpo a cuerpo también es hechicería (modificar órganos, células y átomos); dos inclinaciones, cuerpo e invocación.* Construido: los guerreros se lanzan hechizos («soplos amistosos») que gastan
  energía; los fuertes gastan la solidez de los edificios. Sabana §09: «combate físico sin armas, con resistencia,
  fuerza, agilidad, equilibrio, concentración y cooperación». ¿Se cambian los hechizos por combate físico, conviven los
  dos o los hechizos son la forma «física» de los poderes?
- [x] **C2. Quiénes son las unidades.** *Decidido 2026-12-25 ([D-C2b](decisiones.md)): cada unidad = nivel × profesión × inclinación (cuerpo / invocación). Hecho en el juego.* Construido: cinco niveles por tipo de ser (fauna en forma humana, maestros,
  emblemas, guardián con su barrera, héroes como el Wendigo). Sabana §09: unidades por profesión (constructores,
  agricultores, científicos, ingenieros, guerreros, estrategas, médicos, exploradores, pilotos, especialistas en
  simbiosis), «ciudadanos participantes, no seres creados instantáneamente»; héroes físicos, científicos, ingenieros y
  simbióticos. ¿Las profesiones sustituyen a los cinco niveles, o los niveles son el rango y la profesión el oficio?
- [x] **C3. Recursos.** *Decidido 2026-12-25 ([D-C3](decisiones.md)): los cinco del maestro, con el agua como sistema secundario y la población subida por las Residencias. Hecho en el juego (`src/modules/macrocosmos/`).* Construido: energía, materiales y sustento (el tope del ejército). Sabana §07: biomasa, materia
  técnica, energía, alimentos y conocimiento, con el agua como sistema secundario; el tope de población lo suben las
  Residencias (SAB-004), como las granjas.
- [x] **C4. Edificios del RTS.** *Decidido 2026-12-26 ([D-C4](decisiones.md)): cada santuario con su propio catálogo; la Sabana, los 26 SAB.* Construido: las estructuras salen de las salas del edificio del santuario 8 (Casa
  Santuario). Sabana §05: cada uno de los 26 edificios SAB tiene su papel RTS (SAB-003 núcleo con los trabajadores,
  SAB-004 población, SAB-001 guerreros, SAB-002 investigación…). ¿La Sabana usa su propio catálogo y el santuario 8 el
  suyo?
- [x] **C5. La fauna como guerreros.** *Decidido 2026-12-26 ([D-C5](decisiones.md)): los niveles van por el poder; nivel 1 = humanos normales recién llegados, los animales transformados son nivel 2. Hecho en el juego.* Construido: el nivel 1 es la fauna del santuario en forma humana. Sabana §01: la
  forma humanoide es voluntaria y la fauna silvestre conserva sus ciclos naturales; los ciudadanos son los moradores con
  cognición avanzada. ¿El nivel 1 son solo moradores ciudadanos que eligen la forma humana?

## Santuarios

- [x] **C6. Cuántos santuarios y de qué.** *Decidido 2026-12-25 ([D-C6](decisiones.md)): orden Tierra → Agua → Aire → Fuego → Núcleo, luego Espacio y Sol (números provisionales); puede haber más de un santuario por elemento y aún no se sabe cuántos; la historia de Doménica fija su propio orden.* CodeShip: 1 terrestre, 2 acuático, 3 aéreo, 4 subterráneo, 5 nucleico,
  6 espacial y el 8 (Casa Santuario). Universo §08: Tierra, Agua, Aire y Fuego (Fuego = oasis subterráneos y ambientes
  geotérmicos, con humanos normales); Espacio solo como horizonte, «no se fija como quinta civilización aprobada». Sabana
  §01, en cambio, sí pone Espacio (hábitats orbitales) en la lista. ¿El 4 subterráneo es Fuego? ¿Qué son el 5 nucleico,
  el 6 espacial y el 8 dentro del canon?
- [x] **C7. El santuario 1 no es solo Tierra.** *Decidido 2026-12-25 ([D-C7](decisiones.md)): el hielo es Tierra (fue el primer santuario de Tierra); el glaciar sigue en el 1.* CodeShip: el 1 tiene la sabana, la selva amazónica y el glaciar del mar de
  Ross (el santuario de hielo de Cold Sanctuary), y el polo es otro escenario. Universo §08: los santuarios de Tierra son
  Sabana y Amazonia. ¿El glaciar se queda en el 1 o pasa a otro (Agua)?

## La Sabana

- [x] **C8. Dos sabanas con los mismos edificios.** *Decidido 2026-12-26 ([D-C8](decisiones.md)): pasan al mapa nuevo; lengai se conserva hasta entonces.* Los SAB-003, 004 y 005 están construidos en la sabana recreada
  (`lengai`, la que tiene el dragón); el maestro los sitúa en el mapa SAB-MAP-001 (`sabana`), donde hoy son postes. Ya
  estaba en [pendientes SM5](../pendientes.md); el maestro no dice qué hacer con `lengai`. Hecho en la octava tanda de
  la sabana nueva (2026-12-26): hoy están en las dos.
- [x] **C9. Guardianes, emblemas y protectores.** *Decidido 2026-12-26 ([D-C9](decisiones.md)): BIO-001 es el segundo núcleo; el dragón sigue de guardián. Ley de los santuarios: dragón, catástrofe natural, insignias y jefe final.* El dragón guardián, la tormenta de polvo, la anaconda protectora y el
  cerdo emblema del 1 no aparecen en los maestros; BIO-001 sí, como «segundo núcleo». No chocan, pero ¿BIO-001 es el
  guardián del agua del 1 o convive con el dragón?
- [x] **C10. Escala ×2 de lo vivo.** *Decidido 2026-12-26 ([D-C10](decisiones.md)): se mantiene.* Regla nuestra (2026-12-11): fauna y flora de exterior al doble. Los maestros piden
  biodiversidad autóctona sin decir escala; Blender va a 1 unidad = 1 m. Sin cambio salvo que Berón diga.

## La carpeta de hielo (cast-love/earth/ice)

- [x] **C11. El yoga, con código o con el cuerpo.** *Decidido 2026-12-30 ([D-C11](decisiones.md)): los mandos del cuerpo se prueban en las salas de yoga por ahora; llevarlos a otras áreas se verá después.* [reglas.md](../design/reglas.md) §4.1: «todo se hace con retos de
  código», y nombra el yoga. La propuesta SIC de earth/ice (`Centro-Entrenamiento-Polar/plantillas/yoga-SIC/`,
  «0.1-propuesta») hace el yoga con mandos del cuerpo: un mando por articulación, sin macros de postura y sin código.
  Montado como dice la carpeta, solo en la sala de Yoga del Terreno Polar ([sic-yoga.md](../design/sic-yoga.md),
  2026-12-30); la regla no se ha cambiado. ¿Los mandos del cuerpo son una excepción para el yoga, sustituyen a los
  retos de código en los ejercicios, o deben convivir (el reto elige la postura y el cuerpo la hace)?

- [ ] **C12. Dónde vive el árbol carnívoro de hielo.** Cold Sanctuary
  ([contencion-arbol-cazador.md](../cold-sanctuary/areas/contencion-arbol-cazador.md), Berón 2026-11-05): «el árbol
  cazador queda solo en un piso específico de investigación», en una celda bajo el agua del Santuario Marino, para que
  el enjambre no salga. La matriz de hábitats de earth/ice (2026-12-29): el árbol y su red de miel y abejas, «en una
  celda silvestre propia» del casquete W1, en superficie. Montado como dice la matriz en el Terreno Polar, cerrado por
  una cresta de hielo ([terreno-polar.md](../design/terreno-polar.md), 2026-12-30). ¿Vale la celda de W1 en el Terreno
  Polar, o el árbol solo puede estar bajo el agua? (2026-12-30: se queda en W1 por elección del coordinador, no de
  Berón, hasta que él lo diga; quitarlo de la superficie es borrar su pieza de `reservas-polares.ts` y su vista.)

- [ ] **C13. La Residencia, cinco veces su lámina.** D-TP7 (Berón 2026-12-30): cada edificio polar se agranda entero
  hasta que su tronco deja 34 m de agua libre. Las láminas v01 no dibujan el tronco igual de ancho: 38 px de radio en
  Entrenamiento, 24–25 en Ciencias, Cultivo, Convivencia y el Maestro, 17 en la Residencia. Con la misma regla salen
  edificios de tamaños muy distintos: Entrenamiento, 184 m de alto; los otros cuatro, 280–299 m; la Residencia, 412 m
  y 309 m de ancho, más del doble que el Comandante Solar colosal (172 m), que el canon llama colosal. Montado como da
  la regla ([terreno-polar.md](../design/terreno-polar.md), 2026-12-30). ¿Vale así, se iguala la Residencia a los
  demás (con un tronco más ancho que el de su lámina), o crece también el colosal?

- [ ] **C14. El colosal de las nubes.** *(Resuelta la forma, Berón 2027-01-01 17:06: un dragón de gas con las burbujas de sus minis. Quedan el nombre, lo que da, y el mini de
  gas: la lámina del terreno lo dibuja como una manta, las dos del 17:06 como burbujas con velos, y la de las Residencias (17:24) como una manta con burbujas dentro; montada esta última, elección nuestra.)* BIO-001 es el Comandante del Agua y la guerra de las nubes lo llevaba. La plantilla de
  `cast-love/air/clouds` dibuja una manta pequeña bajo cada islote, sin colosal. Montado (2027-01-01) como la misma manta,
  gigante, con el nombre provisional «Comandante del Gas» y la misma agua que el árbol. ¿Vale esa criatura, ese nombre y lo que da?

## Dentro de los propios maestros

- Sabana §01 pone Espacio entre las especializaciones; Universo §08 dice que aún no es civilización aprobada (ver C6).
- Sabana §11 no aprueba 64 km² y §20 lo adopta como provisional: manda §20 (es la más reciente).
- El «Prompt reutilizable por edificio» cita V4.7: vale para V4.8.
