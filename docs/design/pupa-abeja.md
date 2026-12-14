# La abeja gigante del santuario 3: nace en su esfera y su vida de miembro

> **2026-12-14 (D145, T111): la esfera es su vientre.** Cumple la regla común de los vientres
> ([emblemas-y-protectores.md](emblemas-y-protectores.md#los-vientres-d145-t111); `VIENTRE_ABEJA` en
> `data/pupa-abeja.ts`): dentro, el huevo, la larva, la prepupa y la pupa en su celda; **nace** cuando la adulta emerge
> (día 19), no cuando eclosiona el huevo, porque la larva nunca sale de su celda (nuestro, argumentado allí); entonces
> sale enseguida por la bruma, ya de su talla. Solo se corrigió su letrero al nacer, que aún decía «sale del agujero
> negro… a la pared de la nave».

> **2026-12-13 (D128, T99, hecho):** la abeja va a la **escala común de los emblemas** (`fauna/domain/emblema.ts`
> `ESCALA_EMBLEMA`, ×776, la del cerdo y el cangrejo herradura): una obrera real de 10,7 mm → **~8,3 m**
> (`data/pupa-abeja.ts` `LARGO_ABEJA`, `PUPA_RULES.r` sale de ella). Donde abajo dice ~86 m, hoy son ~8,3 m. Su esfera (1,3 largos de radio) mengua con ella. [emblemas-y-protectores.md](emblemas-y-protectores.md).

> **2026-12-13 (T94, D120; Berón 2026-12-12: «la abeja nace en una esfera blanquecina transparente» para ver todas sus
> fases)**: hecho. Su nube se quitó; en su sitio del reino de las nubes (junto a la cima de Ciencias, `NUBE_ABEJA` guarda
> el lugar) hay una **esfera de bruma blanquecina y translúcida** (`ESFERA_ABEJA`, `esferaAbeja`, `data/pupa-abeja.ts`):
> de 1,3 largos de abeja de radio (con la escala común, T99: ~11 m),
> más lechosa hacia el borde y casi clara en el centro (Fresnel; `s3-bee-pupa.ts` `esferaLechosa`). Ficción (nuestro).
> - **Dentro se ven todas sus fases** (huevo, larva, prepupa, pupa, adulta; *Apis*, reales: tablas de abajo): en el centro
>   de la esfera, su celda de cría de cera translúcida con su borde (`celdaEnEsfera`), la boca hacia la cima de Ciencias y
>   35° arriba, para que desde allí se vea dentro (una celda real va casi horizontal: nuestro). El dibujo de la celda ya
>   mira a donde apunta su eje (antes solo al norte o al sur).
> - **Al nacer** sale por la boca, **atraviesa la bruma** y se agarra a la esfera **por fuera**, cabeza arriba, donde
>   reposa y duerme (`esferaDeReposo`; `domain/abeja-miembro.ts` `flancoDeEsfera`: en el ecuador, mirando al cielo
>   abierto; llena una vuelta, la de arriba y la de abajo hasta 60°; llena la esfera, un paso más afuera).
> - Los vuelos del reino la rodean (`esfera-abeja` en `obstaculos`). El Mapa dice «La abeja: nace en su esfera» y su «Ir»
>   sigue llevando al rellano de la cima. Su jornada dice «su esfera» donde decía «su nube».
>
> ![La esfera blanquecina de la abeja en el reino, con su celda de cera y la prepupa dentro](../screenshots/s3t94-abeja-en-su-esfera.png)
>
> Lo de abajo (la nube, D64) es la historia.

> **2026-12-11 (T65)**: Berón (D64): «los insectos gigantes pertenecen al aire por lo cual se quedan en sanctuary3, ahora
> la abeja pasaría a nacer en una nube». La abeja vive en el **santuario 3, sobre las nubes**, y en el 2 (la nave bajo el
> fondo del mar) ya no aparece: ni su área, ni su mirador, ni su jornada (`aerial-sanctuary.ts` no la crea en el nivel 2).
> - **Su nube** (`NUBE_ABEJA`, `data/pisos-nube.ts`): un **cúmulo congesto** (la clase es real, WMO) en el centro del
>   anillo de los pisos, que se ve desde todos ellos. Tiene 280 m de alto, la cima a 480 m (sobre los pisos, de 330 a 400 m,
>   y bajo la cima de la montaña, de 520 m) y un cuerpo de 110 m de radio. La dibuja la misma forma de cúmulo que la de cada
>   piso, más honda (`cieloSobreLasNubes`, `torres`). Los vuelos del 3 la rodean (`nube-abeja` en `obstaculos`).
> - **Nace dentro de ella** (`celdaEnNube`): es la misma celda de obrera a su tamaño (~86 m de abeja), con su desarrollo
>   real escondido en la nube. La boca mira a la cima de Ciencias (el piso más cerca del despegue) y 35° arriba, 30 m
>   dentro del flanco. Al nacer sale de la nube y va a su flanco (`bajadaAbeja`, la curva de antes, ahora llegando desde
>   fuera).
> - **Reposa y duerme agarrada al flanco de su nube** (`nubeDeReposo`; `domain/abeja-miembro.ts` `flancoDeNube`):
>   cabeza arriba, mirando hacia fuera, a 100 m bajo la cima y, nunca en el suelo. Las siguientes van al lado, a 1,4
>   largos; cuando se llena una vuelta, la siguiente va más abajo. Que una nube la sostenga es ficción, como las nubes
>   de los pisos (D62).
> - **Su jornada en el 3**: vigila alrededor de su nube, sobre la cima, y carga hasta el despegue de la montaña. Los
>   puestos, la clase y su forma humana no cambian.
> - **Mapa**: «La abeja: nace en su nube». Su «Ir» lleva al rellano de la cima de Ciencias, de cara a la nube.
> - El agujero negro sigue en la nave del 2 con su tamaño (D58), y `celdaEnAgujero` y `paredDeReposo` siguen en el
>   código. Lo de abajo es la historia hasta T57.
>
> ![La abeja agarrada al flanco de su nube, entre los pisos del 3](../screenshots/s3t65-abeja-en-su-nube.png)

> **2026-12-11 (T57)**: Berón (D55): «el panal me parece que pedí que se quitase; la abeja debe nacer del agujero negro»;
> (D56) «también se pueden quitar momentáneamente los árboles colosales»; (D58) «como la abeja nacerá del agujero negro,
> supongo que deberá ser mucho más grande, ¿no?». **Sin panal ni árboles** (banderas para volver: `PANAL.activo` en
> `data/pupa-abeja.ts`, `ARBOLES_COLOSALES.activos` en `data/arboles-colosales.ts`). El agujero negro crece a una sombra de
> **90 m de radio** (`AGUJERO_NEGRO_TALLA`, `data/agujero-negro.ts`; la abeja mide ~86 m), una bola negra opaca.
> - **Nace del agujero negro**: su celda de cría (la misma: una celda de obrera a su tamaño) está **dentro de la sombra**
>   (`celdaEnAgujero`, `CUNA_AGUJERO`): girada 35° hacia arriba desde el sur, su boca a 1 m del borde de la sombra
>   contando el radio de la celda; su desarrollo real (huevo, larva, prepupa, pupa) pasa dentro, sin verse. Al nacer sale
>   por la boca, **sale del agujero negro** hacia las compuertas y vuela (`bajadaAbeja` → `salidaDelAgujero`: una curva
>   cúbica, cada vez más lejos del centro, sobre el lago y lejos de las esferas-piso) a su sitio en la pared.
> - **Reposa y duerme en la pared de la nave** (`paredDeReposo`, `REPOSO_ABEJA`; `domain/abeja-miembro.ts`
>   `paredDeNave`): agarrada cabeza arriba a la roca de la pared, al suroeste (−140°), a 0,65 de su largo sobre el lago;
>   las siguientes, a su lado, a 1,4 largos. Ahí duerme, come, descansa y baila (`SITIO_ABEJA`: «pared»); **nunca en el
>   suelo** (D20). Nuestro: Berón puede preferir otro sitio (sin panal ni troncos, la pared es la superficie vertical que
>   queda; real, la abeja reposa colgada a lo largo de la vertical).
> - Los vuelos de la nave rodean el agujero negro (una bola de 163 m, `obstaculosVuelo`) en vez del panal; el Mapa dice
>   «La abeja: nace del agujero negro» y su «Ir» sigue llevando al mirador del borde del túnel sur.
> - Lo de abajo (el panal, la raíz de su cedro) es la historia hasta T52; con las banderas a `true` vuelve.
>
> ![Desde el borde del túnel sur: el agujero negro, 180 m de sombra](../screenshots/s3t57-agujero-negro-desde-compuerta.png) ![La abeja recién nacida sale del agujero negro](../screenshots/s3t57-abeja-sale-del-agujero-negro.png) ![Reposa agarrada a la pared de la nave, cabeza arriba, junto a otra](../screenshots/s3t57-abeja-reposa-en-la-pared.png)

> **2026-12-10 (T49)**: Berón (D41): «la abeja puede tomar los 1,85 de los demás insectos; dije pequeña porque la
> estaba comparando con su tamaño natural». En su forma humana mide **1,85 m, como los maestros**: `TALLA_ABEJA_HUMANA`
> toma la talla humana común (`magia/domain/talla.ts` `TALLA_HUMANA`, la misma de `TALLA_PUESTO`), no un número suyo.
>
> ![La abeja en su forma humana (1,85 m) junto a un maestro](../screenshots/s3t49-abeja-185-junto-maestro.png)

> **2026-12-09 (T44)**: Berón (D34): «la abeja ya nace como una hechicera nivel 3, de modo que es tan inteligente que
> puede transformarse en su forma humana pequeña y entrar en las clases y demás pisos, y cumple una jornada; no hace
> falta que nadie le enseñe a comportarse porque ya nace sabiendo hacer todas las tareas y hechizos del santuario 3».
> **Sin lecciones** (fuera `data/abeja-lecciones.ts`, el botón «Enseñar a la abeja…» y el maestro que se cernía ante su
> tronco): al nacer su grimorio tiene **los 24 hechizos del santuario 3** del catálogo (desde T56, los 10 del catálogo enteros, con todas sus opciones) y sabe los 13 puestos. **Cumple una
> jornada** como un integrante más: en sus puestos (rotan, D1) y en la clase del aula del campus, **en su forma humana**
> (1,85 m desde D41, como los maestros; en T44, 1,5 m; con el hechizo de forma humana de los maestros, D7); el resto, como abeja: duerme en su panal, come y
> descansa en la raíz de su cedro de la pared, vigila, carga y baila. Más abajo, «La hechicera de nivel 3».

![La abeja n.º 1 en su forma humana pequeña (1,5 m, T44; hoy 1,85 m), en el puesto 1 (reconocimiento médico), junto a la entrenadora y el avispón](../screenshots/s3t44-abeja-forma-humana-puesto.png) ![Su tarjeta (botón naranja junto a ella): su grimorio de nivel 3](../screenshots/s3t44-abeja-grimorio-nivel3.png)

> **2026-12-09 (T25)**: Berón (D3, 2026-12-08): «la celda de la abeja pasa a ser un panal real, semitransparente para ver
> el desarrollo dentro»; (D13) «el panal puede ir a 90m supongo, lo que quiero es que sea visible desde la entrada»; (D20)
> «la abeja colosal se debería parar sobre el tronco de estos árboles». La celda suelta pasa a ser **un panal de cera de
> dos caras** que flota en el eje de la nave con **su celda de cría a 90 m** sobre el lago y **su cara hacia las
> compuertas**: se ve al salir de cualquier túnel. Celdas hexagonales reales (dos paredes verticales, subidas 13°), de
> cera semitransparente, con la miel operculada, el polen y celdas limpias alrededor de la cría; la pupa se ve dentro. Al
> nacer sale por la boca de su celda, rodea el panal y va a agarrarse al tronco del árbol colosal más cercano; duerme
> agarrada a la cara del panal. Antes (abajo) la celda flotaba a media altura (~512 m), boca abajo.
>
> **2026-12-07 13:15 (T16)**: Berón: «la abeja ya no va en la punta y pasa a estar en el centro vertical de la pirámide,
> flotando». La celda deja el vértice (y su pedúnculo de cera): **flota en el eje de la nave, a media altura entre la
> isla y el vértice** (~512 m), boca abajo, delante de Sagitario A\* visto desde la isla; sube y baja 1,2 m cada 14 s.
>
> **2026-12-07 (T8)**: Berón: «la abeja gigante debe seguir la lógica del pulpo: ¿cómo nace la abeja? Que se cree en una
> celda de miel en la punta de la pirámide y que salga desde allí hacia abajo… que luego sea miembro del santuario,
> entrenado para realizar tareas adecuadas a su tamaño». La celda ya no está de pie en la isla: **cuelga bajo el vértice**
> (bajo Sagitario A\*, en los 30 m que deja el cielo: `SKY.apexFreeM`), y en el centro de la isla queda su **posadero**.
> Antes: la pupa en el centro de la nave excavada (2026-11-28), sustituta del globo de nubes (2026-11-26).

![El panal visto desde el borde del túnel de la compuerta sur (T25)](../screenshots/s3t25-panal-desde-compuerta-sur.png) ![De cerca: la pupa de ojos rosados en su celda de cría, la miel operculada arriba](../screenshots/s3t25-panal-pupa-cerca.png) ![La abeja n.º 1 dormida, agarrada a la cara del panal junto a la celda de cría](../screenshots/s3t25-abeja-durmiendo-panal.png)

Antes: ![La celda vista desde abajo, volando: la pupa dentro](../screenshots/s3c-abeja-celda-movil.png) ![La abeja n.º 1 junto a su posadero, con «Enseñar a la abeja»](../screenshots/s3c-abeja-miembro-movil.png)

## Cómo nace (real, acelerado como el huevo del pulpo)

Una obrera de *Apis* pasa **3 días de huevo, ~6 de larva abierta y ~12 en la celda operculada** (prepupa y pupa): 21 días
en *A. mellifera* (Winston 1987, *The Biology of the Honey Bee*); en *A. cerana*, 19–20 (Oldroyd y Wongsiri 2006). Aquí
3 + 5 + 11 = 19 días (detalle por etapa más abajo), en los minutos del ajuste «Duración del desarrollo de la abeja».

1. **Su celda de cría está en el centro de la cara sur del panal** (T25), tumbada y subida 13° como una celda real de
   obrera (que el panal flote: ficción). El huevo de pie en el fondo, sobre el septo; la larva en C en el fondo;
   operculada al día 8 (su opérculo es translúcido para ver la pupa); la pupa tumbada con la cabeza hacia el opérculo.
2. **Emergencia**: roe el opérculo desde dentro (real, Winston 1987), **sale por la boca** a lo largo de su eje (hacia
   el sur), sigue un poco hacia fuera y **rodea el panal** a media abeja de su caja (en planta) hasta la **raíz larga** que
   un cedro de la pared baja hasta el lago, al suroeste (D44, T52: la corteza de pared más cercana a la cara sur del
   panal, `troncoDeReposo`; antes, el tronco del cedro del lago más cercano al centro), donde reposa (T38, D20;
   `bajadaAbeja` con su fin), siempre bajando y a más de 40 m de aire de las ramas de los demás árboles colosales
   (`PUPA_RULES.treeClear`, prueba). Sin árboles, acaba en la cara del panal, donde
   duerme. Una obrera recién nacida no vuela hasta sus vuelos de orientación: ficción.
3. Al posarse es **miembro del santuario** (aviso «Ha nacido la abeja gigante n.º 1…»). La celda queda **vacía una hora
   real** y la reina pone otro huevo (como el globo del pulpo); la etiqueta dice cuánto falta.

## Miembro del santuario (`domain/abeja-miembro.ts`, `application/abeja-jornada.ts`, `adapters/three/s3-abeja.ts`)

Lo común con el pulpo (número, nacimiento, edad, etapa, tamaño, vida) está en `fauna/domain/miembro-animal.ts`; la abeja
ya no usa sus lecciones (D34).

- **Su vida de obrera** (real; un día del santuario es un día suyo), por edades (Seeley 1982; Winston 1987, cap. 6):
  recién nacida (limpia celdas, días 0–3), nodriza (3–12), constructora (12–18), guardiana (18–21) y pecoreadora (21–).
  Vive **140 días**, lo de una obrera de invierno (las de verano, 5–6 semanas). **No crece**: un insecto sale de su
  última muda con su tamaño (real).
- **Su tamaño**: desde D128 (T99) la escala común de los emblemas: **~8,3 m** (×776, como el cerdo; su celda, de
  2,0 m de radio y 8,7 m de hondo). Antes, el de su celda de 21 m de radio, ~86 m (×8 000 aprox.; ficción).
- **Se guarda** en la partida del santuario 3 (`abejaK`, `abejas`: `saves/domain/aerial-state.ts`); las partidas de antes
  con `lecciones` se siguen leyendo (se descartan).
- Dibujada con la abeja de la librería de morfología (`fauna/data/morfologia`, *Apis cerana*) a su tamaño, con sus gestos;
  en su forma humana, la misma abeja como insecto-humano (`insecto-humano.ts`, como los maestros).

### La hechicera de nivel 3 (T44, D34)

- **Nace sabiéndolo todo** (ficción): su grimorio (`grimorioDeAbeja`) es el catálogo común (`magia/data/hechizos.ts`) con
  **todos los hechizos del santuario 3** conocidos (`HECHIZOS_ABEJA`: los de `santuario: 3`, sin copias): la talla, volar,
  **la forma humana** (desde T44 un hechizo del catálogo: el de los maestros, D7), los 17 de los insectos y los 4
  elementales: **24 hoy**; uno nuevo del 3 entra solo. Su nivel (`NIVEL_ABEJA = 3`) es el santuario cuyos hechizos sabe.
  Sabe además **todas las tareas**: puede llevar cualquiera de los puestos de la nave.
- **Sin lecciones**: nadie le enseña. Se quitaron sus 12 lecciones, el botón «Enseñar a la abeja…», su «día de cría» y
  el maestro que se cernía ante su tronco (`MaestrosPlan.abeja`, `Alumna`); las lecciones `abe-*` de los maestros también.
- **Su forma humana** (`TALLA_ABEJA_HUMANA` = `TALLA_HUMANA` de `magia/domain/talla.ts`: 1,85 m, la de los maestros en
  sus puestos y en el aula; D41, ficción; en T44 era 1,5 m): para entrar en un piso vuela como abeja hasta delante de él (`lejosDe`: su entrada,
  media abeja más afuera y alta sobre el agua, para que su cuerpo no se meta en el piso), lanza el hechizo de forma humana
  (1,5 s) mientras baja a la entrada encogiéndose, vuela a talla humana al borde del piso y anda por sus caminos hasta su sitio;
  al salir, al revés, y vuelve volando como abeja.

### Su jornada (`JORNADA_ABEJA`; horas: supuesto, sobre la de los integrantes, `domain/roster.ts`)

| Horas | Qué | Dónde y en qué forma |
| --- | --- | --- |
| 22–6 | dormir | agarrada a la cara de su panal, cabeza arriba (`suenoEnPanal`; Kaiser 1988, Klein et al. 2014) · abeja |
| 6–7, 11–12, 19–20 | comer | agarrada a la raíz de su cedro de la pared (D44), lame la mielada de la corteza (`troncoDeReposo`) · abeja |
| 7–8, 20–22 | vigilar | en círculos bajo el techo · abeja |
| 8–9 | bailar | la danza del meneo en el tronco (von Frisch 1967) · abeja |
| 9–11, 12–14, 15–16 | puesto | **en un puesto del entrenamiento**, junto a la entrenadora y el encargado (`sitioAbejaEnPuesto`: su sitio libre, apartado de ellos y de los sitios de la jugadora); **rotan** (D1, `puestoDeAbeja`: cada bloque otro, cada día los tres siguientes; en 4 días ha llevado los 10 de la nave; los del glaciar quedan fuera) · humana (1,85 m) |
| 14–15 | cargar | entre la raíz de su cedro y las bocas de los túneles · abeja |
| 16–18 | clase | **cada hora, el área que le da la rotación** (D45, T53: `areaDe`, con su grupo; el aula, la sala de yoga, el gimnasio o la calistenia; `areaDeAbeja`); en el aula un día **enseña** uno de sus hechizos (por turnos, todos) y otro es **alumna** (`claseDeAbeja`; D1: todos enseñan); en las demás, el yoga o el entreno · humana (1,85 m) |
| 18–19 | descansar | agarrada a la raíz de su cedro de la pared (D44), cabeza arriba · abeja |

- **Nunca se posa en el suelo como abeja** (T38, D20: `SITIO_ABEJA`: panal, tronco, aire o piso, nunca suelo); en los
  pisos anda en su forma humana, como los maestros a talla humana. Volando, **rodea el panal** (`rodeoPanal`).
- Un puesto sin sitio (o del glaciar) no la saca de la nave: descansa en su tronco y lo dice.
- **Su tarjeta**: junto a ella (a su largo y medio como abeja, a 5 m en su forma humana) la etiqueta dice quién es y qué
  hace, y el botón naranja abre su tarjeta (`.s3-abeja-card`): su etapa, su forma, qué hace ahora y su grimorio (icono y
  nombre; lo que hace, al tocarlo).
- Si el reloj salta (dormir, una prueba) aparece donde le toca (`saltar`).

## Dónde está el código

| Archivo | Qué |
| --- | --- |
| `fauna/domain/globe-embryo.ts` | Lo común del embrión con el pulpo: etapas, rampas y el reloj por minutos de un ajuste |
| `fauna/domain/miembro-animal.ts` | Lo común del miembro con el pulpo: edad, etapas, lecciones, día y turnos |
| `aerial-sanctuary/domain/abeja.ts` | El desarrollo: 18 etapas con su día, `beeAt(k)` (todo continuo), la salida y la bajada (`BEE_LIFE`), la hora vacía, `advanceBee`, `CELL` |
| `aerial-sanctuary/domain/abeja-miembro.ts` | Su vida de obrera, su grimorio de nivel 3, su forma humana (1,85 m, D41), su jornada, sus puestos que rotan y su clase |
| `aerial-sanctuary/application/abeja-jornada.ts` | Dónde está cada hora y en qué forma (`JornadaAbeja`), su sitio en cada puesto y en el aula, el hechizo de forma humana delante de cada piso |
| `aerial-sanctuary/data/agujero-negro.ts` | `AGUJERO_NEGRO_TALLA` (T57, D58): la sombra (90 m), el disco (155 m) y el alcance (163 m) del agujero negro |
| `aerial-sanctuary/data/pupa-abeja.ts` | T57: `PANAL.activo`, `celdaEnAgujero` y `CUNA_AGUJERO` (su celda en el agujero negro), `REPOSO_ABEJA` y `paredDeReposo` (su sitio en la pared); `PANAL` y `panalPlan` (el panal: sus celdas, lo que guarda cada una, su caja), `celdaPlan` (su celda de cría), `bajadaAbeja` (su vuelo al nacer, alrededor del panal hasta su tronco), `suenoEnPanal` (dónde duerme), `rodeoPanal` (por dónde vuela una abeja miembro para no atravesarlo), `pupaPlan` (el centro y el nivel del lago, para su tronco), `buildPupa` (el sólido del panal, su área y su mirador en el borde del túnel sur) |
| `adapters/three/s3-bee-pupa.ts` | El panal flotando (paredes translúcidas, bordes, miel, polen, opérculos y fondos: tres mallas instanciadas) y la abeja de cajas en su celda de cría, saliendo y volando |
| `adapters/three/s3-abeja.ts` | Las abejas miembro: como abeja o en su forma humana, y el anillo de su hechizo |
| `src/s3-abeja.ts` | El reloj de la celda, los nacimientos, la etiqueta, su tarjeta con su grimorio y lo que se guarda |

## Dónde y de qué tamaño

- **El panal** (T25; `panalPlan`): en el eje de la nave, sobre el lago, **la mitad de su celda de cría a
  90 m** sobre el lago (D13). Un panal real (Hepburn 1986, *Honeybees and Wax*; Winston 1987): una lámina vertical de
  cera, el **septo** (1 m, supuesto), con celdas a los dos lados; cada celda un **hexágono con dos paredes verticales**,
  tumbada y **subida 13°** (su boca más alta que su fondo; base y boca en los planos verticales del panal), del tamaño de
  la de antes (radio 21 m, `PUPA_RULES.r`; ancho 0,42 y hondo 1,05 de la abeja: 36 × 91 m). Filas de **6, 7 y 6** celdas
  en cada cara (38 en total): **255 m de ancho, 126 m de alto (de 27 a 153 m) y 183 m de grueso**. Su cara sur mira a
  las compuertas. Nada lo sostiene (ficción); es un sólido (su caja: quien vuela se para en él; las alfombras lo rodean).
- **Lo que guarda cada celda** (real: Camazine 1991, Behav. Ecol. Sociobiol. 28: 61–76; Winston 1987): la cría en el
  centro de la cara sur; a su lado, celdas limpias (donde la reina pondrá); alrededor, un anillo de **polen** de colores
  (Kirk 2006, *A Colour Guide to Pollen Loads of the Honey Bee*); arriba y fuera, **miel operculada** con cera blanca. En la
  cara norte, lo mismo con una celda limpia en el centro.
- **Visible desde la entrada** (D13; prueba con los sólidos y la madera de los árboles, rayo desde los ojos al borde de
  cada túnel hasta la boca de cada celda de la cara sur): con los cedros de T37 (a 320 m, con su hueco al sur), **desde
  las tres compuertas se ve el 100 %** de la cara, con la celda de cría. (Con los árboles de antes, desde la sureste el
  tronco del árbol de Ciencias tapaba la mitad.)
- **Aire alrededor**: nada del campus a menos de 8 m de su caja; su borde de abajo a 27 m sobre el lago; los árboles
  colosales a más de 40 m (prueba).
- **Sin posadero ni tarima debajo** (D34, T43; Berón 2026-12-09: «no recuerdo haber pedido que den clases en una tarima
  de la isla»): bajo el panal, el lago. `pupaPlan` guarda el centro y el nivel del lago (`gallery`, `galleryY`: la huella
  que tenía el posadero) para su tronco (`troncoDeReposo`). Área «La abeja: su panal» (centrada en él); su punto
  `entrenamiento:pupa:mirador` está en el borde del túnel de la compuerta sur, de cara al panal. Sus maestros le enseñan
  junto a su tronco (maestros-s3.md).
- **Coste** (`s3-bee-pupa.ts`): **5 llamadas de dibujo y ~4 400 triángulos**, lo mismo que la celda sola de antes. Las
  paredes y fondos de las 38 celdas son **una malla instanciada** de un tubo hexagonal (cizallado para la inclinación) de
  cera translúcida: mezcla alfa sin escribir profundidad y **solo la cara de delante**, así cada pared que comparten dos
  celdas se pinta una vez (desde el lado que se ve), sin ordenar nada (un solo color). Los bordes (opacos: dibujan la
  retícula que se ve desde lejos) son otra; lo que guardan (miel, polen, opérculos y los fondos opacos de cera, salvo la
  columna de la celda de cría, que deja ver la pupa desde las dos caras), otra; más la abeja y su opérculo. El único
  coste que crece es el sobrepintado de la cera translúcida, y solo donde el panal ocupa la pantalla.

## La especie: *Apis cerana*, la abeja asiática

*Apis mellifera* es el insecto con más pruebas de cognición: la danza del meneo que dice dirección y distancia (von
Frisch 1967), conceptos de igual y distinto (Giurfa et al. 2001, Nature 410: 930) y hasta el cero (Howard et al. 2018,
Science 360: 1124). Pero no es de Gilgit-Baltistán: allí la abeja nativa es ***Apis cerana*** (Oldroyd y Wongsiri
2006, *Asian Honey Bees*, Harvard), que **baila igual** y aprende igual; las reglas piden especies reales de la región
(reglas.md §1.6), y es además la abeja de la cadena del santuario 3. Por eso la pupa es de una obrera de *A. cerana*.
Su embriología no está descrita etapa a etapa: se usan las etapas de *A. mellifera* (licencia: dos especies hermanas
del mismo género, con el mismo desarrollo y 1–2 días menos en *cerana*).

## Sus etapas (real, aproximado)

La obrera de *A. mellifera* tarda **21 días: 3 de huevo + 6 de larva abierta + 12 operculada** (Winston 1987, *The
Biology of the Honey Bee*); la de *A. cerana*, unos 19–20 (Oldroyd y Wongsiri 2006). Aquí **3 + 5 + 11 = 19 días**.

| Día | Etapa | Fuente |
| --- | --- | --- |
| 0 | Huevo de pie en el fondo de la celda: segmentación (núcleos que se dividen) | DuPraw 1967; Fleig y Sander 1986 |
| 0,5 | Blastodermo: los núcleos suben a la superficie y forman una capa de células | Fleig y Sander 1986 |
| 1 | Banda germinal (gastrulación); el huevo se inclina | Fleig y Sander 1986; Winston 1987 |
| 1,5 | Segmentos: cabeza, 3 del tórax, 10 del abdomen | DuPraw 1967 |
| 2 | Esbozos de boca, antenas y patas; el huevo se tumba | Fleig y Sander 1986; Winston 1987 |
| 2,6 | Cierre dorsal; las tráqueas se llenan de aire | Fleig y Sander 1986 |
| 3 | Eclosión: larva de primer estadio sobre jalea real | Winston 1987 |
| 4–7 | Estadios 2 a 5, enroscada en C; jalea de obrera, miel y polen; crece ~1 500 veces su peso | Winston 1987 |
| 8 | Celda operculada; teje el capullo y se estira (prepupa) | Winston 1987 |
| 10 | Pupa blanca de ojos blancos | Jay 1962 (Can. J. Zool. 40: 661) |
| 12–15 | Ojos rosados, morados, pardos | Jay 1962 |
| 16–18 | La cutícula se oscurece: tórax, cabeza, abdomen; última muda | Jay 1962 |
| 19 | Emergencia: roe el opérculo, sale y vuela | Winston 1987 |

DuPraw 1967 (Annals of the Entomological Society of America 60: 1147–1157) y Fleig y Sander 1986 (Journal of
Morphology 189: 133–158, diez etapas en ~72 h a 35 °C) describen el embrión de *A. mellifera*.

**Nada sale de la celda** (Berón, 2026-11-28: «empieza a crecer muchísimo con una forma rara saliendo de los límites
del contenedor amarillo»). Real: el huevo de pie que se inclina y se tumba (días 0–3), la larva enroscada en C en el
fondo y la prepupa que se estira a lo largo de la celda con la cabeza hacia el opérculo (Winston 1987). Era un fallo:
la larva crecía hasta 1,2 veces la abeja y su C, de 0,8 de ancho, se salía de una celda de 0,42; sus cajas además se
giraban mal (parecía una forma rara). Ahora:

- La **larva** es una C segmentada (cabeza + 13 segmentos, `LARVA`) tumbada en el fondo, en el plano del suelo, que
  crece hasta que la C llena el fondo (su borde al 95 % del medio ancho: `LARVA_MAX` ≈ 0,5 de la abeja) y desde ahí
  engorda; crece unas 50 veces en volumen (en peso real, ~1 500).
- Operculada (día 8), la **prepupa** se desenrosca y se pone de pie a lo largo del eje, cabeza al opérculo (0,86 de
  largo); la **pupa** se forma dentro de ella: ya tiene su largo y se ensancha mientras la prepupa adelgaza.
- Las **alas** siguen siendo esbozos dentro de la celda; se despliegan al salir.
- Pruebas: `abeja.test.ts` (la C nunca pasa del medio ancho ni del fondo; el giro es de la prepupa) y
  `adapters/three/s3-bee-pupa.test.ts` (cada caja dibujada de cada etapa, del día 0 al 19, queda dentro de la celda).
  Captura por etapa: `docs/screenshots/s3b-abeja-etapas-movil.png`.
- Días: 19 en *A. cerana* (3 + 5 + 11, Oldroyd y Wongsiri 2006; Ruttner 1988, 18–20); los 21 son de *A. mellifera*.

**Tamaños** (unidad: la obrera adulta = 1): huevo 0,14 × 0,03 (1,5 × 0,35 mm), celda de 0,42 de ancho y 1,05 de hondo
(~4,5 × 11 mm en *cerana*) con su eje subido ~13° (aquí colgada, boca abajo: licencia). La celda gigante guarda esas
proporciones y **la abeja mide lo que le da su celda** (~86 m, como cuando colgaba bajo el vértice; antes, de pie en la isla, ~78 m; ficción, como el
huevo del pulpo del santuario 1). La celda es translúcida para ver dentro y es un sólido.

**Transición fluida**: cada valor (inclinación del huevo, blastodermo, segmentos, largo y curva de la larva, opérculo,
forma de abeja, color de ojos y cutícula, alas, salida) es una rampa suave del día; una prueba recorre todo el ciclo
sin saltos (`abeja.test.ts`). Tras salir, baja volando a su posadero y la celda queda vacía una hora (arriba).

**Ajuste** «**Duración del desarrollo de la abeja**» (`abejaMinutes`, hermano de «Huevo de pulpo»: 1, 3, 10 min o
2 horas; 3 por defecto).

## Pruebas

`fauna/domain/miembro-animal.test.ts` (lo común con el pulpo; las del pulpo siguen igual), `aerial-sanctuary/domain/abeja.test.ts`
(días, orden de etapas, continuidad, la salida por abajo, la bajada y la hora vacía), `abeja-miembro.test.ts` (sus edades,
no crece, 140 días; T44: su grimorio de nivel 3, su jornada sin lecciones, su forma humana en los pisos, sus puestos que rotan, su clase), `application/abeja-jornada.test.ts` (T44: vuela, se transforma delante del piso y anda hasta su sitio; sale y vuelve a su tronco; sus sitios libres en cada puesto de la nave y en el aula), `data/pupa-abeja.test.ts`
(T25: el panal de dos caras a 90 m, su retícula hexagonal, su caja, lo que guarda cada celda, nada del campus ni de la
escuela cerca, visible desde cada compuerta, el vuelo al nacer rodeándolo hasta su tronco sin tocar los árboles, sin
árboles a su cara, y una abeja miembro que lo rodea en vez de atravesarlo; el posadero sin pisar el campus, se llega
andando), `adapters/three/s3-bee-pupa.test.ts` (cada caja dentro de su celda inclinada; sale por la boca y acaba en su
sitio; una malla de cera translúcida sin escribir profundidad, ≤ 5 llamadas y < 5 000 triángulos; cada celda de su fondo
a su boca, con dos paredes verticales), `abeja-miembro.test.ts` (`paredDePanal`: dónde duerme cada una), inventario §7, `saves/domain/aerial-state.test.ts`. En vivo: PX-51 y la revisión de T8 (2026-12-07, iPhone 13):
la celda desde abajo con la pupa dentro, la salida, la bajada, el aviso del nacimiento, la abeja junto al posadero y su
primera lección. Capturas arriba.

## Para después

- T44: que lance sus hechizos de verdad (hoy solo el de forma humana, al entrar y salir de los pisos; en clase «enseña» uno
  sin lanzarlo); su tiempo libre fuera de la montaña como los maestros (D7); su sitio en el aula solo para las 4 primeras.
- T44: en el aula se le ve entre 17 maestros a 1,85 m, apretados: cuesta encontrarla (la tarjeta la nombra).
- Nodrizas que alimentan a la larva y operculan la celda.
- Que se vea la abeja en cada tarea de cerca (la cesta, la flor) y una cámara que la siga; su figura más detallada con T9b.
- Más abejas a la vez: hoy nace una por ciclo y todas comparten el mismo posadero.
- Con el panal real, la danza (von Frisch 1967) podría bailarse en su cara en vez de en el tronco (hoy `SITIO_ABEJA.bailar`
  es el tronco, T38): a decidir con Berón.
- El fondo de cada celda real es una pirámide de tres rombos que encaja con tres celdas de la otra cara; aquí es plano y
  las dos caras están alineadas (licencia).

## Respuesta a Berón

**2026-12-10 (T49)**: en su forma humana la abeja mide ya **1,85 m, como los maestros** (antes 1,5 m): toma la misma
talla humana que ellos, de una sola constante, así que si un día cambia la de los maestros, cambia la suya. Entra y sale
de sus puestos y del aula igual que antes (vuela delante del piso, lanza el hechizo y entra andando); cabe en todos.

**2026-12-09 (T44)**: la abeja **nace hechicera de nivel 3**: al salir de su celda ya sabe los 24 hechizos del santuario 3 (desde T56, D53: los 10, enteros)
y todas sus tareas, así que **nadie le da lecciones** (las quité, con el maestro que se le ponía delante en su tronco).
**Cumple su jornada** como un integrante más: duerme en su panal, come y descansa agarrada a la raíz de su cedro de la pared, vigila, carga y
baila como abeja; y en las horas de tareas y en la clase vuela hasta el piso, **lanza el hechizo de forma humana de los
maestros**, se hace **pequeña (1,5 m)** y entra andando: cada bloque a otro puesto (rotan) y por la tarde al aula, donde
un día enseña un hechizo y otro es alumna. Junto a ella, el botón naranja enseña su grimorio. ¿Te parece bien 1,5 m para
«pequeña», o la quieres más baja?

**2026-12-09 (T25)**: la celda pasa a ser **un panal real de cera semitransparente**: dos caras de celdas hexagonales
(19 en cada una) con la miel operculada arriba, un anillo de polen de colores y, en el centro de la cara que mira a las
compuertas, **la celda de cría a 90 m** sobre el lago, con la abeja dentro (huevo, larva, pupa y adulta; su opérculo
deja verla). Se ve entero al salir del túnel de cualquiera de las tres compuertas (con los cedros nuevos de T37, que
dejan libre el sur). Al nacer sale por la boca de su celda, rodea el panal y va a
agarrarse al tronco del árbol colosal más cercano; de noche duerme agarrada a la cara del panal, junto a su celda, y
cuando vuela entre el tronco y el panal lo rodea. Capturas arriba.

**2026-12-07 13:15 (T16)**: la celda ya no está en la punta: **flota en el centro vertical de la pirámide**, en su eje, a
~512 m (la mitad entre la isla y el vértice), meciéndose un poco; desde la isla se ve delante de Sagitario A\*. Al nacer
la abeja sale por abajo y baja en espiral a su posadero sin rozar las ramas de los árboles colosales. Captura:
`docs/screenshots/s3t16-celda-flotando.png`.

**2026-12-07**: la celda ya cuelga **bajo la punta de la pirámide**, boca abajo, bajo Sagitario A\*. Dentro, la obrera
pasa sus etapas reales (huevo 3 días, larva 5, celda tapada 11: 19 días de *A. cerana*, acelerados en los minutos del
ajuste); al nacer roe la tapa, **sale por abajo y baja volando** a su **posadero** en el centro de la isla. Desde ahí es
**miembro del santuario** como el pulpo: su vida de obrera (nodriza, constructora, guardiana, pecoreadora), 12 lecciones
(hablar, dibujar, la danza, contar, polinizar, llevar cargas, vigilar) y, cuando sabe todo, su jornada: vigilar la nave,
polinizar las glicinias de los árboles colosales, llevar cargas a los muelles y bailar para los insectos. La celda queda
vacía una hora y la reina pone otro huevo.

**Antes (2026-11-26)**: quité el globo de nubes. En el **centro de la pirámide**, de pie en el lago y rodeada de los árboles colosales, hay
ahora una **celda de cera gigante y translúcida** con una obrera de ***Apis cerana*** dentro, que pasa por sus etapas
reales en 19 días (huevo, larva en cinco estadios, celda tapada, prepupa, pupa que oscurece primero los ojos y luego
el cuerpo, y la adulta que roe la tapa y sale volando). Se llega **andando**: desde la cubierta de raíces del árbol más
cercano (donde paran las alfombras) sale un muelle hasta una galería alrededor de la celda; también se puede nadar
alrededor y está en Áreas. Su tamaño se calcula con el sitio libre del centro, así que sigue cabiendo si la montaña
cambia.

**Ir andando** (2026-11-28): desde el pie del edificio más cercano, «Ir» con «Viaje: el camino real» sigue el camino del
grafo por el muelle sin salirse; `pupa-abeja.test.ts` comprueba con el juego (k = 1) que cada medio metro del camino
está sobre suelo y que andándolo nunca cae al lago. PX-51 lo hace así, como un jugador (antes empujaba el joystick tramo
a tramo y se desviaba al agua: era fallo del recorrido, no del juego). `EXPERIENCIA_TRAMO=pupa-tablones` corre solo la
pupa y los dos tablones del censo (24/24 el 2026-11-28; captura del de dentro: `docs/screenshots/s3b-censo-nave-movil.png`).
