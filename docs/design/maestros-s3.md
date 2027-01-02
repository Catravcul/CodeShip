# Los maestros del santuario 3 (T11)

> Berón, 2026-12-07: «los insectos de sanctuary3 son artificiales con inteligencia humana, ya saben lo que se le
> enseñará al pulpo, y son los maestros de sanctuary3… deberías adaptar las instalaciones para que puedan realizar las
> tareas y desplazarse entre los objetos; tienen su jornada, su entrenamiento, comida y descanso».

**D64 (T64, 2026-12-11): los insectos gigantes son del aire: son maestros solo en el 3.** En el 2 (la nave de agua) los
maestros son criaturas acuáticas gigantes con forma humana, con esta misma jornada: [maestros-s2.md](maestros-s2.md).

![La escuela en la clase de yoga, la libélula en su esterilla, la mantis en Vrksasana, la abeja comiendo sentada, la mantis dormida en su glicinia, la abeja volando a la escuela](../screenshots/maestros-s3.jpg)

**Quiénes (ficción).** Cada insecto gigante de la nave (uno por especie, ×400: de la mosca de la fruta, 1,2 m de pie, a
la mantis, 30 m) es un **insecto-humano artificial** ([morfologia.md](morfologia.md) «Insecto-humanos») y maestro.
Desde D7 son los únicos insectos de la nave: la cadena de insectos gigantes de la isla ya no existe (quedan sus plantas,
para el censo del criadero).

**Qué enseñan** (`data/maestros.ts` `MAESTROS`, cada materia con la fuente de lo que su especie hace de verdad): todos el
yoga, por turnos, y cada uno lo suyo. Todas las lecciones del pulpo tienen su maestro (`maestroDeLeccion`; la abeja colosal ya no tiene lecciones: nace hechicera de nivel 3, D34, T44, [pupa-abeja.md](pupa-abeja.md)):

| Maestro | Materia | Lecciones |
| --- | --- | --- |
| mosca de la fruta | hablar: el balbuceo (el macho canta vibrando un ala) | balbuceo |
| langosta | palabras y frases (estridula) | palabras, frases |
| hormiga | conversar y contar (antenas; cuenta sus pasos: Wittlinger et al. 2006) | conversar, contar |
| mariposa apolo | dibujar: garabatos (escamas de color) | garabatos |
| mariquita | formas y tinta (puntos simétricos; sangrado reflejo) | formas, tinta |
| crisopa | dibujar del natural | ballena, flor |
| abeja | la danza (von Frisch 1967) | danza |
| abejorro | polinizar (por vibración) | polinizar |
| escarabajo pelotero | llevar cargas (Knell y Allen 2004) | cargar |
| avispón | vigilar (el otro lado del «te he visto»: Tan et al. 2012) | vigilar |
| mantis | camuflaje | camuflaje |
| cucaracha | abrir y explorar | frasco |
| asílido | coordinar las patas | brazos |
| libélula | salir del agua (su ninfa) | fuera |
| mosca, sírfido, escarabajo enterrador | autocuidado, equilibrio, cuidar de las crías | (yoga) |

## Su jornada (`JORNADA_MAESTRO`; horas: licencia, sobre el día de la tripulación de la ISS)

**Desde T21** (Berón 14:57: «son los encargados del sanctuary3… realizan jornadas») sus horas de trabajo son las de la
jornada de los miembros (la de las entrenadoras): en los bloques de tareas cada uno está en **su puesto** del entrenamiento
de astronauta ([santuario3-puestos.md](santuario3-puestos.md) «Encargados»); quien no tiene turno en ese bloque prepara
lecciones. Los puestos están en el piso del entrenamiento del muro norte y en el glaciar, a los que
van volando.

