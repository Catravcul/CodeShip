# Los maestros del santuario 2 (T64, T72, T75)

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

> Berón, 2026-12-11 09:34 (D94): «para los maestros debes buscar otras formas de vida sorprendentes de esta era o
> extintos, me parece que existe una medusa que es inmortal, y también una estrella marina que se regenera y divide?
> Deben seguir una temática». T75: **14 maestros** con una temática; los de T72 que no encajan, retirados.

> T101 (D130, 2026-12-13): el **cangrejo herradura deja de ser maestro**: es el **emblema** del 2
> ([emblemas-y-protectores.md](emblemas-y-protectores.md)); entra el **gusano de Pompeya** (*Alvinella pompejana*), y
> siguen siendo 14. El **pulpo** es solo maestro (no emblema). Abajo, ya cambiado.

## La temática: la vida que vence a la muerte (T75, D94)

Los maestros del 2 son las formas de vida que **le ganan a la muerte**, cada una a su manera real y medida. Encaja con
el santuario: una esfera de agua bajo el fondo del mar, sin luz, que tiene que sostenerse sola (autosustento, D65), y
con lo que enseñan: cuidar el cuerpo, rehacerse, resistir, durar, no rendirse. Cinco maneras, y en cada una sus
maestros (su orden en `MAESTROS_S2`):

1. **Rehacerse** (lo perdido vuelve a crecer, o de una salen dos): el pulpo, la hydra, la estrella de mar.
2. **No envejecer** (volver a ser joven): la medusa inmortal (y la hydra, que tampoco envejece).
3. **Resistir lo imposible** (criptobiosis, o el calor de las chimeneas): el tardígrado, el rotífero y el gusano de
   Pompeya (T101).
4. **Vivir siglos y milenios**: la esponja de vidrio (~11 000 años), la almeja de Islandia (507), el tiburón de
   Groenlandia (~400), el gusano de tubo de las filtraciones frías (250).
5. **El linaje que no muere** (sobrevivir a las extinciones): el nautilo (~500 millones de años), el celacanto (el
   «fósil viviente» que se creía extinto hace 66 millones de años) y la hallucigenia. (El cangrejo herradura, 445
   millones de años, era de aquí hasta T101: hoy es el emblema.)

Los cuatro que pidió Berón (D66, D68) se quedan: el pulpo, la hydra y el tardígrado son de la temática por su biología;
**la hallucigenia** es la única extinta y entra por la quinta manera con una salvedad honesta: ella murió, pero su cuerpo
blando quedó en la piedra de Burgess y su linaje sigue vivo en los gusanos aterciopelados (Smith y Caron 2015); y su
materia, mirar de nuevo lo que se daba por sabido, es la de la ciencia que la «resucitó» tres veces. Los cámbricos sin
descendientes (el anomalocaris, la opabinia) no se sostienen en la temática: retirados.

Descartados con su motivo: el **ajolote** (se regenera, pero es de agua dulce y de tierra firme: la hydra y el rotífero ya
son de agua dulce por petición o por temática, y no se suma otro), la **planaria** (la regeneradora famosa,
*Schmidtea mediterranea*, es de agua dulce; las planarias marinas regeneran poco), el **erizo rojo** (200 años sin
envejecer: cabía, pero la cuarta manera ya tiene cuatro).

## Quiénes y qué enseñan

