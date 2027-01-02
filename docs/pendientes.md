# Checklist de lo que queda (para retomar desde otro chat)

> Berón, 2026-12-14 21:44 (D161, D162): las tareas, como **checklist**; **marcar cada ítem `[x]` al terminarlo** (en el
> mismo PR que lo hace), para pasar de un chat a otro perdiendo poco. Una sesión nueva lee esto primero, luego
> [plan-2026-12-15.md](plan-2026-12-15.md) (D164–D169; antes [plan-2026-12-14.md](plan-2026-12-14.md)) y el último relevo ([relevo.md](relevo.md)). Orden sugerido: de arriba abajo.

## RM. El peso del mundo abierto (Berón 2027-01-02, [design/rendimiento-mundo.md](design/rendimiento-mundo.md))

- [x] RM1. Medir qué pesa: la gente (su pelo), no las sombras
- [x] RM2. Plantas que no aparecen de golpe; gente en malla ligera; ajustes «Detalle del mundo» y «Sombras»; «Interiores unidos» también en los polos
- [ ] RM3. Medir en el móvil de Berón si va fluido; lo siguiente que más pesa: la roca del oasis (459 000), los jefes finales y los edificios de los polos

## EM. Earth medio en mundo abierto (Berón 2027-01-02, [design/earth-medium.md](design/earth-medium.md))

- [x] EM1. El escenario `earth-medium`: terreno, río y lagunas, niebla del borde, once islas sobre árboles, plantas, 195 animales, diez maestros, 33 humanos y alfombras
- [x] EM2. Los diez edificios de las láminas en sus islas
- [x] EM2b. La Terminal de Vuelo, el edificio 11, provisional y con la nave, el bus, la ambulancia y los bomberos. Queda: su lámina (LS49)
- [x] EM3. El guardián (el tiranosaurio colosal, el mismo que en la guerra), el Comandante de la Tierra colosal de pie en el bosque y los dos jefes finales
- [ ] EM3b. De Berón: la lámina de los dos jefes finales (los de ahora son provisionales, diseño nuestro) y el visto bueno al guardián
- [x] EM4. Los interiores de los diez edificios con lámina: 45 salas. El de la Terminal, cuando tenga lámina
- [x] EM5. La selva, fuera del menú del mundo abierto (`soloGuerras`, `levels/data/escenarios.ts`); se queda en las guerras, y una partida guardada en ella se abre igual

## NU. Las nubes en mundo abierto (Berón 2027-01-01, [design/nubes-abierto.md](design/nubes-abierto.md))

- [x] NU1. El escenario `nubes`: el territorio con sus cinco hábitats, las diez islas, los ocho edificios con lámina, los minis y el colosal
- [x] NU2. El Edificio Maestro, las Residencias, el dragón de gas y las plantas de las láminas del 2027-01-01, y las islas donde las pone la planta
- [x] NU3. La fauna y la flora prehistóricas, al doble de su tamaño real (Berón 2027-01-01), las mismas especies que en la guerra
  ([nubes-abierto](design/nubes-abierto.md) «Su fauna y su flora»).
- [x] NU4. El guardián (el dragón de gas), las insignias y los dos jefes finales del reino, también aquí
- [x] NU6. Las islas por encima de la isla colosal, su propio mini debajo y los 33 humanos con su jornada (Berón 2027-01-01)
- [x] NU7. Los maestros de las nubes, uno por especie de su fauna
- [x] NU5. Los interiores de los diez edificios: 34 salas de las láminas, a las que se entra por la puerta o desde el Mapa
- [x] NU8. Las alfombras entre islas, para ella: una estación en cada isla y otra en la pradera

## TP. El Terreno Polar, el santuario de hielo nuevo (Berón 2026-12-30, [design/terreno-polar.md](design/terreno-polar.md))

- [x] TP1. El escenario `terreno-polar`, aparte del polo del dragón: los seis edificios de earth/ice en los nodos del plano v04, con pisos, muelles y alfombras
- [x] TP2. Los seis modelos detallados y su bucle de comparación con las láminas (`tools/blender/polar_abierto.py`, `tools/polar/comparar.py`); el Centro de Entrenamiento, con sus salas por ficha
- [x] TP3. Los muebles por ficha de Ciencias, Cultivo, Convivencia, Maestro y Residencia: dentro de los invernaderos y en las terrazas donde la lámina deja sitio
- [ ] TP3b. Más vueltas del bucle: los módulos uno a uno (CP de Ciencias, fichas 00–20 de Cultivo…), los cuartos encendidos por dentro, más verde en los invernaderos; los puntales del Centro de Entrenamiento
- [x] TP4. El Comandante Solar colosal del estudio v02, a todo detalle, en su témpano caminable (`tools/blender/polar_solar.py`)
- [ ] TP4b. El colosal, más vueltas: que lata, su halo y su aurora, más capas en la campana, tallos que paren el paso
- [x] TP5. Los mandos nuevos: las páginas SIC del yoga en la sala de Yoga ([sic-yoga.md](design/sic-yoga.md))
- [x] TP5c. Los ejercicios de pie de Mysore que la carpeta ha ganado (siete, 2026-12-30), con selector de ejercicio
- [ ] TP5b. Las otras rebanadas del ciclo de aprendizaje (jaula de fuerza, cinta, anillas, remo), objetivos de instructor y que el cuerpo sea ella
- [x] C11 (Berón, decidido 2026-12-30: se prueban en las salas de yoga; otras áreas, después). El yoga, con retos de código (regla 4.1) o con los mandos del cuerpo de earth/ice ([contradicciones](canon/contradicciones.md))
- [x] TP6. Las reservas de la matriz: las diez celdas, la colonia de Adelia, la del emperador y el casquete silvestre con el árbol carnívoro
- [ ] TP6b. Las especies de la matriz que faltan, la jornada y el trato de las familias nuevas, y la jornada de los humanos en estos edificios
- [ ] C12 (Berón). El árbol carnívoro: en su celda de W1 (matriz de earth/ice) o solo bajo el agua (Cold Sanctuary)
- [x] TP7. Troncos redondos de Ø 34 m en los seis edificios, cada uno **agrandado entero** a la escala de su lámina (Berón, D-TP7, 2026-12-30: «las láminas deben coincidir»): los seis regenerados con `polar_abierto.py` (184–412 m de alto), gente y muebles a tamaño real, muelles con torre de escaleras; recolocados a 10–120 m de sus nodos (con la huella real de cada modelo, estandartes incluidos) y cuatro icebergs apartados solo aquí; agua del tronco en cilindros, estaciones y pruebas al día; la fauna rodea los claros ([terreno-polar.md](design/terreno-polar.md)). Abierto para Berón: C13 (la Residencia sale cinco veces su lámina).

## PT. La portada principal y el foco de los mapas (Berón 2026-12-26, [design/portada.md](design/portada.md))

- [x] Portada con Simulación, Historia, Guerras y catálogos; santuarios con carrusel de elementos; foco compartido en el mapa mundi y en la fauna de la sabana; partidas en Historia
- [ ] Perfiles, copia en Drive u OneDrive e importar o exportar partidas (de la plantilla `tools/civilizacion`): no hechos
- [ ] Campañas de Kushal y Nevaeh (en Historia, con candado hasta entonces)
- [x] La vista de la guerra (macrocosmos): «Crear sala» de Guerras empieza una guerra con la Sabana y el Polo
- [x] Los menús según las cuatro láminas de Berón (El Mundo, Historia, Guerras, Catálogos 3D), en móvil y escritorio
- [x] Las ilustraciones y la lámina del mapa del mundo que dio Berón el 2026-12-26, puestas; el juego se llama CastLove
- [x] Los catálogos, con un indicador de carga (árbol dorado y progreso real) en vez de la figura antigua
- [ ] De Berón: la imagen de la ficha del mapa para la selva, la nave de agua, la planta, la isla, la órbita, el Sol, la Casa Santuario, el Subterráneo y el Núcleo (hoy, su portada de carga); y la lámina de El Mundo en el móvil
- [ ] El jaguar (y los demás animales de bloques) esculpido como en la lámina de Catálogos: hoy es la figura de bloques
- [ ] Pasar en CI los recorridos PX-44 `inicio`, PX-50 `partidas` y los que entran con `entrarEscenario` (en el PC de Berón no hay Playwright: no se corrieron en local)

> **Traspaso 2026-12-26:** empezar por [traspaso-2026-12-26.md](traspaso-2026-12-26.md) (sabana, polo, guerras).

## NG. Las nubes en las guerras (Berón 2027-01-01, [design/macrocosmos.md](design/macrocosmos.md) §7.6)

- [x] NG1. Ocho edificios, el terreno, el colosal y el mini de `air/clouds` en las guerras; lo anterior, como mapa y en el catálogo
- [x] NG2a. El Edificio maestro de su lámina «Matriz fundacional», y el colosal, un dragón de gas
- [x] NG2b. Las Residencias de su lámina, y bajo cada isla la manta con burbujas de luz
- [x] NG3. Dos mapas: los acantilados (fácil) y las nubes prehistóricas (medio), con seis animales del Carbonífero, su flora, su quimera y su abominación; el medio es una sola isla voladora colosal
- [ ] NG5 (idea de Berón, 2027-01-01 18:10). El mapa difícil: una isla colosal más avanzada, en órbita, con flora y fauna de quimeras. No empezarlo sin él
- [ ] NG4 (Berón). El nombre del colosal y si vale la manta con burbujas como mini de gas ([C14](canon/contradicciones.md))

## CN. Lo que piden los documentos maestros (Berón 2026-12-25, [canon/README.md](canon/README.md))

Antes, que Berón decida las [contradicciones](canon/contradicciones.md) C1–C10: lo de abajo no las presupone.

- [ ] CN1. Catálogo de edificios con los 26 códigos SAB del maestro (Sabana §05): los que aún no existen, como fichas
  vacías con su zona (A–F) y su papel RTS / mundo abierto, para que el catálogo `?edificios` y el Mapa los listen.
- [x] CN2. BIO-001, el Comandante del Agua (bio-001.md): modelo colosal según la referencia V0.9 y las plantillas 01–24
  cuando lleguen; su sitio en el mapa (lámina 06: E2, lámina 11: cuenca central, sin decidir, SM5).
  Hecho ya: su modelo de guerra y el mini (`bio-001`, `bio-001-mini`; [guerra-paquetes-rts.md](design/guerra-paquetes-rts.md)).
- [x] CN2b. El Comandante Solar del Polo, colosal y mini, en el mundo abierto y en la guerra ([design/comandante-solar.md](design/comandante-solar.md)).
- [x] CN2c. Las guerras del Polo, al día con `earth/ice` (2026-12-30): colosal nuevo, un mini por edificio, estandartes, escudos y fresas que alimentan.
- [x] CN2e. Los seis edificios de guerra del Polo, con las proporciones exactas de sus láminas v01: el tronco de Ø 34 m se alcanza agrandando el edificio entero, no ensanchándolo (Berón, 2026-12-30).
- [ ] CN2d. El taller del Polo en la guerra: no tiene lámina; sigue siendo el de su escenario simplificado (`polo-produccion`) y desentona con los otros seis.
- [x] CN2c. En la guerra, los mini solares dan energía por cada edificio que rondan.
- [ ] CN3. Extensiones mini de BIO-001 en cada edificio que la tenga (SAB-005, 006, 007, 008): misma inteligencia,
  sin reactor propio, forma según su función (en SAB-007, atrio de agua hasta una copa líquida con lluvia y arcoíris).
- [x] CN4. Lectura RTS de cada edificio desde arriba (Sabana §16): silueta, planta, elemento protagonista y emblema
  grande visible a zoom de juego. Hecho para SAB-001…006 desde sus láminas RTS ([guerra-revision.md](edificios-arbol/guerra-revision.md)).
- [ ] CN5. Protocolo de una plantilla por interior (Sabana §17) en los interiores que aún no la tienen: código Ixx por
  sala, planta sin techo, cada pared, suelo, techo, dos isométricas y componentes aislados.
- [x] CN2f. Earth medio en las guerras (Berón 2027-01-02): su mapa de dificultad media, su bando y la selva como mapa aparte ([macrocosmos.md](design/macrocosmos.md) §7.6b)
- [ ] CN2g. Earth medio: la lámina de sus dos jefes finales (hoy provisionales, ya en la guerra), el visto bueno de Berón al guardián (el tiranosaurio colosal) y al nombre del colosal, e insignias propias o las de la selva con su gestación, y un gigante propio para su catástrofe (hoy el de la selva)
- [ ] CN6. Fauna del mapa: los FAU que faltan (aves 015, reptiles 016, insectos 017, fauna acuática 018, anfibios 019),
  ya en SM4b; corredores ecológicos con paso bajo las conexiones elevadas (Sabana §21).
- [ ] CN7. Iluminación de los edificios sin fuego abierto (Sabana §03): revisar velas, antorchas u hogueras en los
  edificios-árbol de la Sabana.
- [x] CN9. Macrocosmos: unidades con `profesion` e inclinación cuerpo/invocación (`PROFESIONES`, `ataque`), aprobado por Berón 2026-12-25 23:19.
- [ ] CN8. Siguientes edificios en el orden del maestro: SAB-007 Agricultura Vertical (concepto V1.0 aprobado, §18),
  SAB-008 Cultivo Celular (§19, fábrica subterránea solo en la zona D), SAB-009 Biofabricación. Uno por hilo.

## LS. La ley de los santuarios (Berón 2026-12-26, [canon/decisiones.md](canon/decisiones.md))

Cada escenario: un **guardián al nivel del dragón** (el kraken, el Ichthyotitan y el Quetzalcoatlus cuentan), la
**catástrofe natural** de sus límites, sus **seis insignias** (animales de su hábitat, de los más dañados por los humanos), sus **dos jefes
finales** (un hombre y una mujer) y **un maestro por especie** de su fauna. La lista viva sale de `npx tsx tools/canon/ley-santuarios.ts` (datos en
`src/modules/levels/data/ley-santuarios.ts`); la tabla es su resumen del 2026-12-26.

| Escenario | Guardián | Catástrofe | Insignias (seis; la principal primero) | Jefes finales | Maestros por especie |
|---|---|---|---|---|---|
| 1 · hielo (`santuario`) | — | el piteraq | — (el cerdo se guarda para otro santuario) | el Wendigo | — (los de granja se guardan) |
| 1 · la Sabana (`sabana`) | el dragón | tormenta de polvo | pangolín, elefante, rinoceronte negro, león, licaón, guepardo | el Wendigo y la Wendigo de la Sabana | 17 de 17 |
| 1 · selva | — | el bosque que da vueltas | manatí, caimán negro, pirarucú, jaguar, charapa, boto | — | 0 de 10 |
| 1 · polo del dragón (`polo-dragon`) | el dragón de hielo | la ventisca | morsa, oso polar, ballena jorobada, beluga, reno, zorro ártico | el Wendigo y la Wendigo | 10 de 10 |
| 2 · nave | el kraken | — | cangrejo herradura, delfín, tiburón de Groenlandia, nautilo, pulpo, celacanto | el Wendigo y la Wendigo de la Nave de Agua (provisionales) | sin lista de especies |
| 2 · fondo | el Ichthyotitan | muro de corrientes | pez borrón, coral bambú, coral negro, anfípodo de la fosa, gamba de las fuentes, tiburón duende | el Wendigo y la Wendigo del Fondo Marino (provisionales) | sin lista de especies |
| 3 · reino | el dragón | tormenta eléctrica | abeja, paloma migratoria, abejorro, mariposa apolo, buitre dorsiblanco, langosta | el Wendigo y la Wendigo de las Nubes (provisionales) | sin lista de especies |
| 3 · isla | el Quetzalcoatlus | trombas marinas | paloma bravía, tortuga gigante, iguana terrestre, iguana marina, gavilán, pinzón | el Wendigo y la Wendigo de la Isla (provisionales) | sin lista de especies |
| 4 · oasis | el dragón del oasis | terremoto | proteo, ajolote, murciélago moreno, salangana, perrito de la pradera, conejo | el Wendigo y la Wendigo del Oasis Subterráneo (provisionales) | — |

