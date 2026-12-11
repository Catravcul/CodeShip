# Los maestros del santuario 2 (T64, T72)

> Berón, 2026-12-11 07:07 (D64, D66, D68): «los insectos gigantes pertenecen al aire por lo cual se quedan en
> sanctuary3… el pulpo se moverá a sanctuary2 porque parece más representativo del agua… en sanctuary2 ya no tendríamos
> a los insectos, ¿qué animales les podríamos poner? Deben ser acuáticos, quizás abisales… también se pueden tomar
> criaturas extintas, como hallucigenia, o microorganismos como la hydra, o el tardígrado; imagino que el entorno
> espacial podría quedar bien con esos seres en tamaño gigante y con la capacidad de adquirir formas humanas pues serán
> los maestros de sanctuary2».

![Los cuatro maestros del 2: arriba, con la forma de su especie (el pulpo, la hydra, el tardígrado, la hallucigenia); en medio, su forma humana en Tadasana; abajo, la fauna abisal (el calamar vampiro, el rape abisal, el isópodo gigante)](../screenshots/maestros-s2-formas.jpg)

![En vivo (iPhone 13): la hydra come en el comedor a talla humana; en su tiempo libre, la hydra explora el fondo de la esfera y el pulpo nada, con la forma de su especie; y el 3 sigue con sus insectos (la mariposa apolo en su comedor)](../screenshots/maestros-s2-en-vivo.jpg)

El santuario 2 es la nave de agua (D61, el mismo `aerial-sanctuary.ts` con `nivelEscena() === 2`; bajo el fondo
marino desde D65, T65). Los **insectos gigantes son del aire** y son maestros **solo en el 3** ([maestros-s3.md](maestros-s3.md)).
En el 2 los maestros son **criaturas acuáticas gigantes con forma humana** (ficción), una por especie
(`aerial-sanctuary/data/maestros.ts` `MAESTROS_S2`, `maestrosDe(nivel)`), y en su agua nada **fauna abisal real**.

> Berón, 2026-12-11 08:52 (D86, D87): «en sanctuary2 imagino que faltan maestros y fauna, se supone que cada sanctuary
> debe tener flora/fauna y maestros en cantidades similares… se debe reconstruir la cadena alimenticia abisal… y el
> duplicado de tamaño en la flora y fauna también es una regla que se aplica a todos los sanctuarys». T72: de 4 a
> **15 maestros** (el 1 tiene 14; el 3, 17), cada uno con su hechizo, y todos **al doble** (D87).

## Quiénes y qué enseñan

