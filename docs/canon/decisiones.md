# Decisiones de Berón sobre el canon

Respuestas de Berón a las [contradicciones](contradicciones.md). Mandan sobre los maestros donde estos callan o chocan
(jerarquía del [README](README.md): decisiones explícitas del autor primero).

## 2026-12-25 23:12 — combate, unidades y santuarios

> «Los combates cuerpo a cuerpo también involucran hechizos, es así como un humano puede enfrentarse a un dragón solo con
> acciones aparentemente físicas, está documentado que los hechizeros dependiendo de su nivel pueden modificar sus
> propios órganos, células y hasta átomos, de modo que sus capacidades físicas son extraordinarias, hay hechizeros que
> profundizan aquí y se vuelven físicamente muy poderosos, hay otros que se enfocan más en invocaciones y otras cosas y
> su combate entonces trata más de campos de protección, teletransporte, proyectiles, etc; las unidades involucran ambas
> cosas […] todavía no sabemos cuantos hay, los iniciales son los del elemento tierra, antes hablábamos de un solo
> santuario de tierra que era el hielo y se estableció el orden de tierra-agua-aire-fuego-nucleo, luego se agregó el
> espacio y el sol con números temporales, ese orden sigue aplicándose pero ahora puede haber más de un santuario por
> elemento, luego la historia de domenica propondrá su propio orden de que santuarios visita y cuando».

- **D-C1. El combate físico es hechicería.** El «combate físico sin armas» del maestro de la Sabana §09 y los hechizos
  del macrocosmos son lo mismo: el cuerpo a cuerpo usa hechizos. Según su nivel, un hechicero modifica sus propios
  órganos, células y hasta átomos, y por eso un humano puede plantar cara a un dragón con acciones que parecen solo
  físicas. Hay dos inclinaciones:
  - **Cuerpo** (hacia dentro): se transforma y se vuelve físicamente muy poderoso.
  - **Invocación** (hacia fuera): campos de protección, teletransporte, proyectiles, invocaciones.
- **D-C2. Las unidades involucran ambas cosas**: cada unidad combina las dos inclinaciones. Cómo se juntan con los cinco
  niveles y las profesiones del maestro: D-C2b (aprobada).
- **D-C6. Santuarios por elemento, en orden.** El orden de los elementos es Tierra → Agua → Aire → Fuego → Núcleo, y
  después Espacio y Sol (con números provisionales). Ese orden sigue, pero **puede haber más de un santuario por
  elemento**, y aún no se sabe cuántos habrá. Los primeros son los de Tierra. La historia de Doménica propondrá su
  propio orden de visita y cuándo.
- **D-C7. El hielo es Tierra.** Al principio, el único santuario de Tierra era el del hielo; Sabana, Amazonia y el
  glaciar son santuarios de Tierra, y el glaciar sigue en el 1.

## 2026-12-25 23:14 — recursos

> Al proponerle pasar a los cinco recursos del maestro de la Sabana: «Sí, nuestro sistema era más antiguo».

- **D-C3.** El macrocosmos usa biomasa, materia técnica, energía, alimentos y conocimiento (Sabana §07); el agua es
  un sistema secundario y el tope de población lo suben las Residencias (SAB-004). Aplicado en
  `src/modules/macrocosmos/` y [../design/macrocosmos.md](../design/macrocosmos.md) §3.
- Criterio que se desprende: donde el sistema del juego es más antiguo que el maestro, se propone adoptar el maestro.

## 2026-12-25 23:19 — unidades

> A la propuesta de que cada unidad tenga nivel, profesión y estilo de combate repartido entre cuerpo e invocación
> («un guerrero sería 80 % cuerpo y 20 % invocación»): «Sí».

- **D-C2b.** Cada unidad = **nivel** × **profesión** × **inclinación**:

| Rasgo | Qué decide | Valores |
|---|---|---|
| **Nivel** | Su rango, su potencia y su tope: quién es | 1 fauna en forma humana, 2 maestros, 3 emblemas, 4 guardián y barrera, 5 héroes |
| **Profesión** (maestro Sabana §09) | Su papel fuera del combate | constructor, agricultor, científico, ingeniero, guerrero, estratega, médico, explorador, piloto, especialista en simbiosis |
| **Inclinación** (D-C1) | Cómo combate | reparto entre cuerpo e invocación que suma 100 % (guerrero 80/20, científico 20/80…) |

  La profesión da el reparto de partida y el nivel su potencia; con la experiencia, héroes y maestros pueden inclinarse
  más hacia un lado. El gimnasio refuerza el cuerpo y la sala de yoga las invocaciones. Aplicado en
  `src/modules/macrocosmos/` (`PROFESIONES`, `COMBATE`, `inclinacion`, `ataque`, `inclinar`) y en
  [../design/macrocosmos.md](../design/macrocosmos.md) §4.