**Sin escuela desde D34** (T43; Berón 2026-12-09: «los insectos maestros: no recuerdo haber pedido que den clases en una
tarima de la isla; se supone que ya tenemos un piso de clase»). La escuela de T11 (una tarima con una calle por maestro:
esterilla, carga, mesa, taburete y pizarra) se fue con la tarima del centro. **Sus clases, en el piso de clase**: el
aula del campus (`CAMPUS_IN_S1.aulas`, el aula de la cima de Ciencias, la del santuario 1, nacida del muro oeste a 30 m;
`application/sitio-aula.ts`): como en su puesto, vuelan a la estación de la cima, se encogen a la talla humana con su
hechizo y entran por los caminos del piso hasta un sitio libre del aula, mirando a la pizarra. Ya no enseñan a la abeja
(D34, T44: nace sabiéndolo todo; antes, junto a su tronco, `MaestrosPlan.abeja`).

**Las construcciones humanas y la rotación (T53).** D46 (Berón 2026-12-10: «se supone que usan las mismas construcciones
humanas; de hecho suelen pasar mayoritariamente en su forma humana»): **comen, entrenan, hacen el yoga y dan clase en los
pisos humanos de la nave, a talla humana**, no en las ramas: el comedor (el anillo del Restaurante), la sala de yoga (el
piso «Salas» de Entrenamiento), el gimnasio, la calistenia y el aula ([santuario3-puestos.md](santuario3-puestos.md) «La
rotación de las áreas»). **T77 (D98, Berón 2026-12-11: «deberían usar las camas… deben aprovechar todas las
instalaciones»): duermen y descansan en su cama**, una plaza de abajo de una litera de un aposento de la Residencia (la
cima de Ciencias), a talla humana (`sitio-aula.ts` `camasEnResidencia`, `Maestros.camaEn`); ya no en las ramas, los
nidos, los rellanos ni la nube de un piso. La abeja hechicera también: duerme en su cama y come en el comedor en su
forma humana (`camaDeAbeja`, `comedorDeAbeja`). **El yoga solo en la sala de yoga**: el entreno ya no hace el guerrero
(Virabhadrasana, una asana), sino que levanta su carga y trota en el sitio; sin sitio en su área no hace el yoga ni
entrena en su rama (descansa); en el aula la alumna está «de pie» (tarea `de-pie`, no Tadasana); `camas.test.ts` lo
prueba hora a hora en el 2 y el 3. D45 («en lugar de ser horas estáticas para todo el mundo
se pueden juntar a la rotación de tareas, de modo que nunca se llenarían»): el yoga, el entreno y la clase ya no son a la
vez para todos: cada hora de área (y cada bloque de tareas sin turno) cada uno va al área que le da la rotación. **T112 (D148)**: ya
sin grupos fijos: la **jornada diaria aleatoria** del módulo común (`modules/jornada`, `rotacion.ts` `JORNADA_S3`;
[misiones-y-jornada.md](misiones-y-jornada.md) §5) reparte cada hora a los maestros, las entrenadoras de la isla y las
abejas por las cuatro áreas según su aforo y los mezcla cada hora y cada día; quien tiene turno en su puesto no entra en
el reparto en ese bloque, y la abeja va al aula una de sus dos horas de clase. D47: a sus puestos y áreas van a la carrera (vuelan a toda velocidad y, a talla humana, corren a 58,5 m/s).

