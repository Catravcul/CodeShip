# Los maestros del santuario 3 (T11)

> Berón, 2026-12-07: «los insectos de sanctuary3 son artificiales con inteligencia humana, ya saben lo que se le
> enseñará al pulpo, y son los maestros de sanctuary3… deberías adaptar las instalaciones para que puedan realizar las
> tareas y desplazarse entre los objetos; tienen su jornada, su entrenamiento, comida y descanso».

![La escuela en la clase de yoga, la libélula en su esterilla, la mantis en Vrksasana, la abeja comiendo sentada, la mantis dormida en su glicinia, la abeja volando a la escuela](../screenshots/maestros-s3.jpg)

**Quiénes (ficción).** Cada insecto gigante de la nave (uno por especie, ×400: de la mosca de la fruta, 1,2 m de pie, a
la mantis, 30 m) es un **insecto-humano artificial** ([morfologia.md](morfologia.md) «Insecto-humanos») y maestro.
Desde D7 son los únicos insectos de la nave: la cadena de insectos gigantes de la isla ya no existe (quedan sus plantas,
para el censo del criadero).

**Qué enseñan** (`data/maestros.ts` `MAESTROS`, cada materia con la fuente de lo que su especie hace de verdad): todos el
yoga, por turnos, y cada uno lo suyo. Todas las lecciones del pulpo y de la abeja tienen su maestro (`maestroDeLeccion`):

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
lecciones o enseña a la abeja. La **escuela se queda donde está** como su sitio de preparación (yoga, entrenar, comer,
la pizarra y la abeja, que vive en el posadero de al lado): los puestos están en el piso del entrenamiento del muro norte y
en el glaciar, a los que van volando.

| Hora | Qué | Dónde y cómo |
| --- | --- | --- |
| 22–6 | dormir | acurrucado en su rama de un cedro (`branchPerchOf`); las sociales (abeja, abejorro, avispón, hormiga), dentro de un nido colgado bajo una horquilla (`nestSites`), dibujado de cera, papel o agujas |
| 6 | desayuno | sentado en su taburete, a su mesa (tarea `sentado-comer`) |
| 7 y 18 | yoga | en su esterilla, todos a la vez (la misma serie: cuello, hombros, Tadasana, Vrksasana, Virabhadrasana I, Balasana); el **guía del día** (por turnos) delante, mirando a la clase |
| 8 y 14 | entrenar | en su patio: levanta su carga (`coger`) 20 s y hace el guerrero 22 s (el entrenamiento de la jornada de los miembros) |
| 9–11, 12–14 y 15–16 | puesto | vuela a la entrada del piso del entrenamiento, se encoge a talla humana con su hechizo y dirige su puesto en su sala; sin turno en ese bloque, prepara lecciones en su pizarra (o enseña a la abeja) |
| 11 | comida | a su mesa |
| 16–18 | clase | ante su pizarra prepara las lecciones del pulpo y la abeja; **el maestro de la lección pendiente de la abeja** va a su posadero a enseñarle; **si hoy le toca (D7), sale a enseñar su elemental a los recién llegados sobre el mar** ([santuario3-iniciacion.md](santuario3-iniciacion.md) «La clase de elementales») |
| 19 | cena | a su mesa |
| 20–21:30 | libre | **fuera de la montaña, en su forma de insecto** (D7): vuela alrededor de la montaña, la explora a pie o juega con sus animales (abajo) |
| 21:30 | descanso | vuelve, y sentado en su rama con las piernas colgando |

**Se mueven de verdad** (`application/maestros.ts`): andando por la escuela a la velocidad de su zancada
(`velocidadAndar`: el pie que pisa no resbala), por la fila de delante para cambiar de calle y por el pasillo hasta el
posadero; entre la escuela y las ramas, volando en arco (despegan y aterrizan en su patio). Si a pie tardaría más de
10 s (`ANDAR_MAX_S`: la mosca de la fruta, 1,2 m, en una escuela medida para la mantis de 30 m), vuela: antes llegaba
tarde a todo, guiando el yoga o a su rama de noche (PX-51, 2026-12-07).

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
larvas del lago se quitaron (inventario §11): el tablón del criadero cuenta a los 17 y qué hace cada uno, y las plantas.

## La escuela (`escuelaPlan`, `buildEscuela`)

Al norte del posadero de la abeja, en la isla: una tarima (0,18 m) con **una calle por maestro**, los menores junto al
pasillo del medio y los mayores a los lados; todos miran al sur, al posadero, su alumna. En cada calle, de sur a norte y a
la **medida humana escalada a su estatura** (estatura / 1,7 m): esterilla (183 × 61 cm), patio con su pesa rusa, mesa
(29 cm sobre el asiento) con su plato, taburete (a la altura de su muslo sentado) y pizarra en su caballete. **Pasos
libres**: entre calles, ≥ 2 m o un tercio de la estatura del mayor; un pasillo del ancho del maestro más ancho + 2 m a
cada lado hasta el posadero, sin plantas (ni helechos del jardín). Mesas, taburetes y pizarras son sólidos para ella;
las esterillas y las cargas se pisan. En el Mapa: «Escuela de los maestros».

## Dibujo y rendimiento (`adapters/three/s3-maestros.ts`)

Los 17 con su esqueleto de bloques en dos mallas instanciadas (`PoolMorfologico.ponerPose`: cada pose, por tarea e
instante redondeado, se calcula una vez y se guarda; a lo sumo 3 nuevas por fotograma); los muebles y los nidos, en una.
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

`application/maestros.test.ts` (materias y lecciones, la escuela a su medida y sin solaparse, perchas y nidos, la
jornada, el yoga sincronizado con su guía, andar a la velocidad de la zancada, volar y andar, enseñar a la abeja),
`fauna/data/morfologia/insecto-humano.test.ts` (las tareas nuevas, la Vrksasana, la cola recta, la velocidad), inventario
§10b; recorrido PX-51.

## Para después

- ~~¿La nave tiene insectos naturales además de los maestros?~~ No (D7, 2026-12-08): se quitaron.
- Los del glaciar (puestos 6, 11 y 12) salen por la compuerta y no se les dibuja allí (ni en el camino).
- Alumnos humanos (Doménica y las entrenadoras) en la clase de yoga; el pulpo aprende en el santuario 1 (sus maestros
  solo preparan allí sus lecciones).
- Al volar atraviesan las placas del follaje de los cedros (no hay choques); el ajuste «Insectos gigantes por persona» no cambia el
  número de maestros (uno por especie).
- La Vrksasana de los de caderas anchas (escarabajos, abejorro) no llega del todo al muslo: el pie queda más abajo.