## 2026-12-26 01:37 — niveles por poder, la ley de los santuarios y el resto

> «Los niveles de ejército van por el poder, los primeros serían humanos normales que han llegado al santuario, el
> segundo humanos con la capacidad para enfrentarse al animal normal más poderoso que exista o haya existido; también
> los animales que han aprendido la transformación […] serían las de nivel 2; los personajes que tienen el poder para
> enfrentarse al animal más poderoso del mundo por mil serían nivel 3, aquellos que pudieran derrotar a un millón serían
> nivel 4, si pueden derrotar a un sexdecillón serían nivel 5 y la magnate y quizás algún otro personaje no tiene nivel
> porque su poder es infinito; las demás recomendaciones me parecen bien; recuerda que es ley de los santuarios tener
> de guardianes, el dragón, el que hace de catástrofe natural para cubrir los límites del mapa, los insignia y los
> jefes-finales como es el caso del santuario de hielo que tiene una criatura fantástica de terror humanoide […]; por lo
> general en un santuario los recién iniciados son nivel 1, los maestros que son animales o microorganismos con
> apariencia humana nivel 2, los insignia nivel 3, los guardianes (dragón y catástrofe natural) nivel 4 y los
> jefes-finales nivel 5».

- **D-C5. Los niveles van por el poder** (en veces el animal normal más poderoso que exista o haya existido):
  1 recién iniciados, humanos normales (—); 2 maestros, humanos con ese poder y animales o microorganismos que han
  aprendido la transformación (×1); 3 insignias (×1 000); 4 guardianes, el dragón y la catástrofe natural (×10^6);
  5 jefes finales (×1 sexdecillón). **Sin nivel**: la Magnate y quizá algún otro, poder infinito. «Sexdecillón» se toma
  en la escala larga del español: 10^96 (en la corta, la inglesa, sería 10^51). Sustituye a «la fauna en forma humana»
  como nivel 1. Aplicado en `src/modules/macrocosmos/` (`poder10`, `SIN_NIVEL`) y en
  [../design/macrocosmos.md](../design/macrocosmos.md) §4.
- **La ley de los santuarios.** Cada santuario tiene: un **dragón** (guardián), una **catástrofe natural** que cubre los
  límites del mapa (también guardián), sus **insignias** y su **jefe final**. El del santuario de hielo es **el
  Wendigo**, la criatura fantástica de terror humanoide (comprobado en el código: `sanctuary-one/data/wendigo.ts`, de
  3 m). Lo que falta en cada escenario: [../pendientes.md](../pendientes.md), sección LS.
- **D-C4.** Cada santuario con su propio catálogo de edificios RTS: en la Sabana, los 26 SAB (SAB-003 núcleo, SAB-004
  población…); en el santuario 8, los suyos.
- **D-C8.** La Matriz, las Residencias y la Convivencia pasan a sus sitios del mapa nuevo de la Sabana, como SAB-002 y
  SAB-006; `lengai` se conserva hasta que estén (lo lleva el hilo de la sabana).
- **D-C9.** BIO-001 es el segundo núcleo (el Comandante del Agua) junto a la Matriz; el dragón sigue de guardián.
- **D-C10.** Se mantiene la escala ×2 de la fauna y la flora de exterior; los edificios siguen a 1 unidad = 1 m.

## 2026-12-26 04:44 — guardianes, insignias y maestros

> «Sí cuentan como guardianes al nivel del dragón; […] los insignia se supone que son animales del hábitat que
> representa el santuario, que han sido explotados por los humanos y merecen visibilidad y justicia […] el cerdo
> insignia y maestros (animales de granja con forma humana) quedan para otro santuario […] los maestros deben ser
> animales de la misma fauna del santuario que han obtenido la inteligencia humana y adquirido los poderes de
> hechiceros con lo cual pueden adoptar la forma humana y debe haber uno por cada especie, debe ser parte de las reglas
> de creación/existencia de santuarios».

- **Guardianes:** el kraken, el Ichthyotitan y el Quetzalcoatlus cuentan como guardianes al nivel del dragón.
- **Insignias:** animales del hábitat del santuario, explotados por los humanos, que merecen visibilidad y justicia.
- **Maestros:** animales de la fauna del propio santuario que han obtenido inteligencia humana y poderes de hechicero, y
  por eso pueden tomar forma humana; **uno por cada especie**.
