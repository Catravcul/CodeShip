# El pulpo gigante (antes del santuario 1; ahora del 2)

> **T63 (2026-12-11, D66–D67): el pulpo deja el santuario 1** y se va al santuario 2 (más representativo del agua; lo
> monta T64 `maestros-s2`). En el 1 lo sustituye el **cerdo gigante** con sus gallinas: ver
> [cerdo-gigante.md](cerdo-gigante.md). El código del pulpo **no se borró**: queda desenganchado del 1 y listo para
> reutilizar (`domain/pulpo.ts`, `domain/pulpo-miembro.ts`, `data/pulpo-lecciones.ts`, `adapters/three/s1-pulpo.ts`,
> `s1-pulpo-huevo.ts`, la morfología `fauna/data/morfologia/pulpo.ts` con sus pruebas); el ajuste «Huevo de pulpo» y los
> campos `pulpoK`/`pulpos` de la partida siguen. `sanctuary-one.ts` y `s1-models.ts` ya no lo crean; el globo de agua es
> solo de la anaconda. Lo de abajo describe cómo era en el 1.

> **El kraken del 2 (D150, D164–D166; [emblemas-y-protectores.md](emblemas-y-protectores.md)) es otro pulpo gigante**,
> el protector del 2, sobre el mismo pulpo real (`fauna/data/morfologia/pulpo.ts`): desde T124 **sin boca** (sus catorce
> brazos, el doble de gruesos y 1,6 veces más largos, cubren la base de la cabeza), con sus **cerebros y corazones a la
> vista** (en cada brazo el cordón nervioso con un ganglio por ventosa; en el manto los tres corazones latiendo, ninguno
> en los brazos: real, Hochner 2012, Wells y Smith 1987, Wells 1979), su **músculo** marcado (hidrostato de fibras
> longitudinales, transversales y oblicuas: Kier y Stella 2007) y su **ronda por toda la nave** (D166). Desde el
> 2026-12-16 **se mueve como un pulpo real**: a chorro, el manto por delante y los brazos juntos detrás, a pulsos del manto;
> en las curvas cerradas gira el sifón; quieto, solo respira (antes, D171, nadaba de cara con los brazos delante):
> [emblemas-y-protectores.md](emblemas-y-protectores.md) «Cómo se mueve: como un cefalópodo».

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
- **Ficción:** el tamaño (el recién nacido mide 219,5 m, `RECIEN_NACIDO_M`: era 0,4 del globo de T27; el huevo, 274 m)
  y el huevo algo más ancho que el real. Desde T39 el pulpo ya no depende del globo: el globo se hace para el pulpo
  adulto (manto de ~161 m, `ML_ADULTO`; [santuario1.md](santuario1.md), lista del 2026-12-09). Desde T40 el globo es una
  esfera de 560 m y el huevo cuelga solo en su centro (`GLOBE.huevo`): **nunca a la vez que el pulpo ni que la
  anaconda** (D28; no caben juntos). Un huevo nuevo espera a que el globo quede libre (`advance(…, libre)`).
- **Sale por abajo**: baja a chorro, el manto delante y los brazos detrás, hacia el eje de la boquilla y por ella al mar
  (desde T39 la boquilla mide ~200 m, más que él: no se estruja). Acaba con la boca bajo la boquilla (`NACE`), donde lo
  recoge el pulpo del mar en la misma postura y tamaño, que sigue bajando por el eje hasta lo hondo antes de girar.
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
- **Duerme en el globo, y solo va a él para dormir** (T27, D5; T39, Berón 2026-12-09, D25 y D27): duerme en el eje
  (`GLOBE.duermeY`, 16 m sobre el centro de la esfera), **entero dentro**. Desde T40 (D28: «dormido real, enroscado»)
  duerme como uno real (`dormidoEnAgua`): pálido, quieto salvo las puntas, los brazos recogidos bajo el cuerpo y
  enroscados en espiral (Medeiros et al. 2021, iScience 24: 102223; Meisel et al. 2011, Vie et Milieu 61: 185), una bola
  de ~340 × 230 m; se enrosca sin barrer el agua (`enroscarse`: primero enrolla los brazos desde la punta, colgando en la
  boquilla, luego los recoge).
  **Entra y sale solo por el eje, de pie** (`rutaGlobo`, `hondo`, `inclinacion` en `pulpo-miembro.ts`): desde un punto
  hondo bajo la boquilla (2 mantos bajo el mar), donde gira sin que asome nada; sube a chorro con el manto arriba y baja
  hundiéndose con los brazos recogidos; nunca va cabeza abajo, así que los brazos nunca quedan por encima de su boca; en el
  globo siempre está enroscado. Antes (T27) entraba en diagonal y giraba a 30 m de hondo: sus brazos de ~480 m barrían el
  aire. **Espera bajo la boquilla** si la anaconda tiene la cabeza en el globo (`meta`): ella la saca al verlo llegar
  (D27); también si hay un huevo en el globo (T40: de uno en uno, `puedeEntrar` en `domain/anaconda.ts`). Desde T47 (D37) ella nada alrededor de los edificios-árbol (r 880 m) y viene al globo por el canal más ancho con el radio libre: tarda hasta ~5 min en llegar o en volver a su círculo; la regla de uno en uno no cambia ([santuario1.md](santuario1.md), lista del 2026-12-10). Ya no cae ningún huevo del cielo al salir: la anaconda estaba antes (D26). Pruebas: `pulpo-miembro.test.ts`,
  `data/globo.test.ts` (los tamaños reales) y `adapters/three/s1-pulpo.test.ts` (la figura en un día entero: ni un
  vértice fuera del agua).
- **Su jornada** cuando sabe todo (horas: supuesto): duerme en el globo; guardia por el mar entre los
  casquetes (moteado); da de comer a los depredadores del mar (orcas y focas); come y descansa; **revisa y repara los
  edificios-árbol**, fuera del agua, en sus troncos, uno tras otro; otra guardia.

## Fase 2 (pendiente)

Replantear sus tareas en el santuario: domesticar a los demás animales marinos (al ser uno de ellos), su propio
criadero marino, desviar el iceberg, ayudar en la construcción, y el resto que se proponga.