| Maestro | Especie (real) | Materia | Por qué (lo real) |
| --- | --- | --- | --- |
| el pulpo | *Octopus vulgaris* (se muda del 1, D66) | resolver problemas con todo el cuerpo | dos tercios de sus neuronas están en los brazos (Hochner 2012); aprende mirando a otro (Fiorito y Scotto 1992) |
| la hydra | *Hydra vulgaris*, cnidario de agua dulce | regenerarse y cuidar el cuerpo | no envejece (Martínez 1998); de un trozo vuelve a ser entera (Trembley 1744) |
| el tardígrado | *Milnesium tardigradum* | resistir: el frío, la sequía y el vacío | seco se hace un tonel y sobrevivió al vacío del espacio (Jönsson et al. 2008) |
| la hallucigenia | *Hallucigenia sparsa*, Cámbrico (~508 Ma), extinta | mirar del derecho y del revés (corregir los errores) | la dibujaron del revés (Conway Morris 1977), le dieron la vuelta (Ramsköld y Hou 1991) y le encontraron la cabeza (Smith y Caron 2015) |
| el anomalocaris (T72) | *Anomalocaris canadensis*, Cámbrico, extinto | mirar lejos y con detalle (la atención) | ojos de más de 16 000 lentes (Paterson et al. 2011) |
| la opabinia (T72) | *Opabinia regalis*, Cámbrico, extinta | atreverse a ser distinto (la creatividad) | cinco ojos y una trompa: el público se rio al verla en 1972; hoy es clave en el origen de los artrópodos (Whittington 1975; Budd y Daley 2012) |
| el rotífero (T72) | *Philodina roseola*, microscópico (0,4 mm) | volver a empezar tras una pausa larga | unos rotíferos despertaron tras 24 000 años en el permafrost (Shmakova et al. 2021) |
| el paramecio (T72) | *Paramecium caudatum*, microscópico (0,25 mm) | equivocarse y probar otro camino | la reacción de evitación: invierte sus cilios, retrocede y prueba otro rumbo (Jennings 1906) |
| el xenofióforo (T72) | *Syringammina fragilissima*, una célula de 20 cm del fondo | construir con lo que hay | se hace la testa con granos del fondo y da refugio a otros animales (Levin 1991) |
| el nautilo (T72) | *Nautilus pompilius* | el equilibrio: subir y bajar sin esfuerzo | regula su flotación con las cámaras de su concha y sube y baja cada día (Dunstan et al. 2011) |
| el sifonóforo (T72) | *Nanomia bijuga*, una colonia | trabajar en equipo, cada uno en su papel | sus zooides se reparten flotar, nadar, comer y reproducirse (Dunn 2009) |
| el cangrejo yeti (T72) | *Kiwa hirsuta*, de las fuentes hidrotermales | cultivar la comida (el huerto) | cultiva bacterias en los pelos de sus pinzas (Thurber et al. 2011) |
| el gusano de tubo gigante (T72) | *Riftia pachyptila*, de las fuentes hidrotermales | cooperar: la simbiosis | sin boca ni intestino, vive de sus bacterias quimiosintéticas (Cavanaugh et al. 1981) |
| el cangrejo herradura (T72) | *Limulus polyphemus* | curar y cuidar la salud | su sangre azul da el LAL, que detecta las toxinas de las bacterias (Levin y Bang 1964); se sangran cientos de miles al año |
| el celacanto (T72) | *Latimeria chalumnae*, «fósil viviente» | la paciencia: vivir despacio | vive ~100 años y su gestación dura ~5 (Mahé et al. 2021) |

Datos: `aerial-sanctuary/data/maestros.ts` `MAESTROS_S2` (su orden es su sitio en la rotación: el maestro k del 2 toma
el del maestro k del 3, y 15 ≤ 17). Morfologías nuevas: `fauna/data/morfologia/santuario2-mas.ts`; conductas (cinco
cada uno, D22): `conductas-s2-mas.ts`.

### Lo que enseña cada uno (D53: ninguno nuevo, una opción)

Como los maestros del 1 (T69), cada uno enseña **una opción de un hechizo que ya existe** (`MaestroDef.hechizo`,
`magia/data/hechizos.ts` `m2`, santuario 2): **Rastrear** · Revés (la hallucigenia, todos a 120 m), Lentes (el
anomalocaris, animales a 600 m), Cinco (la opabinia, todos a 250 m), Colonia (el sifonóforo, integrantes a 600 m);
**Impulso** · Chorro (el pulpo, nada ×2), Flotar (el nautilo, nada ×1,5), Cilios (el paramecio, anda ×1,2 y nada ×1,6);
**Cuidar** · Regenerar (la hydra), Tonel (el tardígrado), Despertar (el rotífero), Testa (el xenofióforo), Huerto (el
cangrejo yeti), Simbiosis (el gusano de tubo), Azul (el cangrejo herradura) y Paciencia (el celacanto).

El pulpo, que en el 1 aprendía de los insectos, enseña en el 2; los del 2 no dan lecciones del pulpo. **Hechizos (D53,
el mínimo)**: ninguno nuevo (sus opciones, arriba). Su forma humana es el mismo hechizo que la de los insectos (`FORMA_HUMANA`, el «Cambio de
forma») y en los pisos se encogen con el de talla (`TALLA`), como los del 3. Los hechizos que se aprenden de los
encargados son de los insectos del 3 (sus duelos): en el 2 no hay duelos con insectos (`startDuelo` lo dice).

## Su tamaño (nuestro, documentado)

La regla de los insectos (×400, Berón 2026-11-25) sobre su **largo total real** (con brazos y tentáculos), sin bajar de
la mosca de la fruta gigante (1 m) ni pasar de la mantis gigante (30 m): `GIGANTE_S2`, `LARGO_TOTAL_S2`,
`factorGigante`. Estatura de pie con su forma humana (`maestroMorf`):