- El cerdo y los maestros de granja quedan guardados para otro santuario donde encaje esa fauna.
- Es regla de creación de santuarios: cada escenario declara lo suyo en `src/modules/levels/data/ley-santuarios.ts`
  y `npx tsx tools/canon/ley-santuarios.ts` dice lo que le falta (la prueba solo falla si algo que ya tenía se pierde).

## 2026-12-26 — dos jefes finales por santuario

> «crearemos una nueva regla de los santuarios en cada santuario tendremos 2 jefes-finales, un hombre y una mujer».

- Cada santuario tiene **dos jefes finales, un hombre y una mujer** (antes, uno). La ley lo comprueba
  (`levels/domain/ley-santuarios.ts`) y dice a cuál le falta uno.
- Cada jefe tiene **dos formas**: «la forma humana es como se vería en el santuario en tiempos de paz, la forma liberada es
  más poderosa y solo la usa cuando es necesario».
- En la Sabana, los espíritus del hombre son los mismos que los de la mujer en su forma base.

## 2026-12-27 — cuándo se liberan los jefes finales

- «Solo se liberan cuando el enemigo es de su nivel o cuando su energía está por debajo de la mitad y entra o está en
  combate, la liberación le restaura la energía y le multiplica sus poderes x2, todos los hechizos los puede hacer de
  forma humana» (`jefes/domain/liberacion.ts`). Que valga para los jefes de todos los santuarios es lectura nuestra.
  **Cambiada el mismo día (12:11, abajo): ya no cuenta el nivel del enemigo.**
- Los dos Wendigos: ella tiene también una forma liberada parecida a la de él, y sus tamaños son similares en las dos formas.

## 2026-12-27 — los jefes finales se llaman Wendigo

> «pensaba tener un solo nombre para todos y ya me había familiarizado con wendigo además se parecen mucho y se crearán
> variaciones para cada santuario, de momento todos se llamarán wendigo».

- Los dos jefes finales de cada santuario se llaman **Wendigo** (él, el Wendigo; ella, la Wendigo). Para distinguirlos,
  los de fuera del Polo llevan el nombre de su santuario: el Wendigo y la Wendigo **de la Sabana** (lectura nuestra).

## 2026-12-27 10:01 — el nivel 6 y el daño según el nivel

> «el heroe […] puede subir 6 niveles […] y en nivel 6 sería mas poderoso que los wendigo pues son nivel5 no? me parece
> que te dí una medida de la diferencia de poder no? aunque veo que en el juego no se la tomó literal pero conviene
> conservarla porque es la real, me parece que un ser de nivel5 era un octallon? entonces nivel6 sería eso elevado a la
> 8va potencia […] pero en nivel1 el heroe tendría el mismo poder que los demas individuos de nivel1».

- **La medida que dio fue «sexdecillón»** (D-C5, arriba), no «octallón»: el nivel 5 es ×10^96 en la escala larga del
  español. **El nivel 6 es eso elevado a la octava: ×10^768.** No cabe en un número de JavaScript (tope 1,8 × 10^308),
  así que en el código se guarda el exponente (`poder10` de `NIVELES`). Es canon; los números de la partida son otros,
  de equilibrio.
- **Al nivel 6 solo llega el héroe**: nadie se recluta ahí. En el nivel 1 tiene el poder de cualquier iniciado.

> «los gigantes y dragones deberían tener ataque por área de impacto antes que ataque directo y los wendigo causan daño a
> todo lo que tengan cerca en un radio y el heroe en nivel5 también haría daño a todos los enemigos que le rodeen, asi
> que sería mas bien algo ligado al nivel, los de nivel4 hacen daño de área y los de nivel5 pueden hacer daño de área con
> sus proyectiles o golpes pero también hacen daño pasivo de radio a sus alrededores y en nivel6 el radio sería igual a
> la 3ra parte del mapa y causaria daño a lo que tengan mas cerca, sería daño por proximidad».

- **El daño va con el nivel**, no con la criatura: hasta el 3, golpe directo; desde el 4, el golpe cae en un área; el 5
  gasta además, sin golpear, a los rivales que le rodean; el 6 lo hace hasta un tercio del mapa.
- *Lectura nuestra:* «la tercera parte del mapa» es un tercio del ancho del campo (su diámetro); «por proximidad» es
  que gasta más cuanto más cerca y nada en el borde; el daño pasivo gasta a la gente, no a los edificios. Aplicado en
  `COMBATE.porNivel` (`data/ejercito.ts`) y en [../design/macrocosmos.md](../design/macrocosmos.md) §4.1.

