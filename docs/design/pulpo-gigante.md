# El pulpo gigante del santuario 1

Pedido de Berón (2026-11-29): «el pulpo… nace y comienza a retirar sus tentáculos hasta cubrir el área del globo, eso es
incorrecto… siendo un recién nacido ya debería llegar a ocupar el porcentaje de área… una vez nacido, debería salir por
debajo… este pulpo será un miembro del santuario y tendrá su ciclo de vida de pulpo pero tendrá inteligencia humana…
se le enseñará como a un bebé humano, a hablar, a dibujar, y se le dará un entrenamiento especial… cuando aprenda todo
pasará a tener su propia jornada… no nacerán más pulpos gigantes hasta dentro de una hora».

## En el globo (`domain/pulpo.ts`; dibujo en `adapters/three/s1-pulpo-huevo.ts`)

Rehecho de cero el 2026-12-07 (T12, pedido de las 12:41: «se deforma mucho… cuando realiza el volteo vertical sobresale
del huevo… los tentáculos empiezan a crecer y abrirse mientras el resto del cuerpo se encoge, ¿es así en la vida real?…
queda una caja sólida invisible tras nacer… se veía muy diferente el pulpo que bajaba por la boquilla al pulpo ya nacido»).
Investigación con fuentes: [research/pulpo-desarrollo.md](../research/pulpo-desarrollo.md).

![El nacimiento, fotograma a fotograma, y el pulpo en el mar a los 0, 35, 60 y 300 días](../screenshots/pulpo-nacimiento-t12.jpg)

- **Un solo modelo** de principio a fin: el pulpo de la librería de morfología (`fauna/data/morfologia/pulpo.ts`,
  [morfologia.md](morfologia.md)) con las proporciones reales de su edad (`proporciones(dias)`); el mismo esqueleto en el
  huevo, al nacer, en la boquilla y en el mar.
- **Real:** el huevo cuelga con el pedúnculo arriba (como en las ristras del techo de la guarida). El blastodisco empieza
  abajo (micrópilo); en el estadio VII rodea el vitelo y pasa arriba (**primera inversión**); el embrión crece allí con los
  brazos hacia el vitelo, que gasta (1:1 en el XIV… 1:6 en el XIX); en el XIX **se enrosca, se da la vuelta y se estira**
  (**segunda inversión**), el manto hacia abajo; nace por abajo, **el manto primero** (glándula de eclosión). El mes del
  huevo dura los minutos del ajuste.
- **Siempre cabe en el huevo**: cada fotograma se coloca dentro del corion a partir de sus propios bloques (sin encogerlo);
  la prueba `s1-pulpo-huevo.test.ts` comprueba cada bloque y el vitelo dentro, también al darse la vuelta.
- **Nada encoge**: nace con los brazos cortos (un tercio del manto, 3 ventosas), que crecen después, en el mar; el manto
  crece un 20 % hasta adulto (ficción) y los brazos hasta tres veces el manto (real). Con los brazos crecidos, de joven
  (hacia los 80 días), abarca **dos tercios del globo** (el 66 % de Berón, 2026-11-28), no de recién nacido.
- **Ficción:** el tamaño (el recién nacido, 0,4 del globo; el huevo, medio globo) y el huevo algo más ancho que el real.
  Desde T27 el globo es el doble de ancho (560 m) y el pulpo y su huevo crecen con él; en las formas de pulpo y medusa
  el «vientre» es el manto o la campana (`GLOBE.across`).
- **Sale por abajo**: baja a chorro, el manto delante y los brazos detrás, hasta la boquilla y por ella al mar (le sobra
  sitio: solo el pico es duro; desde T27 la boquilla es el nudo del globo, de 36 m, y él se estruja al pasar). Acaba con la boca bajo la boquilla (`NACE`),
  donde lo recoge el pulpo del mar en la misma postura y tamaño.
- **Sin caja invisible**: el huevo es sólido solo mientras está entero (`eggSolid`; `sanctuary-one.ts` lo añade a los
  sólidos cercanos); al nacer el corion vacío se desvanece y no queda nada con que chocar.
- **El globo queda vacío una hora real** y luego aparece otro huevo; el HUD del globo dice cuánto falta.

## Miembro del santuario (`domain/pulpo-miembro.ts`, `data/pulpo-lecciones.ts`, `adapters/three/s1-pulpo.ts`)

Lo común con la abeja gigante del santuario 3 (2026-12-07, [pupa-abeja.md](pupa-abeja.md)) está en
`fauna/domain/miembro-animal.ts` (edad, etapas, tamaño, vida, lecciones en orden, día de cría y jornada, turnos);
`pulpo-miembro.ts` conserva sus nombres y lo usa.

- **Su ciclo de vida de pulpo** (Octopus vulgaris, real; un día del santuario es un día suyo): bebé (dos meses, como
  la paralarva), joven, adulto hacia el año, mayor desde los 15 meses; vive 18 meses. Su forma es la de un pulpo real de
  su edad (brazos de un tercio del manto al nacer, algo más largos que el manto a los 60 días, tres veces de adulto).
  Se guarda en la partida con su número y lo aprendido.
- **Cómo se mueve** (`s1-pulpo.ts`, el mismo modelo que en el globo): nada a chorro, el manto por delante; al llegar
  flota con los brazos abiertos como un paraguas y las puntas vueltas hacia arriba (**nunca caídos**); duerme
  enroscado; en los troncos se agarra con los brazos abiertos. Pasa de una postura a otra mezclándolas, sin saltos.
- **Aprende como un bebé humano**, junto a él en el mar, en 12 lecciones (botón naranja «Enseñar al pulpo…» cuando no
  duerme), en orden:
  - **Hablar** (hitos de los niños, CDC): balbuceo por turnos, primeras palabras, dos palabras juntas, conversar.
  - **Dibujar** (Lowenfeld; Gesell): garabatos con su tinta, formas (círculo, cruz, cuadrado), dibujar una ballena.
  - **Entrenamiento especial**: camuflaje a voluntad (Hanlon y Messenger), abrir un frasco (Fiorito et al. 1990), cada
    brazo una tarea (dos tercios de sus neuronas están en los brazos), salir del agua y volver, tinta y chorro para
    avisar del peligro.
  Mientras aprende responde a su modo: sus colores mientras habla, su tinta mientras dibuja, un brazo trabajando.
- **Duerme en el globo** (T27, Berón 2026-12-08, D5: «el pulpo duerme en el globo y entra y sale de él»): de bebé y de
  mayor duerme enroscado en el vientre del globo, junto al huevo. **Entra y sale solo por la boquilla**
  (`rutaGlobo` en `pulpo-miembro.ts`): baja al mar bajo ella y sube por su eje, o al revés; al pasar se **estruja**
  (`s1-pulpo.ts`: real, un pulpo pasa por cualquier agujero más ancho que su pico). **Cuando sale, cae del cielo un
  huevo** que se queda en el globo: la anaconda ([santuario1.md](santuario1.md), lista del 2026-12-08).
- **Su jornada** cuando sabe todo (horas: supuesto): duerme en el globo; guardia por el mar entre los
  casquetes (moteado); da de comer a los depredadores del mar (orcas y focas); come y descansa; **revisa y repara los
  edificios-árbol**, fuera del agua, en sus troncos, uno tras otro; otra guardia.

## Fase 2 (pendiente)

Replantear sus tareas en el santuario: domesticar a los demás animales marinos (al ser uno de ellos), su propio
criadero marino, desviar el iceberg, ayudar en la construcción, y el resto que se proponga.