| Hora | Qué | Dónde y cómo |
| --- | --- | --- |
| 22–6 | dormir | **en su cama de la Residencia**, a talla humana, acurrucado en su plaza de la litera (T77, D98); sin Residencia (otro trazado), en su rama o su nido |
| 6, 11 y 19 | desayuno, comida, cena | **en el comedor**, a talla humana, cada uno en su sitio junto a una mesa (tarea `sentado-comer`; `sitioEnComedor`); sin comedor, en su rama |
| 7–9, 14 y 18 | área | **en el área que le da su jornada de hoy** (`areaDe`, D148; el rótulo dice con quién), a talla humana: en la sala de yoga la serie (cuello, hombros, Tadasana, Vrksasana, Virabhadrasana I, Balasana; quien tiene el primer sitio, en la tarima, la guía), en el gimnasio y la calistenia se agacha (`coger`) y trota en el sitio (T77: sin el guerrero, que es del yoga), en el aula prepara las lecciones del pulpo y enseña o aprende hechizos (D1) |
| 9–11, 12–14 y 15–16 | puesto | vuela a la entrada del piso del entrenamiento, se encoge a talla humana con su hechizo y dirige su puesto en su sala; sin turno en ese bloque, a su área de la rotación |
| 16–18 | clase | **si hoy le toca (D7), sale a enseñar su elemental a los recién llegados sobre el mar** ([santuario3-iniciacion.md](santuario3-iniciacion.md) «La clase de elementales»); si no, cada hora su área de la rotación (el aula una de ellas, con la abeja hechicera si le toca la misma) |
| 20–21:30 | libre | **fuera de la montaña, en su forma de insecto** (D7): vuela alrededor de la montaña, la explora a pie o juega con sus animales (abajo) |
| 21:30 | descanso | vuelve y descansa sentado en su cama de la Residencia (T77) |

**Se mueven de verdad** (`application/maestros.ts`): a su tamaño, de un sitio a otro vuelan en arco (sin escuela no
andan: antes andaban por ella a la velocidad de su zancada); a un piso, a toda velocidad (D47); a talla humana, dentro de
un piso, corren por sus caminos (T23) a la velocidad más alta del juego (`domain/carrera.ts`).

## Fuera de la montaña son insectos (D7, T26)

> Berón, 2026-12-08: «en el santuario 3 solo existen los insectos gigantes maestros. Tienen forma humana por un hechizo
> que desactivan al salir de la montaña. En su tiempo libre salen a volar, explorar y jugar con los animales».

![La cucaracha, en su forma de insecto, juega sobre la ladera en su tiempo libre](../screenshots/s3t26-maestro-insecto-fuera.jpg)
![La langosta enseña el aire a los recién llegados sobre el mar: su torbellino](../screenshots/s3t26-clase-elementales.jpg)

**Su forma humana es un hechizo** (`FORMA_HUMANA`, ficción): dentro de la montaña son insecto-humanos (erguidos, con
brazos y manos); para salir vuelan a la compuerta más cerca (deprisa, ≥ 45 m/s), cruzan su túnel (3 s, no se les ve) y,
delante de la cara de la montaña, **deshacen el hechizo** (su anillo de luz, 1,5 s: a la mitad cambian) y quedan con la
**forma de su especie** (su morfología de fauna, al mismo tamaño, con sus gestos naturales: volar, cernirse, andar). Al
volver, delante de la compuerta, **lo lanzan de nuevo** y entran con su forma humana. Fuera se dibujan con las islas, en
otras dos mallas instanciadas (`S3Maestros.poolFuera`); su jornada sigue esté ella donde esté, y solo se llena el sitio
que se ve (`application/maestros.ts` `Fuera`, `planear`; aerial-sanctuary.ts `planFuera`).

**Su tiempo libre** (20–21:30), cada uno una cosa y cada día otra (`libreDe`): **vuela** en círculos alrededor de la
cumbre (cada uno a su radio y altura), **explora** la montaña a pie (14 sitios de su ladera, de la falda a lo alto:
anda en círculo en cada uno 40 s y vuela al siguiente) o **juega con un animal** de la montaña (íbice, markhor,
leopardo…: vuela a su alrededor, se posa y salta a su lado; lo sigue donde vaya). A las 21:30 vuelven a su rama.

**Solo están ellos** en la nave: la cadena de insectos gigantes de la isla (que antes se dibujaba al apagarlos) y las
larvas del lago se quitaron (inventario §11): el tablón del criadero cuenta a los 17 y qué hace cada uno, y nada más
(desde T43, ni las plantas que ya no se dibujaban ni el Carbonífero, D33).

## La escuela (retirada con D34, T43)

Era una tarima al norte del posadero de la abeja, en el centro de la nave, con una calle por maestro a la medida humana
escalada a su estatura (esterilla, patio con su pesa rusa, mesa, taburete y pizarra). Ahora (T53): todo lo de su jornada en los pisos humanos a
talla humana, salvo dormir y descansar (arriba). Captura: `s3b-maestros-aula-movil.png` (PX-51).