| Maestro | Especie (real) | Materia | Por qué (lo real) | Hechizo (opción) |
| --- | --- | --- | --- | --- |
| el pulpo | *Octopus vulgaris* (se muda del 1, D66) | rehacerse: lo perdido vuelve a crecer | si pierde un brazo, le vuelve a crecer entero (Lange 1920); dos tercios de sus neuronas están en los brazos (Hochner 2012) | Impulso · Chorro |
| la hydra | *Hydra vulgaris*, cnidario de agua dulce | regenerarse y no envejecer | no envejece (Martínez 1998); de un trozo vuelve a ser entera (Trembley 1744) | Cuidar · Regenerar |
| la estrella de mar (T75) | *Coscinasterias tenuispina*, 7 brazos (6–12), hasta 20 cm | compartirse: de una, dos | se parte en dos por el disco y cada mitad rehace sus brazos (Crozier 1920); en Río viven de clonarse así (Alves, Pereira y Ventura 2002) | Cuidar · Mitad |
| la medusa inmortal (T75) | *Turritopsis dohrnii*, 4,5 mm | volver a ser joven: empezar de nuevo | herida o vieja vuelve a ser pólipo (Piraino et al. 1996); sus genes de reparar el ADN, duplicados (Pascual-Torner et al. 2022) | Cuidar · Renacer |
| el tardígrado | *Milnesium tardigradum* | resistir: el frío, la sequía y el vacío | seco se hace un tonel y sobrevivió al vacío del espacio (Jönsson et al. 2008) | Cuidar · Tonel |
| el rotífero | *Philodina roseola*, bdeloideo (0,4 mm) | volver a empezar tras una pausa larga | unos rotíferos despertaron tras 24 000 años en el permafrost (Shmakova et al. 2021) | Cuidar · Despertar |
| la esponja de vidrio (T75) | *Monorhaphis chuni*, espícula de hasta 3 m | la memoria larga: guardar lo vivido capa a capa | ~11 000 años, el animal más viejo conocido (Jochum et al. 2012); las espículas llevan la luz (Sundar et al. 2003) | Rastrear · Vidrio |
| la almeja de Islandia (T75) | *Arctica islandica*, 12 cm | guardarse a tiempo: el descanso que alarga la vida | «Ming», 507 años (Butler et al. 2013); se entierra con el metabolismo casi parado (Strahl et al. 2011) | Cuidar · Concha |
| el tiburón de Groenlandia (T75) | *Somniosus microcephalus*, hasta 6,4 m | esperar el momento: ir despacio para llegar lejos | ~400 años, el vertebrado más longevo (Nielsen et al. 2016); el pez más lento medido (Watanabe et al. 2012) | Rastrear · Siglos |
| el gusano de tubo (T75) | *Lamellibrachia luymesi*, de las filtraciones frías | cultivar con otros: la cooperación que dura siglos | 170–250 años (Bergquist, Williams y Fisher 2000); devuelve sulfato a sus bacterias por las raíces (Cordes et al. 2005) | Cuidar · Raíces |
| el nautilo | *Nautilus pompilius* | el equilibrio: subir y bajar sin esfuerzo | regula su flotación con las cámaras (Dunstan et al. 2011); un linaje de ~500 Ma | Impulso · Flotar |
| el gusano de Pompeya (T101) | *Alvinella pompejana*, ~10–13 cm, de las chimeneas negras | aguantar el calor: el cuidado mutuo que protege | la cola en agua de hasta 50 °C y la cabeza a ~22 °C (Ravaux et al. 2013; lo de 80 °C no se sostiene); un vellón de bacterias que alimenta con moco y lo protege (Grzymski et al. 2008) | Cuidar · Vellón |
| el celacanto | *Latimeria chalumnae*, «fósil viviente» | la paciencia: vivir despacio | se creía extinto hasta 1938; vive ~100 años y su gestación dura ~5 (Mahé et al. 2021) | Cuidar · Paciencia |
| la hallucigenia | *Hallucigenia sparsa*, Cámbrico (~508 Ma), extinta | mirar del derecho y del revés (corregir los errores) | la dibujaron del revés (Conway Morris 1977), le dieron la vuelta (Ramsköld y Hou 1991) y le encontraron la cabeza: pariente de los gusanos aterciopelados (Smith y Caron 2015) | Rastrear · Revés |

## Retirados (T75, D94: «deben seguir una temática»)

Fuera de `MAESTROS_S2`, de su morfología, su forma humana, sus conductas y su opción de hechizo (el motivo, también en
código: `RETIRADOS_S2`):

| Retirado (T72) | Motivo | Su opción de hechizo |
| --- | --- | --- |
| el anomalocaris | extinto sin descendientes vivos; la atención no es de la temática | Rastrear · Lentes, fuera |
| la opabinia | extinta sin descendientes vivos; la creatividad no es de la temática | Rastrear · Cinco, fuera |
| el paramecio | envejece y muere si no se conjuga; equivocarse no es de la temática | Impulso · Cilios, fuera |
| el xenofióforo | una célula que construye; su vida larga no está medida | Cuidar · Testa, fuera |
| el sifonóforo | una colonia que trabaja en equipo: no es de la temática | Rastrear · Colonia, fuera (la une a lo lejos ahora el Vidrio) |
| el cangrejo yeti | cultiva su comida pero vive pocos años (la cooperación la enseña el gusano de tubo) | Cuidar · Huerto, fuera |
| el gusano de tubo gigante (*Riftia*) | crece deprisa y vive poco: lo sustituye su pariente de las filtraciones frías, que vive siglos | Cuidar · Simbiosis → Raíces |