## 2026-12-27 10:01 — seis insignias por santuario

> «todos los santuarios deben llegar a tener 6 insignias, y todas son animales que han sido afectados por los humanos,
> los mas afectados en la historia de la humanidad, se deben agregar a los santuarios que tenemos en el modo simulación
> y en el rts».

- **Cada santuario tiene seis insignias**, de los animales más dañados por los humanos; en la simulación y en la guerra.
- *Lectura nuestra:* «cada santuario» es cada escenario de la ley (siete), y cuáles son es propuesta nuestra
  ([../design/emblemas-y-protectores.md](../design/emblemas-y-protectores.md) «Seis insignias por santuario»).

## 2026-12-27 12:11 — la forma liberada es un hechizo pasivo

> «los wendigos deberían tener el hechizo pasivo de convertirse en su forma liberada, me parece que ya está especificado
> que se transforman solo contra enemigos poderosos o bajo cierto nivel de energía, ahora se cambiariía para que solo lo
> hagan cuando baje del límite quitando la regla de si su enemigo era igual o mas poderoso».

- **Se liberan solo al bajar del límite de energía** (la mitad, la de la regla anterior). El nivel del enemigo no cuenta.
- Sigue lo demás de la regla: recobra la energía, sus poderes valen el doble y todos los hechizos se hacen de forma humana.
- **13:49, la vuelta:** «el wendigo liberado no puede volver a su forma normal hasta recuperarse, esto se debe a que al
  liberarse se vuelve a rellenar su energía entonces para volver a humano debe primero recuperarse». Sigue liberado
  hasta que acaba el combate y su energía está entera otra vez (*lectura nuestra*: «recuperarse» es tenerla entera).
- *Lectura nuestra:* el héroe no tiene este pasivo. Aplicado en
  [../design/jefes-finales.md](../design/jefes-finales.md) y [../design/macrocosmos.md](../design/macrocosmos.md) §4.2.

## 2026-12-27 12:11 — construir, reparar y quién ayuda

> «la reparación y construcción también debe costar recursos pero es mas barato que construir uno, para hacerlo lo que
> se debe pensar es que se divide el coste del edificio para sus puntos de energía de modo que repararlo es pagar una
> parte de lo que cuesta su construcción, hasta ahora me da la impresión de que los edificios se construían solos y eso
> es correcto, los ciudadanos no se generan como unidades de modo que se debe retirar al constructor como unidad, sin
> embargo los wendigo y el heroe si que pueden participar en reparaciones y construicciones disminuyendo el tiempo».

- **Los ciudadanos no son unidades**: el constructor deja el campo; los edificios se construyen solos.
- **Reparar cuesta la parte del edificio que se repara** (su coste entre sus puntos de solidez).
- **Los Wendigos y el héroe pueden ayudar** a construir y reparar: acortan el tiempo.
- *Lectura nuestra:* la reparación empieza sola, como la obra, y va pagando según repara. Aplicado en
  [../design/macrocosmos.md](../design/macrocosmos.md) §5.3.

## 2026-12-27 22:44 — solo uno de cada insignia y de cada Wendigo

> «solo se puede crear uno de cada insignia y de igual manera solo se puede crear uno de cada wendigo».

- En las guerras, cada bando tiene como mucho **una de cada una de sus seis insignias y uno de cada Wendigo** (él y
  ella): antes las insignias no tenían tope y los Wendigos eran 3 en total, repetidos. Los guardianes ya eran uno de cada.
- *Lectura nuestra:* cuenta el que está en el campo, descansando o en camino; si se le despide, se le puede llamar de
  nuevo. El héroe no cuenta. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §4 y §7.

## 2026-12-27 13:49 — el santuario de aire en las guerras

> «agrega el santuario de aire a las guerras, recuerda agregarle sus insignias […] puedes buscar otros voladores que
> existan o hayan existido y hayan sido afectados por los humanos, para el mapa […] se usará un entorno montañoso con
> cañones y tal, pero será accesible para las civilizaciones terrestres […] sus edificios aparecen flotando en lugar de en
> el suelo pero a baja altura […] no hay regla de que solo los lanzadores puedan atacar a los edificios […] en este mapa
> también pondremos al comandante agua que creo que sería mas util en este mapa que el solar».