## Dibujo y rendimiento (`adapters/three/s3-maestros.ts`)

Los 17 con su esqueleto de bloques en dos mallas instanciadas (`PoolMorfologico.ponerPose`: cada pose, por tarea e
instante redondeado, se calcula una vez y se guarda; a lo sumo 3 nuevas por fotograma); los nidos, en una (los muebles de la escuela se fueron con ella, D34).
La Vrksasana de cada especie se resuelve una vez y se guarda (`vrksasana-resuelta.ts`, regenerada por su prueba).

Medido en Playwright (iPhone 13, SwiftShader; los fps solo se comparan entre sí), mirando la escuela en la clase de
yoga, en la misma partida:

| | fps | Llamadas | Triángulos | JS por fotograma |
| --- | --- | --- | --- | --- |
| Antes (la cadena de insectos) | 2,34–2,38 | 90 | 563 000 | 0,4–1,0 ms |
| Con los maestros | 2,44–2,59 | 70 | 556 000 | 5,4–6,0 ms |

**T26 (D7 y lo que propuso T32)**: los lejanos se mueven y se redibujan menos (`cadaCuantosFotogramas`: si el más
cercano a la cámara, descontada su talla, está a menos de 60 m, cada fotograma; a menos de 250 m, cada 2; si no, cada 4;
entretanto quedan donde estaban, y el paso siguiente lleva el tiempo saltado: `maestros.test.ts`). Al saltar el reloj
(dormir, la hora de una prueba) cada uno aparece donde le pone su jornada (`saltar`). Con eso y sin la cadena de insectos
ni las larvas, medido en la nave a las 13:00 (SwiftShader, iPhone 13 a 1×; `integracion` antes de T26 → con T26):

| Vista | Llamadas | Mallas en la nave (visibles) | Instancias | Triángulos | `biome.update` |
| --- | --- | --- | --- | --- | --- |
| Isla (estación) | 132 → 128 | 239 → 198 (197 → 193) | 38 560 → 38 365 | 597 900 → 595 600 | 4,8 → 2,3 ms |
| Lago | 73 → 70 | 239 → 200 (197 → 193) | 38 553 → 38 239 | 163 000 → 159 700 | 3,9 → 0,9 ms |

Fuera, con los 17 en su tiempo libre alrededor de la montaña: 94 llamadas mirando a uno de cerca.

## Pruebas

`application/maestros.test.ts` (materias y lecciones, sin escuela, perchas y nidos, duermen en sus ramas, comen en el
comedor, cada uno en su área de la rotación, el yoga sincronizado con su guía en la tarima, a su tamaño siempre volando,
a talla humana corriendo sin pasar de la carrera), `application/areas-aforo.test.ts` (ningún área ni el comedor pasan de
su aforo en ninguna hora de ningún día), `application/sitio-aula.test.ts` (un sitio libre para cada uno en el aula, los
huecos de cada área y del comedor, y su camino sin atravesar nada),
`fauna/data/morfologia/insecto-humano.test.ts` (las tareas nuevas, la Vrksasana, la cola recta, la velocidad), inventario
§10b; recorrido PX-51.

## Para después

- ~~¿La nave tiene insectos naturales además de los maestros?~~ No (D7, 2026-12-08): se quitaron.
- Los del glaciar (puestos 6, 11 y 12) salen por la compuerta y no se les dibuja allí (ni en el camino).
- Alumnos humanos (Doménica y las entrenadoras) en la clase de yoga; el pulpo aprende en el santuario 1 (sus maestros
  solo preparan allí sus lecciones).
- Al volar atraviesan las ramas y ramillas de los cedros (no hay choques); el ajuste «Insectos gigantes por persona» no cambia el
  número de maestros (uno por especie).
- La Vrksasana de los de caderas anchas (escarabajos, abejorro) no llega del todo al muslo: el pie queda más abajo.