| | Largo real | ×400 | Gigante | De pie (forma humana) |
| --- | --- | --- | --- | --- |
| el pulpo | 1 m | 400 m | 30 m (×30) | 20 m |
| la hydra | 2 cm | 8 m | 8 m | 7,6 m |
| el tardígrado | 0,7 mm | 0,28 m | 1 m (×1430) | 1,5 m |
| la hallucigenia | 2,5 cm | 10 m | 10 m | 8 m |

**Al doble (D87, T72)**: `DOBLE_S2` = 2 sobre esa regla, así que van **de 2 a 60 m** de largo total (`factorGigante`):
el pulpo, el anomalocaris, la opabinia, el xenofióforo, el nautilo, el sifonóforo, el cangrejo yeti, el gusano de
tubo, el cangrejo herradura y el celacanto, 60 m; la hallucigenia, 20; la hydra, 16; el tardígrado, el rotífero y el
paramecio, 2. Caben en la esfera de agua (radio 1025 m) y nadan fuera de las burbujas. La forma humana de los nuevos
se escala para que de pie no pase del largo de su animal (`aAltura`: de 2 a ~60 m).

En los pisos (las burbujas) **todos miden 1,85 m** (`TALLA_PUESTO`, como los maestros del 3): se encogen o crecen con su
hechizo de talla en la entrada.

## Su forma humana (`fauna/data/morfologia/criatura-humana.ts`)

La **misma transformación** que los insecto-humanos (`insectoHumano`), nunca una copia: cada criatura se arma como un
armazón de bloques con el orden de un insecto (cabeza, tres segmentos, una cola y tres pares de miembros) con sus
colores y medidas, y se pone de pie (dos piernas y cuatro brazos con mano). Así hacen **las mismas tareas** (el yoga,
comer sentado, enseñar, andar: `insecto-humano-tareas.ts`). Conservan los rasgos de su especie:

- **el pulpo**: el manto sobre la cabeza, los ojos de pupila horizontal, ventosas en brazos y piernas, y los otros dos
  de sus ocho brazos a la espalda;
- **la hydra**: sin ojos (no los tiene), la boca en el hipostoma, la corona de seis tentáculos con sus cnidocitos y el
  pie (el disco basal) al final de la cola;
- **el tardígrado**: rechoncho, dos manchas oculares, el tubo bucal con sus estiletes, garras, y su cuarto par de
  patas a la espalda;
- **la hallucigenia**: esbelta, dos ojos y su anillo de dientes, los tentáculos del cuello y las siete parejas de
  espinas por la espalda y la cola.

Y los once de T72 (`criatura-humana.ts`, el mismo armazón y `insectoHumano`):

- **el anomalocaris**: los ojos en pedúnculo, los dos apéndices frontales con espinas, el cono oral y las aletas;
- **la opabinia**: cinco ojos en pedúnculo sobre la cabeza, la trompa con su pinza y las aletas;
- **el rotífero**: la corona de dos ruedas de cilios, dos manchas rojas, los trofos y el pie con espolones;
- **el paramecio**: el cuerpo en zapatilla cubierto de cilios, sin ojos, el surco oral y las vacuolas en estrella;
- **el xenofióforo**: la testa de granos sobre los hombros y la cabeza, sin ojos, y los seudópodos de las manos;
- **el nautilo**: la concha de cámaras a la espalda, la capucha, los ojos de agujero y los tentáculos;
- **el sifonóforo**: el flotador sobre la cabeza, las campanas sobre los hombros y los tentáculos de pesca;
- **el cangrejo yeti**: el caparazón blanco, los ojos sin pigmento, las antenas y los brazos peludos;
- **el gusano de tubo**: el penacho rojo en lugar de pelo, sin boca, y el tubo blanco a la espalda;
- **el cangrejo herradura**: la herradura a la espalda, los ojos compuestos, las quelíceras y el telson;
- **el celacanto**: azul con manchas blancas, la cabeza de pez, la dorsal, la cola y las aletas lobuladas.