- **Todas las unidades atacan a los edificios que flotan**; flotar no da ventaja.
- **Las insignias del aire son voladoras**, vivas o extintas, dañadas por los humanos.
- *Elección nuestra:* la garganta de Hunza–Nagar como tierra, y las dos aves nuevas. Aplicado en
  [../design/macrocosmos.md](../design/macrocosmos.md) §7.6 y
  [../design/emblemas-y-protectores.md](../design/emblemas-y-protectores.md).

## El fondo de la fosa en las guerras (Berón, 2026-12-27 22:44)

> «crear una barrera natural entre el mapa de agua y los demás en caso que no sean del mismo tipo […] los terrestres crearán
> burbujas y dentro irán sus edificios, los de agua también crearán sus burbujas en la superficie y flotarán, pues sus
> edificios son burbujas en sí».

- **La barrera se cruza en los dos sentidos**, y solo existe entre medios distintos.
- **Cada civilización lleva su medio consigo**: aire bajo el agua, agua sobre la tierra.
- *Elección nuestra:* la burbuja no cuesta nada, el centro del mapa queda en seco y los mini del Fuego dan
  lo mismo que los del Agua.
- **Corregido por Berón el 2026-12-28**: «las unidades son hechizeros y no requieren burbujas»; dentro del agua nadan, con el
  uniforme de agua, y los comandantes mini bajo el mar son los del santuario, los de fuego. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §7.7.

## 2026-12-28 04:53 — los comandantes colosales ya están y perderlos acaba la partida

> «los comandantes-colosales no se crean, deben ser como el segundo núcleo del santuario, ya es preexistente igual que el
> edificio maestro y perderlo es fin del juego, de ese modo puedes precolocarlo en un buen lugar para que no desentone
> con los demás que se vayan colocando».

- En las guerras, **el comandante colosal no se construye**: está desde el principio, como el edificio maestro, en todos
  los santuarios y también para el rival. **Perderlo acaba la partida** para su bando.
- *Lecturas nuestras:* su sitio es el fondo de la base, detrás del edificio maestro; sus insignias y guardianes siguen
  pidiendo el grado 3; donde haya dos colosales (el subterráneo), basta perder uno (lectura del coordinador, que Berón
  puede corregir). Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §5.0.

## 2026-12-31 14:03 — investigar y llamar gente piden a alguien dentro, que también da las clases

> «llamar gente e investigar requieren a alguien, las guerras son el macrocosmos, por lo cual sería ver desde arriba como funcionan los
> santuarios, tengo entendido que está establecido que los recién llegados deben pasar por una iniciación para lo cual es necesario un
> trabajador, de igual manera es necesario tener alguien dando las clases de yoga y en la cocina».

- Responde a la lectura del 2026-12-30 17:05 («cualquier desarrollo» se aplicaba solo a producir): ahora también investigar y llamar gente
  piden a alguien trabajando dentro del edificio, y ese alguien es el primero en dar sus clases.
- *Lecturas nuestras:* cada edificio que no produce tiene un puesto, el de quien lo atiende; la iniciación de quien llega la da quien
  atiende el edificio del que sale (en el mundo abierto es en el hospital, que en las guerras llega tarde); «alguien dando las clases de yoga y en la cocina» lo
  cumple la regla del instructor (misma fecha): la da quien atiende el edificio si tiene más nivel y, si no, alguien que va a darla o un
  externo, así que una clase nunca se queda sin nadie; sin nadie dentro, la investigación y quien venía se paran y siguen al volver
  alguien, sin perder nada; ampliado al máximo
  funciona solo, y el edificio maestro, en su grado 3; subir de grado, ampliar y endurecer no piden a nadie; el comandante colosal también
  pide a alguien para llamar a sus insignias y guardianes, pero lo que da y su defensa son suyos. Aplicado en
  [../design/macrocosmos.md](../design/macrocosmos.md) §5.2e.

## 2026-12-31 10:15 — vuelve la experiencia por combates

> «vamos a recuperar la exp ganada por combates».

- Además de las formaciones de pago, que siguen. *Lectura nuestra:* vuelve la que había, la de vencer animales; el nivel 8 lo sigue dando solo
  Nevaeh. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §7.3.

## 2026-12-30 11:24 — en las guerras, los maestros nacen de los animales vencidos en el mapa

> «recuerda que los maestros nacen de los animales vencidos/domesticados, por lo cual son locales y no dependen del
> santuario, de momento los maestros nacen random con las especies conquistadas, de modo que se puede tener mucha
> variedad de maestros en un mapa que tenga varios biomas no?»

- En las guerras, **cada maestro nace de una de las especies que su bando ha vencido en ese mapa**, al azar entre ellas,
  **sean del bioma que sean**; no depende del santuario del bando. Vale igual para el rival. El requisito de animales
  cuenta las especies del mapa.