Datos: `aerial-sanctuary/data/maestros.ts` `MAESTROS_S2` (su orden es su asiento en el comedor: el maestro k del 2 toma
el del maestro k del 3, y 14 ≤ 17; el área, su jornada diaria aleatoria, D148). Morfologías nuevas: `fauna/data/morfologia/santuario2-mas.ts`; conductas (cinco
cada uno, D22): `conductas-s2-mas.ts`.

### Lo que enseña cada uno (D53: ninguno nuevo, una opción)

Como los maestros del 1 (T69), cada uno enseña **una opción de un hechizo que ya existe** (`MaestroDef.hechizo`,
`magia/data/hechizos.ts` `m2`, santuario 2), ligada a su rasgo (T75): **Rastrear** · Revés (la hallucigenia, todos a
120 m), Vidrio (la esponja de vidrio: su luz por un hilo de vidrio, integrantes a 600 m), Siglos (el tiburón de
Groenlandia: animales en el agua fría y oscura, a 800 m); **Impulso** · Chorro (el pulpo, nada ×2), Flotar (el nautilo,
nada ×1,5); **Cuidar** · Regenerar (la hydra, forma), Renacer (la medusa inmortal, forma), Mitad (la estrella de mar,
compañía), Tonel (el tardígrado, calma), Despertar (el rotífero, forma), Concha (la almeja de Islandia, calma), Raíces
(el gusano de tubo, compañía), Vellón (el gusano de Pompeya, calma; T101: sustituye a Azul, del cangrejo herradura) y Paciencia (el celacanto, calma). T75 quita las
siete opciones de los retirados y añade seis: el total de opciones del 2 baja de 15 a 14.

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
el pulpo, la estrella de mar, la esponja de vidrio, la almeja de Islandia, el tiburón de Groenlandia, el gusano de
tubo, el nautilo, el celacanto y el gusano de Pompeya (T101), 60 m; la hallucigenia, 20; la hydra, 16; la medusa inmortal,
3,6; el tardígrado y el rotífero, 2 (T75). Los maestros son los gigantes del 2; su fauna, no: va al doble de su tamaño
real (reglas.md §6.3, [santuario2.md](santuario2.md)). Caben en la esfera de agua (radio 1025 m) y nadan fuera de las burbujas. La forma humana de los nuevos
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

Y los demás (`criatura-humana.ts`, el mismo armazón y `insectoHumano`; en los pisos, como todos, **1,85 m**):

- **el rotífero**: la corona de dos ruedas de cilios, dos manchas rojas, los trofos y el pie con espolones;
- **el nautilo**: la concha de cámaras a la espalda, la capucha, los ojos de agujero y los tentáculos;
- **la medusa inmortal** (T75): la campana transparente como un casco azul, el estómago rojo en el pecho y los
  tentáculos finos colgando del borde; sin ojos (los bulbos naranjas del borde);
- **la estrella de mar** (T75): crema azulada con manchas pardas, el disco a la espalda con tres brazos cortos que
  vuelven a crecer (sus otros cuatro son los brazos y las piernas), espinas, la madreporita naranja en la cabeza y una
  mancha ocular roja en la punta de cada mano;
- **la esponja de vidrio** (T75): el cuerpo poroso color arena, sin ojos, el ósculo en la coronilla y la espícula de
  vidrio, larga como un bastón, atravesándole la espalda;
- **la almeja de Islandia** (T75): las dos valvas casi negras con sus anillos a los costados como una armadura, la
  charnela sobre la cabeza y los dos sifones bajo la cara; sin ojos;
- **el tiburón de Groenlandia** (T75): gris pardo y macizo, la cabeza roma con los ojos pálidos y el copépodo que le
  cuelga de cada uno, las branquias, la dorsal y la cola;
- **el gusano de tubo** (T75, *Lamellibrachia*): el penacho rojo en lugar de pelo, sin ojos ni boca, el tubo pardo con
  sus anillos por la espalda y las raíces al final de la cola;
- **el gusano de Pompeya** (T101): las cuatro branquias rojas en lugar de pelo, sin ojos, el vellón blanco de bacterias
  por la espalda y su tubo al final de la cola (fijo de su especie: en su tiempo libre va al fondo);
- **el cangrejo herradura** (hoy el emblema, en su forma humana): la herradura a la espalda, los ojos compuestos, las
  quelíceras y el telson;
- **el celacanto**: azul con manchas blancas, la cabeza de pez, la dorsal, la cola y las aletas lobuladas.