En vivo (iPhone 13, T72): los maestros con forma humana a la mesa del comedor (el cangrejo yeti, peludo, a la
derecha), y el anomalocaris en su tiempo libre, con la forma de su especie, junto a las fuentes.

![Maestros humanos en el comedor](../screenshots/s2t72-maestros-humanos.jpg)
![Anomalocaris en el agua](../screenshots/s2t72-maestro-anomalocaris.jpg)

## Su forma de especie (`fauna/data/morfologia/santuario2.ts`, plan «segmentado»)

Morfologías nuevas con sus medidas y fuentes: la **hydra** (columna, hipostoma, 6 tentáculos), el **tardígrado** (4
segmentos, 4 pares de patas lobópodas con garras dobles, estiletes), la **hallucigenia** (7 pares de patas con garras, 7
pares de espinas, 3 pares de tentáculos en el cuello, ojos y boca con dientes: Smith y Caron 2015) y la fauna abisal.
El pulpo es el de la librería (`pulpo.ts`, ahora del santuario 2). Gestos del plan «segmentado» en `gestos-s2.ts` (onda
metacrónica de las patas, ondulación del tronco, tentáculos que se mecen, la boca que se abre). Cada una con sus cinco
conductas o más (D22, `conductas-s2.ts`; las de la hallucigenia que no se saben, como supuesto).

## Su jornada: la de los maestros del 3, con los datos del 2

La misma clase (`application/maestros.ts` `Maestros`, `plan.nivel`): duermen y descansan en los rellanos de las
esferas-piso; desayunan, comen y cenan en el comedor y hacen el yoga, el entreno y el aula por la **rotación de las
áreas** (D45), a talla humana. En la rotación y en el comedor, el maestro k del 2 toma el sitio del maestro k del 3
(`rotacion.ts` `enLugarDe`: nunca están a la vez, y así nada pasa de su aforo). **No dirigen puestos**: los encargados
de los puestos son los insectos del 3 (`encargados.ts`); en sus bloques de tareas van a su área. Sus rótulos, los de su
santuario (`TEXTOS_S2`).

**Fuera de las burbujas, la criatura de su especie** (D7 del 3, en el agua): en su tiempo libre (20–21:30) salen por la
puerta de la burbuja de un piso, deshacen su forma humana en el agua delante de ella y **nadan** por la esfera, exploran
su fondo o juegan con la fauna abisal (`aerial-sanctuary.ts` `planAgua`); al volver, la recuperan antes de entrar. Lo que
en el 3 vuela, en el 2 nada (`s3-maestros.ts`). Sin clase de elementales sobre el mar (el 2 no tiene mar encima).

## La fauna abisal

Desde T72 (D86) son diez especies con su **cadena alimenticia**, viva con el módulo de fauna, al doble (D87): ver
[santuario2.md](santuario2.md) §La fauna abisal y su cadena alimenticia. Los maestros juegan con ella en su tiempo libre.

## Pruebas

`fauna/data/morfologia/santuario2.test.ts` (su anatomía, la marcha, la forma humana de pie con sus rasgos y sus tareas),
`especies-en-escena.test.ts` (D22: cada uno con su catálogo), `morfologia.test.ts`, `conductas.test.ts`,
`application/maestros.test.ts` («T64»: el 2 sin insectos, el tamaño, la rotación y el comedor, la jornada y el agua),
`application/fauna-abisal.test.ts`, inventario §10b; T72: `magia/data/hechizos.test.ts` (sus opciones).

## Para después

- La pose «volar» de su forma humana (cuando van gigantes de una burbuja a otra) es la de los insectos, con las alas que
  no tienen: en el agua, mejor nadando con la forma de su especie (y el hechizo de forma en cada entrada).
- Los puestos del 2 los dirigen solo las entrenadoras; si Berón quiere, los maestros del 2 pueden ser encargados (con
  sus duelos y sus hechizos de opción, D53).
- El autosustento y la excavación bajo el fondo (T65) pueden cambiar la esfera: el fondo que exploran y donde andan los
  isópodos es la pared de la esfera (`L.hollow.recinto`).