- «De momento»: Berón deja abierto cambiar el azar más adelante (por ejemplo, elegir el animal).
- *Lecturas nuestras:* una quimera o una abominación vencidas cuentan para el requisito, pero de ellas no nace un maestro; las 17 especies de
  los mapas que no tenían figura de maestro la tienen ahora, con los colores de su animal. En el mundo abierto sigue
  valiendo «un maestro por especie de la fauna del santuario». Aplicado en
  [../design/macrocosmos.md](../design/macrocosmos.md) §4.3.

## 2026-12-31 10:15 — la dureza de los edificios llega al 7

> «Puedes incrementarle un nivel 7 de dureza».

- La dureza sube del 6 al 7: aguanta 180 veces la de salida, a la altura de la gente de nivel 7.
- *Lecturas nuestras:* la dureza 7 cuesta 6 veces el precio del edificio, tarda 60 s y pide grado 3; el nivel 8 de la gente sigue por
  encima de cualquier edificio. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §5.2d.

## 2026-12-30 17:41 — la dureza de los edificios, aparte de las mejoras generales

> «imagino que ahora los edificios deben subir sus resistenci mucho más por nivel, o también podría ser que se tenga las mejoras generales y
> las mejoras de dureza que podrían subir a 6 y así quedar más parejos con las subidas de poder de las unidades».

- De las dos opciones se toma la segunda: ampliar queda como mejora general y la dureza es otra mejora, hasta la 6.
- *Lecturas nuestras:* «parejos» se mide en golpes: un edificio de dureza N aguanta de la gente de nivel N lo que de salida aguantaba de la
  de nivel 1 (factores 2,6 · 6 · 15 · 30 · 90, los de la energía por nivel); la dureza 1 es la solidez de hoy; vale para todos los
  edificios, también los dos núcleos, que no se amplían; cuesta una parte del precio del edificio (de 0,6 a 4 veces) y pide grado 1, 2, 2,
  3 y 3; reparar va al mismo ritmo relativo; el rival endurece solo con lo que le sobra. La gente llega al 8 y la dureza al 6, como pidió:
  contra los niveles 7 y 8 un edificio vuelve a ser blando. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §5.2d.

## 2026-12-30 17:05 — los edificios producen con gente dentro

> «los edificios ya no producirán recursos de forma pasiva, como base los edificios necesitarán al menos una persona allí para cualquier
> desarrollo, como producir energía y demás recursos, cuando se amplíe a su máximo nivel tendrá todo automatizado de modo que ya no necesitará
> de una persona dentro, además su producción dependerá de las unidades dentro con un máximo por nivel, en el nivel máximo se produciría igual a
> tener todos los puestos llenos pero sin gente, la producción también crece con el nivel del trabajador».

- *Lecturas nuestras:* 2 puestos por edificio y 3 una vez mejorado; cada nivel de quien trabaja suma un 25 % a su parte; trabajan residentes
  y maestros, no el héroe ni los de más poder; quien trabaja dentro no ocupa población; la partida arranca con los puestos llenos;
  «cualquier desarrollo» se aplica a producir recursos: investigar, llamar gente y formarse no piden a nadie dentro; los comandantes
  colosales, el agua y los puntos clave siguen dando por sí solos. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §5.2c.

## 2026-12-31 14:03 — instructores de nivel superior, externos y experiencia para todos

> «La experiencia también dan la gente del rival […] las formaciones son dadas por un instructor de nivel superior, si nadie en el santuario es de
> nivel superior a los demás para formarles pueden contratar a un externo […] solo la magnate y Leo empiezan en nivel infinito y pueden formar a todos
> en el mundo hasta su nivel máximo […] todos los individuos del mapa pueden subir de nivel y ganar xp a menos que estén ya en su nivel máximo».

- Cambia lo del 2026-12-30: pelear vuelve a dar experiencia también con la gente del rival, y Nevaeh deja de ser la única que enseña el nivel 8.
- *Lecturas nuestras:* el externo se paga con la formación (la mitad más; Leo, el triple); Irosene y Lizmibet empiezan en el 2; los animales y las quimeras
  llegan al 5 y las abominaciones al 7. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §7.3.4 y §7.8.

## 2026-12-30 17:05 — subir de nivel solo con formaciones, y Nevaeh

