# El dragón: el protector del santuario 3 (fase 1)

> **2026-12-14 (T104, D134, D135)**: Berón (2026-12-14): «el dragón de drones no lo veo como dragón, vamos a cambiar el
> approach, primero crear un dragón realista y su migración a drones se vuelve fase 2»; «los protectores deben tener un
> tamaño similar entre sí… deben crecer para estar a la par con la anaconda». Hecho: un dragón de carne, escamas,
> cuernos, cuatro patas y alas de membrana, tan largo como la anaconda del 1 (3,57 km de cabeza a cola), que ronda el
> reino de las nubes aleteando y planeando y descansa planeando dormido en lo alto. Los 48 drones de T94 pasan a fase 2
> ([dragon-drones.md](dragon-drones.md)). Plan: [plan-2026-12-14.md](../plan-2026-12-14.md).

> **2026-12-14 (T114, D149)**: Berón: «el dragón debe representar al aire y nubes, te paso imágenes donde también
> resalta que es eléctrico». Hecho: la misma anatomía, talla y ronda, con el cuerpo **de nube** y **rayos** (ver
> [§Su aspecto](#su-aspecto-de-nubes-y-eléctrico-d149-t114)). Lo de carne y escamas de abajo es su esqueleto.

![El dragón de nubes desde la isla: cabeza con cuernos y ojo que brilla, bigote de luz, el cuerpo de bultos de cúmulo y un rayo que le cruza el lomo y lo alumbra por dentro](../screenshots/t114-dragon-nubes-rayo.jpg) ![El dragón de nubes en su ronda junto a las columnas de los molinos, con un rayo entre las alas](../screenshots/t114-dragon-nubes-molinos.jpg)

![El dragón de perfil desde la cima de Ciencias, a ~5 km: cabeza con cuernos, cuello largo, cresta dorada, cuatro patas recogidas, el ala de membrana alzada y la cola larga](../screenshots/t104-dragon-protector.jpg) ![El mismo, a media batida: el ala de membrana tendida entre el brazo y tres dedos largos](../screenshots/t104-dragon-ala.jpg)

## Qué es real y qué es ficción

| Qué | Valor | Etiqueta y fuente |
| --- | --- | --- |
| La forma: cuatro patas, alas de murciélago, escamas, cuernos, cola larga | el dragón de la heráldica y el arte europeo (con dos patas sería un guiverno) | **ficción** (folclore): Wikipedia «European dragon»; Fox-Davies, *A Complete Guide to Heraldry*. Seis miembros: ningún vertebrado los tiene |
| Largo de cabeza a cola | 11 m (5 m de hocico a cadera, 6 m de cola) | nuestro, sobre el cuello y la cabeza de más de 3 m del *Quetzalcoatlus* |
| Masa | 250 kg | **real**: *Quetzalcoatlus northropi*, 200–250 kg (Paul 2002; Wikipedia «Quetzalcoatlus») |
| Envergadura | 12 m | **real** (10–11 m: Witton et al. 2010, Padian et al. 2021, Paul 2022); un metro más por las cuatro patas (nuestro) |
| Alargamiento del ala | 8,1 → 17,8 m² de ala, 138 N/m² de carga alar | **real** (el de los azdárquidos, como las cigüeñas) |
| Músculo de vuelo | 20 % de su masa (50 kg) sobre la quilla del esternón | **real**: hace falta ~16 % para despegar (Marden 1987, *J. Exp. Biol.* 130: 235–258); nuestro el 20 % |
| Velocidad mínima y de crucero | 11,9 m/s (CL máx 1,6) y 17,8 m/s (1,5 veces la mínima) | **real** el método (Pennycuick 2008, *Modelling the Flying Bird*); el *Quetzalcoatlus* llegaba a 130 km/h (Habib y Witton 2010) |
| Aleteo | 0,81 Hz | **real**: alometría de Pennycuick 1996 (*J. Exp. Biol.* 199: 1613–1618) con su masa, envergadura y área |
| Despegue | salto con las cuatro patas, como con pértiga | **real** en los pterosaurios (Habib 2008, *Zitteliana* B28: 159–166) |
| El ala | membrana (patagio) entre el brazo, el antebrazo y tres dedos largos, hasta el flanco | **real** la de los murciélagos (los pterosaurios la tendían de un solo dedo) |
| Que vuele a 40 km | el aire allí tiene 0,004 kg/m³: nada vuela | **ficción**, como la membrana de 1 atm del reino; sus cuentas, al nivel del mar |
| Que proteja el reino | su ronda | **ficción** (D121, D135) |

Datos: `aerial-sanctuary/data/dragon.ts` (`DRAGON_REAL`, `VUELO_REAL`); cuentas puras: `domain/dragon.ts`
(`areaAlar`, `cargaAlar`, `velocidadMinima`, `aleteoPennycuick`, `froude`).

## Su tamaño: la regla de los protectores (D134)

`fauna/domain/protector.ts`: `LARGO_PROTECTOR` es la anaconda adulta (4,6 m) a la escala de los emblemas (×776):
**3 569,6 m**. Cada protector se dibuja con `escalaProtector(su largo real)`, y `aLaPar` comprueba que no se aparta más
del 15 % (nuestro). El dragón: 11 m × **324,5** = 3 569,6 m de cabeza a cola, **3 894 m** de envergadura, 276 m de
pecho. El kraken del 2 (T103) usa la misma regla.

**Se mueve como un gigante** (semejanza de Froude, nuestro: lo que es k veces más grande y se mueve «como él» va √k más
rápido y aletea √k más despacio): 17,8 × √324,5 = **321 m/s** de crucero y **un aletazo cada 22 s**.

## D143 (T109, 2026-12-14): en la isla, alrededor de las columnas

> Berón, 2026-12-14: «el dragón tendría que ir en la isla pues su deber es proteger que ningún ave vaya hacia los
> molinos, por eso los rodea».

![La isla bajo su cielo cubierto: las columnas de los molinos con sus hélices y, a la derecha, el ala del dragón en su ronda](../screenshots/t109-isla-cielo-cubierto-dragon.jpg)

- **Por qué en la isla** (nuestro): a 40 km no hay aves (la más alta, 11,3 km: Laybourne 1974) ni aire que aguante un
  volador; en la isla están las aves (la fragata grande sube hasta ~4 km: Weimerskirch et al. 2016, *Science* 353: 74) y
  las columnas de los molinos, que suben del mar por todo su cielo con sus hélices a ~10 km. El reino ya no tiene dragón.
- **Su ronda en la isla** (`data/dragon.ts` `rondaDragonIsla`, `RONDA_ISLA`): calculada de las columnas tal como se
  construyen (los troncos de los 7 molinos y de las 6 columnas del reino, y sus 7 hélices): lo más lejano + media
  envergadura + medio pecho + 250 m (~3,5 km del centro); a **600 m** de la escena (5,4 km a 1:9: la mitad del cielo bajo
  la base de las nubes, 1 200 m), sobre la franja de las aves (444 m a 1:9) y bajo las hélices.
- **El techo bajo** (nuestro): las alturas de la isla van a 1:9 y su cuerpo no (3,9 km de alas bajo 1 200 m de cielo):
  aletea corto (0,12 rad en vez de 0,6) y gira casi plano (0,1 rad), y descansa 100 m más alto; las puntas de sus alas
  nunca tocan las nubes ni el mar (prueba).
- La esquina dice «de ronda alrededor de las columnas de los molinos…» en la llegada de la isla, adonde lleva su ficha.

## Su ronda y su día (nuestro)

`domain/dragon.ts` (`planRonda`, `estadoDragon`, `puntosDragon`) y `data/dragon.ts` (`obstaculosReino`, `rondaDragon`):

- **La ronda se calcula del reino tal como es**, nunca a mano: todo lo del reino (pisos, aguas y sólidos de su zona, los
  molinos-árbol con sus hélices, el lanzacohetes-árbol, las nubes bajo los pisos, las esferas y la de la abeja) es un
  cilindro en el plano (sus columnas bajan a lo oscuro); el radio es lo más lejano (hoy ~2,5 km del centro) más media
  envergadura, medio pecho y 250 m de margen: **~4,86 km**. Si otro agente (T106) mueve o hace crecer un edificio, la
  ronda se abre sola (prueba). Su altura, 300 m sobre lo más alto del reino (~908 m de la escena): desde los pisos se ve
  contra el cielo negro, un poco sobre el horizonte.
- **Ronda** (8 min): una vuelta cada ~95 s, en sentido antihorario, con su derecha hacia fuera e inclinado hacia dentro
  en el giro (hasta 0,35 rad); **tres aletazos y 40 s de planeo** (el vuelo a ratos de las aves grandes).
- **Descanso** (4 min): sube 500 m y **planea dormido**, sin batir las alas, a 0,8 de su crucero, como la fragata de
  Galápagos, que duerme en vuelo a ratos de segundos (Rattenborg et al. 2016, *Nature Communications* 7: 12468). No se
  posa en el reino: nada allí lo aguanta (nuestro; posarse en la isla, más adelante).
- Al abrir el reino está de ronda. La cámara del reino ve hasta ~10 km (antes 7 km) para verlo entero.
- En la cima de Ciencias (donde lleva su ficha) la esquina dice qué hace: «El dragón: de ronda alrededor del reino,
  batiendo las alas», «…planeando», «descansa: planea dormido en lo alto, como la fragata».

## Su aspecto: de nubes y eléctrico (D149, T114)

Referencias de Berón: [dragon-nubes-1.jpg](referencias/dragon-nubes-1.jpg), [dragon-nubes-2.jpg](referencias/dragon-nubes-2.jpg)
(un dragón de cúmulos blancos con cuernos, alas de murciélago, ojos que brillan, relámpagos que lo cruzan y bigotes de luz).

| Qué | Cómo | Etiqueta y fuente |
| --- | --- | --- |
| Su cuerpo | Cada bloque de su esqueleto (salvo ojos, párpados, nariz y lengua) se rellena de **bocanadas redondas** que lo siguen al aletear: rejilla del tamaño del grosor del bloque, movidas al azar determinista, grises abajo y blancas arriba; las grandes echan 2 bultos de **coliflor** encima. ~1 400 en total | **real** la nube: cúmulo congesto que crece a cumulonimbo (OMM, Atlas Internacional de Nubes, «Cumulus congestus», «Cumulonimbus»); **ficción** que tenga forma de dragón |
| Sus rayos | Cada ~4 s de media (al azar, determinista del reloj), un **destello de 0,2 s con 3–4 golpes**; cada golpe luce ~0,06 s en pantalla. Dos rayos quebrados (desplazamiento del punto medio, con 2 ramas) por caminos de su cuerpo: de ala a ala, del cuello a la cola, del ala al lomo… | **real**: ~3 de cada 4 rayos son intranube; el canal, ~30 000 K; cada golpe dura ~30 µs y el destello ~0,2 s con 3–4 golpes (NOAA NSSL, «Lightning Basics»; NOAA NWS; Rakov y Uman 2003). ~15 por minuto, como una tormenta activa (Williams et al. 1999: hasta >60/min): **nuestro** |
| La luz por dentro | Mientras luce, la nube se ilumina alrededor de los rayos (radio 0,35 L ≈ 570 m) | lo que se ve en un cumulonimbo de noche; **nuestro** el radio |
| Ojos y bigotes | Ojos blanco-amarillos con halo; dos bigotes de luz desde el hocico, hacia atrás, que ondean | **ficción**, de las imágenes |

Datos: `modules/nubes/data/rayos.ts` (`RAYOS_REAL`, `RAYOS_DRAGON`); puro: `modules/nubes/domain/cuerpo-nube.ts`
(`bocanadasDeBloque`) y `domain/rayos.ts` (`destelloEn`, `rayoQuebrado`); dibujo `adapters/three/cuerpo-nube.ts`
(`CuerpoNube`). La librería lo marca con `aspecto: "nube-electrica"` en `morfologia/dragon.ts`, y `FiguraMorfologica` lo
dibuja así en todas partes: en la isla, en la galería de morfología y en el **Cambio de forma** (allí, con un 30 % del
color de ella en la nube).

**Rendimiento en el móvil** (nuestro): las bocanadas, **1 malla instanciada** (icosaedro de 80 triángulos: ~110 000
triángulos, medido en vivo); ojos, halos, rayos y bigotes, 4 mallas instanciadas pequeñas; **ninguna luz de escena**: el
destello es un punto que el sombreado de la nube suma a su brillo (una luz nueva recompilaría todos los materiales de la
isla). LOD: a más de 6 L (~10 km) bultos de 20 triángulos; a más de 14 L (~23 km), un bulto por bloque. Para las
pruebas en vivo: `codeshipS3.dragon.nube.verDestello(t)` congela el primer destello desde `t`.

## Su cuerpo en la librería (morfología)

`fauna/data/morfologia/dragon.ts` (`DRAGON`, id `dragon`, santuario 3): el cuadrúpedo de `vertebrado.ts` con cuello
largo de azdárquido (0,38 L), pecho hondo con la quilla, cola de 8 tramos, cuernos de 3 tramos, cresta dorada por el
cuello, el lomo y la cola, garras, pupila vertical, vientre de escamas claras; y **las alas** (`ALA_DRAGON`): brazo,
antebrazo, pulgar con garra y tres dedos largos (papeles nuevos `ala-brazo` y `ala-dedo`), cada uno con su membrana
detrás (10 en total). La prueba mide 11 m, ~12 m de alas y un área de ala dentro del ±30 % de sus cuentas.
`poseVueloDragon` lo pone en vuelo (alas a la altura que da el batido, patas recogidas atrás, cuello y cola rectos);
`gestos.ts` lo usa en «Volar» y «Planear» y, en tierra, pliega las alas a lo largo del flanco.

Sus **cinco conductas** (`conductas-dragon.ts`): despega de un salto a cuatro patas (Habib 2008), caza a pie como una
cigüeña gigante (Witton y Naish 2008), duerme planeando (Rattenborg 2016), ronda su territorio y echa al rival (nuestro)
y entierra sus huevos de cáscara blanda (Wang et al. 2017, *Hamipterus*). Es forma del **Cambio de forma** («Dragón», en
Alturas) y vuela batiendo las alas.

## En el Mapa

«**El dragón (protector)**», en el reino, con su ficha (su cuerpo real, sus cuentas y qué es ficción). Su «Ir» lleva a la
cima de Ciencias, desde donde se ve su ronda alrededor.

## Código

| Archivo | Qué |
| --- | --- |
| `fauna/domain/protector.ts` | La talla común de los protectores (D134) |
| `aerial-sanctuary/domain/dragon.ts` | Biomecánica, Froude, la ronda y el estado en cada momento (puro) |
| `aerial-sanctuary/data/dragon.ts` | `DRAGON_REAL`, `VUELO_REAL`, `ESCALA_DRAGON`, `RONDA_DRAGON`, lo que la ronda evita y la ficha (la llama `data/layout.ts`) |
| `fauna/data/morfologia/dragon.ts`, `conductas-dragon.ts` | Su cuerpo, sus poses de vuelo y sus conductas |
| `adapters/three/s3-dragon.ts` | `DragonVista`: la figura a su escala, volando su ronda |
| `adapters/three/cuerpo-nube.ts`, `modules/nubes/domain/cuerpo-nube.ts`, `domain/rayos.ts`, `data/rayos.ts` | D149: su cuerpo de nube, sus rayos y lo real en que se apoyan |
| `src/aerial-sanctuary.ts` | Lo crea en el reino, lo mueve cada fotograma y lo da en `codeshipS3.dragon` |

Pruebas: `nubes/domain/cuerpo-nube.test.ts`, `nubes/domain/rayos.test.ts`, `adapters/three/cuerpo-nube.test.ts` (D149), `fauna/domain/protector.test.ts`, `domain/dragon.test.ts`, `data/dragon.test.ts` (talla, biomecánica, la ronda
con el reino de verdad sin tocar nada, que se abre si algo crece, la ficha), `morfologia/dragon.test.ts`, inventario §17.

## Para después

- Fase 2: migrarlo a los drones ([dragon-drones.md](dragon-drones.md)).
- Posarse de verdad (en la isla, bajo las nubes) y acudir a la puerta del mar de nubes o adonde esté ella en peligro.
- Un modelo más fino (la fase 2 de la morfología, con Blender); fuego: no (ficción sin base).