- [x] LS48. Todos los humanos en todo santuario del mundo abierto, y toda su flora y su fauna al doble (Berón 2027-01-01, [reglas.md](design/reglas.md) §6.3 y §6.6). Queda: darles jornada en los edificios del Terreno Polar (TP6b).
- [ ] LS1. Dos jefes finales por santuario, un hombre y una mujer, diseñados con Berón ([design/jefes-finales.md](design/jefes-finales.md)). Hechos: los dos de la Sabana (el Wendigo y la Wendigo de la Sabana) y los dos del Polo (el Wendigo y la Wendigo). Provisionales, sin lámina: los dos del reino de las nubes; ya en su mundo abierto; falta la lámina de Berón; con armadura y alas de puro hueso (Berón, 2026-12-27); y con uniforme, liberados, las piezas atraviesan la tela. También provisionales, los dos del fondo marino (buzos sama-bajau, cráneo de tiburón y de martillo), ya en su mundo abierto y en las guerras: falta la lámina de Berón. También provisionales, los dos del santuario subterráneo (brasileños mestizos, de agua y de fuego), en su mundo abierto, en Guardianes y en las guerras: falta que Berón confirme Brasil y su lámina. También provisionales, los dos de la Tierra (earth medio), los dos de la nave de agua y los dos de la isla (2027-01-02): con ellos, ningún santuario del mundo abierto está sin sus dos; quedan sus láminas, y decidir los del espacio y el Sol.
- [x] LS12. Llevar a las guerras a los dos Wendigos de la Sabana (modelo ligero en `santuarios-guerra.ts`). Hecho: él y ella, y también la Wendigo del Polo; se elige a cuál llamar en el Edificio maestro.
- [x] LS21. Los edificios de guerra del Polo desde sus láminas: entrenamiento, ciencias, cultivo y convivencia (Berón 2026-12-27, [guerra-revision.md](edificios-arbol/guerra-revision.md) «Polo»).
- [x] LS22. El edificio maestro y las residencias del Polo, desde las láminas de Berón (mismo documento, «Polo»).
- [x] LS25. El colosal y los seis edificios de guerra del fondo marino, desde la carpeta `abism` de Berón ([guerra-revision.md](edificios-arbol/guerra-revision.md) «Abismo»).
- [x] LS27. El fondo de la fosa en las guerras: el agua, la barrera natural y las burbujas (Berón 2026-12-27, [macrocosmos.md](design/macrocosmos.md) §7.7), con los edificios del abismo puestos. Queda: sus jefes finales (LS1).
- [x] LS26. (Hecho: puestos en la entrada del fondo.) Residencias, Ciencias y Convivencia rehechas con sus láminas, y el Taller, nuevo ([guerra-revision.md](edificios-arbol/guerra-revision.md) «Abismo»).
- [x] LS29. Los dos colosales, los minis y los siete edificios de guerra del santuario subterráneo (Berón 2026-12-28, [guerra-revision.md](edificios-arbol/guerra-revision.md) «Oasis»). Queda: que Berón confirme cuál es el Maestro y cuál Entrenamiento.
- [x] LS30. El santuario subterráneo en las guerras (Berón 2026-12-28, [macrocosmos.md](design/macrocosmos.md) §7.9). Queda: láminas de su Taller, su Gestión hídrica y su Hospital.
- [x] LS31. El santuario subterráneo en mundo abierto (Berón 2026-12-28, [oasis.md](design/oasis.md)). Queda: sus maestros, uno por especie; y que Berón diga si le vale el dragón a 220 m.
- [ ] LS28. Rehacer Entrenamiento del abismo cuando Berón dé su lámina, y decidir si la guerra tiene un Centro de Ingeniería (su modelo ya está: `abismo-ingenieria`).
- [x] LS14. Un héroe por bando a elegir entre todos los humanos, que sube 6 niveles con formación y animales ([design/macrocosmos.md](design/macrocosmos.md) §7.3).
- [x] LS14b. Los Wendigos, héroes secundarios: llegan en el nivel 1 y suben hasta el 5 (Berón 2026-12-30, [design/macrocosmos.md](design/macrocosmos.md) §7.3.1).
- [x] LS37. Guerras: todos los miembros suben de nivel (reclutados 4, insignias 5, guardianes y Wendigos 6, héroe 7) y se forman; el Wendigo, tan alto como el héroe de su nivel (Berón 2026-12-30 14:51, [design/macrocosmos.md](design/macrocosmos.md) §7.3.2).
- [x] LS38. Guerras: todas las unidades llegan al nivel 8 y se distinguen por sus hechizos especiales, activos o pasivos (insignias 1, guardianes 2, Wendigos 3, héroes 4; Berón 2026-12-30 15:34, [design/macrocosmos.md](design/macrocosmos.md) §4.2).
- [x] LS45. Guerras: el Edificio maestro multiespecie en el nivel 2, los dos tipos de maestro, y convivencia de artes y cultura (Berón 2027-01-02, cambia lo del 2027-01-01; [design/macrocosmos.md](design/macrocosmos.md) §5.0b).
- [x] LS46. Guerras: el hospital, para turistas y animales: seguro de vida, cuatro áreas y formación médica (Berón 2027-01-01, [design/macrocosmos.md](design/macrocosmos.md) §5.0c).
- [x] LS48. Guerras: la Terminal de Vuelo (edificio 11), sus vuelos, el transporte público y la ambulancia (Berón 2027-01-02, [design/macrocosmos.md](design/macrocosmos.md) §3.3).
- [ ] LS49. De la Terminal, queda: su lámina y la de los vehículos (de Berón), y sus cifras. Ya está, con sus vehículos y sus turistas, en todos los santuarios ([turismo-abierto.md](design/turismo-abierto.md)); faltan la órbita y el Sol, cuando tengan edificios.
- [ ] LS47. Del hospital, queda: que Berón confirme dónde se estudia la medicina, y su lámina, con una o varias torres.
- [ ] LS49. Guerras, de Berón: qué unidades crea el Edificio maestro en el nivel 3 y si pide algo; y qué pasa con las tres mejoras de apoyo de convivencia.
- [x] LS44. Guerras: la hoja de formaciones, con selector de edificio y una fila por residente con su siguiente formación y su compra (Berón 2027-01-01, [design/macrocosmos.md](design/macrocosmos.md) §7.14).
- [x] LS42. Guerras: cada formación la da un instructor de nivel superior, propio o contratado de fuera (Irosene, Linduarda, Leo…), y ganan experiencia también quienes vencen a gente del rival y los animales en los retos (Berón 2026-12-31 14:03, [design/macrocosmos.md](design/macrocosmos.md) §7.3.4 y §7.8).
- [ ] LS43. Guerras: la figura y la cara de Leo, que ya da clase sin que se le vea (falta su aspecto: pedírselo a Berón).
- [x] LS40. Guerras: los edificios producen con gente dentro (2 puestos, 3 una vez mejorados, y automáticos al ampliarlos al máximo); rinde más quien más nivel tiene, y el rival también llena sus puestos (Berón 2026-12-30 17:05, [design/macrocosmos.md](design/macrocosmos.md) §5.2c).
- [x] LS39. Guerras: solo se sube de nivel con formaciones, que cuestan recursos por persona y nivel; al 8, solo con Nevaeh, escondida en el mapa (Berón 2026-12-30 17:05, [design/macrocosmos.md](design/macrocosmos.md) §7.3 y §7.3.3).
- [x] LS42. Guerras: investigar y llamar gente piden a alguien dentro del edificio, que es también el primero en dar sus clases; cada edificio tiene su puesto, también para el rival (Berón 2026-12-31 14:03, [design/macrocosmos.md](design/macrocosmos.md) §5.2e).
- [x] LS41. Guerras: la dureza de los edificios, aparte de ampliar: hasta la 7 (la 7, Berón 2026-12-31 10:15), cada una a la altura de la gente de ese nivel; también el rival y los núcleos (Berón 2026-12-30 17:41, [design/macrocosmos.md](design/macrocosmos.md) §5.2d).
- [x] LS40. Guerras: el marco de cada unidad, propia, rival o animal, con sus stats y su cara en 3D animada (Berón 2026-12-30 17:05, [design/macrocosmos.md](design/macrocosmos.md) §7.12).
- [x] LS40. Guerras: vuelve la experiencia por vencer animales, junto a las formaciones y hasta el nivel 7 (Berón 2026-12-31 10:15, [design/macrocosmos.md](design/macrocosmos.md) §7.3).
- [x] LS15. Los hechizos que el héroe desbloquea por nivel (sobre `data/hechizos.ts`).
- [x] LS16. Guerras: daño según el nivel y nivel 6 (§4.1), hechizos de los Wendigos y de los maestros hechiceros con su panel (§4.2) y cola de investigaciones (§5.1) ([design/macrocosmos.md](design/macrocosmos.md)).
- [x] LS17. Guerras: los maestros (nivel 2) piden ciencia, combate y animales vencidos, y se ven más grandes, el guerrero y el hechicero distintos; insignias y Wendigos, más grandes (§4.3).
- [x] LS18. Guerras: sin constructores; los edificios se levantan y se reparan solos, reparar cuesta su parte del coste, y los Wendigos y el héroe ayudan (§5.3); la trampa de recursos da también conocimiento.
- [x] LS19. Guerras: la forma liberada de los Wendigos como hechizo pasivo, solo al bajar del límite de energía (Berón 2026-12-27 12:11): nacen de hombre o de mujer y se liberan solos ([macrocosmos.md](design/macrocosmos.md) §4.2). Queda que el modo sin optimizar dibuje la forma humana.
- [x] LS28. Guerras: los comandantes colosales ya están al empezar, no se construyen y perderlos acaba la partida; admite más de uno por santuario (Berón 2026-12-28 04:53, [macrocosmos.md](design/macrocosmos.md) §5.0).
- [x] LS36. Guerras: la hoja de un edificio, en tres listas (unidades, mejoras, formaciones); las seis insignias, en lista; trampa «invencibles» (Berón 2026-12-30 14:51, [macrocosmos.md](design/macrocosmos.md) §7).
- [x] LS35. Guerras: cada maestro nace de una de las especies que su bando ha vencido en el mapa, al azar y sea del bioma que sea; todas las especies de los mapas tienen su figura de maestro (Berón 2026-12-30 11:24, [macrocosmos.md](design/macrocosmos.md) §4.3).
- [x] LS23. Guerras: solo una de cada insignia y uno de cada Wendigo por bando (Berón 2026-12-27 22:44, [macrocosmos.md](design/macrocosmos.md) §4).
- [x] LS13. El guardián catástrofe natural en las guerras, con su cambio de forma (Berón 2026-12-27, [design/catastrofe-guardian.md](design/catastrofe-guardian.md)): Sabana y Polo; hechos también los del aire, el fondo del mar y la Amazonía, que no salen de su base principal.
- [x] LS32. El poder de los guardianes, a la vista: aura, rayos u ondas y fantasmas de su zona (Berón 2026-12-30, [design/poder-guardianes.md](design/poder-guardianes.md)).
- [x] LS33. Todos los guardianes colosales; su energía se ve solo al encogerse (Berón 2026-12-30, [design/poder-guardianes.md](design/poder-guardianes.md)).
- [x] LS34. Guerras: el mapa se elige; el colosal y los minis pasan a ser los del mapa, y las banderas, siempre del color del bando (Berón 2026-12-30, [macrocosmos.md](design/macrocosmos.md) §7.10).
- [x] LS44. Guerras: para cuántos es el mapa, aparte de cuántos juegan, y la población del mapa repartida entre ellos (Berón 2027-01-01, [macrocosmos.md](design/macrocosmos.md) §7.10b). Queda: medir 800 personas en un móvil de verdad.
- [x] LS35. Guerras: unidades y animales más grandes, edificios más pequeños y separados (Berón 2026-12-30, [macrocosmos.md](design/macrocosmos.md) §5.2b).
- [ ] LS14. Ese guardián también en los santuarios a pie (hoy, solo el tiempo de los límites), y que nazca del lago del colosal por etapas.
- [ ] LS20. La guerra de la Amazonía, cuyo guardián catástrofe ya está ([design/catastrofe-guardian.md](design/catastrofe-guardian.md)).
- [x] LS2. Guardián donde falta. Revisado 2027-01-02: todos los santuarios del mundo abierto y los seis bandos de las guerras tienen el suyo (el Terreno Polar, el dragón de hielo; la selva ya no está en el mundo abierto). El de earth medio espera el visto bueno de Berón.
- [ ] LS3. Catástrofe en la nave del 2.
- [x] LS4. Seis insignias en cada escenario y en la guerra (Berón 2026-12-27; `src/modules/insignias`, [emblemas-y-protectores.md](design/emblemas-y-protectores.md) «Seis insignias por santuario»). La elección de cada una es *propuesta nuestra*.
- [x] LS20. El santuario de aire en las guerras: cañones, edificios que flotan y sus seis insignias voladoras (Berón 2026-12-27, [macrocosmos.md](design/macrocosmos.md) §7.6). Queda: sus jefes finales (LS1) y las láminas de sus edificios.
- [ ] LS15. Las etapas prenatales de las 36 insignias que no son de la Sabana ni del Polo (hoy, las 12 de la Sabana y el Polo: `insignias/data/gestaciones.ts`), si sus santuarios llegan a tener lago.
- [ ] LS5. Un maestro por especie en cada escenario (hecho en la sabana y el polo), y la lista de especies del 2 y el 3 en la ley.
- [x] LS6. La comprobación, en el juego: Simulación → tocar un santuario → «Estado» dice qué tiene y qué le falta (`resumenLey`).
- [ ] LS9. ¿El volcán blanco de Lengai (Ol Doinyo Lengai) en el horizonte de la Sabana? El dossier no lo dibuja; está en git.
- [ ] LS7. El ciclo de vida del pangolín de la Sabana (hoy, el adulto junto al dragón y la cría siguiente quieta en su esfera;
  el de la sabana del Serengeti sí nace y crece).
- [ ] LS10. La morsa insignia, esculpida como el pangolín (hoy, la figura de bloques de la librería), y su ciclo de vida.
- [ ] LS8. Lo aprendido de los maestros de la Sabana se guarda en la ranura cuando los escenarios sueltos guarden (P5); en el polo, ya.
- [ ] LS11. **Guardado del glaciar, sin escena** (2026-12-26; su página entera, en el commit `aa9a4d4b`, `src/sanctuary-one.ts`):
  el cerdo gigante con su gestación y sus lecciones (`adapters/three/s1-cerdo.ts`, `sanctuary-one/domain/cerdo*.ts`) y los
  maestros de granja (`sanctuary-one/data/maestros.ts`), para otro santuario; la protección `hielo` (el piteraq); la segunda
  área del Serengeti (`src/s1-segunda-area.ts`), que la Sabana sustituye: si Berón no la quiere, borrarla con sus datos.
- [ ] LS12. Retos de animales y plantas que solo tenía el glaciar (buey almizclero, liebre ártica, tundra): siguen en el
  catálogo; ponerlos en un escenario cuando su especie tenga uno.

## SM. La Sabana nueva, SAB-MAP-001 (Berón 2026-12-25, [design/sabana-map.md](design/sabana-map.md))

- [x] SM1. Primera tanda: relieve horneado, agua, cielo con nubes, flora, estaciones, barrera, Mapa y registro en lugar de la del Serengeti.
- [x] SM2. SAB-002 en su sector D2, con su puerta y sus cinco salas como escenas aparte.
- [ ] SM3. Revisión de Berón del relieve y del agua contra las láminas 07 y 10 (formas, alturas, por dónde va cada río).
- [x] SM4. Hábitats y fauna con su ventana de Fauna: las once especies que la librería tiene en detalle (FAU-001 a 008, 010, 011 y 013), una familia cada una.
- [ ] SM4b. Las especies del dossier sin ficha. Hechas: rinoceronte negro (FAU-009), facóquero (020) y avestruz (022) en la quinta tanda; leopardo (012), babuino (014) y licaón (021) en la sexta. Faltan: aves (015), reptiles (016), insectos (017), fauna acuática (018) y anfibios (019). Los refugios (madrigueras de licaones y facóqueros, la cueva de la leoparda) se dibujan desde la séptima tanda. Cada una, con `/species-sheet` y su hábitat en `sabana/domain/habitats.ts`. Pendiente de Berón: si el rinoceronte ha de ser el negro (el del Serengeti, puesto) o el blanco.
- [ ] SM4c. (Hecho en la séptima tanda: al llegar por el Mapa, ñus, gacelas y guepardos ya no huyen; mientras se queda quieta donde la deja no la toman en cuenta, `sigueQuieta`.) Falta: revisión de Berón de dónde vive cada familia (la lámina 04 es provisional) y si quiere más de una familia por especie en un mapa tan grande (rebaños de ñus y cebras).
- [ ] SM5. Los demás edificios-árbol en su emplazamiento (hoy un poste con banderola): cada uno, su entrada en `CATALOGO_EDIFICIOS` y en `EDIFICIOS_SABANA`. Hecho: SAB-006 (Centro de Alimentación) en G3, con su puerta del suelo, su plano de pisar y sus once salas en el Mapa. Hecho en la octava tanda: la Matriz (SAB-003, B2), las Residencias (SAB-004, B4) y la Convivencia (SAB-005, F7), traídas de la sabana de Lengai con su plano, sus puertas y sus 32 salas. Faltan: SAB-001 (su modelo es el centro de entrenamiento de Lengai), SAB-007, SAB-008 y BIO-001. Decidir los dos sitios en conflicto (SAB-003 y BIO-001: lámina 06 o lámina 11; la Matriz está puesta en el de la 11).
- [ ] SM6. Más realismo. Hecho: bloques en los kopjes y pedregal al pie de los cantiles (se pisan), carrizos, espuma y bruma de la cascada, orillas mojadas, sombras de las nubes sobre el suelo y sobre todo lo que hay en él, termiteros, troncos caídos y hierba por zonas. Hecho en la séptima tanda: árboles con detalle de cerca (ramaje, hojas sueltas que mece el viento, dos árboles por especie). Falta: que los animales usen los termiteros (el guepardo, de atalaya) y sus refugios (que los facóqueros entren en sus madrigueras al huir y los cachorros en la suya).
- [ ] SM6b. Abrir más deprisa. Hecho en la séptima tanda: las normales del suelo las hace la gráfica y los carrizos, las orillas mojadas y los árboles de detalle se hacen después de abrir (el mundo, de 1,9 s a 0,9 s en un portátil). Falta: medir en un teléfono de verdad; lo más caro que queda es la siembra de los árboles (0,2 s), que se podría traer horneada. Y de los edificios: la Matriz, las Residencias y la Convivencia descargan el modelo entero del centro de entrenamiento (23 MB) solo para vestir sus texturas, y un exterior traído se queda en memoria aunque se deje de dibujar.
- [ ] SM7. Decidir si la sabana del Serengeti (`s1-segunda-area.ts`, sus datos y sus guardas) se retira del todo: ya no se abre desde el mapa del mundo.
- [ ] SM8. Medir en un móvil de verdad (iPhone 13) y ajustar lo que se dibuja; su recorrido PX.
- [x] SM9. Las salas de SAB-002 parpadeaban. No era el paso de 16 bits (son 0,3 mm por sala): eran los troncos cortados en astillas a ras del suelo. Desde 2026-12-26 se cortan limpios; medido con cinco vistas por sala, queda bajo 200 píxeles de 960 000 (`docs/edificios-arbol/sab002-revision.md`, punto 13).
- [x] SM10. SAB-006, terminado (2026-12-26). Lo que difiere es porque las láminas se contradicen o porque 24 muebles cerrarían el paso: [sab006-revision.md](edificios-arbol/sab006-revision.md), exterior 39 y salas 32.
- [x] SM11. Los cinco edificios se recorren enteros por dentro (Berón 2026-12-26): puertas abiertas y pasillos entre salas, una sola entrada y una sola salida, y solo se dibujan la sala actual y las contiguas ([edificios-arbol/README.md](edificios-arbol/README.md)).
- [ ] SM11b. De Berón: ver la galería de las Residencias y de la Convivencia (nuestra: sus láminas dan una sola puerta a cada sala) y el orden de sus salas.

- [x] SM-I. Interiores unidos o aparte, con sitio para tres en puentes, caminos y salas de los seis edificios (Berón
  2026-12-27). 2026-12-27: `salas_en_sitio.py`, `salas_anchas.py`, `interiores-unidos.test.ts`
  ([edificios-arbol/README.md](edificios-arbol/README.md)).
- [x] SM-I2. Los edificios crecen enteros y no se quita ningún mueble (Berón 2026-12-27): Convivencia y Alimentación ×2,
  Residencias ×1,4 (`ESCALA` en sus programas).

## M. La Matriz Fundacional (SAB-003, Berón 2026-12-21, [design/sabana-lengai.md](design/sabana-lengai.md#la-matriz-fundacional-el-tercer-edificio-árbol-2026-12-21))