> «las unidades ya no ganarán experiencia peleando, la única forma de subir niveles serán las formaciones, pero tendrán un coste de recursos
> por cada unidad y será más elevado conforme al nivel […] para subir al nivel 8 se debe encontrar a nevaeh, nevaeh se pasará teletransportado
> entre puntos ocultos por el mapa cada cierto tiempo y es la única que puede subir a nivel 8 con sus formaciones […] no debe ser jugable».

- *Lecturas nuestras:* construir tampoco da experiencia; los grupos de animales siguen entrenándose solos; Nevaeh deja de ser jugable en las
  guerras y sigue igual en el mundo abierto. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §7.3 y §7.3.3.

## 2026-12-30 15:34 — nivel 8 para todos y hechizos especiales

> «mejor permite que todas las unidades puedan llegar a nivel8, lo que diferenciaría a un héroe o guardián o insignia o residente es
> las habilidades que tiene, los residentes (humanos y maestros) tienen el rol, los insignia tienen el rol y un hechizo especial, los
> guardianes tienen dos hechizos especiales, los wendigos 3 y los héroes 4 […] (pueden ser activos o pasivos)».

- Sustituye a los topes 4, 5, 6 y 7 de las 14:51. *Lecturas nuestras:* la forma liberada cuenta como uno de los tres de los Wendigos; la esfera
  del adepto es de su rol; en qué nivel se aprende cada uno. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §4.2 y §7.3.2.

## 2026-12-30 14:51 — todos los miembros del santuario suben de nivel

> «la base del mundo abierto es que todos los miembros del santuario pueden subir de nivel, entonces en el rts todos los miembros
> del santuario (unidades) una vez formadas son parte del santuario y pueden subir de nivel hasta el 4, excepto los insignia
> que podrán subir hasta el 5, los guardianes y wendigos hasta el 6 y el héroe principal hasta el 7».

- Insignias y guardianes conservan el nivel con que nacen (3 y 4). A igual nivel, un Wendigo es tan alto como el héroe.
- *Lecturas nuestras:* el ritmo, los números del nivel 7 y los hechizos nuevos. Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §7.3.2.

## 2026-12-30 14:51 — la hoja de los edificios por listas y la trampa de invencibilidad

> «agrega trampa de invencibilidad; los insignia deberían aparecer en lista […] en los edificios muestra listas
> separadas para ver formaciones, mejoras y unidades».

- La hoja de un edificio de la guerra separa **unidades, mejoras y formaciones** en tres listas; las **seis insignias**
  salen en lista, una carta cada una.
- Hay una cuarta trampa para probar: **invencibles**.
- *Lecturas nuestras:* las listas son pestañas y solo se ve una; en «Mejoras» van el grado, las investigaciones y la
  ampliación; la trampa es un interruptor como las otras y cubre a la gente y a los edificios propios (el coordinador
  la leyó como unos segundos sin daño; Berón dirá). Aplicado en [../design/macrocosmos.md](../design/macrocosmos.md) §7.

## 2026-12-30 — el poder de los guardianes se ve

> «Para los guardianes sus tamaños no hace falta que concuerden pero sí su resultado final debe demostrar su poder […] sus
> fantasmas no irían de animales sino del ambiente».

- **El tamaño de un guardián no tiene que coincidir** con su lámina ni con el de los demás.
- **Todos enseñan su poder**: energía, y fantasmas de su zona sin liberar.
- *Elección nuestra:* qué lleva cada uno; y que también lo lleven los gigantes de las catástrofes y la anaconda. Aplicado en
  [../design/poder-guardianes.md](../design/poder-guardianes.md).
- **Corregido el mismo día:** todos los guardianes tienen el mismo tamaño, colosal, y su cuerpo esconde su energía; se encogen donde les
  conviene, y entonces se ve.

## 2026-12-30 — el yoga con los mandos del cuerpo (D-C11)

> «Lo probaremos en las salas de yoga por ahora, luego veremos de llevarlo a otras áreas».

- **D-C11.** Los mandos del cuerpo de earth/ice (SIC: un mando por articulación, sin código) se prueban **en las salas de
  yoga**. Es una excepción a la regla 4.1 («todo se hace con retos de código»), que sigue valiendo para lo demás.
- **Pendiente:** llevarlos a otras áreas, cuando Berón lo diga. Hoy están en la sala de Yoga del Terreno Polar
  ([../design/sic-yoga.md](../design/sic-yoga.md)).

## 2026-12-30 — troncos de Ø 34 m: el edificio entero a escala (D-TP7)

> (En la tarjeta «Decide si los troncos de los seis edificios pasan a 34 m de agua libre») «Agrandar también el exterior».

> (El mismo día, al ver el resultado) «Las laminas deben coincidir, la idea es que se agrandaba el edificio completo en
> escala, de modo que habrían crecido los pisos y todo».