En vivo (iPhone 13, T72, antes de T75): los maestros con forma humana a la mesa del comedor (el cangrejo yeti, hoy
retirado, peludo, a la derecha).

![Maestros humanos en el comedor](../screenshots/s2t72-maestros-humanos.jpg)

T75 (iPhone 13): la medusa inmortal y la estrella de mar, como criatura y en forma humana (galería `?morfologia=`), y
en vivo la medusa inmortal con su forma humana en el gimnasio de su burbuja.

![Medusa inmortal y estrella de mar](../screenshots/s2t75-medusa-estrella.jpg)

## Su forma de especie (`fauna/data/morfologia/santuario2.ts`, plan «segmentado»)

T75: la **medusa inmortal** (campana, manubrio rojo, 16 tentáculos con sus bulbos), la **estrella de mar** (disco y siete
brazos de largos distintos sobre pies ambulacrales, con su mancha ocular en la punta), la **esponja de vidrio** (la
espícula de 3 m clavada en el fondo y el cuerpo poroso arriba, con el ósculo), la **almeja de Islandia** (dos valvas con
anillos, el pie y los sifones), el **tiburón de Groenlandia** (un pez del armazón de `pez`, con el copépodo en el ojo) y
el **gusano de tubo de las filtraciones frías** (tubo, penacho, obturáculo y raíces), en `santuario2-mas.ts`, con
cuatro medidas citadas cada una; cinco conductas cada una en `conductas-s2-mas.ts` (la medusa vuelve a ser pólipo, la
estrella se parte en dos y rehace los brazos, la almeja se entierra y se cierra…). Los fijos de su especie (la esponja
y el gusano de tubo: `MaestroDef.fijo`) no nadan en su tiempo libre: van al fondo.

Morfologías anteriores con sus medidas y fuentes: la **hydra** (columna, hipostoma, 6 tentáculos), el **tardígrado** (4
segmentos, 4 pares de patas lobópodas con garras dobles, estiletes), la **hallucigenia** (7 pares de patas con garras, 7
pares de espinas, 3 pares de tentáculos en el cuello, ojos y boca con dientes: Smith y Caron 2015) y la fauna abisal.
El pulpo es el de la librería (`pulpo.ts`, ahora del santuario 2). Gestos del plan «segmentado» en `gestos-s2.ts` (onda
metacrónica de las patas, ondulación del tronco, tentáculos que se mecen, la boca que se abre). Cada una con sus cinco
conductas o más (D22, `conductas-s2.ts`; las de la hallucigenia que no se saben, como supuesto).

## Su jornada: la de los maestros del 3, con los datos del 2

La misma clase (`application/maestros.ts` `Maestros`, `plan.nivel`): **duermen y descansan en su cama** (T77, D98), una
plaza de abajo de una litera de los aposentos de la Residencia (la cima de Ciencias, en su burbuja), a talla humana y en
su forma humana (`sitio-aula.ts` `camasEnResidencia`; el pulpo es uno de ellos; T101: y, detrás de ellos, el emblema del 2, el cangrejo
herradura, en su forma humana: `EMBLEMA_S2`, que aprende y no enseña); desayunan, comen y cenan en el comedor y hacen el yoga, el entreno y el aula según su
**jornada diaria aleatoria** (T112, D148: `rotacion.ts` `JORNADA_S2`, del módulo común `modules/jornada`;
[misiones-y-jornada.md](misiones-y-jornada.md) §5), a talla humana: a una misma hora repartidos por la sala de yoga, el
gimnasio, la calistenia y el aula, y con otros compañeros cada hora y cada día (antes iban en dos grupos fijos de 7 y 6,
siempre juntos). En el comedor, el maestro k del 2 toma el asiento del maestro k del 3 (`rotacion.ts` `enLugarDe`:
nunca están a la vez). Irosene y Lizmibet, el personal de la planta, entran en el modelo con su turno fijo allí. **No dirigen puestos**: los encargados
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
- Hecho en T77 (D98): ya no duermen en los rellanos a su talla gigante, sino en las literas de la Residencia a talla
  humana. Los dormitorios y el comedor del 2 son los del santuario 1 que tiene la nave: 30 aposentos con literas de 8
  (240 plazas) y el comedor para 30, para los 12 residentes y los 14 maestros (`camas.test.ts`).
- El autosustento y la excavación bajo el fondo (T65) pueden cambiar la esfera: el fondo que exploran y donde andan los
  isópodos es la pared de la esfera (`L.hollow.recinto`).