- [x] M1. Silueta (fase 2) y por dónde se anda (fase 3): troncos, cubiertas, salas, puentes, captadores, cascada, caracoles, sitios del Mapa.
- [x] M1b. Rehecha desde el concepto original (dossier V2.0), sección a sección con la misma vista que la imagen.
- [ ] M1c. Correcciones de Berón sobre la versión rehecha (tandas 2–5 hechas: PR #294, #296, #298, #302 y la sexta con el entrelazado y el emblema del árbol de agua; falta su revisión).
- [x] M7. Berón 2026-12-22: bucle por VISTA de cada lámina (hasta 10 vueltas: modelar, pintar con el mismo ángulo, apuntar
  todos los arreglos, arreglar, volver a mirar). Hecho en las 16 vistas de la Matriz; lo que aún difiere en cada una, en
  [edificios-arbol/matriz-revision.md](edificios-arbol/matriz-revision.md). 2026-12-22.
- [ ] M8. Lo que queda de M7 tras la revisión de Berón: gente en las vistas de las salas, cúpula del salón más baja como
  S06, cristal más oscuro por fuera, madera con veta y luz en los pilares. Hecho el 2026-12-22 (segunda tanda): las
  colgantes a la escala de la lámina (salas aparte, 10 vueltas) y los pilares-árbol con abanico como S11.
  Tercera tanda: luz de lámparas y franja de luz en los pilares, cúpula del salón como S06 por dentro, invernadero entero
  de nervios oscuros, cristal azul hondo en el salón por fuera. Queda: gente en las vistas, madera con veta, cristal
  oscuro y cálido en las cápsulas por fuera, luz de sol en la vista exterior.
- [ ] M5. Interiores pintados en los otros edificios-árbol (centro, escuela, residencias): hoy solo la Matriz.
- [x] M6. Berón 2026-12-21: el interior de cada edificio-árbol como escena aparte con exterior ficticio (sin coherencia
  con el exterior), y el exterior con interiores ficticios. Hecho en la Matriz: sus 9 salas de cristal son escenas aparte
  (`matriz-<sala>.glb.gz`, modo `salas`; «Entrar» en el suelo de cada sala) con galerías y escaleras que se pisan
  (`SalaInterior.piso`) y la gente de su jornada dentro (`SalaInterior.origen`; en el tiempo libre van al salón, talleres,
  salud, formación, energía e invernaderos). Falta: lo mismo en el centro, la escuela y las Residencias si se quiere.
- [ ] M2. Respuestas de Berón: subir por ascensor en el tronco además de los caracoles; N1/N2 como comedor y dormitorios de los humanos (cierra H2). Hecho de momento: 9 camas en la cápsula C (residencia) y 12 sillas en la B (cocina); los otros 24, en las Residencias.
- [ ] M3. Fase 4, sala por sala con su lámina: cocina (cápsula colgante B), residencia (C), invernaderos, talleres y salud (cápsulas junto al salón), salón con el árbol de luz (S06), biblioteca y control de la energía (cápsulas altas), captadores.
- [ ] M4. Fase 5: noche y bioluminiscencia (S15), animales y personas como en la imagen, peso (12 + 14 MB) y niveles de detalle.

## RC. Las Residencias Comunitarias, SAB-004 (Berón 2026-12-21, [design/sabana-lengai.md](design/sabana-lengai.md#las-residencias-comunitarias-el-cuarto-edificio-árbol-2026-12-21))

- [x] RC1. Silueta, cubiertas, 24 viviendas con interior, comedor, invernaderos, crianza, puentes, hojas solares, embudo y cascada; reparto de los humanos.
- [ ] RC2. Revisión de Berón sección por sección (árboles, cubiertas, viviendas, comedor, agua, energía) hasta que cada una cuadre con su lámina. 2026-12-21: seis vueltas con una imagen por vista (`-- vistas`, capturas en project-files/capturas/residencias/vista-*.jpg); después (misma tarde): comedor abierto con torre de escalera (S08), interior con pared de madera y cama doble, árboles donde los dibuja S03. Falta el elevador biológico de S08. 2026-12-21 noche: interiores aparte (dormitorio S13, comedor S14, huerto S06) en `tools/blender/residencias_salas.py`, seis vueltas cada uno; hecha la escena interior jugable (`salas-interiores.ts`, `escena-interior.ts`: «Entrar» en cada vivienda, el comedor de A01 y los dos invernaderos); faltan los interiores ficticios del exterior. 2026-12-22 (tercera tanda, láminas N1–N5): siete salas en bucles por vista
  (vivienda S04, vivienda grande N1, cocina N3, salón N4, baño N5, comedor S14, huerto S06 rehecho), todas con puerta y muebles
  que paran (`residencias-obstaculos.ts`). 2026-12-22: S15 crianza hecha (6 bucles por vista). Faltan: el exterior con interiores ficticios y las vistas de noche (N2);
  las correcciones de Berón a las comparativas de project-files/capturas/residencias/tanda3/.
- [ ] RC3. Exterior N2 (2026-12-22): hecho en bucles (frente 9, las otras seis vistas 6), con la ficción de las salas tras el
  cristal y la escalera escondida en las raíces. Falta, si Berón lo pide: menos cúpulas a la vista, copas en pisos planos,
  raíces fundidas en campana, ramas claras bajo las cúpulas (vista de abajo), cúpulas del sur más al norte (planta). La
  pasarela baja se queda a la altura de N2 (~10 m, 9,5 m libres; manda la lámina): se sube si Berón lo pide. La fauna grande
  no la atraviesa: los machos nómadas rodean los edificios-árbol donde no caben (`caminoNomada`, 2026-12-22).
- [ ] RC3. Ascensor biológico de S08 (hoy solo escaleras) y BIO-001, el Comandante del Agua, cuando tenga diseño.

## CV. El Centro de Convivencia, SAB-005 (Berón 2026-12-21, [design/sabana-lengai.md](design/sabana-lengai.md#el-centro-de-convivencia-el-quinto-edificio-árbol-2026-12-21))

- [x] CV1. Exterior (10 vueltas contra la imagen base y las vistas), 14 salas en escena aparte (4–5 vueltas cada una), subida andando a N2–N4, sitio en la sabana.
- [x] CV2. Las tres láminas que faltaban llegaron el 2026-12-22 y están modeladas: huerto S07-R03 (sala 15, se entra desde `este-3`), puente tipo S08 (en los dos puentes) y cubierta tipo S09 (en el quiosco). Tercera tanda en [edificios-arbol/convivencia-revision.md](edificios-arbol/convivencia-revision.md).
- [ ] CV7. Llevar la cubierta tipo S09 al pabellón de N4 y a las cúpulas laterales si Berón lo quiere (la imagen base las dibuja de otro modo); detalles de S08/S09 (uniones, canalón, conectores) sin modelar.
- [x] CV3. Se entra a las 14 salas por puertas en las salas encendidas del exterior (cargador común `salas-interiores.ts`, hilo de las Residencias); los muebles paran (`-- obstaculos` → `convivencia-obstaculos.ts`). Falta: los interiores pintados (panorama) tras los cristales del exterior. 2026-12-21: hecho el cargador común (`salas-interiores.ts`, `escena-interior.ts`) y `exportar` en `convivencia_salas.py` (14 GLB con cristal y sabana); las puertas de SAB-005 son provisionales (9 en la cubierta del árbol central, 3 en el domo este, un jardín en cada árbol lateral) y sus salas aún no tienen muebles que paren (`obstaculos`). Faltan los interiores ficticios del exterior. La Matriz sigue con su interior en la misma escena (pasarla a salas sueltas).
- [ ] CV4. Escaleras a N1 (anfiteatro y pasos bajos) y a las cubiertas del este; lo que aún difiere en [edificios-arbol/convivencia-revision.md](edificios-arbol/convivencia-revision.md).
- [x] CV6. Segunda tanda (Berón 2026-12-22): hasta 10 vueltas por plano de cada lámina (nueve planos por sala) y cinco más del exterior; lo que aún difiere, plano por plano, en [edificios-arbol/convivencia-revision.md](edificios-arbol/convivencia-revision.md).
- [ ] CV5. Correcciones de Berón sección por sección.

## H. Los humanos en la sabana recreada (Berón 2026-12-20, [design/sabana-lengai.md](design/sabana-lengai.md#los-humanos-y-su-jornada-2026-12-20))

- [x] H1. Los 33 humanos del 1 con su jornada en el centro de entrenamiento y la escuela, por caminos de verdad.
- [x] H2. Un comedor y una residencia con camas en la sabana: las Residencias Comunitarias (SAB-004) y la residencia y cocina de la Matriz (2026-12-21).
- [ ] H3. Los tratos de la fauna con ellos cuando bajan a la llanura (de un edificio al otro).

## S. Personajes realistas y prendas (Berón 2026-12-18, [design/personajes.md](design/personajes.md#fase-3-modelos-realistas-uno-a-uno-desde-2026-12-18))

Uno a uno, con su visto bueno antes de pasar al siguiente. Método, partes y prendas reutilizables, en el documento enlazado. Ficha de cada uno y cómo retocarlo: [design/catalogo-personajes.md](design/catalogo-personajes.md).

- [x] S1. **Karen**, la prueba del método: cara, pelo, blusa y falda de su foto.
- [ ] S2. **Andrea** (Berón, 2026-12-19: «lo podemos dejar así de momento hasta que consiga mas fotos»; retocar cuando lleguen): primer modelo del
  cuerpo masculino, con rizos, camiseta y pantalón corto.
- [x] S3a. **Adaguchi** (Berón, 2026-12-19: «lo dejaremos asi de momento»): chaleco de dos capas, cadena, pendiente y pantalón largo.
  El pantalón es supuesto, la foto llega a la cintura.
- [x] S3b. **Alicita** (tercera versión; Berón, 2026-12-20: «se queda así hasta tener más referencias»): pelo suelto con diadema, chaqueta negra de lluvia, suéter negro y camiseta verde lima.
- [x] S3c. **Amykhuz** (sexta versión, 2026-12-20; Berón: «sigue con el siguiente»): pelo ondulado con volumen, chaqueta granate con capucha de borrego y bolsillos, pantalón gris y botas (los primeros zapatos propios).
- [x] S3d. **Ducristin** (tercera versión, 2026-12-20; Berón: «sigue con el siguiente humano»): pelo corto en tupé, traje azul marino, camisa blanca y corbata.
- [ ] S3e. **Gallarle** (tercera versión, 2026-12-21, con fotos nuevas): pelo casi negro y liso con raya en medio, sonrisa pequeña, americana negra y blusa crema; espera las correcciones de Berón.
- [ ] S3f. **Gohageneis** (segunda versión, 2026-12-21, con fotos nuevas): rizos cortos con degradado, barba corta, camisa blanca, pantalón y zapatos negros; espera las correcciones de Berón.
- [ ] S3g. **Goluis** (segunda versión, 2026-12-21, con fotos nuevas): cara más llena, sonrisa suave, bigote fino, perilla, degradado y polo claro; faltan los tatuajes; espera las correcciones de Berón.
- [ ] S3. Los demás con foto: Irosene, Ivelyna,
  Julian, Linduarda, Lizmibet, Luciana, Maite, Malena, Neo, Nesvitor, Sadhguru, Shalva, Tote.
- [x] S3h. **Josedrilo y Lale**: rehechos desde sus láminas (2026-12-26). Los revisa Berón en la
  web de pruebas. Cara, pelo y luz rehechos desde el modelo que él eligió. Lo que no se iguala y su
  motivo está en ese mismo apartado del catálogo.
- [ ] S4. Los de hoja de diseño o sin foto: Doménica, Nevaeh, Kushal y Panterilia.
- [ ] S5. **Zapatos** (Berón: «quedan pendientes para después»): hoy son genéricos; se diseñan con S6.
- [ ] S6a. **Uniformes desde las láminas PER-001.x** (2026-12-21, `tools/blender/uniformes.py`, `uniforme-modelo.ts`):
  14 rehechos desde las láminas completas v2 (PER-001.01–.15, sin la .05) y puestos en el juego en turno sobre los
  modelos realistas (obra, entrenamiento, quirófano, médico y veterinario, sanitario, cocina, mecánico, camarero,
  electricista solar, buceo, huerto, informática, nuclear, guardias y cuidadores), cada uno con su lista de diferencias
  en `referencias/uniformes/revision/diferencias/v2/` (v3: cuellos, gafas y piezas ceñidas; v4, 2026-12-22: cinturones
  anchos como en las láminas y tanda por componente, listas en `diferencias/v4/`; v5, 2026-12-22: otra tanda por
  componente, de 2 a 4 vueltas por uniforme, listas en `diferencias/v5/`; v6, 2026-12-22: los bucles siguen
  hasta 6 vueltas por uniforme, listas en `diferencias/v6/`; 2026-12-23: gafas quitadas de todos, Berón; el nuclear ya tiene sitio: la planta
  nuclear del santuario 2). Faltan: correcciones de Berón; que los modelos de la fase 2 también puedan llevarlos
  (rehacerlos en la fase 3); las botas (S5).
- [ ] S6. **Trajes de las jornadas y catálogo de prendas** (hasta entonces, en turno el juego enseña la figura antigua con uniforme y el modelo nuevo solo sale fuera de turno; Berón: «tenemos que luego reconstruir los trajes para las
  jornadas… de paso en ese momento podemos obtener diseños de prendas para casos como este»): rehacer los trajes de
  trabajo sobre los modelos realistas (hoy, con `wear`, vuelve la figura esculpida) y sacar de ahí prendas y zapatos
  reutilizables para quien no los enseña en su foto.

## M. Macrocosmos (Berón 2026-12-17 21:03, [design/macrocosmos.md](design/macrocosmos.md))

- [x] M1. El Wendigo deja de ser gigante: **héroe de 3 m** en el glaciar (casquete de los osos) y en el polo; la anaconda
  vuelve a recibir al cerdo.
- [x] M2. Diseño del macrocosmos (guerra amistosa estilo RTS, 5 niveles, recursos, manutención, edificios) y sus datos
  y reglas con pruebas (`src/modules/macrocosmos/`).
- [x] M3. Vista del macrocosmos desde arriba y la primera guerra jugable ([design/macrocosmos.md](design/macrocosmos.md) §7).
- [x] M6. Mapas de guerra como Warcraft: grandes, con barreras, vegetación, animales, niebla y puntos clave ([design/macrocosmos.md](design/macrocosmos.md) §7.1).
- [x] M6b. Guerras: los hábitats de cada santuario en el mapa, habitados, y los animales libres (regla §6.5 de [design/reglas.md](design/reglas.md)).
- [x] M6c. Guerras: una quimera de nivel 3 en cada manada (Berón 2026-12-28, [macrocosmos.md](design/macrocosmos.md) §7.8).
- [x] M6e. Guerras: los grupos de animales responden juntos, en tres clases (solos, con quimera, con abominación), y su dificultad se marca por grupo y solo en el mapa (Berón 2026-12-30, [macrocosmos.md](design/macrocosmos.md) §7.8).
- [x] M6f. Guerras: vencer a una quimera abre las insignias y a una abominación, los guardianes; cada abominación, con dos quimeras (Berón 2026-12-30, [macrocosmos.md](design/macrocosmos.md) §7.8).
- [x] M6h. Guerras: roles para todos, con su nivel, rotación por jornada y tablero de casillas (Berón 2026-12-30, [macrocosmos.md](design/macrocosmos.md) §7.11).
- [x] M6i. Guerras: un uniforme por rol, burbuja bajo el agua para quien no es guerrero, estratega con defensa, guerrero con stats propias y sin piloto (Berón 2026-12-30 17:05, [macrocosmos.md](design/macrocosmos.md) §7.11 y §7.7).
- [x] M6i2. Guerras: insignias, guardianes y Wendigos también rotan de rol (Berón 2026-12-31, [macrocosmos.md](design/macrocosmos.md) §7.11).
- [x] M6k. Guerras: la interfaz sin saltos (Berón 2026-12-30, [design/macrocosmos.md](design/macrocosmos.md) §7.13).
- [x] M6l. Guerras: interfaz más ligera, con formaciones y mejoras en su propia hoja (Berón 2026-12-31, [design/macrocosmos.md](design/macrocosmos.md) §7.14).
- [ ] M6j. Guerras: el uniforme del rol también en el héroe y los jefes humanos (hoy, su ropa); los modelos ligeros habría que hornearlos por uniforme (`tools/guerra/heroes.mjs`).
- [x] M6g. Guerras: hechizos de quimeras y abominaciones, y el de mayor nivel entrena a su grupo (Berón 2026-12-30, [macrocosmos.md](design/macrocosmos.md) §7.8).
- [x] M6l. Guerras: la guarida de cada abominación, su hábitat especial en el mapa (Berón 2026-12-31, [macrocosmos.md](design/macrocosmos.md) §7.1b).
- [x] M6m. Guerras: el aspecto de los titanes, uno por santuario, con el cuerpo de un mundo real (Berón 2026-12-31, [macrocosmos.md](design/macrocosmos.md) §7.8c).
- [x] M6n. Guerras: el bando neutral de Nevaeh: nacen durante la partida, se les da de comer, titanes que asaltan y su gente en el mapa (Berón 2026-12-31, [macrocosmos.md](design/macrocosmos.md) §7.17).
- [x] M6o. Guerras: los titanes atacan también los núcleos y vuelven en packs, con animales, quimeras y abominaciones (Berón 2027-01-01, [macrocosmos.md](design/macrocosmos.md) §7.17).
- [x] M6q. Guerras: quimeras, abominaciones y titanes, con forma humana y liberada; los maestros, con su Transformación (Berón 2027-01-01, [macrocosmos.md](design/macrocosmos.md) §7.8d).
- [ ] M6r. De Berón: el diseño de las formas liberadas de quimeras, abominaciones y titanes (de momento, los monstruos que ya había).
- [ ] M6d. De Berón: láminas de las quimeras, si las quiere distintas de las propuestas.
- [x] M6j. Guerras: construye y repara la gente (elegida, o la más cercana), todas las acciones cansan y la energía de los niveles se dobla (Berón 2026-12-30, [macrocosmos.md](design/macrocosmos.md) §5.3 y §5.4).
- [ ] M7. Guerras: el recurso propio de los puntos clave (hoy, el comandante del agua solo trae agua).
- [ ] M4. Guerras: los demás santuarios, los edificios que hoy son de código (`SENAS`), guerras entre personas, reconstruir lo absorbido en el santuario y dificultades del rival (§8).
- [x] M8. La guerra sin optimizar y el creador de personajes por piezas ([design/macrocosmos.md](design/macrocosmos.md) §7.4, [design/creador-personajes.md](design/creador-personajes.md)).
- [x] M8b. «Tu personaje» como héroe en las Guerras: sale el primero al elegirlo.
- [x] M8c. El creador, fuera de las guerras, y sus personajes también en el modo libre (Berón 2026-12-30, [design/creador-personajes.md](design/creador-personajes.md) §2).
- [x] M8d. El color de los labios de los personajes propios, en su boca (`lipZ` y `lipForma` en `componentes.py`).
- [ ] M5. Guerras: probarla en un iPhone de verdad (fluidez con 8 bandos) y ajustar el equilibrio con lo que diga Berón.
- [ ] M4. (Hecho: el guardián del polo es el dragón de hielo.) Gigantes elementales por santuario.
- [ ] M5. Héroes 2 y 3 (por diseñar con Berón).

## R. Ronda de Berón 2026-12-17 09:37 (arreglos) y 10:20 (Wendigo)

- [x] R1. **Ring**: gradas que suben hacia fuera con pasillo a la puerta del restaurante (marco iluminado «RESTAURANTE»),
  subir a la jaula por la escalera, el público son los humanos del santuario (filas de delante), sin sitio oscuro al volver.
- [x] R2. **Volar y la luz en la selva y en el edificio**; guarda `src/hechizos-escenas.test.ts` (todo escenario nuevo con
  grimorio trae volar/mirada/cuerpoMira/primera; `Paseo` ya vuela).
- [x] R3. **Selva por secciones** (`modules/selva/domain/secciones.ts`): restinga, paraná, lago, chavascal, sumaúma,
  praia; al cruzar el límite (histéresis 12 m) se carga la siguiente y se descarga la anterior.
- [x] R4. **Fauna real de Mamirauá en la escena** (9 especies, 45 conductas, tratos) y guarda `src/fauna-escenarios.test.ts`.
- [x] R5. **Guardianes con el grimorio**: la anaconda guardiana vuela sobre la selva; el **Wendigo** (ficción, con cola, a
  la escala de la anaconda: 4,6 m × 776 ≈ 3,6 km) es el guardián del glaciar, anda por el mar y vuela.
- [x] R6. Osos polares atacan también si ella vuela bajo (la calma del vuelo se quitó).
- [x] R7. Día y noche en la sabana y el 3 (cielo, niebla, luces); aurora boreal en el glaciar.
- [x] R8. Glaciar como en las fotos (icebergs esculpidos, montes de Svalbard, charcos turquesa).
- [x] R9. El Wendigo recoge al cerdo (de rodillas, la mano bajo la esfera) y lo lleva en su guardia; la anaconda sale del
  glaciar. Un dato lo cambia: `GUARDIAN_DE_EMBLEMA_S1` (`sanctuary-one/data/guardian-emblema.ts`).
- [x] R10. (Ya no aplica: el glaciar se retiró el 2026-12-26.) Restos del glaciar: reflejos de los icebergs, sólidos de caja, la fauna no los esquiva, crestas de presión
  aún cajas, la base de los montes cae al agua como pared.
- [x] R12. **El polo de nuevo, primer paso** (Berón 11:25): los casquetes por su contorno real con borde esculpido (fuera
  las cajas planas), hummocks y sastrugi esculpidos, y el macizo de Svalbard en el mar del medio, que se pisa.
- [x] R13. **El polo de nuevo, segundo paso**: las montañas del centro mayores y como las fotos (picos de Spitsbergen al
  oeste de la esfera, en el agua que dejan libre la polinia, las vías y los marinos) con todo alrededor. Los edificios-árbol
  (con su base negra, decisión del 2026-11-21) y la esfera se quedan donde estaban: ya rodean a las montañas, no flotan ni
  se hunden y sus vías siguen libres (`macizo.test.ts`). Si Berón los quiere sobre los casquetes, es otra ronda.
- [x] R15. **La barrera de la selva** (el bosque que da vueltas, esfera) y la guarda `src/barreras-escenarios.test.ts`.
- [x] R16. **El Solimões ensanchado**: la guardiana nada en él y vuela sobre la várzea; fauna a la vista en cada sección.
- [ ] R17. Barreras hechas para la órbita (6) y la fotosfera (8): hoy propuestas (la guarda las deja pasar hasta hacerlas).
- [ ] R14. Recolocar los edificios-árbol, las casas y el globo de agua sobre los casquetes del polo nuevo (Berón 11:25:
  «primero se recrea el polo y luego se posicionan»). Moverlos rompe rutas del personal, retos y Mapa: hacerlo con todas sus vías.
- [ ] R11. Secciones en los demás escenarios (con Q6): sabana, isla y reino como la selva.

## Q. Ronda de Berón 2026-12-17 08:27: la selva, el ring y el restaurante

- [x] Q1. **La selva amazónica del 1** (Mamirauá, [selva-amazonica.md](design/selva-amazonica.md)): escenario `selva`.
- [x] Q2. **El edificio del ring y el restaurante por compartimentos** ([ring-combate.md](design/ring-combate.md)): escenario `ring`.
- [x] Q3. **Del lago estelar al despertar en el ring; el asalto 2 por posturas (fase 1); salir y saludar a Kushal.**
- [ ] Q4. La anaconda: en la selva nada una de 9,2 m (la guardiana de 3,5 km no cabe); la guardiana y el lechón siguen en
  el glaciar. Berón decide si la guardiana se muda entera (¿al Solimões?) y si el lechón y su esfera van con ella.
- [ ] Q5. Fase 2 del ring: posturas en tiempo real mientras el rival ataca (`Intercambio.limiteS`), tras validar la fase 1.
- [ ] Q6. Compartimentos en todos los escenarios (Berón: «debemos usar esa técnica en todos los escenarios… queda pendiente»):
  cada piso de los edificios-árbol como compartimento con puerta, solo el de ella en la escena.
- [ ] Q7. La ciudad del edificio del ring (hoy un punto provisional en Manaos) y su sitio definitivo en el mapa.
- [ ] Q8. Recetas y retos de la cocina del restaurante; su personal con jornada.
- [x] Q9. **Misiones libres** (interruptor de la portada): la iniciación del glaciar y el microcosmos en cualquier orden.

## P. Ronda de Berón 2026-12-16 19:18: la entrada del juego

- [x] P3. **La entrada, el mapa del mundo** («en lugar de ofrecer un mapa de santuarios y opciones para entrar, ofrecerá
  el mapa del mundo con cada santuario y al hacer clic muestra las áreas, así es posible entrar directamente en un área
  desde el principio»): la Tierra que se gira con cada santuario en su sitio y sus lugares con «Entrar»
  ([santuario3-iniciacion.md §5.4](design/santuario3-iniciacion.md#54-el-mapa-del-mundo-berón-2026-12-16)).
- [x] P4. **Un punto por escenario y cada uno se carga solo** (21:07: «mostremos directamente los puntos… de cada
  escenario»; «cada escenario debe ser independiente»): la sabana, la planta y el fondo de la fosa ya no cargan antes su
  santuario ([santuario3-iniciacion.md §5.4](design/santuario3-iniciacion.md#54-el-mapa-del-mundo-berón-2026-12-16)).
- [ ] P5. (El polo del dragón ya guarda, 2026-12-26: `src/polo-santuario.ts`.) La sabana, la planta y el fondo cargados solos aún no guardan la partida (al salir, la ranura sigue como estaba);
  sus «Tareas» dicen dónde están las del santuario.
- [ ] P3b. El 4 y el 5 no tienen sitio en Cold Sanctuary: el 4 va bajo el 1 y el 5 en el núcleo (nuestro); el 6 y el Sol, sin escala.

## O. Ronda de Berón 2026-12-16 17:37 (emblemas, guardianes y fondo)

Berón (sobre el fondo marino del 2): «sigo sin ver fauna o quizás es muy pequeña para que la vea en el fondo marino?…
las fosas termales y volcán están hechas a escala?… tampoco he visto los remolinos ni olas, se supone que deben ser lo
suficientemente fuertes como para ser visibles además van en escalada de modo que alguien que se acerque va sintiendo el
movimiento y evita acercarse más de ese modo ningún animal es afectado, estás corrientes son artificiales y sirven como
protección del sanctuary, cada sanctuary debe tener su protección natural/artificial».

Y sobre emblemas y guardianes: «el emblema del fondo marino no viaja con el guardián ¿tenemos un guard…? …en la isla y
reino de nubes tampoco… sus guardias deberían ser como bailes… y juegan con los emblemas… Todos los emblemas deben nacer
de esferas… retira [la forma humana y las jornadas]… si ya están a escala entonces se cambia a que la anaconda espere
bajo el agua y cuando el lechón caiga le ayude a nadar y salir a la superficie jugando».

- [x] **O1** · Los emblemas, en la estela de su guardián **en su escena** (antes solo en la prueba: el pez borrón y la
  paloma estaban quietos y las abejas cumplían su jornada): todas las escenas los colocan con `enLaEstela`
  (`fauna/application/guardias.ts`), la misma estela que vigila la prueba común; guarda nueva
  `src/emblemas-en-escena.test.ts` (cada emblema de «Personajes», con su escena, y su escena usando esa estela).
- [x] **O2** · Las guardias, bailes: el dragón, el Quetzalcoatlus y el Ichthyotitan suben y bajan en olas, se abren
  hacia fuera y vuelven, y el dragón da toneles (`BaileRonda`, `domain/dragon.ts`; cada uno lo que su sitio deja: el
  Ichthyotitan sobre las paredes de su cuenca, el Quetzalcoatlus bajo las nubes); los emblemas juegan a su alrededor,
  en espiral en su estela (`JUEGO`, `jugando`; por tierra, a los lados). El baile de la anaconda, el kraken y el
  deinoterio, en O10.
- [x] **O3** · Todos los emblemas nacen de esferas: el pez borrón (antes, un nido de huevos), la paloma (antes, un nido de
  ramitas; el huevo, dentro de la esfera) y el pangolín (antes, una madriguera) con la esfera común
  `src/adapters/three/esfera-vientre.ts`; el cerdo (esfera de agua), la abeja (esfera blanca) y el cangrejo (agujero
  negro) ya lo hacían. Falta: sincronizar su nacimiento con el paso del guardián (hoy la cría nada hasta su estela).
- [x] **O4** · Sin forma humana ni jornada para los emblemas (por ahora): un interruptor común
  `FORMA_HUMANA_EMBLEMAS = false` (`fauna/domain/emblema.ts`); los cerdos siempre en su forma gigante tras la anaconda
  y las abejas en la estela del dragón; su código queda detrás del interruptor por si vuelve.
- [x] **O8** · El lechón y la anaconda (a escala: el lechón real mide ~28 cm y la anaconda ~21 cm de grosor, 4,5 % de sus
  4,6 m; el lechón sí es más largo que ella de ancha): la anaconda lo espera **bajo el agua**, bajo la esfera, y al caer
  el lechón al mar lo ayuda a subir a la superficie jugando, en una vuelta (`s1-anaconda.ts` `viaSumergida`,
  `s1-cerdo.ts`); fuera la bajada por su lomo.
- [x] **O10** · Los guardianes bailan **mientras recorren** su ronda (Berón 19:18: «no es un baile estático»): la anaconda
  en S por fuera de su anillo y alzando la cabeza a ratos (`domain/anaconda.ts` `BAILE_ANACONDA`, `anilloBailando`), el
  kraken con volteretas y cambios de ritmo del chorro (`domain/kraken.ts` `VOLTERETA_KRAKEN`, `relojPulso`), el
  deinoterio abriéndose, trotando y alzando la trompa (`segunda-area.ts`, `trompaAlzada`); los tres de O2 con trote
  (`BaileRonda.trote`) y olas más altas (`olaSolo`). Sus guardias registradas llevan el baile (guardias.test.ts).
- [ ] **O9** · Los emblemas juegan también con la protección de su santuario (O7b, ya hecha en el 1, el 2 y el 3): falta
  el juego. Hecho: el Mapa y «Personajes» llevan a donde va ahora el pez borrón (`fondo-hadal.ts`, «Ir» y su fila) y la
  paloma (`aerial-sanctuary.ts`, «Ir» la sigue como a las abejas); las abejas dicen que van con el dragón.
- [x] **O5** · La fauna del fondo, visible: era de 5–70 cm dibujada con la cámara a 5 m; ahora cada animal, su doble más
  0,8 m (licencia) y repartidos por los sitios del Mapa; guarda en `fondo-rico.test.ts` «O5»
  ([santuario2.md](design/santuario2.md#el-fondo-vivo-y-a-escala-o5-o6-o7-2026-12-16)).
- [x] **O6** · Las chimeneas, un campo como E2 (2–15 m, real) con una torre de 40 m como Godzilla (licencia), humo negro,
  tapetes y sin gusanos tubícolas (no los hay allí); el volcán, del tamaño del cono de Kemp (250 m × 1 km, real); guarda
  `data/fondo-escala.test.ts`. Falta: el cangrejo yeti *Kiwa*, lapas y percebes de las fuentes como especies.
- [x] **O7** · La protección (artificial) del santuario 2: aviso que la mece, torbellinos que empujan y la devuelven, la
  corriente de sedimento visible alrededor de ella y la gran ola ondulando; ningún animal entra (guarda en
  `data/limites-fondo.test.ts` «O7»).
- [x] **O7b** · La protección natural o artificial de cada uno de los demás santuarios (1, 3, 4, 5, 6 y 8): un límite
  escalonado común (`modules/protecciones`); el piteraq (hielo del 1), remolinos de polvo y haboob (sabana), la tormenta
  eléctrica de la membrana (reino del 3) y las trombas marinas (isla); la nave del 2 no lo necesita; el 4, 5, 6 y 8, propuesta con su
  porqué en `PROTECCIONES_SANTUARIOS`; guarda `protecciones/data/protecciones.test.ts`. Falta: hacerlas al construir el
  4, 5 y 8 (y la del 6 en órbita) y que los emblemas jueguen con ellas (O9).
- [x] **O11** · Revisión en el navegador (iPhone 13, Chrome + SwiftShader; capturas `docs/screenshots/o-revision-*.jpg`).
  Visto bien: la esfera del pez borrón con la cría, que sale y nada hacia el guardián; el Ichthyotitan sube y baja en olas
  mientras recorre; la fauna del fondo; los torbellinos del borde y su aviso; la esfera de la paloma en la cornisa con el
  huevo y el pichón que sale; el dragón con olas (448–745 m) y toneles, y una abeja nacida en su estela; la anaconda en S
  (su cabeza de 963 a 1 109 m del centro) y alzando la cabeza; el lechón nace, la anaconda lo espera bajo el agua (−48 m)
  bajo la esfera y él cae al mar y sube; la esfera del pangolín sin madre ni madriguera; el deinoterio trotando (97–249
  m/s) con el pangolín detrás; los toques no dan errores de página. Arreglado: (1) pasado el primer ciclo de su guardián
  los emblemas volvían a la línea del primero, a kilómetros (`enEstela`: `estelaViva`); (2) la guardia en ronda iba un ciclo
  por delante de su escena: el pez borrón seguía a un Ichthyotitan en el otro lado de la cuenca; (3) los brazos del kraken
  atravesaban al cangrejo en sus volteretas; (4) la paloma volaba ~300 m por encima de su sitio (el «volar» de la galería);
  (5) «Entrar» del mapa del mundo en un sitio del fondo dejaba en la compuerta (el salto acababa antes de abrir la escena)
  y junto al pez borrón, en el centro de la cuenca; (6) «La paloma» del Mapa iba a una orilla fija: ahora a ella, fuera de
  sus alas; (7) los ajustes de la portada («Fondo iluminado», el grimorio magnate) y los de «Continuar» no llegaban a la
  escena (boot.ts leía los ajustes antes; guarda `src/boot-ajustes.test.ts`); (8) textos del pangolín aún en la madriguera.
- [ ] **O12** · Lo que queda de la revisión O11 ((a) y (e), hechos en O16): (a) el cangrejo se aleja del kraken (2–3 km) mientras el kraken va a la
  cuna a recibir (su estela sigue la ronda, no al kraken fuera de ella); (b) «Entrar» en «El kraken» y en otros sitios
  móviles del 2 lleva a un punto fijo, no junto a él; (c) en la sabana, los primeros ~4 min el deinoterio descansa (anda
  despacio, sin baile): quien entra no ve el trote ni la trompa hasta entonces; (d) el Quetzalcoatlus vuela a ~660 m/s y
  el dragón a ~460 m/s (en la estela, la paloma y la abeja igual): ¿la velocidad que quiere Berón?; en el emulador
  (2–5 fotogramas/s) «Ir» a la paloma no llega a verla, en un móvil debería; (e) los emblemas van lejos para su talla:
  la abeja (8 m) a ~1 km tras el dragón, el pez borrón a ~400 m de la piel del Ichthyotitan, el pangolín a ~1,4 km del
  centro del deinoterio; (f) el nacimiento no espera al paso del guardián (O3: la cría nada 2,5 km hasta su estela);
  (g) un 404 en cada carga (un recurso sin nombre; quizá el icono); (h) el cerdo recién nacido en fila tras la anaconda
  no se llegó a ver en el navegador (ella aún volvía a su anillo); la estela lo cumple (`guardias.test.ts`, 72 m).
- [x] **O14** · Caras felices y baile juguetón (Berón 21:07: «no he visto que guardián baile, no parecía divertirse…
  darle más expresión a las caras… quizás con un tipo de sonrisa»; el delfín y el perro): la expresión común
  (`fauna/domain/expresion.ts`: calma, alegría y juego → comisuras, boca abierta relajada, ojos que sonríen, parpadeo;
  la cola, la reverencia de juego y la vuelta; fuentes reales y lo nuestro) y una sola cara dibujada para los doce
  (`adapters/three/cara-expresiva.ts`, de sus propios huesos y sobre su piel; el kraken, solo los ojos); el
  Ichthyotitan da vueltas enteras con las aletas recogidas y hace la reverencia en las crestas de sus olas, menea la cola
  y sonríe brillando en lo oscuro ([emblemas-y-protectores.md](design/emblemas-y-protectores.md#o14-caras-felices-y-baile-juguetón-2026-12-16)).
- [ ] **O15** · Fase 2: la personalidad de cada especie (Berón 21:07: «el gato muestra su felicidad de otra manera,
  ronroneando y acercándose lentamente y frotándose»): una tabla por especie de cómo muestra cada emoción (el perro: la
  reverencia, correr y volver, guardar la rama; el gato: ronronear, frotarse, la cola alta; el delfín: saltos y
  volteretas…) sobre `EXPRESIONES`, con su fuente; y que los demás guardianes (no solo el Ichthyotitan) usen
  `juegoEn` en el cuerpo (la reverencia y la carrera del perro).

- [x] **O16** · Emblemas cerca, seguir en el Mapa, botón de la compuerta (Berón 21:41: «los emblemas deben estar CERCA…
  seleccioné el emblema (la abeja) y me teletransportó al piso de la Residencia… lo SIGUE hasta que el jugador use el
  stick… el botón… solo debe mostrarse en un radio de la escotilla»): (1) cada emblema juega **a su costado**, junto a la
  cabeza de su guardián (`fauna/domain/guardia.ts` `alCostado`/`aSuCostado`, apartado de sus brazos; la abeja a ~30–45 m
  de la piel del dragón, antes ~1 km; el cangrejo delante del manto del kraken tal como lo tiene su escena,
  `juntoAlKraken`, también yendo a la cuna: O12a); el cerdo sigue en fila tras la anaconda (ya a 40–80 m); guardas
  `guardias.test.ts` y `src/emblemas-en-escena.test.ts` (`juntoMaximo`: 2 márgenes + 1,5 tallas, en escena, de recién
  nacido a adulto y ciclos después). (2) «Personajes» y las filas de emblema y guardián del Mapa llevan junto a él donde
  está ahora y **van con él** (el mismo hueco, cada fotograma) hasta mover el joystick, que se pone ámbar con
  «Siguiendo · mueve para soltar» (`tasks/application/seguir.ts` `Seguimiento` con `en`/`fijar`, `Walker.sigue`,
  `VirtualStick.sigue`); en el 1, el 2/3, el Sol, el fondo y la sabana (guarda `src/seguir-escenas.test.ts`); «La abeja»
  (emblema) va a la primera abeja viva, o a su esfera si no ha nacido (antes, al nodo de su pupa). (3) El botón de la
  compuerta del fondo, solo a 22 m de su boca en 3D (`aerial-sanctuary/domain/boton-compuerta.ts`, prueba); en vivo no
  salía en la barrera (capturas `docs/screenshots/cerca-*.jpg`). Falta: la sabana lleva a la cría por el Mapa del
  hielo (su fila); el cerdo recién nacido nada hasta la anaconda como antes; en el reino, la línea de lugar de la esquina
  sigue diciendo el área de donde salió (p. ej. «Residencia (cima)») mientras vuela junto a la abeja.
- [x] **O17** · Tormentas de borde (filtro de cámara + empuje que nunca deja llegar) (Berón 21:41: «la ventisca… se ve
  irreal… un filtro de cámara… mientras más cerca del límite más fuerte el empuje… nunca pueda llegar a los límites»):
  empuje sin tope (`limite-escalonado.ts` `B_TOPE`), rachas, y la tormenta en la pantalla (`tormenta-pantalla.ts`) en el
  hielo, la sabana, el reino, la isla y (su turbidez) el fondo; fuera las columnas; guarda `src/tormentas-de-borde.test.ts`
  ([emblemas-y-protectores.md](design/emblemas-y-protectores.md#o17-2026-12-16-la-tormenta-del-borde-filtro-de-cámara-y-empuje-que-nunca-deja-llegar);
  capturas `docs/screenshots/ventisca-*.jpg`, `arena-*.jpg`). Falta: ver en vivo el reino y la isla.

- [x] **O13** · La barrera esférica del fondo (Berón 21:07: «en mi mente el fondo marino se parecería a la nave… unos
  límites como si estuviera en una esfera… como si estuviera lleno de nubes que chocan y fusionan entre sí… me manda a
  volar a gran velocidad… también ocultaría lo que hay al otro lado»): fuera el anillo de torbellinos y la lámina de
  arriba («un cuadrado de burbujas»); una esfera (centro y radio, los mínimos que contienen al Ichthyotitan en su ronda,
  + 150 m) con masas de agua turbia que derivan, chocan y cambian de signo: arrastra débilmente, expulsa (hasta 15 m/s:
  a ×6 se para) y en su capa de fuera lanza de vuelta a 20 m/s (solo a ×9); pared opaca dibujada con el mismo flujo;
  mensajes en la esquina (`protecciones/domain/barrera-esferica.ts`, `application/barrera-viva.ts`,
  `adapters/three/fondo-barrera.ts`; capturas `docs/screenshots/barrera-fondo-*.jpg`). Falta: de cerca la pared se ve
  lisa (más detalle o partículas de la capa); que los emblemas jueguen con ella (O9).
## N. Ronda de Berón 2026-12-16 09:33 (los controles y la revisión de cada animal y grupo)

Berón: «no aparecían las marchas de velocidad que se aplican al movimiento… me hace pensar que no hay un guard de los
controles? Y que las marchas de animales se tuvieran que solucionar me hace pensar que no se ha realizado la revisión de
cada animal y packs/rebaños que pedí».

- [x] **N1** · Las marchas de velocidad en la sabana (L y R, las del hielo: `ritmoArea2`) y la **guarda de los
  controles** (`src/ui/controles-escenas.test.ts`): cada mando del juego, con sus marchas y su grimorio o el porqué.
  Berón (10:31): «los controles son globales (marchas, mapa, tareas, grimorio, etc y futuros controles que se agreguen
  a menos que se marquen explícitamente como excepción)».
- [x] **N3** · Los controles globales en todos los mandos: la guarda exige los siete (`GLOBALES`) a cada mando salvo
  excepción con su porqué. Puestos: el grimorio en el Sol, la nave y la estación (sin el magnate también) y el
  microcosmos; las marchas en el microcosmos (en vez de B «Correr»). Excepciones: la Vista en la sabana (sin figura,
  primera persona), el Mapa en el microcosmos (se sale por el portal), las marchas en 0 g (reglas §2.6) y los duelos.
- [x] **N4** · Sin excepciones (Berón 11:12: «hasta ahora no he planteado ninguna excepción… las marchas son para
  cualquier movimiento… los duelos… también son globales»): la Vista en la sabana (tercera persona, la misma figura),
  las marchas en 0 g (nave y estación), el Mapa en el microcosmos y los siete controles en los dos duelos. La guarda
  solo admite una excepción si la marca Berón, con su cita.
- [x] **N2** · La revisión de cada especie y de cada grupo (solitario, pareja, familia, manada, rebaño, banco, colonia):
  su grupo real, con fuente, y cómo va en escena, con su guarda ([fauna-grupos.md](design/fauna-grupos.md),
  `fauna/application/grupos-escena.test.ts`). Arreglado: los osos (6 en una osera → tres osas con su osezno), las
  gacelas, los elefantes y las jirafas de la sabana (repartidos por su sitio → juntos), y la fragata, el cucuve y el
  gavilán del 3 (cada uno por su lado → con los suyos).

## M. Ronda de Berón 2026-12-16 03:58 (prueba en vivo: fauna, eco, modelos, pisos)

- [x] **M1** · En la sabana no se podían usar hechizos: el grimorio del 1 va también a la sabana (`s1-segunda-area.ts`).
- [x] **M2** · Los ataques, realistas (leones y búfalo «atacaban y se iban»): el acoso de cada especie, plantar cara y
  quedarse quieta, la vigilancia; los osos polares cazan y atacan si se les sorprende ([fauna.md](design/fauna.md)).
- [x] **M3** · Revisión de conducta de todos los animales: guarda `fauna/data/tratos-realistas.test.ts`; la caza entre
  animales en la sabana (`fauna/domain/caza.ts`).
- [x] **M4** · La Ecovisión en todos los lugares, plataformas y criaturas (casquetes, reino de las nubes con el dragón,
  sabana): guarda `magia/data/eco-areas.test.ts` ([grimorio.md](design/grimorio.md)).
- [x] **M5** · El protector (deinoterio) pisa y anda, esculpido al detalle; el pangolín y el cangrejo herradura (que
  parecía una mantarraya), esculpidos ([santuario1-sabana.md](design/santuario1-sabana.md)).
- [x] **M6** · El kraken nada como un pulpo: a chorro, con el manto delante y los brazos detrás. Falta: reptar por una
  superficie (su ronda no pasa junto a ninguna; propuesta en [pulpo-gigante.md](design/pulpo-gigante.md)).
- [x] **M7** · La fábrica de cohetes, al detalle (la de la 39A y la del Electron) y la guarda de pisos al detalle
  (`sanctuary-one/data/pisos-al-detalle.test.ts`, reglas.md §2.14), con todos los pisos al detalle y el catálogo limpio
  (`catalogo-limpio.test.ts`). Falta: las descripciones vagas de `site.ts` («Construcción», «Hospital veterinario»,
  «Informática») y decidir qué hacer con los acabados de suelo que no salen en escena.

## L. Ronda de Berón 2026-12-16 05:35 (los ofanim y el Sol)

- [x] **L1** · Los ofanim como la imagen que mandó Berón (fase 1: «idéntico, las alas serían de fuego y los anillos
  serían estáticos»), a tamaño de elefante: ojo central en su cuenca, cuatro órbitas en estrella de ocho puntas, el aro,
  ojos en medio de las bandas y a detalle, ocho alas de fuego ([santuario8-sol.md §2](design/santuario8-sol.md)).
  [Captura](screenshots/s8-ofan-fase1.jpg), [de cerca](screenshots/s8-ofan-fase1-cerca.jpg).
- [x] **L2** · Doménica no se transforma en el lago estelar: el lago la absorbe y aparece ya humana en la Tierra (§9).
- [ ] **L3** · Fase 2 de los ofanim: que las órbitas se muevan (el aro como una cuerda de saltar), si Berón lo pide.
- [x] **L4** · Un área del Sol a escala real y a detalle (blanco de verdad; una región activa estudiada, p. ej. la
  AR 13664 de mayo de 2024), con los ofanim a tamaño de elefante. Los edificios de los ofanim quedan pendientes.
- [x] **L5** · El Sol «se ve plano, como un suelo que se mueve»: relieve de los gránulos con el oscurecimiento hacia el
  borde real, plasma que fluye y velos translúcidos a su altura (santuario8-sol.md §6).

## K. Ronda de Berón 2026-12-15 16:55 (tras ver el PR #209)

- [x] **K1** · El cangrejo herradura adulto se queda **dentro de la nave** (se agrandó para eso): no sale por la compuerta
  al fondo ni vive en el fondo (hoy el adulto esculpido del fondo, J1).
  Hecho: fuera el adulto del fondo (`EMBLEMA_HADAL`, su sitio, `domain/limulo-fondo.ts`), el criadero y la salida
  (`data/criadero-limulo.ts`); el pozo de arriba vuelve a su medida (`PASO_ARRIBA.cangrejoSale = false`). El emblema
  del fondo sigue siendo el pez borrón.
- [x] **K2** · Los emblemas siguen a su protector **desde que nacen**: el protector les hace de madre, los recibe al nacer y
  es su primer contacto (cambia J3: hoy solo en su tiempo libre). La anaconda deja de meter la cabeza en el globo de agua:
  sigue su guardia y recibe al emblema. Las guardas (prueba común) deben permitir cambiar protectores y emblemas sin
  dificultad.
  Hecho: registro `PAREJAS` (emblema → protector, dónde nace, tallas) en `fauna/application/guardias.ts` y prueba común
  (el protector pasa cerca de donde nace; el emblema en su estela recién nacido, a media talla y adulto). En la nave del 2
  el kraken va a recibir al cangrejo (`recepcionKraken`), la eclosión lo espera y crece en su estela. En el 1 la anaconda
  ya no va al globo: a 7 min del parto entra por el canal hasta el pie de la boquilla (`RECIBE_LECHON`) y los cerdos
  gigantes van en fila en su estela. La forma humana (la primera de la camada) sigue su jornada y descansa a la vista en
  su aposento (decisión nuestra, a confirmar). [Captura](screenshots/k2-cangrejo-con-kraken.jpg).
- [x] **K3** · Los troncos de los edificios-árbol, lo bastante grandes para que pase **toda la fauna marina** con margen
  (sin bloqueos ni atascos), no solo el submarino mayor (reglas.md §2.12). Para la ballena (30 m desde J4), quizá un
  edificio-árbol especial con el tronco más grande: el de la residencia (su cima es el piso más grande).
  Hecho: `paso.ts` mide a cada marino (`SWIMMERS`: largo de través + 2 m por extremo, dos de lado con 2 m; criterio
  nuestro); los troncos normales siguen de 30 m (caben todos menos la ballena); el árbol de la cima (Ciencias) tiene
  `CROWN_TRUNK_HALF` (34 m) y la ballena va solo a él y sube (`viajes.ts` `torresMar`); prueba en `reglas.test.ts`.
- [x] **K4** · Los animales pueden **atacar a los humanos** (realistas, con fuente); el **vínculo** (duelo-amistoso.md,
  `bond-activity-system.md`) hace que no ataquen, e incluso que jueguen o den cariño. Hecho: `fauna/domain/ataque-humano.ts`
  (motivos reales: crías, presa con hambre, invadido, acorralado; aviso, faroles, carga, golpe y retirada; el vínculo baja
  la agresión hasta 0 en 0,6, juega desde 0,6 y da cariño desde 0,9) y `fauna/application/tratos-humano.ts`, comunes; en el
  1 con `data/tratos-humano.ts` (13 especies con fuente) y `src/s1-tratos.ts`: aviso en la esquina, Salud en la esquina,
  cura en el hospital. Falta pasarlo al 3 (la isla) y al 2.
- [x] **K5** · (con B6) La segunda área del 1, con su emblema y su guardián: quizá la anaconda pase a la segunda área y
  quede otro protector en la primera.
  Hecho (nuestro, propuesto a Berón): la **tundra de la isla Wrangel** (`data/tundra-wrangel.ts`, escena aparte
  `src/s1-tundra.ts`, sus sitios en el Mapa del 1), guardián **el mamut lanudo** (ronda la tundra, a la talla de los
  protectores) y emblema **el lemming de collar** (nace en su nido bajo la nieve; el mamut lo recibe y lo lleva bajo su
  vientre); la anaconda se queda en el hielo (es nadadora y recibe al cerdo). Su pareja y su guardia en el registro común
  (la prueba común pasa sin tocarla), catálogo `s1-tundra`, tallas de base, portada con el mamut, «Personajes»
  ([santuario1-tundra.md](design/santuario1-tundra.md)). Falta: la forma humana del lemming, búho nival, ánsar nival y
  armiño, la fauna de la tundra en la cadena y el plan por persona del 1, un paso físico y guardar dentro, esculpirlos y
  sus conductas en la galería (§1.8). **Sustituida por K7** (la sabana del Serengeti).
- [x] **K7** · La segunda área del 1, la sabana del Serengeti (sustituye a la tundra). Berón, 2026-12-15 22:47: «un área
  más representativa de la tierra, quizás la sabana africana? O la selva amazónica? O la India?». Hecho (nuestro,
  propuesto a Berón): el bioma como datos (`data/segunda-area.ts` `AREA2_S1`, hoy `data/sabana-serengeti.ts`; escena
  `src/s1-segunda-area.ts`, chip del Mapa del 1, portada con el deinoterio, vuelta al hielo): llanuras de hierba corta y
  larga, kopjes, acacias al doble, el río con su vado y su poza, la charca; once especies nuevas al doble en la librería
  con cinco conductas cada una (ñu, cebra, gacela, elefante, jirafa, búfalo, hipopótamo, león, hiena, guepardo,
  cocodrilo) y la **gran migración** de ñus y cebras (cruza el río; un año en una hora); los tratos reales con ella (K4:
  leona, elefanta, búfalo, hipopótamo, cocodrilo, hiena, jirafa, cebra). Protector **el deinoterio** (*Deinotherium
  bozasi*, de Olduvai, a la talla de los protectores) y emblema **el pangolín terrestre** (el mamífero más traficado;
  nace en su madriguera, el deinoterio lo recibe y lo lleva bajo su vientre). La tundra, quitada (en git). Pruebas:
  `segunda-area.test.ts` y las comunes ([santuario1-sabana.md](design/santuario1-sabana.md)). Falta: que Berón elija
  bioma, protector y emblema; la forma humana del pangolín, el vínculo en la sabana, un paso físico. Esculpidos y
  andando (B8, 2026-12-16: el deinoterio pisa y anda su ronda; el pangolín con sus escamas, sobre dos patas).
  sus conductas en la galería (§1.8).
- [x] **K11** · (Berón 2026-12-16 13:31) Los límites del fondo marino, el guardián al alcance y la flora al doble y
  posada: «hay una limitación de hasta donde se puede llegar pero rompe el diseño, se ve irreal… olas submarinas o
  torbellinos… el guardián estaba fuera del área permitida… la regla de doble tamaño también se debe aplicar a la
  flora… que la flora y fauna se encuentre sobre» el suelo. Hecho: fuera el rectángulo de 1 240 × 680 m y el techo de
  300 m (el guardián rondaba a 1,7 km y 678 m de alto: siempre fuera); el sitio es un círculo calculado de la ronda del
  guardián (todo él en agua tranquila) con un anillo de **torbellinos** (de lado) y **la gran ola interna** (arriba) cuya
  corriente crece suave y la devuelve (`domain/limites-fondo.ts`, `data/limites-fondo.ts`); el Mapa lleva bajo su vientre
  y al tocarlo lo dice. Los xenofióforos, flora al doble en la guarda de tallas; el bosque fijo, de 1 a 1,4 × el doble
  (antes 0,7); todo asentado en `sueloFondo` (terreno, cono del volcán y losa de la compuerta: antes había corales
  dentro del volcán). Pruebas: `limites-fondo.test.ts` (dominio y datos), `nado-fondo.test.ts`, `fondo-rico.test.ts`,
  `terreno-fosa.test.ts` ([santuario2.md](design/santuario2.md#los-límites-naturales-y-el-guardián-al-alcance-k11-2026-12-16)).
- [x] **K10** · (Berón 2026-12-16 04:17) El fondo marino con la regla de animales por persona y más riqueza (fondo
  cuidado): «¿hay suficiente fauna en el fondo marino? He ido y me parece haber visto solo un animal… al ser un fondo
  marino cuidado por los miembros del santuario imagino que podría tener más riqueza de flora y fauna de lo normal».
  Hecho: había 60 animales (5 × 12 residentes) de 4 especies diminutas (anfípodos de 3 y 10 cm, holoturias de 6 cm, el pez
  caracol de 25 cm; al doble, de 6 a 50 cm), los carroñeros apiñados a 12 m de la carroña, a oscuras, con la luz del
  módulo de cebo (16 m) y niebla: lo único que se distinguía era el pez caracol. Ahora: **K × 12 × 3 (el fondo cuidado,
  licencia) = 180** que se mueven, de **9 especies** (nuevas: el anfípodo Bathycallisoma y la ofiura, vistos en esta
  fosa; la holoturia nadadora Enypniastes, el poliqueto de escamas Macellicephala y el pez cusk Bassozetus, licencia), y
  **el bosque fijo** de **141** (esponja de vidrio Hyalonema, lirio de mar Bathycrinus y pluma de mar Umbellula en el
  sedimento; coral negro Bathypathes y coral bambú Keratoisis en la roca de las paredes, los derrubios, las chimeneas y
  el volcán), repartidos por la compuerta y los sitios del Mapa (`CASAS_HADAL`, `application/fondo-rico.ts`). Los que
  dan luz (Enypniastes, plumas de mar y coral bambú reales; ofiura y poliqueto, licencia) laten tenues y se encienden al
  rozarlos. Morfología y cinco conductas cada una, catálogos, tallas ×2 y una **prueba común del mínimo de animales por
  persona** para todas las áreas (`fauna/application/censo-areas.ts`). Berón (08:18): el ×3, «vale»; la sabana, «puedes
  subirla»: de 107 a 171 (5 × 34 = 170), y la migración en una marcha apretada («no veo las marchas en la sabana»). [Captura](screenshots/k10-fondo-rico.jpg). El santuario 1 no tiene fondo marino visitable.
- [x] **K8** · (Berón 2026-12-16) El polo del 1 en una sola región (la de más especies); las otras, guardadas: «nos
  quedamos con el que tenga más animales, los que no vayan se guardan, pues existe la posibilidad de que se creen nuevos
  biomas a futuro».
  Hecho: cuenta Ártico 11, Antártida 7, las dos 2, ninguna 1 ([santuario1.md](design/santuario1.md#el-área-polar-k6)).
  El área es ahora el **estrecho de Nares**: la lengua del glaciar Petermann (4 lóbulos `Glaciar:`) y la costa libre de
  hielo de Ellesmere (4 lóbulos `Costa:`, área `hielo:Costa`, tierra con tundra), donde están los nidos de renos,
  bueyes, liebres, lobos y zorros y los prados de los maestros. Guardados en `GUARDADAS_POLO` (foca de Weddell,
  pingüinos de Adelia y emperador, petrel níveo, delfín mular), con sus datos; sustituidos por la foca anillada, el arao
  de Brünnich, la gaviota marfil y la beluga (morfología, galería de conductas y datos con fuente). Comidas marinas
  árticas. [Captura](screenshots/k8-polo-artico-s1.jpg). Para Berón: el recinto de pingüinos del edificio (de Cold
  Sanctuary) sigue; el emperador no tiene par; el iceberg conserva las medidas de un tabular antártico.
- [x] **K9** · (Berón 2026-12-16 04:17) El Ártico del 1 al detalle; el globo de agua, una esfera pequeña: «el globo de
  agua se retira y en su lugar se deja una esfera de agua flotante con el tamaño suficiente para que quepa el cerdo hasta
  nacer… tenemos más área para que el ártico quede a detalle».
  Hecho: la **esfera de agua flotante** (`data/globo.ts`) mide lo que la bolsa del cerdo (326 m = 1,5 × el recién
  nacido de 217 m) + una celda + 24 m de agua: **r 203 m (406 m; el globo, 560 m y su base, 6/10 del mar)**; flota sobre
  la polinia con el fondo una capa bajo el agua: el lechón baja por el eje al mar y la anaconda lo espera al pie de la
  esfera (sin boquilla; `RECIBE_LECHON`, la guardia y las parejas igual). El mar libre es ahora la **polinia y su
  banquisa** (`data/banquisa.ts`): témpanos de un año con crestas de presión y charcos, plurianuales, placas, nilas,
  brash y panqueques al borde de la polinia, con la grieta de costa y los canales de la anaconda abiertos. La lengua de
  Petermann con ríos y lagos de fusión, un rift y morrenas laterales; la costa de Ellesmere con amapolas árticas,
  bloques con líquenes, suelo poligonal, canchales y un río trenzado (`models/artico.ts`, cada uno con fuente). Los dos
  icebergs, **islas de hielo de Petermann** (5–5,5 m fuera del agua, con sus costillas; WMO). +15 llamadas, mismos
  triángulos ([santuario1.md](design/santuario1.md#el-ártico-al-detalle-k9),
  [captura](screenshots/k9-esfera-banquisa-s1.jpg)). La esfera, **flotando en el aire**, 48 m sobre el mar (Berón 08:18:
  «flota»; el lechón cae al mar al salir). La banquisa es abierta de verano (~3/10).
- [x] **K6** · (Berón 2026-12-15 22:47) El área polar del 1 **sin la isla, con hielo polar realista**: «de sanctuary1 se
  retiraría la isla y en su lugar lo ideal sería recrear glaciares o casquetes… lo más realista posible» (la segunda área,
  un bioma de tierra, la hace otro hilo).
  Hecho: la isla de tierra y su tierra del Sur son ahora **la lengua flotante de un glaciar de desembocadura de la bahía
  de Terra Nova (mar de Ross)**, como la Drygalski del glaciar David, y su **hielo fijo** (`site.ts` `Glaciar:`, `CAP_DESC`,
  `isGlacier`; mismas formas y sitios): frente de seracs hacia la polinia del medio con bergy bits y growlers en el agua,
  grietas transversales, morrena central, nunatak con hielo azul a sotavento, sastrugi, y la grieta de marea donde el
  hielo fijo toca la lengua (`paisaje.ts` `glacier`, modelos con fuente en `models/paisaje.ts`). Fuera la tundra y los
  abedules. Áreas `hielo:Glaciar` y `hielo:Sur`; la anaconda duerme en la orilla del glaciar; los animales y los
  maestros, en el mismo sitio, ahora sobre el hielo. [Captura](screenshots/k6-glaciar-s1.jpg). Para Berón
  ([santuario1.md](design/santuario1.md#el-área-polar-k6)): ¿qué hacer con la mezcla Ártico/Antártida y con renos,
  bueyes almizcleros y liebres (y los maestros) sobre un glaciar?

## J. Ronda de Berón 2026-12-15 14:40 ([plan-2026-12-15.md](plan-2026-12-15.md), D170–D174)

- [x] **J1** · T132 · El fondo de la fosa realista: el cubo sobre la compuerta, el volcán submarino, tipos de terreno de
  una fosa, olas internas, fauna y flora del fondo visibles. Hecho: el «cubo» era el cangrejo herradura adulto en
  bloques (esculpido y apartado de la compuerta); terreno (domain/terreno-fosa.ts), volcán West Mata, olas internas
  (domain/olas-internas.ts), módulo de cebo con la carroña y la fauna delante de la compuerta ([santuario2.md](design/santuario2.md)).
- [x] **J2** · T133 · El kraken mira hacia donde nada y va más rápido.
  Hecho: nada de cara (brazos juntos delante, ojos hacia donde va con `miradaKraken`, manto detrás) a ~30 m/s; prueba en `domain/kraken.test.ts` (D171).
- [x] **J3** · T133 · Los emblemas adultos, aprendices de los protectores: en su tiempo libre rondan con ellos (la jornada
  humana se mantiene); prueba común que lo exige a todos; el cangrejo de la nave nace y ronda con el kraken.
  Hecho: registro `APRENDICES` en `fauna/application/guardias.ts` (uno por emblema de «Personajes» en forma animal; su
  tiempo libre, de su jornada) y prueba común en `guardias.test.ts` (cerca, sin tocar al protector ni nada, moviéndose);
  en la nave del 2, de 20:00 a 21:30, el cangrejo adulto nada en la estela del kraken (`aprendizDelKraken`) y su forma
  humana se queda en su aposento (y el adulto del fondo no está allí mientras).
- [ ] **J3b** · T133 · Dibujar en escena a los aprendices del 1 (cerdo y anaconda), del fondo (pez borrón e Ichthyotitan),
  del reino (abeja y dragón) y de la isla (paloma y Quetzalcoatlus): hoy solo los exige la prueba común.
  (K2: hecho en el 1 y en la nave del 2; quedan el fondo, el reino y la isla.)
- [x] **J4** · T134 · La fauna de base al doble de su tamaño real en todas las áreas, con prueba común; la fauna de la isla
  visible. Hecho: sin tope de 20 m (el 1, el 2 abisal, el fondo de la fosa, la isla del 3) y la prueba común
  `fauna/application/tallas-base.test.ts` (registro por `LevelId`); la ballena del 1 (30 m) ya no cabe por el tronco: espera
  junto a su base. La fauna de la isla se dibuja y se ve de cerca, pero es escasa y oscura: H58, para Berón.
- [x] **J6** · T135 · Los catálogos de cada santuario (especies, objetos, sitios, personajes, con fuente y enlace), al día
  con la escena y vigilados por una prueba común (D176). Hecho: módulo `catalogos/` con los catálogos de siete áreas (1; 2 nave
  y fondo; 3 reino e isla; 6; 8: 348 entradas), lo que registra cada escena desde sus datos (`en-escena.ts`) y la prueba común
  `catalogos.test.ts` (falta, sobra, sin fuente, sin enlace o sin etiqueta); la fuente y el enlace de cada especie salen de sus
  datos (`fichas.ts`). Genera [design/catalogos.md](design/catalogos.md); regla §1.9. Queda: los objetos del 1 (`MODELS`, 517
  de 560 sin enlace) y los del reino del 3.
- [ ] **J5** · (Berón) La evolución de los emblemas en el juego (de aprendices a…).

## I. Ronda de Berón 2026-12-15 08:24 ([plan-2026-12-15.md](plan-2026-12-15.md), D164–D169)

- [x] **I1** · T124 · Kraken sin boca: los brazos ocupan toda la base, ×2 de ancho y ×1,6 de largo (a la talla de la
  anaconda); ganglios de los brazos y tres corazones del manto a la vista; músculo marcado; ronda por toda la nave.
  Hecho: corona cerrada sin pico, brazos de 2,4 mantos y 243 m (3 569 m en total); cordón con 64 ganglios por brazo y
  tres corazones latiendo (45/min) que brillan; fibras marcadas; ronda de ~24 km por toda la nave (`data/ronda-kraken.ts`,
  con su prueba contra la nave real). Visto en vivo ([captura](screenshots/t124-kraken-sin-boca.jpg)).
- [x] **I2** · T124 · Guardia de todos los protectores: registro común y prueba que obliga a cada protector (los futuros
  también) a tener su ronda (moverse, cubrir lo que guarda, no atravesar nada). Hecho: `fauna/domain/guardia.ts`,
  `fauna/application/guardias.ts` (`GUARDIAS`, `CENSOS` por `LevelId`) y `guardias.test.ts` con los cinco protectores.
- [x] **I3** · T125 · Santuario 8, el Sol: nivel 8, escena de plasma, ofanim (ojo central sin párpado, anillos de ojos que
  miran por los dos lados, ojos de capas como agujeros negros), mente por hilos y charla multidireccional, edificios de
  plasma; Doménica como ofanim. Hecho: `src/modules/sol/` (capas del Sol con fuente, ofan, motor, hilos y charla,
  edificios con β < 1, vuelo), `adapters/three/ofanim.ts` y `sol-plasma.ts`, `src/santuario-sol.ts` con el mando, el Mapa y
  Personajes; [santuario8-sol.md](design/santuario8-sol.md).
- [x] **I4** · T126 · Primera misión de Codeship: del 8 al núcleo del Sol, el pozo que parece el universo, llegada a la
  Tierra como humana; la partida nueva empieza en el 8.
- [ ] **I5** · (Berón) Las misiones para llegar al santuario 1 y el lugar de inicio en la Tierra.
- [ ] **I7** · (Berón) Lo que falta definir del 8 (T125): su **protector** y su **emblema** (la portada no lleva guardián; al tenerlo, su censo entra en `CENSOS.sol` de `fauna/application/guardias.ts` y la prueba de guardias le exige ronda
  todavía) y sus dos partes (B); si las reglas de todo santuario (reglas.md §6: cadena alimenticia, animales por persona,
  ×2) valen para una civilización de plasma sin fauna; guardar la partida del 8 (hoy no guarda); los hechizos de los
  ofanim (quarks, energía nuclear) en el grimorio; y si los ofanim tienen nombre y oficio como los propuestos
  (`sol/data/escena.ts`, ficción nuestra).
- [x] **I6** · Docs de Cold Sanctuary en `docs/cold-sanctuary/` (D131) y [hechiceros-avanzados.md](design/hechiceros-avanzados.md).

## H. Ronda de Berón 2026-12-15 06:48 (de más fácil a más difícil)

- [x] **H1** · Teletransporte: **todos activos** (Berón: «no he dicho que el teletransporte se gane con misiones»). Quitar los
  candados de A3; lo que molestaba era el exceso de destinos.
  Hecho: sin candados.
- [x] **H2** · Mapa: solo **lugares de interés** (pisos y personajes; fuera troncos y similares) con mejores categorías:
  maestros/emblemas/protectores, humanos, autocuidado (alimentación, hospital, residencia), entrenamiento, etc. Propuesta
  en `docs/design/areas.md`. Igual en todos los santuarios.
  Hecho en el 2 y el 3: el Mapa del 3 pasa de 120 a 61 sitios; chips Autocuidado, Entrenamiento, Estudio y ciencia, Producción y talleres, Lanzamiento y fábrica, Criaturas, Exterior (`chipInteres`, con prueba). El 1 (T127): 27 lugares en los mismos chips (`destinosS1`, `chipS1`).
- [x] **H3** · S3: no se ve el filtro «Personajes» en el Mapa.
  Hecho: «Personajes · humanos» y «Personajes · maestros y criaturas» en el 2 y el 3.
- [x] **H4** · Ajuste «Fondo iluminado» (como «Grimorio magnate») para ver y validar el fondo marino. Hecho: interruptor en la portada y en Ajustes; luz plena + niebla clara en la fosa.
- [x] **H5** · Planta nuclear: no se puede subir ni bajar volando: más altura en sus cavernas (ayuda también a la Talla). Hecho: A sube y X baja (hasta 2 m bajo la bóveda, se posa sobre las máquinas); cavernas 18 + 7 m y galería 9 + 3 m.
- [x] **H6** · Ecovisión: que dé eco en el emblema (pez borrón) y el protector (Ichthyotitan); en un piso, los humanos
  salen como una esfera de luces: debe **llenar su forma**.
  Hecho: el eco cae sobre la malla del pez borrón y del Ichthyotitan (cuerpo entero si su lado cercano está al alcance, puntos del tamaño de su paso); las personas, silueta de cuerpo de pie.
- [x] **H8** · Galería de animales: muchos no saben comer (p. ej. la anaconda): animación de comer de cada uno.
  Hecho: 52 modos de alimentación reales con fuente (`fauna/domain/alimentacion.ts`) y la tabla especie → modo para las 137
  (prueba que no falte ninguna); cada una come por fases y se ve su comida; la anaconda golpea, se enrolla, traga y el bulto baja.
- [x] **H7** · Mapa: planos de los lugares e imagen de los personajes en cada fila (A6 pendiente).
  Hecho: cada lugar, su plano en planta (64 px) de sus datos (muebles, máquinas, tronco; salas de la planta con sus equipos; el fondo con su sitio marcado; una máquina, en su sala) o el genérico de su categoría; cada personaje, su retrato 3D (cara del humano, figura de su especie), perezoso y cacheado. El 1 (T127), los planos de sus datos (`planosS1`); en las naves, el plano genérico.
- [x] **H9** · Formas humanas de los maestros: hoy parecen las de los insectos reutilizadas (un tiburón con 4 brazos y
  miembros anchísimos). Rehacerlas desde cada animal, conservando su forma: tiburón vertical, cuerpo grande y robusto,
  gran cabeza/boca/dientes, aleta dorsal en la espalda, aleta caudal y cola → piernas, cuello nuevo para mirar al frente,
  aletas pectorales a los lados y brazos por encima de ellas. Evaluar así cada animal.
  Hecho: plan de forma humana por maestro (plan-humano.ts, tabla en docs/design/morfologia.md); los 15 del 2 con un par de brazos, miembros proporcionados y sus rasgos; el tiburón como lo pidió Berón (PR #199).
- [x] **H10** · Más detalle en los animales (los tiburones parecen peces genéricos: cuerpo robusto, cabeza, boca, dientes).
  Hecho: el tiburón de Groenlandia esculpido (B8) animal y en forma humana, en la galería; queda el tiburón duende y otros peces (PR #199).

## A. Navegación y UI común (pedido 2026-12-14 21:44)

- [x] **A1 · «Ir» a un personaje** (hecho en el 2 y el 3 para insectos, abejas y entrenadoras: `irAPersonaje`/`frameSiguiendo` en `src/aerial-sanctuary.ts`; aparece a 4 m, mirándolo, volando si no hay suelo, y lo sigue hasta que mueve el joystick; el 1 (T127), con lo común en `tasks/application/seguir.ts`, comprobado en vivo; T129: comprobado en vivo en el 2 (el pulpo) y el 3 (la mosca de la fruta), donde aparecía de espaldas a él —`puntoJunto` da el rumbo del 1—: ahora lo mira, [2](screenshots/t129-ir-personaje-s2.jpg), [3](screenshots/t129-ir-personaje-s3.jpg)): con teletransporte elegido, aparece **frente al personaje** y lo sigue (no a su piso
  de cuando se pidió). Hoy, en el 3, «Ir» a la abeja y a los insectos deja en un piso sin ellos.
- [x] **A2 · Prueba de cada teletransporte**: para cada destino del Mapa de cada santuario, que se llega de pie sobre un
  suelo (no en el aire ni atravesándolo). Hecho: `aerial-sanctuary/application/teletransporte.test.ts` (reino, isla, nave
  del 2); los troncos del lanzacohetes llevan donde entran al reino; un sitio sin suelo deja volando, nunca cayendo.
  El 1 (T127): `mapa-s1.test.ts`, cada sitio de su Mapa. Visto en vivo (T129): la sala de trajes del 3, de pie en su suelo (y 444, sin volar ni caer).
- [x] **A3 · Menos destinos**: el Mapa solo lleva a áreas con actividades/misiones (los pisos). Excepción mientras no tengan
  misiones: fondo marino, isla del 3 y planta nuclear (para probar). Luego el teletransporte se gana con puntos de misiones.
  Hecho en el 2 y el 3 (`destinosTeletransporte`, prueba `destinos.test.ts`): con teletransporte, los sitios sin piso,
  máquina ni criatura salen con candado; con «Viaje» se llega. El 1 (T127): solo lugares de interés. Lo de ganar el teletransporte con puntos lo retira H1.
- [x] **A4 · «Ir» tras compuerta llega al sitio**: en la planta (y revisar el fondo) todos los destinos dejan en la entrada y
  luego sigue a pie: debe aparecer en el sitio pedido.
  Hecho: con teletransporte, la planta deja frente al equipo de la sala y el fondo al borde del sitio, mirándolo; con
  «Viaje», sigue yendo por su cuenta. Visto en vivo (T129): en la planta, frente a la Sala de control y a la piscina del TRIGA (PX-53); en el fondo, al borde del emblema, mirándolo ([captura](screenshots/t129-fondo-a4.jpg)).
- [x] **A5 · Un solo mando y una sola UI en todas partes**: quitar los botones propios de Guía y Plano/Mapa de la planta y
  del fondo; todo por los controles compartidos. Prueba que compruebe que cada escena/área usa el mismo mando y las mismas
  ventanas.
  Hecho: la planta y el fondo sin botones propios; su guía sale arriba del Mapa compartido (plegable); prueba
  `src/ui/mando-unico.test.ts`.
- [ ] **A6 · Nueva ventana del Mapa** (migrar mapas y Guía a ella), con el diseño de la de Misiones: icono representativo
  por fila, planos de los lugares / imagen de los personajes, mini descripción con «más» subrayado al final que despliega
  (collapsible) la descripción larga (como las de la Guía de la planta). La misma en todos los santuarios y sus áreas.
  En parte: cada fila con su icono por categoría y la línea larga tras «más» plegable (en todas las ventanas que
  comparten `optionsHtml`: Mapa, Misiones, inicio, vuelos); la guía de la escena arriba del Mapa; planos de los lugares
  de sus datos e imagen de los personajes en la fila en el 1, el 2 y el 3 (H7, T127); los planos también en el mapa de
  arriba, en el suelo de cada lugar (Berón 2026-12-15, `planoEnCaja`). Falta: los planos de las naves
  (el 6) de sus datos (hoy el genérico de su categoría).
- [x] **A7 · Portadas nuevas** (pantalla de carga / inicio): hoy son cuadros que ocupan parte de la pantalla; a pantalla
  completa, con los guardianes dibujados **fuera del marco**, envolviéndolo. **Una portada por área** de cada santuario.
  Hecho: el dibujo conserva su tamaño y el guardián ocupa el margen (Berón 2026-12-15); dibujos rehechos al estado
  actual y una portada por área (1: una, sus partes por definir; 2: nave, planta, fondo; 3: reino, isla; 6: una), con
  el Quetzalcoatlus y el Ichthyotitan nuevos; se ven al empezar, al cambiar de zona del 3 y al cruzar las compuertas del
  2 ([emblemas-y-protectores.md](design/emblemas-y-protectores.md#las-portadas-una-por-área-con-su-guardián-a7-berón-2026-12-15)).
  Falta: nada (K5: la portada de la tundra del 1, con el mamut).

## B. Dos partes por santuario, un emblema y un guardián en cada una (D163, nuestro, propuesto a Berón)

Berón: «cada sanctuary tendrá 2 partes… y un guardián en cada parte». Propuesta (cámbiala si quieres):

| Santuario · parte | Emblema | Guardián |
| --- | --- | --- |
| 3 · reino de las nubes | la abeja (hecho) | el dragón de nubes (hecho) |
| 3 · isla | **la paloma bravía** (*Columba livia*): la primera ave domesticada (~5 000 años), mensajera, comida y plaga a la vez | **Quetzalcoatlus northropi**: el mayor volador que ha existido (~10–11 m de alas, ~250 kg); el dragón ya usa su cuerpo, aquí va tal cual |
| 2 · la nave | el cangrejo herradura (hecho) | el kraken pulpo (hecho) |
| 2 · el fondo de la fosa | **el pez borrón** (*Psychrolutes marcidus*): «el animal más feo» solo fuera del agua (su carne gelatinosa se deshace al perder la presión de 600–1 200 m); víctima de la pesca de arrastre | **Ichthyotitan severnensis**: ictiosaurio de ~25 m, el mayor reptil marino conocido, mayor que el megalodón (~15–20 m) |
| 1 · el santuario de hielo | el cerdo (hecho) | la anaconda (hecho) |
| 1 · la sabana del Serengeti (K7, nuestro; antes K5, la tundra) | **el pangolín terrestre** (*Smutsia temminckii*): el mamífero salvaje más traficado del mundo | **el deinoterio** (*Deinotherium bozasi*): vivió en Olduvai, junto a los primeros humanos, hasta hace ~1 millón de años |

- [x] **B1** · Paloma: fases a ×776 en el vientre de la isla (huevo; nace y sale, D145), forma humana, Personajes, Mapa.
  Hecho (T128): el nido de la cornisa en un risco junto a la adulta, con sus fases (huevo, grieta, nace y sale a la
  repisa, crece, vuela) y su forma humana ([emblemas-y-protectores.md](design/emblemas-y-protectores.md)). Falta: nada.
- [x] **B2** · Quetzalcoatlus guardián de la isla, a la talla de la anaconda (`fauna/domain/protector.ts`), rondando lo que
  guarde (los molinos de la isla y sus aves), con prueba. Hecho: `data/quetzalcoatlus.test.ts`; falta nada (sus
  conductas a pie y la galería, si Berón las quiere).
- [x] **B3** · Pez borrón: emblema del fondo (licencia: su hondura real es 600–1 200 m, la fosa 7 434 m), fases y vientre.
  Hecho (T128): el nido del fondo junto al adulto (1 800 huevos de ~3 m), las larvas que salen nadando, la del emblema
  que crece fuera, y su forma humana. Falta: nada (se ve con focos, «Luz» o Ecovisión: la fosa está a oscuras).
- [x] **B4** · Ichthyotitan guardián del fondo, a la talla de los protectores, con prueba. Hecho:
  `data/ichthyotitan.test.ts`; se le ve por el plancton que enciende (nuestro). Falta nada.
- [x] **B8** · Esculpir a detalle (como el kraken y el dragón) el Quetzalcoatlus, el Ichthyotitan, la paloma y el pez
  borrón (Berón 2026-12-15: «¿los dinosaurios han sido hechos a detalle?»). Hecho: superficies continuas sobre su
  esqueleto (`fauna/domain/escultura.ts`, `data/morfologia/esculturas.ts`, `adapters/three/esculpido.ts`). Falta: el
  pez borrón solo se ve de cerca con focos o la «Luz» (la niebla de la fosa: mide 233 m); sin LOD (≤ 5 500 triángulos
  cada uno, no hizo falta).
- [ ] **B5** · Medusa (p. ej. la melena de león) como maestro del 2, si Berón la quiere (la propuso como guardián).
- [ ] **B6** · Las dos partes del 1 y su segundo emblema y guardián; luego 4, 5 y 6. El 1, hecho (K7: la sabana del
  Serengeti, el pangolín y el deinoterio; antes K5, la tundra). Falta: 4, 5 y 6.
- [x] **B7** · Las pruebas de Personajes, vientres y protectores, extendidas a dos por santuario. Hecho: con B1–B4 el 2 y
  el 3; con K5/K7 el 1 (dos partes en `personajes.test.ts`, el pangolín en `vientres.test.ts`, el deinoterio en las guardias).

## C. Fase 2 (decididas, a la espera)

- [ ] **C1** · Armadura de placas del kraken (`ARMADURA_KRAKEN.activa = false`): Berón dice de qué son y qué cubren.
- [ ] **C2** · Dragón de drones (`DRONES_EN_ESCENA = false`).
- [ ] **C3** · Repo común `santuarios-canon` (borrador en `/mnt/project-files/santuarios-canon/`): Berón lo crea.

## D. Santuario 2

- [x] **D1** · El vuelo libre con joystick atraviesa al kraken. Hecho: volando, su cuerpo (las bolas que lo cubren) la
  aparta a su piel (`fueraDeBolas`, con prueba). Hecho (T124): nadando sin volar, también (`frameFree`).
- [x] **D2** · La luz azul de la nave tiñe al kraken de verde. Hecho: la niebla del agua de la nave ya no tiñe sus
  materiales (el velo del agua sigue). Visto en vivo (T129): gris azulado con sus corazones rojos ([captura](screenshots/t129-kraken-color.jpg)).
- [x] **D3** · Nadando, la figura va casi vertical (pose de `personFigure`). Hecho en el fondo: la pose sí es horizontal
  (comprobado), pero saltaba entre crol y flotar de pie y se suavizaba lento; ahora con histéresis y k 16. Visto en vivo (T129): nadando, 1,5–1,7 m a lo largo y 0,4–0,6 m de alto, sin saltar a flotar.
- [x] **D4** · Rótulos de las salas de la planta demasiado cerca de los ojos en 1.ª persona. Hecho: los de las máquinas,
  a 3,4 m como poco (por encima de la cabeza).
- [x] **D5** · Ver en vivo: cartel de la planta de lejos, criadero del cangrejo en el Mapa, kraken sólido, vuelos a escala.
  Hecho (T129): el cartel no se leía de lejos (~2 px a 2,4 km): ahora crece con la distancia (`cartelLegible`) y se lee
  desde el otro lado ([captura](screenshots/t129-cartel-planta-lejos.jpg)); el criadero está en el Mapa; el kraken, sólido
  (nadando contra él se queda a ~1 m de su piel); un «Ir» volando de punta a punta (5,4 km), ~40 s.
- [x] **D6** · Recorrido PX Mapa → planta → compuerta en `tools/experiencia`.
  Hecho (T129): PX-53 `s2-planta` (Mapa → Central → Física atómica → fuera → delante de la compuerta, mirándola —antes
  llegaba de espaldas— → su tarjeta → la esclusa → «Volver»), corrido en verde; capturas `screenshots/px53-*-movil.png`.
- [ ] **D7** · Irosene y Lizmibet: ¿planta o Cuartel? (Berón).
- [x] **D8** · Las esferas del 2, quietas hasta que el andar las siga.
  Propuesta (T129; no se hizo: toca el andar, los pisos, los maestros, el Mapa y el teletransporte del 2 a la vez). Clave:
  todo el sistema solar gira como **un solo cuerpo** (`MOVIMIENTO`, `giroEn(t)`: un ángulo `a` alrededor de la vertical del
  Sol), así que en un **marco que gira con él** todo está quieto. Pasos: (1) `domain/marco-giro.ts` (TDD): `aMarco(p, a)` /
  `deMarco(p, a)` (girar alrededor de `ESFERA.centre`), `aBordo(pMarco)` (dentro de la burbuja de una esfera en su sitio
  inicial) y el arrastre del rumbo (`yaw ± a`). (2) Escena: un grupo `sistema` con lo que va en las esferas (las esferas de
  `CentroGalactico`, `buildPisosEsfera`, las losas y muebles de `s1Hall` de los pisos, los maestros y sus rutas en ellos),
  girado `a` cada fotograma; hoy `s1Hall` va fusionado con lo demás (`merge: true`): hay que separar lo de los pisos.
  (3) Andar: a bordo, `body` vive en coordenadas del marco (las de siempre: las cajas estáticas de `walk.ts` y `vuelo-libre`
  valen tal cual); al pintar, la cámara y su figura se pasan al mundo con `deMarco`; al salir de la burbuja se pasa al
  mundo (y al entrar, al marco); fuera, las cajas de los pisos no cuentan (hoy serían «fantasmas» en el agua). (4) Lo que
  mira a la nave fija desde a bordo (el kraken, las compuertas, la Ecovisión, las luces) recibe `deMarco(body)`; el Mapa,
  «Ir» y el teletransporte siguen en el marco (sus puntos no cambian). (5) `vueltaHoras` > 0 (p. ej. 6) y pruebas: un piso
  lleva a quien está en él (su sitio en el marco no cambia mientras el mundo gira), entrar/salir de la burbuja no salta, y
  `centro-galactico.test.ts` sigue. Riesgo: medio-alto (archivo de 3 600 líneas); mejor como tarea propia.
  Hecho (T131): giran, una vuelta en 6 h; se anda en el marco a bordo y en la nave en el agua (`domain/marco-giro.ts`),
  [santuario2.md](design/santuario2.md) «Las esferas giran». Queda: la ronda del kraken, el camino del cangrejo y el
  criadero, planeados con las esferas quietas (replanearlos por los huecos entre órbitas).
- [x] **D10** · Luz desde los ojos (conos como los focos del submarino, misma intensidad) con rangos de intensidad y
  alcance; hechizo de visión por eco (ecolocalización: el fondo y los animales como contornos que se encienden). El calor no
  sirve (el agua absorbe el infrarrojo). Berón 2026-12-15 00:19. Hecho: la Luz sale de sus ojos con los focos del
  Limiting Factor por defecto y sus ranges (Intensidad ×0,25–2,5, Alcance 10–120 m); «Ecovisión» nueva (santuario 2):
  pulsos que encienden el fondo en puntos (curvas de nivel) y los animales en ámbar; [grimorio.md](design/grimorio.md).
  Queda: el guardián (Ichthyotitan) y el emblema no dan eco; en la nave, la Ecovisión solo enseña los seres.
  Hecho: el guardián y el emblema, en H6; la nave (T129): su pared, sus burbujas y esferas y lo construido dan eco como el
  fondo (`ecosDeFormas`, rayos en todas las direcciones; [captura](screenshots/t129-ecovision-nave.jpg)).
- [x] **D9** · El cangrejo adulto del fondo, sin conductas. Hecho (T128): ara, come con las gnatobases, se entierra,
  descansa, sale, nada boca arriba y se endereza con el telson (`domain/limulo-fondo.ts`, con fuentes).

## E. Santuario 3

- [x] **E1** · Bajo el reino la esquina dice el área de la que salió. Hecho: pasado el umbral dice «Bajo el reino, sobre el mar de nubes» / «Sobre la isla, bajo la capa de nubes».
- [x] **E2** · Las entrenadoras de la isla no se desalojan con el «Despegue». Resuelto sin cambio (nuestro): viven en la isla, a 40 km bajo el reino; la regla de los 300 m solo toca el reino.
- [x] **E3** · Arcos entre colmillos del dragón poco visibles. Hecho: más a menudo (cada ~1,2 s), más saltos y más largos, y
  el doble de gruesos (≥3 px). Falta verlo en vivo (T129 no lo logró: los ganchos de prueba no acercan la cámara a la boca
  del dragón en vuelo; hace falta un mirador del dragón, como `mirador(id)` de las esferas).
- [x] **E4** · `domain/caida-libre.ts` sin uso: se queda, lo reutilizan `domain/recepcion.ts` y `lanzamiento-alto.ts`.
- [ ] **E5** · Verificar PX-49 y PX-51.

## F. Santuario 6 y la fábrica

- [ ] **F1** · El 6 manda metal de asteroide a la fábrica como orden propia.
- [x] **F2** · La ventana de envíos del 6 dice «en la fábrica». Hecho: cada pedido al Santuario dice «en la fábrica» o
  «en camino» (`etapaEnvio`, con prueba).
- [ ] **F3** · Recuperar desde el 3 la lista de piezas de un pedido.
- [ ] **F4** · PX-47: el atraque manual toca el botón naranja.

## G. Todos

- [ ] **G1** · Al fusionar, regenerar `docs/qa/revision-en-vivo.md` (`REVISION_ESCRIBIR=1 npx vitest run src/modules/qa-vivo`).

---

# Pendientes: lo que el interruptor «solo real» apaga

Decisión de Berón (2026-11-16): «empezamos de cero con naves y procesos reales». Con la corrección de las
19:54, la regla vale **solo para los interiores y los vehículos**: naves, estación, compartimentos y vida a
bordo. El juego de los asteroides **sigue igual**: duelos de mente, ira, ataques y persecución, viajes por
sí mismos, niveles de subyugación, nano_net. Las importaciones y los demás sistemas que no son interiores
también siguen.

El interruptor es `REAL_ONLY` en [`src/core/realism.ts`](../src/core/realism.ts) (encendido por defecto).
Con `?ficcion` en la URL se apaga y vuelve la nave de anillos tal como estaba: sirve para desarrollar y para
los recorridos marcados como ficción. **No se ha borrado código.** El dominio no lee el interruptor, así que
todos sus tests se siguen ejecutando.

Cada entrada dice qué era, dónde está el código y cómo podría volver. Las fases son las de
[naves-reales.md §3](design/naves-reales.md#3-plan-de-reconstrucción-desde-cero); las áreas del santuario,
las de [santuario-espacial.md](design/santuario-espacial.md).

## Lo que está apagado

| Qué | Qué era | Código | Cómo podría volver |
| --- | --- | --- | --- |
| **Anillos de gravedad, radio y ascensor** | Dos anillos de 56 m que giran en sentidos contrarios a 4 rpm (1 g en el suelo), con un radio y un ascensor desde el eje. Ningún vehículo real ni en desarrollo tiene gravedad artificial | `src/modules/gravity/domain/spin-gravity.ts`, `gravity/data/ring.ts`, `src/interior.ts`, `src/adapters/three/interior/zones.ts`, `spoke.ts`, `src/adapters/three/mothership-model.ts`, `habitat/data/ring-module.ts`, `mothership/data/mothership.ts` (`NODRIZA`) | **Licencia** en la fase 3 (`centrifuga`: centrífuga corta como la de Nautilus-X para la ISS) y en la fase 4 (`anillos`: anillo pequeño con la hoja de ruta de Vast, 3,5 rpm en 2035). El anillo de 56 m y 877 t sería **ficción de escala**. `MothershipSpec.ring` ya es opcional: un anillo vuelve como pieza que se añade a la Starship |
| **Cubierta de cultivo** | 18 × 18 m con once bancales de 15 m² de suelo artificial y cuatro higueras, a 1 g | `src/adapters/three/interior/farm-deck.ts`, `plant-model.ts`, `garden/` (bancales y árboles), `life-support/data/machines.ts` (bastidores, molino, soja, biorreactor) | Fase 2 (`vida-real`): cultivo **real** en microgravedad con Veggie y APH (0,13–0,2 m² cada una, [estacion.md](design/estacion.md)). La cubierta grande vuelve con la gravedad de la fase 4 |
| **Animales sin vuelo y sus familias** | Gatas (Luna, Nube), gallinas (Clara, Yema, Pinta), perros (Coco, Pepa), la gallina clueca que adopta | `pets/`, `poultry/`, `family/`, `adapters/three/interior/cat-model.ts`, `dog-model.ts`, `hen-model.ts`, `kitchen/data/stores.ts` (piensos) | Ninguno ha vivido en microgravedad de larga duración (las gallinas no comen ni beben sin gravedad). Vuelven con la gravedad (fase 4) como **ficción** o como **licencia** si hay datos de un anillo; antes, ninguno |
| **Acuario y áreas del santuario** | El acuario del anillo con medakas y caracoles, sus lecciones y amistades; las áreas y biomas del santuario | `sanctuary/` (dominio, datos, `aquarium-ops.ts`), `adapters/three/interior/aquarium-model.ts`, `src/ui/aquarium-text.ts` | La medaka **ha volado** (Aquatic Habitat de Kibo): el acuario puede volver como **real** en la fase 2 (`vida-real`), en microgravedad y en su caja cerrada. Las demás áreas, en la fase 5 (`santuario-acuario`, `santuario-rio`, `santuario-biomas`), cada una con su etiqueta |
| **Cocina con productos frescos** | Recetas de Cold Sanctuary con huevos, fresas, higos y tubérculos del huerto | `kitchen/data/recipes.ts`, `kitchen/data/stores.ts` | Ahora se cocina como en la ISS: rehidratar y calentar (`kitchen/data/iss-food.ts`). Las recetas frescas vuelven con el huerto real (Veggie da lechuga y mizuna) en la fase 2 |
| **Módulos de autosuficiencia de comida** | Granjas, carne cultivada (biorreactor), gallinero y procesado que llenaban la despensa a bordo | `cultured-meat/`, `station/data/bio.ts` (`BIO_BLUEPRINTS`), `life-support/data/machines.ts`, `poultry/` | Hoy la despensa es la comida envasada del soporte vital y la llenan cargueros reales (Dragon, Cygnus; [soporte-vital.md](design/soporte-vital.md), «Despensa»). Vuelven uno a uno cuando sean reales o licencia con datos: Veggie y APH primero (verdura fresca, no una dieta); la carne cultivada en órbita no ha pasado de experimentos |
| **Interior de la nodriza de anillos** | Espina con esclusa, almacén y taller; puente; anillo con el módulo habitable | `src/interior.ts`, `src/adapters/three/interior/zones.ts`, `gravity/data/spine.ts` | Sustituido por las tres cubiertas de la Starship (`mothership/data/starship-interior.ts`, `src/starship-interior.ts`, «distribución nuestra», [nodriza-starship.md](design/nodriza-starship.md)). La espina no vuelve: era parte de la nave inventada |
| **Áreas con gravedad o agua y el joystick que la mueve** | Caminar con un joystick (y WASD) en el LM, el puente, el anillo y por el asteroide (Berón, 2026-11-17 18:54: no hay áreas con gravedad; todo es ingravidez) | `AREA_MOTION` y `moveJoystick` en `src/core/realism.ts`; el mando en `src/adapters/input/walker.ts` | Un área real con gravedad o agua pone su valor en `AREA_MOTION` («gravedad» o «agua»); su `Walker` vuelve a tener el mando que la mueve |
| **Propulsión eléctrica nuclear de la nodriza** | 18 propulsores Hall X3 con un reactor de 2 MWe; propulsores intercambiables en la bahía; repostar xenón | `mothership/domain/propulsion.ts`, `mothership/data/thrusters.ts`, `application/drive-refit.ts` | Sustituida por los 3 Raptor de vacío con metano y oxígeno (saltos con inercia, repostar oxígeno y metano, metano por Sabatier). Sigue disponible con `?ficcion`. Vuelve como **licencia** si se elige la pila eléctrica (opción B de naves-reales.md) o como una etapa eléctrica que se acopla a la Starship |

## La estación (rama estacion-real)

La estación es ahora el segmento estadounidense de la ISS ([estacion-real.md](design/estacion-real.md)).
Lo que no es real queda en el código, sin cablear salvo con `?ficcion`:

| Qué | Qué era | Código | Cómo podría volver |
| --- | --- | --- | --- |
| **Hangar sin presión** | Caja de 20 × 14 × 20 m con estantes, cunas y el brazo que metía el módulo | `station/data/interior.ts` (`OLD_HANGAR_HALF`, `hangarPressureCase`), `adapters/three/interior/station-rooms.ts` (estantes y cáscara de la esclusa, si vuelve un volumen `hangar`) | Lo sustituyen la Bishop, la JEM-EF y el CBM de Unity. Un hangar vuelve como **licencia** si un módulo inflable de carga (tipo B330) se usa como bodega |
| **Dique seco** | Celosía de 128 × 128 × 143 m con brazos para la nodriza de anillos | `station/data/dry-dock.ts`, `src/dry-dock.ts`, `adapters/three/dry-dock-model.ts` | La Starship atraca en el IDA de proa de Harmony, como el transbordador. El dique vuelve con `?ficcion` |
| **Ampliación del hangar** | 10 m más de hangar sin puerto | `station/data/outfit.ts` (`MOD_HANGAR`) | Con el hangar |
| **Módulos de la nave de anillos** | Segundo módulo de fabricación, módulo de la planta, módulo agrícola de 16,9 m | `station/data/outfit.ts` (`MOD_FAB2`, `MOD_PLANT`, `MOD_FARM`, `BACKLOG_BLUEPRINT_IDS`) | Los módulos tipo Haven-2 y Axiom Hab-1 (en desarrollo) ocupan su sitio. El agrícola vuelve con el cultivo real de la fase 2 |
| **Campos de cultivo y laboratorio bio** | Bancales de 60 m² en el módulo agrícola, biorreactores | `EQ_CROPS`, `BIO_BLUEPRINTS` | Fase 2 (`vida-real`): Veggie y APH |
| **Recoger un satélite suelto con el brazo** | — | `CargoAirlock.retrieve` | Ya está, como **licencia** dicha en la tarjeta: en la ISS nunca se ha hecho |
| **Fabricar piezas de vehículo** | Planos de motores, RCS, tanques, cabinas, alas, baterías, escudos, propulsores eléctricos y cuerpos del catálogo, hechos con la roca y kits | `station/data/blueprints.ts` (`importOnly`, `IMPORT_ONLY_PART_IDS`), filtrados en `offeredBlueprints` | En la realidad no se fabrican en el espacio: se importan ([componentes.md §7](design/componentes.md#7-componentes-por-nivel-e-importación-2026-11-17)). Volverían como **licencia** con una fábrica orbital de verdad; queda la pieza pequeña impresa |
| **`HANGAR_SIZE` en el catálogo** | El montaje del catálogo de naves pregunta si un vehículo cabe en el hangar | `station/data/hangar-craft.ts` | Debería preguntar si cabe en el CBM o si el brazo lo mueve |

## Lo que **no** está apagado (corrección de las 19:54)

- El duelo de mente de los asteroides y sus tres fases.
- La ira, los ataques, la persecución y el modo de supervivencia de la estación.
- Los asteroides que viajan solos, los niveles de subyugación y el nivel 4.
- La nano_net.
- Las importaciones (Santuario, remolcador, lanzador de masas) y lo demás que no es un interior.
- La refinería, la fundición y la planta de propelente de la estación: están en Columbus como **licencia**
  (no existen en órbita), porque el juego de los asteroides las necesita.

## Recorridos apagados

Juegan la nave de anillos; se omiten salvo con `EXPERIENCIA_FICCION=1`, que los juega con `?ficcion`
(nota en [qa/registro.md](qa/registro.md)):

- PX-01: cocina, huerto y gallinero.
- PX-02: anillo y espina.
- PX-13: acuario.
- PX-14: viaje del anillo a la estación.
- PX-16: la nodriza al dique, desde el anillo.
- PX-23: yoga en el anillo.
- PX-25: foco del reto (abre los retos del anillo, el huerto y el acuario).
- PX-27: catálogo de especies jugado en el anillo (en la Starship lo juega PX-28).
- PX-20: animaciones de las tareas del anillo.

El recorrido real que los sustituye en la nave es **PX-28** (`starship`), en
[nodriza-starship.md](design/nodriza-starship.md).

## Santuario 3 (aéreo, de Cold Sanctuary): propuesta

La iniciación de Doménica en el santuario aéreo de Cold Sanctuary y la pantalla de inicio con el mapa de niveles están
propuestas en [santuario3-iniciacion.md](design/santuario3-iniciacion.md), con las preguntas para Berón. Si se trae, lo
ficticio de allí queda apagado tras `REAL_ONLY`: alfombras voladoras, edificios-árbol con tronco de agua, submarino de
obra por los troncos, máquina de virtualización, dragón de drones, figuras aterradoras y la plataforma en alto (regla de
altura).

## Lo que falta en la nave real (siguiente trabajo)

- **Soporte vital real** (rama `eclss-real`): sus bastidores ya están en las paredes de las cubiertas; falta
  que sus averías y su balance diario manden en la Starship como en la estación.
- **La cubierta de vuelo** sigue siendo el puente de consolas que se recorre andando (rama `puente-real`).
- **La esclusa** de la cubierta 3: los paseos salen de ella con la Starship atracada en la estación (motores y energía auxiliar); falta salir con la nave lejos de la estación.
- ~~**El viaje real de «Ir» dentro de la Starship**~~: hecho en la rama `trayectos-reales` (cubiertas, escotillas que se abren, puente, vuelo y túnel de proa; [viajes.md](design/viajes.md#trayectos-por-dentro-escotillas-que-se-abren)). Queda: la hoja de la escotilla delantera del LM al salir a la superficie (EVA).
- ~~**El módulo lunar Apolo** como módulo de aterrizaje~~: hecho en la rama `catalogo-montaje`, con Juventas como sonda y el montaje real del catálogo ([modulo-lunar-juventas.md](design/modulo-lunar-juventas.md)). Queda de esa rama:
  - ~~la vista de pilotaje sentada sigue siendo la cápsula genérica~~: hecha la cabina del LM de pie en la rama `cabina-lm` ([cabina-lm.md](design/cabina-lm.md));
  - un LM montado en el catálogo solo se suelta; no sustituye al módulo de la jugadora;
  - la masa del O₂ de ascenso del LM (2 × 2,4 lb) sale de un escaneo ilegible;
  - la Explorer (`explorerDesign`) queda en el código para los tests de vuelo y la bahía, sin usarse como módulo.
- **Equipos de la tripulación** (rama `nodriza-equipos`, [equipos.md](design/equipos.md)): hechas la T2, la CEVIS y el ARED
  con su animación, el AQH con una colonia en cada vehículo y su traslado, el refugio de agua, el WHC con
  «Asearse» como reto y el CHeCS en la Starship y en la estación. Queda: la Enfermería del anillo
  ([interiores.md](design/interiores.md)) sigue solo en la nodriza de ficción.
- **El dique seco** dibuja la nodriza de anillos con `?ficcion`. Con la Starship su cuna es la misma celosía,
  sin medidas propias todavía.

## La fábrica del reino (T123, D160, 2026-12-14)

- Que el 6 pueda mandar metal de asteroide (hierro-níquel, cromita) a la fábrica como orden propia; hoy solo se cuenta
  como su materia prima ([recepcion-s6.md](design/recepcion-s6.md) §La fábrica).
- La lista de piezas de un pedido de `ComponentImports` sigue sin recuperarse desde el 3 (solo su nombre y su encargo).
- El 6 no dice aún en su ventana de envíos que un pedido está «en la fábrica del reino» (el 3 sí, en sus máquinas).

## K. Sueltos de los relevos archivados (2026-12-15, sin decidir orden)

Pendientes que solo estaban en relevos ya terminados (ahora en [relevos-archivo.md](relevos-archivo.md)); entre paréntesis, la tarea de origen.

- [ ] El giro del sistema solar del 2 vuelve a 0 al cargar: `centro.t` no se guarda (T131).
- [ ] Volar, la talla y la forma no se guardan en la partida (T54).
- [ ] Con forma de insecto, el paso y los choques siguen siendo los del cuerpo humano; las alas atraviesan paredes (T54, T79).
- [ ] Las formas de las entrenadoras no se inclinan y cuestan ~100 llamadas cada una (solo 5 a menos de 70 m) (T85).
- [ ] En el pulpo y las medusas, la cabeza humana sustituye la cabeza o la campana y se lee rara (T85).
- [ ] Clase de elementales (`s3-clase.ts`): las personas van en su figura de siempre y vuelven volando a su velocidad (T53, T85).
- [ ] Doménica flota 8 cm de pie fuera de la iniciación (T13).
- [ ] La mesa de campo del 3 sigue con los métodos de los insectos, no los de Galápagos; el clima usa valores redondeados (T81).
- [ ] Los maestros del 2 duermen a talla gigante (~57 m) en los rellanos: comprobar que caben (T72, T75).
- [ ] Las figuras suben el tronco en horizontal y los animales salen por su techo atravesándolo (T28, T41).
- [ ] El tiempo no cambia (sin días cubiertos ni ventisca) y dentro de una nube no hay niebla (T29).
- [ ] Probar la profundidad en el iPhone de Berón (`?prueba`, `?profundidad=log`) (T17, T32).
- [ ] Los brazos de luz miran hacia `walk.facing`, no a la criatura; las entrenadoras no usan Volar (T48).
- [ ] Los hechizos no ayudan en el reto de su puesto y un elemental no toca nada (T21, T31).
- [x] Poder retar a toda la fauna, en todos los santuarios (Berón 2027-01-02; reglas.md §6.7).
- [ ] Guardar el vínculo con la fauna al salir: hoy dura mientras no se salga del escenario.
- [ ] En el duelo del hielo, el aviso del ataque tapa el cuerpo de Doménica (T34).
- [ ] `tools/rendimiento-nave.mjs` entra por el 3 (`data-pick="aereo"`), que ya no construye la nave: debe entrar por el 2; el agua (T60) y el giro (T131) están sin medir.
- [ ] `src/escena-suelta.ts` y `src/santuario-sol.ts` no ponen `window.__codeshipFrame` (sin llamadas ni triángulos en sus recorridos).
- [ ] `tools/fusionar-docs.py` no reconoce las filas `| Tnn |` de los planes desde el 14 ni resuelve `pendientes.md` ([agentes.md](agentes.md)).

## La sabana recreada (escenario `lengai`, 2026-12-17)

- [x] Ronda 1–2 de la receta: sitio (kopjes de Gol + Ol Doinyo Lengai), suelo, secciones, sol, barrera, una familia por especie en su hogar ([sabana-lengai.md](design/sabana-lengai.md)).
- [x] Padres fuera (cerca o nómadas) y crías = camada media real redondeada (Berón 2026-12-17 21:06; el polo, en su PR #272).
- [x] El dragón guardián (Berón 2026-12-18, su imagen): cabeza de elefante y búfalo, corteza, alas ámbar; baila fuera de la tormenta de polvo ([sabana-lengai.md](design/sabana-lengai.md#el-dragón-guardián-2026-12-18)).
- [ ] Dragón guardián, fase 2 (si Berón lo pide): su emblema a su lado, personalidad propia de juego, verlo más cerca.
- [ ] Manadas (cuando Berón lo pida; ahora una familia por especie).
- [ ] Especies de los kopjes y la llanura sin morfología aún: damán, klipspringer, avestruz, facóquero, buitres.
- [ ] Decidir con Berón si la sabana recreada sustituye a la del Serengeti (`sabana`, con misiones y deinoterio).

## La Casa Santuario (escenario `ring`, 2026-12-17/18)

- [x] Fusionar con el ring: ring en el sótano, restaurante con ventanales en la P1 (2026-12-18).
- [x] Suites con puerta a su propio interior, iguales de momento (2026-12-18).
- [ ] Suites decoradas según su residente (cuando Berón lo pida).
- [ ] Seguir revisando cada planta contra las fotos (2026-12-18: cama de hospital y altar de yoga rehechos).
- [ ] Perros y gatos con morfología y conductas completas; que no crucen muebles.
- [ ] Cabina del ascensor visible durante el viaje; misiones por planta; papeles del macrocosmos (su hilo).

## El polo del dragón de hielo (escenario `polo-dragon`, 2026-12-18)

- [x] Copia del polo con edificios-árbol en claros del estrecho, pisos como compartimentos de cristal con puerta por estación de alfombra, alfombras entre pisos, dragón de hielo guardián fuera de la ventisca ([polo.md](design/polo.md#el-polo-del-dragón-de-hielo-2026-12-18-0405)).
- [x] Dragón como la foto: fleco de carámbanos que cuelga siempre hacia abajo (alas, barbilla, cuello, pecho) y descanso sentado en su témpano con el cuello erguido y las alas alzadas (2026-12-18).
- [ ] Registrar el dragón de hielo en `fauna/application/guardias.ts` (censo y emblema que juegue con él).
- [ ] Decidir con Berón si los pisos de cristal pasan también al santuario 1 y al 3 (código ya compartido en `compartimentos/domain/pisos-cristal.ts`).

## Personajes realistas en Blender: Kushal, Nevaeh y Doménica (rehechos el 2026-12-26)

Publicados en `integracion`: la ropa, el pelo y el calzado de los tres, hechos de nuevo desde su lámina. Cómo están hechos:
[catalogo-personajes.md](design/catalogo-personajes.md), «Rehechos desde su lámina»; cómo construir y comparar:
[`tools/blender/revision/`](../tools/blender/revision/README.md). Láminas: fuera del repo, en
`Documents/Cold Sanctuary/hojas-personajes/ref/` del PC de Berón.

Lo que todavía se aparta de la lámina, por lo que más se nota:

- [x] Segunda ronda: caras de Kushal y Nevaeh más cerca del dibujo, sonrisa de Nevaeh y su fajín de una sola tela en la cadera; brazos, cuello y emblema de Kushal; capas, colgantes y hombro izquierdo abierto de Doménica.
- [x] Tercera ronda: sonrisa abierta de Nevaeh; cuello, pantalón, bufanda y cadena de la espalda de Kushal; la falda de Doménica, abierta sobre el muslo izquierdo.
- [x] Cuarta ronda (Berón, 2026-12-26): proporciones de la lámina en los tres, brazos normales de Kushal, perfiles según el dibujo y ojos grandes de Nevaeh.
- [x] Quinta ronda: ojos, barbilla y raya al medio de Nevaeh; labios, ojos y flequillo de Doménica; barbilla, labios y párpados de Kushal.
- [x] Sexta ronda (Berón, 2026-12-26): párpado alto marcado y bajo liso en Kushal y Nevaeh, mirada baja de Kushal, más frente e iris más pequeño de Nevaeh.
- [x] Séptima ronda: el moño de Nevaeh, más suelto, y las botas de Doménica, con más vueltas de cuero.
- [x] Octava ronda (Berón, 2026-12-26): la base del cuello de los tres; ojos grandes entornados y barbilla ovalada de Kushal; contorno, barbilla y frente de Nevaeh; cara de Doménica según su hoja nueva de frente.
- [x] Novena ronda: labios de Kushal; ojos, cejas y labios de Doménica.
- [x] Décima ronda (Berón, 2026-12-26): grosor de los tres cuerpos, trenzas de delante de Nevaeh, iris y ancho de cara de Kushal.
- [x] Undécima ronda (Berón, 2026-12-26): caderas, cintura, glúteos, pecho y fajín de Nevaeh; volumen del pelo y trenza de delante; barbilla, párpado alto y pestañas de abajo; ojos, cejas y gafas de Kushal.
- [x] Duodécima ronda (2026-12-26): pecho de Nevaeh de perfil (la blusa cae desde lo más saliente) y pantalón más ancho en el muslo.
- [x] Decimotercera ronda (Berón, 2026-12-26): cuello de Nevaeh más corto, pecho junto y pantalón ceñido hasta el bombacho.
- [x] Decimocuarta ronda (Berón, 2026-12-26): glúteos de Nevaeh también con uniforme (`gluteo` en `TALLE`) y pantalón propio ceñido a la figura.
- [x] Decimoquinta ronda (Berón, 2026-12-27): fuera `gluteo`; cualquier uniforme toma la figura medida de quien lo viste (`figura.py`, `FIGURAS`); glúteos y cadera de Nevaeh un poco mayores.
- [x] Decimosexta ronda (Berón, 2026-12-27): cualquier uniforme se pega al cuerpo de cualquiera de los 34 personajes con modelo (`figuras.json`, con brazos); cabeza, máscara y astas se quedan; los tres de lámina, más gruesos (`grosor`).
- [x] Uniformes sobre las formas liberadas (Berón, 2026-12-27): patrón de bestia sin archivos nuevos (`uniforme-bestia.ts`), probado con los dos Wendigos del Polo en el catálogo de guardianes.
- [ ] **Uniformes en las otras liberadas**: la Wendigo del Polo y los dos de la Sabana ya son bestias sobre los huesos del Wendigo (2026-12-27) y visten con su `patron`; falta mirar cada uniforme sobre los de la Sabana (él es más grueso; solo se probó «guardias»).
- [ ] **Afinar el ajuste sobre la bestia**: un solo grosor por tramo (no sigue el estrechamiento del tronco) y sin gorros, guantes ni botas; los uniformes aún no se ponen en las escenas (solo en el catálogo).
- [ ] **Gohageneis no puede vestir uniformes**: su modelo (hecho a mano) no lleva material «piel» y con uniforme sale la figura esculpida. Ya pasaba antes de la ronda 16.
- [ ] **La cola y el espinazo de los Wendigos se esconden con uniforme**: van dentro de su malla «traje». Para que se queden, tendrían que ser una parte propia (p. ej. «cola») que `vestirModelo` deje visible.
- No se corrige, y por qué: la pose, la cabeza ladeada de Nevaeh y la agachada de Kushal (el esqueleto y la pose neutra son los mismos para todos).
- [ ] **Doménica** pesa 7,0 MB (Kushal 4,5; Nevaeh 4,0): lo que más ocupa es la melena y la falda.