- **D-TP7.** Los seis edificios polares del Terreno Polar tienen un tronco **redondo de Ø 34 m de agua libre** (la
  dirección común de earth/ice), y lo alcanzan **agrandándose enteros**: cada uno es su lámina v01, con sus proporciones,
  a la escala que da 34 m a su tronco. Crecen los pisos, las alturas y todo lo demás.
- **Las láminas mandan:** la comparación «en las mismas vistas» vuelve a valer para todo el edificio.
- **Nuestro (ni Berón ni earth/ice lo fijan):** la pared del tronco, medio metro; las personas, los muebles, las
  escaleras y las plantas se quedan en su tamaño real, y hay más; cada edificio se mueve de 10 a 120 m de su nodo del
  plano v04 para caber, y cuatro icebergs se apartan solo en este escenario
  ([../design/terreno-polar.md](../design/terreno-polar.md)). Los modelos de guerra no crecen.
- (La primera lectura, ensanchar el tronco y alejar lo demás sin escalarlo, se hizo y se deshizo el mismo día.)

## 2027-01-01 10:19 — los personajes, residentes de los santuarios en guerra

> «Vamos a retirar a los personajes del mundo abierto del mapa para volver a dejar solo a nevaeh, y pasarán a ser los residentes de los santuarios,
> nacen random y no se generan más de una vez […] nombres típicos por país».

- Cambia lo del 2026-12-31 14:03: ya no son externos neutrales. Queda Leo para cuando nadie del santuario pueda enseñar
  ([../design/macrocosmos.md](../design/macrocosmos.md) §7.3.4 y §7.18).

## 2027-01-01 12:43 — el centro de convivencia, el nuevo maestro y la nueva raza

> «Se podría decir que es el edificio maestro 2.0, cuando llega a su máximo nivel el maestro deja de ser el núcleo y el de
> convivencia se vuelve el nuevo maestro por estar habituado para seres de toda especie, es el punto en que la humanidad y otras
> formas de vida se fusionan y forman una nueva raza».

- **Historia:** al principio hubo un solo edificio, que lo tenía todo; luego llegó el centro de convivencia, hogar de la simbiosis:
  recibe a seres de toda especie, en su forma animal o humana, con habitaciones y salas para estudiar y entrenar, y celebra
  campeonatos y actividades multiespecie. Forma parte de la historia multiespecie de los santuarios.
- **En las guerras** (tarjeta «¿Qué es la nueva raza en las guerras?»: «Toda tu gente, al completarse»): los residentes y los maestros
  pasan a ser la nueva raza cuando convivencia llega a su último paso ([../design/macrocosmos.md](../design/macrocosmos.md) §5.0b).
- Sin nombre todavía: se la llama «la nueva raza».
- **Cambiado el 2027-01-02** (abajo): convivencia no sucede al Edificio maestro.

## 2027-01-01 13:41 — el hospital, de toda especie

> «el hospital sirve también para todo tipo de animales, los residentes normalmente son tan fuertes que el hospital sirve más para los
> turistas y animales del santuario, consigue dinero por el seguro de vida que ofrece […] servicios de parto, diagnóstico, operación,
> morgue, pediatra, guarderia y demás […] podría igualmente ser la unión de más de una torre para separar/especializar áreas».

- Aplicado a las guerras ([../design/macrocosmos.md](../design/macrocosmos.md) §5.0c). Dónde se estudia la medicina lo preguntó Berón: propuesta
  nuestra, sin confirmar: se aprende en el hospital y se investiga en el Centro de ciencias.

## 2027-01-02 15:39 — el Edificio maestro, multiespecie en el nivel 2

> «El edificio de convivencia ha vuelto a ser de artes y cultura y campeonatos, el maestro en nivel2 se vuelve multiespecie y las
> nuevas unidades generadas son todas maestros pero se distingue dos tipos de maestro, los que son animales que se pueden
> transformar en humanos y los que son humanos que se pueden transformar en animales […] el edificio pedirá que se haya domesticado a
> una especie del santuario para poder pasar a nivel2, queda por definir las unidades que creará en nivel3 y si tiene algún requisito».

- Aplicado a las guerras ([../design/macrocosmos.md](../design/macrocosmos.md) §5.0b). Anula que convivencia fuera el «maestro 2.0».
- La nueva raza sigue: las fichas de `cast-love` la ponen en el nivel 3 del Edificio maestro, la simbiosis de todos los del santuario. Los
  turistas no cambian por visitar.
